/**
 * @file 战斗魔法（issue #343，阶段 5a L12）。
 *
 * 说明：
 *   - 全局 A/B 与 D:20 改为显式参数和 `move_ctx.d20`；B 在 type 1/2
 *     表示怪物列号，在 type 3/4 表示对手角色 ID。
 *   - 整数除法向零截断，所有可能非整除的算式统一走 idiv。
 *   - SAVESTR 无引擎通道，沿用战斗模块约定，以 callname 承载名字。
 *   - shield_magic 没有形参，却声明了私有 TARGET_TYPE；其初值恒 0，三个
 *     分支均不可达。这里保留这个行为，不把调用者的 target_type 偷渡进去。
 *   - sleep_magic 读取全局 Y，但两个调用点在施法前都没有为它
 *     建立本次语义；显式状态迁移后按数值默认值 0 保留其输出分支。它不影响数值。
 *   - teleport_magic 把 RAND:100 写进 CFLAG:B:3（公开自慰经验），
 *     虽与注释不符仍有意保留，并经 train 域门面写入。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');
const { chara_lv_check } = require('#/system/chara/chara-stats');
const { battle_column } = require('#/system/dungeon/battle-state');
const { default_rand, idiv_trunc } = require('#/utils/numeric');
const { SETTING_MASK } = require('#/data/setting-const');
const { chara_name } = require('#/utils/callname-utils');

function show_log() {
  return (era_flag.game_settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0;
}

function monster_name(column) {
  return era.get(`itemname:${battle_column(column).id}`) ?? '';
}

async function print_wait(text) {
  if (show_log()) {
    await era.printAndWait(text);
  }
}

function get_base(cid, index) {
  return EraChara.get(cid).base.get(index);
}

function set_base(cid, index, value) {
  EraChara.get(cid).base.set(index, value);
}

function add_base(cid, index, value) {
  set_base(cid, index, get_base(cid, index) + value);
}

function get_cflag(cid, index) {
  return EraChara.get(cid).cflag.get(index);
}

function get_exp(cid) {
  return EraChara.get(cid).exp.battle_exp;
}

function set_exp(cid, value) {
  EraChara.get(cid).exp.battle_exp = value;
}

function add_exp(cid, value) {
  set_exp(cid, get_exp(cid) + value);
}

function talent(cid, index) {
  return EraChara.get(cid).talent.get(index);
}

/** magic_damage_cap：等级差调整封顶，最低效果为 1。 */
function magic_damage_cap(chara_lv, enemy_lv, damage, dmg_cap) {
  let cap_bonus = chara_lv - enemy_lv;
  if (cap_bonus <= -100) {
    cap_bonus = -99;
  }
  dmg_cap = idiv_trunc(dmg_cap * (100 + cap_bonus), 100);
  if (damage > dmg_cap) {
    damage = dmg_cap;
  }
  return damage <= 0 ? 1 : damage;
}

/** magic_bonus_c_to_m：角色对怪物的种族、畏怖与 Boss 补正。 */
function magic_bonus_c_to_m(cid, damage, monster_head) {
  if (talent(cid, 314) === 1 || talent(cid, 314) === 7) {
    damage += idiv_trunc(damage, 2);
  }
  if (talent(cid, 244)) {
    damage += idiv_trunc(damage, 3);
  }
  if (talent(cid, 260)) {
    damage += idiv_trunc(damage, 5);
  }

  if (
    EraChara.get(cid).cflag.ravish_fear_monster ===
    battle_column(monster_head).id
  ) {
    const fear = EraChara.get(cid).cflag.ravish_fear_count;
    if (fear > 5) {
      era.print('凌辱的记忆历历在目……无法反抗！');
      damage = idiv_trunc(damage, 10);
    } else if (fear >= 0) {
      era.print('凌辱的记忆历历在目……');
      damage = idiv_trunc(damage * (6 - fear), 10);
    }
  }

  if (battle_column(monster_head).boss === 1) {
    damage = idiv_trunc(damage, 10);
    if (show_log()) {
      era.print('BOSS成功抵抗了魔法攻击！');
    }
  }
  return damage;
}

