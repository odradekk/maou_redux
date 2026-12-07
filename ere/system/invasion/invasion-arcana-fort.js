/**
 * @file 圣灵骑士堡垒攻略（issue #470，阶段 5c Q13 侵略残余·3）。
 *
 * 东南西北四门各一名圣灵骑士守将（FLAG:92 位掩码：&1 东·黑方片 / &2 南·
 * 银黑桃 / &4 西·白梅花 / &8 北·金红桃，预设号东 22 西 23 南 21 北 20）。
 * 玩家选一个奴隶去攻打：赢了俘虏对方入队、拿钱、拿牌（FLAG:92 置位）；
 * 四门全下（FLAG:92 == 15）后菜单只剩总结叙述。战斗本体是
 * ere/system/invasion/invasion-arcana-battle.js 的 arcana_battle（同一张工单一并实现）。
 *
 * 移植说明（有意保留的写法差异）：
 *   - 勇者选择列表的非妊娠分支里，无效输入（RESULT < 0、越界）GOTO
 *     INPUT_LOOP1——跳进**妊娠出撃可**分支的循环头，列表改按无妊娠
 *     过滤重渲染、且后续选择也按该过滤
 *     映射。这是菜单代码的复制粘贴事故，保留为「无效输入把列表模式翻到
 *     妊娠允许」（mode 翻转）；MAX_PAGE 在进入列表前算一次、
 *     翻转后不重算，同样保留。
 *     **这两条检查与妊娠分支内的同款在
 *     EraElectron 都是引擎死路径**：列表项与 1000/999/1001 都以
 *     printButton 输出，引擎渲染层只回传本轮已打印按钮的快捷键，越界值
 *     根本送不到游戏代码（#130；page-invasion.js 的同款结论见
 *     test/page-invasion.test.js）。保留该写法不是为了实跑。
 *   - 候选行的 [可以攻击] 着色段（SETCOLOR 255,100,100）无引擎
 *     通道；条件 CFLAG:0 > 1 && COUNT != 0 对候选过滤（CFLAG:0 == 2）
 *     恒真，按恒真并入行文本。列宽对齐（%SAVESTR:COUNT,12,LEFT% 等）
 *     不镜像，page-select-target.js 的行文本先例。
 *   - TARGET = A_ARCANA 的全局换手被 wearing_cloth_able 的形参吸收
 *     （#5 决议第六条）；战斗侧 duel_attack 自管 target。
 *   - SAVESTR:A = %NAME:A% 在 ere 侧是 no-op——
 *     callname:-1 已是名前（#5 决议；enter-enemy.js 文件头同款说明），
 *     CSTR:1 照写。
 *   - A_ARCANA = CHARANUM - 1（敗北側同式）在扁平化
 *     模型（#21）下角色号 = 预设号，直接用 a_arcana（chara-custom.js
 *     char_append 先例）。
 *   - 跨域写一律走门面（#71；本文件属 invasion 域）：FLAG:92（era_flag.
 *     arcana_fort_stage）、MONEY/EX_FLAG:4444（era_flag.money /
 *     era_exflag.legit_money，#175 的镜像对）、CFLAG:1/状态、CFLAG:550/6/
 *     15/CSTR:1/451-457（chara 门面）、ABL:31（train）、EXP:0/5/10
 *     （dungeon）、FLAG:1/2（game.event，狂王线败北清槽）、BASE:0/1
 *     （dungeon）。FLAG:5/60/500 只读。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');

/** 堡垒攻略的选人屏页脚：上一页 [1000] / 返回 [999] / 下一页 [1001]（0-4 是堡垒） */
const FORT_PREV_KEY = 1000;
const FORT_BACK_KEY = 999;
const FORT_NEXT_KEY = 1001;
const era_flag = require('#/era-utils/era-flag');
const era_exflag = require('#/era-utils/era-exflag');
const { print_button_grid } = require('#/utils/button-grid');
const { change_screen } = require('#/utils/screen-change');
const {
  char_body_generate_wapped,
  char_size_generate,
} = require('#/system/chara/chara-body');
const { wearing_cloth_able } = require('#/system/train/cloth');
const { add_chara_ex } = require('#/system/chara/chara-ex');
const { cn_rebuild } = require('#/system/chara/chara-name');
const { st_up } = require('#/system/dungeon/dungeon-lvup');
const { party_char_del } = require('#/system/dungeon/dungeon-party');
const { arcana_battle } = require('#/system/invasion/invasion-arcana-battle');
const { default_rand } = require('#/utils/numeric');
const { SETTING_MASK } = require('#/data/setting-const');
const { chara_name } = require('#/utils/callname-utils');
/** 名字承载（#5 决议：SAVESTR:x ↔ callname:x:-1） */

