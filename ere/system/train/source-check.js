/**
 * @file 指令结算事件 SOURCE_CHECK 的处理器（issue #45：爱抚可达路径；
 * issue #461：自动调教入口 SOURCE_CHECK_AUTO）。
 *
 * 与引擎的职责划分（app.asar 的 nextTurnInTrain 实证，#44）：
 *   - UP/DOWN 的 ere 等价物是 delta 表。本模块只把 UP 累加进 delta、并在
 *     PALAM_UP_CHECK 里把 DOWN 折成 delta 的有符号减法（`delta = UP - DOWN`）
 *     供展示；**palam 的加算与 delta 的清零全部归引擎的 nextTurnInTrain**，
 *     本模块不写 palam、不清 delta（#874）。手工再做一次就是双重累加——#461
 *     漏清一处时出过同性质的问题；
 *   - LOSEBASE 的 ere 等价物是 deltabase 的负值（com0 写 -5/-50）。本模块
 *     只写 deltabase；**base 的加算、钳 0..maxbase 与 deltabase 的清零归引擎
 *     nextTurnInTrain**（#875，与 palam/delta 同型）。损耗条这类「结算之后才
 *     成立」的显示读 base_settled（base + deltabase）；
 *   - NOWEX 的 ex 合并留给引擎（EX_CHECK 只写 nowex，不手动加 ex——引擎
 *     nextTurnInTrain 的 nowex→ex 成为唯一一次合并，数值等价于旧引擎的
 *     EX += …）。
 *
 * 可达性判断（哪些分支整支未实现，依据写在 issue #45）：
 *   - 避孕套判定（TEQUIP:35/36）已随 #461 落真身；装备持续效果组
 *     的各装备位是否已有真身由 equip_com_family
 *     按位判定；
 *   - SOURCE_LESBIAN/GAY_SEX_CHECK（SUB2）：预设角色清一色女性 + 主人是
 *     男人（Chara0），两分支当前不可达，
 *   - INCEST 的 CFLAG:21–25 解码、普通无亲族早退与 SUB1 的源乘算已实现；
 *   - target_ejac_check／target_wormbaby_check
 *     （蠕虫出产检查）已随 #462 实现：原登记「TALENT:121/190/191 无预
 *     设，不可达」只查了 45 个固定预设，漏查动态创建角色/婚姻日程——
 *     chara-make.js 可设 TALENT:121/122，marriage-day.js 可设
 *     （母乳检查）
 *     已随 #462 实现：原登记「TALENT:130 无预设，不可达」同样只查了固定
 *     预设——com-caress.js 的 event_junyu（#219 J9 授乳指令）
 *     与 marriage-day.js（婚姻日程批量赋质）均是真实写入点；
 *   - SEIIN_START 与失神组（PASSOUT_CHECK/TEXT/OUTDOOR）已随 #216（J6）
 *     落真身（system/train/seiin.js 与 passout.js）；pissing_ecst_check
 *     （漏尿绝顶/灵魂错位减益）已随
 *     #462 实现：前者门槛 TEQUIP:22（com-special.js 的 COM52 指令置 1，
 *     com-hardcore.js 只是清零点）/TALENT:57（event-nextday.js）均有现成
 *     写入点；后者登记记错了变量，实际读 EX_TALENT:0，无任何检查、
 *     恒定执行；
 *   - exp_got_check 已随 #462 实现：原登记「生效分支门槛
 *     在爱抚写入面下全为 0」已过期——com-caress.js/com-hardcore.js 均已
 *     写 TFLAG:100；sokuochi_check 已随 #462 实现：原登记
 *     「TALENT:73 无预设，不可达」不准确——turnend-settle.js:222（容易陷落
 *     戒指结算）是真实写入点，只查 45 个固定预设漏查了该处；
 *   - 膣内射精チェック已随 #221 J11 实现：目标侧避孕套、
 *     主人/助手/兽奸/死斗场/触手与逆侵犯的计数链按原 if/else-if 顺序结算；
 *   - KOJO_MESSAGE_PALAMCNG / MARKCNG（FLAG:7 > 0 才达）：分发层
 *     已随 #232 实现；K1 真身注册，其余性格 = TRYCALL 落空（静默）；
 *     指令口上 KOJO_MESSAGE_COM已随 #46 接真身。
 * 其余无条件代码（含全部 SOURCE_CHECK_UP_*、UP_TALENT 两函数、PLAYER/
 * MASTER_SKILL、EX_CHECK、MARK_GOT、MASTER_FLAG 的好感度累积）都在爱抚
 * 的执行路径上，每条指令都会跑到。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');
const era_tflag = require('#/era-utils/era-tflag');
const { settle_ejaculation_gauge } = require('#/system/train/calc-ejaculation');
const { train_message_a } = require('#/system/train/train-message');
const { NBSP } = require('#/utils/display-width'); // #577：对齐补位 NBSP 化
const { MASTER } = require('#/utils/master');
const { default_rand, idiv, times } = require('#/utils/numeric');
const { base_settled } = require('#/utils/train-settle');
const { lose_base } = require('#/utils/deltabase-utils');
const {
  passout_check,
  passout_text,
  passout_palam_check,
  passout_palam_up,
  passout_outdoor,
} = require('#/system/train/passout');
const { seiin_start } = require('#/system/train/seiin');
const { soiling_cloth_no1 } = require('#/system/train/cloth');
const {
  EQUIP_COM_CHAIN,
  equip_com_family,
} = require('#/system/train/com-family');
const {
  kojo_message_com,
  kojo_message_palamcng,
  kojo_message_markcng,
} = require('#/kojo/kojo-system');
const { incest } = require('#/system/train/incest');
const {
  yokubo_up_check,
  jujun_up_check,
} = require('#/system/train/ability-check');
const { PALAMLV } = require('#/data/palam-level-const');
const { EXPLV } = require('#/data/exp-level-const');
const { CLOTH_BIT } = require('#/data/chara-const');
// —— 结算上下文：目标 / 调教者的变量读写助手 ——
//
// 原为模块级 let cid / player 加一组读它们的闭包（#90/#70 的读侧约定）：
// handle_source_check 在入口赋值、模块内所有段共用，是跨函数隐式传值。
// 现在每次结算创建一个显式上下文对象（变量助手与 DOWN 累加器都挂在上面），
// 逐函数作为第一个参数传下去；函数入口「const { … } = ctx」后，函数体
// 与改前逐字相同（#881）。
//
// @param {number} target 调教目标（TARGET）
// @param {number} player 调教者（PLAYER）
// @returns {object} 结算上下文
function make_check_context(target, player) {
  // DOWN 只在本回合 PALAM_UP_CHECK 里消费，用上下文内的 Map 承载（ere 无 down 表）
  const down_map = new Map();
  const ctx = {
    cid: target,
    player,
    src: (i) => EraChara.get(target).source.get(i),
    set_src: (i, v) => EraChara.get(target).source.set(i, v),
    abl: (i) => Math.floor(EraChara.get(target).abl.get(i)),
    pabl: (i) => Math.floor(EraChara.get(player).abl.get(i)),
    tal: (i) => EraChara.get(target).talent.get(i),
    ptal: (i) => EraChara.get(player).talent.get(i),
    palam: (i) => EraChara.get(target).param.get(i),
    up: (i) => EraChara.get(target).delta.get(i),
    add_up: (i, v) => EraChara.get(target).delta.add(i, v),
    set_up: (i, v) => EraChara.get(target).delta.set(i, v),
    tflag: (i) => era_tflag.get(i),
    add_lose: (k, v) => EraChara.get(target).deltabase.add(k, -v),
    set_lose: (k, v) => EraChara.get(target).deltabase.set(k, -v),
    // 文本校正的字符串函数：男人叫阴茎
    clitoris_name: () =>
      EraChara.get(target).talent.get(122) ? '阴茎' : '阴核',
    down: (k) => down_map.get(k) || 0,
    set_down: (k, v) => down_map.set(k, v),
  };
  return ctx;
}

// —— 变量助手为什么仍在（#90 的读侧约定，别当漏网） ——

// #90 只把**跨域写**改走当时的域门面（门面已随 #832 删除，现在跨域写
// 一律走开发套件的动态访问器）；上下文里的变量助手承载其余约 900 次调用，
// 活着的理由：
//   1. 读侧全部留此——读点高度分散（#70/#72 实测跨域读 42,741 次，强制
//      具名 = 约 4.3 万处样板被口上转译器再复制一万次）；
//   2. 写侧助手（set_src/add_up/set_up/add_lose/set_lose）吃**变量下标**
//      （`src(0)` 到 `set_up(k, …)` 的 k 是循环变量），具名属性写法在结构
//      上无法承载；静态检查也判不了动态下标，这不是漏判。
// 何时该死：source-check 拆域票（把 SOURCE_CHECK 从 event 域拆进 train
// 域）或读侧全量迁移票。届时 97.7% 的字面量调用改具名访问器；残留的 4 个
// 循环点（[91,92] 素质组、[4,5,6,8,10,11,12,13] 感情减半、ORDER 结算序、
// count 0-4 射精系）是字面量列表与真计数器，展开与否届时裁——这张票不碰
// （工单的统计：小尾巴，不是主命题）。

// —— 调教者侧的源修正 ——

// source_sex_check：同性分支
function source_sex_check(ctx) {
  const { tal, ptal } = ctx;
  if (!tal(122) && !ptal(122)) {
    source_lesbian_sex_check(ctx);
  } else if (tal(122) && ptal(122)) {
    source_gay_sex_check(ctx);
  }
}

// source_lesbian_sex_check：女性同士——TARGET 的百合气质
// （ABL:22）、百合中毒（ABL:33）与调教者的同名两项共四段乘算级联，末尾
// 调教者克制（TALENT:PLAYER:20）令疼痛/达成感减半。ABL:PLAYER:33 的档位
// 从 ==1 起算，ELSE 同时保底处理 0 与 ≥5（与其余三段「0 为最低档、ELSE 只
// 保底处理 ≥5」的写法不对称，照写不改）。
function source_lesbian_sex_check(ctx) {
  const { src, set_src, abl, pabl, ptal } = ctx;
  if (abl(22) === 0) {
    set_src(8, times(src(8), 0.8));
    set_src(14, times(src(14), 0.8));
    set_src(13, times(src(13), 0.9));
  } else if (abl(22) === 1) {
    set_src(7, src(7) + 100);
    set_src(8, times(src(8), 0.6));
    set_src(14, times(src(14), 0.6));
    set_src(13, times(src(13), 0.75));
    set_src(0, times(src(0), 1.1));
    set_src(1, times(src(1), 1.1));
    set_src(2, times(src(2), 1.1));
    set_src(5, times(src(5), 1.1));
    set_src(17, times(src(17), 1.1));
  } else if (abl(22) === 2) {
    set_src(7, src(7) + 200);
    set_src(8, times(src(8), 0.4));
    set_src(14, times(src(14), 0.4));
    set_src(13, times(src(13), 0.6));
    set_src(0, times(src(0), 1.2));
    set_src(1, times(src(1), 1.2));
    set_src(2, times(src(2), 1.2));
    set_src(5, times(src(5), 1.2));
    set_src(17, times(src(17), 1.2));
  } else if (abl(22) === 3) {
    set_src(7, src(7) + 350);
    set_src(8, times(src(8), 0.25));
    set_src(14, times(src(14), 0.25));
    set_src(13, times(src(13), 0.45));
    set_src(0, times(src(0), 1.3));
    set_src(1, times(src(1), 1.3));
    set_src(2, times(src(2), 1.3));
    set_src(5, times(src(5), 1.3));
    set_src(17, times(src(17), 1.3));
  } else if (abl(22) === 4) {
    set_src(7, src(7) + 500);
    set_src(8, times(src(8), 0.15));
    set_src(14, times(src(14), 0.15));
    set_src(13, times(src(13), 0.3));
    set_src(0, times(src(0), 1.4));
    set_src(1, times(src(1), 1.4));
    set_src(2, times(src(2), 1.4));
    set_src(5, times(src(5), 1.4));
    set_src(17, times(src(17), 1.4));
  } else {
    set_src(7, src(7) + 750);
    set_src(8, times(src(8), 0.1));
    set_src(14, times(src(14), 0.1));
    set_src(13, times(src(13), 0.15));
    set_src(0, times(src(0), 1.6));
    set_src(1, times(src(1), 1.6));
    set_src(2, times(src(2), 1.6));
    set_src(5, times(src(5), 1.6));
    set_src(17, times(src(17), 1.6));
  }

  if (abl(33) === 0) {
    set_src(8, times(src(8), 0.8));
    set_src(14, times(src(14), 0.8));
    set_src(0, times(src(0), 1.0));
    set_src(1, times(src(1), 1.0));
    set_src(2, times(src(2), 1.0));
    set_src(5, times(src(5), 1.0));
    set_src(17, times(src(17), 1.0));
  } else if (abl(33) === 1) {
    set_src(8, times(src(8), 0.6));
    set_src(14, times(src(14), 0.6));
    set_src(0, times(src(0), 1.2));
    set_src(1, times(src(1), 1.2));
    set_src(2, times(src(2), 1.2));
    set_src(5, times(src(5), 1.2));
    set_src(17, times(src(17), 1.2));
  } else if (abl(33) === 2) {
    set_src(8, times(src(8), 0.4));
    set_src(14, times(src(14), 0.4));
    set_src(0, times(src(0), 1.4));
    set_src(1, times(src(1), 1.4));
    set_src(2, times(src(2), 1.4));
    set_src(5, times(src(5), 1.4));
    set_src(17, times(src(17), 1.4));
  } else if (abl(33) === 3) {
    set_src(8, times(src(8), 0.3));
    set_src(14, times(src(14), 0.3));
    set_src(0, times(src(0), 1.6));
    set_src(1, times(src(1), 1.6));
    set_src(2, times(src(2), 1.6));
    set_src(5, times(src(5), 1.6));
    set_src(17, times(src(17), 1.6));
  } else if (abl(33) === 4) {
    set_src(8, times(src(8), 0.2));
    set_src(14, times(src(14), 0.2));
    set_src(0, times(src(0), 1.8));
    set_src(1, times(src(1), 1.8));
    set_src(2, times(src(2), 1.8));
    set_src(5, times(src(5), 1.8));
    set_src(17, times(src(17), 1.8));
  } else {
    set_src(8, times(src(8), 0.1));
    set_src(14, times(src(14), 0.1));
    set_src(0, times(src(0), 2.0));
    set_src(1, times(src(1), 2.0));
    set_src(2, times(src(2), 2.0));
    set_src(5, times(src(5), 2.0));
    set_src(17, times(src(17), 2.0));
  }

  if (pabl(22) === 0) {
    set_src(0, times(src(0), 0.4));
    set_src(1, times(src(1), 0.4));
    set_src(2, times(src(2), 0.4));
    set_src(3, times(src(3), 0.2));
    set_src(4, times(src(4), 0.3));
    set_src(5, times(src(5), 0.3));
    set_src(17, times(src(17), 0.4));
  } else if (pabl(22) === 1) {
    set_src(0, times(src(0), 0.7));
    set_src(1, times(src(1), 0.7));
    set_src(2, times(src(2), 0.7));
    set_src(3, times(src(3), 0.6));
    set_src(4, times(src(4), 0.7));
    set_src(5, times(src(5), 0.7));
    set_src(17, times(src(17), 0.7));
  } else if (pabl(22) === 2) {
    set_src(0, times(src(0), 1.0));
    set_src(1, times(src(1), 1.0));
    set_src(2, times(src(2), 1.0));
    set_src(3, times(src(3), 1.0));
    set_src(4, times(src(4), 1.0));
    set_src(5, times(src(5), 1.0));
    set_src(17, times(src(17), 1.0));
  } else if (pabl(22) === 3) {
    set_src(0, times(src(0), 1.1));
    set_src(1, times(src(1), 1.1));
    set_src(2, times(src(2), 1.1));
    set_src(3, times(src(3), 1.4));
    set_src(4, times(src(4), 1.3));
    set_src(5, times(src(5), 1.3));
    set_src(17, times(src(17), 1.1));
  } else if (pabl(22) === 4) {
    set_src(0, times(src(0), 1.2));
    set_src(1, times(src(1), 1.2));
    set_src(2, times(src(2), 1.2));
    set_src(3, times(src(3), 1.8));
    set_src(4, times(src(4), 1.6));
    set_src(5, times(src(5), 1.6));
    set_src(17, times(src(17), 1.2));
  } else {
    set_src(0, times(src(0), 1.3));
    set_src(1, times(src(1), 1.3));
    set_src(2, times(src(2), 1.3));
    set_src(3, times(src(3), 2.5));
    set_src(4, times(src(4), 2.0));
    set_src(5, times(src(5), 2.0));
    set_src(17, times(src(17), 1.3));
  }

  if (pabl(33) === 1) {
    set_src(0, times(src(0), 1.1));
    set_src(1, times(src(1), 1.1));
    set_src(2, times(src(2), 1.1));
    set_src(3, times(src(3), 1.5));
    set_src(4, times(src(4), 1.5));
    set_src(5, times(src(5), 1.5));
    set_src(17, times(src(17), 1.1));
  } else if (pabl(33) === 2) {
    set_src(0, times(src(0), 1.2));
    set_src(1, times(src(1), 1.2));
    set_src(2, times(src(2), 1.2));
    set_src(3, times(src(3), 2.0));
    set_src(4, times(src(4), 2.0));
    set_src(5, times(src(5), 2.0));
    set_src(17, times(src(17), 1.2));
  } else if (pabl(33) === 3) {
    set_src(0, times(src(0), 1.4));
    set_src(1, times(src(1), 1.4));
    set_src(2, times(src(2), 1.4));
    set_src(3, times(src(3), 2.5));
    set_src(4, times(src(4), 2.5));
    set_src(5, times(src(5), 2.5));
    set_src(17, times(src(17), 1.4));
  } else if (pabl(33) === 4) {
    set_src(0, times(src(0), 1.6));
    set_src(1, times(src(1), 1.6));
    set_src(2, times(src(2), 1.6));
    set_src(3, times(src(3), 3.5));
    set_src(4, times(src(4), 3.0));
    set_src(5, times(src(5), 3.0));
    set_src(17, times(src(17), 1.6));
  } else {
    set_src(0, times(src(0), 1.8));
    set_src(1, times(src(1), 1.8));
    set_src(2, times(src(2), 1.8));
    set_src(3, times(src(3), 5.0));
    set_src(4, times(src(4), 4.0));
    set_src(5, times(src(5), 4.0));
    set_src(17, times(src(17), 1.8));
  }

  if (ptal(20)) {
    set_src(4, times(src(4), 0.5));
    set_src(5, times(src(5), 0.5));
  }
}

// source_gay_sex_check：男性同士——只按 TARGET 的ホモっ
// 気（ABL:23）分档，0-5 共六档，无 ELSE 保底处理（ABL:23≥6 整段跳过，照写）；
// 末尾调教者克制（TALENT:PLAYER:20）同 LESBIAN 分支令疼痛/达成感减半。
function source_gay_sex_check(ctx) {
  const { src, set_src, abl, ptal } = ctx;
  if (abl(23) === 0) {
    set_src(8, times(src(8), 4.0));
    set_src(14, times(src(14), 4.0));
    set_src(5, times(src(5), 0.5));
  } else if (abl(23) === 1) {
    set_src(7, src(7) + 10);
    set_src(8, times(src(8), 2.0));
    set_src(14, times(src(14), 2.0));
    set_src(5, times(src(5), 0.7));
    set_src(0, times(src(0), 1.1));
    set_src(1, times(src(1), 1.1));
    set_src(2, times(src(2), 1.1));
    set_src(17, times(src(17), 1.1));
  } else if (abl(23) === 2) {
    set_src(7, src(7) + 40);
    set_src(8, times(src(8), 1.4));
    set_src(14, times(src(14), 1.4));
    set_src(5, times(src(5), 0.9));
    set_src(0, times(src(0), 1.2));
    set_src(1, times(src(1), 1.2));
    set_src(2, times(src(2), 1.2));
    set_src(17, times(src(17), 1.2));
  } else if (abl(23) === 3) {
    set_src(7, src(7) + 100);
    set_src(8, times(src(8), 1.0));
    set_src(14, times(src(14), 1.0));
    set_src(5, times(src(5), 1.1));
    set_src(0, times(src(0), 1.3));
    set_src(1, times(src(1), 1.3));
    set_src(2, times(src(2), 1.3));
    set_src(17, times(src(17), 1.3));
  } else if (abl(23) === 4) {
    set_src(7, src(7) + 200);
    set_src(8, times(src(8), 0.7));
    set_src(14, times(src(14), 0.7));
    set_src(5, times(src(5), 1.2));
    set_src(0, times(src(0), 1.4));
    set_src(1, times(src(1), 1.4));
    set_src(2, times(src(2), 1.4));
    set_src(17, times(src(17), 1.4));
  } else if (abl(23) === 5) {
    set_src(7, src(7) + 350);
    set_src(8, times(src(8), 0.5));
    set_src(14, times(src(14), 0.5));
    set_src(5, times(src(5), 1.3));
    set_src(0, times(src(0), 1.5));
    set_src(1, times(src(1), 1.5));
    set_src(2, times(src(2), 1.5));
    set_src(17, times(src(17), 1.5));
  }

  if (ptal(20)) {
    set_src(4, times(src(4), 0.5));
    set_src(5, times(src(5), 0.5));
  }
}

// player_skill_check：调教者素质与技巧对源的乘算
function player_skill_check(ctx) {
  const { src, set_src, pabl, tal, ptal } = ctx;
  // 调教者开放（TALENT:33）
  if (ptal(33)) {
    set_src(0, times(src(0), 1.2));
    set_src(1, times(src(1), 1.2));
    set_src(2, times(src(2), 1.2));
    set_src(3, times(src(3), 1.2));
    set_src(17, times(src(17), 1.2));
  }
  // 小恶魔（TALENT:87）
  if (ptal(87)) {
    set_src(12, times(src(12), 1.6));
  }
  // 魅惑/ 谜之魅力：同倍率
  for (const t of [91, 92]) {
    if (ptal(t)) {
      set_src(8, times(src(8), 0.5));
      set_src(14, times(src(14), 0.5));
      set_src(0, times(src(0), 1.2));
      set_src(1, times(src(1), 1.2));
      set_src(2, times(src(2), 1.2));
      set_src(5, times(src(5), 1.2));
      set_src(17, times(src(17), 1.2));
    }
  }
  // 母性/人妻× 恋母情结
  if ((ptal(155) || ptal(157)) && tal(140)) {
    set_src(8, times(src(8), 0.5));
    set_src(14, times(src(14), 0.5));
    set_src(3, times(src(3), 1.2));
    set_src(5, times(src(5), 1.2));
  }
  // 父性× 恋父情结
  if (ptal(156) && tal(141)) {
    set_src(8, times(src(8), 0.5));
    set_src(14, times(src(14), 0.5));
    set_src(3, times(src(3), 1.2));
    set_src(5, times(src(5), 1.2));
  }
  // 调教者非男人且未熟/娇小 × 目标萝莉控
  if (!ptal(122) && (ptal(100) || ptal(135)) && tal(142)) {
    set_src(8, times(src(8), 0.5));
    set_src(14, times(src(14), 0.5));
    set_src(3, times(src(3), 1.2));
    set_src(5, times(src(5), 1.2));
  }
  // 调教者是男人且未熟/娇小 × 目标正太控
  if (ptal(122) && (ptal(100) || ptal(135)) && tal(143)) {
    set_src(8, times(src(8), 0.5));
    set_src(14, times(src(14), 0.5));
    set_src(3, times(src(3), 1.2));
    set_src(5, times(src(5), 1.2));
  }
  // 调教者萝莉控× 目标未熟/娇小非男人
  if (ptal(142) && (tal(100) || tal(135)) && !tal(122)) {
    set_src(0, times(src(0), 1.2));
    set_src(1, times(src(1), 1.2));
    set_src(2, times(src(2), 1.2));
    set_src(17, times(src(17), 1.2));
    set_src(14, times(src(14), 0.8));
  }
  // 调教者正太控× 目标未熟/娇小男人
  if (ptal(143) && (tal(100) || tal(135)) && tal(122)) {
    set_src(0, times(src(0), 1.2));
    set_src(2, times(src(2), 1.2));
    set_src(17, times(src(17), 1.2));
    set_src(14, times(src(14), 0.8));
  }
  // 调教者的 ABL:技巧阶梯——无条件执行（爱抚路径实测：
  // 黄金样本的 阴核 300 = 1200 ×0.50，即技巧 0 档）
  const rates = [0.5, 0.8, 1.0, 1.2, 1.5, 2.0];
  const rate = pabl(12) >= 5 ? rates[5] : rates[pabl(12)];
  set_src(0, times(src(0), rate));
  set_src(1, times(src(1), rate));
  set_src(2, times(src(2), rate));
  set_src(17, times(src(17), rate));
}

// master_skill_check：主人亲自调教的 CFLAG:2 好感加成
function master_skill_check(ctx) {
  const { cid, src, set_src, tal } = ctx;
  if (era_flag.assiplay !== 0) {
    return;
  }
  const affection = EraChara.get(cid).cflag.get(2);
  if (affection >= 500) {
    set_src(8, times(src(8), 0.7));
    set_src(14, times(src(14), 0.7));
    set_src(0, times(src(0), 1.2));
    set_src(1, times(src(1), 1.2));
    set_src(2, times(src(2), 1.2));
    set_src(3, times(src(3), 1.3));
    set_src(17, times(src(17), 1.2));
  } else if (affection >= 300) {
    set_src(8, times(src(8), 0.8));
    set_src(14, times(src(14), 0.8));
    set_src(0, times(src(0), 1.1));
    set_src(1, times(src(1), 1.1));
    set_src(2, times(src(2), 1.1));
    set_src(3, times(src(3), 1.2));
    set_src(17, times(src(17), 1.1));
  } else if (affection >= 100) {
    set_src(8, times(src(8), 0.9));
    set_src(14, times(src(14), 0.9));
    set_src(3, times(src(3), 1.1));
  }
  // 淫乱/ 爱慕：主人亲自调教时的追加乘算
  if (tal(76)) {
    set_src(0, times(src(0), 1.8));
    set_src(1, times(src(1), 1.8));
    set_src(2, times(src(2), 1.8));
    set_src(17, times(src(17), 1.8));
  }
  if (tal(85)) {
    set_src(0, times(src(0), 1.3));
    set_src(1, times(src(1), 1.3));
    set_src(2, times(src(2), 1.3));
    set_src(3, times(src(3), 1.8));
    set_src(17, times(src(17), 1.3));
  }
}

// incest_sex_check：亲族文本与源乘算。
function incest_sex_check(ctx) {
  const { cid, player, src, set_src, ptal, tflag } = ctx;
  const relation = incest(cid, player);
  if (relation === 0 || tflag(19) === 0) {
    return;
  }
  const label = {
    1: ptal(122) ? '父女相奸' : '母女相奸',
    2: ptal(122) ? '母子相奸' : '母女相奸',
    3: ptal(122) ? '兄妹相奸' : '姐妹相奸',
    4: ptal(122) ? '姐弟相奸' : '姐妹相奸',
    5: ptal(122) ? undefined : '表弟相奸',
    6: ptal(122) ? '表姐相奸' : undefined,
  }[relation];
  if (label !== undefined) {
    era.print(label);
  }
  if (relation === 1 || relation === 2) {
    for (const index of [3, 14, 16]) {
      set_src(index, times(src(index), 2));
    }
  } else if (relation === 3 || relation === 4) {
    for (const index of [3, 14, 16]) {
      set_src(index, times(src(index), 1.5));
    }
  }
}

// lost_virgin_check（#216 J6 真身）：检查条件逐项对应（TALENT:0 ==
// 0 || TFLAG:19 == 0 早退）；正文 = 处女丧失记录（初体验相手 CFLAG:15 与
// 近亲代码）、摄影/刻印旗、爱情源的乘算。触发位 TFLAG:19 由插入系指令
// （COMF8/11/20-23/34/64/81/83/120/121/128-134）置位——族票实现前游玩
// 不可达，测试可驱动（与 SEIIN 的 TFLAG:0 随 J12 同型）。
// INCEST 使用 system/train/incest.js 的共用真身；TFLAG:14 由该函数写回。
function lost_virgin_check(ctx) {
  const { cid, player, src, set_src, tal, ptal, tflag } = ctx;
  if (!tal(0) || tflag(19) === 0) {
    return;
  }
  era.print('【处女丧失】');
  EraChara.get(cid).talent.set(0, 0); // （talent:0 属主 chara 走门面）

  // 本次指令/调教/摄影的三面旗（31 属 event、32 属 kojo 走门面）
  era_tflag.set(3, 1);
  era_tflag.set(31, 1);
  if (EraChara.get(cid).tequip.get(53)) {
    era_tflag.set(32, era_tflag.get(32) | 1);
  }

  const r = era_flag.player; // R = NO:PLAYER
  incest(cid, player); // CALL INCEST

  // 初体验相手记录（CFLAG:15 属主 train 直写；+1 存 character no，
  // 300+ 近亲代码——与 COM_AFTER_*_SEX 的表不同组，两处各表同构）
  if (EraChara.get(cid).cflag.get(15) === 0) {
    EraChara.get(cid).cflag.set(15, era_flag.player + 1);
    EraChara.get(cid).cstr.set(3, EraChara.get(era_flag.player).name ?? '');
    const rel = era_tflag.get(14);
    const male = ptal(122) ? 1 : 0;
    if (rel === 1 && male) {
      EraChara.get(cid).cflag.set(15, 300);
    } else if (rel === 1 && !male) {
      EraChara.get(cid).cflag.set(15, 301);
    } else if (rel === 3 && male) {
      EraChara.get(cid).cflag.set(15, 304);
    } else if (rel === 3 && !male) {
      EraChara.get(cid).cflag.set(15, 305);
    } else if (rel === 4 && male) {
      EraChara.get(cid).cflag.set(15, 306);
    } else if (rel === 4 && !male) {
      EraChara.get(cid).cflag.set(15, 307);
    } else if (rel === 5 && !male) {
      EraChara.get(cid).cflag.set(15, 308);
    } else if (rel === 6 && male) {
      EraChara.get(cid).cflag.set(15, 309);
    }
    // 特殊初体验的覆盖代码
    if (era_flag.selectcom === 11) {
      EraChara.get(cid).cflag.set(15, 101); // 振动棒
    }
    if (EraChara.get(cid).tequip.get(90) && era_flag.selectcom === 101) {
      EraChara.get(cid).cflag.set(15, 102); // 触手生物
    }
    if (EraChara.get(cid).tequip.get(89)) {
      EraChara.get(cid).cflag.set(15, 103); // 犬
    }
    if (EraChara.get(cid).tequip.get(55) && !era_flag.assiplay) {
      EraChara.get(cid).cflag.set(15, 104); // 死斗场怪物
    }
  }

  // 反抗刻印回避与爱情源乘算（TALENT:85 爱慕 / 76 淫乱 /
  // 助手相性 200+；150 属 system 走门面）
  if (era_flag.player === MASTER && tal(85)) {
    era_tflag.set(150, 1);
    set_src(3, times(src(3), 2.0));
    set_src(15, times(src(15), 0.3));
  } else if (tal(76)) {
    era_tflag.set(150, 1);
    set_src(3, times(src(3), 2.0));
    set_src(6, times(src(6), 0.5));
    set_src(15, times(src(15), 0.3));
  } else if (
    era_flag.assiplay &&
    (EraChara.get(cid).relation_to(r) || 0) >= 200 &&
    tflag(14) === 0
  ) {
    era_tflag.set(150, 1);
  }
}

// —— SOURCE_CHECK_UP_*：SOURCE → UP（delta）的换算（SYSTEM_SOURCE） ——

// 欲情对快乐系数的共用阶梯：[[档, 率], ...] 按序判 <，末项保底处理（≥ 末档）；
// TFLAG:201 = 1 是自动调教的特例档（恒 1.0）
function desire_rate(ctx, table) {
  const { palam, tflag } = ctx;
  if (tflag(201) === 1) {
    return 1.0;
  }
  const p5 = palam(5);
  for (let i = 0; i < table.length - 1; i += 1) {
    if (p5 < PALAMLV[table[i][0]]) {
      return table[i][1];
    }
  }
  return table[table.length - 1][1];
}

// 各部位的欲情系数表（末项 = 欲情 ≥ LV4 的档）
const RATE_C = [
  [1, 0.5],
  [2, 0.7],
  [3, 1.0],
  [4, 1.3],
  [9, 1.8],
];
const RATE_V = [
  [1, 0.3],
  [2, 0.5],
  [3, 1.0],
  [4, 1.5],
  [9, 2.0],
];
const RATE_A = [
  [1, 0.6],
  [2, 0.8],
  [3, 1.0],
  [4, 1.2],
  [9, 1.4],
];
const RATE_B = [
  [1, 0.5],
  [2, 0.7],
  [3, 1.0],
  [4, 1.3],
  [9, 1.8],
];

// 胸围素质组按档乘算乳房快感的源（Ｂ 版独有）：一档命中即停
const BUST_RATES = [
  [253, 2.5],
  [252, 2.15],
  [251, 1.8],
  [116, 1.5],
  [109, 1.2],
  [110, 0.9],
  [114, 0.8],
  [119, 0.7],
];

// 欲望（ABL:11）对 LOCAL:1 的共用阶梯
const DESIRE_LADDER = [
  [0, 0.1],
  [1, 0.15],
  [2, 0.2],
  [3, 0.25],
  [4, 0.3],
  [5, 0.4],
];
// 快Ａ的欲望阶梯独立（0.05 起步）
const A_LADDER = [
  [0, 0.05],
  [1, 0.1],
  [2, 0.4],
  [3, 0.8],
  [4, 1.2],
  [5, 1.8],
];
// 快感否定的抑鬱阶梯
const DENY_LADDER = [
  [0, 1.0],
  [1, 0.85],
  [2, 0.7],
  [3, 0.4],
  [4, 0.3],
  [5, 0.1],
];

// —— 四条 SOURCE_CHECK_UP_* 的差异全集与运行器 ——
//
// 四版逐行同构，差异只有参数：敏感/钝感素质对、欲情系数表、欲望梯子（Ａ 版
// 独立）、域特异素质、淫部位标记与倍率、ABL 门槛位、扇出目标。以下是这些
// 参数的描述表；四版同款的环节（否定抑鬱路、域素质的三路放大、ABL 门槛放大）
// 写在 apply_source_check 里。

// 描述表字段：
//   source        本条读写的 SOURCE 下标
//   talents       敏感素质（&1 / &2 两位）与钝感外侧素质
//   rates         欲情系数表（见 desire_rate）
//   ladder        欲望阶梯 0–5 档 / high_rate 欲望 ≥6 档的倍率
//   domain_talent 域特异素质（三路放大 1.5 / 1.2 / 0.5）
//   lewd          淫部位标记素质与其倍率（只放大快感系数）
//   abl_index     ABL 门槛位（> 5 时按 (n + 5) / 10 放大快感系数）
//   outs          add_up 扇出：[UP 下标, 0|1|2 = LOCAL:0/1/2]
//   busts         先于取值的素质倍率预乘表（一档命中即停），只有 Ｂ 版有
const SOURCE_DESCRIPTORS = {
  // Ｃ敏感（101 & 1 / & 2）与 Ｃ钝感外侧的敏感
  c: {
    source: 0,
    talents: [101, 102],
    rates: RATE_C,
    ladder: DESIRE_LADDER,
    high_rate: 0.5,
    domain_talent: 74,
    lewd: [230, 2.0],
    abl_index: 0,
    outs: [
      [0, 0], // PALAM:快Ｃ
      [5, 1], // PALAM:欲情
      [13, 2], // PALAM:抑鬱
    ],
    busts: null,
  },
  // 爱抚不写 SOURCE:1，本路照跑（源为 0 时各路乘算得 0）
  v: {
    source: 1,
    talents: [103, 104],
    rates: RATE_V,
    ladder: DESIRE_LADDER,
    high_rate: 0.5,
    domain_talent: 75,
    lewd: [232, 1.5],
    abl_index: 2,
    outs: [
      [1, 0], // PALAM:快Ｖ
      [4, 1], // PALAM:恭顺
      [5, 1], // PALAM:欲情
      [13, 2], // PALAM:抑鬱
    ],
    busts: null,
  },
  a: {
    source: 2,
    talents: [105, 106],
    rates: RATE_A,
    ladder: A_LADDER,
    high_rate: 2.0,
    domain_talent: 77,
    lewd: [233, 2.0],
    abl_index: 3,
    outs: [
      [2, 0], // PALAM:快Ａ
      [5, 1], // PALAM:欲情
      [6, 1], // PALAM:屈服
      [13, 2], // PALAM:抑鬱
    ],
    busts: null,
  },
  // 胸围素质组按档乘算乳房快感的源——先于 local0/local1 取值，快Ｂ/欲情/
  // 抑鬱三路同随胸围增减；这一档命中顺序停在表序第一位命中的素质
  b: {
    source: 17,
    talents: [107, 108],
    rates: RATE_B,
    ladder: DESIRE_LADDER,
    high_rate: 0.5,
    domain_talent: 78,
    lewd: [231, 2.0],
    abl_index: 1,
    busts: BUST_RATES,
    outs: [
      [14, 0], // PALAM:快Ｂ
      [5, 1], // PALAM:欲情
      [13, 2], // PALAM:抑鬱
    ],
  },
};

/** 按描述表执行一条 SOURCE → UP（delta）换算 */
function apply_source_check(ctx, desc) {
  const { src, set_src, abl, tal, add_up } = ctx;
  const {
    source,
    talents,
    rates,
    ladder,
    high_rate,
    domain_talent,
    lewd,
    abl_index,
    outs,
    busts,
  } = desc;
  // 敏感（&1 / &2 两位）、钝感外侧与 Ｂ 版的胸围档：都作用在源上
  const sensitive = tal(talents[0]) || 0;
  if (sensitive & 1) {
    set_src(source, times(src(source), 0.5));
  }
  if (sensitive & 2) {
    set_src(source, times(src(source), 0.1));
  }
  if (tal(talents[1])) {
    set_src(source, times(src(source), 2.0));
  }
  if (busts) {
    for (const [t, rate] of busts) {
      if (tal(t)) {
        set_src(source, times(src(source), rate));
        break;
      }
    }
  }

  // LOCAL:0 过欲情系数，LOCAL:1 过欲望阶梯
  let local0 = times(src(source), desire_rate(ctx, rates));
  let local1 =
    abl(11) >= 6
      ? times(src(source), high_rate)
      : times(src(source), ladder[abl(11)][1]);
  // 快感的否定/ 抑压/ 抵抗→ 抑鬱
  let local2 = 0;
  if (tal(32) || tal(34) || tal(71)) {
    local2 = idiv(src(source), 3);
    local2 = abl(11) >= 6 ? 0 : times(local2, DENY_LADDER[abl(11)][1]);
  }
  // 域特异素质：四版同款的三路放大，逐版只换素质编号
  if (tal(domain_talent)) {
    local0 = times(local0, 1.5);
    local1 = times(local1, 1.2);
    local2 = times(local2, 0.5);
  }
  if (tal(lewd[0])) {
    local0 = times(local0, lewd[1]);
  }
  if (abl(abl_index) > 5) {
    local0 = idiv(local0 * (abl(abl_index) + 5), 10);
  }

  const locals = [local0, local1, local2];
  for (const [up_index, local] of outs) {
    add_up(up_index, locals[local]);
  }
}

