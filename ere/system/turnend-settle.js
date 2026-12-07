/**
 * @file 回合结束事件 EVENTTURNEND 的普通档定义（issue #114——回合结算本体）。
 *
 * 与 ere/event/event-turnend.js（#PRI 档）在同一条链上先后执行：#PRI 先跑
 * （时段/日期推进），本处理器随后（#6 语义：#PRI 尾部的 BEGIN SHOP 只暂存
 * 跳转，链继续），尾部 BEGIN SHOP 覆盖暂存值（同为 SHOP，无差异）。
 * 第三处 #LATER 定义是空的（ere/event/event-turnend-later.js）。
 *
 * #508（自动调教链的调教域表生命周期）：本档从全角色格式化到回合尾部的
 * AUTOTRAIN 结算之间是迷宮域自动调教三连（BEFORE_AUTOTRAIN → COM*_AUTO →
 * SOURCE_CHECK_AUTO，十处调用点全在迷宮/ 下）+ 回合尾部的 AUTOTRAIN 结算，
 * 全程需要一个打开的调教窗口（`era.beginTrain` → `era.endTrain`）。
 * 理由见下方循环头的注释；窗口本体在 settle_in_train_window，开与关由
 * 处理器用 try/finally 收口（#816：抛异常或提前 return 同样关表）。
 * 移植说明：
 *   - 跨域写一律走门面（#71/#72：属主域门面 setter）：base 体力/气力、
 *     cflag 状态/新人/回城标志/休憩/已接任务/好感度/基础攻击/基础防御、
 *     talent 容易陷落/异种婚姻/使役/头发长度/阴毛状态、exp 战斗经验。本
 *     文件属 system 域，flag:81/86/88/90（侵攻度）、cflag:570（从属怪物）、
 *     abl:10（顺从）是域内写，裸寻址即合法；juel 表无所有权产物（#70 未
 *     测量），读写均不判定。
 *   - 角色循环语义：按已加入序号迭代（era.getAddedCharacters() 逐一遍历），
 *     结算主循环跳过 cid 0——魔王恒角色 ID 0，即跳过首位角色
 *     （CONTEXT.md「角色与指针」）。
 *   - equip_check/weapon_restore 自 #174（H5）起为真身（ere/system/equip/）：
 *     装备倍率按佩戴效果实际取值，戒指两事件（陷落/洗脑）随 RESULT > 0 可达。
 *     kyoten_event 自这张工单起接入：四个领域的衰减块在衰减完成后按领域号
 *     调用。本函数自 #887 起与出兵主流程一起归侵略域
 *     （system/invasion/invasion-kyoten.js），回合结算不再反向引用画面。
 *     ARG:0 == 1 人间界分支是真身；2/3/4 三分支自地区续接起可达（三个领域
 *     各有侵攻度写入点），行为是空转——不推进状态字、不输出。invasion_check
 *     （#118）不在本档的调用之列——结局判定由侵略结算尾部触发
 *     （system/invasion/invasion-check.js）。
 *     EVENT_NEWDAY 自 #115 起为真身（ere/event/event-nextday.js，含每日一次
 *     的 run_endcheck 调用点）。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const { on } = require('#/system/event/registry');
const { begin, is_state, STATE } = require('#/system/flow/game-state');
const { kyoten_event } = require('#/system/invasion/invasion-kyoten');
const era_flag = require('#/era-utils/era-flag');
const { chara_name } = require('#/utils/callname-utils');
const { item_of } = require('#/utils/item-of');
const { default_rand } = require('#/utils/numeric');
const { EVENT } = require('#/data/event-name-const');
const { run_event_newday } = require('#/event/event-nextday');
const { equip_check } = require('#/system/equip/equip-check');
const { weapon_restore } = require('#/system/equip/weapon-restore');
const {
  party_unite,
  party_join,
  party_del,
} = require('#/system/dungeon/dungeon-party');
const { run_benki } = require('#/system/train/benki');
const { run_seedbed } = require('#/system/train/seedbed');
const { save_train_desire } = require('#/system/train/train-end');
const autotrain_mod = require('#/system/train/autotrain');
const { get_look_info } = require('#/system/chara/look-info'); // #565 起接入（式中函数，纯取值）
const { run_dungeon } = require('#/system/dungeon/dungeon');
const { dungeon_map } = require('#/system/dungeon/labo-dungeon-map');
const { geo_output_2 } = require('#/system/dungeon/labo-map');
const { lvup } = require('#/system/dungeon/dungeon-lvup');
const { dungeon_after } = require('#/system/dungeon/dungeon-after');
const { marriage_day } = require('#/system/dungeon/marriage-day');
const { auto_execution } = require('#/event/event-execution-batch');
const { EQUIP_EFFECT } = require('#/data/equip-const');
const { SETTING_MASK } = require('#/data/setting-const');

/**
 * 把开窗之后才加入的角色补进调教名单。
 *
 * 引擎的调教域表按角色分桶，桶只由 addCharacterForTrain 建（beginTrain 只给
 * 它自己收到的角色建）。开窗后加入的角色（生产、捕获一类）没有子表，引擎对它
 * 的三段寻址静默丢弃——本窗口里给它写的 PALAM / GOTJUEL 会整段失踪。名单以
 * 引擎为准（getCharactersInTrain），本文件不另记一份。
 */
