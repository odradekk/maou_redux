/**
 * @file 调教结束时的珠结算：run_juel_check 的交互循环与 juel_check_main 的
 * 数值结算（issue #47——调教一回合里唯一的数值结算）。
 *
 * 画面侧两个子调用在 ere/page/ 下各自模块：show_info_exp
 * （page-info-exp.js）与 show_juel / show_ablup_select（page-ablup.js）。
 *
 * == 与引擎 endTrain() 的职责划分（#47 定案，#875 改为交还结算）==
 *
 * 引擎收尾 era.endTrain()（train-end.js 的 run_aftertrain 在 EVENTEND 链
 * **之后**调用，#44 固定的顺序）做两件事：
 *   1. 对调教列里的每个角色，把 gotjuel 的**每一个键**加进 juel
 *      （`Object.entries(data.gotjuel[e])` 全键遍历）；
 *   2. 删掉调教域表（palam/gotjuel/tflag/ex/source/delta…）。
 *
 * 定案（#875，与 #874 的 palam/delta 同型）：珠的加算与清零归引擎。本模块
 * 只写 gotjuel——梯子的收益、否定抵消与能力提升的消费都落在这张表上（抵消
 * 与消费是负值）——渲染与判定读「结算后的值」＝ juel + gotjuel
 * （utils/train-settle.js 的 juel_settled）。引擎 endTrain 的加算是唯一
 * 结算点；本模块不再当场写 juel，也不再清零 gotjuel。手工再做一次就是
 * 双重累加。#461 漏清 delta 时出过同性质的问题。
 *
 * gotjuel 的写者：本模块（梯子收益与否定抵消）、ablup.js 的 pay 与
 * ability-check.js 的否定减半（能力提升的消费与减半，窗口内写 gotjuel）、
 * 自动调教路径的清零（ere/system/train/autotrain.js）与 train-end.js 的
 * defer_train_death（死亡清零，#782——死亡目标不获珠）**——后续工单不得
 * 绕过：erauma 式的逐回合 gotjuel 累积不适用，结算模型是一次性的
 * PALAM→珠换算。
 *
 * 两处有意为之的可证偏离（勿「修回去」）：
 *   - GOTJUEL:3 = GET_JUEL（润滑）是**死存储**：写入后全库无读者
 *     （加算循环跳过 3，显示表不出现润滑），引擎侧却会把非零的
 *     gotjuel:3 加进 juel:3、令 juel:3 出现无人读的增量——这笔写不落。
 *   - 相殺的随机抽取无引擎 API，默认在「本组内值 > 0 的池」里均匀抽
 *     （Math.random）；随机源以参数注入（juel_check_main /
 *     offset_negative_group 的 rng 形参，返回值 = 候选池序号整数），
 *     供测试固定住相殺的逐步数值，生产路径不传参。
 */

const era = require('#/era-electron');
const { check_sellassiable } = require('#/system/stronghold/sale');
const { yokubo_up_check } = require('#/system/train/ability-check');
const {
  ablup0,
  ablup1,
  ablup2,
  ablup3,
  ablup4,
  ablup10,
  ablup11,
  ablup12,
  ablup13,
  ablup14,
  ablup15,
  ablup16,
  ablup17,
  ablup20,
  ablup21,
  ablup22,
  ablup23,
  ablup30,
  ablup31,
  ablup32,
  ablup33,
  ablup37,
  ablup39,
  ablup40,
  ablup99,
  ablup100,
  auto_ablup,
  HANDLER_QUIET,
} = require('#/system/train/ablup');
const { check_specialskil } = require('#/system/train/get-specialtalent'); // #565 起接入
const { show_info_exp } = require('#/system/train/info-exp-screen');
const {
  ABLUP_END_KEY,
  show_ablup_select,
  show_juel,
} = require('#/system/train/ablup-screen');
const era_flag = require('#/era-utils/era-flag');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const { juel_settled } = require('#/utils/train-settle');
const { NBSP, pad_left } = require('#/utils/display-width'); // #577：对齐补位 NBSP 化
const { LIGHT_SALMON } = require('#/data/page-const');
const { PALAMLV } = require('#/data/palam-level-const');
const { SETTING_BIT } = require('#/data/setting-const');
const { default_rand } = require('#/utils/numeric');

