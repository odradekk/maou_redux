/**
 * @file 调教中装备状态两段（show_equip_1 / show_equip_2）。
 *
 * 两段都读 TEQUIP/TFLAG（调教域的装备位），整行粉色（0xff1493）
 * ——ere 侧以片段 color 承载（chara-bars.js 与 page-train.js 同款）。
 *
 * #174 的归属勘误在这里兑现：这两段显示的
 * 是**调教装备**（TEQUIP）而不是装备域的武器/戒指（CONTEXT.md 的两套
 * 「装备」不同物），所以它们归调教域、不归装备票。两个运行时占位
 * （page-train.js 的调用点）随那张工单换真身。
 *
 * 排版依据同 chara-info-abl-mark.js 文件头：命令名后的第一个空格是分隔符，
 * `PRINT  [野外ＰＬＡＹ中]` 对应输出一个前导空格。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const era_flag = require('#/era-utils/era-flag');
const { monster_name } = require('#/system/dungeon/monster-data');
const {
  BATTLE_COLUMN,
  battle_column,
} = require('#/system/dungeon/battle-state');
const { chara_callname } = require('#/utils/callname-utils');

/** 两段统一的粉色（0xff1493）→ 渲染层 CSS 色串 */
const EQUIP_COLOR = '#ff1493';

/** 配下列（列号 3）的怪物番号备用访问器（monster_data 写这一列） */
function minion_id() {
  return battle_column(BATTLE_COLUMN.MINION_A).id;
}

/**
 * show_equip_2：特殊 PLAY 状态的粉色一行。
 *
 * 九个位按既有顺序：53 摄影 / 54 野外 / 57 大镜子 / 58 浴室 / 59 新妻 /
 * 88 使役魔兽 / 89 兽奸 / 90 触手召唤 / 55 死斗场。
 *
 * @param {number} cid 角色 ID
 */
function show_equip_2(cid) {
  const t = (index) => EraChara.get(cid).tequip.get(index) || 0;
  const line = [];
  const push = (text) => line.push({ content: text, color: EQUIP_COLOR });

  if (t(53)) {
    // 剩余次数 = 10 + 4 * CFLAG:499 - CFLAG:491 + 1
    const remaining =
      10 +
      4 * (EraChara.get(cid).cflag.get(499) || 0) -
      (EraChara.get(cid).cflag.get(491) || 0) +
      1;
    push(`[摄影中(剩${remaining}次)]`);
  }
  if (t(54)) push(' [野外ＰＬＡＹ中]');
  if (t(57)) push(' [羞耻（大镜子）ＰＬＡＹ中]');
  if (t(58)) push(' [浴室ＰＬＡＹ中]');
  if (t(59)) push(' [新妻ＰＬＡＹ中]');
  if (t(88)) {
    // 使役魔兽（名字经 monster_data 落进 E:300）
    push(' [使役魔兽ＰＬＡＹ中（');
    line.push({ content: monster_name(minion_id()), color: EQUIP_COLOR });
    push('）]');
  }
  if (t(89)) push(' [兽奸ＰＬＡＹ中]');
  if (t(90)) push(' [触手召唤中]');
  if (t(55)) push(' [死斗场决斗中]');
  push(' '); // （两个空格减掉分隔符那 1 格）
  era.print(line);
}

/** show_equip_1 的「使用中」头行检查位（全部 OR 项） */
const EQUIP_1_HEAD_BITS = [
  11, 13, 14, 15, 16, 17, 18, 19, 21, 22, 43, 44, 45, 46, 47, 48, 49, 98,
];

/**
 * 触手替换名（六组「位与 TEQUIP:90 同时成立用触手名，否则用常态名」）
 * ——位号 → [触手写法, 常态写法]。
 */
const EQUIP_1_PAIRS = [
  { bit: 11, tentacle: '[触手插入]', normal: '[蠕虫]' },
  { bit: 13, tentacle: '[触手肛门插入]', normal: '[肛门虫]' },
  { bit: 14, tentacle: '[触手蹂躏阴蒂]', normal: '[阴蒂夹]' },
  { bit: 15, tentacle: '[触手蹂躏乳头]', normal: '[乳头夹]' },
  { bit: 16, tentacle: '[触手榨乳]', normal: '[榨乳器]' },
  { bit: 17, tentacle: '[触手蹂躏阴茎]', normal: '[飞机杯]' },
  { bit: 44, tentacle: '[触手束缚]', normal: '[绳子束缚]' },
  { bit: 46, tentacle: '[触手灌肠]', normal: '[灌肠＋肛门塞]' },
];

/** 单一写法的位（位测试组，顺序即输出顺序） */
const EQUIP_1_SINGLES = [
  { bit: 21, text: '[媚药效果发挥中]' },
  { bit: 22, text: '[利尿剂效果发挥中]' },
];
const EQUIP_1_TAIL_SINGLES = [
  { bit: 98, text: '[触手口辱]' },
  { bit: 43, text: '[眼罩]' },
  { bit: 45, text: '[口塞]' },
  { bit: 18, text: '[淋浴]' },
  { bit: 19, text: '[肛珠]' },
  { bit: 49, text: '[肛门电极]' },
];

/**
 * show_equip_1：调教中使用中道具的粉色一行。
 *
 * 头行「使用中(名字)」只在十八个装备位或 TFLAG:60 / TFLAG:899 任一命中时
 * 出现（一条长 OR），整段也在同一个检查里——全不命中时什么都不打。
 *
 * @param {number} cid 角色 ID
 */
function show_equip_1(cid) {
  const t = (index) => EraChara.get(cid).tequip.get(index) || 0;
  const tflag = (index) => era_tflag.get(index) || 0;
  const active =
    EQUIP_1_HEAD_BITS.some((bit) => t(bit) !== 0) ||
    tflag(60) !== 0 ||
    tflag(899) >= 1;
  if (!active) {
    return; // 检查不成立：整段（含头行）都不出
  }

  const line = [];
  const push = (text) => line.push({ content: text, color: EQUIP_COLOR });
  // 头行在染色之前，是默认色；其后整段才是粉色
  line.push({ content: `使用中(${chara_callname(cid)}) ` });
  for (const { bit, text } of EQUIP_1_SINGLES) {
    if (t(bit)) push(` ${text}`);
  }
  for (const { bit, tentacle, normal } of EQUIP_1_PAIRS) {
    // 触手写法优先（TEQUIP:90 与位同时成立）
    if (t(bit) && t(90)) push(` ${tentacle}`);
    else if (t(bit)) push(` ${normal}`);
  }
  for (const { bit, text } of EQUIP_1_TAIL_SINGLES) {
    if (t(bit)) push(` ${text}`);
  }
  // 插入中（TFLAG:60 == 1 且上次指令不是 56）
  if (tflag(60) === 1 && era_flag.prevcom !== 56) push(' [插入中]');
  // 失神中
  if (tflag(899) >= 1) push(' [失神中]');
  push(' '); // （两个空格减掉分隔符那 1 格）
  era.print(line);
}

module.exports = { EQUIP_COLOR, show_equip_1, show_equip_2 };