function enroll_joined_characters() {
  const enrolled = new Set(era.getCharactersInTrain());
  const joined = era.getAddedCharacters().filter((cid) => !enrolled.has(cid));
  if (joined.length > 0) {
    era.addCharacterForTrain(...joined);
  }
}

async function handle_turnend() {
  // 指针暂存与复位（助手不暂存——还原时读 FLAG:2，见下方目标还原）
  const target_pool = era_flag.target;
  era_flag.player = 0;
  era_flag.assi = -1;

  // 全角色：自动调教格式化、新人/自动调教标志消去
  //
  // #508：本档从全角色的 format_autotrain 到尾部的 autotrain 之间要开一个
  // 调教窗口。SOURCE / UP / PALAM / TFLAG / LOSEBASE 在 ere 引擎里是
  // beginTrain 建、endTrain 删的调教域表
  // （app.asar 模块 183，test/helpers/era-fixture.js 逐字镜像）。
  // 迷宫域的自动调教三连跑在本处理器里：窗口不开时 COM*_AUTO 写的 SOURCE、
  // SOURCE_CHECK_AUTO 换算出的 UP（delta）/ PALAM 全部被引擎静默丢弃
  // （三段寻址在角色子表缺失时 `if(!this.data[a]||!this.data[a][c])return;`，
  // test/train-loop.test.js 的引擎比对用例锁定），于是「快感 → 能力成长」
  // 的整半空转——#500 接真身的四个 _AUTO 调用点，用例都得先手工
  // beginTrain(0, 1) 才看得见 SOURCE 落值（test/dungeon-trap.test.js）。
  //
  // 窗口边界＝format_autotrain（重置 PALAM / SOURCE / TFLAG / BASE 槽）开，
  // autotrain（PALAM → 珠/能力的结算）关。之后的
  // party_join 与 run_event_newday 留在窗口外，保持既有行为：
  // 日循环里读不到调教域表，需要跨窗口的值一律先落 cflag（欲情见
  // save_train_desire 的调用点）。
  //
  // 开窗在这里、关窗在 finally（#816）：窗口本体四百多行
  //（settle_in_train_window），中间任何一处抛异常都会跳过关窗，而下一次
  // beginTrain 见 tequip 表已存在就不重建（引擎 `this.data.tequip||`），上一场
  // 的 TFLAG / PALAM 会带进下一场调教。finally 同时覆盖提前 return 这条出口
  // ——转场自 #850 起是返回值（`return begin(STATE.X)`），窗口里若出现它，
  // 后半段同样被跳过。
  era.beginTrain(...era.getAddedCharacters());
  let settled; // 窗口内深处的转场目标（世界结束回标题时不能被尾部的 BEGIN SHOP 覆盖）
  try {
    settled = await settle_in_train_window(target_pool);
  } finally {
    // 关窗：引擎 endTrain 在这里真正结算 gotjuel→juel——本窗口的珠收益、
    // 否定抵消与能力提升的消费都只记在 gotjuel 里（可能是负值），读点用
    // juel + gotjuel（#875，juel-check.js 文件头），加算之后才删调教域表
    //
    // 关窗前先存欲情（#906）：本窗口是借来的调教会话，参与者与真身调教一样
    // 在 endTrain 后丢掉 PALAM；次日评分读的 CFLAG:668 要在这里补上本窗口的
    // 值（大多是 FORMAT_AUTOTRAIN 清过之后的 0，与旧引擎每回合清零等价）。
    save_train_desire();
    era.endTrain();
  }

  // 窗口深处的结局回了标题（#852）：调教窗口已由 finally 关掉，转场目标
  // 原样上抛——尾部的 BEGIN SHOP 不再执行（世界已经结束）
  if (is_state(settled)) {
    return settled;
  }

  // 队伍结成——#172 起真身（ere/system/dungeon/；内含 PARTY_UNITE 复调）
  await party_join();

  // 2D 模式（FLAG:502 == 1）的地图重绘（#181 起真身，
  // ere/system/dungeon/labo-map.js 的 geo_output_2）
  if ((era_flag.map_2d_mode || 0) === 1) {
    await geo_output_2();
  }

  // 翌朝的事件（日推进回合 TIME==0 时；#115 真身——影寿命段 +
  // 晨间三事件真身 + 每日一次的 run_endcheck 调用点）。Normal End 选
  // 「结束游戏」时它是回标题的转场目标（#852）：原样上抛，尾部不再执行
  if (era_flag.time === 0) {
    const newday = await run_event_newday();
    if (is_state(newday)) {
      return newday;
    }
  }

  // 还原前次的调教对象与助手（FLAG:1/FLAG:2，EVENTEND 链记录）
  era_flag.target = era_flag.last_train_target || 0;
  era_flag.assi = era_flag.last_assistant || 0;

  // BEGIN SHOP——覆盖 #PRI 档的暂存值（后写胜出，#6 语义）
  return begin(STATE.SHOP);
}

