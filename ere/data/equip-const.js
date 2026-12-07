/**
 * @file 装备效果号（W:8 = 效果）的命名表（issue #838）。
 *
 * 效果号是存档数据的一部分：`ere/data/equip-database-const.js` 的每行用它，
 * `ere/system/equip/equip-check.js` 的调用点按它比对 W:3。以前调用点全写裸
 * 数字（`equip_check(cid, 6)`），含义只写在注释里；这里按数据表的 21 个取值
 * 起名，取值本身不动。
 *
 * 强度为负时效果反向；0 = 无效果。
 */

const EQUIP_EFFECT = {
  NONE: 0, // 无
  DAMAGE_UP: 1, // 伤害增加
  ENHANCE: 2, // 装备强化
  SPEED_UP: 3, // 速度UP
  HP_HEAL: 4, // HP回复
  SPIRIT_HEAL: 5, // 气力回复
  EASY_FALL: 6, // 容易陷落
  ATTACK_CHANGE: 7, // 攻击变动
  DEFENSE_CHANGE: 8, // 防御变动
  DOMINATE: 9, // 支配
  EXP_UP: 10, // 经验值增加
  DECAY: 11, // 装备劣化
  SPEED_DOWN: 12, // 速度减少
  HP_SPIRIT_DOWN: 13, // HP·气力减少
  ATTACK_DEFENSE_DOWN: 14, // 攻击·防御减少
  BRAINWASH: 15, // 洗脑
  TRAP_AVOID: 16, // 陷阱回避
  INVASION_UP: 17, // 侵攻强化
  BARRIER: 18, // 结界
  INVASION_DOWN: 19, // 侵攻弱化&结界禁止
  TRAP_INDUCE: 20, // 陷阱诱发
};

module.exports = { EQUIP_EFFECT };