/** magic_bonus_m_to_c：怪物对角色的 Boss、耐性、减益与畏怖补正。 */
function magic_bonus_m_to_c(cid, damage, monster_head) {
  if (battle_column(monster_head).boss === 1) {
    damage += idiv_trunc(damage, 2);
    if (show_log()) {
      era.print('BOSS的强力魔法！');
    }
  }
  if (cid < 0) {
    return damage;
  }
  if (talent(cid, 257)) {
    damage -= idiv_trunc(damage, 3);
    if (show_log()) {
      era.print('魔法耐性！　');
    }
  }
  if (talent(cid, 253)) {
    damage -= idiv_trunc(damage, 5);
  }
  let debuff = get_cflag(cid, 682);
  if (debuff > 50) {
    damage += idiv_trunc(damage, 2);
    debuff -= idiv_trunc(debuff, 10) + 1;
    EraChara.get(cid).cflag.magic_damage_up_rate = debuff;
  } else if (debuff > 0) {
    damage = idiv_trunc(damage * (100 + debuff), 100);
    debuff -= idiv_trunc(debuff, 10) + 1;
    EraChara.get(cid).cflag.magic_damage_up_rate = debuff;
  }
  if (
    EraChara.get(cid).cflag.ravish_fear_monster ===
    battle_column(monster_head).id
  ) {
    const fear = EraChara.get(cid).cflag.ravish_fear_count;
    if (fear > 5) {
      era.print('凌辱的记忆历历在目……无法反抗！');
      damage *= 2;
    } else if (fear >= 0) {
      era.print('凌辱的记忆历历在目……');
      damage = idiv_trunc(damage * (6 + fear), 5);
    }
  }
  return damage;
}

/** magic_bonus_c_to_c：角色对角色的施法者种族、目标耐性与施法者减益补正。 */
function magic_bonus_c_to_c(cid, damage, defender) {
  if (talent(cid, 314) === 1 || talent(cid, 314) === 7) {
    damage += idiv_trunc(damage, 2);
  }
  if (talent(cid, 244)) {
    damage += idiv_trunc(damage, 3);
  }
  if (talent(cid, 260)) {
    damage += idiv_trunc(damage, 5);
  }
  if (defender >= 0) {
    if (talent(defender, 257)) {
      damage -= idiv_trunc(damage, 3);
      if (show_log()) {
        era.print('魔法耐性！　');
      }
    }
    // 检查的是施法者 CHARA，而非 DEF_CHARA。
    if (talent(cid, 253)) {
      damage -= idiv_trunc(damage, 5);
    }
    let debuff = get_cflag(cid, 682);
    if (debuff > 50) {
      damage += idiv_trunc(damage, 2);
      debuff -= idiv_trunc(debuff, 10) + 1;
      EraChara.get(cid).cflag.magic_damage_up_rate = debuff;
    } else if (debuff > 0) {
      damage = idiv_trunc(damage * (100 + debuff), 100);
      debuff -= idiv_trunc(debuff, 10) + 1;
      EraChara.get(cid).cflag.magic_damage_up_rate = debuff;
    }
  }
  return damage;
}

async function apply_magic_scatter(target_type, a, b) {
  const hp_damage = Math.min(get_cflag(a, 9) * 10 + 200, 600);
  const wp_damage = Math.min(get_cflag(a, 9) * 20 + 100, 600);
  const caster = target_type === 3 ? b : a;
  if (
    (target_type === 1 || target_type === 3 || target_type === 4) &&
    (get_cflag(caster, 503) & 2) !== 0
  ) {
    await print_wait('*魔力暴走了！*');
    add_base(caster, 0, -hp_damage);
    add_base(caster, 1, -wp_damage);
  }
}