/**
 * 调教窗口本体：回合结算中段借调教域表的那四百多行。开关在调用方
 * （EVENTTURNEND 处理器的 try/finally，理由见那里）。
 *
 * @param {number} target_pool 进入本段前的 TARGET 指针（步内两次还原用）
 * @returns {Promise<string|undefined>} 迷宫深处走到结局时的转场目标
 *   （STATE.TITLE，回标题），未走到结局时无返回值
 */
async function settle_in_train_window(target_pool) {
  for (const cid of era.getAddedCharacters()) {
    // 先把 target 指到当前角色——format_autotrain 读的就是它
    era_flag.target = cid;
    autotrain_mod.format_autotrain(); // （#508 真身）
    EraChara.get(cid).cflag.set(506, 0); // CFLAG:506 = 0
    EraChara.get(cid).cflag.set(666, 0); // CFLAG:666 = 0
  }
  // 循环末位不把 target 留在最后一名角色上（本处理器按角色 ID 直迭、不读
  // 该指针；后续模块按既有约定读 target_pool）
  era_flag.target = target_pool;

  // 队伍编成（パーティー設定）——#172 起真身（ere/system/dungeon/）
  party_unite();

  // 全角色：装备复原；战役中（CFLAG:1 == 12）的角色推进迷宫攻略
  for (const cid of era.getAddedCharacters()) {
    weapon_restore(cid); // #174 起真身
    if (EraChara.get(cid).cflag.get(1) === 12) {
      // 阶段 3 的接入点之一（勇者战役）——#172 起真身。
      // 迷宫深处可能走到结局回标题（#852）：转场目标原样上抛，
      // 结算的其余段落不再执行
      const over = await run_dungeon(cid);
      if (is_state(over)) {
        return over;
      }
    }
  }

  // 起：结算主循环（跳过魔王：cid 0 不结算；循环内无角色增减，
  // 按角色 ID 直迭）
  for (const cid of era.getAddedCharacters()) {
    if (cid === 0) {
      continue;
    }

    // 战役结束后的复位
    if (
      (era_flag.hero_campaign_active || 0) === 0 &&
      EraChara.get(cid).cflag.get(1) === 12
    ) {
      EraChara.get(cid).cflag.set(1, 0);
      EraChara.get(cid).cflag.set(534, 0);
    }

    // 迷宫攻略分档——阶段 3 的接入点之二：勇者探索中（2）或
    // 迎击中（3）且非 2D 模式（FLAG:502 == 0）走迷宫本体（#172 起真身，
    // H1 的勇者生成让这个检查第一次可达）；2D 模式走地图（#181 起真身，
    // ere/system/dungeon/labo-dungeon-map.js，缺省随机源走 Math.random）。
    const place = EraChara.get(cid).cflag.get(1);
    if ((place === 2 || place === 3) && (era_flag.map_2d_mode || 0) === 0) {
      // 迷宫深处可能走到结局回标题（#852）：同上一段，转场上抛
      const over = await run_dungeon(cid);
      if (is_state(over)) {
        return over;
      }
    } else if (place === 2 || place === 3) {
      // 2D 地图同理（走到中心 = ENDING_2）
      const over = await dungeon_map(cid);
      if (is_state(over)) {
        return over;
      }
    }

    // 升级结算（侵攻中的勇者除外）——#179 起真身
    //（ere/system/dungeon/dungeon-lvup.js；跳过检查 SIF CFLAG:A:1 != 2 与
    // H2 写入的 CFLAG:1 = 2 直接耦合：侵攻中的勇者不升级）
    if (place !== 2) {
      lvup(cid);
    }

    // 战果结算——#179 起真身（ere/system/dungeon/dungeon-after.js）
    await dungeon_after(cid);

    // 体力回复。此处 TIME 已被 #PRI 档翻转：午后结算（TIME==1，
    // 调教后的夜休）回 MAX/2，午前结算（日推进回合）回 MAX/10
    if (EraChara.get(cid).base.get(0) < 1) {
      EraChara.get(cid).base.set(0, 1);
    }
    const max_hp = EraChara.get(cid).maxbase.get(0) || 0;
    let heal =
      era_flag.time === 1 ? Math.floor(max_hp / 10) : Math.floor(max_hp / 2);

    // 装备效果（W:8 = 4 HP回复加成乘、W:8 = 13 回复减衰除；两处
    // RESULT += 1 已并入调用）
    heal *= equip_check(cid, EQUIP_EFFECT.HP_HEAL) + 1;
    heal = Math.floor(
      heal / (equip_check(cid, EQUIP_EFFECT.HP_SPIRIT_DOWN) + 1),
    );

    // 吸血鬼（TALENT:314 == 3）回复三倍
    if ((EraChara.get(cid).talent.get(314) || 0) === 3) {
      heal *= 3;
    }

    // 侵攻中的勇者回复惩罚（÷30）
    if (place === 2) {
      heal = Math.floor(heal / 30);
    }

    // 休憩标志（CFLAG:503 & 1）：回复翻倍、消费掉一位
    if (EraChara.get(cid).cflag.get(503) & 1) {
      heal *= 2;
      EraChara.get(cid).cflag.set(503, EraChara.get(cid).cflag.get(503) + -1);
    }
    EraChara.get(cid).cflag.set(4, 0); // CFLAG:A:4 = 0

    // 快速回复（TALENT:111）×2 / 回复缓慢（112）、虚弱（256）÷2
    if (EraChara.get(cid).talent.get(111)) {
      heal *= 2;
    } else if (
      EraChara.get(cid).talent.get(112) ||
      EraChara.get(cid).talent.get(256)
    ) {
      heal = Math.floor(heal / 2);
    }

    EraChara.get(cid).base.set(0, EraChara.get(cid).base.get(0) + heal);
    if (EraChara.get(cid).base.get(0) > max_hp) {
      EraChara.get(cid).base.set(0, max_hp);
    }

    // 气力回复：侵攻中的勇者按上限/40 缓回（装备 W:8 = 5/13 与
    // 刚强/胆怯修正在内），其余直接回满
    if (place === 2) {
      const max_wp = EraChara.get(cid).maxbase.get(1) || 0;
      let mheal = Math.floor(max_wp / 40);
      mheal *= equip_check(cid, EQUIP_EFFECT.SPIRIT_HEAL) + 1;
      mheal = Math.floor(
        mheal / (equip_check(cid, EQUIP_EFFECT.HP_SPIRIT_DOWN) + 1),
      );
      if (EraChara.get(cid).talent.get(12)) {
        mheal *= 2; // 刚强
      } else if (EraChara.get(cid).talent.get(10)) {
        mheal = Math.floor(mheal / 2); // 胆怯
      }
      EraChara.get(cid).base.set(1, EraChara.get(cid).base.get(1) + mheal);
      if (EraChara.get(cid).base.get(1) > max_wp) {
        EraChara.get(cid).base.set(1, max_wp);
      }
    } else {
      EraChara.get(cid).base.set(1, EraChara.get(cid).maxbase.get(1) || 0);
    }

    // 场所复位（不在 2/3/7/8/9/10/11/12 任一特殊状态则归 0）
    if (![2, 3, 7, 8, 9, 10, 11, 12].includes(EraChara.get(cid).cflag.get(1))) {
      EraChara.get(cid).cflag.set(1, 0);
    }

    // 容易陷落戒指（W:8 = 6）。RESULT 按佩戴效果取值（#174 起真身）
    const fall_ring = equip_check(cid, EQUIP_EFFECT.EASY_FALL);
    era.println(); // PRINTFORML
    if (
      fall_ring > 0 &&
      !EraChara.get(cid).talent.get(69) &&
      !EraChara.get(cid).talent.get(73)
    ) {
      const name = era.get(`callname:${cid}:-1`) ?? '';
      era.print(`${name}手上的粉红色戒指发出诡异的粉色光芒`);
      era.print(`戒指的魔力永久地改变了${name}的身体和心灵`);
      era.print(`${name}身体变得敏感，心中充满了欲望。`);
      await era.waitAnyKey();
      EraChara.get(cid).talent.set(73, 1); // TALENT:A:73 = 1
      if ((EraChara.get(cid).jewel.get(5) || 0) < 10000) {
        EraChara.get(cid).jewel.add(5, Math.floor(fall_ring / 2)); // 按等级欲情
      }
    } else if (
      fall_ring > 0 &&
      !EraChara.get(cid).talent.get(69) &&
      EraChara.get(cid).talent.get(73) &&
      (EraChara.get(cid).jewel.get(5) || 0) < 10000 &&
      Math.floor(fall_ring / 2) > 0
    ) {
      const name = era.get(`callname:${cid}:-1`) ?? '';
      era.print(`${name}手上的粉红色戒指发出诡异的粉色光芒`);
      era.print(`${name}对情欲的渴求变的更强了。`);
      await era.waitAnyKey();
      if ((EraChara.get(cid).jewel.get(5) || 0) < 10000) {
        EraChara.get(cid).jewel.add(5, Math.floor(fall_ring / 2));
      }
    } else if (fall_ring > 0 && EraChara.get(cid).talent.get(69)) {
      const name = era.get(`callname:${cid}:-1`) ?? '';
      era.print(`${name}手上的粉红色戒指发出诡异的粉色光芒`);
      era.print(`然而戒指的魔力对${name}完全没有产生任何效果`);
      era.print(
        `${name}用不屑的眼神看了一眼戒指，「在黑暗的地方大概还能照明用吧。」`,
      );
      await era.waitAnyKey();
    }

    // 攻击/防御增加的装备效果（W:8 = 7/8）已并入 weapon_restore，本档不重复结算
    // 经验增加（W:8 = 10）
    {
      const exp_up = equip_check(cid, EQUIP_EFFECT.EXP_UP);
      if (exp_up > 0) {
        EraChara.get(cid).exp.set(
          80,
          EraChara.get(cid).exp.get(80) + exp_up * 10,
        );
      }
    }

    // 攻击防御减少（W:8 = 14），下限 15
    {
      const down = equip_check(cid, EQUIP_EFFECT.ATTACK_DEFENSE_DOWN);
      if (down > 0) {
        EraChara.get(cid).cflag.set(
          13,
          Math.max(EraChara.get(cid).cflag.get(13) - down, 15),
        );
        EraChara.get(cid).cflag.set(
          14,
          Math.max(EraChara.get(cid).cflag.get(14) - down, 15),
        );
      }
    }

    // 支配（W:8 = 9）与异种婚姻/使役的伙伴决定
    {
      const dominate = equip_check(cid, EQUIP_EFFECT.DOMINATE);
      if (EraChara.get(cid).talent.get(159)) {
        // 异种婚姻：结婚对象必定使役（CFLAG:601 是对象 NO，100-199 段之外无效）
        let partner = EraChara.get(cid).cflag.get(601) || 0;
        if (partner < 100 || partner >= 200) {
          partner = 0;
        }
        EraChara.get(cid).cflag.set(570, partner);
        if (partner === 0) {
          // 初始化的情况下失去异种婚姻
          EraChara.get(cid).talent.set(159, 0);
        }
      } else if (dominate > 0 && EraChara.get(cid).cflag.get(1) === 3) {
        // 迎击中的勇者按阶层（CFLAG:501）分配从属怪物：阶层越高怪物号越大；
        // 8 层以上有一成概率换成稀有怪物（191-193），前提是魔王持有该怪物
        let partner = (EraChara.get(cid).cflag.get(501) || 0) - 1;
        partner *= 10;
        partner += 100 + default_rand(5);
        if (
          (EraChara.get(cid).cflag.get(501) || 0) >= 8 &&
          default_rand(10) === 0
        ) {
          const rare = 191 + default_rand(3);
          if ((item_of(rare).count || 0) > 0) {
            partner = rare;
          }
        }
        EraChara.get(cid).cflag.set(570, partner);
      } else if (EraChara.get(cid).talent.get(265)) {
        // 使役：无伙伴时随机取得（阶层越低概率越高；极稀有超强使役）
        if (EraChara.get(cid).cflag.get(570) === 0) {
          let x = 0;
          for (x = 0; x < 9; x += 1) {
            if (default_rand(3) === 0) {
              break;
            }
          }
          if (x > 8) {
            x = 8;
          }
          x *= 10;
          x += 100 + default_rand(5);
          if (default_rand(50) === 0) {
            x = 191 + default_rand(3);
          }
          EraChara.get(cid).cflag.set(570, x);
        }
      } else {
        EraChara.get(cid).cflag.set(570, 0);
      }
    }

    // 洗脑戒指（W:8 = 15）。RESULT 按佩戴效果取值（#174 起真身）
    {
      const brainwash = equip_check(cid, EQUIP_EFFECT.BRAINWASH);
      era.println(); // PRINTFORML
      if (brainwash > 0 && EraChara.get(cid).talent.get(152)) {
        const name = era.get(`callname:${cid}:-1`) ?? '';
        era.print(`${name}手上的灰色戒指发出奇异的魔法波动`);
        era.print(`一个声音在${name}的脑内不断重复，服从……服从……服从……`);
        era.print(`然而${name}凭借自己强大的意志力无视了戒指的魔法`);
        era.print(
          `${name}用不屑的眼神看了一眼戒指，「看起来倒是还挺漂亮的。」`,
        );
        await era.waitAnyKey();
      } else if (
        brainwash > 0 &&
        EraChara.get(cid).cflag.get(1) === 2 &&
        !EraChara.get(cid).talent.get(152)
      ) {
        const name = era.get(`callname:${cid}:-1`) ?? '';
        EraChara.get(cid).cflag.set(1, 0);
        era.print(`${name}手上的灰色戒指发出奇异的魔法波动`);
        era.print(`一个声音在${name}的脑内不断重复，服从……服从……服从……`);
        era.print(
          `${name}的眼神变得空洞，完全忘记了讨伐魔王的事情，自动向魔王的士兵投降了。`,
        );
        era.print(`${name}成了魔王的俘虏。`);
        await era.waitAnyKey();
        EraChara.get(cid).cflag.set(506, 1); // CFLAG:506 = 1
        EraChara.get(cid).cflag.set(507, 0); // CFLAG:507 = 0
        party_del(cid); // #172 起真身
        EraChara.get(cid).abl.set(10, EraChara.get(cid).abl.get(10) + 1); // ABL:A:10 += 1
      } else if (
        brainwash > 0 &&
        EraChara.get(cid).abl.get(10) < brainwash &&
        !EraChara.get(cid).talent.get(152)
      ) {
        const name = era.get(`callname:${cid}:-1`) ?? '';
        era.print(`${name}手上的灰色戒指发出奇异的魔法波动`);
        era.print(`一个声音在${name}的脑内不断重复，服从……服从……服从……`);
        era.print(`${name}对魔王的顺从程度增加了`);
        await era.waitAnyKey();
        EraChara.get(cid).abl.set(10, EraChara.get(cid).abl.get(10) + 1); // ABL:A:10 += 1
      } else if (
        brainwash > 0 &&
        EraChara.get(cid).abl.get(10) >= brainwash &&
        !EraChara.get(cid).talent.get(152)
      ) {
        const name = era.get(`callname:${cid}:-1`) ?? '';
        era.print(`${name}手上的灰色戒指发出奇异的魔法波动`);
        era.print(`但是戒指的魔力似乎不足以再提升${name}的顺从程度了。`);
        await era.waitAnyKey();
      }
    }

    // 好感度减少（侵攻中的勇者，好感 > 100 时每日衰减 RAND:100）
    if (
      EraChara.get(cid).cflag.get(1) === 2 &&
      EraChara.get(cid).cflag.get(2) > 100
    ) {
      EraChara.get(cid).cflag.set(
        2,
        EraChara.get(cid).cflag.get(2) + -default_rand(100),
      );
    }

    // 头发生长（eraWIZ 流用改変）：长到 51/201 时播报。发色一段调
    // get_look_info(cid, '发色(颜色)')（#565 起真身，形容词表的「红色」形），
    // 「的」随之补回——整句拼成一行输出
    if ((EraChara.get(cid).talent.get(302) || 0) <= 201) {
      EraChara.get(cid).talent.set(302, EraChara.get(cid).talent.get(302) + 1);
      const hair = EraChara.get(cid).talent.get(302);
      if (hair === 51 || hair === 201) {
        const name = era.get(`callname:${cid}:-1`) ?? '';
        const beauty =
          (EraChara.get(cid).talent.get(312) || 0) === 22 ? '美丽的' : '';
        era.print(
          `${name}${beauty}${get_look_info(cid, '发色(颜色)')}的${
            hair === 51 ? '头发半长，到肩膀了。' : '头发很长，长发及腰。'
          }`,
        );
      }
    }

    // 阴毛生长：TALENT:310 追上 311 停止（125 是「不生长」素质）
    if (
      (EraChara.get(cid).talent.get(310) || 0) <
        (EraChara.get(cid).talent.get(311) || 0) &&
      !EraChara.get(cid).talent.get(125) &&
      (EraChara.get(cid).talent.get(310) || 0) <= 200
    ) {
      EraChara.get(cid).talent.set(310, EraChara.get(cid).talent.get(310) + 1);
      const growth = EraChara.get(cid).talent.get(310);
      if ([2, 21, 51, 101, 151, 201].includes(growth)) {
        const name = era.get(`callname:${cid}:-1`) ?? '';
        const charm = {
          11: '可爱肚脐下',
          14: '臀部阴影中',
          15: '美丽大腿根',
          22: '艳丽',
        }[EraChara.get(cid).talent.get(312) || 0];
        const state_word = {
          2: '汗毛长出来了。',
          21: '汗毛长满了。',
          51: '细毛长满了。',
          101: '嫩草丛生着。',
          151: '刚毛长出来了。',
          201: '森林复苏了。',
        }[growth];
        // 毛色按发色判定（同上 get_look_info）；整句拼成一行输出
        era.print(
          `${name}${charm ?? ''}的阴阜上，${get_look_info(cid, '发色(颜色)')}的${state_word}`,
        );
        if (
          EraChara.get(cid).talent.get(310) >=
          (EraChara.get(cid).talent.get(311) || 0)
        ) {
          // 长满即钳到目标值
          EraChara.get(cid).talent.set(
            310,
            EraChara.get(cid).talent.get(311) || 0,
          );
        }
      }
    }
  }

  // 自动处刑（FLAG:5 & 8 的开关位，设置页 [3]）——#543 起真身
  //（ere/event/event-execution-batch.js 的 auto_execution；本段跑在
  // 的调教窗口内，口上/装备通道的调教域表都在）。EXECUTION_MINI 只出现在
  // 注释里、不是调用点，不进批处理清单。FLAG:5 的位 3 开局为 0
  //（EVENTFIRST 开局置 17179934119）
  if ((era_flag.game_settings || 0) & SETTING_MASK.HERO_AUTO_EXECUTION) {
    await auto_execution();
  }

  // 「战斗日志 SKIP 中断」开关（FLAG:5 位 9）开着则强制等键
  if (((era_flag.game_settings || 0) & SETTING_MASK.BATTLE_LOG_SKIP) !== 0) {
    await era.waitAnyKey(true); // FORCEWAIT
  } else {
    await era.waitAnyKey(); // WAIT
  }

  // 魔王的升级结算——#179 起真身（lvup(0)）
  lvup(0);

  // 此处不调用 invasion_check（#118 的结局判定在侵略结算尾部触发，本档保持不调用）

  era.println(); // PRINTL
  // 侵攻度自然衰减：未征服（FLAG:82/87/89/91 == 0）且有余量时每日 RAND:100；
  // 已征服低概率反抗、保底 100。直接决定通关天数（#112 验收的天数估算依据），
  // 衰减后各领域按领域号调 kyoten_event（本体在侵略域的同目录
  // invasion-kyoten.js，不再反向引用画面）
  await decay_invasion_degree(1, {
    conquered: era_flag.human_realm_fallen || 0, // 人间界征服完了
    degree: () => era_flag.human_realm_invasion || 0, // 人间界侵攻度
    write: (v) => (era_flag.human_realm_invasion = v),
    resist_text: '人间界的军队反抗着魔王军的侵略………',
    lost_text: '*人间界的侵略度减少了*',
    reconquer_resist_text: '人间界的军队为了夺回领地、反抗着魔王军………',
    reconquer_lost_text: '*地上的魔界领土的侵略度减少了*',
    reconquer_rand: 6,
  });
  await decay_invasion_degree(2, {
    conquered: era_flag.elf_realm_conquered || 0, // 精灵领域征服完了
    degree: () => era_flag.elf_realm_invasion || 0, // 精灵领域侵攻度
    write: (v) => (era_flag.elf_realm_invasion = v),
    resist_text: '精灵族的抵抗组织反抗着魔王军………',
    lost_text: '*精灵领域的侵略度减少了*',
    reconquer_resist_text: '精灵族的抵抗组织为了夺回领地、反抗着魔王军………',
    reconquer_lost_text: '*黑暗精灵的领土的侵略度减少了*',
    reconquer_rand: 5,
  });
  await decay_invasion_degree(3, {
    conquered: era_flag.dragon_realm_conquered || 0, // 龙山征服完了
    degree: () => era_flag.dragon_realm_invasion || 0, // 龙山侵攻度
    write: (v) => (era_flag.dragon_realm_invasion = v),
    resist_text: '成群的龙抵抗着魔王的军队………',
    lost_text: '*龙之山脉的侵略度减少了*',
    reconquer_resist_text: '成群的龙为了夺回领地、反抗着魔王军………',
    reconquer_lost_text: '*混沌龙之山的侵略度减少了*',
    reconquer_rand: 4,
  });
  await decay_invasion_degree(4, {
    conquered: era_flag.heaven_conquered || 0, // 天界征服完了
    degree: () => era_flag.heaven_invasion || 0, // 天界侵攻度
    write: (v) => (era_flag.heaven_invasion = v),
    resist_text: '天界的军队抵抗着魔王军………',
    lost_text: '*天界的侵略度减少了*',
    reconquer_resist_text: '天界的军队为了夺回领地、反抗着魔王军………',
    reconquer_lost_text: '*堕天使的淫界的侵略度减少了*',
    reconquer_rand: 3,
  });
  // 换屏规则（ADR-0009）：回主菜单的整屏清空前，播报要经按键确认。
  // 「战斗日志 SKIP」那次等键之后，到这里为止还会输出魔王升级播报、衰减
  // 分隔行和据点横幅；衰减块只在自己触发时才带读键，而且读键在横幅之前，
  // 管不到横幅。再往后的各段（肉便器/苗床/婚后、自动调教、晨间事件）各自
  // 收尾带等键。waitAnyKey 只在有未读输出时才等，不会多出按键。
  await era.waitAnyKey();

  // 魔王的回复：午前结算（TIME==0，日推进的回合）+1400，午后结算
  // +1000；战役中（FLAG:400 > 0）气力改为 -10。TIME 已被 #PRI 翻转
  const maou_heal = era_flag.time === 0 ? 1400 : 1000;
  EraChara.get(0).base.set(0, EraChara.get(0).base.get(0) + maou_heal);
  const maou_max_hp = EraChara.get(0).maxbase.get(0) || 0;
  if (EraChara.get(0).base.get(0) > maou_max_hp) {
    EraChara.get(0).base.set(0, maou_max_hp);
  }
  const maou_wp_heal =
    (era_flag.hero_campaign_active || 0) > 0 ? -10 : maou_heal;
  EraChara.get(0).base.set(1, EraChara.get(0).base.get(1) + maou_wp_heal);
  const maou_max_wp = EraChara.get(0).maxbase.get(1) || 0;
  if (EraChara.get(0).base.get(1) > maou_max_wp) {
    EraChara.get(0).base.set(1, maou_max_wp);
  }

  // 战役败北检查（#469 起真身）：气力刚被本函数扣到 <= 0（战役中每回合
  // -10）即战役失败。播报文案写「体力耗尽」，判定用的是气力（BASE:MASTER:1）
  // ——文案与判定变量的这一不一致按现状保留。
  if (era_flag.hero_campaign_active >= 1 && EraChara.get(0).base.get(1) <= 0) {
    era.print(`***${chara_name(0)}的体力耗尽了***`);
    await era.waitAnyKey();
    era.print('战役结束了');
    await era.waitAnyKey();
    era_flag.hero_campaign_active = 0;
    EraChara.get(0).base.set(1, 1);
    for (const cid of era.getAddedCharacters()) {
      if (EraChara.get(cid).cflag.get(1) === 12) {
        party_del(cid);
        EraChara.get(cid).cflag.set(1, 0);
        EraChara.get(cid).cflag.set(507, 0);
      }
    }
  }

  // 目标还原（暂存值；助手稍后由 FLAG:2 还原）
  era_flag.target = target_pool;

  // 全角色：肉便器/苗床业务与结婚日、事件后的场所/任务复位
  enroll_joined_characters(); // 前面的迷宫段可能带人进来（#816）
  for (const cid of era.getAddedCharacters()) {
    // run_benki（#217 真身：肉便器业务——门槛不中静默返回，演出段
    // 输出 + BENKI_KOUJO 口上，见 ere/system/train/benki.js）
    await run_benki(cid);
    await run_seedbed(cid);
    // 已处于 TURNEND：marriage_day 的转场在这里不消费（restart_turnend 置假，
    // 连目标都不返回），婚后事件跑完即顺接后文。若把它的返回值当出口上抛，
    // 主循环会拿到同状态的 TURNEND 并无限重进本状态。
    await marriage_day(cid, undefined, false);
    if (
      (era_flag.hero_campaign_active || 0) === 0 &&
      EraChara.get(cid).cflag.get(1) === 12
    ) {
      EraChara.get(cid).cflag.set(1, 0);
      EraChara.get(cid).cflag.set(534, 0);
    }
  }

  // 自动调教（#508 起真身：ere/system/train/autotrain.js 的 autotrain
  // ——逐角色 AFTER_AUTOTRAIN → JUEL_CHECK_MAIN 把本回合攒下的 PALAM 结算
  // 成珠、AUTO_ABLUP 结算能力；CFLAG:666 由迷宫域的 COM*_AUTO 累加）
  enroll_joined_characters(); // 尾部这一轮要按名单写 GOTJUEL / PALAM（#816）
  await autotrain_mod.autotrain();
}

