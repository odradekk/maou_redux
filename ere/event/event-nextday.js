/**
 * @file 日程推进 EVENTNEXTDAY 与翌朝事件 EVENTNEWDAY（issue #115 起步，
 * #400（N16）扩成全路径）。
 *
 * 调用关系：
 *   - EVENTNEXTDAY 由 #PRI 档在日推进时调用（先于 DAY:0 += 1）
 *     ——ere/event/event-turnend.js；
 *   - EVENTNEWDAY 由普通档在日推进回合（TIME==0）调用
 *     ——ere/system/turnend-settle.js；
 *   - MAOU_TENSHIN 另由 EVENTEND 的魔王倒下分支调用——ere/event/event-end.js；
 *   - MAOU_KOUHO 的另一处调用点在 charadead_check 内（自 #548 起为真身，
 *     ere/event/event-aftertrain.js）。
 *
 * 移植说明：
 *   - 熏香洗濯链、出产三 CALL、running_cost、sometimes_she_comes_back、
 *     誕生日、特定日付这些调用点目前没有接入——其中 running_cost 与
 *     sometimes_she_comes_back 本体已移植并导出，直接驱动可测（调用点
 *     仍留注释）。
 *   - 指针不落（#5 决议第六条）：旧引擎用 TARGET/COUNT/全局 A-Z 在函数间传值，
 *     ere 侧一律显式传参；本文件内需要时改 era_flag.target 并在轮末还原
 *     （dog_walk 的 SAVE_TARGET 同款）。
 *   - 角色名/称呼的读数源是 callname 表（utils/callname-utils.js，本作
 *     里 = 名前）；角色姓名播报一律 chara_name(cid)。
 *   - EVENTNEWDAY 的影寿命循环（TALENT:292 魔王之影）当前
 *     不可达（292 无写入路径）——按「登记不占位」处理（#119 KYOTEN_EVENT
 *     先例）：代码留接入注释，执行到也不输出。影角色票实现时补真身。
 *   - 处女条件与注释「处女の場合善恶值上昇」的字面语义相反——条件按原样保留，
 *     以注释存疑。
 *   - running_cost 的人气梯子升序书写，70/90 两支不可达；
 *     maou_kouho 的内层重扫净效果是「最后一个候补胜出」——两处书写瑕疵
 *     书写瑕疵都照写并在各自 JSDoc 里写明证明。
 *   - 调教期专表的读写在调教外会失效（EraElectron 的 tflag/tequip/palam 随
 *     endTrain 删除）：TFLAG:13/14 走 game.train 的调教外通道，TEQUIP:35
 *     （安全套）改函数内局部，欲情读调教结束时存下的 CFLAG:668
 *     （system/train/train-end.js 的 save_train_desire）——三处各自在使用点
 *     旁记了数据来源。
 *   - 三处 `[0] - 好的 / [1] - 不要` 式选项
 *     升格为 `era.printButton`（PR #53 通则，正文不写 [编号] 前缀；#572）。
 *     随之「其余值 GOTO INPUT_LOOP」的重问支没有受理面（引擎按白名单拒收），
 *     已随 #953 删除（三处都只剩一次 input）。
 */
const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_item = require('#/era-utils/era-item');
const {
  soul_dislocation,
  swap_chara,
  transfer_soul,
} = require('#/system/chara/chara-soul-transfer');
const { is_state } = require('#/system/flow/game-state');
const { run_endcheck } = require('#/system/ending/endcheck');
const { auto_save } = require('#/page/page-save-load');
const kojo_event = require('#/utils/self-kojo-event');
const era_flag = require('#/era-utils/era-flag');
const era_exflag = require('#/era-utils/era-exflag');
const { chara_name, chara_nickname } = require('#/utils/callname-utils');
// 三张跨边的被调方，皆由并行票交付、这张工单只接入（各自的调用点
// 见下方 run_event_nextday 里的调用处）
const { aphrodisiac_addict } = require('#/event/event-addict');
const { sabbath, sabbath_day } = require('#/event/event-sabbath');
const { tax_get } = require('#/system/stronghold/tax');
const { self_kojo } = require('#/kojo/kojo-system');
const { clothtype_text } = require('#/utils/clothtype-utils');
const { pillory } = require('#/event/event-nextday-pillory');
const {
  in_vagina_m_to_t,
  conception_check_m_to_t,
} = require('#/system/pregnancy');
const { incest } = require('#/system/train/incest');
const { aftertrain_cloth, soiling_cloth_no1 } = require('#/system/train/cloth');
const { curse_equip_ring } = require('#/system/equip/equip-curse');
const { event_video_day } = require('#/system/stronghold/sell-video');
const { ntr_video } = require('#/system/ntr');
const { karma, faith } = require('#/system/chara/chara-stats');
const pregnancy_mod = require('#/system/chara/chara-pregnancy');
const summon_mod = require('#/system/dungeon/monster-summon');
// H8（#177）起 DUNGEON_ROOM_DAY 真身：设施日结算（商店街税入 + 牧场）。
// 随机源不注入（缺省 Math.random）——日结算的税额掷与迷宫推进的随机源
// 同属一个全局随机序列，ere 侧各自缺省即等价
const room_day_mod = require('#/system/dungeon/dungeon-room');
const { default_rand, times } = require('#/utils/numeric');
const { item_of } = require('#/utils/item-of');
const { PALAMLV } = require('#/data/palam-level-const');
const { NOITEM } = require('#/data/noitem-const');
const { CLOTH_BIT } = require('#/data/chara-const');

/** 素质名（%TALENTNAME:n%）的读数源：引擎素质名表 */
function talent_name(n) {
  return era.get(`talentname:${n}`) ?? '';
}

/** 刻印名（%MARKNAME:n%）的读数源 */
function mark_name(n) {
  return era.get(`markname:${n}`) ?? '';
}

/**
 * event_futa_f：不思議の根（TALENT:326）持有者的扶她化确认。
 *
 * 三路分支：0 = 得到【扶她】+【童贞】并清【肉芽诅咒】、
 * 1 = 放弃并只清【肉芽诅咒】、其余 = 重问（#400 落真身，
 * 由日程推进的 `TALENT:326 == 1 && EXP:20 >= 150` 支触发）。
 *
 * @param {number} cid 角色 ID（角色循环的当前目标）
 */
async function event_futa_f(cid) {
  const name = chara_name(cid);
  era.print('（呃…这是什么？）');
  era.print(`${name}要【${talent_name(121)}】化吗？`);
  // 两行选项 → 按钮（PR #53 通则，#572）。本屏只印 0/1，两支各有出口，
  // 原先「其余值 → 重印询问行」的回边没有受理面（#953）
  era.printButton('- 好的', 0); // （正文的 `- ` 是既有文案）
  era.printButton('- 不要', 1);
  if ((await era.input()) === 0) {
    era.print(`${name}获得了【${talent_name(121)}】。`);
    EraChara.get(cid).talent.set(326, 0);
    EraChara.get(cid).talent.set(121, 1);
    EraChara.get(cid).talent.set(1, 1);
  } else {
    era.print(`${name}失去了【${talent_name(326)}】。`);
    EraChara.get(cid).talent.set(326, 0);
  }
  await era.waitAnyKey();
}

/**
 * FLAG:48 的建造位 → 每日追加额（七个 SIF，位 64 另计人数）。
 * 顺序即各 SIF 的书写顺序（加法可交换，保留只为可追溯）。
 */
const RUNNING_COST_FACILITIES = [
  [1, 500], // 個室を拡張
  [2, 100], // ＳＭグッズ
  [4, 1000], // 護衛を雇用
  [32, 500], // 浴室を拡張
  [8, 1800], // 多目的ホール
  [16, 100], // マイク
];

/**
 * running_cost：娼館の維持費と奴隷達の生活費。
 *
 * **目前没有调用点**（调用点被注释掉，ere 侧保持不调用）；本函数导出，
 * 供测试直接驱动（一旦被启用，接上即可）。
 *
 * 人气（EXP:MASTER:91）与贡献度（EXP:MASTER:90）两个乘率梯子已删：这两格
 * 在经验表里没有条目，全库也没有任何写点，恒 0，任何一档都不会命中——
 * 从未生效的功能不恢复（ADR-0008）。维持费的其余部分逐项保留。
 *
 * @returns {Promise<void>}
 */
async function running_cost() {
  let cost = 500; // 基礎維持運営費

  if (era_flag.day_count > 31) cost += 1000;
  if (era_flag.day_count > 51) cost += 2000;

  const facilities = era_flag.facility_bitmap || 0;
  for (const [bit, amount] of RUNNING_COST_FACILITIES) {
    if (facilities & bit) cost += amount;
  }
  if (facilities & 64) cost += (era_flag.facility_headcount || 0) * 500;

  // 基礎生活費（1 人あたり）难度档 × 人数
  const charnum = era.getAddedCharacters().length;
  const difficulty = era_flag.game_settings || 0;
  if (difficulty <= 2 || difficulty === 9) cost += charnum * 100;
  else if (difficulty === 3) cost += charnum * 200;
  else if (difficulty === 4) cost += charnum * 300;
  else if (difficulty === 5) cost += charnum * 400;
  cost -= 100; // MASTER の分は無料or割引

  // 難易度倍率（EASY 0.8 / HARD〜PHANTASM は日数で段階）
  if (difficulty === 1) {
    cost = times(cost, 0.8);
  } else if (difficulty === 3) {
    if (era_flag.day_count <= 20) cost = times(cost, 1.2);
    else if (era_flag.day_count <= 40) cost = times(cost, 1.5);
    else if (era_flag.day_count <= 60) cost = times(cost, 2.0);
    else cost = times(cost, 2.5);
  } else if (difficulty === 4) {
    if (era_flag.day_count <= 20) cost = times(cost, 1.4);
    else if (era_flag.day_count <= 30) cost = times(cost, 1.8);
    else if (era_flag.day_count <= 40) cost = times(cost, 3.0);
    else cost = times(cost, 5.0);
  } else if (difficulty === 5) {
    if (era_flag.day_count <= 15) cost = times(cost, 2.0);
    else if (era_flag.day_count <= 25) cost = times(cost, 4.0);
    else if (era_flag.day_count <= 35) cost = times(cost, 8.0);
    else cost = times(cost, 16.0);
  }

  // 発生条件：最高难度档不发生；EASY 第 20 日、其余第 10 日起
  if (difficulty !== 9) {
    const due =
      (difficulty === 1 && era_flag.day_count >= 20) ||
      (difficulty >= 2 && era_flag.day_count >= 10);
    if (due) {
      // 文案 `…花了${A}……`——紧挨取值的 `$` 是字面量，JS 模板串要写 $$
      era.print(`调教中心的维持费和奴隶们的生活费花了$${cost}……`);
      era.drawLine();
      era_flag.money -= cost; // MONEY -= A
      era_exflag.legit_money -= cost; // EX_FLAG:4444 -= A
    }
  }
}