/** magic_select：选择普通魔法。 */
async function magic_select(target_type, a, b, rand = default_rand) {
  if (
    ((target_type === 1 || target_type === 4) && !talent(a, 241)) ||
    (target_type === 3 && !talent(b, 241))
  ) {
    return 0;
  }
  await apply_magic_scatter(target_type, a, b);
  if (target_type === 2) {
    return battle_column(b).magic;
  }
  let magic_lv = 0;
  if (target_type === 1 || target_type === 4) {
    magic_lv = get_cflag(a, 9);
  } else if (target_type === 3) {
    magic_lv = get_cflag(b, 9);
  }
  magic_lv = Math.min(idiv_trunc(magic_lv, 3) + 2, 7);
  magic_lv = rand(magic_lv);
  return [0, 3, 2, 1, 4, 5, 5][magic_lv];
}

/** shaman_select：选择咒术。 */
async function shaman_select(target_type, a, b, rand = default_rand) {
  if (
    ((target_type === 1 || target_type === 4) && !talent(a, 250)) ||
    (target_type === 3 && !talent(b, 250))
  ) {
    return 0;
  }
  await apply_magic_scatter(target_type, a, b);
  if (target_type === 2) {
    return 0;
  }
  let magic_lv = 0;
  if (target_type === 1 || target_type === 4) {
    magic_lv = get_cflag(a, 9);
  } else if (target_type === 3) {
    magic_lv = get_cflag(b, 9);
  }
  magic_lv = Math.min(idiv_trunc(magic_lv, 3) + 2, 7);
  magic_lv = rand(magic_lv);
  return [0, 3, 7, 1, 8, 9, 9][magic_lv];
}

/** teleport_magic：重伤时脱离战斗。 */
async function teleport_magic(
  target_type,
  a,
  b,
  rand = default_rand,
  move_ctx = {},
) {
  if (target_type === 1 || target_type === 4) {
    let serious = get_base(a, 0) <= 600 ? 1 : 0;
    for (const index of [531, 532, 533]) {
      const member = get_cflag(a, index);
      if (member > 0 && get_base(member, 0) <= 600) {
        serious += 1;
      }
    }
    if (serious <= 0) {
      return 0;
    }
    await print_wait(`${chara_name(a)}在危机关头使出传送术脱离了！`);
    add_base(a, 1, -10);
    move_ctx.d20 = rand(100);
    return 999;
  }
  if (target_type === 2) {
    await print_wait(`怪物用传送把${chara_name(a)}送走了。`);
    move_ctx.d20 = rand(100);
    EraChara.get(a).cflag.lost_state = 1; // CFLAG:509 = 迷惑状态（dungeon 域）
    return 999;
  }
  if (target_type === 3) {
    if (get_base(b, 0) > 600) {
      return 0;
    }
    await print_wait(`${chara_name(b)}在危机关头使出传送术脱离了！`);
    add_base(b, 1, -10);
    EraChara.get(b).cflag.public_masturbation_exp = rand(100); // CFLAG:3
    return 999;
  }
  return 0;
}