// source_check_up_c
function source_check_up_c(ctx) {
  apply_source_check(ctx, SOURCE_DESCRIPTORS.c);
}

// source_check_up_v：爱抚不写 SOURCE:1，路径上照跑（乘算 0）
function source_check_up_v(ctx) {
  apply_source_check(ctx, SOURCE_DESCRIPTORS.v);
}

// source_check_up_a
function source_check_up_a(ctx) {
  apply_source_check(ctx, SOURCE_DESCRIPTORS.a);
}

// source_check_up_b
function source_check_up_b(ctx) {
  apply_source_check(ctx, SOURCE_DESCRIPTORS.b);
}

// source_check_up_free：局部→ UP:15
function source_check_up_free(ctx) {
  const { src, add_up } = ctx;
  add_up(15, src(18));
}

// love_moist_check_up：爱液处理——快乐合计 > 100 的 20% 液体
function love_moist_check_up(ctx) {
  const { src, set_src, tal, up } = ctx;
  const total = up(0) + up(1) + up(2) + up(14);
  if (total > 100 && !tal(122)) {
    let moist = total;
    if (tal(42)) {
      moist = times(moist, 3.0);
    }
    if (tal(43)) {
      moist = times(moist, 0.4);
    }
    if (tal(170)) {
      moist = times(moist, 0.1);
    }
    set_src(10, src(10) + idiv(moist, 5));
  }
}