/**
 * sometimes_she_comes_back：死掉的奴隶偶尔回归。
 *
 * **目前没有调用点**（`;CALL SOMETIMES_SHE_COMES_BACK`、
 * `;D = 0` / `;SIF D` / `;RETURN 1` 全被注释掉），ere 侧保持不调用；本函数导出
 * 供测试直接驱动，返回值即经全局 D 回传的「有人归来」标志。
 *
 * 一次只回来一人：扫到第一个「体力 0」的非 0 号角色即复位
 * 并返回；0 号位（魔王）跳过，不参与判定。
 *
 * @returns {Promise<number>} 1 = 有人归来、
 *   0 = 无人（WAIT 落 await，故整函数异步）
 */
async function sometimes_she_comes_back() {
  const master_name = chara_name(0); // %NAME:MASTER%
  for (const cid of era.getAddedCharacters()) {
    if (cid === 0) {
      continue; // 主人公は判定から省く
    }
    if ((EraChara.get(cid).base.get(0) || 0) === 0) {
      // 体力 = 上限の 1/10（整数除算）、気力 = 上限
      EraChara.get(cid).base.set(
        0,
        Math.floor((EraChara.get(cid).maxbase.get(0) || 0) / 10),
      );
      EraChara.get(cid).base.set(1, EraChara.get(cid).maxbase.get(1) || 0);
      const name = chara_name(cid);
      era.drawLine();
      era.print(
        `早上，${master_name}睁开双眼，发现确实已经死掉了的${name}就站在面前。`,
      );
      era.print('哎呦我的妈！葱油炒蛋花！');
      era.print(`${name}好像什么事都没发生一样，循例进行上午的请安。`);
      era.print(''); // PRINTL（空行）
      await era.waitAnyKey(); // WAIT
      era.print(`${name}回归了……`);
      era.drawLine();
      await era.waitAnyKey(); // WAIT
      return 1; // 一度に帰ってくるのは一人ずつ
    }
  }
  return 0;
}

/** GETCHARA(n) 的等价物：在场返回角色号（= cid，#21 扁平化），不在场 -1 */
function get_chara(no) {
  return era.getAddedCharacters().includes(no) ? no : -1;
}

/**
 * 朝フェラ候选的过滤 + 适性值 A（两个调用点共用同一段
 * 筛选块）。七条排除检查任一命中即返回 null；通过则回 A：
 * `A = 精液中毒(ABL:32)`，再按五项素质各加减 1。
 *
 * @param {number} cid 角色 ID（角色循环的当前角色）
 * @returns {number|null} 适性值（≤ 0 视为不合格时调用方按 null 处理）
 */
function fellatio_aptitude(cid) {
  if (
    (EraChara.get(cid).abl.get(11) || 0) < 4 || // 欲望
    (EraChara.get(cid).abl.get(16) || 0) < 4 || // 侍奉精神
    (EraChara.get(cid).abl.get(32) || 0) < 1 // 精液中毒
  ) {
    return null;
  }
  if ((EraChara.get(cid).base.get(0) || 0) <= 0) return null; // 已死
  if ((EraChara.get(cid).base.get(0) || 0) <= 500) return null; // 濒死
  if (
    EraChara.get(cid).talent.get(154) || // 育儿中
    ((EraChara.get(cid).cflag.get(110) || 0) - 2 <= era_flag.day_count && // 临月
      EraChara.get(cid).talent.get(153))
  ) {
    return null;
  }
  if ((EraChara.get(cid).cflag.get(1) || 0) !== 0) return null; // 不在魔王房间
  if (
    (EraChara.get(cid).cflag.get(601) || 0) !== 0 &&
    (EraChara.get(cid).cflag.get(601) || 0) !== 901
  ) {
    return null; // 未婚或与魔王结婚
  }
  if (EraChara.get(cid).talent.get(151)) return null; // 绝不侍奉
  if ((EraChara.get(cid).mark.get(3) || 0) > 0) return null; // 反抗刻印

  let a = EraChara.get(cid).abl.get(32) || 0;
  if (EraChara.get(cid).talent.get(61)) a += 1; // 不怕污臭
  if (EraChara.get(cid).talent.get(62)) a -= 1; // 反感污臭
  if (EraChara.get(cid).talent.get(63)) a += 1; // 献身的
  if (EraChara.get(cid).talent.get(76)) a += 1; // 淫乱
  if (EraChara.get(cid).talent.get(85)) a += 1; // 爱慕
  return a > 0 ? a : null; // SIF A > 0
}

/**
 * 持有检查（COMABLE 各段的「ITEM:x == 0 && NOITEM == 0」共形，
 * system/train/com-sm.js 同款）——**道具持有**为真时任一项成立。
 * @param {number} i 道具编号
 * @returns {boolean}
 */
function has_item(i) {
  return (item_of(i).count || 0) > 0 || NOITEM.value !== 0;
}

/**
 * 处女献上的十条准入检查，任一条成立即早退。
 * @param {number} cid 当前目标
 * @returns {boolean} true = 该早退
 */
function virgin_offer_blocked(cid) {
  if ((era_flag.virgin_conceded_mode || 0) <= -1) return true; // 処女献上禁止
  if ((era_flag.target ?? 0) < 0) return true; // 調教対象が空
  if (EraChara.get(cid).talent.get(151)) return true; // 绝不侍奉
  if (EraChara.get(cid).talent.get(135)) return true; // 未熟
  if (
    (EraChara.get(cid).talent.get(0) || 0) === 0 ||
    EraChara.get(cid).talent.get(122)
  ) {
    return true; // 非处女或男人
  }
  if (
    (EraChara.get(0).talent.get(122) || 0) === 0 &&
    (EraChara.get(0).talent.get(121) || 0) === 0
  ) {
    return true; // 主人既非男人也非扶她
  }
  if (
    (EraChara.get(cid).talent.get(85) || 0) === 0 &&
    (EraChara.get(cid).talent.get(76) || 0) === 0
  ) {
    return true; // 既无爱也无淫乱
  }
  if (
    (EraChara.get(cid).abl.get(10) || 0) +
      (EraChara.get(cid).abl.get(11) || 0) +
      (EraChara.get(cid).abl.get(16) || 0) <=
    10
  ) {
    return true; // 顺+欲+侍奉 ≤ 10
  }
  if ((EraChara.get(cid).base.get(0) || 0) < 500) return true; // 瀕死
  if ((EraChara.get(cid).cflag.get(71) || 0) > 0) return true; // 処女膜再生済
  if (
    (EraChara.get(cid).cflag.get(42) || 0) === 79 &&
    ((EraChara.get(cid).cflag.get(49) || 0) === 0 ||
      (EraChara.get(cid).cflag.get(50) || 0) === 0)
  ) {
    return true; // 貞操帯の鍵
  }
  const status = EraChara.get(cid).cflag.get(1) || 0; // 魔王部屋にいない
  if (status !== 0 && status !== 1) return true;
  if (
    (era_flag.virgin_conceded_mode || 0) === 0 &&
    EraChara.get(cid).cflag.get(62)
  ) {
    return true; // もうダメだぞ（一次限定の発生済）
  }
  return false;
}

/**
 * 判定变量 S：`-RAND:3` 起步，爱/淫乱各行按能力档加值，欲情达第 4 档的两档
 * 各 +1（读调教结束时存下的 CFLAG:668），再叠快感/贞操/好奇/戒备四项。
 * S ≤ 0 即「这次不发生」。
 *
 * @param {number} cid 当前目标
 * @param {(n: number) => number} rand 随机源
 * @returns {number} 判定值
 */
function virgin_offer_score(cid, rand) {
  let s = -rand(3); // S = (RAND:3 * -1)
  if (EraChara.get(cid).talent.get(85)) {
    // 爱 → 顺从档
    const loyalty = EraChara.get(cid).abl.get(10) || 0;
    if (loyalty === 4) s += 1;
    else if (loyalty === 5) s += 2;
    else if (loyalty >= 6) s += 3;
  }
  if (EraChara.get(cid).talent.get(76)) {
    // 淫乱 → 欲望档
    const desire = EraChara.get(cid).abl.get(11) || 0;
    if (desire === 4) s += 1;
    else if (desire === 5) s += 2;
    else if (desire >= 6) s += 3;
  }
  // 欲情达 PALAMLV:4，两档各 +1（高档含低档，故最多 +2）。欲情读的是调教
  // 结束时存下的 CFLAG:668：PALAM 是调教期专表、随 endTrain 整表删除，本函数
  // 跑在日循环里，值由 system/train/train-end.js 的 save_train_desire 在关窗
  // 前落进 cflag。
  if (
    (EraChara.get(cid).abl.get(11) || 0) >= 5 &&
    (EraChara.get(cid).abl.get(16) || 0) >= 5 &&
    EraChara.get(cid).cflag.get(668) >= PALAMLV[4]
  ) {
    s += 1;
  }
  if (
    (EraChara.get(cid).abl.get(11) || 0) >= 4 &&
    (EraChara.get(cid).abl.get(16) || 0) >= 4 &&
    EraChara.get(cid).cflag.get(668) >= PALAMLV[4]
  ) {
    s += 1;
  }
  if (EraChara.get(cid).talent.get(70))
    s += 1; // 接受快感
  else if (EraChara.get(cid).talent.get(71)) s -= 2; // 否定快感
  if (EraChara.get(cid).talent.get(30))
    s -= 2; // 看重贞操
  else if (EraChara.get(cid).talent.get(31)) s += 1; // 看轻贞操
  if (EraChara.get(cid).talent.get(27)) s += 1; // 好奇心
  if (EraChara.get(cid).talent.get(27)) s -= 2; // 戒备森严（与好奇心同读 TALENT:27）
  return s;
}