/** 每页候选数（#DIM NUM_PAGE = 26） */
const NUM_PAGE = 26;

/**
 * 勇者选择候选条件（非妊娠版比妊娠允许版多一条
 * TALENT:153 == 0）：状态 0/7 + 爱(85)或淫乱(76) + 种族(CFLAG:0) == 2 +
 * 非魔王。开场侦察用同一条件、无妊娠项。
 * @param {number} cid 候选角色
 * @param {boolean} pregnant_ok 妊娠者可出击（GETBIT(FLAG:5,10)）
 * @returns {boolean}
 */
function is_candidate(cid, pregnant_ok) {
  const state = EraChara.get(cid).cflag.state;
  if (state !== 0 && state !== 7) {
    return false;
  }
  if (
    EraChara.get(cid).talent.in_love !== 1 &&
    EraChara.get(cid).talent.lewd !== 1
  ) {
    return false;
  }
  if (EraChara.get(cid).cflag.sale_and_assistant !== 2 || cid === 0) {
    return false;
  }
  return pregnant_ok || EraChara.get(cid).talent.pregnant === 0;
}

/**
 * arcana_fort：圣灵骑士堡垒攻略主体。
 * @param {(n: number) => number} [rand] RAND:N 随机源（缺省均匀随机）
 * @param {object} [move_ctx] 战斗上下文（透传 arcana_battle）
 * @returns {Promise<number>} 1 = 回合已耗（打了一仗），
 *   0 = 取消（撤退/无候选/已全破）
 */
