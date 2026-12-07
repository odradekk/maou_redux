// 变异条目表切片：issue #345（阶段 5a L14）怪物技能与两处战斗接入。
/** 本分片条数（门 1）：增删条目必须同步改它，理由见 tools/mutation-check.mjs 头注 */
export const COUNT = 43; // #641 起 -2（M7175/M7177 名单复辟检查随存根名单机制移除）；#651 起 -1+1（M7154 破铠吐息反向钉子随缺陷修复删除；+1 M13160 文案实伤一致回归检查）；#935 起 +5（M18428-M18432：精英改按 chara 域结算——等级、叫名、地形攻击、地形类型、类型 0 的增益闸门），M7171/M7174 两条反向钉随缺陷修复翻成正向

export default [
  {
    desc: 'M7140 monster_skill 三分之一不发动检查删除',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  if (rand(3) === 0) {\n    return 0;\n  }\n  dmg += Math.trunc(dmg / 2);',
    replace:
      '  if (false) {\n    return 0;\n  }\n  dmg += Math.trunc(dmg / 2);',
    tests: ['monster-skill'],
    must_mention: '三分之一不发动',
  },
  {
    desc: 'M7141 monster_skill 伤害强化删除',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  dmg += Math.trunc(dmg / 2);',
    replace: '  dmg += 0; // 变异：伤害强化删除',
    tests: ['monster-skill'],
    must_mention: '强化伤害',
  },
  {
    desc: 'M7142 monster_skill 伤害上限改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  dmg = Math.min(dmg, 400);',
    replace: '  dmg = Math.min(dmg, 399); // 变异：上限',
    tests: ['monster-skill'],
    must_mention: '钳在 400',
  },
  {
    desc: 'M7143 monster_skill 参数下降除数改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  let palam_down = Math.trunc(dmg / 5) + 1;',
    replace: '  let palam_down = Math.trunc(dmg / 6) + 1; // 变异：除数',
    tests: ['monster-skill'],
    must_mention: '十八种技能逐项',
  },
  {
    desc: 'M7144 monster_skill 参数下降上限改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  palam_down = Math.min(palam_down, 50);',
    replace: '  palam_down = Math.min(palam_down, 49); // 变异：上限',
    tests: ['monster-skill'],
    must_mention: '参数下降分别钳在 400 和 50',
  },
  {
    desc: 'M7145 粘液捕获误用强化伤害',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    EraChara.get(target).base.willpower -= level;',
    replace:
      '    EraChara.get(target).base.willpower -= dmg; // 变异：误用强化伤害',
    tests: ['monster-skill'],
    must_mention: '按未强化等级扣气力',
  },
  {
    desc: 'M7146 落穴捕获 HP 扣减删除',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    EraChara.get(target).base.stamina -= level;\n  } else if (skill === 3) {',
    replace: '    // 变异：落穴 HP 扣减删除\n  } else if (skill === 3) {',
    tests: ['monster-skill'],
    must_mention: '十八种技能逐项',
  },
  {
    desc: 'M7147 藤蔓捕获误用强化伤害',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '      `${monster_name}的藤蔓夺取了对手身体的自由！（攻击-${palam_down}）`,\n    );\n    EraChara.get(target).cflag.attack -= palam_down;',
    replace:
      '      `${monster_name}的藤蔓夺取了对手身体的自由！（攻击-${palam_down}）`,\n    );\n    EraChara.get(target).cflag.attack -= dmg; // 变异',
    tests: ['monster-skill'],
    must_mention: '十八种技能逐项',
  },
  {
    desc: 'M7148 透明防御增量改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  } else if (skill === 5) {\n    await print_battle_line(`${monster_name}变为透明了……（防御+2）`);\n    self.add_defense(2);',
    replace:
      '  } else if (skill === 5) {\n    await print_battle_line(`${monster_name}变为透明了……（防御+2）`);\n    self.add_defense(1); // 变异',
    tests: ['monster-skill'],
    must_mention: '十八种技能逐项',
  },
  {
    desc: 'M7149 迷失的第二次随机判定改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    self.add_defense(5);\n  } else if (skill === 8) {\n    if (rand(3) === 0) {\n      await print_battle_line(`${chara_name(target)}迷失了！`);',
    replace:
      '    self.add_defense(5);\n  } else if (skill === 8) {\n    if (rand(3) === 2) {\n      await print_battle_line(`${chara_name(target)}迷失了！`);',
    tests: ['monster-skill'],
    must_mention: '十八种技能逐项',
  },
  {
    desc: 'M7150 吐息伤害倍率改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  } else if (skill === 9) {\n    const breath = Math.trunc((dmg * 3) / 2);\n    await print_battle_line(`${monster_name}喷出了吐息！！（HP-${breath}）`);',
    replace:
      '  } else if (skill === 9) {\n    const breath = dmg; // 变异：倍率删除\n    await print_battle_line(`${monster_name}喷出了吐息！！（HP-${breath}）`);',
    tests: ['monster-skill'],
    must_mention: '十八种技能逐项',
  },
  {
    desc: 'M7151 麻痹参数倍率改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    const paralysis = Math.trunc((palam_down * 3) / 2);',
    replace: '    const paralysis = palam_down; // 变异：倍率删除',
    tests: ['monster-skill'],
    must_mention: '十八种技能逐项',
  },
  {
    desc: 'M7152 monster_skill 诱惑善恶值改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '      `${monster_name}诱惑着对手……（善恶值:-2 好感度+4）`,\n    );\n    EraChara.get(target).cflag.affection += 4; // CFLAG:2 = 好感度（跨 chara 域）\n    karma(target, -2);',
    replace:
      '      `${monster_name}诱惑着对手……（善恶值:-2 好感度+4）`,\n    );\n    EraChara.get(target).cflag.affection += 4; // CFLAG:2 = 好感度（跨 chara 域）\n    karma(target, -1); // 变异',
    tests: ['monster-skill'],
    must_mention: '好感度与善恶值',
  },
  {
    desc: 'M7153 monster_skill 经验吸取等级检查删除',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    await print_battle_line(`${monster_name}发动经验吸取！！（经验值-${dmg}）`);\n    EraChara.get(target).exp.battle_exp -= dmg;\n    await chara_lv_check(target);\n  } else if (skill === 14) {',
    replace:
      '    await print_battle_line(`${monster_name}发动经验吸取！！（经验值-${dmg}）`);\n    EraChara.get(target).exp.battle_exp -= dmg;\n    // 变异：等级检查删除\n  } else if (skill === 14) {',
    tests: ['monster-skill'],
    must_mention: '调用等级检查并同步四维',
  },
  {
    desc: 'M7155 魔力吸取防御增量改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    EraChara.get(target).base.willpower -= drain;\n    self.add_defense(4);',
    replace:
      '    EraChara.get(target).base.willpower -= drain;\n    self.add_defense(3); // 变异',
    tests: ['monster-skill'],
    must_mention: '十八种技能逐项',
  },
  {
    desc: 'M7156 射击 HP 扣减删除',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    EraChara.get(target).base.stamina -= dmg;\n  } else if (skill === 17) {\n    await monster_room_skill(target, user, 1);',
    replace:
      '    // 变异：射击 HP 扣减删除\n  } else if (skill === 17) {\n    await monster_room_skill(target, user, 1);',
    tests: ['monster-skill'],
    must_mention: '十八种技能逐项',
  },
  {
    desc: 'M7157 普通怪物地形技能使用错误列头',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  } else if (skill === 17) {\n    await monster_room_skill(target, user, 1);\n  } else if (skill === 18) {\n    await print_battle_line(\n      `${monster_name}从身上的肉便器吸收着体力……（防御+2）`,',
    replace:
      '  } else if (skill === 17) {\n    await monster_room_skill(target, user + 1, 1); // 变异\n  } else if (skill === 18) {\n    await print_battle_line(\n      `${monster_name}从身上的肉便器吸收着体力……（防御+2）`,',
    tests: ['monster-skill'],
    must_mention: '十八种技能逐项',
  },
  {
    desc: 'M7158 商店街地形 HP 倍率改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    EraChara.get(target).base.stamina -= level * 2;\n    self.add_attack(1);',
    replace:
      '    EraChara.get(target).base.stamina -= level; // 变异\n    self.add_attack(1);',
    tests: ['monster-skill'],
    must_mention: '七种房间逐项',
  },
  {
    desc: 'M7159 沼地地形攻击增量改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    EraChara.get(target).base.willpower -= level * 2;\n    self.add_attack(2);',
    replace:
      '    EraChara.get(target).base.willpower -= level * 2;\n    self.add_attack(1); // 变异',
    tests: ['monster-skill'],
    must_mention: '沼地攻击 +2',
  },
  {
    desc: 'M7160 人间牧场库存检查改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  } else if (room === 502 && era_flag.meat_toilet_count > 0) {',
    replace: '  } else if (room === 502 && era_flag.meat_toilet_count > 1) {',
    tests: ['monster-skill'],
    must_mention: '牧场与博物馆没有库存时不发动',
  },
  {
    desc: 'M7161 冰室地形防御增量改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    self.add_attack(2);\n    self.add_defense(2);\n  } else if (room === 504)',
    replace:
      '    self.add_attack(2);\n    self.add_defense(1); // 变异\n  } else if (room === 504)',
    tests: ['monster-skill'],
    must_mention: '冰室防御 +2',
  },
  {
    desc: 'M7162 热砂低防御检查改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    if (self.defense() > 2) {',
    replace: '    if (self.defense() >= 2) { // 变异',
    tests: ['monster-skill'],
    must_mention: '不把低防御再减一',
  },
  {
    desc: 'M7163 迷宫地形防御增量改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  } else if (room === 505) {\n    await print_battle_line(`${monster_name}躲进了迷宫里。（防御+5）`);\n    self.add_defense(5);',
    replace:
      '  } else if (room === 505) {\n    await print_battle_line(`${monster_name}躲进了迷宫里。（防御+5）`);\n    self.add_defense(4); // 变异',
    tests: ['monster-skill'],
    must_mention: '七种房间逐项',
  },
  {
    desc: 'M7164 博物馆地形伤害倍率改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  } else if (room === 506 && era_flag.exhibit_count > 0) {\n    const damage = Math.trunc((level * 3) / 2);',
    replace:
      '  } else if (room === 506 && era_flag.exhibit_count > 0) {\n    const damage = level; // 变异：倍率删除',
    tests: ['monster-skill'],
    must_mention: '七种房间逐项',
  },
  {
    desc: 'M7165 slave_monster_skill 三分之一不发动检查删除',
    file: 'ere/system/dungeon/monster-skill.js',
    find: 'async function slave_monster_skill(target, cid, rand = default_rand) {\n  if (rand(3) === 0) {',
    replace:
      'async function slave_monster_skill(target, cid, rand = default_rand) {\n  if (false) {',
    tests: ['monster-skill'],
    must_mention: 'RAND:3 == 0 不发动',
  },
  {
    desc: 'M7166 精英素质池被顺手修成从 470 开始',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  for (let talent = 401; talent < 500; talent += 1) {',
    replace: '  for (let talent = 470; talent < 500; talent += 1) { // 变异',
    tests: ['monster-skill'],
    must_mention: '401–469 时减 470 为负并浪费行动',
  },
  {
    desc: 'M7167 精英多技能随机选择被固定为最后一项',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  const selected = skills.length === 1 ? 0 : rand(skills.length);',
    replace: '  const selected = skills.length - 1; // 变异：不随机',
    tests: ['monster-skill'],
    must_mention: '随机选中 401–469',
  },
  {
    desc: 'M7168 素质到技能号的 470 偏移改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  const skill = skills[selected] - 470;',
    replace: '  const skill = skills[selected] - 469; // 变异',
    tests: ['monster-skill'],
    must_mention: '471 - 470 = 粘液捕获',
  },
  {
    desc: 'M7169 use_monster_skill 不再覆盖传入等级',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  dmg = self.level + EraChara.get(0).cflag.level;',
    replace: '  dmg += 0; // 变异：保留传入等级',
    tests: ['monster-skill'],
    must_mention: '传入的精英等级会被自身等级重算覆盖',
  },
  {
    desc: 'M7170 use_monster_skill 参数下降除数改坏',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  const palam_down = Math.trunc(dmg / 3) + 1;',
    replace: '  const palam_down = Math.trunc(dmg / 5) + 1; // 变异',
    tests: ['monster-skill'],
    must_mention: '按精英自身的等级与攻防结算',
  },
  {
    desc: 'M7171 精英防御增益写到自己的攻击力上（取错字段）',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '      add_defense: (value) => {\n        EraChara.get(user).cflag.defense += value;\n      },',
    replace:
      '      add_defense: (value) => {\n        EraChara.get(user).cflag.attack += value; // 变异：取错字段\n      },',
    tests: ['monster-skill'],
    must_mention: '精英的攻防增益落在自己身上',
  },
  {
    desc: 'M7172 精英麻痹误用参数下降值',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  } else if (skill === 10) {\n    await print_battle_line(`${user_name}喷出了麻痹气体！！（攻击-${dmg}）`);\n    EraChara.get(target).cflag.attack -= dmg;',
    replace:
      '  } else if (skill === 10) {\n    await print_battle_line(`${user_name}喷出了麻痹气体！！（攻击-${dmg}）`);\n    EraChara.get(target).cflag.attack -= palam_down; // 变异',
    tests: ['monster-skill'],
    must_mention: '按精英自身的等级与攻防结算',
  },
  {
    desc: 'M7173 精英混乱误用普通怪物伤害',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  } else if (skill === 12) {\n    const confusion = Math.trunc((palam_down * 3) / 2);',
    replace:
      '  } else if (skill === 12) {\n    const confusion = Math.trunc((dmg * 3) / 2); // 变异',
    tests: ['monster-skill'],
    must_mention: '按精英自身的等级与攻防结算',
  },
  {
    desc: 'M7174 精英肉铠写回战斗列（增益又落到别人的槽上）',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    self.add_defense(2);\n  }\n  return 0;\n}\n\nmodule.exports',
    replace:
      '    battle_column(user).defense += 2; // 变异：写回战斗列\n  }\n  return 0;\n}\n\nmodule.exports',
    tests: ['monster-skill'],
    must_mention: '精英的攻防增益落在自己身上',
  },
  {
    desc: 'M7176 怪物战斗入口不再透传随机源',
    file: 'ere/system/dungeon/dungeon-battle.js',
    find: '    (await monster_skill_mod.monster_skill(arg0, skill_no, monid, rand)) === 999',
    replace:
      '    (await monster_skill_mod.monster_skill(arg0, skill_no, monid)) === 999',
    tests: ['monster-skill'],
    must_mention: '透传确定性随机源',
  },
  {
    desc: 'M7178 精英战斗入口不再透传随机源',
    file: 'ere/system/dungeon/dungeon-battle2.js',
    find: '  if ((await monster_skill_mod.slave_monster_skill(arg2, arg0, rand)) === 999) {',
    replace:
      '  if ((await monster_skill_mod.slave_monster_skill(arg2, arg0)) === 999) {',
    tests: ['monster-skill'],
    must_mention: '透传确定性随机源',
  },
  {
    desc: 'M7179 战斗日志检查被恒关闭',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '  if ((era_flag.game_settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {',
    replace: '  if (false) { // 变异：日志恒关闭',
    tests: ['monster-skill'],
    must_mention: '战斗日志开启时等待输出',
  },
  {
    desc: 'M13160 破铠吐息文案回退显示 level*2（#651 修好的文案实伤一致不回潮）',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '`${monster_name}喷出了破坏铠甲的吐息！！（HP-${breath} 防御-${palam_down}）`,',
    replace:
      '`${monster_name}喷出了破坏铠甲的吐息！！（HP-${level * 2} 防御-${palam_down}）`, // 变异：文案回退（与实伤不一致）',
    tests: ['monster-skill'],
    must_mention: '文案与实伤一致',
  },
  // —— #935：精英（角色号）改按 chara 域结算，不再借战斗列 ——
  {
    desc: 'M18428 精英等级改读战斗列（角色号又当列号用）',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '      level: EraChara.get(user).cflag.level,',
    replace: '      level: battle_column(user).level, // 变异：等级取错表',
    tests: ['monster-skill'],
    must_mention: '按精英自身的等级与攻防结算',
  },
  {
    desc: 'M18429 精英显示名回退成从战斗列拼怪物名',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '      name: user_name,',
    replace:
      '      name: monstername(battle_column(user).id), // 变异：名取错表',
    tests: ['monster-skill'],
    must_mention: '精英射击用叫名',
  },
  {
    desc: 'M18430 精英的地形攻击增益写到防御力上（取错字段）',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '      add_attack: (value) => {\n        EraChara.get(user).cflag.attack += value;\n      },',
    replace:
      '      add_attack: (value) => {\n        EraChara.get(user).cflag.defense += value; // 变异：取错字段\n      },',
    tests: ['monster-skill'],
    must_mention: '精英路径的地形增益加到角色自己身上',
  },
  {
    desc: 'M18431 精英的地形技能按列结算（角色号又当列号用）',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    await monster_room_skill(target, user, user_type, user_name);',
    replace:
      '    await monster_room_skill(target, user, 1, user_name); // 变异：精英按列结算',
    tests: ['monster-skill'],
    must_mention: '精英的攻防增益落在自己身上',
  },
  {
    desc: 'M18432 未知使用者类型的防御增益也算数',
    file: 'ere/system/dungeon/monster-skill.js',
    find: '    if (user_type === 1 || user_type === 2) {',
    replace: '    if (true) { // 变异：类型 0 也算增益',
    tests: ['monster-skill'],
    must_mention: '未知类型只演出不增益',
  },
];