/**
 * ABLUPxx 是 run_juel_check 输入分发的全部目标。ABLUP_IDS 是
 * 「引擎认得这个编号」的完整清单，与实现状态无关——测试按它核对
 * ABLUP_HANDLERS 的键一一对应（不缺号、不多号）。
 */
const ABLUP_IDS = [
  0, 1, 2, 3, 4, 10, 11, 12, 13, 14, 15, 16, 17, 20, 21, 22, 23, 30, 31, 32, 33,
  37, 39, 40, 99, 100,
];

/**
 * ABLUP_IDS 中已实现真身的编号（issue #464：编号 0～4；issue #465：
 * 编号 10～17；issue #466：编号 20～23、30～33——Abl.yml 对这些编号
 * 都有名字条目，菜单选得中，全部接入）。
 * ablup5～9 的规则本体也已实现（ere/system/train/ablup.js），但 Abl.yml/
 * Abl.csv 没有编号 5～9 的名字条目，没有任何菜单能选中它们，因此不
 * 接入本表——接入即意味着玩家能选中一个引擎认不出名字的能力。
 */
const ABLUP_HANDLERS = {
  0: ablup0,
  1: ablup1,
  2: ablup2,
  3: ablup3,
  4: ablup4,
  10: ablup10,
  11: ablup11,
  12: ablup12,
  13: ablup13,
  14: ablup14,
  15: ablup15,
  16: ablup16,
  17: ablup17,
  20: ablup20,
  21: ablup21,
  22: ablup22,
  23: ablup23,
  30: ablup30,
  31: ablup31,
  32: ablup32,
  33: ablup33,
  37: ablup37,
  39: ablup39,
  40: ablup40,
  99: ablup99,
  100: ablup100,
};

// 獲得珠の梯子：PALAM 低于上界时得对应珠。乘数（×3 / ×2）是固定
// 规则（PALAMLV:1*3 = 300 等）；梯子外（≥ PALAMLV:9）保底 12000
const GAIN_LADDER = [
  [PALAMLV[1], 0],
  [PALAMLV[1] * 3, 1],
  [PALAMLV[2], 2],
  [PALAMLV[2] * 3, 10],
  [PALAMLV[3], 20],
  [PALAMLV[3] * 2, 100],
  [PALAMLV[4], 200],
  [PALAMLV[5], 1000],
  [PALAMLV[6], 2000],
  [PALAMLV[7], 3000],
  [PALAMLV[8], 5000],
  [PALAMLV[9], 8000],
];
const GAIN_MAX = 12000;

// 色名 → CSS hex（颜色片段直通渲染层，page-train 的
// #ff1493/#87cefa 先例）：SkyBlue → 三个读数列，LightSalmon → 抵消列
const SKY_BLUE = '#87cefa';

/**
 * figure_indent：数字的 8 位右对齐缩进——按数量级逐档补空格
 * （< 10^7 共 7 档），等价 padStart(8)。
 * @param {number} n
 * @returns {string}
 */
const figure_indent = (n) => pad_left(String(n), 8);

/**
 * 参数值 → 獲得珠的梯子判定。
 * @param {number} value PALAM 当前值
 * @returns {number} GET_JUEL
 */
function palam_to_gain(value) {
  for (const [threshold, gain] of GAIN_LADDER) {
    if (value < threshold) {
      return gain;
    }
  }
  return GAIN_MAX;
}

/**
 * getbit：64 位按位取位。JS 位运算是 32 位、高位会回绕，
 * 改用除法取位（flag 位域是正整数）。
 * @param {number} value
 * @param {number} bit
 * @returns {boolean}
 */
function getbit(value, bit) {
  return Math.floor((value || 0) / 2 ** bit) % 2 === 1;
}