// source_check_up_love：情爱 → 恭顺 + 欲情
function source_check_up_love(ctx) {
  const { src, abl, add_up } = ctx;
  // 顺从（ABL:10）阶梯
  const OB_LADDER = [
    [0, 0.1],
    [1, 0.25],
    [2, 0.4],
    [3, 0.6],
    [4, 0.8],
    [5, 1.0],
  ];
  let local0 = src(3);
  local0 =
    abl(10) >= 6 ? times(local0, 1.2) : times(local0, OB_LADDER[abl(10)][1]);
  // 侍奉精神（ABL:16）阶梯
  const SV_LADDER = [
    [0, 0.95],
    [1, 1.0],
    [2, 1.05],
    [3, 1.1],
    [4, 1.15],
    [5, 1.2],
  ];
  local0 =
    abl(16) >= 6 ? times(local0, 1.3) : times(local0, SV_LADDER[abl(16)][1]);
  // 欲望（ABL:11）阶梯（LOVE 侧独立：0.00 起步）
  const LOVE_DESIRE = [
    [0, 0.0],
    [1, 0.05],
    [2, 0.1],
    [3, 0.2],
    [4, 0.3],
    [5, 0.4],
  ];
  let local1 = src(3);
  local1 =
    abl(11) >= 6 ? times(local1, 0.5) : times(local1, LOVE_DESIRE[abl(11)][1]);
  add_up(4, local0); // PALAM:恭顺
  add_up(5, local1); // PALAM:欲情
}

// source_check_up_impulsive：性行动 → 习得 + 抑鬱
function source_check_up_impulsive(ctx) {
  const { src, abl, tal, add_up } = ctx;
  const SV_LADDER = [
    [0, 0.6],
    [1, 0.8],
    [2, 1.0],
    [3, 1.2],
    [4, 1.4],
    [5, 1.7],
  ];
  let local0 = src(4);
  local0 =
    abl(16) >= 6 ? times(local0, 2.0) : times(local0, SV_LADDER[abl(16)][1]);
  const ST_LADDER = [
    [0, 0.95],
    [1, 1.0],
    [2, 1.05],
    [3, 1.1],
    [4, 1.15],
    [5, 1.2],
  ];
  local0 =
    abl(13) >= 6 ? times(local0, 1.3) : times(local0, ST_LADDER[abl(13)][1]);
  let local1 = 0;
  if (tal(32) || tal(34)) {
    const REP_LADDER = [
      [0, 1.8],
      [1, 1.3],
      [2, 0.9],
      [3, 0.7],
      [4, 0.5],
      [5, 0.3],
    ];
    local1 = idiv(src(4), 5);
    local1 =
      abl(16) >= 6 ? times(local1, 0.1) : times(local1, REP_LADDER[abl(16)][1]);
  }
  add_up(7, local0); // PALAM:习得
  add_up(13, local1); // PALAM:抑鬱
}

// source_check_up_achieve：达成感 → 恭顺
function source_check_up_achieve(ctx) {
  const { src, abl, add_up } = ctx;
  const OB_LADDER = [
    [0, 0.5],
    [1, 0.8],
    [2, 1.0],
    [3, 1.2],
    [4, 1.4],
    [5, 1.6],
    [6, 1.8],
  ];
  let local0 = src(5);
  local0 =
    abl(10) >= 7 ? times(local0, 2.0) : times(local0, OB_LADDER[abl(10)][1]);
  const SV_LADDER = [
    [0, 0.0],
    [1, 0.4],
    [2, 0.8],
    [3, 1.2],
    [4, 1.6],
    [5, 2.0],
  ];
  local0 =
    abl(16) >= 6 ? times(local0, 2.4) : times(local0, SV_LADDER[abl(16)][1]);
  const ST_LADDER = [
    [0, 0.95],
    [1, 1.0],
    [2, 1.05],
    [3, 1.1],
    [4, 1.15],
    [5, 1.2],
  ];
  local0 =
    abl(13) >= 6 ? times(local0, 1.3) : times(local0, ST_LADDER[abl(13)][1]);
  add_up(4, local0);
}

// source_check_up_pain：疼痛 → 苦痛/恐怖/反感/欲情
function source_check_up_pain(ctx) {
  const { src, abl, pabl, tal, ptal, add_up } = ctx;
  let local0 = src(6);
  let local1 = src(6);
  let local2 = src(6);
  let local3 = src(6);
  // 顺从阶梯（恐怖/反感两路）
  const P1 = [
    [0, [0.8, 0.8]],
    [1, [0.7, 0.6]],
    [2, [0.55, 0.5]],
    [3, [0.45, 0.4]],
    [4, [0.35, 0.2]],
    [5, [0.25, 0.05]],
  ];
  const [r1, r2] = abl(10) >= 6 ? [0.15, 0.0] : P1[abl(10)][1];
  local1 = times(local1, r1);
  local2 = times(local2, r2);
  // 抖M阶梯（反感/欲情）
  const M_LADDER = [
    [0, [1.0, 0.0]],
    [1, [0.8, 0.1]],
    [2, [0.5, 0.2]],
    [3, [0.3, 0.3]],
    [4, [0.1, 0.45]],
    [5, [0.05, 0.6]],
  ];
  const [m2, m3] = abl(21) >= 6 ? [0.0, 0.75] : M_LADDER[abl(21)][1];
  local2 = times(local2, m2);
  local3 = times(local3, m3);
  // 调教者抖S
  const S_LADDER = [1.0, 1.1, 1.2, 1.3, 1.4, 1.5];
  local3 = times(local3, pabl(20) >= 6 ? 1.6 : S_LADDER[pabl(20)]);
  if (tal(88)) {
    local3 = times(local3, 2.0); // 受虐狂
  }
  if (ptal(83)) {
    local3 = times(local3, 2.0); // 调教者施虐狂
  }
  if (tal(40)) {
    local0 = times(local0, 1.5); // 害怕疼痛
    local3 = times(local3, 4.0);
  } else if (tal(41)) {
    local0 = times(local0, 0.8); // 不惧疼痛
    local3 = times(local3, 0.8);
  }
  if (era_flag.assiplay) {
    local2 = times(local2, 0.4); // 助手调教
  }
  add_up(9, local0); // PALAM:苦痛
  add_up(10, local1); // PALAM:恐怖
  add_up(11, local2); // PALAM:反感
  add_up(5, local3); // PALAM:欲情（抖M）
}

// source_check_up_poison：中毒充足 → 恭顺 + 欲情
function source_check_up_poison(ctx) {
  const { src, abl, add_up } = ctx;
  let local0 = src(7);
  let local1 = src(7);
  for (let level = 0; level <= 7; level += 1) {
    if (abl(11) === level) {
      local0 = times(local0, 0.1 + 0.05 * level);
      local1 = times(local1, 0.2 + 0.1 * level);
    }
  }
  if (abl(11) >= 8) {
    local0 = times(local0, 0.5);
    local1 = times(local1, 1.0);
  }
  add_up(4, local0);
  add_up(5, local1);
}

// source_check_up_dirty：不洁 → 反感 + 不快
function source_check_up_dirty(ctx) {
  const { src, abl, add_up } = ctx;
  let local0 = src(8);
  let local1 = src(8);
  const level = abl(10);
  if (level === 0) {
    local0 = times(local0, 0.6);
    local1 = times(local1, 1.0);
  } else if (level === 1) {
    local0 = times(local0, 0.4);
    local1 = times(local1, 0.8);
  } else if (level === 2) {
    local0 = times(local0, 0.25);
    local1 = times(local1, 0.6);
  } else if (level === 3) {
    local0 = times(local0, 0.1);
    local1 = times(local1, 0.3);
  } else if (level === 4) {
    local0 = times(local0, 0.0);
    local1 = times(local1, 0.1);
  } else {
    local0 = times(local0, 0.0);
    local1 = times(local1, 0.0);
  }
  add_up(11, local0); // PALAM:反感
  add_up(12, local1); // PALAM:不快
}

// source_check_up_moist / desire / like / anti（各自单行）
function source_check_up_moist(ctx) {
  const { src, add_up } = ctx;
  add_up(3, src(10)); // 液体追加 → 润滑
}
function source_check_up_desire(ctx) {
  const { src, add_up } = ctx;
  add_up(5, src(11)); // 欲情追加 → 欲情
}
function source_check_up_like(ctx) {
  const { src, add_up } = ctx;
  add_up(4, src(16)); // 恭顺追加 → 恭顺
}
// source_check_up_anti：反感追加 → 反感。manual 路径的调用被
// 注释掉（"自动调教的反感"），只有 AUTO 路径
// 真正调用
function source_check_up_anti(ctx) {
  const { src, add_up } = ctx;
  add_up(11, src(15)); // 反感追加 → 反感
}

// source_check_up_flasher：露出 → 欲情 + 耻情 + 反感
function source_check_up_flasher(ctx) {
  const { src, set_src, abl, tal, palam, up, add_up } = ctx;
  if (tal(35)) {
    set_src(12, times(src(12), 2.0)); // 害羞
  }
  if (tal(36)) {
    set_src(12, times(src(12), 0.5)); // 不知羞耻
  }
  // 润滑增量的 50% 并进露出源（扣除液体追加的部分）
  set_src(12, src(12) + idiv(up(3) - src(10), 2));

  let local0 = src(12);
  let local1 = src(12);
  let local2 = src(12);
  // 露出癖阶梯（欲情 / 反感）
  const EX_LADDER = [
    [0, [0.0, 1.0]],
    [1, [0.1, 0.9]],
    [2, [0.2, 0.7]],
    [3, [0.4, 0.5]],
    [4, [0.6, 0.3]],
    [5, [0.8, 0.1]],
  ];
  const [e0, e2] = abl(17) >= 6 ? [1.0, 0.0] : EX_LADDER[abl(17)][1];
  local0 = times(local0, e0);
  local2 = times(local2, e2);
  // 耻情衰减（一度に恥を掻けば掻くほど）
  const p8 = palam(8);
  if (p8 < PALAMLV[1]) {
    local1 = times(local1, 1.0);
  } else if (p8 < PALAMLV[2]) {
    local1 = times(local1, 0.9);
  } else if (p8 < PALAMLV[3]) {
    local1 = times(local1, 0.7);
  } else if (p8 < PALAMLV[4]) {
    local1 = times(local1, 0.5);
  } else {
    local1 = times(local1, 0.3);
  }
  // 顺从阶梯削反感
  const level = abl(10);
  if (level === 0) {
    local2 = times(local2, 0.5);
  } else if (level === 1) {
    local2 = times(local2, 0.3);
  } else if (level === 2) {
    local2 = times(local2, 0.15);
  } else if (level === 3) {
    local2 = times(local2, 0.05);
  } else {
    local2 = times(local2, 0.0);
  }
  add_up(5, local0);
  add_up(8, local1); // PALAM:耻情
  add_up(11, local2);
}

// source_check_up_submit：屈从 → 抑鬱 + 屈服
function source_check_up_submit(ctx) {
  const { src, abl, add_up } = ctx;
  let local0 = src(13);
  let local1 = src(13);
  const level = abl(10);
  const SUBMIT_L0 = [
    [0, 0.12],
    [1, 0.1],
    [2, 0.05],
    [3, 0.02],
    [4, 0.0],
    [5, 0.0],
    [6, 0.0],
  ];
  const SUBMIT_L1 = [
    [0, 0.5],
    [1, 0.8],
    [2, 1.0],
    [3, 1.1],
    [4, 1.2],
    [5, 1.3],
    [6, 1.4],
  ];
  if (level <= 6) {
    local0 = times(local0, SUBMIT_L0[level][1]);
    local1 = times(local1, SUBMIT_L1[level][1]);
  } else {
    local0 = times(local0, 0.0);
    local1 = times(local1, 1.5);
  }
  // 兽奸中毒阶梯
  const BEST_LADDER = [1.0, 1.1, 1.2, 1.5, 2.0, 3.0];
  local1 = times(local1, abl(39) >= 6 ? 4.0 : BEST_LADDER[abl(39)]);
  add_up(13, local0);
  add_up(6, local1); // PALAM:屈服
}