/** sleep_magic：睡眠削减怪物攻击或角色攻击力。 */
async function sleep_magic(target_type, a, b, rand = default_rand) {
  let damage;
  if (target_type === 1) {
    await print_wait(`${chara_name(a)}咏唱了睡眠咒语！`);
    add_base(a, 1, -30);
    damage = magic_bonus_c_to_m(a, get_cflag(a, 9), b);
    damage -= idiv_trunc(battle_column(b).level, 5);
    damage = magic_damage_cap(
      get_cflag(a, 9),
      battle_column(b).level,
      damage,
      300,
    );
    const value = battle_column(b).attack - rand(damage);
    battle_column(b).attack = Math.max(0, value);
    if (value < 0) {
      await print_wait('怪物完全睡着了…');
    } else {
      await print_wait('咒语的效果消失了'); // Y 默认 0，文件头
    }
    return 0;
  }
  if (target_type === 2) {
    await print_wait(`${monster_name(b)}咏唱了睡眠咒语！`);
    damage = magic_bonus_m_to_c(a, battle_column(b).level + get_cflag(0, 9), b);
    damage = magic_damage_cap(
      battle_column(b).level,
      get_cflag(a, 9),
      damage,
      300,
    );
    const value = EraChara.get(a).cflag.attack - rand(damage);
    EraChara.get(a).cflag.attack = Math.max(0, value);
    await print_wait(value < 0 ? '勇者完全睡着了…' : '勇者还在沉睡…');
    return 0;
  }
  if (target_type !== 3 && target_type !== 4) {
    return 0;
  }
  const caster = target_type === 3 ? b : a;
  const defender = target_type === 3 ? a : b;
  await print_wait(`${chara_name(caster)}咏唱了睡眠咒语！！`);
  add_base(caster, 1, -30);
  damage = magic_bonus_c_to_c(caster, get_cflag(caster, 9), defender);
  damage = magic_damage_cap(
    get_cflag(caster, 9),
    get_cflag(defender, 9),
    damage,
    300,
  );
  const value = EraChara.get(defender).cflag.attack - rand(damage);
  EraChara.get(defender).cflag.attack = Math.max(0, value);
  if (value < 0) {
    await print_wait(target_type === 3 ? '奴隶完全睡着了…' : '勇者完全睡着了…');
  } else {
    await print_wait(target_type === 3 ? '奴隶还在沉睡…' : '咒语效果消失了');
  }
  return 0;
}

function kill_monsters(a, b, damage) {
  const kill_mons = idiv_trunc(damage, battle_column(b).defense);
  if (kill_mons > 0) {
    const killed = Math.min(kill_mons, battle_column(b).count);
    battle_column(b).count = battle_column(b).count - killed;
    add_exp(a, battle_column(b).level * killed);
    return killed;
  }
  return 0;
}

/** energy_bolt_magic：魔法箭。 */
async function energy_bolt_magic(target_type, a, b) {
  let damage;
  if (target_type === 1) {
    await print_wait(`${chara_name(a)}咏唱了魔法箭！`);
    add_base(a, 1, -15);
    damage = magic_bonus_c_to_m(a, get_cflag(a, 9) * 5, b);
    damage -= idiv_trunc(battle_column(b).level, 20);
    damage = magic_damage_cap(
      get_cflag(a, 9),
      battle_column(b).level,
      damage,
      600,
    );
    // 过量击杀按现存怪物数封顶（kill_monsters 内 min）：怪物数不跌破 0
    const killed = kill_monsters(a, b, damage);
    await print_wait(
      killed <= 0 ? '魔法箭好像完全没有效果' : `魔法箭贯穿了${killed}只怪物！`,
    );
    return 0;
  }
  if (target_type === 2) {
    await print_wait(`${monster_name(b)}咏唱了魔法箭！`);
    damage = magic_bonus_m_to_c(
      a,
      (battle_column(b).level + get_cflag(0, 9)) * 5,
      b,
    );
    add_base(a, 0, -damage);
    await print_wait(`魔法箭造成了${damage}伤害！`);
    return 0;
  }
  if (target_type !== 3 && target_type !== 4) {
    return 0;
  }
  const caster = target_type === 3 ? b : a;
  const defender = target_type === 3 ? a : b;
  await print_wait(`${chara_name(caster)}咏唱了魔法箭！`);
  add_base(caster, 1, -15);
  damage = magic_bonus_c_to_c(caster, get_cflag(caster, 9) * 5, defender);
  damage = magic_damage_cap(
    get_cflag(caster, 9),
    get_cflag(defender, 9),
    damage,
    600,
  );
  add_base(defender, 0, -damage);
  await print_wait(`魔法箭造成了${damage}伤害！`);
  return 0;
}

