/**
 * @file 单挑·迎击与潜入（issue #175，阶段 3 H6）：勇者与元勇者的战斗。
 *
 * 与 ere/system/dungeon/dungeon-battle.js 是两套战斗：那边的
 * dungeon_party_battle 是侵攻勇者 vs 迷宫怪物，这边是**迎击**（勇者 vs
 * 元勇者/奴隶，run_dungeon 迎击分支 CFLAG:1 == 3 时调用）。防御怪物列（E:0-299）
 * 在本战斗里承载「奴隶的援护怪物」（生成时恒 boss 化一只）。
 *
 * 说明（有意偏离，均注明依据；通用条目见 dungeon-battle.js 文件头）：
 *   - RETURN 的多值出口（RETURN 2 时以全局 B 带出败者号）改为返回
 *     `{ result, loser }`（#5 决议第六条：全局换手显式传参）；run_dungeon 的
 *     消费点据此取 battle2.loser（B，败者号）；
 *   - speed_plus2 的「A/B 换手查装备」（靠改写全局 A 让 equip_check
 *     查对手的写法）改为对两人各查一次；
 *   - duel_attack 的 X:1（3/4）无读者；随后 CALL magic
 *     省略参数，TARGET_TYPE 因此为 0。#343 显式传 A/B，但保留这两个缺陷；
 *   - 「奇襲成功！！」是漏译（同函数已译「偷袭成功！！」），
 *     按 #60 归一为简体「奇袭成功！！」；
 *   - %SHE(ARG)% / %阴核(ARG)%（三行纯函数）
 *     已内联（dungeon-battle.js 的 she 与本文件的阴核词）。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');
const era_exflag = require('#/era-utils/era-exflag');
const { karma } = require('#/system/chara/chara-stats');
const ravish_mod = require('#/kojo/kojo-dungeon-ravish');
const autotrain_mod = require('#/system/train/autotrain');
const { equip_check, equip_powerup } = require('#/system/equip/equip-check');
const {
  equip_database,
  decode_equip_no,
} = require('#/system/equip/equip-lookup');
const { weapon_restore } = require('#/system/equip/weapon-restore');
const { monster_data } = require('#/system/dungeon/monster-data');
const {
  BATTLE_COLUMN,
  battle_column,
} = require('#/system/dungeon/battle-state');
const monster_skill_mod = require('#/system/dungeon/monster-skill');
const battle = require('#/system/dungeon/dungeon-battle');
const { party_del } = require('#/system/dungeon/dungeon-party');
const { default_rand } = require('#/utils/numeric');
const { EQUIP_EFFECT } = require('#/data/equip-const');
const { SETTING_MASK } = require('#/data/setting-const');
const { chara_name } = require('#/utils/callname-utils');
const { she } = require('#/utils/chara-utils');
/** 名字承载（#5 决议） */

/** 阴核(ARG) 称呼（已内联） */
function clitoris_word(cid) {
  return EraChara.get(cid).talent.male !== 0 ? '阴茎' : '阴核';
}

// —— 跨域转发与辅助函数 ——

/**
 * pc_ryou（#182 H13）：败者被凌辱的演出
 * （对人格斗败北，FLAG:5 & 1 配置位）。真身在 ere/kojo/kojo-dungeon-ravish
 * .js，经模块对象调用。
 * @param {number} arg0 魔王側
 * @param {number} arg1 勇者側
 * @param {(n: number) => number} [rand] RAND:N 随机源
 * @returns {Promise<void>} 无 RESULT 消费
 */
async function pc_ryou(arg0, arg1, rand) {
  const mod = ravish_mod;
  await mod.pc_ryou(arg0, arg1, rand);
}

/**
 * get_tatoo：列出角色身上 10..19 号位置的
 * 自定义刺青；狂王纹章不算在内。
 * @param {number} cid 角色 ID
 * @returns {number[]} 刺青位置（RESULT:1..RESULT）
 */
function get_tatoo(cid) {
  const positions = [];
  for (let locate = 10; locate < 20; locate += 1) {
    const text = EraChara.get(cid).cstr.get(locate) ?? '';
    if (text !== '' && text !== '狂王的纹章') positions.push(locate);
  }
  return positions;
}

/** tatoo_locate_name */
function tatoo_locate_name(locate) {
  return (
    {
      10: '脸',
      11: '胸',
      12: '背',
      13: '下腹',
      14: '屁股',
      15: '性器',
      16: '肛门',
      17: '大腿',
    }[locate] ?? ''
  );
}

/**
 * select_slave：选出攻击的奴隶（或其配下怪物）。
 * @param {number} arg0 奴隶
 * @param {number} arg1 回合数
 * @returns {number} 选中配下怪物时是它的列号（0-2），否则 -1（奴隶本体）。
 *   旧写法返回数量槽地址 99/199/299、调用方以 `>= 99` 分流；列号制下列号
 *   恒小于 99，于是「奴隶号本身 >= 99 且没选中怪物」这条旧写法会误入
 *   怪物分支的情形需要在调用方显式补上（见调用点）。
 */
function select_slave(arg0, arg1) {
  let member = 1;
  // 仲間怪物（奴隶队伍扩展被注释掉，结构保留）
  for (let column = 0; column < 3; column += 1) {
    if (battle_column(column).count > 0) {
      member += 1;
    }
  }

  const rest = arg1 % member;
  if (rest === 0) {
    return -1;
  }
  if (rest === 1) {
    // 仲間怪物（全滅時も考える）
    for (let column = 0; column < 3; column += 1) {
      if (battle_column(column).count > 0) {
        return column;
      }
    }
  } else if (rest === 2) {
    for (let column = 1; column < 3; column += 1) {
      if (battle_column(column).count > 0) {
        return column;
      }
    }
  } else if (rest === 3) {
    // 列 2 以外あり得ないが、一応
    for (let column = 2; column < 3; column += 1) {
      if (battle_column(column).count > 0) {
        return column;
      }
    }
  }
  return -1; // 念のため
}

/**
 * speed_plus2：对人格斗的先攻后攻（正 = 奴隶侧先攻）。
 * @param {number} a 奴隶（全局 A）
 * @param {number} b 勇者（全局 B）
 * @param {(n: number) => number} rand RAND:N 随机源
 * @returns {number} SPEED_X - SPEED_Y
 */
