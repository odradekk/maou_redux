// issue #470（Q13 侵略残余·3）：ARCANA_BATTLE / ARCANA_FORT /
// INVASION_RYOUZYOKU 的变异条目与 GROUP_BATTLE 判死登记的回归检查。
/** 本分片条数（门 1）：增删条目必须同步改它，理由见 tools/mutation-check.mjs 头注 */
export const COUNT = 53; // #887 +1（M17850：回合结算反向引用 page-invasion，分层守卫） // #872 +1（M16507：sengen_video 数量读数走 rule） // #724 +1（M14498：要塞勇者选择换屏） // #470：首批 M10300-M10317（ARCANA_BATTLE 17 条 +
// 1 条 dungeon-battle2.js 攻击演出解码修复的回退检查）+ 第二批
// M10318-M10345（ARCANA_FORT 15 条 + INVASION_RYOUZYOKU 13 条；
// GROUP_BATTLE 判死无代码可变异，只有 RULINGS 登记的检查）+ 第三批
// M10346-M10348（独立审查后补钉的三条：拼名、FLAG:500 档、FLAG:60 循环）
// #612 起 +1（M12305：按钮正文补回「- 」分隔符——补回点被改回时
// 对应的 rendered 断言必须红）；#655（F9）净 0：删反向变异 M10344（藤蔓旁白
// 战场表重复分支已修正为天神宫 5 档），+1 M13355 守修正后的 5 档称呼；