/** energy_drain_magic：吸取气力并回复体力。 */
async function energy_drain_magic(target_type, a, b) {
  let damage;
  if (target_type === 1) {
    await print_wait(`${chara_name(a)}咏唱了魔法吸收！`);
    add_base(a, 1, -30);
    damage = magic_bonus_c_to_m(a, get_cflag(a, 9) * 5, b);
    damage = magic_damage_cap(
      get_cflag(a, 9),
      battle_column(b).level,
      damage,
      500,
    );
    const killed = kill_monsters(a, b, damage);
    await print_wait(
      killed <= 0
        ? '魔法吸收好像完全没有效果'
        : `魔法吸取贯穿了${killed}只怪物！`,
    );
    add_base(a, 0, damage);
    await print_wait(`恢复了HP${damage}点！`);
    return 0;
  }
  if (target_type === 2) {
    await print_wait(`${monster_name(b)}咏唱了魔法吸取！`);
    damage = magic_bonus_m_to_c(
      a,
      (battle_column(b).level + get_cflag(0, 9)) * 5,
      b,
    );
    damage = magic_damage_cap(
      battle_column(b).level,
      get_cflag(a, 9),
      damage,
      500,
    );
    add_base(a, 1, -damage);
    await print_wait(`魔法吸取了${damage}气力！`);
    return 0;
  }
  if (target_type !== 3 && target_type !== 4) {
    return 0;
  }
  const caster = target_type === 3 ? b : a;
  const defender = target_type === 3 ? a : b;
  await print_wait(`${chara_name(caster)}咏唱了魔法吸取！`);
  add_base(caster, 1, -30);
  damage = magic_bonus_c_to_c(caster, get_cflag(caster, 9) * 5, defender);
  damage = magic_damage_cap(
    get_cflag(caster, 9),
    get_cflag(defender, 9),
    damage,
    500,
  );
  add_base(defender, 1, -damage);
  add_base(caster, 0, damage);
  await print_wait(`魔法吸取了${damage}气力！`);
  await print_wait(`恢复了HP${damage}点！`);
  return 0;
}

/** fireball_magic：火球术。 */
async function fireball_magic(target_type, a, b) {
  let damage;
  if (target_type === 1) {
    await print_wait(`${chara_name(a)}咏唱了火球术！`);
    add_base(a, 1, -40);
    damage = idiv_trunc(get_cflag(a, 9) * battle_column(b).count, 2);
    damage = magic_bonus_c_to_m(a, damage, b);
    damage = magic_damage_cap(
      get_cflag(a, 9),
      battle_column(b).level,
      damage,
      800,
    );
    const killed = kill_monsters(a, b, damage);
    await print_wait(
      killed <= 0 ? '火球术好像完全没有效果' : `火球术烧尽了${killed}只怪物！`,
    );
    return 0;
  }
  if (target_type === 2) {
    await print_wait(`${monster_name(b)}咏唱了火球术！`);
    damage = magic_bonus_m_to_c(
      a,
      (battle_column(b).level + get_cflag(0, 9)) * 10,
      b,
    );
    damage = magic_damage_cap(
      battle_column(b).level,
      get_cflag(a, 9),
      damage,
      800,
    );
    add_base(a, 0, -damage);
    await print_wait(`火球术对勇者造成了${damage}伤害！`);
    return 0;
  }
  if (target_type !== 3 && target_type !== 4) {
    return 0;
  }
  const caster = target_type === 3 ? b : a;
  const defender = target_type === 3 ? a : b;
  await print_wait(`${chara_name(caster)}咏唱了火球术！`);
  add_base(caster, 1, -40);
  damage = magic_bonus_c_to_c(caster, get_cflag(caster, 9) * 10, defender);
  damage = magic_damage_cap(
    get_cflag(caster, 9),
    get_cflag(defender, 9),
    damage,
    800,
  );
  add_base(defender, 0, -damage);
  await print_wait(
    `火球术对${target_type === 3 ? '奴隶' : '勇者'}造成了${damage}伤害！`,
  );
  return 0;
}

