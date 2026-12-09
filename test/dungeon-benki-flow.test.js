/**
 * @file run_dungeon / run_benki 的行为基线（#882 拆分巨型函数）。
 *
 * 这两个函数在 #882 里从单个巨型函数拆成一组命名步骤，验收标准是「行为
 * 不变」。既有用例按分支断言，但**随机源的消费顺序**（先掷哪个上界、掷几
 * 次）没有任何用例守着——拆分时若把某段挪到别的条件之后，随机序列就会
 * 错位，只在别的用例里以偶发失败的形式暴露。本文件把四类观测一起钉住：
 *
 *   - rand_calls：注入随机源被请求的上界序列（顺序与条数）；
 *   - prints：输出行逐行全量（含空行）；
 *   - writes：变量写序列（名字 + 值，按发生顺序）；
 *   - waits：等键次数。
 *
 * 期望值是拆分**之前**从原实现采集的；本文件红即说明拆分引入了行为差异。
 * 后续若有意改变这些路径的表现，请同步更新对应条目并在提交说明里写明理由。
 *
 * 随机源一律用定值源（zero / max / no-two / 数值序列），不读 Math.random；
 * 场景表里的 seed 只放该场景需要的那几个变量。
 */

const assert = require('node:assert/strict');
const { test } = require('node:test');

const { create_era_fixture } = require('./helpers/era-fixture');
const { preset_chara_0, join_slave_chara } = require('./helpers/chara');
const { text_lines_with_blanks } = require('./helpers/blank-lines');

/** 所有掷骰恒 0（WALK = 0：不推进） */
const zero = () => 0;
/** 所有掷骰恒最大（RAND:N == N-1；WALK = 19 + 6×9 = 73：稳定推进） */
const max = (n) => n - 1;
/** RAND:2 恒 1、其余恒 0：二选一分支全落空（钥匙掷选六连不中） */
const no_two = (n) => (n === 2 ? 1 : 0);

/** 定值序列源：按顺序消费 draws，越界取 0 */
function seq(...draws) {
  let i = 0;
  return (n) => (draws[i++] ?? 0) % n;
}

/** 场景表的 rand 字段 → 随机源 */
function make_rand(spec) {
  if (spec === 'zero') {
    return zero;
  }
  if (spec === 'max') {
    return max;
  }
  if (spec === 'no-two') {
    return no_two;
  }
  return seq(...spec);
}

/** 包一层记录：每次请求的上界按顺序入列 */
function traced(rand) {
  const calls = [];
  return {
    calls,
    rand: (n) => {
      calls.push(n);
      return rand(n);
    },
  };
}

/**
 * run_dungeon 的世界底座：魔王 0 + 勇者 1（阿尔），体力气力全满、
 * 勇者侵攻中（CFLAG:1 = 2）、第 1 层（CFLAG:501）、侵攻度 0。
 */
function dungeon_world(seed) {
  const fixture = create_era_fixture();
  fixture.seed_chara(0, { id: 0, name: '你', callname: '你' });
  fixture.seed_chara(1, { id: 1, name: '阿尔', callname: '阿尔' });
  fixture.era.addCharacter(0);
  fixture.era.addCharacter(1);
  for (const cid of [0, 1]) {
    fixture.store.set(`maxbase:${cid}:0`, 2000);
    fixture.store.set(`maxbase:${cid}:1`, 1000);
    fixture.store.set(`base:${cid}:0`, 2000);
    fixture.store.set(`base:${cid}:1`, 1000);
  }
  fixture.store.set('cflag:1:1', 2);
  fixture.store.set('cflag:1:501', 1);
  for (const [key, value] of Object.entries(seed)) {
    fixture.store.set(key, value);
  }
  return fixture;
}

/** run_benki 的世界底座：魔王 0 + 温妮（31），肉便器、体力气力过门槛 */
function benki_world(seed) {
  const fixture = create_era_fixture();
  preset_chara_0(fixture);
  fixture.era.addCharacter(0);
  join_slave_chara(fixture, 31, '温妮');
  fixture.store.set('talent:31:204', 1);
  fixture.store.set('base:31:0', 500);
  fixture.store.set('base:31:1', 200);
  for (const [key, value] of Object.entries(seed)) {
    fixture.store.set(key, value);
  }
  return fixture;
}

/**
 * 采集一次调用的四类观测。变量写记录在调用前清空——只留被测函数自己的写。
 * @param {object} fixture 夹具
 * @param {(rand: (n: number) => number) => Promise<unknown>} run 被测调用
 * @param {string|number[]} spec 场景表的 rand 字段
 * @param {number} rounds 连续调用次数
 * @returns {Promise<object>} 观测结果
 */