/**
 * 亲族关系编码 → CFLAG:15 的九档映射（两张
 * 同构表，后者是魔王侧）。表驱动等价于 ELSEIF 链：按顺序取首个命中。
 * @param {number} relation TFLAG:14
 * @param {boolean} is_male 对应角色的男人素质
 * @param {boolean} master_side 魔王侧（表号不同）
 * @returns {number} 命中则返回编码，未命中返回 null
 */
function first_experience_code(relation, is_male, master_side) {
  const table = master_side
    ? [
        [2, true, 300],
        [2, false, 301],
        [3, true, 306],
        [3, false, 307],
        [4, true, 304],
        [4, false, 305],
        [5, true, 309],
        [6, false, 308],
      ]
    : [
        [1, true, 300],
        [1, false, 301],
        [3, true, 304],
        [3, false, 305],
        [4, true, 306],
        [4, false, 307],
        [5, false, 308],
        [6, true, 309],
      ];
  for (const [rel, male, code] of table) {
    if (relation === rel && is_male === male) return code;
  }
  return null;
}

/**
 * offervirgin_check：调教对象主动献上处女。
 *
 * 结构：十条准入检查（`virgin_offer_blocked`）→ 判定值 S（`virgin_offer_score`，
 * S ≤ 0 即不发生）→ 询问（INPUT 循环，非 0/1 重问）→ 拒绝支（顺从 -2 带下限、
 * 收回贞操带钥匙、一次限定落 CFLAG:62）→ 破处支（安全套二问、经验与珠结算、
 * 初体验记录、亲族关系编码）→ 收尾。
 *
 * **跨边（不在位）**：`CALL IN_VAGINA_M_TO_T` /
 * `CALL CONCEPTION_CHECK_M_TO_T` 属妊娠判定的并行票交付内容
 * （#401），这张工单不接入。
 *
 * @param {(n: number) => number} [rand] 随机源
 * @returns {Promise<number>} 1 = 献上成立、0 = 未发生/被拒
 */
async function offervirgin_check(rand = default_rand) {
  const cid = era_flag.target;
  if (virgin_offer_blocked(cid)) {
    return 0;
  }
  const s = virgin_offer_score(cid, rand);
  if (s <= 0) {
    return 0;
  }

  const name = chara_name(cid);
  const master = chara_nickname(0); // %CALLNAME:MASTER%
  // TEQUIP:35（安全套使用フラグ）在 EraElectron 里
  // 是**调教期专表**：三段寻址在调教外被引擎静默丢弃，写不进去也读不回来。
  // 该变量用途全程在本函数内（置 0 → 也许置 1 → 判一次 → 复位 0），与 TFLAG
  // 同属「调教外借调教期变量」的情形，改由函数内局部承载（#5：临时变量按
  // JS 局部处理），语义与在引擎里可执行的等价物一致。
  let condom = 0; // TEQUIP:35 = 0
  await era.printAndWait('＜奉献处女＞'); // printw
  era.print(`一天又过去了，${master}正准备上床睡觉，`);
  await era.printAndWait(`${name}带着害羞但又坚毅的神情，造访了你的房间。`);
  await era.printAndWait(
    '双腿摩擦着，手足无措，面红耳赤，看来是想把自己的处女奉献给你……',
  );
  if (EraChara.get(cid).cflag.get(49)) {
    era.print(`那只手，曾经那么的抗拒${master}，`);
    await era.printAndWait('而现在，正紧紧地握着自己贞操带的钥匙。');
    await era.printAndWait('看来是为了今晚，拼命地找回来了。');
  }
  if (EraChara.get(cid).talent.get(273)) {
    era.print('封印的力量，现在在本人欲望的冲击下摇摇欲坠。');
    await era.printAndWait(
      '在她本人的帮助下，想要现在突破封印，应该变得容易了吧。',
    );
  }

  era.print(`要夺取${name}的处女吗？`);
  // 两行选项 → 按钮（PR #53 通则，#572）；本屏只印 0/1，原先「其余值 →
  // 重问」的回边没有受理面（#953）
  era.printButton('- 等你很久了！', 0);
  era.printButton('- 继续等着吧你……', 1);
  const answer = await era.input();

  if (answer === 1) {
    // 拒绝支
    era.print(`${name}失望而归，作为女孩子的自尊，遭到了毁灭性打击。`);
    EraChara.get(cid).abl.set(10, EraChara.get(cid).abl.get(10) + -2); // ABL:10 -= 2
    if ((EraChara.get(cid).abl.get(10) || 0) < 0) {
      EraChara.get(cid).abl.set(10, 0);
      await era.printAndWait(
        `${era.get('ablname:10') ?? ''}降低为${EraChara.get(cid).abl.get(10) || 0}。`,
      );
    }
    if (EraChara.get(cid).cflag.get(49)) {
      await era.printAndWait(`${name}的贞操带的钥匙拿回来了。`);
      EraChara.get(cid).cflag.set(49, 0); // CFLAG:49 = 0
      EraChara.get(cid).cflag.set(50, 0); // （注释：不清会飞回奴隶手里）
    }
    if ((era_flag.virgin_conceded_mode || 0) === 0) {
      EraChara.get(cid).cflag.set(62, 1); // 発生済フラグ
    }
    return 0;
  }

  if (era_item.condom.count) {
    // 安全套二问（本屏只印 0/1，原先「非 1 → 重问」的回边没有受理面，#953）
    era.print('要使用安全套吗？');
    // 两行选项 → 按钮（PR #53 通则，#572）
    era.printButton('- 安全第一！', 0);
    era.printButton('- 中出最高！', 1);
    if ((await era.input()) === 0) {
      condom = 1; // TEQUIP:35 = 1
    }
    if (condom === 1) {
      era_item.condom.count = (era_item.condom.count || 0) - 1; // ITEM:24 -= 1
    }
  }

  era.print(`${name}将处女奉献给了${master}……`);
  await era.printAndWait('【处女丧失】'); // PRINTW
  EraChara.get(cid).talent.set(0, 0); // TALENT:0 = 0

  if (EraChara.get(cid).talent.get(273)) {
    // 封印も解かれる
    await era.printAndWait('守护贞操的封印破碎了……');
    EraChara.get(cid).talent.set(273, 0);
  }

  // 経験・珠の獲得
  era.print(`${era.get('expname:0') ?? ''}＋2`);
  era.print(`${era.get('expname:5') ?? ''}＋1`);
  await era.printAndWait(`${era.get('expname:20') ?? ''}＋1`);
  era.print(`${era.get('palamname:1') ?? ''}点数＋${s * 400}`);
  era.print(`${era.get('palamname:4') ?? ''}点数＋${s * 1000}`);
  era.print(`${era.get('palamname:5') ?? ''}点数＋${s * 500}`);
  era.print(`${era.get('palamname:6') ?? ''}点数＋${s * 1000}`);
  await era.printAndWait(`${era.get('palamname:9') ?? ''}点数＋${s * 1000}`);
  EraChara.get(cid).exp.set(0, EraChara.get(cid).exp.get(0) + 2);
  EraChara.get(cid).exp.set(5, EraChara.get(cid).exp.get(5) + 1);
  EraChara.get(cid).exp.set(20, EraChara.get(cid).exp.get(20) + 1);
  EraChara.get(cid).jewel.add(1, s * 400);
  EraChara.get(cid).jewel.add(4, s * 1000);
  EraChara.get(cid).jewel.add(5, s * 500);
  EraChara.get(cid).jewel.add(6, s * 1000);
  EraChara.get(cid).jewel.add(9, s * 1000);

  if (condom === 0) {
    // 膣内射精チェック。IN_VAGINA_M_TO_T/CONCEPTION_CHECK_M_TO_T
    // 真身早已随 event-pregnancy.js 的 PAIRS 通用表实现（'m_to_t' 那一档，
    // 供 in_vagina_all/conception_check_all 复用），只是这个调用点一直没接
    // 上、留着占位——era_flag.target 此刻正是 cid（本函数开头 `const cid =
    // era_flag.target`），两个函数按 TARGET 隐式取人，直接调用即可（#406）
    EraChara.get(cid).cflag.set(101, 30); // CFLAG:101 = 30
    in_vagina_m_to_t(rand);
    conception_check_m_to_t(rand);
  }
  condom = 0; // TEQUIP:35 = 0

  // 親族関係の判定。TFLAG:14 只在调教期存在（EraElectron 的
  // tflag 表随 endTrain 删除），本链跑在日循环里——经 game.train 的调教外
  // 通道承载（utils/self-kojo-event 的 with_relation_event）
  era_flag.player = 0; // PLAYER = MASTER（MASTER 恒 0）
  const relation = await kojo_event.with_relation_event(() => incest(cid, 0));

  if ((EraChara.get(cid).cflag.get(15) || 0) === 0) {
    // 初体験の相手を記録
    EraChara.get(cid).cflag.set(15, 1); // CFLAG:15 = NO:PLAYER + 1（PLAYER = 魔王 = 0 号）
    EraChara.get(cid).cstr.set(3, chara_name(0)); // %SAVESTR:PLAYER%
    // 目标侧的表读的是 **TALENT:PLAYER:122**（魔王的性别），
    // 不是目标自己的——与下面魔王侧的表正好相反
    const code = first_experience_code(
      relation,
      !!EraChara.get(0).talent.get(122),
      false,
    );
    if (code !== null) EraChara.get(cid).cflag.set(15, code);
  }

  if (EraChara.get(0).talent.get(1)) {
    // マスターが童贞なら童贞喪失
    EraChara.get(0).talent.set(1, 0);
    if ((EraChara.get(0).cflag.get(15) || 0) === 0) {
      EraChara.get(0).cflag.set(15, cid + 1); // NO:TARGET + 1
      EraChara.get(0).cstr.set(3, name); // %SAVESTR:TARGET%
      const code = first_experience_code(
        relation,
        !!EraChara.get(cid).talent.get(122),
        true,
      );
      if (code !== null) EraChara.get(0).cflag.set(15, code);
    }
  }
  // TFLAG:14 = 0 —— 调教外通道的临时值随 with_relation_event 出链归还，
  // 无需再写（本函数后续不读它）

  if (EraChara.get(cid).cflag.get(49)) {
    await era.printAndWait(`${name}的贞操带的钥匙拿回来了。`);
    EraChara.get(cid).cflag.set(49, 0); // CFLAG:49 = 0
    EraChara.get(cid).cflag.set(40, EraChara.get(cid).cflag.get(40) + -64); // CFLAG:40 -= 64
    EraChara.get(cid).cflag.set(50, 0);
    EraChara.get(cid).cflag.set(42, 0);
  }

  era.drawLine();
  return 1;
}