/** heal_magic：治疗角色队伍或增加怪物数量。 */
async function heal_magic(target_type, a, b) {
  let damage;
  if (target_type === 1 || target_type === 4) {
    let patient = 0;
    const candidates = [
      a,
      get_cflag(a, 531),
      get_cflag(a, 532),
      get_cflag(a, 533),
    ];
    for (const cid of candidates) {
      if (
        cid > 0 &&
        idiv_trunc(
          get_base(cid, 0) * 100,
          EraChara.get(cid).maxbase.stamina || 1,
        ) < 60
      ) {
        patient = cid;
      }
    }
    if (patient <= 0) {
      return 0;
    }
    await print_wait(
      `${chara_name(a)}咏唱了治疗术！${patient === a ? '自己' : chara_name(patient)}得到了治疗！`,
    );
    add_base(a, 1, -5);
    damage = magic_bonus_c_to_c(a, get_cflag(a, 9) * 5, -1);
    await print_wait(`${chara_name(patient)}的HP恢复了${damage}点！`);
    add_base(patient, 0, damage);
    return 0;
  }
  if (target_type === 2) {
    await print_wait(`${monster_name(b)}咏唱了治疗术！`);
    damage = magic_bonus_m_to_c(
      -1,
      battle_column(b).level + get_cflag(0, 9),
      b,
    );
    // 变异守护：M6758 盯这一行的「+ 1」
    battle_column(b).defense += 1 + idiv_trunc(damage, 60);
    return 0;
  }
  if (target_type !== 3) {
    return 0;
  }
  // 条件方向如此：低于六成反而直接返回。
  if (
    idiv_trunc(get_base(b, 0) * 100, EraChara.get(b).maxbase.stamina || 1) < 60
  ) {
    return 0;
  }
  await print_wait(`${chara_name(b)}咏唱了治疗术！`);
  add_base(b, 1, -5);
  damage = magic_bonus_c_to_c(b, get_cflag(b, 9) * 5, -1);
  await print_wait(`${chara_name(b)}的HP恢复了${damage}点！`);
  add_base(b, 0, damage);
  return 0;
}

/** shield_magic：无参函数的私有 TARGET_TYPE 恒 0，故无效果。 */
async function shield_magic() {
  return 0;
}

/** curse_magic：诅咒削减怪物防御或角色防御力。 */
async function curse_magic(target_type, a, b, rand = default_rand) {
  let damage;
  if (target_type === 1) {
    await print_wait(`${chara_name(a)}咏唱了诅咒术！`);
    add_base(a, 1, -30);
    damage = magic_bonus_c_to_m(a, get_cflag(a, 9), b);
    damage = magic_damage_cap(
      get_cflag(a, 9),
      battle_column(b).level,
      damage,
      200,
    );
    const value = battle_column(b).defense - idiv_trunc(rand(damage), 2);
    battle_column(b).defense = value;
    if (value <= 0) {
      await print_wait('怪物完全被诅咒了…');
      battle_column(b).id = 1; // 调用点的 C 与 B 同为怪物列号
    } else {
      await print_wait('怪物仍然被诅咒着…');
    }
    return 0;
  }
  if (target_type === 2) {
    // 此处打印无 FLAG:5 检查。
    await era.printAndWait(`${monster_name(b)}咏唱了诅咒术！`);
    damage = magic_bonus_m_to_c(a, battle_column(b).level + get_cflag(0, 9), b);
    damage = magic_damage_cap(
      battle_column(b).level,
      get_cflag(a, 9),
      damage,
      200,
    );
    const value = EraChara.get(a).cflag.defense - idiv_trunc(rand(damage), 2);
    EraChara.get(a).cflag.defense = Math.max(0, value);
    await print_wait(value < 0 ? '勇者完全被诅咒了…' : '勇者仍然被诅咒着…');
    return 0;
  }
  if (target_type !== 3 && target_type !== 4) {
    return 0;
  }
  const caster = target_type === 3 ? b : a;
  const defender = target_type === 3 ? a : b;
  await print_wait(`${chara_name(caster)}咏唱了诅咒术！`);
  add_base(caster, 1, -30);
  damage = magic_bonus_c_to_c(caster, get_cflag(caster, 9), defender);
  damage = magic_damage_cap(
    get_cflag(caster, 9),
    get_cflag(defender, 9),
    damage,
    200,
  );
  const value =
    EraChara.get(defender).cflag.defense - idiv_trunc(rand(damage), 2);
  EraChara.get(defender).cflag.defense = Math.max(0, value);
  await print_wait(
    value < 0
      ? `${target_type === 3 ? '奴隶' : '勇者'}完全被诅咒了…`
      : `${target_type === 3 ? '奴隶' : '勇者'}仍然被诅咒着…`,
  );
  return 0;
}

