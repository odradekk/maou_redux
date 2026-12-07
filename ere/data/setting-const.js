/**
 * @file FLAG:5（开局设置位图，devkit 名 `game_settings`）的位定义（issue #838）。
 *
 * 位含义与设置页（page-config.js）的开关一一对应；开局值 17179934119 由
 * event-first.js 写入。取值是存档格式的一部分，不动。
 *
 * 位 35/36 超出 JS 位运算的 32 位，读侧一律用除法/算术（见
 * page-usercom.js、autotrain.js 的注释）；SETTING_MASK 对这两位的值是
 * 2 ** 35 / 2 ** 36 的普通数，`&` 会把它们截断，读侧要用
 * `Math.floor(v / SETTING_MASK.X) % 2` 或保持原有的算术写法。
 */

/** 位号（设置页开关的位位置；page-config 的 getbit/invertbit 参数） */
const SETTING_BIT = {
  HERO_CONCEDED_LEWD: 0, // 勇者投降后的凌辱（许可）
  HERO_ENHANCE: 1, // 勇者强化
  PREGNANCY: 2, // 怀孕分娩机能
  HERO_AUTO_EXECUTION: 3, // 勇者自动处刑机能
  MONSTER_INTERCEPT_OFF: 4, // 怪物迎击（置位 = 关闭）
  SHOW_BATTLE_LOG: 5, // 显示战斗记录
  AUTO_TRAP_REFILL: 6, // 自动补充陷阱
  NTR: 7, // NTR 机能
  TALENT_GROUP: 8, // 素质分类显示
  BATTLE_LOG_SKIP: 9, // 战斗记录的 SKIP 中断
  PREGNANCY_INTERCEPT: 10, // 怀孕时的迎击・临月调教（许可）
  SELF_INTRO: 11, // 自我介绍式的角色信息
  SHOW_AGE: 12, // 显示角色的年龄
  RACE_AGE: 13, // 种族年龄设定
  SHOW_HUMAN_AGE: 14, // 显示换算人类年龄
  SHOW_SIZE: 15, // 显示三围
  ALLOW_MALE_ADVENTURER: 32, // 解除勇者登录限制
  NEW_EXPLORE: 33, // 新探索模式
  SHOW_ADVANCED_TRAIN: 34, // 显示高级调教指令的名称
  AUTO_PROMOTE: 35, // 自动提升角色能力
  AUTO_PROMOTE_MAIN_ONLY: 36, // 自动提升角色能力（仅主要）
};

/** 掩码（位号 n → 2 ** n）；位 32+ 的值超过 int32，只能用算术读 */
const SETTING_MASK = Object.fromEntries(
  Object.entries(SETTING_BIT).map(([name, bit]) => [name, 2 ** bit]),
);

module.exports = { SETTING_BIT, SETTING_MASK };
