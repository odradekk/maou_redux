/**
 * @file NTR 影像与出产演出。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const { ntr_koujo } = require('#/kojo/kojo-system');
const era_flag = require('#/era-utils/era-flag');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand, times_trunc } = require('#/utils/numeric');
const { CLOTH_BIT } = require('#/data/chara-const');
const { SETTING_MASK } = require('#/data/setting-const');

// decide_ablup2/3（ere/system/train/ablup.js）在同一算法中以这组序号切换
// 私处/肛门语义；此处保持为单张语义表，
// 避免下方各具名访问器在两分支间错配。
const SENSATION_KIND = Object.freeze({
  vaginal: {
    ability: (cid) => EraChara.get(cid).abl.get(2),
    jewel: 1,
    experience: (cid) => EraChara.get(cid).exp.get(0),
    mania: (cid) => EraChara.get(cid).talent.get(75),
    blocked: (cid) => EraChara.get(cid).talent.get(103),
    sensitive: (cid) => EraChara.get(cid).talent.get(104),
    other_blocks: (cid) => [
      EraChara.get(cid).talent.get(101),
      EraChara.get(cid).talent.get(105),
      EraChara.get(cid).talent.get(107),
    ],
  },
  anal: {
    ability: (cid) => EraChara.get(cid).abl.get(3),
    jewel: 2,
    experience: (cid) => EraChara.get(cid).exp.get(1),
    mania: (cid) => EraChara.get(cid).talent.get(77),
    blocked: (cid) => EraChara.get(cid).talent.get(105),
    sensitive: (cid) => EraChara.get(cid).talent.get(106),
    other_blocks: (cid) => [
      EraChara.get(cid).talent.get(101),
      EraChara.get(cid).talent.get(103),
      EraChara.get(cid).talent.get(107),
    ],
  },
});

function name_of(cid) {
  return chara_name(cid);
}

function sensation_cost(level) {
  const costs = [1, 20, 400, 8000, 20000, 40000, 60000, 90000, 120000, 180000];
  const exps = [2, 10, 30, 75, 150, 180, 250, 350, 500, 600];
  if (level < 10) return [costs[level], exps[level]];
  let cost;
  let exp;
  let loops;
  let cost_rate;
  let exp_rate;
  if (level < 15) {
    [cost, exp, loops, cost_rate, exp_rate] = [
      180000,
      600,
      level - 9,
      1.25,
      1.15,
    ];
  } else if (level < 20) {
    [cost, exp, loops, cost_rate, exp_rate] = [
      362000,
      966,
      level - 14,
      1.2,
      1.2,
    ];
  } else {
    [cost, exp, loops, cost_rate, exp_rate] = [
      583000,
      1942,
      level - 19,
      1.15,
      1.25,
    ];
  }
  for (let i = 0; i < loops; i += 1) {
    cost = Math.trunc(cost * cost_rate);
    exp = Math.trunc(exp * exp_rate);
  }
  return [cost, exp];
}

function decide_sensation_up(cid, kind) {
  const vaginal = kind === 'vaginal';
  const {
    ability,
    jewel: juel_id,
    experience,
    mania,
    blocked,
    sensitive,
    other_blocks,
  } = SENSATION_KIND[kind];
  const level = ability(cid);
  const block_count = other_blocks(cid).reduce(
    (sum, value) => sum + ((value & 2) !== 0 ? 1 : 0),
    0,
  );
  if (vaginal && EraChara.get(cid).talent.get(122)) return undefined;
  if (level >= 5 && !mania(cid)) return undefined;
  if (level >= block_count * 5 + 10) return undefined;
  if ((blocked(cid) & 2) !== 0) return undefined;

  let [cost, needed_exp] = sensation_cost(level);
  if (EraChara.get(cid).talent.get(27)) {
    const rate = level === 4 ? 2 : level === 5 ? 2.5 : level >= 6 ? 3 : 1;
    cost = times_trunc(cost, rate);
    needed_exp = times_trunc(needed_exp, rate);
  }
  if (blocked(cid)) {
    cost = times_trunc(cost, 1.2);
    needed_exp = times_trunc(needed_exp, 1.1);
  }
  if (level > 5 && level <= 10 && block_count > 0) {
    cost = Math.trunc((cost * (15 - block_count)) / 15);
    needed_exp = Math.trunc((needed_exp * (20 - block_count)) / 20);
  } else if (level <= 15 && block_count > 1) {
    cost = Math.trunc((cost * (16 - block_count)) / 15);
    needed_exp = Math.trunc((needed_exp * (21 - block_count)) / 20);
  } else if (level <= 20 && block_count > 2) {
    cost = Math.trunc((cost * (17 - block_count)) / 15);
    needed_exp = Math.trunc((needed_exp * (22 - block_count)) / 20);
  }
  for (const [present, rate] of [
    [EraChara.get(cid).talent.get(76), 0.8],
    [mania(cid), 0.8],
    [sensitive(cid), 0.8],
  ]) {
    if (present) {
      cost = times_trunc(cost, rate);
      needed_exp = times_trunc(needed_exp, rate);
    }
  }
  cost = Math.max(cost, 1);
  needed_exp = Math.max(needed_exp, 1);
  return {
    allowed:
      (EraChara.get(cid).jewel.get(juel_id) || 0) >= cost &&
      experience(cid) >= needed_exp,
    cost,
  };
}

function decide_desire_up(cid) {
  const level = EraChara.get(cid).abl.get(11);
  if (
    level >= 5 &&
    !EraChara.get(cid).talent.get(73) &&
    !EraChara.get(cid).talent.get(76)
  )
    return undefined;
  if (level >= 10) return undefined;
  let cost = [5, 50, 1000, 5000, 12000, 20000, 30000, 50000, 80000, 150000][
    level
  ];
  if (EraChara.get(cid).talent.get(27)) {
    cost = times_trunc(
      cost,
      level === 3
        ? 1.5
        : level === 4
          ? 2
          : level === 5
            ? 2.5
            : level >= 6
              ? 3
              : 1,
    );
  }
  if (EraChara.get(cid).talent.get(20)) cost = times_trunc(cost, 1.2);
  if (EraChara.get(cid).talent.get(24)) cost = times_trunc(cost, 1.1);
  if (EraChara.get(cid).talent.get(30)) cost = times_trunc(cost, 1.5);
  else if (EraChara.get(cid).talent.get(31)) cost = times_trunc(cost, 0.95);
  if (EraChara.get(cid).talent.get(32)) cost = times_trunc(cost, 1.5);
  else if (EraChara.get(cid).talent.get(33)) cost = times_trunc(cost, 0.9);
  if (EraChara.get(cid).talent.get(34)) cost = times_trunc(cost, 1.5);
  if (EraChara.get(cid).talent.get(35)) cost = times_trunc(cost, 1.1);
  else if (EraChara.get(cid).talent.get(36)) cost = times_trunc(cost, 0.95);
  if (EraChara.get(cid).talent.get(70)) cost = times_trunc(cost, 0.8);
  else if (EraChara.get(cid).talent.get(71)) cost = times_trunc(cost, 1.5);
  for (const [present, rate] of [
    [EraChara.get(cid).talent.get(72), 0.95],
    [EraChara.get(cid).talent.get(73), 0.5],
    [EraChara.get(cid).talent.get(76), 0.7],
    [EraChara.get(cid).talent.get(180), 0.9],
    [EraChara.get(cid).talent.get(181), 0.8],
    [EraChara.get(cid).talent.get(157), 0.8],
  ]) {
    if (present) cost = times_trunc(cost, rate);
  }
  cost = Math.max(cost, 1);
  const ignores_abnormal = [
    EraChara.get(cid).talent.get(33),
    EraChara.get(cid).talent.get(70),
    EraChara.get(cid).talent.get(73),
    EraChara.get(cid).talent.get(76),
    EraChara.get(cid).talent.get(123),
  ].some(Boolean);
  const needed_exp =
    !ignores_abnormal && level === 4
      ? 1
      : !ignores_abnormal && level === 7
        ? 3
        : 0;
  return {
    allowed:
      (EraChara.get(cid).jewel.get(5) || 0) >= cost &&
      EraChara.get(cid).exp.get(50) >= needed_exp,
    cost,
  };
}

async function ntr_play(cid, rand = default_rand) {
  const previous_target = era_flag.target;
  era_flag.target = cid;
  try {
    await era.printAndWait('收到了使者专程送来的水晶球');
    era.print(`水晶球里${name_of(cid)}`);

    if (
      (EraChara.get(cid).talent.get(0) === 1 && rand(2) === 0) ||
      (EraChara.get(cid).cflag.get(42) === 79 &&
        (EraChara.get(cid).cflag.get(40) & CLOTH_BIT.SPECIAL) !== 0 &&
        era_flag.clothing_system) ||
      EraChara.get(cid).talent.get(273)
    ) {
      era.print('的肛门正承受着');
      era.print(
        era_flag.crazylord_gender === 0 || era_flag.crazylord_gender === 2
          ? '狂王的巨根'
          : '巨型假阳具',
      );
      await era.printAndWait('的无套侵犯……');
      await ntr_koujo(2, rand);
      era.print('肛门经验+10');
      EraChara.get(cid).exp.add(1, 10);
      if (era_flag.crazylord_gender === 1) {
        era.print(`${era.get('expname:40') ?? ''}+10`);
        EraChara.get(cid).exp.add(40, 5);
      } else {
        era.print('精液经验+10');
        EraChara.get(cid).exp.add(20, 10);
      }
      era.print(`${era.get('palamname:2') ?? ''}点数＋2000`);
      await era.printAndWait(`${era.get('palamname:5') ?? ''}点数＋2500`);
      EraChara.get(cid).jewel.add(2, 2000); // JUEL:2 = 屈服珠
      EraChara.get(cid).jewel.add(5, 2500); // JUEL:5 = 欲情珠
      return 0;
    }

    if (EraChara.get(cid).talent.get(0) === 1) {
      await era.printAndWait('丧失处女的情景被拍下来了…');
      await ntr_koujo(1, rand);
      era.print('私处经验+3');
      EraChara.get(cid).exp.add(0, 3);
      era.print(`${era.get('palamname:1') ?? ''}点数＋600`);
      await era.printAndWait(`${era.get('palamname:5') ?? ''}点数＋750`);
      EraChara.get(cid).jewel.add(1, 600); // JUEL:1 = 快感珠
      EraChara.get(cid).jewel.add(5, 750); // JUEL:5 = 欲情珠
      await era.printAndWait('【处女丧失】');
      EraChara.get(cid).talent.set(0, 0);
      EraChara.get(cid).talent.set(280, 1);
      EraChara.get(cid).cflag.set(15, 105);
      EraChara.get(cid).cstr.set(rand(8) + 10, '狂王的纹章');
      await era.printAndWait(`${name_of(cid)}的身体已经完全变成了狂王的形状了`);
      return 0;
    }

    if (rand(10) === 0 && EraChara.get(cid).abl.get(39) > 0) {
      era.print('在被观众包围的舞台上，');
      await era.printAndWait('与狗交配的情景被拍下来了…');
      await ntr_koujo(3, rand);
      if (EraChara.get(cid).talent.get(122)) {
        era.print('肛门经验+20');
        EraChara.get(cid).exp.add(1, 20);
      } else {
        era.print('私处经验+20');
        EraChara.get(cid).exp.add(0, 20);
      }
      era.print('精液经验+20');
      era.print('兽奸经验+20');
      EraChara.get(cid).exp.add(20, 20);
      EraChara.get(cid).exp.add(56, 20);
      if (!EraChara.get(cid).talent.get(122)) {
        era.print(`${era.get('palamname:1') ?? ''}点数＋4000`);
        EraChara.get(cid).jewel.add(1, 4000); // JUEL:1 = 快感珠
      }
      await era.printAndWait(`${era.get('palamname:5') ?? ''}点数＋5000`);
      EraChara.get(cid).jewel.add(5, 5000); // JUEL:5 = 欲情珠
      if ((era_flag.game_settings & SETTING_MASK.PREGNANCY) !== 0)
        EraChara.get(cid).cflag.set(106, 10);
      return 0;
    }

    const p = rand(4) + 4;
    if (p === 4) {
      era.print(
        era_flag.crazylord_gender === 0 || era_flag.crazylord_gender === 2
          ? '正被狂王的巨根肉棒'
          : '正被巨型假肉棒',
      );
      era.print(
        '无套侵犯着，不争气的淫乱小穴对属于狂王的大肉棒吸啜不已的样子被拍下来了…',
      );
      await era.printAndWait(
        `${name_of(cid)}主动怀抱住狂王的脖颈，深深地拥吻，彼此的舌头交缠在了一起…`,
      );
      await era.printAndWait(
        '有一瞬间望向了镜头，但马上又沉迷地扭动着腰肢服侍起了狂王的大肉棒……',
      );
      await ntr_koujo(4, rand);
      if (EraChara.get(cid).talent.get(122)) {
        era.print('肛门经验+5');
        EraChara.get(cid).exp.add(1, 5);
      } else {
        era.print('私处经验+5');
        EraChara.get(cid).exp.add(0, 5);
      }
      if (era_flag.crazylord_gender === 1) {
        era.print(`${era.get('expname:40') ?? ''}+5`);
        EraChara.get(cid).exp.add(0, 5); // 不论性别再加一次 EXP:0（私处经验）
        EraChara.get(cid).exp.add(40, 5);
        era.print(`${era.get('palamname:1') ?? ''}点数＋1000`);
        EraChara.get(cid).jewel.add(1, 1000); // JUEL:1 = 快感珠
      } else {
        era.print('精液经验+5');
        EraChara.get(cid).exp.add(20, 5);
        if (!EraChara.get(cid).talent.get(122)) {
          era.print(`${era.get('palamname:1') ?? ''}点数＋1000`);
          EraChara.get(cid).jewel.add(1, 1000); // JUEL:1 = 快感珠
        }
        if ((era_flag.game_settings & SETTING_MASK.PREGNANCY) !== 0)
          EraChara.get(cid).cflag.set(108, 10);
      }
      await era.printAndWait(`${era.get('palamname:5') ?? ''}点数＋1250`);
      EraChara.get(cid).jewel.add(5, 1250); // JUEL:5 = 欲情珠
      if (EraChara.get(cid).cflag.get(16) === -1)
        EraChara.get(cid).cflag.set(16, 993);
    } else if (p === 5) {
      era.print(
        era_flag.crazylord_gender === 0 || era_flag.crazylord_gender === 2
          ? '被很多男人包围着，'
          : '被很多装着假阳具的女人包围着，',
      );
      era.print(
        EraChara.get(cid).talent.get(122)
          ? '被包围轮奸侵犯的样子被拍下来了……'
          : '两穴同时被侵犯的样子被拍下来了……',
      );
      era.print(`${name_of(cid)}向狂王发着完全忠诚的爱的誓言，`);
      await era.printAndWait('没有一丝犹豫，毫不嫌弃地为狂王高亢娇喘着…');
      await ntr_koujo(5, rand);
      if (!EraChara.get(cid).talent.get(122)) {
        era.print('私处经验+10');
        EraChara.get(cid).exp.add(0, 10);
      }
      era.print('肛门经验+10');
      EraChara.get(cid).exp.add(1, 10);
      if (era_flag.crazylord_gender === 1) {
        era.print(`${era.get('expname:40') ?? ''}+5`);
        EraChara.get(cid).exp.add(40, 5);
      } else {
        era.print('精液经验+10');
        EraChara.get(cid).exp.add(20, 10);
        if ((era_flag.game_settings & SETTING_MASK.PREGNANCY) !== 0)
          EraChara.get(cid).cflag.set(105, 10);
      }
      if (
        !EraChara.get(cid).talent.get(122) ||
        era_flag.crazylord_gender !== 1
      ) {
        era.print(`${era.get('palamname:1') ?? ''}点数＋2000`);
        EraChara.get(cid).jewel.add(1, 2000); // JUEL:1 = 快感珠
      }
      era.print(`${era.get('palamname:2') ?? ''}点数＋2000`);
      await era.printAndWait(`${era.get('palamname:5') ?? ''}点数＋2500`);
      EraChara.get(cid).jewel.add(2, 2000); // JUEL:2 = 屈服珠
      EraChara.get(cid).jewel.add(5, 2500); // JUEL:5 = 欲情珠
    } else if (p === 6) {
      await era.printAndWait('作为性处理便器的样子被拍下来了…');
      if (!EraChara.get(cid).talent.get(122))
        era.print('身上写着「私处10G，肛门免费」的文字，');
      await era.printAndWait('还有性交的次数也写在身上。');
      era.print(`${name_of(cid)}向狂王发着完全忠诚的誓言，`);
      await era.printAndWait('毫不讨厌地作为便器侍奉着每一位来宾…');
      await ntr_koujo(6, rand);
      if (!EraChara.get(cid).talent.get(122)) era.print('私处经验+20');
      era.print('肛门经验+20');
      era.print('精液经验+20');
      if (!EraChara.get(cid).talent.get(122)) EraChara.get(cid).exp.add(0, 20);
      EraChara.get(cid).exp.add(1, 20);
      EraChara.get(cid).exp.add(20, 20);
      if (!EraChara.get(cid).talent.get(122)) {
        era.print(`${era.get('palamname:1') ?? ''}点数＋4000`);
        EraChara.get(cid).jewel.add(1, 4000); // JUEL:1 = 快感珠
      }
      era.print(`${era.get('palamname:2') ?? ''}点数＋4000`);
      await era.printAndWait(`${era.get('palamname:5') ?? ''}点数＋5000`);
      EraChara.get(cid).jewel.add(2, 4000); // JUEL:2 = 屈服珠
      EraChara.get(cid).jewel.add(5, 5000); // JUEL:5 = 欲情珠
      if ((era_flag.game_settings & SETTING_MASK.PREGNANCY) !== 0)
        EraChara.get(cid).cflag.set(105, 10);
    } else if (p === 7) {
      era.print(`侍奉狂王${era_flag.crazylord_gender === 1 ? '小穴' : '肉棒'}`);
      await era.printAndWait('的样子被拍下来了……');
      era.print(`${name_of(cid)}作为狂王传递信息的道具，`);
      await era.printAndWait('对着镜头一边痴情的舔着一边淫荡地笑着……');
      era.print('那张脸被来自狂王的');
      era.print(era_flag.crazylord_gender === 1 ? '爱液' : '精液');
      await era.printAndWait('，彻底地玷污了……');
      await ntr_koujo(7, rand);
      if (era_flag.crazylord_gender !== 1) {
        era.print('口交经验+3');
        era.print('精液经验+3');
        EraChara.get(cid).exp.add(22, 3);
        EraChara.get(cid).exp.add(20, 3);
        if (EraChara.get(cid).cflag.get(16) === -1)
          EraChara.get(cid).cflag.set(16, 993);
      }
      await era.printAndWait(`${era.get('palamname:5') ?? ''}点数＋1250`);
      EraChara.get(cid).jewel.add(5, 1250); // JUEL:5 = 欲情珠
    }
    await era.waitAnyKey();
    return 0;
  } finally {
    era_flag.target = previous_target;
  }
}

async function ntr_video(cid, rand = default_rand) {
  if (EraChara.get(cid).cflag.get(1) !== 9) return 0;
  era.print('');
  if (rand(6) === 0 && EraChara.get(cid).talent.get(153) === 0 && cid > 0) {
    era.print(`狂王命令${name_of(cid)}去封印魔王，`);
    await era.printAndWait(`${name_of(cid)}往地下城出发了。`);
    EraChara.get(cid).cflag.set(1, 2); // 与下文重复写同一值
    EraChara.get(cid).cflag.set(501, 1);
    EraChara.get(cid).cflag.set(502, 0);
    EraChara.get(cid).cflag.set(1, 2);
    EraChara.get(cid).cflag.set(508, 3);
    if (EraChara.get(cid).cflag.get(151) < -50)
      EraChara.get(cid).cflag.set(151, -50);
    EraChara.get(cid).cflag.set(2, 20);
    return 0;
  }

  await ntr_play(cid, rand);
  for (const [abl_id, juel_id, upgrade, decide] of [
    [
      2,
      1,
      () => EraChara.get(cid).abl.add(2, 1),
      () => decide_sensation_up(cid, 'vaginal'),
    ],
    [
      3,
      2,
      () => EraChara.get(cid).abl.add(3, 1),
      () => decide_sensation_up(cid, 'anal'),
    ],
    [
      11,
      5,
      () => EraChara.get(cid).abl.add(11, 1),
      () => decide_desire_up(cid),
    ],
  ]) {
    const result = decide();
    if (result?.allowed) {
      const level = upgrade();
      EraChara.get(cid).jewel.add(juel_id, -result.cost); // JUEL = 各能力的升级珠
      era.print(`${era.get(`ablname:${abl_id}`) ?? ''}变为LV${level}`);
    }
  }
  return 0;
}

/** ntr_child_birth：狂王侧的出产影像。 */
async function ntr_child_birth(rand = default_rand) {
  const target = era_flag.target;
  const name = chara_name(target);
  era.print('');
  await era.printAndWait('从狂王处收到了水晶球。');
  // TALENT:122 = 男人
  if (EraChara.get(target).talent.get(122)) {
    await era.printAndWait(`水晶球里播放着${name}在狂王和观众的面前`);
    await era.printAndWait('以南人的身份用被改造后的肛门公开生孩子的视频。');
  } else {
    await era.printAndWait(
      `水晶球里播放着${name}在狂王和观众前公开生孩子的视频。`,
    );
  }

  const father = EraChara.get(target).cflag.get(102);
  if (father === 7 || father === 4 || father === 2 || father === 3) {
    await era.printAndWait(
      '被魔法药物促进发育的胎儿，全身肌肤和毛发都是雪白的婴儿呱呱坠地了。',
    );
    if (father === 7) {
      await era.printAndWait(
        '『都不知道生了几个这样的，从十人之后就没数了。』狂王笑着说，周围的观众也都笑了。',
      );
    } else if (father === 4) {
      await era.printAndWait(
        '『连父亲都不知道是谁的孩子，就当成是你的啦！』狂王笑着说，周围的观众也都笑了。',
      );
    } else {
      await era.printAndWait(
        '『在勇者之间配对，是个不错的爱好，不止魔王才这样哦！』狂王笑着说，周围的观众也都笑了。',
      );
    }
  } else {
    await era.printAndWait(
      '『污秽的肚子里，只能生出怪物了吗？』周围的观众嘲笑着。',
    );
    if (rand(3) === 0) {
      await era.printAndWait('刚出生的怪物，当场被肢解杀掉了………');
    } else if (rand(2) === 0) {
      await era.printAndWait('刚出生的怪物，企图攻击狂王，被随手杀掉了………');
    } else {
      await era.printAndWait(
        '刚出生的怪物，被举高丢地板上，举高丢地板上，好几次，被摔死了………',
      );
    }
  }

  await ntr_koujo(20, rand);
  return 0;
}

module.exports = { ntr_video, ntr_play, ntr_child_birth };