function speed_plus2(a, b, rand) {
  let speed_x = rand(6);
  let speed_y = rand(6);

  // 双方同款素质（奇袭 243 / 恶魔翅膀 245 / 迅速 258 / 霍比特
  // 314==10 / 矮人 314==11）
  for (const [cid, side] of [
    [a, 'x'],
    [b, 'y'],
  ]) {
    const delta = (talent, val = 1) =>
      EraChara.get(cid).talent.get(talent) === 1 ? val : 0;
    const add = delta(243) + delta(245) + delta(258);
    const hobbit = EraChara.get(cid).talent.race === 10 ? 1 : 0;
    const dwarf = EraChara.get(cid).talent.race === 11 ? -1 : 0;
    if (side === 'x') {
      speed_x += add + hobbit + dwarf;
    } else {
      speed_y += add + hobbit + dwarf;
    }
  }

  // 奴隶的装备（速度UP 3 / 速度減 12）
  speed_x += equip_check(a, EQUIP_EFFECT.SPEED_UP);
  speed_x -= equip_check(a, EQUIP_EFFECT.SPEED_DOWN);
  // 换手全局 A 查勇者装备的写法——ere 侧直接对 b 查
  speed_y += equip_check(b, EQUIP_EFFECT.SPEED_UP);
  speed_y -= equip_check(b, EQUIP_EFFECT.SPEED_DOWN);

  return speed_x - speed_y;
}

/**
 * attack_chara_extra_dmg_battle2：对人格斗的伤害补正
 * （失手/防御削減/弹药/连击/毒/耐性），气力伤害（MDMG × W:16）在此扣。
 * @param {number} arg0 攻击者
 * @param {number} dmg 伤害（DMG）
 * @param {number} arg1 先后手（0 先手 / 1 后手 / 2 先制）
 * @param {number} arg2 被攻击者
 * @param {string} atktitle 称谓（勇者 / 奴隶 / 圣灵骑士）
 * @param {object} w 攻击者的装备记录（equip_database 已填充）
 * @param {(n: number) => number} rand RAND:N 随机源
 * @returns {number} 补正后的伤害（0 = 落空）
 */
function attack_chara_extra_dmg_battle2(
  arg0,
  dmg,
  arg1,
  arg2,
  atktitle,
  w,
  rand,
) {
  const settings = era_flag.game_settings;
  // ミス処理（失手率 W:11 + 忍术回避 15）
  let hit = w.失手率;
  if (EraChara.get(arg2).talent.ninjutsu === 1) {
    hit += 15;
  }
  if (rand(100) - hit < 0) {
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      era.print(`${atktitle}的攻击落空了……`);
    }
    return 0;
  }

  // 気力回復（W:12，钳上限）
  const max_wp = EraChara.get(arg0).maxbase.willpower;
  EraChara.get(arg0).base.willpower = Math.min(
    EraChara.get(arg0).base.willpower + w.气力回复,
    max_wp,
  );

  // DEF = 相手の防御力（单分支 IF，无 ELSE——条件假时 DEF 保持入参
  // dmg 计算前的 0 初值语义，保留）
  let def = 0;
  if (EraChara.get(arg2).cflag.defense < EraChara.get(arg0).cflag.attack) {
    def = EraChara.get(arg2).cflag.defense;
  }

  // 防御値の減少（W:14 防御伤害%）
  const def_loss = Math.floor(
    Math.floor(EraChara.get(arg2).cflag.defense / 3) * (w.防御伤害 / 100),
  );
  EraChara.get(arg2).cflag.defense -= def_loss;

  // DMG / MDMG
  dmg = (EraChara.get(arg0).cflag.attack - def) * 2;
  let mdmg = dmg;

  // ダメージ変動（弹药）
  const bullets = EraChara.get(arg0).cflag.ammunition;
  if (bullets > 0) {
    dmg = Math.floor((dmg * w.伤害强化) / 100);
  } else if (w.弹尽行为 === 1) {
    dmg = Math.floor(dmg / 2);
  } else if (w.弹尽行为 === 2) {
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      era.print('弹药用尽，只能干瞪眼！');
    }
    return 0;
  }
  // MDMG = MDMG * W:16 / 100（气力伤害比例）
  mdmg = Math.floor((mdmg * w.气力伤害) / 100);

  // CFLAG:571 -= W:10
  EraChara.get(arg0).cflag.ammunition = bullets - w.弹药消耗;

  // 連続攻撃処理（W:13）
  if (rand(100) - w.连击率 < 0) {
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      era.print(`${atktitle}发出了迅捷的2连击！！`);
    }
    dmg *= 2;
    EraChara.get(arg0).cflag.ammunition =
      EraChara.get(arg0).cflag.ammunition - w.弹药消耗;
  }

  // 先手かつ奇襲なら防御値減少（漏译「奇襲成功！！」，
  // 按 #60 归一简体，文件头）
  if (arg1 === 0 && EraChara.get(arg0).talent.surprise_attack === 1) {
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      era.print('奇袭成功！！');
    }
    EraChara.get(arg2).cflag.defense = Math.floor(
      EraChara.get(arg2).cflag.defense / 2,
    );
  }

  // 追加効果（毒：W:6 位 0 且 RAND:2 → CFLAG:503 位 4）
  if (w.特殊 & 1 && rand(2)) {
    if (EraChara.get(arg2).cflag.rest_flag & 16) {
      if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
        era.print('毒素不断侵蚀！！');
      }
      dmg *= 2;
    } else {
      if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
        era.print('毒素增加了！！');
      }
      EraChara.get(arg2).cflag.rest_flag += 16;
    }
  }

  // 耐性処理（対人では一律 1.2 倍：火/冷/电任一）
  if (w.特殊 & 2 || w.特殊 & 4 || w.特殊 & 8) {
    dmg += Math.floor(dmg / 5);
  }

  // 気力ダメージ
  EraChara.get(arg2).base.willpower -= mdmg;

  return dmg;
}

/**
 * duel_attack：角色对角色的攻击。
 * @param {number} arg0 攻击者
 * @param {number} arg1 先后手（0 先手 / 1 后手 / 2 先制）
 * @param {number} arg2 对象
 * @param {number} arg3 战斗种别（0 勇者→奴隶 / 1 奴隶→勇者 / 2 圣灵→奴隶 /
 *   3 奴隶→圣灵）
 * @param {(n: number) => number} rand RAND:N 随机源
 * @returns {Promise<number>} 0 = 通常 / 999 = 中断（MAGIC 的 target_type 1 分支产物，当前战斗恒 0）
 */