// source_check_up_deviate：逸脱 → 反感
function source_check_up_deviate(ctx) {
  const { src, set_src, abl, tal, add_up } = ctx;
  if (tal(23)) {
    set_src(14, times(src(14), 0.3)); // 好奇心
  }
  if (tal(24)) {
    set_src(14, times(src(14), 3.0)); // 保守的
  }
  let local0 = src(14);
  const level = abl(10);
  if (level === 0) {
    local0 = times(local0, 1.0);
  } else if (level === 1) {
    local0 = times(local0, 0.8);
  } else if (level === 2) {
    local0 = times(local0, 0.7);
  } else if (level === 3) {
    local0 = times(local0, 0.4);
  } else if (level === 4) {
    local0 = times(local0, 0.2);
  } else {
    local0 = times(local0, 0.0);
  }
  const D_LADDER = [0.9, 0.7, 0.5, 0.3, 0.1];
  local0 = abl(11) >= 5 ? times(local0, 0.0) : times(local0, D_LADDER[abl(11)]);
  add_up(11, local0);
}

// —— UP_TALENT 两函数（SUB1:691-1086）：素质对 UP 的乘算 ——

// up_talent_cva_check：快乐系（UP 0/1/2/14）
function up_talent_cva_check(ctx) {
  const { cid, tal, up, set_up, tflag } = ctx;
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    set_up(0, times(up(0), 2.0));
    set_up(1, times(up(1), 2.0));
    set_up(2, times(up(2), 2.0));
    set_up(14, times(up(14), 2.0));
  }
  if (EraChara.get(cid).tequip.get(22)) {
    // 利尿剂
    set_up(0, times(up(0), 0.7));
    set_up(1, times(up(1), 0.7));
    set_up(2, times(up(2), 0.7));
    set_up(14, times(up(14), 0.7));
  }
  if (tflag(899) > 0) {
    // 失神中
    set_up(0, times(up(0), 0.2));
    set_up(1, times(up(1), 0.2));
    set_up(2, times(up(2), 0.2));
    set_up(14, times(up(14), 0.2));
  }
  if (tal(20)) {
    // 克制
    set_up(0, times(up(0), 0.3));
    set_up(1, times(up(1), 0.5));
    set_up(2, times(up(2), 0.7));
    set_up(14, times(up(14), 0.3));
  }
  if (tal(122)) {
    // 男人
    set_up(2, times(up(2), 1.3));
  }
  if (tal(272)) {
    // 性豪
    set_up(0, times(up(0), 1.2));
    set_up(1, times(up(1), 1.2));
    set_up(2, times(up(2), 1.2));
    set_up(14, times(up(14), 1.2));
  }
}

// up_talent_check（尾接妊娠恐怖与反抗刻印段）：全量逐字（TEQUIP/TFLAG/target 读取，
// 未落表的键读 0 自然跳过）
function up_talent_check(ctx) {
  const { cid, tal, ptal, up, set_up, tflag } = ctx;
  if (EraChara.get(cid).tequip.get(21)) {
    set_up(4, times(up(4), 1.2));
    set_up(5, times(up(5), 2.0));
    set_up(6, times(up(6), 1.2));
    set_up(11, times(up(11), 0.75));
    set_up(12, times(up(12), 0.5));
  }
  if (EraChara.get(cid).tequip.get(22)) {
    set_up(4, times(up(4), 0.8));
    set_up(5, times(up(5), 1.5));
    set_up(6, times(up(6), 0.8));
    set_up(11, times(up(11), 0.5));
    set_up(12, times(up(12), 1.2));
    set_up(13, times(up(13), 1.5));
    set_up(15, times(up(15), 1.2));
  }
  if (tflag(899) > 0) {
    set_up(4, times(up(4), 0.5));
    set_up(5, times(up(5), 0.75));
    set_up(6, times(up(6), 0.1));
    set_up(8, times(up(8), 0.1));
    set_up(10, times(up(10), 0.0));
    set_up(11, times(up(11), 0.0));
    set_up(12, times(up(12), 0.1));
    set_up(13, times(up(13), 0.0));
  }
  if (tal(10)) {
    set_up(10, times(up(10), 2.0));
    set_up(11, times(up(11), 0.5));
    set_up(13, times(up(13), 0.25));
  }
  if (tal(11)) {
    set_up(4, times(up(4), 0.25));
    set_up(5, times(up(5), 0.5));
    set_up(11, times(up(11), 1.5));
  }
  if (tal(12)) {
    set_up(4, times(up(4), 0.3));
    set_up(5, times(up(5), 0.75));
    set_up(10, times(up(10), 0.8));
    set_up(11, times(up(11), 2.0));
    set_up(13, times(up(13), 2.0));
  }
  if (tal(13)) {
    set_up(4, times(up(4), 2.0));
    set_up(11, times(up(11), 0.6));
  }
  if (tal(14)) {
    set_up(11, times(up(11), 0.3));
  }
  if (tal(15)) {
    set_up(6, times(up(6), 0.5));
    set_up(10, times(up(10), 0.6));
    set_up(11, times(up(11), 1.2));
  }
  if (tal(17)) {
    set_up(6, times(up(6), 2.0));
    set_up(10, times(up(10), 1.5));
    set_up(11, times(up(11), 0.8));
  }
  if (tal(21)) {
    set_up(4, times(up(4), 0.5));
    set_up(5, times(up(5), 0.5));
    set_up(6, times(up(6), 0.5));
    set_up(10, times(up(10), 0.8));
    set_up(11, times(up(11), 0.8));
  }
  if (tal(22)) {
    for (const k of [4, 5, 6, 8, 10, 11, 12, 13]) {
      set_up(k, times(up(k), 0.6));
    }
  }
  if (tal(23)) {
    set_up(7, times(up(7), 1.2));
  }
  if (tal(24)) {
    set_up(7, times(up(7), 0.8));
  }
  if (tal(25)) {
    set_up(13, times(up(13), 0.3));
  }
  if (tal(26)) {
    set_up(13, times(up(13), 2.5));
  }
  if (tal(32)) {
    set_up(5, times(up(5), 0.5));
    set_up(11, times(up(11), 2.0));
    set_up(13, times(up(13), 1.5));
  }
  if (tal(33)) {
    set_up(5, times(up(5), 2.0));
    set_up(6, times(up(6), 2.0));
  }
  if (tal(34)) {
    set_up(5, times(up(5), 0.5));
    set_up(11, times(up(11), 2.0));
  }
  if (tal(40)) {
    set_up(10, times(up(10), 2.0));
    set_up(11, times(up(11), 1.5));
  }
  if (tal(41)) {
    set_up(10, times(up(10), 0.5));
    set_up(11, times(up(11), 0.75));
  }
  if (tal(50)) {
    set_up(7, times(up(7), 2.0));
  }
  if (tal(51)) {
    set_up(7, times(up(7), 0.5));
  }
  if (tal(63)) {
    set_up(6, times(up(6), 2.0));
  }
  if (tal(70)) {
    set_up(5, times(up(5), 2.0));
  }
  if (tal(71)) {
    set_up(5, times(up(5), 0.5));
  }
  if (tal(85) && era_flag.assiplay === 0) {
    set_up(4, times(up(4), 1.2));
    set_up(6, times(up(6), 2.0));
    set_up(11, times(up(11), 0.5));
    set_up(12, times(up(12), 0.5));
  }
  if (tal(86)) {
    set_up(6, times(up(6), 4.0));
    set_up(11, times(up(11), 0.5));
  }
  if (ptal(93)) {
    set_up(10, times(up(10), 2.0));
    set_up(11, times(up(11), 0.5));
  }
  if (tal(272)) {
    set_up(5, times(up(5), 1.2));
  }
  if (tal(271)) {
    set_up(5, times(up(5), 1.2));
    set_up(3, times(up(3), 1.2));
  }
  // 膣内射精による妊娠への恐怖：TFLAG:2 && SELECTCOM ∈ 体位组——爱抚
  //（SELECTCOM 0）不达，体位票实现时随指令实现（此处照写条件）
  if (tflag(2) && [20, 21, 22, 23, 34].includes(era_flag.selectcom || 0)) {
    if (
      era_flag.assiplay === 0 &&
      !EraChara.get(cid).tequip.get(35) &&
      tflag(2) &&
      !tal(85)
    ) {
      set_up(10, times(up(10), 2.0));
    } else if (
      era_flag.assi > 0 &&
      era_flag.assiplay &&
      !EraChara.get(era_flag.assi).tequip.get(36)
    ) {
      const relation = EraChara.get(cid).relation_to(era_flag.assi) || 0;
      if (relation < 200) {
        set_up(10, times(up(10), 2.0));
      }
    }
  }
  // 反抗刻印（MARK:3）
  const mark3 = EraChara.get(cid).mark.get(3);
  if (mark3 === 3) {
    set_up(4, times(up(4), 0.1));
  } else if (mark3 === 2) {
    set_up(4, times(up(4), 0.4));
  } else if (mark3 === 1) {
    set_up(4, times(up(4), 0.7));
  }
}

// —— 绝顶（ex_check_up） ——

/**
 * 把 DOWN 折进 delta 的有符号减法（`delta = UP - DOWN`）：引擎
 * nextTurnInTrain 的 `palam += delta` 是唯一一次结算，减法只能在这里带上。
 * 不写 palam、不清 delta——两者都归引擎（见文件头的职责划分）。
 * @param {number} upid PALAM 序号
 */
function fold_down(ctx, upid) {
  const { up, set_up, down } = ctx;
  const d = down(upid);
  if (d > 0) {
    set_up(upid, up(upid) - d);
  }
}

// ecst_check：绝顶强度的快照
function ecst_check(arg) {
  era_tflag.set(29, arg);
}

async function ex_check_up(ctx) {
  const {
    cid,
    src,
    set_src,
    abl,
    tal,
    palam,
    up,
    tflag,
    add_lose,
    clitoris_name,
    down,
    set_down,
  } = ctx;
  let ex_c = 0;
  let ex_v = 0;
  let ex_a = 0;
  let ex_b = 0;
  let ex_f = 0;
  const LV4 = PALAMLV[4]; // 10000

  // 四档阈值：[倍率, 阈值倍数]，名称按部位
  const check_part = (up_id, palam_id, names) => {
    const total = up(up_id) + palam(palam_id);
    let grade = 0;
    if (total >= LV4 * 32) {
      grade = 9;
      set_down(up_id, LV4 * 32 - 1000);
    } else if (total >= LV4 * 8) {
      grade = 4;
      set_down(up_id, LV4 * 8 - 1000);
    } else if (total >= LV4 * 2) {
      grade = 2;
      set_down(up_id, LV4 * 2 - 1000);
    } else if (total >= LV4) {
      grade = 1;
      set_down(up_id, LV4 - 1000);
    }
    if (grade > 0) {
      era.print(names[grade]);
    }
    // DOWN 下调后仍 ≥ 阈值 → 收到阈值 -1（10000 → 9999）
    if (up(up_id) + palam(palam_id) - down(up_id) >= LV4) {
      set_down(up_id, up(up_id) + palam(palam_id) - LV4 + 1);
    }
    return grade;
  };

  ex_c = check_part(0, 0, {
    1: tal(122) ? '阴茎绝顶' : '阴蒂绝顶',
    2: tal(122) ? '强阴茎绝顶' : '强阴蒂绝顶',
    4: tal(122) ? '超阴茎绝顶' : '超阴蒂绝顶',
    9: tal(122) ? '最强阴茎绝顶' : '最强阴蒂绝顶',
  });
  ex_v = check_part(1, 1, {
    1: '私处绝顶',
    2: '强私处绝顶',
    4: '超私处绝顶',
    9: '最强私处绝顶',
  });
  ex_a = check_part(2, 2, {
    1: '肛门绝顶',
    2: '强肛门绝顶',
    4: '超肛门绝顶',
    9: '最强肛门绝顶',
  });
  ex_b = check_part(14, 14, {
    1: '乳房绝顶',
    2: '强乳房绝顶',
    4: '超乳房绝顶',
    9: '最强乳房绝顶',
  });
  // 绝顶Ｆ（局部）：名称是 CSTR:7 的癖好名
  const fetish = EraChara.get(cid).cstr.get(7) ?? '';
  ex_f = check_part(15, 15, {
    1: `${fetish}绝顶`,
    2: `强${fetish}绝顶`,
    4: `超${fetish}绝顶`,
    9: `最强${fetish}绝顶`,
  });

  ecst_check(ex_c + ex_v + ex_a + ex_b + ex_f);
  // 精饮绝顶（J6 真身，system/train/seiin.js；TFLAG:0 口内射精由
  // 奉仕系指令置位——J12 前游玩不可达，检查自守）
  await seiin_start();

  // 多重绝顶的倍率与宣告（组数分档：五重 12 倍 / 四重 8 倍 / 三重 4 倍 / 双 2 倍）
  const parts = [
    ['C', ex_c],
    ['V', ex_v],
    ['A', ex_a],
    ['B', ex_b],
    ['F', ex_f],
  ];
  const active = parts.filter(([, v]) => v > 0);
  if (active.length === 5) {
    era.print('五 重 绝 顶');
    era.print('(各自获得12倍点数)');
    [ex_c, ex_v, ex_a, ex_b, ex_f] = [ex_c, ex_v, ex_a, ex_b, ex_f].map(
      (v) => v * 12,
    );
  } else if (active.length === 4) {
    era.print('四 重 绝 顶');
    era.print('(各自获得8倍点数)');
    [ex_c, ex_v, ex_a, ex_b, ex_f] = [ex_c, ex_v, ex_a, ex_b, ex_f].map(
      (v) => v * 8,
    );
  } else if (active.length === 3) {
    const names = {
      C: clitoris_name(),
      V: '私处',
      A: '肛门',
      B: '乳房',
      F: fetish,
    };
    const label = active.map(([k]) => names[k]).join('、');
    era.print(`${label}绝顶`);
    era.print('(各自获得4倍点数)');
    [ex_c, ex_v, ex_a, ex_b, ex_f] = [ex_c, ex_v, ex_a, ex_b, ex_f].map(
      (v) => v * 4,
    );
  } else if (active.length === 2) {
    const names = {
      C: clitoris_name(),
      V: '私处',
      A: '肛门',
      B: '乳房',
      F: fetish,
    };
    const label = active.map(([k]) => names[k]).join('、');
    era.print(`${label}绝顶`);
    era.print('(各自获得2倍点数)');
    [ex_c, ex_v, ex_a, ex_b, ex_f] = [ex_c, ex_v, ex_a, ex_b, ex_f].map(
      (v) => v * 2,
    );
  }

  // 绝顶的源与体力追加
  if (ex_c) {
    set_src(12, src(12) + 500 * ex_c);
    set_src(13, src(13) + 200 * ex_c);
    if (tal(230)) {
      add_lose(0, 10);
      add_lose(1, 5);
    } else {
      add_lose(0, 20);
      add_lose(1, 10);
    }
    if (ex_c === 2 && tflag(200) < 1) {
      era_tflag.set(200, 1); // 屈服刻印１相当
    }
  }
  if (ex_v) {
    set_src(12, src(12) + 700 * ex_v);
    set_src(13, src(13) + 400 * ex_v);
    set_src(11, src(11) + 800 * ex_v);
    set_src(16, src(16) + 500 * ex_v);
    if (tal(232)) {
      add_lose(0, 20);
      add_lose(1, 10);
    } else {
      add_lose(0, 40);
      add_lose(1, 20);
    }
    if (ex_v === 1 && tflag(200) < 1) {
      era_tflag.set(200, 1);
    } else if (ex_v === 2 && tflag(200) < 2) {
      era_tflag.set(200, 2);
    }
  }
  if (ex_a) {
    set_src(12, src(12) + 1200 * ex_a);
    set_src(13, src(13) + 4500 * ex_a);
    set_src(11, src(11) + 3500 * ex_a);
    set_src(16, src(16) + 1500 * ex_a);
    if (tal(233)) {
      add_lose(0, 30);
      add_lose(1, 15);
    } else {
      add_lose(0, 60);
      add_lose(1, 30);
    }
    if (tflag(200) < 3) {
      era_tflag.set(200, 3);
    }
  }
  if (ex_b) {
    set_src(12, src(12) + 500 * ex_b);
    set_src(13, src(13) + 200 * ex_b);
    if (tal(231)) {
      add_lose(0, 10);
      add_lose(1, 5);
    } else {
      add_lose(0, 20);
      add_lose(1, 10);
    }
    if (ex_b === 2 && tflag(200) < 1) {
      era_tflag.set(200, 1);
    }
  }
  if (ex_f) {
    set_src(12, src(12) + 1200 * ex_f);
    set_src(13, src(13) + 4500 * ex_f);
    set_src(11, src(11) + 3500 * ex_f);
    set_src(16, src(16) + 1500 * ex_f);
    add_lose(0, 60);
    add_lose(1, 30);
    if (tflag(200) < 3) {
      era_tflag.set(200, 3);
    }
  }

  // 绝顶による欲望ＬＶアップ（EX_L 阶梯）
  let ex_l = 0;
  if (ex_c || ex_b) {
    ex_l = 1;
  }
  if (ex_v) {
    ex_l = 2;
  }
  if (ex_a || (ex_c && ex_b && ex_v) || ex_c + ex_b + ex_v + ex_a >= 20) {
    ex_l = 3;
  }
  if ((ex_c && ex_b && ex_v && ex_a) || ex_c + ex_b + ex_v + ex_a >= 36) {
    ex_l = 4;
  }
  if (ex_c + ex_b + ex_v + ex_a >= 72) {
    ex_l = 5;
  }
  if (ex_c + ex_b + ex_v + ex_a >= 288) {
    ex_l = 10;
  }
  if (tal(20) || tal(27)) {
    ex_l -= 1; // 自制心 / 一線越えない
  }
  if (abl(11) < ex_l) {
    EraChara.get(cid).abl.set(11, ex_l);
    era.print(`获得${era.get(`ablname:11`) ?? ''}LV${ex_l}`);
    if (ex_l >= 3) {
      yokubo_up_check(cid);
    }
  }

  // NOWEX 只写不并（ex 合并留给引擎的 nextTurnInTrain，见文件头）
  EraChara.get(cid).nowex.set(0, ex_c);
  EraChara.get(cid).nowex.set(1, ex_v);
  EraChara.get(cid).nowex.set(2, ex_a);
  EraChara.get(cid).nowex.set(3, ex_b);
  EraChara.get(cid).nowex.set(4, ex_f);
  // 绝顶经验（EXP:2）
  EraChara.get(cid).exp.set(
    2,
    EraChara.get(cid).exp.get(2) + (ex_c + ex_v + ex_a + ex_b + ex_f),
  );
}