/**
 * 侵攻度自然衰减（四个领域的同构块）。
 *
 * 未征服（conquered == 0）：余量 > 0 时每日衰减 RAND:100、下限 0；
 * 已征服（conquered == 1）：每 reconquer_rand 日一遇的反抗，余量 > 100 时
 * 衰减 RAND:100、下限 100。衰减完成后调 kyoten_event(region)：横幅要夹在
 * 本领域的衰减播报与等键之后，所以在这里直调，不另挂链处理器。
 *
 * @param {number} region 领域号（kyoten_event 的实参 1-4）
 *
 * @param {object} spec 一个领域的衰减参数
 * @param {number} spec.conquered 征服完了旗标（FLAG:82/87/89/91）
 * @param {Function} spec.degree 侵攻度读子（FLAG:81/86/88/90）
 * @param {Function} spec.write 侵攻度写子（域内写，直落 flag）
 * @param {string} spec.resist_text 未征服时的抵抗播报（PRINTL）
 * @param {string} spec.lost_text 侵攻度减少播报（PRINTW）
 * @param {string} spec.reconquer_resist_text 已征服时的反抗播报（PRINTL）
 * @param {string} spec.reconquer_lost_text 领土夺回播报（PRINTW）
 * @param {number} spec.reconquer_rand 反抗判定分母（RAND:N == 0 的 N）
 */
async function decay_invasion_degree(region, spec) {
  if (spec.conquered === 0) {
    if (spec.degree() > 0) {
      spec.write(spec.degree() - default_rand(100));
      era.print(spec.resist_text);
      era.print(spec.lost_text);
      await era.waitAnyKey(); // PRINTW 的读键
      if (spec.degree() < 0) {
        spec.write(0);
      }
      // kyoten_event(region)（未征服分支）
      await kyoten_event(region);
    }
  } else if (spec.conquered === 1 && default_rand(spec.reconquer_rand) === 0) {
    if (spec.degree() > 100) {
      spec.write(spec.degree() - default_rand(100));
      era.print(spec.reconquer_resist_text);
      era.print(spec.reconquer_lost_text);
      await era.waitAnyKey();
      if (spec.degree() < 100) {
        spec.write(100);
      }
      // kyoten_event(region)（征服后反抗分支）
      await kyoten_event(region);
    }
  }
}

/**
 * 本模块的事件处理器：由 system/flow/startup.js 的装配表按顺序调用 register()
 * 注册（模块装载本身不注册，装配顺序见该文件）。
 */
function register() {
  on(EVENT.TURNEND, handle_turnend);
}

module.exports = { register };