async function duel_attack(arg0, arg1, arg2, arg3, rand, move_ctx = {}) {
  const settings = era_flag.game_settings;
  // 一応代入（A/B/TARGET）
  era_flag.target = arg0;

  // 肛门虫（TALENT:193）自动调教三连（CALL com13_auto——
  // 真身 ere/system/train/autotrain.js，#500）
  if (EraChara.get(arg0).talent.anal_worm !== 0) {
    await battle.before_autotrain();
    const com13_auto = autotrain_mod.com13_auto;
    com13_auto();
    await battle.source_check_auto();
  }

  // X:1 = 3/4，但后续没有读者。
  const reverse_ab = arg3 === 0 || arg3 === 2;
  // X:1 = 3 时交换 A/B。
  const magic_a = reverse_ab ? arg2 : arg0;
  const magic_b = reverse_ab ? arg0 : arg2;
  // CALL magic 省略形参，TARGET_TYPE 因此取 0。
  if ((await battle.magic(0, magic_a, magic_b, rand, move_ctx)) === 999) {
    return 999;
  }

  // 精英部下的特技
  if ((await monster_skill_mod.slave_monster_skill(arg2, arg0, rand)) === 999) {
    return 999;
  }

  // 称谓
  let atktitle;
  let punct = '';
  if (arg3 === 0) {
    atktitle = '勇者';
  } else if (arg3 === 1 || arg3 === 3) {
    atktitle = '奴隶';
  } else if (arg3 === 2) {
    atktitle = '圣灵骑士';
    punct = '·';
  }

  // 戦闘前発動スキル（行内标签）
  const skill_tag = battle.skill_extra_bonus(arg0, rand);

  // セリフ（口上走 dungeon-battle.js 的 attack_koujo，单点实现）
  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    await battle.attack_koujo(arg0);
  }

  // 先手かつ奇袭：相手の防御値半減（行内 PRINT）
  let surprise_tag = '';
  if (arg1 === 0 && EraChara.get(arg0).talent.surprise_attack === 1) {
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      surprise_tag = '偷袭成功！！';
    }
    EraChara.get(arg2).cflag.defense = Math.floor(
      EraChara.get(arg2).cflag.defense / 2,
    );
  }

  // 武器（素手 → 40 号剑）
  const w = { 存储编号: EraChara.get(arg0).cflag.weapon };
  if (w.存储编号 <= 0) {
    w.存储编号 = 40;
    EraChara.get(arg0).cflag.weapon = 40; // CFLAG:550（跨域写走门面，#71/#72）
  }

  // 攻击演出（行内拼接）。ere 不经 PRINT_EQUIPTYPE_WEAPON，
  // 自行从 W:0 解码前缀/识别号/強度——此处
  // equip_database 尚未执行、w 三段还是 undefined，按同一解码取值
  const show = decode_equip_no(w.存储编号);
  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    era.print(
      `${skill_tag}${atktitle}${punct}${chara_name(arg0)}使用${
        [
          '',
          '巨型',
          '剧毒',
          '致命',
          '强击',
          '烈火',
          '寒冰',
          '雷霆',
          '魔导',
          '暗黑',
        ][show.前缀] ?? ''
      }${
        {
          40: '剑',
          41: '法杖',
          42: '鞭',
          43: '匕首',
          44: '手里剑',
          45: '箭',
          46: '权杖',
          47: '战锤',
          48: '镰刀',
          49: '触手',
          50: '细剑',
          51: '偃月刀',
          52: '指拳',
        }[show.识别号] ?? '剑'
      }${show.强度 !== 0 ? `+${show.强度}` : ''}攻击！！`,
    );
  }

  // 查表与强化（对 ARG:2 调 POWERUP）
  equip_database(w);
  equip_powerup(w, arg2);

  // 奴隷vs潜入中奴隷なら攻撃をサボる
  if (
    EraChara.get(arg0).cflag.state === 3 &&
    EraChara.get(arg2).cflag.state === 3
  ) {
    const roll = rand(3);
    if (roll === 0) {
      // 1/3で攻撃失敗
      if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
        const lines = [
          '的攻击落空了…………',
          '不知何故停下了攻击的手！',
          '采取防御姿态……',
          '一副观察着的样子……',
          '跌倒了！',
        ];
        era.print(`${atktitle}${lines[rand(5)]}`);
      }
      return 0;
    }
    if (roll === 1) {
      // 1/3でダメージ補正三分の一に（改 W:9 全局的写法——ere 侧记在 w 上）
      w.伤害强化 = Math.floor(w.伤害强化 / 3);
      era.print(`${atktitle}${punct}${chara_name(arg0)}假装攻击……其实在放水……`);
    }
  }

  // DMG = (攻 - 防) × 2（BATTLE2 版的初值，随后被 EXTRA_DMG_BATTLE2
  // 重算——保留两次计算）
  let dmg =
    (EraChara.get(arg0).cflag.attack - EraChara.get(arg2).cflag.defense) * 2;

  // 対人補正
  dmg = attack_chara_extra_dmg_battle2(
    arg0,
    dmg,
    arg1,
    arg2,
    atktitle,
    w,
    rand,
  );

  // キャラ補正（BATLLE 版共用）
  dmg = battle.attack_chara_extra_dmg(arg0, dmg, arg1);

  // 防御側补正（HP 扣减在此）
  dmg = battle.defence_chara_extra_dmg(arg2, dmg, rand);

  if (dmg > 0) {
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      era.print(
        `${surprise_tag}${atktitle}${punct}${chara_name(arg0)}的攻击令${chara_name(arg2)}受到${dmg}点伤害！`,
      );
    }
    // 経験値
    EraChara.get(arg0).exp.battle_exp += EraChara.get(arg2).cflag.level;
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      await era.waitAnyKey();
    }
    return 0;
  }

  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    era.print(
      `${chara_name(arg2)}拼命忍受着${atktitle}${punct}${chara_name(arg0)}的攻击………`,
    );
  }
  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    await era.waitAnyKey();
  }
  return 0;
}

/**
 * slave_monster_attack_to_enemy：奴隶配下怪物的攻击（打勇者，
 * HP 与气力一起扣）。
 * @param {number} arg0 奴隶
 * @param {number} arg1 勇者
 * @returns {Promise<number>} 恒 return 0
 */
async function slave_monster_attack_to_enemy(arg0, arg1) {
  const settings = era_flag.game_settings;
  // 配下がいるかどうか（奴隶的配下列 = 列号 3）
  const minion = battle_column(BATTLE_COLUMN.MINION_A);
  if (EraChara.get(arg0).cflag.subjugated_monster < 100) {
    return 0;
  }
  if (minion.id < 100) {
    return 0;
  }

  // 怪物側の攻撃力（魔法补正 ×2）
  let damage = EraChara.get(arg0).cflag.level * (minion.attack + 1);
  if (minion.magic !== 0) {
    damage *= 2;
  }

  // 演出
  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    era.print(
      `服从于奴隶的${era.get(`itemname:${minion.id}`) ?? ''}发动了攻击！！`,
    );
  }

  if (EraChara.get(arg1).cflag.defense < damage) {
    // 防御を貫く
    damage -= EraChara.get(arg1).cflag.defense;
    EraChara.get(arg1).cflag.defense = Math.floor(
      Math.floor(EraChara.get(arg1).cflag.defense / 3) * 2,
    );
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      era.print(`怪物的攻击使勇者${chara_name(arg1)}受到${damage}伤害！`);
    }
    EraChara.get(arg1).base.stamina -= damage;
    EraChara.get(arg1).base.willpower -= damage;
    EraChara.get(arg0).exp.battle_exp += EraChara.get(arg1).cflag.level;
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      await era.waitAnyKey();
    }
    return 0;
  }
  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    era.print(`勇者${chara_name(arg1)}拼命忍受着怪物的攻击………`);
  }

  // 防御衰减
  EraChara.get(arg1).cflag.defense = Math.floor(
    Math.floor(EraChara.get(arg1).cflag.defense / 3) * 2,
  );

  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    await era.waitAnyKey();
  }
  return 0;
}