/**
 * 否定の珠による相殺。
 *
 * 两组池子（恭顺 4/欲情 5/屈服 6 与 耻情 8/苦痛 9/恐怖 10）各跑同一个
 * 循环：每轮从**本组内值 > 0 的池**里随机挑一个，扣 min(否定余量的一半,
 * 该池结算后的值)——否定余量取半为 0 且未清零时改扣 1；直到否定清零或该
 * 组池子全空。习得（juel:7）与两组之外的项目不参与抵消。
 *
 * 候选集按每轮的实际值重算，抽到的池必定扣得动（take 至少 1，否定余量
 * 每轮下降），循环因此必然收敛。若候选集里带上空池，抽中空池那一轮
 * take 被钳成 0、两笔 `-= 0` 不改变任何值，循环条件也不变，只能碰运气等
 * 下一次抽到非空池——最小世界或注入定值随机源的测试会原地空转（#959）。
 *
 * **扣减写进 gotjuel（负值），不写 juel**：#875 起引擎 endTrain 的
 * `juel += gotjuel` 是唯一结算点。池值与否定余量都读 juel_settled
 * （juel + gotjuel），所以抵消的落账与当场写 juel 时逐值相同。
 *
 * **有意偏离：循环体语义上是 do-while（先跑一遍再判条件），此处写成
 * while。** do-while 在「否定已清零」或「该组池子全空」时仍会跑那一遍：
 * 前者会从某个池子里多扣 1（余量为 0 时 `take` 被提到 1），后者没有候选
 * 可抽。两种都不该发生，所以让循环条件先判、出口只有一个。
 *
 * 另：`take === 0 → take = 1` 这条最小扣减量不是排版细节，是**循环的终止
 * 条件**——去掉它，否定余量为 1 时永远扣 0，循环不退出（验收实测：整个
 * 测试文件挂死）。
 *
 * @param {number} cid 调教目标
 * @param {number[]} pools 参与抵消的 juel 序号组（长度 3，随机三选一）
 * @param {() => number} [rng] 候选池序号的随机源（候选集 = 本组内值 > 0 的
 *   池，须返回 [0, 候选数) 的整数；默认在候选集内均匀抽取，测试注入定值序）
 */
function offset_negative_group(cid, pools, rng) {
  const negative = () => juel_settled(cid, 100);
  const pool_value = (id) => juel_settled(cid, id);
  // 循环条件：JUEL:100 > 0 && (组内三池之和) > 0
  while (
    negative() > 0 &&
    pools.reduce((sum, id) => sum + pool_value(id), 0) > 0
  ) {
    // 候选池每轮按实际值重算：池子扣空后自动退出候选集，抽到的池总扣得动
    const candidates = pools.filter((id) => pool_value(id) > 0);
    const pick = candidates[rng ? rng() : default_rand(candidates.length)];
    let take = Math.floor(negative() / 2); // 扣减量 = JUEL:100 / 2
    if (take === 0) {
      take = 1; // 否定未清零时至少扣 1
    }
    if (pool_value(pick) < take) {
      take = pool_value(pick); // 池子里不够就整池扣走
    }
    EraChara.get(cid).gotjewel.add(pick, -take);
    EraChara.get(cid).gotjewel.add(100, -take);
  }
}

/**
 * 结算表的行渲染。
 *
 * 基础行（0/1/2/3/7/12）：`XX点数：( 上次值 + 本次增量 )            = 结果`
 * ——阴核/私处/肛门/乳房(14)/习得/癖好(15)，无抵消列。抵消行（4/5/6/8/9/
 * 10/11）：`XX点数：( 上次值 + 本次增量 ) - 抵消量 = 结果`——上次值与
 * 抵消量读相殺前记进 TFLAG 的快照（51-53/55-57/58），结果读相殺后的
 * 「结算后的值」＝ juel + gotjuel（#875：juel 本身要到引擎 endTrain 才
 * 加算，抵消与消费都记在 gotjuel 的负值里）。行尾竖线是每行的固定终止符。
 *
 * @param {number} cid 调教目标
 * @param {number} row 行号 0-12（结算表自上而下的第 N 行）
 */