async function capture(fixture, run, spec, rounds) {
  const t = traced(make_rand(spec));
  fixture.var_writes.length = 0;
  for (let i = 0; i < rounds; i += 1) {
    await run(t.rand);
  }
  return {
    rand_calls: t.calls,
    prints: fixture.text_lines(),
    // #842 起 print('') 记成 println 的 br 条目；等键基线里的空行断言看这份
    prints_with_blanks: text_lines_with_blanks(fixture),
    writes: fixture.var_writes.map((w) => [w.name, w.value]),
    waits: fixture.waits.length, // 含 printAndWait 的内部等待（#842 起与显式 waitAnyKey 同记录）
  };
}

/** run_dungeon 的场景表（name / seed / rand / rounds / 四类期望值） */
const DUNGEON_CASES = [
  {
    // #825 迁移后按真机行为重取：夹具读面改为按声明集给引擎真值，kojo-dungeon-bitch.js:179
    // 的 `era.get(TALENT:60) * 10` 是无 `|| 0` 的裸读，undefined×10=NaN 变成 0×10=0，
    // 自慰分支的 `rand_n(36) <= ...` 由恒假变可成立，多消费 1/5/5/9 四次随机数。
    name: '滞留 · 满状态继续前进',
    seed: {},
    rand: 'zero',
    rounds: 1,
    rand_calls: [
      20, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 260, 36, 1, 5, 5, 9, 3, 3,
      3, 3, 3, 3, 3, 3, 5, 1, 5, 10, 10, 3, 2, 1, 4,
    ],
    waits: 9,
    prints: [
      '阿尔回到了地下城外面。',
      '阿尔卖掉了5个道具，获得了1000点资金。',
      '阿尔无法压抑性欲，自慰了起来',
      '努力地忍住声音自慰了1次。',
      '自慰经验＋1',
      '阴核点数＋500',
      '恭顺点数＋100',
      '欲情点数＋250',
      '阿尔获得了1点经验值。',
      '阿尔接受了任务！',
      '任务[被掳走的村娘]',
      '*须强迫与BOSS战斗',
      '*有陷阱设置',
      '*有时间限制',
      '*遭遇的敌人会异常地多',
      '*会有性奉仕的要求',
      '*讨伐对象是狗头人',
      '阿尔',
    ],
    writes: [
      ['flag:10005', 1],
      ['cflag:1:503', 0],
      ['cflag:1:514', 0],
      ['cflag:1:507', 0],
      ['cflag:1:580', 1],
      ['cflag:1:560', 0],
      ['cflag:1:561', 0],
      ['cflag:1:562', 0],
      ['cflag:1:563', 0],
      ['cflag:1:564', 0],
      ['cflag:1:580', 1001],
      ['cflag:1:582', -1000],
      ['cflag:1:580', 2001],
      ['exp:1:10', 1],
      ['juel:1:0', 500],
      ['juel:1:4', 100],
      ['juel:1:5', 250],
      ['exp:1:80', 1],
      ['flag:10005', 1],
      ['cflag:1:582', -1500],
      ['cflag:1:520', 1],
      ['cflag:1:501', 1],
      ['cflag:1:535', 1],
      ['cflag:1:536', 63],
      ['cflag:1:537', 1],
      ['cflag:1:540', 0],
      ['cflag:1:538', 100],
      ['cflag:1:539', 1],
      ['cflag:1:534', 1],
      ['cflag:1:580', 1601],
      ['flag:10005', 1],
      ['flag:10005', 1],
      ['cflag:1:581', 100],
      ['cflag:1:502', 0],
      ['flag:10005', -1],
    ],
  },
  {
    name: '踏破 · 第 1 层毒沼',
    seed: {
      'flag:350': 501,
    },
    rand: 'max',
    rounds: 1,
    rand_calls: [
      20, 10, 10, 10, 10, 10, 10, 3, 2, 10, 3, 2, 10, 5, 10, 10, 10, 2, 2, 2, 2,
      5, 10, 10, 10, 2, 2, 2, 2, 5, 10, 10, 10, 2, 2, 2, 2, 5, 10, 6, 3, 2, 1,
      4,
    ],
    waits: 1,
    prints: ['阿尔元气满满。', '阿尔决定继续在地下城内前进……（现在第1层）'],
    writes: [
      ['flag:10005', 1],
      ['cflag:1:503', 0],
      ['cflag:1:514', 1],
      ['base:1:0', 1990],
      ['cflag:1:513', 0],
      ['cflag:1:512', -1],
      ['cflag:1:513', 0],
      ['cflag:1:513', 0],
      ['cflag:1:512', -1],
      ['cflag:1:513', 0],
      ['cflag:1:513', 0],
      ['cflag:1:512', -1],
      ['cflag:1:513', 0],
      ['base:1:1', 995],
      ['cflag:1:534', 1],
      ['cflag:1:520', 1],
      ['cflag:1:581', 100],
      ['cflag:1:502', 73],
      ['flag:10005', -1],
    ],
  },
  {
    name: '踏破 · 战斗日志开',
    seed: {
      'flag:5': 32,
      'flag:350': 501,
    },
    rand: 'max',
    rounds: 1,
    rand_calls: [
      20, 10, 10, 10, 10, 10, 10, 3, 2, 10, 3, 2, 10, 5, 10, 10, 10, 2, 2, 2, 2,
      5, 10, 10, 10, 2, 2, 2, 2, 5, 10, 10, 10, 2, 2, 2, 2, 5, 10, 6, 3, 2, 1,
      4,
    ],
    waits: 4,
    prints: [
      '阿尔的队伍开始攻略地下城！！',
      '阿尔地下城前进着。',
      '\u00A0\u00A0\u00A0地下城深处',
      '第1阶层',
      '是毒沼型地下城扩张：无',
      '阿尔走在毒沼中………（10点伤害！）',
      '*沿路向前……*',
      '阿尔元气满满。',
      '阿尔决定继续在地下城内前进……（现在第1层）',
      '阿尔找到了价值100的财物。',
    ],
    writes: [
      ['flag:10005', 1],
      ['cflag:1:503', 0],
      ['cflag:1:514', 1],
      ['base:1:0', 1990],
      ['cflag:1:513', 0],
      ['cflag:1:512', -1],
      ['cflag:1:513', 0],
      ['cflag:1:513', 0],
      ['cflag:1:512', -1],
      ['cflag:1:513', 0],
      ['cflag:1:513', 0],
      ['cflag:1:512', -1],
      ['cflag:1:513', 0],
      ['base:1:1', 995],
      ['cflag:1:534', 1],
      ['cflag:1:520', 1],
      ['cflag:1:581', 100],
      ['cflag:1:502', 73],
      ['flag:10005', -1],
    ],
  },
  {
    // #825 迁移后按真机行为重取：kojo-dungeon-bitch.js:127 的 `cflag:500 === 0`
    // （undefined≠0 变 0=0）与 :784 的 `cflag:0 === 0` 让内职分支首次成立，
    // 多出 flag:10004=10 / exflag:4444=10 两笔资金写。
    name: '迎击踏破 · 回到第 2 层',
    seed: {
      'cflag:1:1': 3,
      'cflag:1:502': 200,
    },
    rand: 'max',
    rounds: 1,
    rand_calls: [20, 10, 10, 10, 10, 10, 10, 3, 2, 15, 36, 1],
    waits: 0,
    prints: ['阿尔回到了第2阶层。'],
    writes: [
      ['flag:10005', 1],
      ['cflag:1:503', 0],
      ['cflag:1:514', 0],
      ['cflag:1:501', 2],
      ['cflag:1:503', 1],
      ['flag:10004', 10],
      ['exflag:4444', 10],
      ['cflag:1:581', 200],
      ['cflag:1:502', 10],
      ['flag:10005', -1],
    ],
  },
  {
    name: '迎击被推出 · 回城',
    seed: {
      'cflag:1:1': 3,
      'cflag:1:502': 0,
    },
    rand: 'zero',
    rounds: 1,
    rand_calls: [20, 10, 10, 10, 10, 10, 10],
    waits: 0,
    prints: [
      '阿尔踏破了这一层！',
      '再往前走就走出地下城了………',
      '阿尔使用回城魔法回来了。',
    ],
    writes: [
      ['flag:10005', 1],
      ['cflag:1:503', 0],
      ['cflag:1:514', 0],
      ['cflag:1:1', 6],
    ],
  },
  {
    name: '勇者撤退 · 深层退一层',
    seed: {
      'cflag:1:501': 3,
      'cflag:1:502': 0,
    },
    rand: 'zero',
    rounds: 1,
    rand_calls: [
      20, 10, 10, 10, 10, 10, 10, 3, 2, 10, 10, 10, 10, 10, 10, 4, 11, 3, 2, 10,
      6, 3, 2, 1, 4,
    ],
    waits: 0,
    prints: [
      '阿尔回到了第2阶层。',
      '阿尔卖掉了5个道具，获得了1000点资金。',
      '现持武器是剑，等级0',
      '剑不是其趁手的装备',
      '阿尔元气满满。',
      '阿尔决定继续在地下城内前进……（现在第2层）',
    ],
    writes: [
      ['flag:10005', 1],
      ['cflag:1:503', 0],
      ['cflag:1:514', 0],
      ['cflag:1:501', 2],
      ['cflag:1:503', 1],
      ['cflag:1:560', 0],
      ['cflag:1:561', 0],
      ['cflag:1:562', 0],
      ['cflag:1:563', 0],
      ['cflag:1:564', 0],
      ['cflag:1:580', 1000],
      ['exp:1:80', 0],
      ['base:1:1', 1000],
      ['cflag:1:534', 1],
      ['cflag:1:520', 1],
      ['cflag:1:581', 200],
      ['cflag:1:502', 90],
      ['flag:10005', -1],
    ],
  },
  {
    name: '迎击奴隶滞留过久 · 归还',
    seed: {
      'cflag:1:1': 3,
      'cflag:1:502': 50,
      'cflag:1:514': 15,
      'cflag:1:505': 3,
    },
    rand: 'zero',
    rounds: 1,
    rand_calls: [20, 10, 10, 10, 10, 10, 10],
    waits: 0,
    prints: ['阿尔在此长期滞留感到十分疲乏……', '阿尔使用了归还魔法回程了。'],
    writes: [
      ['flag:10005', 1],
      ['cflag:1:503', 0],
      ['cflag:1:514', 16],
      ['cflag:1:1', 5],
      ['cflag:1:514', 0],
    ],
  },
  {
    // #825 迁移后按真机行为重取：kojo-dungeon-bitch.js:118-119 的
    // `abl:31 + talent:60 * 10` 是无 `|| 0` 的裸读，undefined 时和式是 NaN、
    // `rand_n(36) <= NaN` 恒假，真机是 0，自慰分支可成立，末尾多消费 5/40/5/9/1。
    name: '贞操带钥匙 · 第一档命中',
    seed: {
      'cflag:1:1': 3,
      'cflag:1:502': 50,
      'cflag:1:49': 1,
    },
    rand: [0],
    rounds: 1,
    rand_calls: [
      20, 10, 10, 10, 10, 10, 10, 3, 2, 3, 2, 10, 2, 6, 3, 2, 15, 36, 1, 5, 40,
      5, 9, 1,
    ],
    waits: 7,
    prints: [
      '探索地下城的时候，在洞穴角落里发现了发光的东西。阿尔在意地把它捡起来了。',
      '………是个旧奖章么，这种东西没有价值啊。阿尔把它丢掉了。',
      '阿尔元气满满。',
      '阿尔决定继续在地下城内前进……（现在第1层）',
      '阿尔无法压抑性欲，自慰了起来',
      '努力地忍住声音自慰了1次。',
      '自慰经验＋1',
      '阴核点数＋500',
      '恭顺点数＋100',
      '欲情点数＋250',
      '阿尔的淫荡行为成为了魔王和奴隶们的力量（经验值＋1）',
    ],
    writes: [
      ['flag:10005', 1],
      ['cflag:1:503', 0],
      ['cflag:1:514', 1],
      ['base:1:1', 1000],
      ['cflag:1:534', 1],
      ['cflag:1:520', 1],
      ['exp:1:10', 1],
      ['juel:1:0', 500],
      ['juel:1:4', 100],
      ['juel:1:5', 250],
      ['exp:1:80', 1],
      ['exp:0:80', 1],
      ['flag:10004', 10],
      ['exflag:4444', 10],
      ['cflag:1:581', 100],
      ['cflag:1:502', 50],
      ['flag:10005', -1],
    ],
  },
  {
    // #825 迁移后按真机行为重取：同「贞操带钥匙 · 第一档命中」——自慰分支的
    // `abl:31 + talent:60 * 10` 从 NaN 变 0，`rand_n(36) <= ...` 可成立，
    // 末尾多消费 5/40/5/9/1 五次随机数。
    name: '贞操带钥匙 · 六次全不中',
    seed: {
      'cflag:1:1': 3,
      'cflag:1:502': 50,
      'cflag:1:49': 1,
    },
    rand: 'no-two',
    rounds: 1,
    rand_calls: [
      20, 10, 10, 10, 10, 10, 10, 3, 2, 3, 2, 10, 2, 2, 2, 2, 2, 2, 6, 3, 2, 15,
      36, 1, 5, 40, 5, 9, 1,
    ],
    waits: 8,
    prints: [
      '探索地下城的时候，在洞穴角落里发现了发光的东西。阿尔在意地把它捡起来了。',
      '………没有看错，是那时候被你丢掉的贞操带钥匙。阿尔终于找到了贞操带钥匙！',
      '阿尔带着陶醉的神情，郑重地把它放到怀里了………（阿尔拿着贞操带钥匙）',
      '阿尔元气满满。',
      '阿尔决定继续在地下城内前进……（现在第1层）',
      '阿尔无法压抑性欲，自慰了起来',
      '努力地忍住声音自慰了1次。',
      '自慰经验＋1',
      '阴核点数＋500',
      '恭顺点数＋100',
      '欲情点数＋250',
      '阿尔的淫荡行为成为了魔王和奴隶们的力量（经验值＋1）',
    ],
    writes: [
      ['flag:10005', 1],
      ['cflag:1:503', 0],
      ['cflag:1:514', 1],
      ['cflag:1:50', 1],
      ['base:1:1', 1000],
      ['cflag:1:534', 1],
      ['cflag:1:520', 1],
      ['exp:1:10', 1],
      ['juel:1:0', 500],
      ['juel:1:4', 100],
      ['juel:1:5', 250],
      ['exp:1:80', 1],
      ['exp:0:80', 1],
      ['flag:10004', 10],
      ['exflag:4444', 10],
      ['cflag:1:581', 100],
      ['cflag:1:502', 50],
      ['flag:10005', -1],
    ],
  },
  {
    name: '冒险者 · 第 9 层回头',
    seed: {
      'talent:1:122': 1,
      'cflag:1:501': 9,
      'cflag:1:502': 50,
    },
    rand: 'max',
    rounds: 1,
    rand_calls: [
      20, 10, 10, 10, 10, 10, 10, 14, 4, 4, 4, 3, 2, 10, 3, 2, 10, 5, 10, 10,
      10, 10, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 5, 10,
      10, 10, 10, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 5,
      10, 10, 10, 10, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
      2, 5, 10, 10, 6, 3, 2, 1, 4,
    ],
    waits: 2,
    prints: [
      '阿尔踏破这一层了！',
      '阿尔将英雄之药入手了',
      '这里是魔王的房间………',
      '作为冒险者而非勇者的他深知自己无法击败魔王。',
      '阿尔放弃了成为英雄的念头，开始回头了。',
      '再次鼓起勇气来到这里可能会花些时间了。',
      '阿尔元气满满。',
      '阿尔在地下城内撤退（现在第9层）',
    ],
    writes: [
      ['flag:10005', 1],
      ['cflag:1:503', 0],
      ['cflag:1:514', 0],
      ['cflag:1:560', 413],
      ['cflag:1:507', 1],
      ['cflag:1:508', 7],
      ['cflag:1:521', 7],
      ['cflag:1:520', 8],
      ['cflag:1:513', 0],
      ['cflag:1:512', -1],
      ['cflag:1:513', 0],
      ['cflag:1:513', 0],
      ['cflag:1:512', -1],
      ['cflag:1:513', 0],
      ['cflag:1:513', 0],
      ['cflag:1:512', -1],
      ['cflag:1:513', 0],
      ['base:1:1', 995],
      ['cflag:1:534', 1],
      ['cflag:1:581', 900],
      ['cflag:1:502', 0],
      ['flag:10005', -1],
    ],
  },
  {
    // #825 迁移后按真机行为重取：同「贞操带钥匙」——自慰分支的无 `|| 0` 裸读
    // （kojo-dungeon-bitch.js:118-119 的 `abl:31 + talent:60 * 10`）从 NaN 变 0，
    // 条件由恒假变可成立，末尾多消费 5/40/5/9/1 五次随机数。
    name: '队长陥落 · 战斗后中断（TURN_STOP）',
    seed: {
      'cflag:1:151': -200,
      'cflag:1:502': 50,
    },
    rand: 'zero',
    rounds: 1,
    rand_calls: [
      20, 10, 10, 10, 10, 10, 10, 3, 2, 10, 10, 10, 10, 10, 10, 4, 11, 3, 2, 10,
      3, 2, 15, 36, 1, 5, 40, 5, 9, 1,
    ],
    waits: 5,
    prints: [
      '阿尔卖掉了5个道具，获得了1000点资金。',
      '现持武器是剑，等级0',
      '剑不是其趁手的装备',
      '阿尔被抓住了…',
      '获得10G！',
      '阿尔无法压抑性欲，自慰了起来',
      '努力地忍住声音自慰了1次。',
      '自慰经验＋1',
      '阴核点数＋500',
      '恭顺点数＋100',
      '欲情点数＋250',
      '阿尔的淫荡行为成为了魔王和奴隶们的力量（经验值＋1）',
    ],
    writes: [
      ['flag:10005', 1],
      ['cflag:1:503', 0],
      ['cflag:1:514', 1],
      ['cflag:1:560', 0],
      ['cflag:1:561', 0],
      ['cflag:1:562', 0],
      ['cflag:1:563', 0],
      ['cflag:1:564', 0],
      ['cflag:1:580', 1000],
      ['exp:1:80', 0],
      ['cflag:1:1', 0],
      ['flag:10004', 10],
      ['exflag:4444', 10],
      ['cflag:1:580', 0],
      ['cflag:1:506', 1],
      ['cflag:1:507', 0],
      ['cflag:0:530', 0],
      ['cflag:0:531', 0],
      ['cflag:0:532', 0],
      ['cflag:0:533', 0],
      ['cflag:0:530', 0],
      ['cflag:0:533', 0],
      ['cflag:0:530', 0],
      ['cflag:0:533', 0],
      ['exp:1:10', 1],
      ['juel:1:0', 500],
      ['juel:1:4', 100],
      ['juel:1:5', 250],
      ['exp:1:80', 1],
      ['exp:0:80', 1],
      ['cflag:1:581', 100],
      ['cflag:1:502', 50],
      ['flag:10005', -1],
    ],
  },
];