/**
 * 夜这い候选的过滤 + OK_FLAG（两个调用点共用同一段
 * 筛选块）。十条排除检查任一命中即 null；通过则回
 * `OK_FLAG = 性交中毒 + 七项素质加减`，≤ 0 视为不合格。
 *
 * @param {number} cid 角色 ID（角色循环的当前角色）
 * @returns {number|null} OK_FLAG
 */
function night_ok_flag(cid) {
  if (
    (EraChara.get(cid).abl.get(11) || 0) < 4 || // 欲望
    (EraChara.get(cid).abl.get(30) || 0) < 1 // 性交中毒
  ) {
    return null;
  }
  if ((EraChara.get(cid).base.get(0) || 0) <= 0) return null; // 已死
  if ((EraChara.get(cid).base.get(0) || 0) <= 500) return null; // 濒死
  if (
    EraChara.get(cid).talent.get(154) ||
    ((EraChara.get(cid).cflag.get(110) || 0) - 2 <= era_flag.day_count &&
      EraChara.get(cid).talent.get(153))
  ) {
    return null; // 育儿中或临月
  }
  if ((EraChara.get(cid).cflag.get(1) || 0) !== 0) return null;
  const marriage = EraChara.get(cid).cflag.get(601) || 0;
  if (marriage !== 0 && marriage !== 901) return null;
  if (EraChara.get(cid).talent.get(151)) return null; // 绝不侍奉
  if ((EraChara.get(cid).mark.get(3) || 0) > 0) return null; // 反抗刻印

  const sum = (n) =>
    (EraChara.get(cid).abl.get(10) || 0) +
    (EraChara.get(cid).abl.get(11) || 0) +
    (EraChara.get(cid).abl.get(n) || 0);
  // 处女 / 非男人 / 男人 / 贞操带 四支门槛（条件互不包含，逐条照写）
  if (EraChara.get(cid).talent.get(0) && sum(3) <= 14) return null;
  if (
    (EraChara.get(cid).talent.get(122) || 0) === 0 &&
    sum(2) <= 12 &&
    sum(3) <= 14
  ) {
    return null;
  }
  if (EraChara.get(cid).talent.get(122) && sum(3) <= 12) return null;
  if (
    (EraChara.get(cid).cflag.get(42) || 0) === 79 &&
    ((EraChara.get(cid).cflag.get(40) || 0) & CLOTH_BIT.SPECIAL) !== 0 &&
    sum(3) <= 14
  ) {
    return null;
  }

  let ok = EraChara.get(cid).abl.get(30) || 0; // 性交中毒
  if (EraChara.get(cid).talent.get(33)) ok += 1; // 开放
  if (EraChara.get(cid).talent.get(20)) ok -= 2; // 克制
  if (EraChara.get(cid).talent.get(70)) ok += 1; // 接受快感
  if (EraChara.get(cid).talent.get(71)) ok -= 1; // 否定快感
  if (
    EraChara.get(cid).talent.get(75) &&
    (EraChara.get(cid).talent.get(0) || 0) === 0 &&
    (EraChara.get(cid).abl.get(2) || 0) >= (EraChara.get(cid).abl.get(3) || 0)
  ) {
    ok += 1; // 性爱狂
  }
  if (
    EraChara.get(cid).talent.get(77) &&
    (EraChara.get(cid).talent.get(0) ||
      (EraChara.get(cid).abl.get(3) || 0) > (EraChara.get(cid).abl.get(2) || 0))
  ) {
    ok += 1; // 尻穴狂
  }
  if (EraChara.get(cid).talent.get(76) && EraChara.get(cid).talent.get(0)) {
    ok += 1; // 淫乱（处女限定）
  }
  return ok > 0 ? ok : null;
}

/**
 * night_stalking_check：性交中毒者的夜这い。
 *
 * 两趟筛选逐字相同（一趟数合格人数 LOCAL:1、一趟按
 * `RAND:(LOCAL:1)` 抽当番），故共用 `night_ok_flag`。合格者为零即早退；
 * 选中后先打来访播报，再以事件码 5（TFLAG:13）在调教外调 SELF_KOJO，
 * 随后按「V 使用标志」二分：V 支写 EXP:0/5 + JUEL:1/4/5，肛门支写
 * EXP:1/5 + JUEL:2/4/5，PLAY = 性交中毒 + 感覚三档加成（≤4 → +1、
 * ==5 → +2、≥6 → +4）。
 *
 * @param {(n: number) => number} [rand] 随机源
 * @returns {Promise<number>} 1 = 有人来访、0 = 无人
 */
async function night_stalking_check(rand = default_rand) {
  if (
    (EraChara.get(0).talent.get(122) || 0) === 0 &&
    (EraChara.get(0).talent.get(121) || 0) === 0
  ) {
    return 0; // 主人が男人でないとダメ
  }

  const pool = [];
  for (const cid of era.getAddedCharacters()) {
    if (cid === 0) {
      continue;
    }
    const ok = night_ok_flag(cid);
    if (ok !== null) pool.push(cid);
  }
  if (pool.length === 0) {
    return 0; // SIF LOCAL:1 == 0
  }

  let index = rand(pool.length); // LOCAL:2 = RAND:(LOCAL:1)
  const target = pool[index]; // 恒 < pool.length，无需再扫一遍
  index = 0;

  const name = chara_name(target);
  era.print(
    `调教结束后，${chara_nickname(0)}正准备上床就寝，${name}突然跑到房间里来。`,
  );
  await era.waitAnyKey(); // WAIT

  era_flag.target = target; // TARGET = NIGHT_TARGET
  await kojo_event.with_self_kojo_event(5, () =>
    self_kojo(rand, undefined, true),
  ); // TFLAG:13 = 5 / CALL SELF_KOJO

  // Ｖ使用フラグ（男人 / 处女 / 贞操带 / 贞操封印 / A 感覚压过 V
  // 任一成立即走肛门支）
  let use_v = 1;
  if (EraChara.get(target).talent.get(122)) use_v = 0;
  if (EraChara.get(target).talent.get(0)) use_v = 0;
  if (
    (EraChara.get(target).cflag.get(42) || 0) === 79 &&
    ((EraChara.get(target).cflag.get(40) || 0) & CLOTH_BIT.SPECIAL) !== 0
  ) {
    use_v = 0;
  }
  if (EraChara.get(target).talent.get(273)) use_v = 0;
  if (
    (EraChara.get(target).abl.get(2) || 0) <
    (EraChara.get(target).abl.get(3) || 0)
  ) {
    use_v = 0;
  }

  // セックス回数（两支共用 ABL:30 作基数）
  let play = EraChara.get(target).abl.get(30) || 0;
  const sense = use_v === 1 ? 2 : 3; // V 感覚 / 肛门感覚
  const sense_value = EraChara.get(target).abl.get(sense) || 0;
  if (sense_value <= 4) play += 1;
  else if (sense_value === 5) play += 2;
  else if (sense_value >= 6) play += 4;

  if (use_v === 1) {
    // 膣内
    era.print(
      `想${chara_nickname(0)}抱抱，一直无可救药地想着你，子宫想你想得发疼，乞求着你的宠爱……`,
    );
    era.print(`${play}次交合之后，两人相拥而眠，深深沉睡了。`);
    era.print(`${era.get('expname:0') ?? ''}＋${play}`);
    era.print(`${era.get('expname:5') ?? ''}＋${play}`);
    EraChara.get(target).exp.set(0, EraChara.get(target).exp.get(0) + play);
    EraChara.get(target).exp.set(5, EraChara.get(target).exp.get(5) + play);
    era.print(`${era.get('palamname:1') ?? ''}点数＋${play * 400}`);
    era.print(`${era.get('palamname:4') ?? ''}点数＋${play * 250}`);
    await era.printAndWait(
      `${era.get('palamname:5') ?? ''}点数＋${play * 250}`,
    );
    EraChara.get(target).jewel.add(1, play * 400);
    EraChara.get(target).jewel.add(4, play * 250);
    EraChara.get(target).jewel.add(5, play * 250);
  } else {
    // 肛門
    era.print(
      `想${chara_nickname(0)}抱抱，一直无可救药地想着你，肛门想你想得发疼，乞求着你的宠爱……`,
    );
    era.print(`${play}次交合之后，两人相拥而眠，深深沉睡了。`);
    era.print(`${era.get('expname:1') ?? ''}＋${play}`);
    era.print(`${era.get('expname:5') ?? ''}＋${play}`);
    EraChara.get(target).exp.set(1, EraChara.get(target).exp.get(1) + play);
    EraChara.get(target).exp.set(5, EraChara.get(target).exp.get(5) + play);
    era.print(`${era.get('palamname:2') ?? ''}点数＋${play * 400}`);
    era.print(`${era.get('palamname:4') ?? ''}点数＋${play * 250}`);
    await era.printAndWait(
      `${era.get('palamname:5') ?? ''}点数＋${play * 250}`,
    );
    EraChara.get(target).jewel.add(2, play * 400);
    EraChara.get(target).jewel.add(4, play * 250);
    EraChara.get(target).jewel.add(5, play * 250);
  }

  era.drawLine();
  return 1;
}