// target_ejac_check：调教对象射精检查。检查 TALENT:121/122
// （扶她/男人）均为 0 时早退；未熟（TALENT:135）按随机波动修正、事后钳制在
// 2000 以内（`;RETURN 0` 已注释停用，未熟不早退，只改走随机修正）；
// 乘算级联（克制/接受快感/淫乱化/否定快感/媚药/利尿剂/安全套）后按
// BASE:2/MAXBASE:2 比值分大量射精/普通射精两档，各自结算 SOURCE:12/13
// （EXPLV 分档）、EXP、STAIN、TFLAG、NOWEX/EX。
function target_ejac_check(ctx) {
  const { cid, src, set_src, tal, up, add_lose, clitoris_name } = ctx;
  if (!tal(121) && !tal(122)) {
    return;
  }
  const is_mijyuku = !!tal(135);
  const mijyuku = is_mijyuku ? default_rand(700) - default_rand(800) + 400 : 0;
  const mijyuku_kenkai = EraChara.get(cid).base.get(2); // BASE:2 早期快照，用于未熟钳制判定

  let local = up(0) + up(1) + up(2) + up(14);
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }
  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }
  if (EraChara.get(cid).tequip.get(22)) {
    // 利尿剂
    local = idiv(local, 2);
  }
  if (EraChara.get(cid).tequip.get(37)) {
    // 调教对象安全套装着
    local = idiv(local, 2);
  }
  if (is_mijyuku) {
    local -= mijyuku;
  }

  local = 1000 + idiv(local - 1000, 2);
  let total = mijyuku_kenkai + local;
  if (is_mijyuku && mijyuku_kenkai < 2000 && total >= 2000) {
    era.print(
      `${EraChara.get(cid).name ?? ''}尚未成熟的${clitoris_name()}似乎渐渐有了感觉。`,
    );
  }
  if (is_mijyuku && mijyuku_kenkai >= 2000 && total <= 2000) {
    total = 2000;
  }

  const grade = settle_ejaculation_gauge(cid, total - mijyuku_kenkai);
  if (grade === 0) {
    return;
  }

  const callname = EraChara.get(cid).name ?? '';
  const exp3 = EraChara.get(cid).exp.get(3);
  if (grade === 2) {
    add_lose(0, 20);
    add_lose(1, 100);
    if (exp3 < EXPLV[1]) {
      set_src(12, src(12) + 20000);
      set_src(13, src(13) + 10000);
    } else if (exp3 < EXPLV[2]) {
      set_src(12, src(12) + 10000);
      set_src(13, src(13) + 8000);
    } else if (exp3 < EXPLV[3]) {
      set_src(12, src(12) + 7000);
      set_src(13, src(13) + 6000);
    } else if (exp3 < EXPLV[4]) {
      set_src(12, src(12) + 5000);
      set_src(13, src(13) + 4000);
    } else if (exp3 < EXPLV[5]) {
      set_src(12, src(12) + 3000);
      set_src(13, src(13) + 2000);
    } else {
      set_src(12, src(12) + 1800);
      set_src(13, src(13) + 1200);
    }

    era.print(`${callname}大量射精`);
    era.print('精液经验+1');
    era.print('射精经验+2');
    if (exp3 === 0 && !tal(122)) {
      EraChara.get(cid).exp.set(50, EraChara.get(cid).exp.get(50) + 1);
      era.print('异常经验+1');
    }
    EraChara.get(cid).exp.set(20, EraChara.get(cid).exp.get(20) + 1);
    EraChara.get(cid).exp.set(3, EraChara.get(cid).exp.get(3) + 2);

    if (is_mijyuku) {
      EraChara.get(cid).maxbase.set(0, EraChara.get(cid).maxbase.get(0) - 10);
      EraChara.get(cid).maxbase.set(1, EraChara.get(cid).maxbase.get(1) - 30);
      add_lose(0, 50);
      add_lose(1, 100);
      era.print(`${callname}感到身体被掏空。`);
      era.print('体力上限下降了10。');
      era.print('气力上限下降了30。');
      if (EraChara.get(cid).maxbase.get(0) < 600) {
        EraChara.get(cid).maxbase.set(0, 600);
      }
      if (EraChara.get(cid).maxbase.get(1) < 100) {
        EraChara.get(cid).maxbase.set(1, 100);
      }
    }

    EraChara.get(cid).stain.set(2, EraChara.get(cid).stain.get(2) | 4);

    era_tflag.set(10, 2);
    // 5 号与 0-4 号走同一条路：只写 NOWEX，EX:5 由回合结算折入一次。回合内
    // 同时直写 EX 会让结算再加一遍，「射精·喷乳绝顶」的次数就成了事件数的两倍
    EraChara.get(cid).nowex.set(5, EraChara.get(cid).nowex.get(5) + 1);
  } else {
    add_lose(1, 40);
    if (exp3 < EXPLV[1]) {
      set_src(12, src(12) + 10000);
      set_src(13, src(13) + 5000);
    } else if (exp3 < EXPLV[2]) {
      set_src(12, src(12) + 5000);
      set_src(13, src(13) + 4000);
    } else if (exp3 < EXPLV[3]) {
      set_src(12, src(12) + 2500);
      set_src(13, src(13) + 2000);
    } else if (exp3 < EXPLV[4]) {
      set_src(12, src(12) + 1600);
      set_src(13, src(13) + 1400);
    } else if (exp3 < EXPLV[5]) {
      set_src(12, src(12) + 800);
      set_src(13, src(13) + 500);
    } else {
      set_src(12, src(12) + 200);
      set_src(13, src(13) + 250);
    }

    era.print(`${callname}射精`);
    era.print('射精经验+1');
    if (exp3 === 0 && !tal(122)) {
      EraChara.get(cid).exp.set(50, EraChara.get(cid).exp.get(50) + 1);
      era.print('异常经验+1');
    }
    EraChara.get(cid).exp.set(3, EraChara.get(cid).exp.get(3) + 1);

    if (is_mijyuku) {
      EraChara.get(cid).maxbase.set(0, EraChara.get(cid).maxbase.get(0) - 10);
      EraChara.get(cid).maxbase.set(1, EraChara.get(cid).maxbase.get(1) - 10);
      add_lose(0, 10);
      add_lose(1, 40);
      era.print(`${callname}感到身体一阵空虚。`);
      era.print('体力和气力上限下降了10。');
    }

    EraChara.get(cid).stain.set(2, EraChara.get(cid).stain.get(2) | 4);

    era_tflag.set(10, 1);
    // 通常の射精不另记绝顶计数：调教状态画面的绝顶行只到 EX:5，6 号既没有
    // 登记也没有读取方，写下去只会在结算时多算一次
  }
}

// target_milk_check：调教对象喷乳检查。
// 检查 TALENT:130（母乳体质）为 0 时早退——原登记「无预设不可达」不准确：
// event_junyu（ere/system/train/com-caress.js，#219 J9 授乳指令）
// 与 marriage-day.js（婚姻日程批量赋质）均是真实写入
// 点。乘算级联（克制/接受快感/淫乱化/否定快感/乳房敏感/媚药/利尿剂/调教者
// 幼儿退行/调教者幼稚/贫乳/绝壁）后按 BASE:3/MAXBASE:3 比值分大量/普通两
// 档，SOURCE:12/13 分档表与 target_ejac_check 完全相同（两函数同一张表）；
// EXP:54、STAIN:5、TFLAG:11/35、NOWEX:5（两档共用同一计数器，与
// target_ejac_check 大量射精档同一格；EX:5 由回合结算折入一次）。
function target_milk_check(ctx) {
  const { cid, src, set_src, tal, up, add_lose } = ctx;
  if (!EraChara.get(cid).talent.get(130)) {
    return;
  }

  let local = idiv(up(0), 5) + idiv(up(1), 5) + idiv(up(2), 5) + up(14) * 3;
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }
  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }
  if (tal(108)) {
    // 乳房敏感
    local = times(local, 1.5);
  }
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }
  if (EraChara.get(cid).tequip.get(22)) {
    // 利尿剂
    local = idiv(local, 2);
  }
  if (EraChara.get(era_flag.player).talent.get(131)) {
    // 调教者幼儿退行
    local *= 2;
  }
  if (EraChara.get(era_flag.player).talent.get(132)) {
    // 调教者幼稚
    local *= 2;
  }
  if (tal(109)) {
    // 贫乳
    local = times(local, 0.5);
  }
  if (tal(116)) {
    // 绝壁
    local = times(local, 0.2);
  }

  local = 1000 + idiv(local - 1000, 2);
  // BASE 写入会立即封顶，先用写入前的总量分档并扣除喷乳量。
  const total = EraChara.get(cid).base.get(3) + local;

  const ejac = EraChara.get(cid).maxbase.get(3);
  let grade;
  if (total > ejac * 2) {
    grade = 2;
  } else if (total > ejac) {
    grade = 1;
  } else {
    grade = 0;
  }
  if (grade === 0) {
    EraChara.get(cid).base.set(3, total);
    return;
  }
  EraChara.get(cid).base.set(3, Math.min(total - ejac * grade, ejac - 1));

  const callname = EraChara.get(cid).name ?? '';
  const exp54 = EraChara.get(cid).exp.get(54);
  if (grade === 2) {
    add_lose(0, 20);
    add_lose(1, 100);
    if (exp54 < EXPLV[1]) {
      set_src(12, src(12) + 20000);
      set_src(13, src(13) + 10000);
    } else if (exp54 < EXPLV[2]) {
      set_src(12, src(12) + 10000);
      set_src(13, src(13) + 8000);
    } else if (exp54 < EXPLV[3]) {
      set_src(12, src(12) + 7000);
      set_src(13, src(13) + 6000);
    } else if (exp54 < EXPLV[4]) {
      set_src(12, src(12) + 5000);
      set_src(13, src(13) + 4000);
    } else if (exp54 < EXPLV[5]) {
      set_src(12, src(12) + 3000);
      set_src(13, src(13) + 2000);
    } else {
      set_src(12, src(12) + 1800);
      set_src(13, src(13) + 1200);
    }

    era.print(`${callname}的乳头喷出了大量的母乳。`);
    era.print('喷奶经验+2');
    if (exp54 === 0) {
      EraChara.get(cid).exp.set(50, EraChara.get(cid).exp.get(50) + 1);
      era.print('异常经验+1');
    }
    EraChara.get(cid).exp.set(54, EraChara.get(cid).exp.get(54) + 2);
    EraChara.get(cid).stain.set(5, EraChara.get(cid).stain.get(5) | 16);

    era_tflag.set(11, era_tflag.get(11) + 2);
    if (EraChara.get(cid).tequip.get(16) && !EraChara.get(cid).tequip.get(90)) {
      era_tflag.set(35, era_tflag.get(35) + 2);
    }

    EraChara.get(cid).nowex.set(5, EraChara.get(cid).nowex.get(5) + 1);
  } else {
    add_lose(1, 40);
    if (exp54 < EXPLV[1]) {
      set_src(12, src(12) + 10000);
      set_src(13, src(13) + 5000);
    } else if (exp54 < EXPLV[2]) {
      set_src(12, src(12) + 5000);
      set_src(13, src(13) + 4000);
    } else if (exp54 < EXPLV[3]) {
      set_src(12, src(12) + 2500);
      set_src(13, src(13) + 2000);
    } else if (exp54 < EXPLV[4]) {
      set_src(12, src(12) + 1600);
      set_src(13, src(13) + 1400);
    } else if (exp54 < EXPLV[5]) {
      set_src(12, src(12) + 800);
      set_src(13, src(13) + 500);
    } else {
      set_src(12, src(12) + 200);
      set_src(13, src(13) + 250);
    }

    era.print(`${callname}的乳头流出了母乳。`);
    era.print('喷奶经验+1');
    if (exp54 === 0) {
      EraChara.get(cid).exp.set(50, EraChara.get(cid).exp.get(50) + 1);
      era.print('异常经验+1');
    }
    EraChara.get(cid).exp.set(54, EraChara.get(cid).exp.get(54) + 1);
    EraChara.get(cid).stain.set(5, EraChara.get(cid).stain.get(5) | 16);

    era_tflag.set(11, era_tflag.get(11) + 1);
    if (EraChara.get(cid).tequip.get(16) && !EraChara.get(cid).tequip.get(90)) {
      era_tflag.set(35, era_tflag.get(35) + 1);
    }

    EraChara.get(cid).nowex.set(5, EraChara.get(cid).nowex.get(5) + 1);
  }
}

// target_wormbaby_check：调教对象蠕虫出产检查。检查
// TALENT:190/191（私处/直肠产卵）均为 0 时早退；乘算级联（克制/接受快感/
// 淫乱化/否定快感/媚药，比 TARGET_EJAC_CHECK 少利尿剂/安全套两项）后按
// LOCAL 固定阈值分大量/普通出产两档，SOURCE:12/13 分档表与
// TARGET_EJAC_CHECK 完全相同（两函数同一张表）；EXP:60、TFLAG:120/121。
async function target_wormbaby_check(ctx) {
  const { cid, src, set_src, tal, up, add_lose } = ctx;
  if (!tal(190) && !tal(191)) {
    return;
  }

  let local = up(0) + up(1) + up(2) + up(14);
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }
  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }

  let grade;
  if (local > 25000) {
    grade = 2;
  } else if (local > 10000) {
    grade = 1;
  } else {
    grade = 0;
  }
  if (grade === 0) {
    return;
  }

  const site = tal(190) && tal(191) ? '膣内和直肠' : tal(190) ? '膣内' : '直肠';
  const callname = EraChara.get(cid).name ?? '';
  const exp3 = EraChara.get(cid).exp.get(3);
  if (grade === 2) {
    add_lose(0, 20);
    add_lose(1, 100);
    if (exp3 < EXPLV[1]) {
      set_src(12, src(12) + 20000);
      set_src(13, src(13) + 10000);
    } else if (exp3 < EXPLV[2]) {
      set_src(12, src(12) + 10000);
      set_src(13, src(13) + 8000);
    } else if (exp3 < EXPLV[3]) {
      set_src(12, src(12) + 7000);
      set_src(13, src(13) + 6000);
    } else if (exp3 < EXPLV[4]) {
      set_src(12, src(12) + 5000);
      set_src(13, src(13) + 4000);
    } else if (exp3 < EXPLV[5]) {
      set_src(12, src(12) + 3000);
      set_src(13, src(13) + 2000);
    } else {
      set_src(12, src(12) + 1800);
      set_src(13, src(13) + 1200);
    }

    era.print(`${callname}的`);
    await era.printAndWait(`${site}排出了大量的蠕虫幼虫`);
    era.print('生育经验+2');
    EraChara.get(cid).exp.set(60, EraChara.get(cid).exp.get(60) + 2);
  } else {
    add_lose(1, 40);
    if (exp3 < EXPLV[1]) {
      set_src(12, src(12) + 10000);
      set_src(13, src(13) + 5000);
    } else if (exp3 < EXPLV[2]) {
      set_src(12, src(12) + 5000);
      set_src(13, src(13) + 4000);
    } else if (exp3 < EXPLV[3]) {
      set_src(12, src(12) + 2500);
      set_src(13, src(13) + 2000);
    } else if (exp3 < EXPLV[4]) {
      set_src(12, src(12) + 1600);
      set_src(13, src(13) + 1400);
    } else if (exp3 < EXPLV[5]) {
      set_src(12, src(12) + 800);
      set_src(13, src(13) + 500);
    } else {
      set_src(12, src(12) + 200);
      set_src(13, src(13) + 250);
    }

    era.print(`${callname}的`);
    await era.printAndWait(`${site}排出了的蠕虫幼虫`);
    era.print('生育经验+1');
    EraChara.get(cid).exp.set(60, EraChara.get(cid).exp.get(60) + 1);
  }

  if (tal(190) && tal(191)) {
    era_tflag.set(120, grade);
    era_tflag.set(121, grade);
  } else if (tal(190)) {
    era_tflag.set(120, grade);
  } else {
    era_tflag.set(121, grade);
  }
}

// pissing_ecst_check：绝顶漏尿检查。TFLAG:29（绝顶强度
// 累计）× TEQUIP:22（利尿剂）/ TALENT:57（漏尿癖）五档 if/else-if 级联，
// 档位越高越倾向清空 TEQUIP:22；≥失禁档（2 档起）弄脏 STAIN:2/3 并调用
// SOILING_CLOTH_NO1，微量失禁档（1 档）只弄脏不调用。
async function pissing_ecst_check(ctx) {
  const { cid, tal, tflag } = ctx;
  const t29 = tflag(29);
  const tequip22 = !!EraChara.get(cid).tequip.get(22);
  const tal57 = !!tal(57);

  let grade = 0;
  if (t29 >= 7 && tequip22 && tal57) {
    grade = 5;
  } else if ((t29 >= 7 && tequip22) || (t29 >= 5 && tequip22 && tal57)) {
    grade = 4;
  } else if (
    (t29 >= 7 && tal57) ||
    (t29 >= 5 && tequip22) ||
    (t29 >= 3 && tequip22 && tal57)
  ) {
    grade = 3;
  } else if (
    (t29 >= 5 && tal57) ||
    (t29 >= 3 && tequip22) ||
    (t29 >= 1 && tequip22 && tal57)
  ) {
    grade = 2;
  } else if ((t29 >= 3 && tal57) || (t29 >= 1 && tequip22)) {
    grade = 1;
  }
  if (grade === 0) {
    return;
  }

  era.print(`放尿经验+${grade}`);
  EraChara.get(cid).exp.set(31, EraChara.get(cid).exp.get(31) + grade);
  if (grade >= 3 || (grade === 2 && !tal57)) {
    EraChara.get(cid).tequip.set(22, 0);
  }
  EraChara.get(cid).stain.set(2, EraChara.get(cid).stain.get(2) | 32);
  EraChara.get(cid).stain.set(3, EraChara.get(cid).stain.get(3) | 32);
  if (grade >= 2) {
    await soiling_cloth_no1(cid);
  }
}