/**
 * slave_monster_attack_to_slave：勇者配下怪物的攻击（打奴隶）。
 * @param {number} arg0 奴隶（被打方）
 * @param {number} arg1 勇者（配下方）
 * @returns {Promise<number>} 恒 return 0
 */
async function slave_monster_attack_to_slave(arg0, arg1) {
  const settings = era_flag.game_settings;
  // 配下がいるかどうか（勇者的配下列 = 列号 4）
  const minion = battle_column(BATTLE_COLUMN.MINION_T);
  if (EraChara.get(arg1).cflag.subjugated_monster < 100) {
    return 0;
  }
  if (minion.id < 100) {
    return 0;
  }

  // 怪物側の攻撃力
  let damage = EraChara.get(arg1).cflag.level * (minion.attack + 1);
  if (minion.magic !== 0) {
    damage *= 2;
  }

  // 演出
  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    era.print(
      `服从于勇者的${era.get(`itemname:${minion.id}`) ?? ''}发动了攻击！！`,
    );
  }

  if (EraChara.get(arg0).cflag.defense < damage) {
    // 防御を貫く
    damage -= EraChara.get(arg0).cflag.defense;
    EraChara.get(arg0).cflag.defense = Math.floor(
      Math.floor(EraChara.get(arg0).cflag.defense / 3) * 2,
    );
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      era.print(`怪物的攻击使${chara_name(arg0)}受到${damage}点伤害！`);
    }
    EraChara.get(arg0).base.stamina -= damage;
    EraChara.get(arg0).base.willpower -= damage;
    EraChara.get(arg1).exp.battle_exp += EraChara.get(arg0).cflag.level;
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      await era.waitAnyKey();
    }
    return 0;
  }
  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    era.print(`${chara_name(arg0)}拼命忍受着怪物的攻击………`);
  }

  // 防御衰减
  EraChara.get(arg0).cflag.defense = Math.floor(
    Math.floor(EraChara.get(arg0).cflag.defense / 3) * 2,
  );

  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    await era.waitAnyKey();
  }
  return 0;
}

/**
 * death_check2：对人格斗的中断判定。
 * @param {number} arg0 魔王侧（奴隶）
 * @param {number} arg1 勇者侧
 * @returns {number} 0 = 继续 / 1 = 魔王侧退场 / 2 = 勇者退场
 */
function death_check2(arg0, arg1) {
  // 勇者死亡判定
  if (EraChara.get(arg1).base.stamina <= 0) {
    era.print(`${chara_name(arg1)}最终在潮湿的地下城中用尽了最后的气力。`);
    EraChara.get(arg1).cflag.state = 0;
    return 2;
  }
  if (EraChara.get(arg1).base.stamina <= 300) {
    era.print(`${chara_name(arg1)}感觉到生命垂危，投降求饶了。`);
    EraChara.get(arg1).cflag.state = 0;
    return 2;
  }
  if (EraChara.get(arg1).base.willpower <= 0) {
    era.print(`${chara_name(arg1)}失去了战斗的意志，丢掉武器投降了。`);
    EraChara.get(arg1).cflag.state = 0;
    return 2;
  }

  // 魔王側（狂王线 FLAG:5 & 128：退场状态 9 = 成为狂王的东西）
  const crazy = era_flag.game_settings & SETTING_MASK.NTR;
  if (EraChara.get(arg0).base.stamina <= 0 && crazy) {
    era.print(`${chara_name(arg0)}最终在潮湿的地下城中用尽了最后的气力。`);
    EraChara.get(arg0).cflag.state = 9;
    return 1;
  }
  if (EraChara.get(arg0).base.stamina <= 300 && crazy) {
    era.print(`${chara_name(arg0)}感觉到生命垂危，投降求饶了。`);
    era.print(`${chara_name(arg1)}将堕落的同伴遣送回国了。`);
    EraChara.get(arg0).cflag.state = 9;
    return 1;
  }
  if (
    EraChara.get(arg0).base.willpower <= 1000 &&
    EraChara.get(arg0).talent.crazylord_captive !== 0 &&
    crazy
  ) {
    // 被狂王俘虏过的（TALENT:280）气力 1000 以下即丧失战意
    era.print(`被狂王俘虏过的${chara_name(arg0)}丧失了战意，丢下武器投降了。`);
    era.print(
      `看着${chara_name(arg0)}的求饶，${chara_name(arg1)}把这个堕落的同伴送回本国了。`,
    );
    EraChara.get(arg0).cflag.state = 9;
    return 1;
  }
  if (EraChara.get(arg0).base.willpower <= 0 && crazy) {
    era.print(`${chara_name(arg0)}失去了战斗的意志，丢掉武器投降了。`);
    era.print(`${chara_name(arg1)}将堕落的同伴遣送回国了。`);
    EraChara.get(arg0).cflag.state = 9;
    return 1;
  }

  // 通常線（退场状态 0）
  if (EraChara.get(arg0).base.stamina <= 0) {
    era.print(`${chara_name(arg0)}最终在潮湿的地下城中用尽了最后的气力。`);
    EraChara.get(arg0).cflag.state = 0;
    return 1;
  }
  if (EraChara.get(arg0).base.stamina <= 300) {
    era.print(`${chara_name(arg0)}感觉到生命垂危，投降求饶了。`);
    era.print(`${chara_name(arg1)}怜悯着堕落了的同伴，静静地走开了。`);
    EraChara.get(arg0).cflag.state = 0;
    return 1;
  }
  if (EraChara.get(arg0).base.willpower <= 0) {
    era.print(`${chara_name(arg0)}失去了战斗的意志，丢掉武器投降了。`);
    era.print(`${chara_name(arg1)}怜悯着堕落了的同伴，静静地走开了。`);
    EraChara.get(arg0).cflag.state = 0;
    return 1;
  }
  return 0;
}

/**
 * spy_battle：潜入工作的单项（谜药 / 按摩 / 泻药）。
 * @param {number} arg0 潜入奴隶
 * @param {number} arg1 对象勇者
 * @param {(n: number) => number} rand RAND:N 随机源
 * @returns {Promise<void>} 恒 return 0
 */