/**
 * dog_walk：遛狗。
 *
 * 当番选取按**加入序下标**（`DOG_WALKING = RAND:(CHARANUM - 1)`，取
 * 0..CHARANUM-2——加入序最后一个角色永远不会被随机选中，旧引擎如此），
 * 再经三条调整检查退回 0 号位（魔王自己带狗散步）。选出后按
 * `PLAY = 兽奸中毒 + 牝犬×2 + 动物耳 + 喜欢动物` 与
 * `OPEN = -2 + 露出癖 + 露出狂 + 爱表现` 决定交尾/口交/耻情三支。
 *
 * 读法：`TARGET = DOG_WALKING` 后由
 * 角色名/服装两处消费，尾部 `TARGET = SAVE_TARGET` 还原——ere 侧同样
 * 在体内改 `era_flag.target` 再还原（本轮内改、轮末还原，可见范围与旧引擎
 * 一致）。NO_SEX（处女/私处封印/贞操带）与 !NO_SEX 的两支只差「交尾 vs
 * 口交」，经验/珠的写法各不相同。
 *
 * @param {(n: number) => number} [rand] 随机源
 * @returns {Promise<number>} 0 = 魔王自己散步或没道具、
 *   1 = 奴隶带狗散步
 */
async function dog_walk(rand = default_rand) {
  if (!has_item(22)) {
    return 0; // いぬを持ってないとダメ
  }

  const save_target = era_flag.target; // SAVE_TARGET = TARGET
  const list = era.getAddedCharacters();
  let walking = list.length - 1; // DOG_WALKING = CHARANUM - 1（下标）
  if (walking === 0) {
    // 奴隷がいなければ你が散歩
    era.print('');
    await era.printAndWait('你带了野狗去散步。'); // %SAVESTR:0% = 魔王
    return 0;
  }
  walking = rand(walking); // （下标 0..CHARANUM-2）

  const picked = () => list[walking];
  // 三条调整检查：不满足「已陷落且待机」就退回 0 号位。写成
  // 三个 ELSEIF，第三支的条件（CFLAG:0 == 0）与第一支同侧重复，并集即
  // 「CFLAG:1 != 0 或 CFLAG:0 == 0」——按并集写，不构造重复支。
  if (
    walking !== 0 &&
    ((EraChara.get(picked()).cflag.get(1) || 0) !== 0 ||
      (EraChara.get(picked()).cflag.get(0) || 0) === 0)
  ) {
    walking = 0;
  }
  era.print(''); // PRINTL

  const cid = picked();
  era_flag.target = cid; // TARGET = DOG_WALKING

  let play = 0; // 興奮度
  let open = -2; // 露出要素（若干の抵抗あり）
  let no_sex = 0; // V禁止

  play += EraChara.get(cid).abl.get(39) || 0; // 兽奸中毒
  if (EraChara.get(cid).talent.get(136)) play += 2; // 牝犬
  open += EraChara.get(cid).abl.get(17) || 0; // 露出癖
  if (EraChara.get(cid).talent.get(89)) open += 1; // 露出狂
  if (EraChara.get(cid).talent.get(28)) open += 1; // 目立ちたがり
  if (EraChara.get(cid).talent.get(124) && play > 0) play += 1; // 動物耳
  if ((EraChara.get(cid).talent.get(317) || 0) === 12 && play > 0) play += 1;

  if (EraChara.get(cid).talent.get(0)) {
    no_sex = 1; // 処女
  } else if (EraChara.get(cid).talent.get(273)) {
    no_sex = 1; // 処女封印
  } else if (
    (EraChara.get(cid).cflag.get(42) || 0) === 79 &&
    ((EraChara.get(cid).cflag.get(40) || 0) & CLOTH_BIT.SPECIAL) !== 0 &&
    era_flag.clothing_system
  ) {
    no_sex = 1; // 貞操帯
  }

  if (walking !== 0) {
    // 服（三段不换行输出，拼成一行）
    const name = chara_name(cid);
    const collar =
      play > 0 ? '好像自己散步似地，戴上项圈，四脚爬爬地出去了。' : '';
    era.print(`${clothtype_text(cid)}的${name}${collar}和野狗一起散了散步。`);
  }

  if (play > 0 && no_sex === 0) {
    // 交尾
    era.print(`${chara_name(cid)}在散步途中无可忍耐地发情了，`);
    era.print(
      `${open > 0 ? '一边向路人展示着痴态，' : ''}一边引诱着野狗进行了交配。`,
    );
    era.print(`${era.get('expname:56') ?? ''}+1`);
    era.print(`${era.get('palamname:0') ?? ''}点数+${5 * play}`);
    era.print(`${era.get('palamname:5') ?? ''}点数+${5 * play}`);
    EraChara.get(cid).exp.set(56, EraChara.get(cid).exp.get(56) + 1); // EXP:DOG_WALKING:56 += 1
    EraChara.get(cid).jewel.add(0, 5 * play);
    EraChara.get(cid).jewel.add(5, 5 * play);
    era.print(`${era.get('expname:5') ?? ''}+1`);
    era.print(`${era.get('expname:0') ?? ''}+1`);
    era.print(`${era.get('palamname:1') ?? ''}之珠+${4 * play}`);
    EraChara.get(cid).jewel.add(1, 4 * play);
    EraChara.get(cid).exp.set(5, EraChara.get(cid).exp.get(5) + 1);
    EraChara.get(cid).exp.set(0, EraChara.get(cid).exp.get(0) + 1);
  } else if (play > 0 && no_sex === 1) {
    // 交尾無し（口交）
    era.print(`${chara_name(cid)}在散步途中无可忍耐地发情了，`);
    era.print(
      `${open > 0 ? '一边向路人展示着痴态，' : ''}一边帮野狗口交起来了。`,
    );
    era.print(`${era.get('expname:56') ?? ''}+1`);
    era.print(`${era.get('palamname:5') ?? ''}点数+${5 * play}`);
    EraChara.get(cid).exp.set(56, EraChara.get(cid).exp.get(56) + 1);
    EraChara.get(cid).jewel.add(5, 5 * play);
    era.print(`${era.get('expname:22') ?? ''}+1`);
    era.print(`${era.get('expname:20') ?? ''}+1`);
    EraChara.get(cid).exp.set(22, EraChara.get(cid).exp.get(22) + 1);
    EraChara.get(cid).exp.set(20, EraChara.get(cid).exp.get(20) + 1);
  }

  if (play > 0 && open > 0) {
    // 露出した場合恥情点数
    await era.printAndWait(`${era.get('palamname:8') ?? ''}点数+${5 * play}`);
    EraChara.get(cid).jewel.add(8, 5 * play);
  } else {
    await era.waitAnyKey();
  }

  era_flag.target = save_target; // TARGET = SAVE_TARGET
  return 1;
}

/**
 * onesho：【漏尿癖】持有者的尿床检查（晨间三事件之二）。
 *
 * 准入掷：`TALENT:57 == 1 && RAND:12 <= EXP:31/10 + TALENT:132*2`——左值
 * 为真才掷（`&&` 短絡，operators 章），故未持【漏尿癖】者不消耗随机序列。
 * 命中后按「尿道导管」二分：装备判定 = 特別服装 98/99 + CFLAG:40 位 64 +
 * 着衣开关 FLAG:37 + 角色状态 < 2，内层再按顺从（ABL:10）
 * 分 <3 / <6 / 其余三档。无导管支走洗濯两连（调教外通道 `in_train: false`）
 * 与围观报告（露+抖M ≥ 8，人数 ≥ 3 换文案）。
 *
 * **L 的初值（有意偏差，写明理由）**：导管支的四处 `JUEL:L:8/9/4` 用的
 * 是全局 L，而本函数自始至终没有给 L 赋值——它在旧引擎里是上一个调用者留下
 * 的值（紧邻的 morning_fellatio 会写 L），在 EreElectron 侧没有跨函数
 * 残留的全局量（#5 决议：A-Z 按 JS 局部处理）。本移植取初值 0
 * （即 0 号位，魔王），不复刻残留，也不擅自改成 COUNT（那样会改变现有行为）。
 *
 * @param {(n: number) => number} [rand] 随机源
 * @returns {Promise<number>} 恒 1
 */