/** run_benki 的场景表（同上） */
const BENKI_CASES = [
  {
    name: '一般便器',
    seed: {},
    rand: [0, 0, 0],
    rounds: 1,
    rand_calls: [4, 2, 2],
    waits: 3,
    prints: [
      '',
      '肉便器人类的温妮正用嘴来做。',
      '温妮在深夜，自己屋子里，任魔族男性将阴茎塞入了口中…',
      '肉便器人类的温妮的成为了公共便器。魔族的男人在她的嘴里灌满了精液。',
      '温妮两眼无神地看着远方……',
      '温妮共处理了1个魔族男性的性欲。温妮的行为不为人知。',
      '阴核点数+10',
      '欲情点数+10',
      '耻情点数+5',
      '精液经验+1',
      '经验值+1',
      '',
    ],
    writes: [
      ['flag:62', -1],
      ['flag:63', 0],
      ['flag:64', -1],
      ['flag:62', 6],
      ['flag:64', 3],
      ['flag:10005', 31],
      ['flag:62', 6],
      ['flag:10005', 31],
      ['juel:31:0', 10],
      ['juel:31:5', 10],
      ['juel:31:8', 5],
      ['exp:31:20', 1],
      ['exp:31:80', 1],
      ['flag:10005', 0],
    ],
  },
  {
    name: '兽奸便器',
    seed: {
      'abl:31:39': 3,
    },
    rand: [0, 0],
    rounds: 1,
    rand_calls: [4, 2, 2],
    waits: 3,
    prints: [
      '',
      '肉便器人类的温妮正成为了家畜们的性处理工具。',
      '温妮在深夜，自己屋子里，和大型犬交配着…',
      '肉便器人类的温妮作为公共便器，处理着地下城内魔兽们的性欲。',
      '温妮不断摩擦着魔兽的阴茎，沉醉在与魔兽交配的快感之中。',
      '温妮一共处理了7只魔兽的性欲。。',
      '温妮在好事之徒之间有着喜欢厕所兽奸的传言。',
      '阴核点数+70',
      '欲情点数+70',
      '耻情点数+35',
      '兽奸经验+7',
      '经验值+7',
      '',
    ],
    writes: [
      ['flag:62', -1],
      ['flag:63', 0],
      ['flag:64', -1],
      ['flag:62', 2],
      ['flag:64', 2],
      ['flag:10005', 31],
      ['flag:62', 2],
      ['flag:64', 2],
      ['flag:10005', 31],
      ['juel:31:0', 70],
      ['juel:31:5', 70],
      ['juel:31:8', 35],
      ['exp:31:56', 7],
      ['exp:31:80', 7],
      ['flag:10005', 0],
    ],
  },
  {
    name: '奉仕便器',
    seed: {
      'abl:31:16': 3,
    },
    rand: [0],
    rounds: 1,
    rand_calls: [4, 2, 2],
    waits: 3,
    prints: [
      '',
      '肉便器人类的温妮正成为了居住在地下城深渊中散发着恶臭的肮脏眷属们的肉便器。',
      '温妮在深夜，自己屋子里，对居住在地下城深渊中散发着恶臭的肮脏眷属服侍了起来…',
      '肉便器人类的温妮作为侍奉用便器在地下城里服侍着',
      '居住在地下城深渊中散发着恶臭的肮脏眷属温妮',
      '用嘴和手将底层种族阴茎温柔地包裹在内，看起来很不自在。',
      '温妮共处理了7个底层',
      '居住在地下城深渊中散发着恶臭的肮脏眷属的性欲。温妮在好事之徒之中有着做侍奉便器的传闻。',
      '阴核点数+70',
      '欲情点数+70',
      '耻情点数+35',
      '性交经验+7',
      '精液经验+7',
      '经验值+7',
      '',
    ],
    writes: [
      ['flag:62', -1],
      ['flag:63', 0],
      ['flag:64', -1],
      ['flag:62', 0],
      ['flag:64', 0],
      ['flag:10005', 31],
      ['flag:62', 0],
      ['flag:64', 0],
      ['flag:10005', 31],
      ['juel:31:0', 70],
      ['juel:31:5', 70],
      ['juel:31:8', 35],
      ['exp:31:5', 7],
      ['exp:31:20', 7],
      ['exp:31:80', 7],
      ['flag:10005', 0],
    ],
  },
  {
    name: '同性爱便器',
    seed: {
      'abl:31:33': 3,
    },
    rand: [0],
    rounds: 1,
    rand_calls: [4, 2, 2],
    waits: 3,
    prints: [
      '',
      '肉便器人类的温妮正成为了性欲旺盛的淫魔们当做了性处理工具。',
      '温妮在深夜，自己屋子里，任女淫魔赤裸相拥着…',
      '肉便器人类的温妮，与性欲旺盛的淫魔们相拥着。',
      '温妮被女淫魔诱惑了，看起来很不自在……',
      '温妮一共处理了7个',
      '女淫魔的性欲。温妮在好事之徒之间有着百合便器的传闻。',
      '阴核点数+70',
      '欲情点数+70',
      '耻情点数+35',
      '百合经验+7',
      '经验值+7',
      '',
    ],
    writes: [
      ['flag:62', -1],
      ['flag:63', 0],
      ['flag:64', -1],
      ['flag:62', 1],
      ['flag:64', 9],
      ['flag:10005', 31],
      ['flag:62', 1],
      ['flag:64', 9],
      ['flag:10005', 31],
      ['juel:31:0', 70],
      ['juel:31:5', 70],
      ['juel:31:8', 35],
      ['exp:31:40', 7],
      ['exp:31:80', 7],
      ['flag:10005', 0],
    ],
  },
  {
    name: '配信 · 兽奸配信',
    seed: {
      'abl:31:15': 3,
      'abl:31:39': 3,
    },
    rand: [0, 0],
    rounds: 1,
    rand_calls: [4, 2],
    waits: 3,
    prints: [
      '',
      '肉便器人类的温妮正将与狗交配着的样子收录在了水晶球中。',
      '水晶球播放了，温妮在深夜，自己屋子里设置了水晶球。和大型犬交配着的样子被拍下来了…',
      '温妮共处理了10只大型犬的性欲。',
      '录下温妮痴态的水晶球，暗地里少数地被交易传播着，温妮的传闻，传到你的耳边了。',
      '阴核点数+100',
      '欲情点数+100',
      '耻情点数+50',
      '兽奸经验+10',
      '拍摄经验+10',
      '经验值+10',
      '',
    ],
    writes: [
      ['flag:62', -1],
      ['flag:63', 0],
      ['flag:64', -1],
      ['flag:62', 7],
      ['flag:64', 2],
      ['flag:10005', 31],
      ['juel:31:0', 100],
      ['juel:31:5', 100],
      ['juel:31:8', 50],
      ['exp:31:56', 10],
      ['exp:31:70', 10],
      ['exp:31:80', 10],
      ['flag:10005', 0],
    ],
  },
  {
    name: '配信 · 自慰配信',
    seed: {
      'abl:31:15': 3,
    },
    rand: [0],
    rounds: 1,
    rand_calls: [4, 2],
    waits: 3,
    prints: [
      '',
      '肉便器人类的温妮正将自慰着的样子收录在了水晶球中。',
      '水晶球播放了，温妮在深夜，自己屋子里设置了水晶球。自慰着的样子被拍下来了…',
      '温妮共自慰了7次。',
      '录下温妮痴态的水晶球，暗地里少数地被交易传播着，温妮的传闻，传到你的耳边了。',
      '阴核点数+70',
      '欲情点数+70',
      '耻情点数+35',
      '自慰经验+7',
      '拍摄经验+7',
      '经验值+7',
      '',
    ],
    writes: [
      ['flag:62', -1],
      ['flag:63', 0],
      ['flag:64', -1],
      ['flag:62', 12],
      ['flag:64', -2],
      ['flag:10005', 31],
      ['juel:31:0', 70],
      ['juel:31:5', 70],
      ['juel:31:8', 35],
      ['exp:31:10', 7],
      ['exp:31:70', 7],
      ['exp:31:80', 7],
      ['flag:10005', 0],
    ],
  },
  {
    name: '常识改变 · 高贵与巨乳',
    seed: {
      'talent:31:283': 1,
      'talent:31:163': 1,
      'talent:31:110': 1,
      'talent:31:35': 1,
      'abl:31:10': 9,
    },
    rand: [0],
    rounds: 1,
    rand_calls: [4, 2, 2, 2, 2],
    waits: 3,
    prints: [
      '',
      '害羞的人类的温妮正毫无犹豫地举止高贵地 成为了居住在地下城深渊中散发着恶臭的肮脏眷属们的肉便器。',
      '温妮在深夜，自己屋子里，诱人的巨乳摇晃着，害羞着地，对居住在地下城深渊中散发着恶臭的肮脏眷属服侍了起来…',
      '害羞的人类的温妮举止高贵地作为侍奉用便器在地下城里服侍着',
      '居住在地下城深渊中散发着恶臭的肮脏眷属温妮',
      '用嘴和手将底层种族阴茎温柔地包裹在内，一如平常的面带微笑地交欢着……',
      '温妮共处理了18个底层',
      '居住在地下城深渊中散发着恶臭的肮脏眷属的性欲。温妮在魔王的直属部队里有着无论多脏都愿意上的传闻。',
      '阴核点数+180',
      '欲情点数+180',
      '耻情点数+90',
      '性交经验+18',
      '精液经验+18',
      '经验值+18',
      '',
    ],
    writes: [
      ['flag:62', -1],
      ['flag:63', 0],
      ['flag:63', 1],
      ['flag:64', -1],
      ['flag:62', 0],
      ['flag:64', 0],
      ['flag:10005', 31],
      ['flag:62', 0],
      ['flag:64', 0],
      ['flag:10005', 31],
      ['juel:31:0', 180],
      ['juel:31:5', 180],
      ['juel:31:8', 90],
      ['exp:31:5', 18],
      ['exp:31:20', 18],
      ['exp:31:80', 18],
      ['flag:10005', 0],
    ],
  },
  {
    name: '双性人 · 萝莉控同性爱',
    seed: {
      'talent:31:121': 1,
      'talent:31:142': 1,
      'abl:31:33': 5,
    },
    rand: [0, 0],
    rounds: 1,
    rand_calls: [4, 2, 2],
    waits: 3,
    prints: [
      '',
      '肉便器人类的温妮正成为了性欲旺盛的淫魔们当做了性处理工具。',
      '温妮在深夜，自己屋子里，任奴隶少女赤裸相拥着…',
      '肉便器人类的温妮，与性欲旺盛的淫魔们相拥着。',
      '双性人的温妮在精囊被掏空之前，都在和年轻淫魔扭动着腰。看起来很不自在……',
      '温妮一共处理了17个',
      '奴隶少女的性欲。温妮在魔王的直属部队里有着只要是女人来者不拒的传闻。',
      '阴茎点数+170',
      '欲情点数+170',
      '耻情点数+85',
      '射精经验+17',
      '百合经验+17',
      '经验值+17',
      '',
    ],
    writes: [
      ['flag:62', -1],
      ['flag:63', 0],
      ['flag:64', -1],
      ['flag:62', 1],
      ['flag:64', 7],
      ['flag:10005', 31],
      ['flag:62', 1],
      ['flag:64', 7],
      ['flag:10005', 31],
      ['juel:31:0', 170],
      ['juel:31:5', 170],
      ['juel:31:8', 85],
      ['exp:31:3', 17],
      ['exp:31:40', 17],
      ['exp:31:80', 17],
      ['flag:10005', 0],
    ],
  },
];