// exp_got_check：三段独立分档经验检查（各自的
// UP:11/UP:12/UP:6 折减互不干扰，用块级作用域各自隔离 grade/local）。
// 段 1 侍奉快乐经验：UP:7 档位先放大快乐 UP 总和，仅 TFLAG:100 为真时
// 才进 6 档阈值判定；段 2 A（肛门）快乐经验：只看 UP:2，无 TFLAG:100
// 检查；段 3 被虐/施虐快乐经验：快乐 UP 总和为 0 时回退 UP:5，LOCAL 与
// UP:9 双阈值 6 档，命中后再按助手 ABL:20+TEQUIP:47 六档二次折算，写
// 助手侧 EXP:ASSI:33/JUEL:ASSI:5。
function exp_got_check(ctx) {
  const { cid, up, set_up, tflag } = ctx;
  // 段 1：侍奉快乐经验
  {
    let local = up(0) + up(1) + up(2) + up(14);
    const up7 = up(7);
    if (up7 < 100) {
      local = 0;
    } else if (up7 < 300) {
      local *= 1;
    } else if (up7 < 700) {
      local *= 2;
    } else if (up7 < 1500) {
      local *= 3;
    } else {
      local *= 4;
    }

    if (tflag(100)) {
      let grade = 0;
      if (local >= 12000) {
        grade = 16;
        set_up(11, times(up(11), 0.65));
        set_up(12, times(up(12), 0.3));
      } else if (local >= 8000) {
        grade = 12;
        set_up(11, times(up(11), 0.7));
        set_up(12, times(up(12), 0.4));
      } else if (local >= 5000) {
        grade = 8;
        set_up(11, times(up(11), 0.75));
        set_up(12, times(up(12), 0.5));
      } else if (local >= 3000) {
        grade = 4;
        set_up(11, times(up(11), 0.8));
        set_up(12, times(up(12), 0.6));
      } else if (local >= 2000) {
        grade = 2;
        set_up(11, times(up(11), 0.85));
        set_up(12, times(up(12), 0.7));
      } else if (local >= 1000) {
        grade = 1;
        set_up(11, times(up(11), 0.9));
        set_up(12, times(up(12), 0.8));
      }
      if (EraChara.get(cid).tequip.get(88) && grade) {
        era.print(`主从爱情经验+${grade}`);
        EraChara.get(cid).exp.set(64, EraChara.get(cid).exp.get(64) + grade);
      }
      if (grade) {
        era.print(`侍奉快乐经验+${grade}`);
        EraChara.get(cid).exp.set(21, EraChara.get(cid).exp.get(21) + grade);
        era_tflag.set(26, grade);
      }
    }
  }

  // 段 2：A（肛门）快乐经验（无 TFLAG:100 检查）
  {
    let local = up(2);
    if (up(2) < 300) {
      local = 0;
    } else if (up(2) < 1000) {
      local *= 1;
    } else if (up(2) < 5000) {
      local *= 2;
    } else if (up(2) < 10000) {
      local *= 3;
    } else {
      local *= 4;
    }

    let grade = 0;
    if (local >= 12000) {
      grade = 16;
      set_up(11, times(up(11), 0.8));
      set_up(12, times(up(12), 0.9));
      set_up(6, times(up(6), 1.2));
    } else if (local >= 8000) {
      grade = 12;
      set_up(11, times(up(11), 0.85));
      set_up(12, times(up(12), 0.9));
      set_up(6, times(up(6), 1.15));
    } else if (local >= 5000) {
      grade = 8;
      set_up(11, times(up(11), 0.85));
      set_up(12, times(up(12), 0.95));
      set_up(6, times(up(6), 1.1));
    } else if (local >= 3000) {
      grade = 4;
      set_up(11, times(up(11), 0.9));
      set_up(12, times(up(12), 0.95));
      set_up(6, times(up(6), 1.05));
    } else if (local >= 2000) {
      grade = 2;
      set_up(11, times(up(11), 0.9));
      set_up(12, times(up(12), 1.0));
      set_up(6, times(up(6), 1.0));
    } else if (local >= 1000) {
      grade = 1;
      set_up(11, times(up(11), 0.95));
      set_up(12, times(up(12), 1.0));
      set_up(6, times(up(6), 1.0));
    }
    if (grade) {
      era.print(`肛门快乐经验+${grade}`);
      EraChara.get(cid).exp.set(32, EraChara.get(cid).exp.get(32) + grade);
      era_tflag.set(28, grade);
    }
  }

  // 段 3：被虐/施虐快乐经验
  {
    let local = up(0) + up(1) + up(2) + up(14);
    if (local === 0) {
      local = up(5);
    }
    const up9 = up(9);

    let grade = 0;
    if (local >= 3000 && up9 >= 2000) {
      grade = 16;
      set_up(11, times(up(11), 0.65));
    } else if (local >= 2500 && up9 >= 1500) {
      grade = 12;
      set_up(11, times(up(11), 0.7));
    } else if (local >= 1500 && up9 >= 1000) {
      grade = 8;
      set_up(11, times(up(11), 0.75));
    } else if (local >= 1000 && up9 >= 500) {
      grade = 4;
      set_up(11, times(up(11), 0.8));
    } else if (local >= 600 && up9 >= 300) {
      grade = 2;
      set_up(11, times(up(11), 0.85));
    } else if (local >= 300 && up9 >= 100) {
      grade = 1;
      set_up(11, times(up(11), 0.9));
    }

    if (grade) {
      if (EraChara.get(cid).tequip.get(88)) {
        era.print(`从属快乐经验+${grade}`);
        EraChara.get(cid).exp.set(63, EraChara.get(cid).exp.get(63) + grade);
      }
      era.print(`被虐快乐经验+${grade}`);
      EraChara.get(cid).exp.set(30, EraChara.get(cid).exp.get(30) + grade);
      era_tflag.set(27, grade);

      if (era_flag.assiplay && era_flag.assi > 0) {
        const assi_grade =
          EraChara.get(era_flag.assi).abl.get(20) +
          EraChara.get(era_flag.assi).tequip.get(47);
        let local1 = grade;
        let local2 = 0;
        if (assi_grade === 0) {
          local1 = times(local1, 0);
        } else if (assi_grade === 1) {
          local1 = times(local1, 0.5);
        } else if (assi_grade === 2) {
          local1 = times(local1, 1.0);
          local2 = idiv(local1, 2);
        } else if (assi_grade === 3) {
          local2 = local1 * 2;
        } else if (assi_grade === 4) {
          local2 = local1 * 10;
        } else if (assi_grade >= 5) {
          local2 = local1 * 50;
        }
        const assi_name = EraChara.get(era_flag.assi).name ?? '';
        if (local1) {
          era.print(`施虐快乐经验+${local1}(${assi_name})`);
          EraChara.get(era_flag.assi).exp.set(
            33,
            EraChara.get(era_flag.assi).exp.get(33) + local1,
          );
        }
        if (local2) {
          era.print(
            `${era.get('palamname:5') ?? ''}点数+${local2}(${assi_name})`,
          );
          EraChara.get(era_flag.assi).jewel.set(
            5,
            EraChara.get(era_flag.assi).jewel.get(5) + local2,
          );
        }
      }
    }
  }
}

// sokuochi_check：容易陷落（TALENT:73）角色的 ABL 自动
// 升级。12 组同构的「ELSEIF 5 档阈值链」，仅条件来源（UP/EXP 下标）、
// 目标 ABL、可选的钝感封印（TALENT:101/103/105/107 的 &2 位）、可选的前置
// ABL 门槛不同，本函数用同一个 bump() 承载条件比较、赋值、返回命中档位，
// 12 组各自的调用点保持逐段一致的顺序。ELSEIF 链语义：从 LV1 起
// 依次检查，命中第一个满足门槛的档位就赋值并停止，不会一次跳多档（当前
// ABL 已达到的档位其 `abl < lv` 恒假，被自然跳过，不需要额外处理）。
function sokuochi_check(ctx) {
  const { cid, tal, up } = ctx;
  if (!tal(73)) {
    return;
  }
  const TIERS = [1, 30, 60, 200, 1000];
  const EXP_TIERS = [1, 5, 20, 40, 100];

  // 12 档台阶同构，用「访问器 + 序号」驱动只是省掉 12 组几乎相同的
  // get/set 闭包（序号见各调用点注释）。
  const bump = (view, id, value, tiers, gate) => {
    for (let lv = 1; lv <= tiers.length; lv += 1) {
      if (
        value > tiers[lv - 1] &&
        view.get(id) < lv &&
        (!gate || gate() >= lv)
      ) {
        view.set(id, lv);
        return lv;
      }
    }
    return 0;
  };
  const ablname = (id) => era.get(`ablname:${id}`) ?? '';

  // ABL:0（阴蒂/阴茎感觉，检查 TALENT:101&2 阴蒂钝感，性别专属文案）
  if (!((tal(101) || 0) & 2)) {
    const lv = bump(EraChara.get(cid).abl, 0, up(0), TIERS);
    if (lv) {
      const label = tal(122) || tal(121) ? '阴茎感觉' : ablname(0);
      era.print(`${label}LV${lv}了`);
    }
  }
  // ABL:2（检查 TALENT:103&2 私处钝感）
  if (!((tal(103) || 0) & 2)) {
    const lv = bump(EraChara.get(cid).abl, 2, up(1), TIERS);
    if (lv) {
      era.print(`${ablname(2)}LV${lv}了`);
    }
  }
  // ABL:3（检查 TALENT:105&2 肛门钝感）
  if (!((tal(105) || 0) & 2)) {
    const lv = bump(EraChara.get(cid).abl, 3, up(2), TIERS);
    if (lv) {
      era.print(`${ablname(3)}LV${lv}了`);
    }
  }
  // ABL:1（检查 TALENT:107&2 乳房钝感）
  if (!((tal(107) || 0) & 2)) {
    const lv = bump(EraChara.get(cid).abl, 1, up(14), TIERS);
    if (lv) {
      era.print(`${ablname(1)}LV${lv}了`);
    }
  }
  // ABL:10（顺从，无检查）
  {
    const lv = bump(EraChara.get(cid).abl, 10, up(4), TIERS);
    if (lv) {
      era.print(`${ablname(10)}LV${lv}了`);
    }
  }
  // ABL:11（欲望，无检查）
  {
    const lv = bump(EraChara.get(cid).abl, 11, up(5), TIERS);
    if (lv) {
      era.print(`${ablname(11)}LV${lv}了`);
    }
  }
  // ABL:12（技巧，无检查）
  {
    const lv = bump(EraChara.get(cid).abl, 12, up(7), TIERS);
    if (lv) {
      era.print(`${ablname(12)}LV${lv}了`);
    }
  }
  // ABL:16（侍奉精神，门槛 ABL:0≥lv）
  {
    const lv = bump(EraChara.get(cid).abl, 16, up(6), TIERS, () =>
      EraChara.get(cid).abl.get(0),
    );
    if (lv) {
      era.print(`${ablname(16)}LV${lv}了`);
    }
  }
  // ABL:17（露出癖，门槛 ABL:1≥lv）
  {
    const lv = bump(EraChara.get(cid).abl, 17, up(8), TIERS, () =>
      EraChara.get(cid).abl.get(1),
    );
    if (lv) {
      era.print(`${ablname(17)}LV${lv}了`);
    }
  }
  // ABL:21（抖M气质，门槛 ABL:11≥lv）
  {
    const lv = bump(EraChara.get(cid).abl, 21, up(9), TIERS, () =>
      EraChara.get(cid).abl.get(11),
    );
    if (lv) {
      era.print(`${ablname(21)}LV${lv}了`);
    }
  }
  // ABL:22（百合气质，EXP:40 百合经验驱动，门槛 ABL:11≥lv）
  {
    const lv = bump(
      EraChara.get(cid).abl,
      22,
      EraChara.get(cid).exp.get(40),
      EXP_TIERS,
      () => EraChara.get(cid).abl.get(11),
    );
    if (lv) {
      era.print(`${ablname(22)}LV${lv}了`);
    }
  }
  // ABL:23（断背气质，EXP:41 断背经验驱动，门槛 ABL:11≥lv）
  {
    const lv = bump(
      EraChara.get(cid).abl,
      23,
      EraChara.get(cid).exp.get(41),
      EXP_TIERS,
      () => EraChara.get(cid).abl.get(11),
    );
    if (lv) {
      era.print(`${ablname(23)}LV${lv}了`);
    }
  }
}

// auto_num_check：自动调教的 UP 倍率修正，按 CFLAG:667
// （自动调教回数）八档阈值统一乘算 UP:0-10/14（跳过 11-13/15-16）。唯一
// 调用方 source_check_auto 已随 #461 实现（本模块下方 on(...)，迷宫侧
// 调用点 dungeon-battle.js）；不复用结算上下文，显式接收 target
// （test/source-check.test.js 以参数直接驱动）。
function auto_num_check(target) {
  const rate = EraChara.get(target).cflag.get(667);
  let m;
  if (rate < 5) {
    m = 1.25;
  } else if (rate < 10) {
    m = 1.5;
  } else if (rate < 15) {
    m = 2.1;
  } else if (rate < 20) {
    m = 2.85;
  } else if (rate < 25) {
    m = 3.9;
  } else if (rate < 30) {
    m = 5.3;
  } else if (rate < 40) {
    m = 7.25;
  } else {
    m = 9.9;
  }
  for (let i = 0; i <= 16; i += 1) {
    if (i >= 11 && i !== 14) {
      continue;
    }
    EraChara.get(target).delta.set(
      i,
      times(EraChara.get(target).delta.get(i), m),
    );
  }
}

// —— master_flag_check：好感度累积 ——

function master_flag_check(ctx) {
  const { cid, abl, tal, tflag } = ctx;
  // 绝顶强度的累计（TFLAG:29/30）
  era_tflag.set(29, tflag(29) + tflag(10) + tflag(11));
  let q = 0;
  for (let i = 0; i <= 3; i += 1) {
    if (EraChara.get(cid).nowex.get(i) > 0) {
      q += 1;
    }
  }
  if (tflag(10) > 0) {
    q += 1;
  }
  if (tflag(11) > 0) {
    q += 1;
  }
  era_tflag.set(30, tflag(30) + tflag(29) * q);

  // 射精系 TFLAG 的经验加算（TFLAG:0-4/9 恒 0，循环照写）
  for (let count = 0; count < 5; count += 1) {
    if (tflag(count) > 0 && EraChara.get(cid).exp.get(20) >= PALAMLV[2]) {
      era_tflag.set(30, tflag(30) + tflag(count));
    }
  }
  if (tflag(9) > 0 && EraChara.get(cid).exp.get(20) >= PALAMLV[2]) {
    era_tflag.set(30, tflag(30) + tflag(9));
  }

  // 主人亲自调教时的好感度（CFLAG:2）累积
  if (era_flag.assiplay === 0 && !EraChara.get(cid).tequip.get(90)) {
    let r = abl(10);
    // 素质增减（按序逐项判定）
    if (tal(11)) {
      r -= 1;
    }
    if (tal(13)) {
      r += 1;
    }
    if (tal(20)) {
      r -= 1;
    }
    if (tal(21)) {
      r -= 1;
    }
    if (tal(22)) {
      r -= 1;
    }
    if (tal(34)) {
      r -= 1;
    }
    if (tal(63)) {
      r += 1;
    }
    if (tal(70)) {
      r += 1;
    }
    if (tal(71)) {
      r -= 1;
    }
    if (tal(79) && !EraChara.get(0).talent.get(122)) {
      r -= 1;
    }
    if (tal(82) && EraChara.get(0).talent.get(122)) {
      r -= 1;
    }
    if (tal(85)) {
      r += 2;
    }
    if (tal(86)) {
      r += 2;
    }
    if (EraChara.get(0).talent.get(91)) {
      r += 1;
    }
    if (EraChara.get(0).talent.get(92)) {
      r += 1;
    }
    if (EraChara.get(0).talent.get(113)) {
      r += 1;
    }
    if (EraChara.get(0).talent.get(126)) {
      r += 1;
    }
    if (r <= 0) {
      r = 1;
    }
    r += tflag(30);
    // 相性修正（relation 表无数据 → 0 → 跳过）
    const relation = EraChara.get(cid).relation_to(0) || 0;
    if (relation !== 0) {
      r = idiv(r * relation, 100);
    }
    EraChara.get(cid).cflag.set(2, EraChara.get(cid).cflag.get(2) + r);
    // 好感测定仪（ITEM:37）持有时的显示
    if (era.get('item:37')) {
      era.print(`好感度上升:${idiv(r, 10)}.${r % 10}％`);
      era.print(`好感度合计:${idiv(EraChara.get(cid).cflag.get(2), 10)}％`);
    }
  }
  era_tflag.set(30, 0);
}

// —— mark_got_check：刻印取得 ——