async function onesho(rand = default_rand) {
  for (const cid of era.getAddedCharacters()) {
    if (
      (EraChara.get(cid).talent.get(57) || 0) !== 1 ||
      rand(12) >
        Math.floor((EraChara.get(cid).exp.get(31) || 0) / 10) +
          (EraChara.get(cid).talent.get(132) || 0) * 2
    ) {
      continue;
    }
    if ((EraChara.get(cid).base.get(0) || 0) <= 0) {
      continue; // 死んでたらダメ
    }
    era.drawLine();

    const name = chara_name(cid);
    const palam = (n) => era.get(`palamname:${n}`) ?? '';
    const special = EraChara.get(cid).cflag.get(42) || 0;
    const catheter =
      (special === 99 || special === 98) &&
      ((EraChara.get(cid).cflag.get(40) || 0) & CLOTH_BIT.SPECIAL) !== 0 &&
      era_flag.clothing_system &&
      (EraChara.get(cid).cflag.get(1) || 0) < 2;

    if (catheter) {
      const loyalty = EraChara.get(cid).abl.get(10) || 0;
      if (loyalty < 3) {
        // 一档：毫无察觉
        era.print(`装上了尿道导管，一晚上，毫无察觉的漏尿了的${name}，`);
        era.print(
          `不可思议的并不会十分肮脏，但实在羞愧难当，穿好衣服后对${chara_nickname(0)}愤怒的瞪了一眼。`,
        );
        switch (rand(4)) {
          case 0:
            era.print(`${palam(8)}点数＋10`);
            EraChara.get(0).jewel.add(8, 10);
            break;
          case 1:
            era.print(`${palam(8)}点数＋20`);
            EraChara.get(0).jewel.add(8, 20);
            break;
          case 2:
            era.print(`${palam(9)}点数＋10`);
            EraChara.get(0).jewel.add(9, 10);
            break;
          default:
            era.print(`${palam(9)}点数＋20`);
            EraChara.get(0).jewel.add(9, 20);
            break;
        }
      } else if (loyalty < 6) {
        // 二档：察觉到但不在意（无结算）
        era.print(`装上了尿道导管，一不小心的漏尿了，并察觉到了的${name}，`);
        era.print('发现并没弄脏什么东西，于是便不在意了。');
      } else {
        // 三档：安睡
        era.print(`${name}因为装上了尿道导管，一晚上都睡得非常好，`);
        era.print(
          '虽然有漏尿过的感觉，蛋多亏了把导管前端放进了房间里没有什么用的容器中',
        );
        era.print('早上起床时一点脏污都没有。');
        if (
          (EraChara.get(cid).talent.get(72) || 0) === 1 ||
          (EraChara.get(cid).talent.get(80) || 0) === 1 ||
          (EraChara.get(cid).talent.get(88) || 0) === 1 ||
          (EraChara.get(cid).talent.get(89) || 0) === 1
        ) {
          if ((EraChara.get(cid).talent.get(60) || 0) === 1) {
            // 容易自慰：坦白 + 自慰经验 + 侍奉快乐/羞耻
            era.print(`${name}向${chara_nickname(0)}坦白了尿床的事，`);
            era.print('以及那之后，因为导管特有的瘙痒感，用导管自慰了的事。');
            era.print(`${era.get('expname:10') ?? ''}＋1`);
            await era.printAndWait(`${palam(5)}点数＋800`);
            await era.printAndWait(`${palam(8)}点数＋800`);
            EraChara.get(cid).exp.set(10, EraChara.get(cid).exp.get(10) + 1); // EXP:COUNT:10 += 1
            EraChara.get(cid).jewel.add(5, 800);
            EraChara.get(cid).jewel.add(8, 800);
          } else {
            // 报告 + 羞耻
            era.print(
              `${name}向${chara_nickname(0)}报告了尿床了的事，脸上染上了羞愧的深色。`,
            );
            await era.printAndWait(`${palam(8)}点数＋300`);
            EraChara.get(cid).jewel.add(8, 300);
          }
        }
        switch (rand(3)) {
          case 0:
            era.print(`${palam(4)}点数＋10`);
            EraChara.get(0).jewel.add(4, 10);
            break;
          case 1:
            era.print(`${palam(4)}点数＋20`);
            EraChara.get(0).jewel.add(4, 20);
            break;
          default:
            era.print(`${palam(4)}点数＋30`);
            EraChara.get(0).jewel.add(4, 30);
            break;
        }
      }
    } else {
      // 无导管（注释「元々あった記述」）
      era.print(`${name}尿床了……`);
      EraChara.get(cid).exp.set(31, EraChara.get(cid).exp.get(31) + 1); // EXP:COUNT:31 += 1
      era.print(`${era.get('expname:31') ?? ''}＋1`);
      era_flag.target = cid; // TARGET = COUNT
      // 汚れた衣類の洗濯（调教外通道：soiling 的返回值喂给
      // aftertrain_cloth 的 soiled_mask，见 cloth.js 文件头）
      const mask = await soiling_cloth_no1(cid, { in_train: false });
      await aftertrain_cloth(cid, mask);
      if ((EraChara.get(cid).cflag.get(1) || 0) !== 0) {
        continue; // 魔王部屋にいないとダメ
      }
      if (
        (EraChara.get(cid).abl.get(17) || 0) +
          (EraChara.get(cid).abl.get(21) || 0) >=
        8 // 露出 + 抖M气质
      ) {
        era.print(`关于自己尿床的事${name}`); // PRINTFORM（不换行）
        if (era.getAddedCharacters().length >= 3) {
          era.print('在早餐桌上向大家坦白了。');
        } else {
          era.print('来向你报告了。');
        }
        await era.printAndWait(`${palam(8)}点数＋1000`);
        EraChara.get(cid).jewel.add(8, 1000);
      }
    }
  }
  // 换屏规则（ADR-0009）：晨间播报的裸 print（导管三档与无导管支的收尾）
  // 回主菜单换屏前要经按键确认；waitAnyKey 只在有未读输出时才等，
  // 没人尿床的回合不等多余的键
  await era.waitAnyKey();
  return 1;
}

/**
 * morning_fellatio：朝フェラ（晨间口交）。
 *
 * 两趟筛选逐字相同（一趟数合格人数 F、一趟按 `RAND:F` 抽当番），
 * 故共用 `fellatio_aptitude`。主人须为男人或扶她；无人合格（F == 0）
 * 或当番未定（L == 0，注释「セルフフェラ発生を防止」）即早退。
 *
 * 「朝フェラ係が決まっている場合」整段目前没有调用点，不构造。
 * 选中后写 A（当番的适性值）到 EXP:22/20 与 JUEL:4/6/7，最后以事件码 3
 * （TFLAG:13）在调教外调 SELF_KOJO。
 *
 * @param {(n: number) => number} [rand] 随机源
 * @returns {Promise<number>} 1 = 有人侍奉、0 = 未发生
 */
async function morning_fellatio(rand = default_rand) {
  if (
    (EraChara.get(0).talent.get(122) || 0) === 0 &&
    (EraChara.get(0).talent.get(121) || 0) === 0
  ) {
    return 0; // 主人が男人でないとダメ
  }

  const candidates = [];
  for (const cid of era.getAddedCharacters()) {
    if (cid === 0) {
      continue; // REPEAT CHARANUM 的 0 号位（魔王本人不侍奉）
    }
    const aptitude = fellatio_aptitude(cid);
    if (aptitude !== null) {
      candidates.push({ cid, aptitude });
    }
  }
  if (candidates.length === 0) {
    return 0; // SIF F == 0
  }

  let e = rand(candidates.length); // E = RAND:F
  let chosen = null;
  for (const candidate of candidates) {
    if (e === 0) {
      chosen = candidate; // L = COUNT / BREAK
      break;
    }
    e -= 1;
  }
  if (chosen === null) {
    return 0; // セルフフェラ発生を防止
  }

  const { cid: l, aptitude: a } = chosen;
  const name = chara_name(l);
  era.drawLine();
  await era.printAndWait(`早上，在${name}的口交中醒来。`);
  EraChara.get(l).exp.set(22, EraChara.get(l).exp.get(22) + a); // EXP:L:22 += A
  era.print(`${era.get('expname:22') ?? ''}＋${a}`);
  EraChara.get(l).exp.set(20, EraChara.get(l).exp.get(20) + Math.floor(a / 2)); // EXP:L:20 += A/2
  era.print(`${era.get('expname:20') ?? ''}＋${Math.floor(a / 2)}`);
  era.print(`${name}带着淫媚的笑容，抬起沾满精液的脸，进行了上午的问候。`);
  era.print(`${era.get('palamname:4') ?? ''}点数＋${a * 100}`);
  era.print(`${era.get('palamname:6') ?? ''}点数＋${a * 30}`);
  await era.printAndWait(`${era.get('palamname:7') ?? ''}点数＋${a * 40}`);
  EraChara.get(l).jewel.add(4, a * 100);
  EraChara.get(l).jewel.add(6, a * 30);
  EraChara.get(l).jewel.add(7, a * 40);

  era_flag.target = l; // TARGET = L
  await kojo_event.with_self_kojo_event(3, () =>
    self_kojo(rand, undefined, true),
  ); // TFLAG:13 = 3 / CALL SELF_KOJO

  return 1;
}

/**
 * maou_kouho：魔王候补的确定。
 *
 * **净效果 = 最后一个持有 EX_TALENT:n:3（候补标记）的角色**，与好感度无关。
 * 证明：外层 `FOR COUNT, 1, CHARANUM` 每命中一名候补就把 TEMP 重置成自己，
 * 内层重扫（`$MAOUCHANGE` / `FOR TEMPMAOU, TEMP, CHARANUM`）只在找到
 * `CFLAG:TEMPMAOU:2` 更大的候补时把 TEMP 往**更靠后**的候补上挪——于是每次
 * 外层迭代的终点都落在「该候补及其之后的最大者」，而最后一次迭代的候补身后
 * 再无候补，TEMP 必然停在自己身上。内层重扫因此不构造（#405 event-sabbath
 * 「可证死代码不构造」同款；它是拿来比较好感度的写法，实际不可达）。
 *
 * 0 号位（魔王）不在候选面内（`FOR COUNT, 1, CHARANUM`）。
 */
function maou_kouho() {
  let temp = 0; // #DIM TEMP = 0
  for (const cid of era.getAddedCharacters()) {
    if (cid === 0) {
      continue; // FOR COUNT, 1, CHARANUM
    }
    if (EraChara.get(cid).ex_talent.get(3)) {
      temp = cid;
    }
  }
  if (temp) {
    era_exflag.next_maou = temp; // SIF TEMP / EX_FLAG:3 = TEMP
  }
}