/** mind_drain_magic：吸取气力并回复施法者气力。 */
async function mind_drain_magic(target_type, a, b) {
  let damage;
  if (target_type === 1) {
    await print_wait(`${chara_name(a)}咏唱了精神吸收！`);
    add_base(a, 1, -30);
    damage = magic_bonus_c_to_m(a, get_cflag(a, 9) * 5, b);
    damage = magic_damage_cap(
      get_cflag(a, 9),
      battle_column(b).level,
      damage,
      500,
    );
    const killed = kill_monsters(a, b, damage);
    await print_wait(
      killed <= 0
        ? '精神吸收好像完全没有效果'
        : `精神吸收贯穿了${killed}只怪物！`,
    );
    add_base(a, 1, damage);
    await print_wait(`气力恢复${damage}点！`);
    return 0;
  }
  if (target_type === 2) {
    await print_wait(`${monster_name(b)}咏唱了精神吸收！`);
    damage = magic_bonus_m_to_c(
      a,
      (battle_column(b).level + get_cflag(0, 9)) * 5,
      b,
    );
    damage = magic_damage_cap(
      battle_column(b).level,
      get_cflag(a, 9),
      damage,
      500,
    );
    add_base(a, 1, -damage);
    await print_wait(`精神吸收造成了${damage}点气力伤害！`);
    return 0;
  }
  if (target_type !== 3 && target_type !== 4) {
    return 0;
  }
  const caster = target_type === 3 ? b : a;
  const defender = target_type === 3 ? a : b;
  await print_wait(
    `${chara_name(caster)}咏唱了${target_type === 4 ? '魔法吸取' : '精神吸收'}！`,
  );
  add_base(caster, 1, -30);
  damage = magic_bonus_c_to_c(caster, get_cflag(caster, 9) * 5, defender);
  damage = magic_damage_cap(
    get_cflag(caster, 9),
    get_cflag(defender, 9),
    damage,
    500,
  );
  add_base(defender, 1, -damage);
  add_base(caster, 1, damage);
  await print_wait(`精神吸收了${damage}点气力！`);
  await print_wait(`气力恢复${damage}点！`);
  return 0;
}

/** lv_drain_magic：吸取经验；角色经验为负时同步等级与四维。 */
async function lv_drain_magic(target_type, a, b) {
  let damage;
  if (target_type === 1) {
    await print_wait(`${chara_name(a)}咏唱了经验吸取！`);
    add_base(a, 1, -50);
    damage = magic_bonus_c_to_m(a, get_cflag(a, 9) * 10, b);
    damage = magic_damage_cap(
      get_cflag(a, 9),
      battle_column(b).level,
      damage,
      400,
    );
    const killed = kill_monsters(a, b, damage);
    await print_wait(
      killed <= 0 ? '但好像完全没有效果。' : `经验吸取贯穿了${killed}只怪物！`,
    );
    add_exp(a, idiv_trunc(damage, 20));
    await print_wait(`${chara_name(a)}得到了${idiv_trunc(damage, 20)}点经验！`);
    return 0;
  }
  if (target_type === 2) {
    await print_wait(`${monster_name(b)}咏唱了经验吸取！`);
    // 确实调用 magic_bonus_c_to_m，而非 magic_bonus_m_to_c。
    damage = magic_bonus_c_to_m(a, battle_column(b).level + get_cflag(0, 9), b);
    damage = magic_damage_cap(
      battle_column(b).level,
      get_cflag(a, 9),
      damage,
      400,
    );
    await apply_level_drain(a, damage);
    add_exp(0, idiv_trunc(damage, 2));
    await print_wait(`你得到了${idiv_trunc(damage, 2)}点经验值！`);
    return 0;
  }
  if (target_type !== 3 && target_type !== 4) {
    return 0;
  }
  const caster = target_type === 3 ? b : a;
  const defender = target_type === 3 ? a : b;
  await print_wait(`${chara_name(caster)}咏唱了经验吸收！`);
  add_base(caster, 1, -50);
  damage = magic_bonus_c_to_c(caster, get_cflag(caster, 9), defender);
  damage = magic_damage_cap(
    get_cflag(caster, 9),
    get_cflag(defender, 9),
    damage,
    400,
  );
  if (target_type === 3) {
    await apply_level_drain(defender, damage);
  } else {
    add_exp(defender, -damage);
    add_base(defender, 0, -damage * 10);
    await chara_lv_check(defender); // 手动降级整段被注释掉，不移植
  }
  add_exp(caster, idiv_trunc(damage, 2));
  await print_wait(`${chara_name(caster)}得到${idiv_trunc(damage, 2)}经验值！`);
  return 0;
}

