/**
 * @file 装备复原（攻击/防御力的再计算）：weapon_restore。
 *
 * 攻击/防御的「装备效果（7/8）加成」在本函数结算、不在回合结算里做
 * （turnend-settle.js 的对应段说明）。cflag:11/12 属主 dungeon、
 * base:0 同（跨域写走门面）；cflag:9/13/14、talent、exp、maxbase 只读。
 */

'use strict';

const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');
const { equip_check } = require('#/system/equip/equip-check');
const { EQUIP_EFFECT } = require('#/data/equip-const');

/**
 * weapon_restore：按装备效果与素质重算角色的攻击力/防御力
 * （CFLAG:11/12），铁壁（TALENT:249）低气力时另回体力。
 *
 * 写序保持逐步赋值、中间写不合并——回合结算的全量写入断言按
 * 此序核对。
 *
 * @param {number} cid 角色
 */
function weapon_restore(cid) {
  // 装备効果（W:8 = 2 装備強化）：攻/防 = 基础值 × (RESULT + 10) / 10
  const power = equip_check(cid, EQUIP_EFFECT.ENHANCE) + 10;
  EraChara.get(cid).cflag.set(11, EraChara.get(cid).cflag.get(13) * power); // CFLAG:A:13 基础攻击
  EraChara.get(cid).cflag.set(
    11,
    Math.floor(EraChara.get(cid).cflag.get(11) / 10),
  );
  EraChara.get(cid).cflag.set(12, EraChara.get(cid).cflag.get(14) * power); // CFLAG:A:14 基础防御
  EraChara.get(cid).cflag.set(
    12,
    Math.floor(EraChara.get(cid).cflag.get(12) / 10),
  );

  // 鉄壁（TALENT:249）：气力 < 40% 时按等级（CFLAG:9）加成并回体力
  if (
    Math.floor(
      (EraChara.get(cid).base.get(1) * 100) / EraChara.get(cid).maxbase.get(1),
    ) < 40 &&
    EraChara.get(cid).talent.get(249)
  ) {
    const level = EraChara.get(cid).cflag.get(9); // CFLAG:A:9 等级
    EraChara.get(cid).cflag.set(11, EraChara.get(cid).cflag.get(11) + level);
    EraChara.get(cid).cflag.set(12, EraChara.get(cid).cflag.get(12) + level);
    EraChara.get(cid).base.set(0, EraChara.get(cid).base.get(0) + level * 10); // BASE:A:0 += CFLAG:A:9 * 10
    if (EraChara.get(cid).base.get(0) > EraChara.get(cid).maxbase.get(0)) {
      EraChara.get(cid).base.set(0, EraChara.get(cid).maxbase.get(0));
    }
  }

  // 装备効果（W:8 = 11 装備劣化）：攻/防 ÷ (RESULT + 1)
  const decay = equip_check(cid, EQUIP_EFFECT.DECAY) + 1;
  EraChara.get(cid).cflag.set(
    11,
    Math.floor(EraChara.get(cid).cflag.get(11) / decay),
  );
  EraChara.get(cid).cflag.set(
    12,
    Math.floor(EraChara.get(cid).cflag.get(12) / decay),
  );

  // 装备効果（W:8 = 7 攻撃変動）：攻 += RESULT * 10
  const atk_up = equip_check(cid, EQUIP_EFFECT.ATTACK_CHANGE);
  if (atk_up > 0) {
    EraChara.get(cid).cflag.set(
      11,
      EraChara.get(cid).cflag.get(11) + atk_up * 10,
    );
  }

  // 装备効果（W:8 = 8 防御変動）：防 += RESULT * 10
  const def_up = equip_check(cid, EQUIP_EFFECT.DEFENSE_CHANGE);
  if (def_up > 0) {
    EraChara.get(cid).cflag.set(
      12,
      EraChara.get(cid).cflag.get(12) + def_up * 10,
    );
  }

  // 勲章による上位職（EXP:81 勲章数）
  if (EraChara.get(cid).talent.get(210)) {
    // 魔界将军：攻击偏重
    EraChara.get(cid).cflag.set(
      11,
      EraChara.get(cid).cflag.get(11) + EraChara.get(cid).exp.get(81) * 2,
    );
    EraChara.get(cid).cflag.set(
      12,
      EraChara.get(cid).cflag.get(12) + EraChara.get(cid).exp.get(81),
    );
  } else if (EraChara.get(cid).talent.get(211)) {
    // 魔导神官：防御偏重
    EraChara.get(cid).cflag.set(
      11,
      EraChara.get(cid).cflag.get(11) + EraChara.get(cid).exp.get(81),
    );
    EraChara.get(cid).cflag.set(
      12,
      EraChara.get(cid).cflag.get(12) + EraChara.get(cid).exp.get(81) * 2,
    );
  }

  // 人狼（TALENT:314 == 2）满月（DAY:2 = 14-16）：攻/防 ×10
  if (
    EraChara.get(cid).talent.get(314) === 2 &&
    era_flag.date >= 14 &&
    era_flag.date <= 16
  ) {
    EraChara.get(cid).cflag.set(11, EraChara.get(cid).cflag.get(11) * 10);
    EraChara.get(cid).cflag.set(12, EraChara.get(cid).cflag.get(12) * 10);
  }
}

module.exports = { weapon_restore };