/**
 * sengen_video_de：水晶球投放的每日结算。
 *
 * 流行过时倒计时必减 1；另有 2/3 概率让流行度减 1（`SIF RAND:3` 是非零即
 * 真，RAND:3 取值 0..2）。任一降到 0 以下即两者清零——这里写了**两段同款
 * 的 IF**，第二段在多数情况下只是重写同一对值，照写不擅自合并（两段各自
 * 是独立的清零条件，合并会改变边界行为）。
 *
 * 无输出、无交互、零 CALL；每日调用，
 * 调用点在 run_event_nextday 内。
 *
 * @param {(n: number) => number} [rand] 随机源（三分之一的概率上界）
 */
function sengen_video_de(rand = default_rand) {
  era_exflag.crystal_ball_expire = era_exflag.crystal_ball_expire - 1;
  if (rand(3)) {
    era_exflag.crystal_ball_popularity = era_exflag.crystal_ball_popularity - 1;
  }
  if (era_exflag.crystal_ball_expire <= 0) {
    era_exflag.crystal_ball_expire = 0;
    era_exflag.crystal_ball_popularity = 0;
  }
  if (era_exflag.crystal_ball_popularity <= 0) {
    era_exflag.crystal_ball_expire = 0;
    era_exflag.crystal_ball_popularity = 0;
  }
}

/**
 * event_maou_tenshin：魔王替换（旧魔王倒下后由候补继位）。
 *
 * **`MASTER = GETCHARA(17)` 的 ere 等价物是 `swap_chara(0, cid)`**：
 * 本项目的 MASTER 不是变量而是常量约定（恒角色 0，CONTEXT.md），「魔王换成
 * 另一个人」只能靠把身体数据换进 0 号槽来表达——这正是 TRANSFER_SOUL 的手法
 * （chara-soul-transfer.js 的 `swap_chara(0, cid)` 同款），ELSE 支走的就是它。
 *
 * 两处由该等价物带出的落点（都在注释里写明，不是漏移植）：
 *   - `EX_FLAG:0 = MASTER` 记的是「旧魔王身体所在的槽位」。旧引擎里
 *     那是 0（指针改指 17 后旧魔王仍在 0 号位），ere 侧互换后旧魔王的身体落在
 *     cid 上，故写 cid——CHARA_INFO 的排名循环拿它剔除旧魔王（COUNT ==
 *     EX_FLAG:0），写 0 会剔掉刚继位的新魔王；
 *   - 紧随其后的 `EX_TALENT:(EX_FLAG:3):200 = 1`（魔王标记）与候补标记清零
 *     在互换**之后**写 0 号位：互换已把候补的数据换进 0 号槽，
 *     `(EX_FLAG:3)` 指的就是「刚成为魔王的这个人」。
 *
 * @param {(n: number) => number} [rand] 随机源（透传给 TRANSFER_SOUL；
 *   本函数自身不掷随机）
 * @returns {Promise<void>}
 */
async function event_maou_tenshin(rand = default_rand) {
  const candidate = era_exflag.next_maou;
  if (candidate === get_chara(17)) {
    era_exflag.prev_maou = candidate; // （见文件头）
    EraChara.get(candidate).maxbase.add(
      0,
      Math.floor((EraChara.get(0).maxbase.get(0) || 0) / 3),
    );
    EraChara.get(candidate).maxbase.add(
      1,
      Math.floor((EraChara.get(0).maxbase.get(1) || 0) / 3),
    );
    swap_chara(0, candidate); // MASTER = GETCHARA(17)
    era_exflag.prestige -= 30;
    EraChara.get(0).ex_talent.set(200, 1); // 新魔王的【魔王】标记
    EraChara.get(0).ex_talent.set(3, 0); // 候补标记清除
    for (const cid of era.getAddedCharacters()) {
      // FOR COUNT, 0, CHARANUM（含 0 号位）
      EraChara.get(cid).cflag.set(2, 0);
      if (EraChara.get(cid).talent.get(85)) {
        EraChara.get(cid).talent.set(85, 0);
      }
      if (EraChara.get(cid).talent.get(86)) {
        EraChara.get(cid).talent.set(86, 0);
      }
    }
  } else {
    EraChara.get(candidate).ex_talent.set(3, 0);
    await transfer_soul(candidate, 1, rand); // CALL TRANSFER_SOUL, EX_FLAG:3, 1
    era_exflag.prestige -= 15;
  }
}

/**
 * event_mazoku：恶魔器官四件齐后的种族魔族化。
 *
 * 两支共用「原种族 = 种族、种族 = 9（魔族）」；分岔在素质与播报：
 * 欲望（ABL:11）≥ 3 → 现种族按【淫乱】二选一（152 魅魔 / 132 小恶魔）并给
 * 【魅惑】【诱惑】；否则现种族 = 140（下等恶魔）并给【混乱】（TALENT:482）。
 * 持有【魂缚】者在入口早退，不做任何改造。
 *
 * @param {number} cid 角色 ID（循环里的 TARGET）
 */
async function event_mazoku(cid) {
  if (EraChara.get(cid).talent.get(274)) {
    return; // SIF TALENT:魂缚 / RETURN
  }

  const name = chara_name(cid);
  EraChara.get(cid).talent.set(321, EraChara.get(cid).talent.get(314) || 0);

  if ((EraChara.get(cid).abl.get(11) || 0) >= 3) {
    // 淫乱ならサキュバス、それ以外はナイトガール
    const race = EraChara.get(cid).talent.get(76) ? 152 : 132;
    EraChara.get(cid).talent.set(322, race);
    EraChara.get(cid).talent.set(314, 9);
    EraChara.get(cid).talent.set(91, 1);
    EraChara.get(cid).talent.set(481, 1);
    await era.printAndWait('全身充满了浓厚的魔力………');
    await era.printAndWait(`${name}被深度改造，舍弃了原来的种族，`);
    // ・ 与插值分段拼接：整串豁免只认「字面量整体」，模板串里的插值会把它切碎
    await era.printAndWait(
      '成为出色的【魔族・' + (era.get(`itemname:${race}`) ?? '') + '】了。',
    );
    await era.printAndWait(
      `${name}的肉体上散发出致命的诱惑，获得了【${talent_name(91)}】……`,
    );
    await era.printAndWait(
      `${name}学会了如何用自己的肉体作为武器。获得了【${talent_name(481)}】。`,
    );
    era.print(''); // PRINTFORML（空行）
  } else {
    EraChara.get(cid).talent.set(322, 140); // インプ
    EraChara.get(cid).talent.set(314, 9);
    EraChara.get(cid).talent.set(482, 1);
    await era.printAndWait('全身充满了浓厚的魔力………');
    await era.printAndWait(`${name}被深度改造，舍弃了原来的种族，`);
    await era.printAndWait(
      '成为出色的【魔族・' + (era.get('itemname:140') ?? '') + '】了。',
    );
    await era.printAndWait(
      `${name}学会了如何破坏敌人防护。获得了【${talent_name(482)}】。`,
    );
    era.print(''); // PRINTFORML（空行）
  }

  await era.waitAnyKey();
}

/**
 * event_morasi：漏尿癖取得。
 *
 * @param {number} cid 角色 ID（角色循环的当前目标）
 */
async function event_morasi(cid) {
  const name = chara_name(cid);
  era.print(`当晚，${name}尿床了…`);
  era.print(`${name}获得了【${talent_name(57)}】。`);
  EraChara.get(cid).talent.set(57, 1);
  await era.waitAnyKey();
}

/**
 * 幼儿退行清空的素质序号（13 个独立 `IF TALENT:n`
 * 块，逐个「有才清」，故表驱动与逐块展开等价）。
 */
const YOUJI_CLEARED_TALENTS = [
  20, 21, 22, 24, 26, 27, 30, 32, 34, 35, 37, 55, 93,
];

/**
 * event_youji：幼儿退行。
 *
 * 三条独立动作：13 项「严苛系」素质逐个清理（有才清 + 播报）→ 无【漏尿癖】
 * 则补上 → 【反抗刻印】清零。顺序即三段动作的书写顺序，播报次序可观察。
 *
 * @param {number} cid 角色 ID（角色循环的当前目标）
 */
async function event_youji(cid) {
  const name = chara_name(cid);
  era.print('（呃……这是什么？）');
  await era.printAndWait(`${name}的样子有点奇怪……`);
  await era.printAndWait(
    `${name}再也无法接受严厉的调教，获得了【${talent_name(131)}】…`,
  );
  EraChara.get(cid).talent.set(131, 1);

  for (const n of YOUJI_CLEARED_TALENTS) {
    if (EraChara.get(cid).talent.get(n)) {
      EraChara.get(cid).talent.set(n, 0);
      era.print(`【${talent_name(n)}】消失了。`);
    }
  }

  if (!(EraChara.get(cid).talent.get(57) || 0)) {
    EraChara.get(cid).talent.set(57, 1);
    era.print(`获得了【${talent_name(57)}】。`);
  }

  EraChara.get(cid).mark.set(3, 0);
  era.print(`【${mark_name(3)}】变为０。`);

  await era.waitAnyKey();
}

/**
 * 日程推进（EVENTNEXTDAY，#PRI 档日推进时先于 DAY:0 += 1 调用）。
 */