function render_settlement_row(cid, row) {
  if (row <= 3 || row === 7 || row === 12) {
    // 基础行。行号 → juel 序号（3→乳房 14、12→癖好 15）
    const idx = row === 3 ? 14 : row === 12 ? 15 : row;
    // 癖好行读 CSTR:7（自定义癖好名，未定制/为空显示「癖好」）
    const fetish = EraChara.get(cid).cstr.get(7);
    const label =
      row === 12
        ? `${fetish || '癖好'}点数：(`
        : `${era.get(`palamname:${idx}`)}点数：(`;
    const got = EraChara.get(cid).gotjewel.get(idx);
    const now = juel_settled(cid, idx);
    era.print([
      { content: label },
      { content: figure_indent(now - got), color: SKY_BLUE },
      { content: ' + ' }, // 纯文本、不着色
      { content: figure_indent(got), color: SKY_BLUE },
      { content: `)${NBSP.repeat(12)}= ` },
      { content: figure_indent(now), color: SKY_BLUE },
      { content: '|' },
    ]);
    return;
  }
  // 抵消行。行号 11 → TFLAG:58/否定 juel:100；
  // 其余 4/5/6/8/9/10 → TFLAG:(行号+47)/同名 juel
  const record = row === 11 ? 58 : row + 47;
  const idx = row === 11 ? 100 : row;
  const tflag = era_tflag.get(record);
  // 本次增量 = 相殺前快照 - 相殺前的 juel 本身；抵消后的 gotjuel 已含负的
  // 抵消量，不能拿它当「本次增量」显示
  const raw = EraChara.get(cid).jewel.get(idx);
  const got = tflag - raw;
  const now = juel_settled(cid, idx);
  era.print([
    { content: `${era.get(`palamname:${idx}`)}点数：(` },
    { content: figure_indent(tflag - got), color: SKY_BLUE },
    { content: ' + ' },
    { content: figure_indent(got), color: SKY_BLUE },
    { content: ') - ' },
    { content: figure_indent(tflag - now), color: LIGHT_SALMON },
    { content: ' = ' },
    { content: figure_indent(now), color: SKY_BLUE },
    { content: '|' },
  ]);
}

/**
 * juel_check_main：结算本体——梯子→TFLAG 快照→相殺→结算表。
 * 全程只写 gotjuel（收益为正、抵消为负），juel 由引擎 endTrain 加算并
 * 清零 gotjuel（职责划分见文件头）。
 *
 * @param {number} cid 调教目标
 * @param {() => number} [rng] 相殺的随机源（返回池序号整数；
 *   缺省时均匀三选一，测试注入定值序）
 * @returns {number} 0（调用方不读）
 */