for (const kase of DUNGEON_CASES) {
  test(`run_dungeon 行为基线：${kase.name}`, async () => {
    const fixture = dungeon_world(kase.seed);
    fixture.set_inputs(...Array(200).fill(0));
    const { run_dungeon } = fixture.load_module('system/dungeon/dungeon');
    const actual = await capture(
      fixture,
      (rand) => run_dungeon(1, rand),
      kase.rand,
      kase.rounds,
    );
    assert.deepEqual(actual.rand_calls, kase.rand_calls, '随机上界的消费顺序');
    assert.deepEqual(actual.prints, kase.prints, '输出行');
    assert.deepEqual(actual.writes, kase.writes, '变量写序列');
    assert.equal(actual.waits, kase.waits, '等键次数');
  });
}

for (const kase of BENKI_CASES) {
  test(`run_benki 行为基线：${kase.name}`, async () => {
    const fixture = benki_world(kase.seed);
    fixture.set_inputs(...Array(200).fill(0));
    const mod = fixture.load_module('system/train/benki');
    const actual = await capture(
      fixture,
      (rand) => mod.run_benki(31, rand),
      kase.rand,
      kase.rounds,
    );
    assert.deepEqual(actual.rand_calls, kase.rand_calls, '随机上界的消费顺序');
    assert.deepEqual(
      actual.prints_with_blanks,
      kase.prints,
      '输出行（空行按 println 的 br 条目计入）',
    );
    assert.deepEqual(actual.writes, kase.writes, '变量写序列');
    assert.equal(actual.waits, kase.waits, '等键次数');
  });
}