async function run_event_nextday() {
  // 全角色素质变化检查（FOR NEXTDAY_COUNT, 1, CHARANUM 跳过 0 号
  // 位；入口的 SIF CONTINUE 是死代码——1 起永不为 0，不模拟）
  for (const cid of era.getAddedCharacters()) {
    if (cid === 0) {
      continue;
    }

    // 不思議の根（TALENT:326 肉芽诅咒）+ 精液经验 150 以上 → 扶她化
    if (
      (EraChara.get(cid).talent.get(121) || 0) === 0 &&
      (EraChara.get(cid).talent.get(122) || 0) === 0
    ) {
      if (
        (EraChara.get(cid).talent.get(326) || 0) === 1 &&
        (EraChara.get(cid).exp.get(20) || 0) >= 150
      ) {
        await event_futa_f(cid);
      }
    }

    // 放尿经验（幼稚 15 / 一般 40）→ 漏尿癖；两支 SIF 各自独立
    if ((EraChara.get(cid).talent.get(57) || 0) === 0) {
      if (
        EraChara.get(cid).talent.get(132) &&
        (EraChara.get(cid).exp.get(31) || 0) >= 15
      ) {
        await event_morasi(cid);
      }
      if (
        !(EraChara.get(cid).talent.get(132) || 0) &&
        (EraChara.get(cid).exp.get(31) || 0) >= 40
      ) {
        await event_morasi(cid);
      }
    }

    // 反抗刻印 3 + 全能力 5 → 幼儿退行（两支 ELSEIF）
    if ((EraChara.get(cid).mark.get(3) || 0) === 3) {
      if (
        (EraChara.get(cid).talent.get(132) ||
          EraChara.get(cid).talent.get(134)) &&
        (EraChara.get(cid).abl.get(11) || 0) >= 5 &&
        (EraChara.get(cid).abl.get(10) || 0) >= 5 &&
        (EraChara.get(cid).abl.get(21) || 0) >= 5 &&
        (EraChara.get(cid).exp.get(50) || 0) >= 5
      ) {
        await event_youji(cid);
      } else if (
        (EraChara.get(cid).abl.get(11) || 0) >= 5 &&
        (EraChara.get(cid).abl.get(10) || 0) >= 5 &&
        (EraChara.get(cid).abl.get(21) || 0) >= 5 &&
        (EraChara.get(cid).abl.get(17) || 0) >= 5 &&
        (EraChara.get(cid).exp.get(50) || 0) >= 7 &&
        (EraChara.get(cid).talent.get(57) || 0) === 1
      ) {
        await event_youji(cid);
      }
    }

    // 恶魔器官四件齐 → 种族魔族化
    if ((EraChara.get(cid).talent.get(314) || 0) !== 9) {
      if (
        (EraChara.get(cid).talent.get(244) || 0) === 1 &&
        (EraChara.get(cid).talent.get(245) || 0) === 1 &&
        (EraChara.get(cid).talent.get(246) || 0) === 1 &&
        (EraChara.get(cid).talent.get(247) || 0) === 1
      ) {
        await event_mazoku(cid);
      }
    }

    // 媚药中毒 / 灵魂错位（无条件调用）——两者皆真身：#405 落
    // ere/event/event-addict.js 与 chara-soul-transfer.js，#400 接入
    await aphrodisiac_addict(cid);
    soul_dislocation(cid);
  }

  // 排卵诱发剂效果结束（REPEAT 含 0 号位）：有效则播报 + 清零
  for (const cid of era.getAddedCharacters()) {
    if (EraChara.get(cid).cflag.get(109)) {
      era.print(`${chara_name(cid)}的排卵诱发剂的效果消失了。`);
      era.drawLine();
      EraChara.get(cid).cflag.set(109, 0);
    }
  }

  // 熏香の使用回数をクリア（FLAG:61 = 0）
  era_flag.daily_spice_purchase = 0;

  // 妊娠\出産\育児室関連处理
  await pregnancy_mod.ninsin_main();

  // 出産日播报（FOR LOCAL, 0, CHARANUM 含 0 号位；妊娠 153 / 育儿
  // 中 154；三个 CALL 目前没有调用点（被注释掉），保持不调用——只剩分隔线）。
  // CFLAG:110 出産日の属主即 event 域（#832 已删除的 ownership 区段表），域内
  // 直读；写点在妊娠系统，本处只读比较
  for (const cid of era.getAddedCharacters()) {
    if (
      EraChara.get(cid).talent.get(153) ||
      EraChara.get(cid).talent.get(154)
    ) {
      const name = chara_name(cid);
      const birth_day = EraChara.get(cid).cflag.get(110) || 0;
      // 临月前 3 日
      if (birth_day - 3 === era_flag.day_count) {
        era.drawLine();
        era.print(`${name}似乎再过几天就要生产了……`);
        // 出産前日
      } else if (birth_day - 1 === era_flag.day_count) {
        era.drawLine();
        era.print(`已经邻近${name}的出产日了……`);
        era.drawLine();
        // 出産当日（CALL CHILD_BIRTH 是注释态）
      } else if (birth_day === era_flag.day_count) {
        era.drawLine();
        // 出産 5 日后亲离（CALL DEPEARENT 是注释态）
      } else if (birth_day + 5 === era_flag.day_count) {
        era.drawLine();
        // 育儿中
      } else if (EraChara.get(cid).talent.get(154)) {
        era.drawLine();
        era.print(`${name}正在哺育幼儿……`);
        era.drawLine();
      }
    }
  }

  // 着衣洗濯（调用点被注释掉，不移植）

  // 处女献上检查（REPEAT 跳过 0 号位；SIF COUNT == 0 在这里有
  // 意义——COUNT 从 0 起）
  for (const cid of era.getAddedCharacters()) {
    if (cid === 0) {
      continue;
    }
    if (EraChara.get(cid).talent.get(0)) {
      await offervirgin_check();
    }
  }

  // 性交中毒夜這い检查（无条件）
  await night_stalking_check();

  // 運営費（调用点被注释掉，不移植）

  // 指輪と召喚（CURSE_EQUIP_RING #174 起真身）/ :123 召喚（参数 0）/
  // 设施効果（均无条件；DUNGEON_ROOM_DAY #177 起真身——商店街税入
  // 与牧场结算，九层房间表 FLAG:350-358 全 0 的世界零输出零随机消费）
  await curse_equip_ring();
  await summon_mod.summon_monster(0);
  await room_day_mod.dungeon_room_day();

  // 角色事件循环（REPEAT 跳过 0 号位）
  for (const cid of era.getAddedCharacters()) {
    if (cid === 0) {
      continue;
    }

    await pillory(); // #400 起真身（ere/event/event-nextday-pillory.js）
    await sabbath(cid); // #405 真身（event-sabbath.js），#400 接入
    await sabbath_day(cid);
    await ntr_video(cid);
    await event_video_day(cid);

    // 善恶值随机变动（KARMA 四支；第一支条件是非处女——与
    // 注释「处女の場合」的字面语义相反，条件按原样保留，见文件头）
    if (!(EraChara.get(cid).talent.get(0) || 0) && default_rand(3) === 0) {
      karma(cid, 1);
    }
    if (
      (EraChara.get(cid).talent.get(85) || 0) === 1 &&
      default_rand(3) === 0
    ) {
      karma(cid, 1);
    }
    if (EraChara.get(cid).cflag.get(1) === 2 && default_rand(3) === 0) {
      karma(cid, 1);
    }
    if (default_rand(2) === 0) {
      karma(cid, 1);
    } else {
      karma(cid, -1);
    }

    // 信仰值增减：圣女（TALENT:315 == 12，成为勇者前的生活）/
    // 神官/ 巫女上升；信仰不足 30 衰减；其后随机增减
    if (
      (EraChara.get(cid).talent.get(315) || 0) === 12 ||
      EraChara.get(cid).talent.get(202) ||
      EraChara.get(cid).talent.get(206)
    ) {
      faith(cid, 1);
    } else if (EraChara.get(cid).cflag.get(152) < 30) {
      faith(cid, -1);
    } else if (default_rand(4) === 0) {
      faith(cid, 1);
    } else if (default_rand(3) === 0) {
      faith(cid, -1);
    }
  }

  // 税収 / 水晶球投放结算 / 确定魔王候补（均无条件）
  await tax_get(); // #396 真身（system/stronghold/tax.js），#400 接入
  sengen_video_de(); // #502 真身（本文件）
  maou_kouho();

  // RETURN 1
}

/**
 * 翌朝事件（EVENTNEWDAY，普通档日推进回合 TIME==0 时调用）。
 *
 * 调用时机（turnend-settle.js）：#PRI 档已推进 DAY:0 += 1、TIME
 * 已归 0——本函数入口即「新游戏日开始」的语义点，自动存档（#137 / ADR-0006
 * 的有意偏离）挂在这里，备注里的「第N日午前」反映新的一天。
 *
 * @returns {Promise<string|undefined>} Normal End 选「结束游戏」时返回
 *   STATE.TITLE（回标题的转场目标，由回合结算继续上抛，#852）
 */
async function run_event_newday() {
  // 自动存档进 99 号槽（行为边界与有意取舍见 page-save-load.js 的
  // auto_save：备注带「自动」前缀、不 push LASTSAVE_NO、无输出）
  await auto_save();

  // 影寿命循环（TALENT:292 魔王之影）：292 无写入路径，整段
  // 当前不可达——登记不占位，影角色票实现时按
  // 同位语义补真身（逐日 CFLAG:A:820 -1 播报、归零时 CFLAG:A:9 = 1 +
  // 调用简易处刑并从头重扫）

  // 朝フェラ（晨间事件，无条件）
  await morning_fellatio();

  // 誕生日（调用点被注释掉，不移植）

  // おねしょ（晨间事件，无条件）
  await onesho();

  // 特定日付イベント（调用点被注释掉，不移植）

  // 犬の散歩（晨间事件，无条件）
  await dog_walk();

  // 主线剧情监测——每日一次的结局判定入口，ENDCHECK 全链本体在
  // ere/system/ending/endcheck.js（#116）。Normal End 选「结束游戏」时
  // 它是回标题的转场目标（#852），原样上抛
  const over = await run_endcheck();
  if (is_state(over)) {
    return over;
  }

  // RETURN 1
}

module.exports = {
  dog_walk,
  night_stalking_check,
  offervirgin_check,
  event_futa_f,
  onesho,
  morning_fellatio,
  event_maou_tenshin,
  maou_kouho,
  running_cost,
  sometimes_she_comes_back,
  event_mazoku,
  event_morasi,
  event_youji,
  run_event_nextday,
  run_event_newday,
  sengen_video_de,
};