export default [
  {
    desc: 'M10300 ARCANA_BATTLE 弹药补充 15 改 7（BATTLE2 的字面量混入）',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'EraChara.get(atker).cflag.ammunition = 15;\n  EraChara.get(defer).cflag.ammunition = 15;',
    replace:
      'EraChara.get(atker).cflag.ammunition = 7;\n  EraChara.get(defer).cflag.ammunition = 7;',
    tests: ['invasion-arcana-battle'],
    must_mention: '元勇者弹药 15',
  },
  {
    desc: 'M10301 平局方向改坏（X >= Y 改 X > Y，平局归圣灵先攻）',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'if (speed >= 0) {',
    replace: 'if (speed > 0) {',
    tests: ['invasion-arcana-battle'],
    must_mention: '平局归奴隶先攻',
  },
  {
    desc: 'M10302 超时阈值 TURN > 15 改 > 10',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'if (turn > 15) {',
    replace: 'if (turn > 10) {',
    tests: ['invasion-arcana-battle'],
    must_mention: '元勇者气力',
  },
  {
    desc: 'M10303 主循环上界 20 回合改 10（永远到不了超时档）',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'for (let turn = 0; turn < 20; turn += 1) {',
    replace: 'for (let turn = 0; turn < 10; turn += 1) {',
    tests: ['invasion-arcana-battle'],
    must_mention: '元勇者气力',
  },
  {
    desc: 'M10304 超时撤退损耗 RAND:30 改 RAND:20',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'EraChara.get(atker).base.willpower -= rand(30);',
    replace: 'EraChara.get(atker).base.willpower -= rand(20);',
    tests: ['invasion-arcana-battle'],
    must_mention: '元勇者气力',
  },
  {
    desc: 'M10305 双方回合损耗删（RAND:20 恒 0）',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'EraChara.get(atker).base.willpower -= rand(20);\n    EraChara.get(defer).base.willpower -= rand(20);',
    replace:
      'EraChara.get(atker).base.willpower -= 0;\n    EraChara.get(defer).base.willpower -= 0;',
    tests: ['invasion-arcana-battle'],
    must_mention: '元勇者气力',
  },
  {
    desc: 'M10306 DEATH_CHECK4 狂王线位 7（128）改位 6（64）',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'const crazy = era_flag.game_settings & SETTING_MASK.NTR;',
    replace:
      'const crazy = era_flag.game_settings & SETTING_MASK.AUTO_TRAP_REFILL;',
    tests: ['invasion-arcana-battle'],
    must_mention: '狂王线状态 9',
  },
  {
    desc: 'M10307 圣灵投降档 HP≤300 改 HP≤150',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'if (EraChara.get(defer).base.stamina <= 300) {',
    replace: 'if (EraChara.get(defer).base.stamina <= 150) {',
    tests: ['invasion-arcana-battle'],
    must_mention: '骑士 HP 176',
  },
  {
    desc: 'M10308 元勇者通常线投降档 HP≤300 改 HP≤150',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'if (EraChara.get(atker).base.stamina <= 300) {',
    replace: 'if (EraChara.get(atker).base.stamina <= 150) {',
    tests: ['invasion-arcana-battle'],
    must_mention: '元勇者通常线三档',
  },
  {
    desc: 'M10309 999 的 BREAK 挪出显示检查（BATTLE2 写法，显示关也中断）',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: '// RESULT == 999：BREAK 嵌在 IF FLAG:5 & 32 内（文件头）\n      if (result === 999 && (settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {',
    replace:
      '// RESULT == 999：BREAK 嵌在 IF FLAG:5 & 32 内（文件头）\n      if (result === 999) {',
    tests: ['invasion-arcana-battle'],
    must_mention: '显示关时 999 不退出循环',
  },
  {
    desc: 'M10310 奴隶先攻段的中断行改坏（战斗中断了→中断）',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: "if (result === 999 && (settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {\n        era.print('战斗中断了');\n        break;\n      }\n    } else {",
    replace:
      "if (result === 999 && (settings & SETTING_MASK.SHOW_BATTLE_LOG) !== 0) {\n        era.print('中断');\n        break;\n      }\n    } else {",
    tests: ['invasion-arcana-battle'],
    must_mention: '战斗中断了',
  },
  {
    desc: 'M10311 元勇者先制的先制打击（arg1=2）改普通先手（arg1=0）',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'await battle2.duel_attack(atker, 2, defer, 3, rand, move_ctx);',
    replace: 'await battle2.duel_attack(atker, 0, defer, 3, rand, move_ctx);',
    tests: ['invasion-arcana-battle'],
    must_mention: '两次打击累计',
  },
  {
    desc: 'M10312 先制圣灵的先制打击（arg1=2）改普通先手（arg1=0）',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'await battle2.duel_attack(defer, 2, atker, 2, rand, move_ctx);',
    replace: 'await battle2.duel_attack(defer, 0, atker, 2, rand, move_ctx);',
    tests: ['invasion-arcana-battle'],
    must_mention: '元勇者 HP -6',
  },
  {
    desc: 'M10313 元勇者先制体质 252 改 251（先制永不触发）',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'if (EraChara.get(atker).talent.initiative === 1) {',
    replace: 'if (EraChara.get(atker).talent.ninjutsu === 1) {',
    tests: ['invasion-arcana-battle'],
    must_mention: '两次打击累计',
  },
  {
    desc: 'M10314 败北叙述条件反转（骑士在任 !== 2 才打印）',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'if (EraChara.get(defer).cflag.state === 2) {',
    replace: 'if (EraChara.get(defer).cflag.state !== 2) {',
    tests: ['invasion-arcana-battle'],
    must_mention: '骑士退场时不打元勇者败北叙述',
  },
  {
    desc: 'M10315 胜利返回条件改坏（状态 === 0 改 === 2）',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'if (EraChara.get(defer).cflag.state === 0) {',
    replace: 'if (EraChara.get(defer).cflag.state === 2) {',
    tests: ['invasion-arcana-battle'],
    must_mention: '骑士投降 → RETURN 2',
  },
  {
    desc: 'M10316 骑士侧 WEAPON_RESTORE 删（只恢复元勇者）',
    file: 'ere/system/invasion/invasion-arcana-battle.js',
    find: 'await weapon_restore(atker);\n  await weapon_restore(defer);',
    replace: 'await weapon_restore(atker);',
    tests: ['invasion-arcana-battle'],
    must_mention: '骑士攻防重算',
  },
  {
    desc: 'M10317 duel_attack 攻击演出的解码回退（show 改空对象，+undefined 复现）',
    file: 'ere/system/dungeon/dungeon-battle2.js',
    find: 'const show = decode_equip_no(w.存储编号);',
    replace: 'const show = {};',
    tests: ['invasion-arcana-battle'],
    must_mention: '平局归奴隶先攻',
  },
  // —— 第二批：ARCANA_FORT（M10318-M10330）——
  {
    desc: 'M10318 门的位掩码西/南互换（1: 4, 2: 2 改 1: 2, 2: 4）',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: '{ 0: 1, 1: 4, 2: 2, 3: 8 }[tmp_arcana];',
    replace: '{ 0: 1, 1: 2, 2: 4, 3: 8 }[tmp_arcana];',
    tests: ['invasion-arcana-fort'],
    must_mention: '门 1 置位 4',
  },
  {
    desc: 'M10319 北门的年龄换算 18 改 17（体型回写取错档）',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: '{ 0: 21, 1: 27, 2: 24, 3: 18 }[tmp_arcana];',
    replace: '{ 0: 21, 1: 27, 2: 24, 3: 17 }[tmp_arcana];',
    tests: ['invasion-arcana-fort'],
    must_mention: '年龄',
  },
  {
    desc: 'M10320 妊娠出撃可的位号 10 改 9',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: 'let pregnant_ok = (settings & SETTING_MASK.PREGNANCY_INTERCEPT) !== 0;',
    replace:
      'let pregnant_ok = (settings & SETTING_MASK.BATTLE_LOG_SKIP) !== 0;',
    tests: ['invasion-arcana-fort'],
    must_mention: '输入不合法',
  },
  {
    desc: 'M10321 体型回写闸门位 12 改 13',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: '    if (\n      (settings & SETTING_MASK.SHOW_AGE) !== 0 ||\n      (settings & SETTING_MASK.SHOW_SIZE) !== 0\n    ) {',
    replace:
      '    if (\n      (settings & SETTING_MASK.RACE_AGE) !== 0 ||\n      (settings & SETTING_MASK.SHOW_SIZE) !== 0\n    ) {',
    tests: ['invasion-arcana-fort'],
    must_mention: '年龄',
  },
  {
    desc: 'M10322 赏金倍率 1000 改 500',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: 'const gain = 1000 * EraChara.get(a_arcana).cflag.level;',
    replace: 'const gain = 500 * EraChara.get(a_arcana).cflag.level;',
    tests: ['invasion-arcana-fort'],
    must_mention: 'MONEY += 1000×等级',
  },
  {
    desc: 'M10323 金红桃的接頭語 400000（强击）改 300000',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: 'preset: 20, weapon: 50 + 10000 + 400000',
    replace: 'preset: 20, weapon: 50 + 10000 + 300000',
    tests: ['invasion-arcana-fort'],
    must_mention: '武器编码',
  },
  {
    desc: 'M10324 金红桃的初体验对象 105（狂王）改 100',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: 'EraChara.get(a_arcana).cflag.first_sex_partner = 105;',
    replace: 'EraChara.get(a_arcana).cflag.first_sex_partner = 100;',
    tests: ['invasion-arcana-fort'],
    must_mention: '初体验对象=狂王',
  },
  {
    desc: 'M10325 白梅花的自慰中毒 1 改 0',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: 'EraChara.get(a_arcana).abl.masturbation_addiction = 1;',
    replace: 'EraChara.get(a_arcana).abl.masturbation_addiction = 0;',
    tests: ['invasion-arcana-fort'],
    must_mention: '白梅花 自慰中毒',
  },
  {
    desc: 'M10326 候选条件的淫乱素质 76 改 86（贝丝的资格消失）',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: 'EraChara.get(cid).talent.lewd !== 1',
    replace: 'EraChara.get(cid).talent.blindly_obedient !== 1',
    tests: ['invasion-arcana-fort'],
    must_mention: '输入不合法！请输入以下值之一：0, 1000, 999, 1001',
  },
  {
    desc: 'M10327 已攻占的门渲染文案改坏（东方堡垒已攻占）',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: "era.print('[*] - 东方堡垒（已攻占）');",
    replace: "era.print('[*] - 东方堡垒（已破）');",
    tests: ['invasion-arcana-fort'],
    must_mention: '东门 [*] 行',
  },
  {
    desc: 'M10328 无候选提示行改坏',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: "await era.printAndWait('*没有可以攻击的勇士*');",
    replace: "await era.printAndWait('*没有可以攻击的勇者*');",
    tests: ['invasion-arcana-fort'],
    must_mention: '*没有可以攻击的勇士*',
  },
  {
    desc: 'M10329 四门全破的总结叙述文案改坏',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: "await era.printAndWait('圣灵骑士全部都被打倒了，四个据点也都被攻陷了。');",
    replace:
      "await era.printAndWait('圣灵骑士全部都被打倒了，四个据点都陷落了。');",
    tests: ['invasion-arcana-fort'],
    must_mention: '圣灵骑士全部都被打倒了，四个据点也都被攻陷了。',
  },
  {
    desc: 'M10330 捕获三人的档位列表漏掉 11（1011 档落空）',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: 'if (stage === 14 || stage === 13 || stage === 11 || stage === 7) {',
    replace: 'if (stage === 14 || stage === 13 || stage === 7) {',
    tests: ['invasion-arcana-fort'],
    must_mention: '进度：',
  },
  {
    desc: 'M10331 狂王线清槽的判定反向（上次调教对象 !== 本人）',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: 'if (era_flag.last_train_target === y_arcana) {',
    replace: 'if (era_flag.last_train_target !== y_arcana) {',
    tests: ['invasion-arcana-fort'],
    must_mention: 'FLAG:1 清槽',
  },
  {
    desc: 'M10332 助手清槽的判定改写成魔王本人（FLAG:2 误清）',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: 'if (era_flag.last_assistant === y_arcana) {',
    replace: 'if (era_flag.last_assistant === 0) {',
    tests: ['invasion-arcana-fort'],
    must_mention: 'FLAG:2 不是本人则不动',
  },
  // —— 第二批：INVASION_RYOUZYOKU（M10333-M10345，文件名意译为
  //     invasion-ravish.js，见该文件头）——
  {
    desc: 'M10333 侵攻点归一除数 5000 改 500',
    file: 'ere/system/invasion/invasion-ravish.js',
    find: 'const point = Math.floor(sinkou / 5000);',
    replace: 'const point = Math.floor(sinkou / 500);',
    tests: ['invasion-ravish'],
    must_mention: '4999 → 0 档',
  },
  {
    desc: 'M10334 怪物号抽取的 +100 底数改 +200（怪物表落空成骷髅）',
    file: 'ere/system/invasion/invasion-ravish.js',
    find: 'const x = (rand(9) + 1) * 10 + 100 + rand(5);',
    replace: 'const x = (rand(9) + 1) * 10 + 200 + rand(5);',
    tests: ['invasion-ravish'],
    must_mention: '列凌辱类型 1',
  },
  {
    desc: 'M10335 三列循环上界 3 改 2',
    file: 'ere/system/invasion/invasion-ravish.js',
    find: 'for (let count = 0; count < 3; count += 1) {',
    replace: 'for (let count = 0; count < 2; count += 1) {',
    tests: ['invasion-ravish'],
    must_mention: '列凌辱类型 1',
  },
  {
    desc: 'M10336 凌辱类型 > 0 的判定放宽到 >= 0（数量 0 也进旁白）',
    file: 'ere/system/invasion/invasion-ravish.js',
    find: 'if (row.rape_type > 0) {',
    replace: 'if (row.rape_type >= 0) {',
    tests: ['invasion-ravish'],
    must_mention: '类型 0 不打',
  },
  {
    desc: 'M10337 凌辱开场行的怪物名改印番号',
    file: 'ere/system/invasion/invasion-ravish.js',
    find: 'await era.printAndWait(`${item_name(row.id)}的凌辱开始了。`);',
    replace: 'await era.printAndWait(`${row.id}的凌辱开始了。`);',
    tests: ['invasion-ravish'],
    must_mention: '每列一次',
  },
  {
    desc: 'M10338 凌辱类型 1 派给史莱姆旁白',
    file: 'ere/system/invasion/invasion-ravish.js',
    find: 'await orc_inv(area, point, rand);',
    replace: 'await slime_inv(area, point, rand);',
    tests: ['invasion-ravish'],
    must_mention: '凌辱类型 1 → orc_inv',
  },
  {
    desc: 'M10339 兽人战场表的人间界三名字次序颠倒',
    file: 'ere/system/invasion/invasion-ravish.js',
    find: "1: ['看板娘', '女骑士', '少女'],",
    replace: "1: ['少女', '女骑士', '看板娘'],",
    tests: ['invasion-ravish'],
    must_mention: '战场表：',
  },
  {
    desc: 'M10340 兽人第一分支的侵攻点门槛 > 1 改 > 6',
    file: 'ere/system/invasion/invasion-ravish.js',
    find: 'if (rand(5) === 0 && sinkou > 1) {',
    replace: 'if (rand(5) === 0 && sinkou > 6) {',
    tests: ['invasion-ravish'],
    must_mention: '10000 → 2 档',
  },
  {
    desc: 'M10341 兽人第二分支的妊娠数上档 > 7 改 > 6',
    file: 'ere/system/invasion/invasion-ravish.js',
    find: 'if (sinkou > 7) {\n      era.print(`${l1}的妊娠数已经超过了三位数',
    replace:
      'if (sinkou > 6) {\n      era.print(`${l1}的妊娠数已经超过了三位数',
    tests: ['invasion-ravish'],
    must_mention: '门槛：',
  },
  {
    desc: 'M10342 史莱姆第一分支的侵攻点门槛 > 1 改 > 6',
    file: 'ere/system/invasion/invasion-ravish.js',
    find: '  if (rand(4) === 0 && sinkou > 1) {\n    await era.printAndWait(`成为俘虏的${l2}被往肛门里尽可能地注入了泥浆`);',
    replace:
      '  if (rand(4) === 0 && sinkou > 6) {\n    await era.printAndWait(`成为俘虏的${l2}被往肛门里尽可能地注入了泥浆`);',
    tests: ['invasion-ravish'],
    must_mention: '分支：',
  },
  {
    desc: 'M10343 女旁白的第一分支补上侵攻点门槛（其它函数同位置都有，唯独这里缺）',
    file: 'ere/system/invasion/invasion-ravish.js',
    find: '  if (rand(3) === 0) {',
    replace: '  if (rand(3) === 0 && sinkou > 1) {',
    tests: ['invasion-ravish'],
    must_mention: '分支：',
  },
  {
    desc: 'M10345 马旁白的第一分支检查反向（rand(2) === 0 改 === 1）',
    file: 'ere/system/invasion/invasion-ravish.js',
    find: "  if (rand(2) === 0) {\n    await era.printAndWait('魔王军将军骑的马的肚子下，吊着奇妙的肉块。');",
    replace:
      "  if (rand(2) === 1) {\n    await era.printAndWait('魔王军将军骑的马的肚子下，吊着奇妙的肉块。');",
    tests: ['invasion-ravish'],
    must_mention: '战场表：',
  },
  // —— 第三批：独立审查后的补钉（M10346-M10348）——
  {
    desc: 'M10346 捕获三人行里西门的拼名改坏（白梅花 → 金红桃）',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: "        last_one += '白梅花';",
    replace: "        last_one += '金红桃';",
    tests: ['invasion-arcana-fort'],
    must_mention: '进度：',
  },
  {
    desc: 'M10347 金红桃精液经验档的条件改坏（FLAG:500 == 0 改 == 3）',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: 'if (era_flag.crazylord_gender === 0 || era_flag.crazylord_gender === 2) {',
    replace:
      'if (era_flag.crazylord_gender === 3 || era_flag.crazylord_gender === 2) {',
    tests: ['invasion-arcana-fort'],
    must_mention: '性交经验',
  },
  {
    desc: 'M10348 FLAG:60 的升级循环只跑一级（i < level_ups 改 i < 1）',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: 'for (let i = 0; i < level_ups; i += 1) {',
    replace: 'for (let i = 0; i < 1; i += 1) {',
    tests: ['invasion-arcana-fort'],
    must_mention: '黑方片 105 → 107 级',
  },

  // —— #612：按钮正文的「- 」分隔符（全库普查，来源 #595 验收）——
  {
    desc: 'M12305 圣灵骑士堡垒的 [0] 东方堡垒丢掉「- 」',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: "era.printButton('- 东方堡垒', 0);",
    replace: "era.printButton('东方堡垒', 0); // 变异：丢掉「- 」",
    tests: ['invasion-arcana-fort'],
    must_mention: '门菜单的分隔符照写',
  },

  // —— #655（F9）：ivy_inv 天神宫档的检查 ——
  {
    desc: 'M13355 藤蔓旁白的战场表删掉天神宫档（5 档移除，天神宫落回 ELSE 拿人间界称呼，#655 修正回退）',
    file: 'ere/system/invasion/invasion-ravish.js',
    find: "    5: ['十字军', '十字军军官'],\n  }[area] ?? ['女人', '女兵士'];",
    replace: "  }[area] ?? ['女人', '女兵士']; // 变异：删天神宫档",
    tests: ['invasion-ravish'],
    must_mention: '天神宫（5）拿十字军称呼',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14498 要塞勇者选择每轮换屏调用删除',
    file: 'ere/system/invasion/invasion-arcana-fort.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    // 每轮重扫（REPEAT CHARANUM 重过滤）；无效输入会把模式翻到`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    // 每轮重扫（REPEAT CHARANUM 重过滤）；无效输入会把模式翻到`,
    tests: ['invasion-arcana-fort', 'subpage-clear-screen'],
    must_mention: '要塞勇者选择换屏：翻页空转轮重画，行数相同（#724）',
  },
  {
    desc: 'M16507 sengen_video 数量输入的 rule 放行非数字（.* 取代 [0-9]+）',
    file: 'ere/page/page-invasion.js',
    find: '  return era.input({ rule: COUNT_RULE });',
    replace: "  return era.input({ rule: '.*' }); // 变异：非数字放行",
    tests: ['page-invasion'],
    must_mention: 'sengen_video 数量输入：非数字由 rule 在输入框里拦下',
  },
  // —— #887：侵略主流程移出页面后的引用方向 ——
  {
    desc: 'M17850 回合结算反向引用 page-invasion（kyoten_event 的 require 改回页面模块）',
    file: 'ere/system/turnend-settle.js',
    find: "const { kyoten_event } = require('#/system/invasion/invasion-kyoten');",
    replace: "const { kyoten_event } = require('#/page/page-invasion');",
    tests: ['invasion-layers'],
    must_mention: '系统层与事件层不得引用 page-invasion',
  },
];