async function arcana_fort(rand = default_rand, move_ctx = {}) {
  const settings = era_flag.game_settings;
  const stage = era_flag.arcana_fort_stage;

  // === 入场叙述 ===
  if (stage !== 0) {
    if (stage === 15) {
      // 四门全破
      era.print('圣灵骑士全部都被打倒了，四个据点也都被攻陷了。');
      await era.waitAnyKey();
      era.print('然后，你得到了四张独特的牌，有何作用呢？');
      await era.waitAnyKey();
      era.print(
        '（作为狂王的情妇及亲卫队长，也许在金红桃身上能得到一点情报？）',
      );
      await era.waitAnyKey();
      return 0;
    }
    if (stage === 14 || stage === 13 || stage === 11 || stage === 7) {
      // 捕獲３人：只剩一位（PRINT×N 接收尾的 PRINTW 是
      // **同一条显示行**，ere 侧拼成一串再打一次）
      let last_one = '';
      if ((stage & 1) === 0) {
        last_one += '黑方片';
      }
      if ((stage & 2) === 0) {
        last_one += '银黑桃';
      }
      if ((stage & 4) === 0) {
        last_one += '白梅花';
      }
      if ((stage & 8) === 0) {
        last_one += '金红桃';
      }
      await era.printAndWait(
        `最后只剩下${last_one}一位圣灵骑士，决战时刻临近了……`,
      );
    } else if (
      stage === 3 ||
      stage === 5 ||
      stage === 9 ||
      stage === 6 ||
      stage === 10 ||
      stage === 12
    ) {
      // 捕獲２人
      era.print('现在打倒了两位圣灵骑士，还剩下两个堡垒……');
      await era.waitAnyKey();
    } else if (stage === 1 || stage === 2 || stage === 4 || stage === 8) {
      // 捕獲１人（同为 PRINT×N + PRINTW 串成的同一条显示行）
      let knight_name = '';
      if (stage === 1) {
        knight_name = '黑方片';
      }
      if (stage === 2) {
        knight_name = '银黑桃';
      }
      if (stage === 4) {
        knight_name = '白梅花';
      }
      if (stage === 8) {
        knight_name = '金红桃';
      }
      await era.printAndWait(
        `你的奴隶，将伟大的圣灵骑士${knight_name}打倒了，还剩下三位圣灵骑士……`,
      );
    }
  } else {
    // 初回：俘虏情报 + 有无可派刺客（侦察条件无妊娠项）
    era.print(
      '有俘虏说，狂王的亲卫队【圣灵骑士】正在为进攻你的地下城而在东南西北四个堡垒里特训着。',
    );
    await era.waitAnyKey();
    era.print(
      '其它的俘虏也有提起，圣灵骑士正在为封印你的整个地下城而进行了某种仪式。',
    );
    await era.waitAnyKey();
    era.print('其它不同种族的人，也都或多或少地提到【圣灵骑士堡垒】这东西。');
    await era.waitAnyKey();
    era.print('听起来像是有意传播的谣言呢。');
    await era.waitAnyKey();
    if (era.getAddedCharacters().some((cid) => is_candidate(cid, true))) {
      era.print('但是，从中看出机会的你反而命令你的奴隶去捕捉圣灵骑士……');
      await era.waitAnyKey();
    } else {
      era.print(
        '圣灵骑士全是一骑当千的高手，手下的怪物想必去到也只有被秒杀的份了吧。',
      );
      await era.waitAnyKey();
      era.print('要把这样的猛士抓回来调教，看来必须派遣刺客才行……');
      await era.waitAnyKey();
      return 0;
    }
  }

  // === 東西南北の門 ===
  era.drawLine();
  era.print('要向哪个堡垒派遣刺客呢？必须打倒圣灵骑士才算胜利。');
  await era.waitAnyKey();
  // 已攻占的门不是按钮（PRINTL [*] 文本行），输入对应编号会被
  // 引擎拒收（#130；文件头「引擎死路径」条）
  if ((stage & 1) !== 0) {
    era.print('[*] - 东方堡垒（已攻占）');
  } else {
    era.printButton('- 东方堡垒', 0);
  }
  if ((stage & 4) !== 0) {
    era.print('[*] - 西方堡垒（已攻占）');
  } else {
    era.printButton('- 西方堡垒', 1);
  }
  if ((stage & 2) !== 0) {
    era.print('[*] - 南方堡垒（已攻占）');
  } else {
    era.printButton('- 南方堡垒', 2);
  }
  if ((stage & 8) !== 0) {
    era.print('[*] - 北方堡垒（已攻占）');
  } else {
    era.printButton('- 北方堡垒', 3);
  }
  era.printButton('- 撤退', 4);

  // $INPUT_LOOP（GOTO 重问不重画）
  let tmp_arcana = -1;
  for (;;) {
    const result = await era.input();
    if (result === 4) {
      return 0;
    }
    if (result >= 5 || result < 0) {
      continue;
    }
    if ((stage & 1) !== 0 && result === 0) {
      continue;
    }
    if ((stage & 4) !== 0 && result === 1) {
      continue;
    }
    if ((stage & 2) !== 0 && result === 2) {
      continue;
    }
    if ((stage & 8) !== 0 && result === 3) {
      continue;
    }
    tmp_arcana = result; // TMP_ARCANA = RESULT
    break;
  }

  // === 勇者選択 ===
  // GETBIT(FLAG:5,10) 妊娠出撃可 → 允许妊娠（TALENT:153）者出击
  let pregnant_ok = (settings & SETTING_MASK.PREGNANCY_INTERCEPT) !== 0;
  let candidates = era
    .getAddedCharacters()
    .filter((cid) => is_candidate(cid, pregnant_ok));
  if (candidates.length === 0) {
    // *没有可以攻击的勇士*
    era.print('*没有可以攻击的勇士*');
    await era.waitAnyKey();
    return 0;
  }
  // MAX_PAGE（0 起；翻转后不重算——文件头）
  let max_page = Math.ceil(candidates.length / NUM_PAGE) - 1;
  let no_page = 0; // #DIM NO_PAGE = 0

  let y_arcana = 0;
  // $INPUT_LOOP1 / $INPUT_LOOP2 的合并循环：模式即所在分支
  for (;;) {
    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    // 每轮重扫（REPEAT CHARANUM 重过滤）；无效输入会把模式翻到
    // 妊娠允许（GOTO INPUT_LOOP1，文件头）
    candidates = era
      .getAddedCharacters()
      .filter((cid) => is_candidate(cid, pregnant_ok));
    era.drawLine();
    era.print('派遣谁去攻击呢？');
    era.drawLine();
    candidates.forEach((cid, index) => {
      if (index >= no_page * NUM_PAGE && index < (no_page + 1) * NUM_PAGE) {
        // 行文本（[可以攻击] 恒真并入，见文件头）
        era.printButton(
          `${chara_name(cid)} LV${EraChara.get(cid).cflag.level} 攻击${
            EraChara.get(cid).cflag.attack
          } 防御${EraChara.get(cid).cflag.defense} [可以攻击]`,
          index,
        );
      }
    });
    era.drawLine();
    print_button_grid(
      [
        [FORT_PREV_KEY, '- 上一页'],
        [FORT_BACK_KEY, '- 返 回'], // PRINTLC（写两个空格也会被引擎折叠成一个，故只写一个）
        [FORT_NEXT_KEY, '- 下一页'],
      ],
      3,
    );

    const result = await era.input();
    if (result === FORT_PREV_KEY) {
      // 上一页；页首不进，停留在本分支
      if (no_page > 0) {
        no_page -= 1;
      }
      continue;
    }
    if (result === FORT_NEXT_KEY) {
      // 下一页；页尾不进，停留在本分支
      if (no_page < max_page) {
        no_page += 1;
      }
      continue;
    }
    if (result === FORT_BACK_KEY) {
      return 0; // 返  回
    }
    if (result < 0 || result >= candidates.length) {
      // RESULT < 0 或超出本页计数 → GOTO INPUT_LOOP1
      pregnant_ok = true;
      continue;
    }
    y_arcana = candidates[result]; // 序号 → 角色号
    break;
  }

  // === 東西南北の遭遇叙述 ===
  // 曾为勇者（TALENT:167-170）走「曾经的同伴」分支；CFLAG:40 == 0 全裸
  const former_hero =
    EraChara.get(y_arcana).talent.gold_heart !== 0 ||
    EraChara.get(y_arcana).talent.silver_spade !== 0 ||
    EraChara.get(y_arcana).talent.black_diamond !== 0 ||
    EraChara.get(y_arcana).talent.white_club !== 0;
  const naked = EraChara.get(y_arcana).cflag.clothing_state === 0;
  const print_w = async (text) => {
    era.print(text);
    await era.waitAnyKey();
  };
  if (tmp_arcana === 0) {
    // 東の砦 黑方片
    if (former_hero) {
      await print_w('在东方堡垒遇到了黑方片，把剑插在地上，双臂交叉抱于胸前。');
      await print_w(
        `黑方片看着曾经是同伴的${chara_name(y_arcana)}，皱起了眉头。`,
      );
      await print_w(
        '「怎么会这样，难道你已经成为了魔王的手下了吗？…………没办法了，事已至此，受伤可别怪我！做好觉悟吧！！」',
      );
      if (naked) {
        await print_w('「竟然派你全裸来战斗……魔王这混蛋，绝对不可原谅！！」');
      }
      await print_w('黑方片犹豫了一下，但还是挥舞着黑亮的大剑发起了袭击。');
    } else {
      await print_w('在东方堡垒遇到了黑方片，把剑插在地上，双臂交叉抱于胸前。');
      await print_w(
        '「等着我来解放你。唉……可悲的人啊，放弃了勇者光明的未来去做魔王的爪牙，真是何苦！」',
      );
      if (naked) {
        await print_w('「被全裸地派来战斗，真是值得同情啊！」');
      }
      await print_w('黑方片挥舞着黑亮的大剑发起了袭击。');
    }
  } else if (tmp_arcana === 1) {
    // 西の砦 白梅花
    if (former_hero) {
      await print_w(
        '在西方堡垒遇到了白梅花，发现刺客的她把正在看的书塞回了长袍内。',
      );
      await print_w(
        `白梅花看着曾经是同伴的${chara_name(y_arcana)}，瞪大了眼睛。`,
      );
      await print_w(
        '「哎呀呀…你成了魔王的奴隶真令人意外呢，我还以为你会咬舌自尽之类的。」',
      );
      if (naked) {
        await print_w('「而且要全裸着和我对战啊？稍微有点后悔了吗？」');
      }
      await print_w(
        '白梅花眼神突然变得凌厉了起来，举起雪白的魔杖开始咏唱起咒文！',
      );
    } else {
      await print_w(
        '在西方堡垒遇到了白梅花，发现刺客的她把正在看的书塞回了长袍内。',
      );
      await print_w(
        '「唉…我才刚开始看这本书没多久啊…能让我快点把书看完再来应付你么？…不行么？真没办法呢……」',
      );
      if (naked) {
        await print_w('「哇…全裸战斗这种事…是魔王的恶趣味？」');
      }
      await print_w(
        '白梅花无奈地叹着气，但雪白的魔杖却突然开始放出强烈的魔力波动！',
      );
    }
  } else if (tmp_arcana === 2) {
    // 南の砦 银黑桃
    if (former_hero) {
      await print_w(
        '在南方堡垒遇到了银黑桃，穿着全套黑色的忍者服，完全不像被偷袭的样子。',
      );
      await print_w(
        `银黑桃看着曾经是同伴的${chara_name(y_arcana)}，发出了一声吃惊的声音。`,
      );
      await print_w(
        '「原来如此，与你为敌我也从未想过。既然如此，我也要认真起来了！」',
      );
      if (naked) {
        await print_w('「哪，哪怕你全裸，我也是不会分心的！！」');
      }
      await print_w('银黑桃用脚在地上一踏，分出了分身袭击过来了！');
    } else {
      await print_w(
        '在南方堡垒遇到了银黑桃，穿着全套黑色的忍者服，完全不像被偷袭的样子。',
      );
      await print_w(
        '「哎呀哎呀……这样引你们过来然后捕获实在与我的个性不符…不过这也是狂王大人的命令，效忠一个主公也是一件很艰难的事呢。」',
      );
      if (naked) {
        await print_w('「啊……对了……我还想问你们，全裸了防御力也不下降的么？」');
      }
      await print_w('银黑桃分出了分身袭击过来了！');
    }
  } else if (tmp_arcana === 3) {
    // 北の砦 金红桃
    if (former_hero) {
      await print_w(
        '在北方堡垒遇到了作为亲卫队长的金红桃，金色的铠甲闪烁着犹如太阳一样的光芒，隐约可见有符文在光芒里浮动着。',
      );
      await print_w(
        `金红桃看着曾经是同伴的${chara_name(y_arcana)}，露出了一瞬间的悲伤，但马上又重振了精神。`,
      );
      await print_w(
        '「哎呀呀……真令人为难，我也不想和曾经的同伴兵戎相见但这也是狂王大人的命令～所以……」',
      );
      if (naked) {
        await print_w('「呵呵呵……特意全身赤裸地来挑战是为了被侵犯的么？」');
      }
      await print_w('金红桃微笑着，举起毫不留情的剑刺过来了！');
    } else {
      await print_w(
        '在北方堡垒遇到了作为亲卫队长的金红桃，金色的铠甲闪烁着犹如太阳一样的光芒，隐约可见有符文在光芒里浮动着。',
      );
      await print_w('「欢迎光临～可怜的魔王奴隶哦♪～请务必让我愉悦一下呢！」');
      if (naked) {
        await print_w(
          '「特意全裸出现是为了展示自己的变态么？那个细嫩的肌肤就让我刻点什么上去吧！」',
        );
      }
      await print_w('金红桃微笑着，举起毫不留情的剑刺过来了！');
    }
  }

  // === キャラ追加 ===
  const KNIGHTS = {
    0: { preset: 22, weapon: 40 + 9000 + 900000 }, // 東 黑方片：剑·強度9·暗黑
    1: { preset: 23, weapon: 41 + 9000 + 600000 }, // 西 白梅花：法杖·強度9·寒冰
    2: { preset: 21, weapon: 44 + 9000 + 300000 }, // 南 银黑桃：手里剑·強度9·致命
    3: { preset: 20, weapon: 50 + 10000 + 400000 }, // 北 金红桃：细剑·強度10·强击
  };
  const knight = KNIGHTS[tmp_arcana];
  const a_arcana = knight.preset; // A = CHARANUM-1（扁平化 = 预设号，文件头）
  era.addCharacter(a_arcana); // 等 ADDCHARA 22
  await add_chara_ex(a_arcana); // 等 ADDCHARA_EX(CHARANUM-1)
  // SAVESTR:A = %NAME:A% 是 no-op（文件头）；CSTR:1 照写
  EraChara.get(a_arcana).cstr.joined_name = chara_name(a_arcana); // 等 CSTR:A:1
  if (tmp_arcana === 1) {
    EraChara.get(a_arcana).abl.masturbation_addiction = 1; // ABL:A:31 = 1
    EraChara.get(a_arcana).exp.masturbation_exp = 30; // EXP:A:10 = 30
  }
  if (tmp_arcana === 2) {
    EraChara.get(a_arcana).exp.masturbation_exp = 10; // EXP:A:10 = 10
  }
  if (tmp_arcana === 3) {
    EraChara.get(a_arcana).exp.vagina_exp = 20; // EXP:A:0 = 20
    if (era_flag.crazylord_gender === 0 || era_flag.crazylord_gender === 2) {
      // 狂王が男か扶她ならば精液经验（EXP:A:5 = EXP:A:0）
      EraChara.get(a_arcana).exp.intercourse_exp =
        EraChara.get(a_arcana).exp.vagina_exp;
    }
    EraChara.get(a_arcana).cflag.first_sex_partner = 105; // 初体験の相手は狂王
  }
  EraChara.get(a_arcana).cflag.weapon = knight.weapon; // 等 初期装備（三段编码累加）
  EraChara.get(a_arcana).cflag.random_name_index = rand(80); // 名前決定

  // === 衣装与身体 ===
  // TARGET = A_ARCANA——全局换手被 wearing_cloth_able 的形参吸收
  wearing_cloth_able(a_arcana);
  char_body_generate_wapped(a_arcana, rand);

  // === レベルアップ処理 ===
  const level_ups = era_flag.hero_base_level_bonus;
  for (let i = 0; i < level_ups; i += 1) {
    st_up(a_arcana, rand);
  }

  // 体力/气力回满
  EraChara.get(a_arcana).base.stamina = EraChara.get(a_arcana).maxbase.stamina;
  EraChara.get(a_arcana).base.willpower =
    EraChara.get(a_arcana).maxbase.willpower;

  // === 戦闘 ===
  const battle_result = await arcana_battle(y_arcana, a_arcana, rand, move_ctx);

  // === 勝ち ===
  if (battle_result === 2) {
    era.drawLine();
    era.print(`圣灵骑士${chara_name(a_arcana)}战败了…`);
    // 赏金（MONEY / EX_FLAG:4444 镜像）
    const gain = 1000 * EraChara.get(a_arcana).cflag.level;
    era_flag.money += gain;
    era_exflag.legit_money += gain;
    era.print(`获得了${gain}G！`);
    await era.waitAnyKey();
    // 的 PRINT 而且 与各门的 PRINTW 牌是同一条显示行
    // 各门的牌、台词与 FLAG:92 置位；CHAR_SIZE_GENERATE 的
    // 人类换算年龄（東 21 / 西 27 / 南 24 / 北 18）
    const gate_age = { 0: 21, 1: 27, 2: 24, 3: 18 }[tmp_arcana];
    const gate_texts = {
      0: ['获得了黑方片持有的【方片Ａ】牌。', '「我居然输了………」'],
      1: [
        '获得了白梅花持有的【梅花Ａ】牌。',
        '「战败也是我的命运么？…我那无法解读的预言，见到了魔王的话，会明白吗………」',
      ],
      2: ['获得了银黑桃持有的【黑桃Ａ】牌。', '「真是的………放开我！」'],
      3: [
        '获得了金红桃持有的【红桃Ａ】牌。',
        '「怎么这样……狂王大人！救救我啊！！」',
      ],
    }[tmp_arcana];
    await print_w(`而且${gate_texts[0]}`);
    await print_w(
      `然后，被俘虏了的${chara_name(a_arcana)}被带到你的地下城了………`,
    );
    await print_w(gate_texts[1]);
    // FLAG:92 |= 位
    era_flag.arcana_fort_stage = stage | { 0: 1, 1: 4, 2: 2, 3: 8 }[tmp_arcana];
    // CALL CHAR_SIZE_GENERATE（RESULT:0-6 带出）
    const size = char_size_generate(a_arcana, gate_age, 0, rand);

    // GETBIT(FLAG:5,12)||GETBIT(FLAG:5,15)：体型回写 451-457
    if (
      (settings & SETTING_MASK.SHOW_AGE) !== 0 ||
      (settings & SETTING_MASK.SHOW_SIZE) !== 0
    ) {
      EraChara.get(a_arcana).cflag.age = size[0];
      EraChara.get(a_arcana).cflag.race_age = size[1];
      EraChara.get(a_arcana).cflag.height = size[2];
      EraChara.get(a_arcana).cflag.weight = size[3];
      EraChara.get(a_arcana).cflag.bust = size[4];
      EraChara.get(a_arcana).cflag.waist = size[5];
      EraChara.get(a_arcana).cflag.hip = size[6];
    }
  } else if (battle_result === 0) {
    // === 負け ===
    if ((settings & SETTING_MASK.NTR) !== 0) {
      // 狂王线：前回の助手・調教対象だった場合はフラグを空に
      if (era_flag.last_train_target === y_arcana) {
        era_flag.last_train_target = -1;
      }
      if (era_flag.last_assistant === y_arcana) {
        era_flag.last_assistant = -1;
      }
    }
    // 临时骑士移除（A_ARCANA = CHARANUM-1，扁平化直传预设号）
    party_char_del(a_arcana);
    era.removeCharacter(a_arcana);
    cn_rebuild();
  }

  // A/B 清零（ere 侧为局部参数，无全局可清）+ DRAWLINE → RETURN 1
  era.drawLine();
  return 1;
}

module.exports = {
  arcana_fort,
};