function mark_got_check(ctx) {
  const { cid, abl, tal, ptal, up, tflag } = ctx;
  // 反抗刻印（CFLAG:1 != 0 或调教者非主人时不取得）
  if (EraChara.get(cid).cflag.get(1) === 0 && era_flag.player === 0) {
    const local = up(11) + up(12);
    const mark4 = EraChara.get(cid).mark.get(4);
    if (local >= 500 && local < 1200 && mark4 <= 0 && tflag(150) === 0) {
      EraChara.get(cid).mark.set(3, 1);
      EraChara.get(cid).mark.set(4, 1);
      era_tflag.set(21, 1);
      era.print('获得反抗刻印LV1');
    } else if (
      local >= 1200 &&
      local < 3000 &&
      mark4 <= 1 &&
      tflag(150) === 0
    ) {
      EraChara.get(cid).mark.set(3, 2);
      EraChara.get(cid).mark.set(4, 2);
      era_tflag.set(21, 2);
      era.print('获得反抗刻印LV2');
      if (abl(10) === 1 && !tal(22)) {
        era.print('顺从下降到LV0');
        EraChara.get(cid).abl.set(10, 0);
      } else if (abl(10) === 2 && !tal(22)) {
        era.print('顺从下降到LV1');
        EraChara.get(cid).abl.set(10, 1);
      }
    } else if (local >= 3000 && mark4 <= 2 && tflag(150) === 0) {
      EraChara.get(cid).mark.set(3, 3);
      EraChara.get(cid).mark.set(4, 3);
      era_tflag.set(21, 3);
      era.print('获得反抗刻印LV3');
      if (abl(10) > 0 && abl(10) <= 2 && !tal(22)) {
        era.print('顺从下降到LV0');
        EraChara.get(cid).abl.set(10, 0);
      } else if (abl(10) === 3 && !tal(22)) {
        era.print('顺从下降到LV1');
        EraChara.get(cid).abl.set(10, 2);
      }
    }
  }
  era_tflag.set(150, 0);

  // 苦痛刻印（UP:9 阈值）
  const mark0 = EraChara.get(cid).mark.get(0);
  if (up(9) >= 500 && up(9) < 1500 && mark0 <= 0) {
    EraChara.get(cid).mark.set(0, 1);
    era_tflag.set(22, 1);
    era.print('获得苦痛刻印LV1');
  } else if (up(9) >= 1500 && up(9) < 3000 && mark0 <= 1) {
    EraChara.get(cid).mark.set(0, 2);
    era_tflag.set(22, 2);
    era.print('获得苦痛刻印LV2');
    if (abl(10) === 0 && !tal(12) && !tal(22)) {
      era.print('然后，顺从提升到LV1');
      EraChara.get(cid).abl.set(10, 1);
      jujun_up_check(cid);
    }
  } else if (up(9) >= 3000 && mark0 <= 2) {
    EraChara.get(cid).mark.set(0, 3);
    era_tflag.set(22, 3);
    era.print('获得苦痛刻印LV3');
    if (abl(10) === 0 && !tal(12) && !tal(22)) {
      era.print('然后，顺从提升到LV1');
      EraChara.get(cid).abl.set(10, 1);
      jujun_up_check(cid);
    }
    if (ptal(83)) {
      era.print('施虐快乐经验＋1');
      EraChara.get(cid).exp.set(33, EraChara.get(cid).exp.get(33) + 1);
    }
  }

  // 快乐刻印（UP:0+1+2+14 阈值）
  const pleasure = up(0) + up(1) + up(2) + up(14);
  const mark1 = EraChara.get(cid).mark.get(1);
  if (pleasure >= 500 && pleasure < 1500 && mark1 <= 0) {
    EraChara.get(cid).mark.set(1, 1);
    era_tflag.set(23, 1);
    era.print('获得快乐刻印LV1');
  } else if (pleasure >= 1500 && pleasure < 3000 && mark1 <= 1) {
    EraChara.get(cid).mark.set(1, 2);
    era_tflag.set(23, 2);
    era.print('获得快乐刻印LV2');
  } else if (pleasure >= 3000 && mark1 <= 2) {
    EraChara.get(cid).mark.set(1, 3);
    era_tflag.set(23, 3);
    era.print('获得快乐刻印LV3');
    if (abl(10) === 0 && !tal(20) && !tal(22)) {
      era.print('顺从提升到LV1');
      EraChara.get(cid).abl.set(10, 1);
      jujun_up_check(cid);
    }
  }

  // 屈服刻印（TFLAG:200 快照）
  const tflag200 = tflag(200);
  const mark2 = EraChara.get(cid).mark.get(2);
  if (tflag200 === 1 && mark2 <= 0) {
    EraChara.get(cid).mark.set(2, 1);
    era_tflag.set(24, 1);
    era.print('获得屈服刻印LV1');
  } else if (tflag200 === 2 && mark2 <= 1) {
    EraChara.get(cid).mark.set(2, 2);
    era_tflag.set(24, 2);
    era.print('获得屈服刻印LV2');
    if (abl(10) === 0 && !tal(22)) {
      era.print('然后，顺从提升到LV1');
      EraChara.get(cid).abl.set(10, 1);
      jujun_up_check(cid);
    }
  } else if (tflag200 === 3 && mark2 <= 2) {
    EraChara.get(cid).mark.set(2, 3);
    era_tflag.set(24, 3);
    era.print('获得屈服刻印LV3');
    if (abl(10) <= 1 && !tal(22)) {
      era.print('然后，顺从提升到LV2');
      EraChara.get(cid).abl.set(10, 2);
      jujun_up_check(cid);
    }
  }
}

// —— pain_damage_check_up：苦痛的体力气力追加损耗 ——

function pain_damage_check_up(ctx) {
  const { abl, tal, up, add_lose } = ctx;
  let dmg = idiv(up(9), 16);
  const M_LADDER = [1.0, 0.95, 0.9, 0.8, 0.65, 0.5];
  dmg = times(dmg, abl(21) >= 6 ? 0.5 : M_LADDER[abl(21)]);
  if (tal(40)) {
    dmg = times(dmg, 1.2);
  }
  if (tal(41)) {
    dmg = times(dmg, 0.8);
  }
  add_lose(0, dmg);
  add_lose(1, dmg);
}

// —— 显示（show_source / palam_up_check / 条 / palam_message） ——

// figure_indent_2：N 逐档补位（每小一档一格；#577 起补 NBSP，
// 半角空格在引擎里会被合并，算式列对不齐）
function figure_indent_2(n) {
  let s = '';
  if (n < 100000) {
    s += NBSP;
  }
  if (n < 10000) {
    s += NBSP;
  }
  if (n < 1000) {
    s += NBSP;
  }
  if (n < 100) {
    s += NBSP;
  }
  if (n < 10) {
    s += NBSP;
  }
  return s;
}

// show_source：源一览行（各段 PRINTFORM 拼行 + 行尾全角空格）
function show_source(ctx) {
  const { cid, src, clitoris_name } = ctx;
  const parts = [];
  if (src(0) > 0) {
    parts.push(`${clitoris_name()}(${src(0)})`);
  }
  if (src(1) > 0) {
    parts.push(`私处(${src(1)})`);
  }
  if (src(2) > 0) {
    parts.push(`肛门(${src(2)})`);
  }
  if (src(17) > 0) {
    parts.push(`乳房(${src(17)})`);
  }
  if (src(18) > 0) {
    parts.push(`${EraChara.get(cid).cstr.get(7) ?? ''}(${src(18)})`);
  }
  if (src(3) > 0) {
    parts.push(`情爱(${src(3)})`);
  }
  if (src(4) > 0) {
    parts.push(`性行动(${src(4)})`);
  }
  if (src(5) > 0) {
    parts.push(`达成感(${src(5)})`);
  }
  if (src(6) > 0) {
    parts.push(`疼痛(${src(6)})`);
  }
  if (src(7) > 0) {
    parts.push(`中毒充足(${src(7)})`);
  }
  if (src(8) > 0) {
    parts.push(`不洁(${src(8)})`);
  }
  if (src(10) > 0) {
    parts.push(`液体追加(${src(10)})`);
  }
  if (src(11) > 0) {
    parts.push(`欲情追加(${src(11)})`);
  }
  if (src(16) > 0) {
    parts.push(`恭顺追加(${src(16)})`);
  }
  if (src(12) > 0) {
    parts.push(`露出(${src(12)})`);
  }
  if (src(13) > 0) {
    parts.push(`屈从(${src(13)})`);
  }
  if (src(14) > 0) {
    parts.push(`逸脱(${src(14)})`);
  }
  if (src(15) > 0) {
    parts.push(`反感追加(${src(15)})`);
  }
  era.print(parts.join('') + '　'); // PRINTL（行尾以全角空格收行）
}

// soul_dislocation_debuff：灵魂错位等级（EX_TALENT:0，
// TRANSFER_SOUL 施加，见 chara-soul-transfer.js）每级令 SOURCE:0-18 缩水
// 15%，无任何检查、恒定执行。
function soul_dislocation_debuff(ctx) {
  const { cid, src, set_src } = ctx;
  const scale = 100 - 15 * EraChara.get(cid).ex_talent.get(0);
  for (let i = 0; i <= 18; i++) {
    set_src(i, idiv(src(i) * scale, 100));
  }
}

// palam_message：参数状态短语（返回串，拼在行尾——
// 调用后紧跟 PRINTL，同一行）。描述的是**结算后的值**：由调用方把 post
// 传进来。自己读 palam 表拿到的是结算前的旧值，会把「+N 之后的状态」显示
// 成「+N 之前的状态」（#874：结算交给引擎后 palam 在打印时还没被加算）
function palam_message(id, p) {
  switch (id) {
    case 3:
      if (p < PALAMLV[2]) {
        return '（干如沙漠）';
      } else if (p < PALAMLV[4]) {
        return '（晨露般稍湿）';
      }
      return '（洪水泛滥）';
    case 4:
      if (p < PALAMLV[1]) {
        return '（没有好感）';
      } else if (p < PALAMLV[4]) {
        return '（抱有好感）';
      }
      return '（寄予信赖）';
    case 5:
      if (p < PALAMLV[1]) {
        return '（没欲望）';
      } else if (p < PALAMLV[4]) {
        return '（正在发情）';
      }
      return '（成为快乐的俘虏）';
    case 6:
      if (p < PALAMLV[2]) {
        return '（还未屈服）';
      } else if (p < PALAMLV[4]) {
        return '（稍显弱势）';
      }
      return '（顶礼膜拜）';
    case 7:
      if (p < PALAMLV[1]) {
        return '（不是很懂）';
      } else if (p < PALAMLV[4]) {
        return '（开心地学）';
      }
      return '（充分掌握）';
    case 8:
      if (p < PALAMLV[1]) {
        return '（没有感到羞耻）';
      } else if (p < PALAMLV[3]) {
        return '（感到害羞）';
      } else if (p < PALAMLV[4]) {
        return '（强烈的羞耻）';
      }
      return '（羞愧欲死）';
    case 9:
      if (p < PALAMLV[1]) {
        return '（没有感到疼痛）';
      } else if (p < PALAMLV[3]) {
        return '（有点痛楚）';
      } else if (p < PALAMLV[4]) {
        return '（疼得不得了）';
      }
      return '（几乎痛得晕过去）';
    case 10:
      if (p < PALAMLV[1]) {
        return '（相当坦然）';
      } else if (p < PALAMLV[3]) {
        return '（稍稍害怕）';
      } else if (p < PALAMLV[4]) {
        return '（怕得不行）';
      }
      return '（抓狂的恐怖）';
    case 11:
      if (p < PALAMLV[1]) {
        return '（并不讨厌）';
      } else if (p < PALAMLV[2]) {
        return '（有点反感）';
      } else if (p < PALAMLV[3]) {
        return '（讨厌）';
      } else if (p < PALAMLV[4]) {
        return '（强烈的憎恨）';
      }
      return '（抱有杀意）';
    case 12:
      if (p < PALAMLV[1]) {
        return '（没有感到不快）';
      } else if (p < PALAMLV[2]) {
        return '（心情不好）';
      } else if (p < PALAMLV[4]) {
        return '（相当不快）';
      }
      return '（抓狂的不快）';
    case 13:
      if (p < PALAMLV[1]) {
        return '（没有郁闷）';
      } else if (p < PALAMLV[2]) {
        return '（稍欠精神）';
      } else if (p < PALAMLV[4]) {
        return '（消沉）';
      }
      return '（完全绝望）';
    default:
      return '';
  }
}

// palam_up_check：参数变动的展示＋把 DOWN 折进 delta。
//
// 展示行仍是「旧值 + UP - DOWN = 结算后的值」，但**不写 palam**：本轮变动
// 全部留在 delta 里（DOWN 折成有符号的减法），由引擎 nextTurnInTrain 在
// 回合末加算并清零 delta。手工写 palam 或手工清 delta 都会让引擎那一步变成
// 重复累加或空转（#874；#461 漏清一处时出过同性质的问题）。
function palam_up_check(ctx) {
  const { cid, tal, palam, up, down } = ctx;
  // FOR UPCOUNT,0,16 的 UPID 序（0,1,2,14,3,4,...,13,15）
  const ORDER = [0, 1, 2, 14, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15];
  for (const upid of ORDER) {
    if (up(upid) > 0 || down(upid) > 0) {
      // 名列（UPID 15 是 CSTR:7 的癖好名；UPID 0 且男人叫陰莖——沿用该字）
      const name =
        upid === 15
          ? `${EraChara.get(cid).cstr.get(7) ?? ''}`
          : upid === 0 && tal(122)
            ? '阴茎'
            : `${era.get(`palamname:${upid}`) ?? ''}`;
      const old = palam(upid);
      const u = up(upid);
      const d = down(upid);
      const post = old + u - d;
      era.print(
        name +
          figure_indent_2(old) +
          old +
          (u > 0 ? `+${figure_indent_2(u)}${u}` : NBSP.repeat(7)) +
          (d > 0 ? `-${figure_indent_2(d)}${d}` : NBSP.repeat(7)) +
          `=${figure_indent_2(post)}${post}` +
          palam_message(upid, post),
      );
    }
    // 三处分隔线（SIF UPID == 14/3/10——读的仍是本轮 UP）
    if (upid === 14 && (up(0) > 0 || up(1) > 0 || up(2) > 0 || up(14) > 0)) {
      era.drawLine();
    }
    if (upid === 3 && up(3) > 0) {
      era.drawLine();
    }
    if (upid === 10) {
      era.drawLine();
    }
  }
  // 折 DOWN 必须在打印与分隔线**之后**：分隔线的判据读 `up(k)`，而 fold_down
  // 会把 `up(k)` 改成 `UP - DOWN`——DOWN 大于 UP 的判据序号会变成负数，
  // 有条件的那条分隔线就静默少画（#874 返工，与改动前对照实测少一条）。
  for (const upid of ORDER) {
    if (down(upid) > 0) {
      fold_down(ctx, upid);
    }
  }
}

// palam_up_check_mini：自动调教专用的静默版——不打印任何行（三处
// PRINT/CALL PALAM_MESSAGE_MINI 均不移植）。UPID 序与完整版 palam_up_check
// 相同（0,1,2,14,3,…,13,15）：14 号位稳快乐在 C/V/A 之后，15 号（CSTR:7 的
// 癖好名）收尾。与完整版一样只把 DOWN 折进 delta，palam 的加算与 delta 的
// 清零归引擎 nextTurnInTrain（见文件头的职责划分）。
//
// ORDER 必须收全所有可能带 DOWN 的序号：DOWN 只在折进 delta 时被消费，
// 漏一个就等于这条减值静默失效。末位收 15 的来历另见 #461（ORDER 漏 15 会让
// delta:15 残留到下一次结算，等于未生效的收益意外实现）。
function palam_up_check_mini(ctx) {
  const { up, down } = ctx;
  const ORDER = [0, 1, 2, 14, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15];
  for (const upid of ORDER) {
    if (up(upid) > 0 || down(upid) > 0) {
      fold_down(ctx, upid);
    }
  }
}

// loselife_bar / losevital_bar：损耗条（32 格）。返回串，
// 与其后的「 -N 」由调用方拼成一行（同行累积）
function loss_bar(label, base, maxbase, loss, vital_variant) {
  if (maxbase <= 0) {
    return '';
  }
  let a = vital_variant
    ? idiv(base * 32 + 16, maxbase)
    : idiv(base * 32, maxbase);
  if (base < 0) {
    a = 0;
  }
  let b = vital_variant
    ? idiv(loss * 32 + 16, maxbase) + 1
    : idiv(loss * 32, maxbase) + 1;
  if (base < 0) {
    b = 0;
  }
  return ` ${label}[${'='.repeat(Math.max(a, 0))}${'-'.repeat(Math.max(b, 0))}${'.'.repeat(
    Math.max(32 - a - b, 0),
  )}]`;
}

