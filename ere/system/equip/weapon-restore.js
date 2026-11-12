/**
 * @file 装备复原（攻击/防御力的再计算）：weapon_restore。
 *
 * 攻击/防御的「装备效果（7/8）加成」在本函数结算、不在回合结算里做
 * （turnend-settle.js 的对应段说明）。除攻/防/体力三项外全部只读。
 */

'use strict';

const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');
const { equip_check } = require('#/system/equip/equip-check');

/**
 * weapon_restore：按装备效果与素质重算角色的攻击力/防御力，铁壁
 * （TALENT:249）低气力时另回体力。
 *
 * 写序保持逐步赋值、中间写不合并——回合结算的全量写入断言按
 * 此序核对。
 *
 * @param {number} cid 角色
 */
function weapon_restore(cid) {
  // 装备効果（W:8 = 2 装備強化）：攻/防 = 基础值 × (RESULT + 10) / 10
  const power = equip_check(cid, 2) + 10;
  EraChara.get(cid).cflag.attack = EraChara.get(cid).cflag.base_attack * power;
  EraChara.get(cid).cflag.attack = Math.floor(
    EraChara.get(cid).cflag.attack / 10,
  );
  EraChara.get(cid).cflag.defense =
    EraChara.get(cid).cflag.base_defense * power;
  EraChara.get(cid).cflag.defense = Math.floor(
    EraChara.get(cid).cflag.defense / 10,
  );

  // 鉄壁（TALENT:249）：气力 < 40% 时按等级加成并回体力
  if (
    Math.floor(
      (EraChara.get(cid).base.willpower * 100) /
        EraChara.get(cid).maxbase.willpower,
    ) < 40 &&
    EraChara.get(cid).talent.iron_wall
  ) {
    const level = EraChara.get(cid).cflag.level;
    EraChara.get(cid).cflag.attack += level;
    EraChara.get(cid).cflag.defense += level;
    EraChara.get(cid).base.stamina += level * 10;
    if (EraChara.get(cid).base.stamina > EraChara.get(cid).maxbase.stamina) {
      EraChara.get(cid).base.stamina = EraChara.get(cid).maxbase.stamina;
    }
  }

  // 装备効果（W:8 = 11 装備劣化）：攻/防 ÷ (RESULT + 1)
  const decay = equip_check(cid, 11) + 1;
  EraChara.get(cid).cflag.attack = Math.floor(
    EraChara.get(cid).cflag.attack / decay,
  );
  EraChara.get(cid).cflag.defense = Math.floor(
    EraChara.get(cid).cflag.defense / decay,
  );

  // 装备効果（W:8 = 7 攻撃変動）：攻 += RESULT * 10
  const atk_up = equip_check(cid, 7);
  if (atk_up > 0) {
    EraChara.get(cid).cflag.attack += atk_up * 10;
  }

  // 装备効果（W:8 = 8 防御変動）：防 += RESULT * 10
  const def_up = equip_check(cid, 8);
  if (def_up > 0) {
    EraChara.get(cid).cflag.defense += def_up * 10;
  }

  // 勲章による上位職（EXP:81 勲章数）
  if (EraChara.get(cid).talent.demon_general) {
    // 魔界将军：攻击偏重
    EraChara.get(cid).cflag.attack += EraChara.get(cid).exp.medal_exp * 2;
    EraChara.get(cid).cflag.defense += EraChara.get(cid).exp.medal_exp;
  } else if (EraChara.get(cid).talent.sorcerer_priest) {
    // 魔导神官：防御偏重
    EraChara.get(cid).cflag.attack += EraChara.get(cid).exp.medal_exp;
    EraChara.get(cid).cflag.defense += EraChara.get(cid).exp.medal_exp * 2;
  }

  // 人狼（TALENT:314 == 2）满月（DAY:2 = 14-16）：攻/防 ×10
  if (
    EraChara.get(cid).talent.race === 2 &&
    era_flag.date >= 14 &&
    era_flag.date <= 16
  ) {
    EraChara.get(cid).cflag.attack *= 10;
    EraChara.get(cid).cflag.defense *= 10;
  }
}

module.exports = { weapon_restore };