async function spy_battle(arg0, arg1, rand) {
  const settings = era_flag.game_settings;
  let hdmg = 10;
  let mdmg = 10;
  let kdmg = 1;

  const technique = EraChara.get(arg0).abl.technique; // ABL:12 技巧

  if (rand(3) === 0) {
    // 謎の薬投与
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      era.print(`${chara_name(arg0)}对${chara_name(arg1)}谎称说有去除疲劳的药，`);
      era.print(`给${battle.she(arg1)}煎服了桃色的草……`);
      era.print(`${chara_name(arg1)}并不知这其实是一种媚药……`);
      era.print(`欲情点数+${10 + technique * 8}`);
    }
    // 技巧によって気力ダメージは増える
    mdmg += technique * 10;
    // 珠増加（JUEL:5 欲情）
    EraChara.get(arg1).jewel.lust += 10 + technique * 8;
  } else if (rand(2) === 0) {
    // マッサージ
    const bi =
      EraChara.get(arg1).talent.bisexual !== 0 ||
      EraChara.get(arg1).abl.lesbian_temper > 0; // 双性恋·百合气质
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      era.print(`${chara_name(arg0)}帮${chara_name(arg1)}做了按摩，`);
      era.print('妖艳的手爱抚着胸部和下腹……');
      if (bi) {
        era.print(`${chara_name(arg1)}感觉也不错……`);
        era.print(`欲情点数+${8 + technique * 3}`);
        era.print(`${clitoris_word(arg1)}点数+${1 + technique * 2}`);
        era.print(`乳房点数+${1 + technique * 2}`);
      } else {
        era.print(`欲情点数+${5 + technique * 2}`);
        era.print(`${clitoris_word(arg1)}点数+${1 + technique}`);
        era.print(`乳房点数+${1 + technique}`);
      }
    }
    // 珠増加（JUEL:5 欲情 / 0 阴核 / 14 乳房）
    if (bi) {
      EraChara.get(arg1).jewel.lust += 8 + technique * 3;
      EraChara.get(arg1).jewel.clitoris += 1 + technique * 2;
      EraChara.get(arg1).jewel.breast += 1 + technique * 2;
    } else {
      EraChara.get(arg1).jewel.lust += 5 + technique * 2;
      EraChara.get(arg1).jewel.clitoris += 1 + technique;
      EraChara.get(arg1).jewel.breast += 1 + technique;
    }
  } else {
    // 下剤投与
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      era.print(`${chara_name(arg0)}在${chara_name(arg1)}的饭菜里下了泻药，`);
      era.print(`${chara_name(arg1)}吃坏了肚子，蹲在地下城的角落里额头冒汗……`);
    }
    // 技巧によってダメージは増える
    hdmg += technique * 20;
    mdmg += technique * 15;
    kdmg += 1;
  }

  // [施虐狂]（TALENT:83）1.2 倍
  if (EraChara.get(arg0).talent.sadist !== 0) {
    hdmg = Math.floor((hdmg * 120) / 100);
    mdmg = Math.floor((mdmg * 120) / 100);
  }

  // 善恶值を負の値にする
  kdmg *= -1;

  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    era.print(`${chara_name(arg1)}因为疲劳，HP${hdmg}、气力${mdmg}下降了。`);
    era.print(`（善良值减少了:${kdmg}）`);
  }

  // ダメージ
  EraChara.get(arg1).base.stamina -= hdmg;
  EraChara.get(arg1).base.willpower -= mdmg;

  // CALL karma, ARG:1, KDMG
  karma(arg1, kdmg);

  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    era.println();
  }
}

/**
 * dungeon_spy：潜入中奴隶的特别行动（不直接攻击，专念
 * 工作活动）。run_dungeon 的 CFLAG:530 == 1 且 CFLAG:1 == 3 提前返回内调用
 * （dungeon.js 的接入点），dungeon_battle2_party 的
 * CFLAG:500 == 4 分支也调这里。
 * @param {number} arg0 潜入奴隶
 * @param {(n: number) => number} [rand] RAND:N 随机源（缺省均匀随机）
 * @returns {Promise<number>} 恒 return 0
 */