async function apply_level_drain(cid, damage) {
  add_exp(cid, -damage);
  add_base(cid, 0, -damage * 10);
  await print_wait(
    `吸取${chara_name(cid)}${damage}点经验值并造成了${damage * 10}点HP的伤害！`,
  );
  if (get_exp(cid) < 0) {
    EraChara.get(cid).cflag.level -= 1;
    set_exp(cid, EraChara.get(cid).cflag.level * 10);
    EraChara.get(cid).cflag.attack -= 1;
    EraChara.get(cid).cflag.defense -= 1;
    EraChara.get(cid).cflag.base_attack -= 1;
    EraChara.get(cid).cflag.base_defense -= 1;
    await print_wait(`${chara_name(cid)}的等级下降了1级。`);
  }
  await chara_lv_check(cid);
}

/** magic_use：按选择结果分发法术。 */
async function magic_use(
  spell,
  target_type,
  a,
  b,
  rand = default_rand,
  move_ctx = {},
) {
  const calls = {
    1: () => teleport_magic(target_type, a, b, rand, move_ctx),
    2: () => sleep_magic(target_type, a, b, rand),
    3: () => energy_bolt_magic(target_type, a, b),
    4: () => energy_drain_magic(target_type, a, b),
    5: () => fireball_magic(target_type, a, b),
    6: () => heal_magic(target_type, a, b),
    7: () => curse_magic(target_type, a, b, rand),
    8: () => mind_drain_magic(target_type, a, b),
    9: () => lv_drain_magic(target_type, a, b),
  };
  return calls[spell] ? calls[spell]() : 0;
}

/** magic：普通魔法、咒术、法术三段调度。 */
async function magic(
  target_type = 0,
  a = 0,
  b = 0,
  rand = default_rand,
  move_ctx = {},
) {
  if (target_type === 1 && battle_column(b).defense === 0) {
    return 999;
  }
  let result = await magic_use(
    await magic_select(target_type, a, b, rand),
    target_type,
    a,
    b,
    rand,
    move_ctx,
  );
  if (result === 999) {
    return 999;
  }
  result = await magic_use(
    await shaman_select(target_type, a, b, rand),
    target_type,
    a,
    b,
    rand,
    move_ctx,
  );
  if (result === 999) {
    return 999;
  }
  if (
    ((target_type === 1 || target_type === 4) && !talent(a, 242)) ||
    target_type === 2 ||
    (target_type === 3 && !talent(b, 242))
  ) {
    return 0;
  }
  if (rand(2) === 0) {
    return shield_magic();
  }
  return heal_magic(target_type, a, b);
}

module.exports = {
  magic,
  magic_use,
  magic_select,
  shaman_select,
  magic_damage_cap,
  magic_bonus_c_to_m,
  magic_bonus_m_to_c,
  magic_bonus_c_to_c,
  teleport_magic,
  sleep_magic,
  energy_bolt_magic,
  energy_drain_magic,
  fireball_magic,
  heal_magic,
  shield_magic,
  curse_magic,
  mind_drain_magic,
  lv_drain_magic,
};