function juel_check_main(cid, rng) {
  // 参数 0-15 逐项过梯子 → GOTJUEL 配分
  for (let count = 0; count <= 15; count += 1) {
    const gain = palam_to_gain(EraChara.get(cid).param.get(count));
    if (count === 0) {
      // 阴核 + EX:0（阴蒂绝顶）× 1000
      EraChara.get(cid).gotjewel.set(
        0,
        gain + EraChara.get(cid).ex.get(0) * 1000,
      );
    } else if (count === 1) {
      // 私处 + EX:1（私处绝顶）
      EraChara.get(cid).gotjewel.set(
        1,
        gain + EraChara.get(cid).ex.get(1) * 1000,
      );
    } else if (count === 2) {
      // 肛门 + EX:2（肛门绝顶）
      EraChara.get(cid).gotjewel.set(
        2,
        gain + EraChara.get(cid).ex.get(2) * 1000,
      );
    } else if (count === 14) {
      // 乳房 + EX:3（乳房绝顶）
      EraChara.get(cid).gotjewel.set(
        14,
        gain + EraChara.get(cid).ex.get(3) * 1000,
      );
    } else if (count === 15) {
      // 局部 + EX:4（癖好绝顶）。Exp.yml 无 id 4，ex:4 读得 undefined
      // → 加成 0；癖好绝顶的落点随癖好调教工单
      EraChara.get(cid).gotjewel.set(
        15,
        gain + EraChara.get(cid).ex.get(4) * 1000,
      );
    } else if (count < 11) {
      // 3-10 原样落珠（3 润滑是死存储不落，见文件头）
      if (count !== 3) {
        EraChara.get(cid).gotjewel.set(count, gain);
      }
    } else {
      // 11 反感 / 12 不快 / 13 抑郁 → 汇入否定（GOTJUEL:100 +=）
      EraChara.get(cid).gotjewel.add(100, gain);
    }
  }

  // 相殺前の珠を TFLAG:51-58 に記录（渲染的「上次值/抵消量」快照；#875 起
  // 这份快照就是「已含本次增量」的结算后值，即 juel + gotjuel）
  for (let count = 0; count <= 6; count += 1) {
    if (count === 3) {
      continue;
    }
    era_tflag.set(count + 51, juel_settled(cid, count + 4));
  }
  era_tflag.set(58, juel_settled(cid, 100));

  // 否定の珠による相殺（两个循环同构，参数化）：扣减写进 gotjuel 的负值
  offset_negative_group(cid, [4, 5, 6], rng); // 恭顺/欲情/屈服
  offset_negative_group(cid, [8, 9, 10], rng); // 耻情/苦痛/恐怖

  // 结算表头
  era.drawLine();
  const cancelled_total = era_tflag.get(58);
  era.print(
    `调教结果：${cancelled_total > 0 ? `否定点数${cancelled_total}个抵消。` : ''}`,
  ); // （无抵消时只有前缀）
  // 上一条输出与横线之间没有空行——不补 println（#595）
  era.drawLine();

  // 结算表 13 行
  for (let row = 0; row <= 12; row += 1) {
    render_settlement_row(cid, row);
  }
  era.drawLine();
  era.print('以上的点数变化了。');

  // 不在这里清零 gotjuel：引擎 endTrain 在删除调教域表之前逐键加算，
  // 那是唯一结算点（#875；手工清零会让本次增量整段丢失）
  return 0;
}

/**
 * run_juel_check：结算 + 能力值提高的交互循环。
 *
 * 输入循环以 for(;;) + 输入分发表达（先例 page-select-target）。
 * 循环内目标恒为进调教的那位（循环中无切换路径）。
 *
 * @returns {Promise<void>}（返回值无人读，不镜像）
 */
async function run_juel_check() {
  const target = era_flag.target;

  juel_check_main(target);
  await era.waitAnyKey();

  for (;;) {
    era.drawLine();
    show_info_exp(target);
    show_juel(target);
    // 自动升级点数（FLAG:5 位 35 置位时）：不进交互，直接收尾；
    // 三次 auto_ablup（目标 / 助手 assi>0 / 魔王）自 #467 起调真身
    // （ere/system/train/ablup.js 的 auto_ablup）
    if (getbit(era_flag.game_settings, SETTING_BIT.AUTO_PROMOTE)) {
      // auto_ablup 三连：目标 → 助手（仅 assi > 0）→ 魔王
      await auto_ablup();
      if ((era_flag.assi || 0) > 0) {
        await auto_ablup(era_flag.assi);
      }
      await auto_ablup(0); // 魔王恒为角色 0
      break;
    }
    await show_ablup_select(target); // `*` 标记要看 decide_ablup 的结果，故 await

    const result = await era.input(); // INPUT
    if (result === ABLUP_END_KEY) {
      break; // 能力值提高结束
    }
    if (result in ABLUP_HANDLERS) {
      await ABLUP_HANDLERS[result](target); // 各能力分支（issue #464）
    }
    // 其余输入无分支命中 → 重绘再来
  }

  // 收尾三查，全数真身（check_specialskil 自 #565 接入）
  yokubo_up_check(target);
  await check_sellassiable(target);
  // check_specialskil(target, 1)（#565 起真身 ere/system/train/get-specialtalent.js；
  // 实参 1 = SEIIN——强制精饮绝顶次数超阈值时的档位判定用）
  await check_specialskil(target, 1);
}

module.exports = {
  ABLUP_IDS,
  ABLUP_HANDLERS,
  HANDLER_QUIET,
  juel_check_main,
  offset_negative_group,
  palam_to_gain,
  run_juel_check,
};