// —— source_check 主体 ——
//
// SOURCE_CHECK（手动调教，issue #45）与 SOURCE_CHECK_AUTO（自动调教，issue
// #461）走同一个处理器：AUTO 走的是同一串步骤的子序列，差别只有「哪几段整段
// 不出现」与「哪几处条件换成 AUTO 专属门槛」。前者按 `auto` 分段，后者在条件
// 里写。两条路径各写一份时，任何一处换算的改动都要改两处，改漏的那处只有
// 自动调教路径看得见（#876）。
//
// @param {boolean} [auto] true = 自动调教路径（EVENT_AUTOTRAIN 与迷宫的
//   source_check_auto）：不含口上、装备链、服装减益、近亲/处女判定、失神
//   与结算展示，逐段差异见各分段注释。
async function handle_source_check(auto = false) {
  const ctx = make_check_context(era_flag.target, era_flag.player);
  const { cid, player, src, set_src, palam, up, set_up, tflag, set_lose } = ctx;

  if (!auto) {
    // 指令口上（SIF FLAG:7 > 0 / CALL KOJO_MESSAGE_COM——真身在
    // kojo/kojo-system.js，#46：总开关 + 存在判定 + 性格分发，K3/K5 已实现）
    if (era_flag.kojo_switch > 0) {
      await kojo_message_com();
    }

    // 避孕套判定（#461 落真身）。谁在戴：TEQUIP:35（主人避孕套，属
    // event 域，本域内直写）/ TEQUIP:36（助手避孕套，属 train 域，跨域写走
    // #461 新补门面）命中同一组射精类 TFLAG 即清位。TFLAG:0/1/2/4/5/7/8/9
    // 属 train 域、TFLAG:18 属 dungeon 域，读写均走各自门面
    // （game.train.*/game.dungeon.*）。
    const condom_ejac_hit = () =>
      era_tflag.get(0) ||
      era_tflag.get(1) ||
      era_tflag.get(2) ||
      era_tflag.get(4) ||
      era_tflag.get(5) ||
      era_tflag.get(7) ||
      era_tflag.get(8) ||
      era_tflag.get(9) ||
      era_tflag.get(18);
    const clear_condom_ejac = () => {
      era_tflag.set(0, 0);
      era_tflag.set(1, 0);
      era_tflag.set(2, 0);
      era_tflag.set(4, 0);
      era_tflag.set(5, 0);
      era_tflag.set(7, 0);
      era_tflag.set(8, 0);
      era_tflag.set(9, 0);
      era_tflag.set(18, 0);
    };
    if (
      era_flag.assiplay === 0 &&
      EraChara.get(cid).tequip.get(35) &&
      condom_ejac_hit()
    ) {
      era.print('射在避孕套里');
      EraChara.get(cid).tequip.set(35, 0);
      clear_condom_ejac();
    } else if (
      era_flag.assiplay &&
      EraChara.get(cid).tequip.get(36) &&
      condom_ejac_hit()
    ) {
      era.print('射在避孕套里');
      EraChara.get(cid).tequip.set(36, 0);
      clear_condom_ejac();
    }

    // 避孕套判定·助手射精（同段内独立 IF，紧接上段）：与上面「调教者是谁」
    // 的条件无关，TEQUIP:36 若已被上一段清零则本段条件自然不成立（段内
    // 顺序执行，照写）
    if (
      EraChara.get(cid).tequip.get(36) &&
      era_tflag.get(6) &&
      era_flag.assi > 0
    ) {
      era.print(
        `射在避孕套里（${EraChara.get(era_flag.assi).callname ?? ''}）`,
      );
      EraChara.get(cid).tequip.set(36, 0);
      era_tflag.set(6, 0);
    }

    // CUSTOMDRAWLINE ‥ —— ere 的 drawLine 是实线（实机参数只按类型取值，不按名匹配；
    // 见 issue #45；TRAIN_MESSAGE_B/A 的同类分隔线同此）
    era.drawLine();

    // 装备持续效果组（SIF TEQUIP:n / CALL EQUIP_COM<n> 链，#223
    // 接通）：按链序遍历装备位。EQUIP_COM_CHAIN 的每个号都已注册进
    // equip_com_family（道具/SM/特殊/重度/触手各族的 EQUIP_COM 注册），链上
    // 不再有缺失位——缺位回落分支随占位机制一并删除（#638）
    for (const [bit, com] of EQUIP_COM_CHAIN) {
      if (!EraChara.get(cid).tequip.get(bit)) {
        continue;
      }
      await equip_com_family.call(com);
    }
  }

  // 调教者侧检查：三段里的 SOURCE_SEX_CHECK 只在手动路径（自动调教从
  // PLAYER_SKILL_CHECK 直接起步）
  if (!auto) {
    source_sex_check(ctx);
  }
  player_skill_check(ctx);
  master_skill_check(ctx);

  if (!auto) {
    // 服装（CFLAG:42 == 11 && CFLAG:40 & 64 的茲古着ぐるみ减益）：
    // 着衣位无写入路径，照写条件
    if (
      EraChara.get(cid).cflag.get(42) === 11 &&
      EraChara.get(cid).cflag.get(40) & CLOTH_BIT.SPECIAL
    ) {
      set_src(6, times(src(6), 0.1));
      if (!EraChara.get(cid).tequip.get(90)) {
        set_src(0, times(src(0), 0.1));
        set_src(1, times(src(1), 0.1));
        set_src(2, times(src(2), 0.1));
        set_src(17, times(src(17), 0.1));
      }
    }

    // 近亲与处女丧失（两个检查函数，正文为登记说明）
    incest_sex_check(ctx);
    lost_virgin_check(ctx);
    // 初吻（TFLAG:13 由接吻指令置位）
    if (tflag(13)) {
      era.print('初吻');
    }
  }

  // 快乐源的换算（C/V/A/B/FREE）
  source_check_up_c(ctx);
  source_check_up_v(ctx);
  source_check_up_a(ctx);
  source_check_up_b(ctx);
  source_check_up_free(ctx);

  if (!auto) {
    // 同一指令连续（AUTO 不读 SELECTCOM，没有这一段）
    if (era_flag.selectcom === era_flag.prevcom && tflag(201) !== 1) {
      set_up(0, idiv(up(0), 2));
      set_up(1, idiv(up(1), 2));
      set_up(2, idiv(up(2), 2));
      set_up(14, idiv(up(14), 2));
    }
  }
  // 气力 0 的快乐减半（TFLAG:201 豁免）
  if (EraChara.get(cid).base.get(1) <= 0 && tflag(201) !== 1) {
    set_up(0, idiv(up(0), 2));
    set_up(1, idiv(up(1), 2));
    set_up(2, idiv(up(2), 2));
    set_up(14, idiv(up(14), 2));
  }

  // 相性（快乐系，RELATION:PLAYER）——AUTO 路径没有这两段梯度，也不读关系值
  let relation_p = 0;
  if (!auto) {
    relation_p = EraChara.get(cid).relation_to(player) || 0;
    if (relation_p !== 0 && tflag(201) !== 1) {
      set_up(0, idiv(up(0) * relation_p, 100));
      set_up(1, idiv(up(1) * relation_p, 100));
      set_up(2, idiv(up(2) * relation_p, 100));
      set_up(14, idiv(up(14) * relation_p, 100));
    }
  }

  // 素质乘算（快乐系）与爱液处理
  up_talent_cva_check(ctx);
  love_moist_check_up(ctx);

  // 绝顶
  await ex_check_up(ctx);

  // 调教对象的射精/喷乳/蠕虫出産（#462 真身化，三个检查的检查真身自带早退）
  target_ejac_check(ctx);
  target_milk_check(ctx);
  await target_wormbaby_check(ctx);
  if (!auto) {
    // 主人调教的好感度累积
    master_flag_check(ctx);
  }

  // 情爱以下全部源换算
  source_check_up_love(ctx);
  source_check_up_impulsive(ctx);
  source_check_up_achieve(ctx);
  source_check_up_pain(ctx);
  source_check_up_poison(ctx);
  source_check_up_dirty(ctx);
  source_check_up_moist(ctx);
  source_check_up_desire(ctx);
  source_check_up_flasher(ctx);
  source_check_up_submit(ctx);
  source_check_up_deviate(ctx);
  // 反感／恭顺：手动路径只算 LIKE（ANTI 调用被注释掉）；AUTO 两者同受一道
  // 门槛限制——CFLAG:1==0 且调教者是主人
  if (auto) {
    if (EraChara.get(cid).cflag.get(1) === 0 && player === MASTER) {
      source_check_up_anti(ctx);
      source_check_up_like(ctx);
    }
  } else {
    source_check_up_like(ctx);
  }

  // 素质乘算（全参数）
  up_talent_check(ctx);

  if (auto) {
    // 自动调教次数的倍率（旧注释：放在绝顶处理之后会绝顶过度，
    // 故放在这里；因此本函数不影响 EX_CHECK_UP 的判定）
    auto_num_check(cid);
  } else {
    // 相性（感情系：恭顺/欲情/习得/反感/不快/抑郁）
    if (relation_p !== 0) {
      set_up(4, idiv(up(4) * relation_p, 100));
      set_up(5, idiv(up(5) * relation_p, 100));
      set_up(7, idiv(up(7) * relation_p, 100));
      set_up(11, idiv(up(11) * 100, relation_p));
      set_up(12, idiv(up(12) * 100, relation_p));
      set_up(13, idiv(up(13) * 100, relation_p));
    }

    // 同一指令连续（感情系减半）
    if (era_flag.selectcom === era_flag.prevcom) {
      for (const k of [4, 5, 6, 7, 8]) {
        set_up(k, idiv(up(k), 2));
      }
    }

    // TFLAG:59 = PREVCOM（读的是**旧值**——PREVCOM 的更新在其后，
    // ere 侧由回合循环承载，见 train-loop.js 步骤 13）
    era_tflag.set(59, era_flag.prevcom);
  }

  // 气力 0 的感情减半与损耗加倍（手动路径与 AUTO 同款，AUTO 侧照写没有
  // TFLAG:201 豁免）
  if (EraChara.get(cid).base.get(1) <= 0) {
    for (const k of [3, 4, 5, 7, 9, 13]) {
      set_up(k, idiv(up(k), 2));
    }
    set_lose(0, lose_base(cid, 0) * 2 + 80);
  }

  if (!auto) {
    // 灵魂错位
    soul_dislocation_debuff(ctx);
    // 失神检查（J6 真身，system/train/passout.js——TFLAG:899 的写入
    // 路径，#213 七道检查第四道的置位者）
    await passout_check();
    // 野外 PLAY 中失神 → 解除并带回
    if (EraChara.get(cid).tequip.get(54) > 0 && era_tflag.get(899) > 0) {
      await passout_outdoor();
    }
  }

  // 苦痛的追加损耗
  pain_damage_check_up(ctx);

  // 体力气力扣减只写 deltabase——base 的加算、钳 0..maxbase 与 deltabase 的
  // 清零归引擎 nextTurnInTrain（本回合的 loop 第 13 步紧接在 SOURCE_CHECK
  // 之后），手工再做一次就是双重扣减。损耗值只给下面的损耗条用，AUTO 不显示
  // 损耗条，不取这份快照
  let lose0 = 0;
  let lose1 = 0;
  if (!auto) {
    // 损耗值先快照：后面的损耗条在结算之前打印，读 base_settled 得到扣减后
    // 的值，LOSEBASE 本身独立存活到引擎结算
    lose0 = Math.max(lose_base(cid, 0), 0);
    lose1 = Math.max(lose_base(cid, 1), 0);

    // 挿しっぱ无判定（TFLAG:60：体位组指令才置 1，爱抚恒 0——条件照写）
    era_tflag.set(60, 0);
    if (
      [
        20, 21, 22, 23, 26, 27, 28, 29, 34, 36, 56, 120, 121, 128, 129, 130,
        131, 132, 133, 134,
      ].includes(era_flag.selectcom || 0)
    ) {
      if (tflag(2) === 0 || palam(5) >= PALAMLV[4]) {
        era_tflag.set(60, 1);
      }
    }

    // 对象侧避孕套：目标射精先消耗避孕套，并清掉 TFLAG:10；后续
    // 内射链看的是清零后的值（这段顺序不可调整）。TEQUIP:37 属 train，
    // source-check 是 system 域，故跨域写走生成门面。
    if (EraChara.get(cid).tequip.get(37) && tflag(10)) {
      era.print(`射在避孕套里（${EraChara.get(cid).callname ?? ''}）`);
      EraChara.get(cid).tequip.set(37, 0);
      era_tflag.set(10, 0);
    }

    // 该段后续为膣内射精计数。首段是一个严格的 if / else-if 优先级链；其后
    // 的 COM24/62/65 三条是同一顶层链的后续独立分支。不能按「对称」重排。
    if (tflag(19)) {
      if (tflag(6) && tflag(41) === 1) {
        EraChara.get(cid).cflag.set(
          103,
          EraChara.get(cid).cflag.get(103) + tflag(38),
        );
      } else if (tflag(2) && tflag(40) === 1) {
        EraChara.get(cid).cflag.set(
          101,
          EraChara.get(cid).cflag.get(101) + tflag(38),
        );
      } else if (EraChara.get(cid).tequip.get(89) && tflag(16)) {
        EraChara.get(cid).cflag.set(
          106,
          EraChara.get(cid).cflag.get(106) + tflag(16),
        );
      } else if (era_flag.assiplay && tflag(2)) {
        EraChara.get(cid).cflag.set(
          103,
          EraChara.get(cid).cflag.get(103) + tflag(38),
        );
      } else if (tflag(15) && EraChara.get(cid).tequip.get(55)) {
        EraChara.get(cid).cflag.set(
          107,
          EraChara.get(cid).cflag.get(107) + tflag(15),
        );
      } else if (tflag(2)) {
        EraChara.get(cid).cflag.set(
          101,
          EraChara.get(cid).cflag.get(101) + tflag(38),
        );
      } else if (
        EraChara.get(cid).tequip.get(90) &&
        EraChara.get(cid).tequip.get(11) &&
        tflag(15)
      ) {
        EraChara.get(cid).cflag.set(
          107,
          EraChara.get(cid).cflag.get(107) + tflag(15),
        );
      }
    } else if (era_flag.selectcom === 24 && tflag(10) && era_flag.assiplay) {
      EraChara.get(era_flag.assi).cflag.set(
        104,
        EraChara.get(era_flag.assi).cflag.get(104) + tflag(10),
      );
    } else if (era_flag.selectcom === 24 && tflag(10)) {
      EraChara.get(MASTER).cflag.set(
        104,
        EraChara.get(MASTER).cflag.get(104) + tflag(10),
      );
    } else if (era_flag.selectcom === 62 && tflag(7)) {
      EraChara.get(era_flag.assi).cflag.set(
        101,
        EraChara.get(era_flag.assi).cflag.get(101) + tflag(7),
      );
    } else if (era_flag.selectcom === 65 && era_flag.assi >= 1 && tflag(10)) {
      EraChara.get(era_flag.assi).cflag.set(
        104,
        EraChara.get(era_flag.assi).cflag.get(104) + tflag(10),
      );
    }

    // 调教文本的后半
    await train_message_a();

    // 失神文本（J6 真身）。两分支（TFLAG:899 < 1 与 ≥ 1）都调
    // PASSOUT_TEXT——未失神回合跑快照 else 段（装备变化的 -1 标记），失神
    // 中另按相位调参数暂存（== 2）/ 回流（== 3，含刻印复查与口上）
    const passout_accum = await passout_text();
    if (
      era_tflag.get(896) === 2 ||
      era_tflag.get(897) === 2 ||
      era_tflag.get(898) === 2
    ) {
      passout_palam_check();
    }
    if (
      era_tflag.get(896) === 3 ||
      era_tflag.get(897) === 3 ||
      era_tflag.get(898) === 3
    ) {
      passout_palam_up(passout_accum);
      mark_got_check(ctx);
      await kojo_message_markcng();
    }
  }

  // 绝顶漏尿
  await pissing_ecst_check(ctx);

  if (!auto) {
    // 参数变动口上（FLAG:7，#46/#232）
    if (era_flag.kojo_switch > 0) {
      await kojo_message_palamcng();
    }
  }

  // 刻印取得
  mark_got_check(ctx);
  if (!auto) {
    // 刻印取得口上
    if (era_flag.kojo_switch > 0) {
      await kojo_message_markcng();
    }
  }

  // 经验检查；:523 容易陷落
  exp_got_check(ctx);
  sokuochi_check(ctx);

  if (!auto) {
    // PRINTW ‥×39（读键；点线逐字）
    era.print('‥'.repeat(39));
    await era.waitAnyKey();
  }

  // 源一览
  show_source(ctx);

  if (auto) {
    // 参数变动的静默结算（含 DOWN，不打印）
    palam_up_check_mini(ctx);
    return;
  }

  // 相性与连续执行的提示行
  if (relation_p !== 0) {
    era.print(`＜相性${idiv(relation_p, 100)}.${relation_p % 100}倍＞`);
  }
  if (era_flag.selectcom === era_flag.prevcom) {
    era.print('＜连续执行同一指令＞');
  }

  // PREVCOM = SELECTCOM —— 由回合循环承载（train-loop 步骤 13），
  // 此处不重复写；:547-549 TFLAG:50（上次调教者是主人还是助手）
  era_tflag.set(50, era_flag.assiplay ? 1 : 0);

  // 体力气力损耗条（含濒死/死亡星标；死亡档显示 BAR 0）——条与
  // 「 -N 」拼为一行（PRINT/PRINTFORM 同行累积 + PRINTL 收行）。
  // 损耗值用快照；读数用结算后的值（base + deltabase，引擎 nextTurnInTrain
  // 在此之前不会写 base）
  const base0 = base_settled(cid, 0);
  const base1 = base_settled(cid, 1);
  const max0 = EraChara.get(cid).maxbase.get(0);
  const max1 = EraChara.get(cid).maxbase.get(1);
  if (base0 > 0 && lose0 > 0) {
    era.print(
      `${loss_bar('体力', base0, max0, lose0, false)} -${lose0} ${base0 < 500 ? '★濒死★' : ''}`,
    );
  } else if (base0 < 1) {
    era.print(` 体力[${'.'.repeat(32)}] -${lose0} ★死亡★`);
  }
  if (base1 > 0 && lose1 > 0) {
    era.print(`${loss_bar('气力', base1, max1, lose1, true)} -${lose1} `);
  } else if (base1 < 1) {
    era.print(' 气力[................................] ★气力０★ ');
  }

  // 参数变动的展示与结算
  palam_up_check(ctx);

  // 结算展示收尾等键（ADR-0009）：源一览、损耗条与参数变动行在上方
  // 「‥×39」的读键之后打印，本回合的输出必须全部被玩家按键确认过，
  // 下一轮换屏才会清掉它们——漏掉这一键，调教循环回到指令菜单的换屏
  // 会抹掉玩家还没读的结算结果。
  await era.waitAnyKey();
}

// SOURCE_CHECK_AUTO（issue #461）：自动调教入口。
//
// 与手动路径共用上面这一个处理器，序列差异全在那里按 `auto` 分段（口上、
// EQUIP_COM 链、服装减益、近亲/处女判定、SOURCE_SEX_CHECK、「同一指令连续」
// 减半、两处相性梯度、TFLAG:59、灵魂错位与失神、挿しっぱ判定、结算展示与
// 损耗条、参数变动的逐行打印）。
const handle_source_check_auto = () => handle_source_check(true);

module.exports = {
  handle_source_check,
  handle_source_check_auto,
  auto_num_check,
};