async function dungeon_spy(arg0, rand) {
  const rand_n = rand ?? default_rand;
  const settings = era_flag.game_settings;
  const leader = EraChara.get(arg0).cflag.leader_memory; // LEADER = リーダー記憶

  if (leader <= 0) {
    return 0;
  }

  // 開場演出（コンフィグ「戦闘ログでのSKIP中断」位 9）
  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    era.drawLine();
    era.print('*魔爪悄悄地伸向了勇者的队伍……*');
    await era.waitAnyKey(true);
    era.drawLine();
  }

  // === パーティを裏切って陥落させる処理 ===
  // もう一人の仲間
  const enemy =
    arg0 === EraChara.get(leader).cflag.companion_a
      ? EraChara.get(leader).cflag.companion_b
      : EraChara.get(leader).cflag.companion_a;

  // 裏切る確率（体力項 + 気力項，各 LIMIT 0..100）
  const max_hp_l = EraChara.get(leader).maxbase.stamina;
  const max_wp_l = EraChara.get(leader).maxbase.willpower;
  let betray = Math.min(
    Math.max(
      100 -
        Math.floor(
          (EraChara.get(leader).base.stamina * 100 - 10000) /
            Math.floor(max_hp_l / 2 - 300),
        ),
      0,
    ),
    100,
  );
  betray += Math.min(
    Math.max(
      100 -
        Math.floor(
          (EraChara.get(leader).base.willpower * 100) /
            Math.floor(max_wp_l / 3),
        ),
      0,
    ),
    100,
  );
  // 互いのレベル差1ごとに確率を1/10増減（最大5レベル分）
  const lv_mod =
    10 +
    Math.min(
      Math.max(
        EraChara.get(arg0).cflag.level - EraChara.get(leader).cflag.level,
        -5,
        5,
      ),
    );
  betray = Math.floor((betray * lv_mod * 100) / 1000);
  // もう一人の仲間も潜入奴隷なら2倍
  if (enemy !== 0 && EraChara.get(enemy).cflag.dungeon_action === 4) {
    betray *= 2;
  }
  betray = Math.floor(betray / 2);

  const roll = rand_n(100);
  if (roll < betray) {
    // === 背叛分支 ===
    if (
      EraChara.get(arg0).cflag.karma >= 100 &&
      (EraChara.get(arg0).talent.affectionate !== 0 ||
        EraChara.get(arg0).talent.cowardly !== 0) &&
      EraChara.get(arg0).abl.sadist_temper < 3 &&
      rand_n(3) !== 0
    ) {
      // 性格が慈爱か懦弱で抖S气质Lv3未満かつ善恶値が秩序：2/3で躊躇う
      era.print(
        `勇者${chara_name(leader)}已经没有多少抵抗的余力了，现在正是让对方陷落的好时机！`,
      );
      era.print(
        `虽然时间不长，但起码是同伴一场，${chara_name(arg0)}为背叛朋友的事踌躇着。`,
      );
    } else if (EraChara.get(arg0).talent.sadist !== 0 && rand_n(3) !== 0) {
      // [施虐狂]の場合2/3で潜入続行
      era.print(
        `${chara_name(arg0)}饶有兴致地欣赏着勇者${chara_name(leader)}凄惨痛苦的样子。`,
      );
    } else if (
      enemy &&
      EraChara.get(enemy).cflag.dungeon_action !== 4 &&
      rand_n(3) !== 0
    ) {
      // もう一人の仲間がいて潜入奴隷ではないなら2/3で失敗
      era.print(
        `${chara_name(arg0)}窥探着勇者${chara_name(leader)}的样子，寻找着背叛的机会。`,
      );
      era.print(`但是由于附近${chara_name(enemy)}的行动而一直没有机会行动……`);
    } else {
      // 真の裏切り
      era.print(`${chara_name(arg0)}看着勇者${chara_name(leader)}`);
      if (
        Math.floor((EraChara.get(leader).base.stamina * 100) / max_hp_l) <
        Math.floor((EraChara.get(leader).base.willpower * 100) / max_wp_l)
      ) {
        era.print('奄奄一息');
      } else {
        era.print('累得脸色发青');
      }
      era.print('的样子，觉得正是时机，拔出了武器！');
      era.print('面对一脸茫然的勇者，');
      era.print(`${chara_name(arg0)}`);
      // 刺青炫耀。标签固定取第一项而非随机抽中项，有意保留。
      const tatoos = get_tatoo(arg0);
      if (tatoos.length > 0 && (tatoos[0] !== 10 || tatoos.length >= 2)) {
        const picked =
          tatoos[
            tatoos[0] === 10
              ? rand_n(tatoos.length - 1) + 1
              : rand_n(tatoos.length)
          ];
        era.print(
          `敞开衣服，炫耀般地露出魔王亲自刻上『${EraChara.get(arg0).cstr.get(picked) ?? ''}』的${tatoo_locate_name(tatoos[0])}的刺青。`,
        );
      }
      era.print('告诉了对方自己本来的目的，让其选择投降还是死亡。');
      era.print('勇者对同伴的背叛感到难以置信与');
      if (
        EraChara.get(arg0).talent.noble !== 0 ||
        EraChara.get(arg0).talent.calm !== 0
      ) {
        era.print('无比愤怒，就这样在悲愤中被');
      } else {
        era.print('无比绝望，就这样在沉默中被');
      }
      era.print('拘束起来了……');
      era.println();
      era.print(`${chara_name(leader)}被抓住了……`);
      // 賞金（MONEY / EX_FLAG:4444 镜像）
      const gain = 100 * EraChara.get(leader).cflag.level;
      era_flag.money += gain;
      era_exflag.legit_money += gain;
      era.print(`获得了${gain}G！`);
      // 勇者討伐数
      EraChara.get(arg0).cflag.heroes_defeated += 1;
      if (enemy !== 0 && EraChara.get(enemy).cflag.dungeon_action === 4) {
        EraChara.get(enemy).cflag.heroes_defeated += 1;
      }
      // 陷落处理
      EraChara.get(leader).cflag.newcomer = 1; // CFLAG:506（门面）
      EraChara.get(leader).cflag.returned_to_town = 0; // CFLAG:507（门面）
      EraChara.get(leader).cflag.state = 0;
      party_del(leader);
      era.println(); // 真空行：PRINTFORMW 已收尾（PRINTL 落在空行上）
      // 要让其回来吗
      era.print(`要让${chara_name(arg0)}`);
      if (enemy !== 0 && EraChara.get(enemy).cflag.dungeon_action === 4) {
        era.print(`和${chara_name(enemy)}`);
      }
      era.print('回来吗？');
      // #710：两枚确认键改成按钮（正文的 `- ` 是既有文案，编号由引擎按
      // showAcc 拼）。此处紧接 input，中间没有等键，按钮点得动。
      era.printButton('- 好的', 0);
      era.printButton('- 不要', 1);
      const answer = await era.input();
      if (answer === 0) {
        EraChara.get(arg0).cflag.state = 5;
        if (enemy !== 0 && EraChara.get(enemy).cflag.dungeon_action === 4) {
          EraChara.get(enemy).cflag.state = 5;
          era.print(
            `${chara_name(arg0)}和${chara_name(enemy)}各自使用了回城魔法。`,
          );
        } else {
          era.print(`${chara_name(arg0)}使用了回城魔法。`);
        }
      }
      return 0;
    }
    era.println();
  }

  // === 工作活动 ===
  await spy_battle(arg0, leader, rand_n);

  // 仲間A / 仲間B（魔王でない、かつ潜入奴隷でもない場合）
  const sidea = EraChara.get(leader).cflag.companion_a;
  if (
    sidea > 0 &&
    sidea !== arg0 &&
    EraChara.get(sidea).cflag.dungeon_action !== 4
  ) {
    await spy_battle(arg0, sidea, rand_n);
  }
  const sideb = EraChara.get(leader).cflag.companion_b;
  if (
    sideb > 0 &&
    sideb !== arg0 &&
    EraChara.get(sideb).cflag.dungeon_action !== 4
  ) {
    await spy_battle(arg0, sideb, rand_n);
  }
  return 0;
}

/**
 * dungeon_battle2_party：勇者与元勇者（迎击方）的战斗主流程。
 *
 * @param {number} arg0 迎击队长
 * @param {(n: number) => number} [rand] RAND:N 随机源（缺省均匀随机）
 * @returns {Promise<{result: number, loser: number}>} RETURN 与全局 B：
 *   result 1 = 迎击方败北（CFLAG:1 == 0 或 9）/ 2 = 勇者侧败者（loser =
 *   败者号，run_dungeon 读的 B）/ 0 = 无事结束。loser 仅在 result == 2 时
 *   有意义（显式传参替代全局 B 换手，#5 决议第六条）
 */
