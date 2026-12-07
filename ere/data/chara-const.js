/**
 * @file 角色域共用常量：角色数上限、素质编号、着衣位与穿环位（issue #838）。
 *
 * CFLAG:40 着衣位域与 CFLAG:7 穿环位域原先在两个模块里各写一套位常量
 * （system/train/com-cloth.js 与 page/components/chara-appearance.js），
 * 其余 train/event 模块直接写数字（`& 64`、`& 17`）。位值是存档格式的
 * 一部分——位含义改一次就要写读档补丁——所以取值一律不动，只把名字
 * 收到一处。
 *
 * 素质编号只收被多个模块共用的四个（淫乱/爱慕/扶她/男人）；只在一处用
 * 的素质号仍写在调用点旁边，免得这张表变成半份 yml。
 */

/** 已加入角色数上限（[120] 召唤与勇者生成的门槛） */
const MAX_CHARANUM = 90;

/** 素质编号（yml/Talent.yml） */
const TALENT = {
  LEWD: 76, // 淫乱
  IN_LOVE: 85, // 爱慕
  FUTANARI: 121, // 扶她
  MALE: 122, // 男人
};

/** CFLAG:40 着衣位域（1 内裤 2 胸罩 4 上装 8 裙 16 裤 64 特别服装） */
const CLOTH_BIT = {
  PANTY: 1,
  BRA: 2,
  UPPER: 4,
  SKIRT: 8,
  TROUSERS: 16,
  SPECIAL: 64,
};

/** CFLAG:40 的组合掩码（名字按「测哪些位」写，不按剧情口径） */
const CLOTH_MASK = {
  /** 内裤 + 胸罩：还穿着内衣 */
  PANTY_OR_BRA: CLOTH_BIT.PANTY | CLOTH_BIT.BRA,
  /** 内裤 + 裤：私处被遮住 */
  PANTY_OR_TROUSERS: CLOTH_BIT.PANTY | CLOTH_BIT.TROUSERS,
  /** 胸罩 + 上装：上半身有衣物 */
  BRA_OR_UPPER: CLOTH_BIT.BRA | CLOTH_BIT.UPPER,
  /** 上装 + 裙 + 裤：上身或下身有外衣（只剩内衣时的互补判定） */
  UPPER_OR_LOWER: CLOTH_BIT.UPPER | CLOTH_BIT.SKIRT | CLOTH_BIT.TROUSERS,
};

/** CFLAG:7 穿环位域 */
const PIERCING_BIT = {
  NIPPLE: 1, // 乳头
  NAVEL: 2, // 肚脐
  LABIA: 4, // 阴唇
  GENITAL: 8, // 阴茎（女体显示为阴蒂）
  TONGUE: 16, // 舌头
  LIP: 32, // 嘴唇
  NOSE: 64, // 鼻子
};

/** 穿环部位表：顺序即「被穿环了」一行的输出顺序 */
const PIERCING_BITS = [
  { bit: PIERCING_BIT.GENITAL, name: '阴茎' }, // （女体改称阴蒂）
  { bit: PIERCING_BIT.NOSE, name: '鼻子' },
  { bit: PIERCING_BIT.LIP, name: '嘴唇' },
  { bit: PIERCING_BIT.LABIA, name: '阴唇' },
  { bit: PIERCING_BIT.NIPPLE, name: '乳头' }, // （上半身有衣物时整段跳过）
  { bit: PIERCING_BIT.NAVEL, name: '肚脐' },
  { bit: PIERCING_BIT.TONGUE, name: '舌头' },
];

/** 全部穿环位（部位次序无关，只用于「有没有任何一枚」这类判定） */
const PIERCING_ALL_BITS = PIERCING_BITS.map(({ bit }) => bit);

module.exports = {
  CLOTH_BIT,
  CLOTH_MASK,
  MAX_CHARANUM,
  PIERCING_ALL_BITS,
  PIERCING_BIT,
  PIERCING_BITS,
  TALENT,
};