async function dungeon_battle2_party(arg0, rand, move_ctx = {}) {
  const rand_n = rand ?? default_rand;
  const settings = era_flag.game_settings;

  // === 潜入中は直接戦闘ではなく工作活動 ===
  if (EraChara.get(arg0).cflag.dungeon_action === 4) {
    await dungeon_spy(arg0, rand_n);
    return { result: 0, loser: 0 };
  }

  // === 対象選択フェイズ（リーダーのみを探す）===
  let enemy = 0;
  for (const count of era.getAddedCharacters()) {
    if (count === 0 || EraChara.get(count).cflag.state !== 2) {
      continue;
    }
    if (
      EraChara.get(arg0).cflag.invasion_floor !==
      EraChara.get(count).cflag.invasion_floor
    ) {
      continue;
    }
    if (EraChara.get(count).cflag.action_done === 1) {
      // 仲間になっているフラグON
      continue;
    }
    if (rand_n(3) === 0) {
      continue;
    }
    enemy = count;
    break;
  }

  // === 対象選択失敗時 ===
  if (enemy === 0) {
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      if (EraChara.get(arg0).cflag.returned_to_town === 1) {
        era.print(`${chara_name(arg0)}专心恢复体力`);
      } else {
        era.print(`${chara_name(arg0)}在寻找勇者，但没有找到`);
      }
      await era.waitAnyKey();
    }
    return { result: 0, loser: 0 };
  }

  // === 戦闘開始前の準備 ===
  const sidea = EraChara.get(enemy).cflag.companion_a;
  const sideb = EraChara.get(enemy).cflag.companion_b;

  // 奴隷を援護する怪物（前三列，恒 boss 化一只）
  for (let turn = 0; turn < 3; turn += 1) {
    let local =
      (EraChara.get(arg0).cflag.invasion_floor - 1) * 10 + 100 + rand_n(5);
    if (EraChara.get(arg0).cflag.invasion_floor >= 8 && rand_n(10) === 0) {
      const monid = 191 + rand_n(3);
      if ((era.get(`item:${monid}`) || 0) > 0) {
        local = monid;
      }
    }
    monster_data(local, turn, arg0, -1, -1, rand_n);
    // ボス化する / 1匹だけにする
    battle_column(turn).boss = 1;
    battle_column(turn).count = 1;
  }

  if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
    era.print('*发生了战斗！*');
    await era.waitAnyKey();
    era.drawLine();
  }

  // 弾の補充（四方各 7）
  EraChara.get(arg0).cflag.ammunition = 7;
  EraChara.get(enemy).cflag.ammunition = 7;
  if (sidea > 0) {
    EraChara.get(sidea).cflag.ammunition = 7;
  }
  if (sideb > 0) {
    EraChara.get(sideb).cflag.ammunition = 7;
  }

  // === 先制攻撃フェイズ ===
  // 奴隷側の先制（現在奴隷同士でパーティーを組まないため
  // 最初の一人で抜ける——BREAK）
  for (let turn = 0; turn < 3; turn += 1) {
    let atker;
    if (turn === 0) {
      atker = arg0;
    } else if (turn === 1) {
      atker = EraChara.get(arg0).cflag.companion_a;
    } else if (turn === 2) {
      atker = EraChara.get(arg0).cflag.companion_b;
    } else {
      break;
    }
    if (atker <= 0) {
      continue;
    }
    // 対象決定（现在の仕様ではリーダーのみを狙う）
    const defer = battle.select_atker(enemy, turn);
    era_flag.target = defer; // B = RESULT（全局 B）
    if (
      EraChara.get(atker).talent.initiative === 1 &&
      EraChara.get(atker).cflag.rest_flag & 32
    ) {
      // 先制不可
      if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
        era.print('因为障碍物的阻挡未能先发制人……');
      }
    } else if (EraChara.get(atker).talent.initiative === 1) {
      await duel_attack(atker, 2, defer, 1, rand_n, move_ctx);
    }
    break;
  }

  // 勇者側の先制
  for (let turn = 0; turn < 3; turn += 1) {
    let defer;
    if (turn === 0) {
      defer = enemy;
    } else if (turn === 1) {
      defer = EraChara.get(enemy).cflag.companion_a;
    } else if (turn === 2) {
      defer = EraChara.get(enemy).cflag.companion_b;
    } else {
      break;
    }
    if (defer <= 0) {
      continue;
    }
    // select_slave 的注释段——现在の仕様では奴隷配下が盾に
    // なるためコメントアウト，结构保留不移植
    if (
      EraChara.get(defer).talent.initiative === 1 &&
      EraChara.get(defer).cflag.rest_flag & 32
    ) {
      if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
        era.print('因为障碍物的阻挡未能先发制人……');
      }
    } else if (EraChara.get(defer).talent.initiative === 1) {
      era_flag.target = defer;
      await battle.enemy_attack(defer, 2, rand_n, move_ctx);
    }
  }

  // === メインフェイズ ===
  for (let turn = 0; turn < 20; turn += 1) {
    // 時間切れ
    if (turn > 15) {
      if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
        era.print(`${chara_name(arg0)}逃跑了………`);
      }
      EraChara.get(arg0).base.willpower -= rand_n(30);
      break;
    }

    // パラメータ表示（FLAG:5 & 32，近似同 dungeon-battle 版）
    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      era.drawLine();
      era.print(` ${chara_name(arg0)}`);
      era.print(
        ` HP ${EraChara.get(arg0).base.stamina}/${EraChara.get(arg0).maxbase.stamina}`,
      );
      era.print(
        ` 气 ${EraChara.get(arg0).base.willpower}/${EraChara.get(arg0).maxbase.willpower}`,
      );
      era.print(` 攻 ${EraChara.get(arg0).cflag.attack}`);
      era.print(` 防 ${EraChara.get(arg0).cflag.defense}`);
      await era.waitAnyKey();
      battle.monster_list();
      await era.waitAnyKey();
      era.print('--- VS ---');
      await era.waitAnyKey();
      era.drawLine();
      era.print(
        ` ${chara_name(enemy)}${sidea > 0 ? `  | ${chara_name(sidea)}` : ''}${sideb > 0 ? `  | ${chara_name(sideb)}` : ''}`,
      );
      era.print(
        ` HP ${EraChara.get(enemy).base.stamina}/${EraChara.get(enemy).maxbase.stamina}${sidea > 0 ? `  | HP ${EraChara.get(sidea).base.stamina}/${EraChara.get(sidea).maxbase.stamina}` : ''}${sideb > 0 ? `  | HP ${EraChara.get(sideb).base.stamina}/${EraChara.get(sideb).maxbase.stamina}` : ''}`,
      );
      era.print(
        ` 气 ${EraChara.get(enemy).base.willpower}/${EraChara.get(enemy).maxbase.willpower}${sidea > 0 ? `  | 气 ${EraChara.get(sidea).base.willpower}/${EraChara.get(sidea).maxbase.willpower}` : ''}${sideb > 0 ? `  | 气 ${EraChara.get(sideb).base.willpower}/${EraChara.get(sideb).maxbase.willpower}` : ''}`,
      );
      era.print(
        ` 攻 ${EraChara.get(enemy).cflag.attack}${sidea > 0 ? `  | 攻 ${EraChara.get(sidea).cflag.attack}` : ''}${sideb > 0 ? `  | 攻 ${EraChara.get(sideb).cflag.attack}` : ''}`,
      );
      era.print(
        ` 防 ${EraChara.get(enemy).cflag.defense}${sidea > 0 ? `  | 防 ${EraChara.get(sidea).cflag.defense}` : ''}${sideb > 0 ? `  | 防 ${EraChara.get(sideb).cflag.defense}` : ''}`,
      );
      era.drawLine();
    }

    // 戦闘を行うキャラの選択
    const defer = battle.select_atker(enemy, turn);
    const minion_column = select_slave(arg0, turn); // -1 = 奴隶本体
    // 旧判据是「返回值 >= 99」：选中时返回值是数量槽地址（99/199/299），
    // 没选中时返回奴隶号本身——于是奴隶号 >= 99 也会走进怪物分支。列号制
    // 下第一种来源消失了，第二种照样存在，所以这里把两种来源分开写、行为
    // 照旧（这条量纲混淆是缺陷，另开工单修）。
    let atker = arg0;
    if (minion_column >= 0 || arg0 >= 99) {
      atker = defer;
    }
    era_flag.target = atker; // A = RESULT

    if (minion_column >= 0) {
      // 怪物が選択された場合、怪物戦闘と同じ処理になる
      era_flag.target = defer; // A = DEFER = 勇者
      // 先攻後攻決定
      const speed = battle.speed_plus(defer, rand_n);
      let interrupted = false;
      if (speed > 0) {
        if ((await battle.enemy_attack(atker, 0, rand_n, move_ctx)) === 0) {
          if (
            (await battle.monster_attack(atker, turn, rand_n, move_ctx)) === 999
          ) {
            interrupted = true;
          }
        } else if (
          (await battle.enemy_attack(atker, 0, rand_n, move_ctx)) === 999
        ) {
          interrupted = true;
        }
      } else {
        const r1 = await battle.monster_attack(atker, turn, rand_n, move_ctx);
        if (r1 === 0) {
          if ((await battle.enemy_attack(atker, 1, rand_n, move_ctx)) === 999) {
            interrupted = true;
          }
        } else if (r1 === 999) {
          interrupted = true;
        }
      }
      if (interrupted) {
        if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
          era.print('战斗中断');
        }
        break;
      }

      // ATKER = DEFER = 勇者 / ARG:0 = 奴隶
      const dc = death_check2(arg0, atker);
      if (dc === 2) {
        if ((settings & SETTING_MASK.HERO_CONCEDED_LEWD) !== 0) {
          await pc_ryou(arg0, atker, rand_n);
        }
        break;
      }
      if (dc === 1) {
        break;
      }
      continue;
    }

    // === 配下怪物データの取得·怪物の攻撃 ===
    if (EraChara.get(atker).cflag.subjugated_monster >= 100) {
      monster_data(
        EraChara.get(atker).cflag.subjugated_monster,
        3,
        atker,
        -1,
        -1,
        rand_n,
      );
      await slave_monster_attack_to_enemy(atker, defer);
    }
    if (EraChara.get(defer).cflag.subjugated_monster >= 100) {
      monster_data(
        EraChara.get(defer).cflag.subjugated_monster,
        4,
        -1,
        defer,
        -1,
        rand_n,
      );
      await slave_monster_attack_to_slave(atker, defer);
    }

    if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
      era.drawLine();
    }

    // === 先攻後攻決定（ATKER = 奴隷 / DEFER = 勇者）===
    const speed = speed_plus2(atker, defer, rand_n);
    let interrupted = false;
    if (speed > 0) {
      // 奴隷先攻
      await duel_attack(atker, 0, defer, 1, rand_n, move_ctx);
      const dc = death_check2(atker, defer);
      if (dc === 2) {
        if ((settings & SETTING_MASK.HERO_CONCEDED_LEWD) !== 0) {
          await pc_ryou(atker, defer, rand_n);
        }
        break;
      }
      if (dc === 1) {
        break;
      }
      // 勇者後攻（SIF RESULT == 0——death_check2 返回 0 时才打）
      if (dc === 0) {
        if ((await duel_attack(defer, 1, atker, 0, rand_n, move_ctx)) === 999) {
          interrupted = true;
        }
      }
      if (interrupted) {
        if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
          era.print('战斗中断');
        }
        break;
      }
    } else {
      // 勇者先攻
      await duel_attack(defer, 0, atker, 0, rand_n, move_ctx);
      const dc = death_check2(atker, defer);
      if (dc === 2) {
        if ((settings & SETTING_MASK.HERO_CONCEDED_LEWD) !== 0) {
          await pc_ryou(atker, defer, rand_n);
        }
        break;
      }
      if (dc === 1) {
        break;
      }
      // 奴隷後攻
      if (dc === 0) {
        if ((await duel_attack(atker, 1, defer, 1, rand_n, move_ctx)) === 999) {
          interrupted = true;
        }
      }
      if (interrupted) {
        if ((settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {
          era.print('战斗中断');
        }
        break;
      }
    }

    // 循环尾的再判定
    const dc = death_check2(atker, defer);
    if (dc === 2) {
      if ((settings & SETTING_MASK.HERO_CONCEDED_LEWD) !== 0) {
        await pc_ryou(atker, defer, rand_n);
      }
      break;
    }
    if (dc === 1) {
      break;
    }
    EraChara.get(atker).base.willpower -= rand_n(20);
    EraChara.get(defer).base.willpower -= rand_n(20);
  }

  // === 装備の回復（四方）===
  await weapon_restore(arg0);
  await weapon_restore(enemy);
  let mate = EraChara.get(enemy).cflag.companion_a;
  if (mate > 0) {
    await weapon_restore(mate);
  }
  mate = EraChara.get(enemy).cflag.companion_b;
  if (mate > 0) {
    await weapon_restore(mate);
  }

  // === 返り値（B = 败者号，显式传出）===
  era_flag.target = arg0; // A = ARG:0
  if (EraChara.get(arg0).cflag.state === 0) {
    era.print(`${chara_name(arg0)}败给了勇者，回到了魔王身边。`);
    return { result: 1, loser: 0 };
  }
  if (EraChara.get(arg0).cflag.state === 9) {
    era.print(`${chara_name(arg0)}败给了勇者，成为了狂王的东西。`);
    return { result: 1, loser: 0 };
  }
  if (EraChara.get(enemy).cflag.state === 0) {
    return { result: 2, loser: enemy };
  }
  if (sidea > 0 && EraChara.get(sidea).cflag.state === 0) {
    return { result: 2, loser: sidea };
  }
  if (sideb > 0 && EraChara.get(sideb).cflag.state === 0) {
    return { result: 2, loser: sideb };
  }
  return { result: 0, loser: 0 };
}

module.exports = {
  clitoris_word,
  get_tatoo,
  tatoo_locate_name,
  select_slave,
  speed_plus2,
  attack_chara_extra_dmg_battle2,
  duel_attack,
  slave_monster_attack_to_enemy,
  slave_monster_attack_to_slave,
  death_check2,
  spy_battle,
  dungeon_spy,
  dungeon_battle2_party,
};
