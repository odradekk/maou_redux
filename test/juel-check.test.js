/**
 * ere/system/train/juel-check.js（含 page-ablup / page-info-exp 两个画面
 * 模块）的行为测试（issue #47：run_juel_check / juel_check_main）。
 *
 * 缝 = test/helpers/era-fixture.js。期望值覆盖两层：
 *   - 结算表 13 行、show_info_exp、show_juel 的逐字比对（预置状态复刻
 *     结算前态 + 定值随机源）；
 *   - 梯子/加算/相殺语义的数值判定。
 *
 * 验收项「13 项参数各有用例」：结算表 13 行每行一个用例（含精确行文与
 * 落账数值——纯数据结算错一格不报错，必须逐项钉）。「不发生重复结算」：
 * gotjuel 清零断言 + 引擎比对（真 endTrain 源码驱动）双重锁定。
 */

const assert = require('node:assert/strict');
const { test } = require('node:test');

const { create_era_fixture } = require('./helpers/era-fixture');
const { join_slave_chara } = require('./helpers/chara');

// 世界底座：目标 31（温妮）、火车表已开、四张名字表已播。
// 等级 Lv1 与「初吻未定」是逐字比对用例的前态（角色生成路径置 -1）
function seed_world(fixture) {
  join_slave_chara(fixture, 31, '温妮');
  const era_flag = fixture.load_module('era-utils/era-flag');
  era_flag.target = 31;
  era_flag.assi = -1;
  fixture.era.beginTrain(0, 31);
  fixture.store.set('cflag:31:9', 1);
  fixture.store.set('cflag:31:16', -1);
  fixture.load_module('system/train/info-exp-screen');
  fixture.load_module('system/train/ablup-screen');
  return fixture.load_module('system/train/juel-check');
}

// 结算表在 text_lines() 里的位置：[0] 表头、[1..13] 13 行、[14] 尾行
const HEADER_INDEX = 0;
const FOOTER_INDEX = 14;

/**
 * 结算后的珠（juel + gotjuel）：调教窗口内的读法（utils/train-settle.js
 * 的 juel_settled）。#875 起 juel_check_main 只写 gotjuel，juel 要到引擎
 * endTrain 才加算，所以「本次调教之后的珠」在窗口内必须两表相加。
 * @param {object} fixture 夹具
 * @param {number} key juel 序号
 * @returns {number}
 */
function settled_juel(fixture, key) {
  return (
    (fixture.store.get(`juel:31:${key}`) || 0) +
    (fixture.store.get(`gotjuel:31:${key}`) || 0)
  );
}

/**
 * 网格行：把 `fixture.lines` 按 Row 号分组，只留含文本/按钮格的组（一次
 * `printMultiColumns` = 一个 Row，各格共享该 Row 号）。文本表格的断言按行取
 * 格——格是渲染单位，行是排版单位（原实现按整行字符串比对，格边界无从断言）。
 * @param {object} fixture 夹具
 * @returns {Array<Array<object>>} 每行的格子（按行号升序）
 */
function grid_rows(fixture) {
  const rows = new Map();
  for (const line of fixture.lines) {
    if (line.row === undefined || !['text', 'button'].includes(line.type)) {
      continue;
    }
    if (!rows.has(line.row)) {
      rows.set(line.row, []);
    }
    rows.get(line.row).push(line);
  }
  return [...rows.entries()]
    .sort(([a], [b]) => a - b)
    .map(([, cells]) => cells);
}

/** 一行网格的格文本（按渲染序） */
function cell_texts(cells) {
  return cells.map((cell) => cell.text);
}

// 定值随机源：恒挑候选集的第一个非空池。候选集只含值 > 0 的池（#959 起），
// 单值随机源也能收敛——轮转曾是绕开「抽到空池原地空转」的手段，修复后不
// 再需要。上界不是精确契约，只用来把空转变成一句断言：空转没有终止点，
// 靠它才不会挂住整个测试进程
const pick_first_candidate = (limit = 64) => {
  let picks = 0;
  return () => {
    picks += 1;
    assert.ok(picks <= limit, `抽池 ${picks} 次仍未收敛`);
    return 0;
  };
};

// ———— 梯子 ————

test('palam_to_gain：PALAMLV 默认阈值下的全部 26 个边界', () => {
  const fixture = create_era_fixture();
  const { palam_to_gain } = seed_world(fixture);
  const cases = [
    [0, 0],
    [99, 0], // < PALAMLV:1（100）
    [100, 1], // < PALAMLV:1*3（300）
    [299, 1],
    [300, 2], // < PALAMLV:2（500）
    [499, 2],
    [500, 10], // < PALAMLV:2*3（1500）
    [1499, 10],
    [1500, 20], // < PALAMLV:3（3000）
    [2999, 20],
    [3000, 100], // < PALAMLV:3*2（6000）
    [5999, 100],
    [6000, 200], // < PALAMLV:4（10000）
    [9999, 200],
    [10000, 1000], // < PALAMLV:5（30000）
    [29999, 1000],
    [30000, 2000], // < PALAMLV:6（60000）
    [59999, 2000],
    [60000, 3000], // < PALAMLV:7（100000）
    [99999, 3000],
    [100000, 5000], // < PALAMLV:8（150000）
    [149999, 5000],
    [150000, 8000], // < PALAMLV:9（250000）
    [249999, 8000],
    [250000, 12000], // 梯子外的默认值
    [99999999, 12000],
  ];
  for (const [value, gain] of cases) {
    assert.equal(palam_to_gain(value), gain, `PALAM ${value} → ${gain}`);
  }
});

// ———— 结算表 13 行：每行一个用例（预置互不污染，行文与落账逐字钉） ————

// 基础行（0/1/2/3/7/12）：( 上次值 + 本次增量 )            = 结果
// 抵消行（4/5/6/8/9/10/11）：( 上次值 + 本次增量 ) - 抵消量 = 结果。
// 单行用例里池子全空 → 抵消量恒 0；非零抵消由逐字比对用例覆盖。
const ROW_CASES = [
  {
    row: 0,
    desc: '阴核（基础行）：梯子 200 + EX:0 绝顶加成 ×1000',
    seed: { palam: { 0: 9999 }, ex: { 0: 1 }, juel: { 0: 2279 } },
    line: '阴核点数：(\u00A0\u00A0\u00A0\u00A02279 + \u00A0\u00A0\u00A0\u00A01200)\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0= \u00A0\u00A0\u00A0\u00A03479|',
    juel_key: 0,
    juel_now: 3479,
  },
  {
    row: 1,
    desc: '私处（基础行）：梯子 1 + EX:1 ×1000 ×2',
    seed: { palam: { 1: 250 }, ex: { 1: 2 }, juel: { 1: 5 } },
    line: '私处点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A05 + \u00A0\u00A0\u00A0\u00A02001)\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0= \u00A0\u00A0\u00A0\u00A02006|',
    juel_key: 1,
    juel_now: 2006,
  },
  {
    row: 2,
    desc: '肛门（基础行）：梯子 2、无绝顶加成',
    seed: { palam: { 2: 499 } },
    line: '肛门点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A02)\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0= \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A02|',
    juel_key: 2,
    juel_now: 2,
  },
  {
    row: 3,
    desc: '乳房（基础行，juel 14）：梯子 100 + EX:3 ×1000 ×3',
    seed: { palam: { 14: 5999 }, ex: { 3: 3 }, juel: { 14: 40 } },
    line: '乳房点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A040 + \u00A0\u00A0\u00A0\u00A03100)\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0= \u00A0\u00A0\u00A0\u00A03140|',
    juel_key: 14,
    juel_now: 3140,
  },
  {
    row: 4,
    desc: '恭顺（抵消行，juel 4）：池空 → 抵消 0',
    seed: { palam: { 4: 1499 } },
    line: '恭顺点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A010) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 = \u00A0\u00A0\u00A0\u00A0\u00A0\u00A010|',
    juel_key: 4,
    juel_now: 10,
  },
  {
    row: 5,
    desc: '欲情（抵消行，juel 5）：梯子 20',
    seed: { palam: { 5: 2999 } },
    line: '欲情点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A020) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 = \u00A0\u00A0\u00A0\u00A0\u00A0\u00A020|',
    juel_key: 5,
    juel_now: 20,
  },
  {
    row: 6,
    desc: '屈服（抵消行，juel 6）：梯子 1',
    seed: { palam: { 6: 299 } },
    line: '屈服点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A01) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 = \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A01|',
    juel_key: 6,
    juel_now: 1,
  },
  {
    row: 7,
    desc: '习得（基础行，juel 7）：梯子 0（PALAM < 100）→ 原值不动',
    seed: { palam: { 7: 99 }, juel: { 7: 3 } },
    line: '习得点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A03 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00)\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0= \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A03|',
    juel_key: 7,
    juel_now: 3,
  },
  {
    row: 8,
    desc: '耻情（抵消行，juel 8）：梯子顶格 12000',
    seed: { palam: { 8: 250000 } },
    line: '耻情点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A012000) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 = \u00A0\u00A0\u00A012000|',
    juel_key: 8,
    juel_now: 12000,
  },
  {
    row: 9,
    desc: '苦痛（抵消行，juel 9）：梯子 2000',
    seed: { palam: { 9: 59999 } },
    line: '苦痛点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A02000) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 = \u00A0\u00A0\u00A0\u00A02000|',
    juel_key: 9,
    juel_now: 2000,
  },
  {
    row: 10,
    desc: '恐怖（抵消行，juel 10）：梯子 3000',
    seed: { palam: { 10: 99999 } },
    line: '恐怖点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A03000) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 = \u00A0\u00A0\u00A0\u00A03000|',
    juel_key: 10,
    juel_now: 3000,
  },
  {
    row: 11,
    desc: '否定（抵消行，juel 100）：反感+不快+抑郁汇入（100+1+2）',
    seed: { palam: { 11: 3000, 12: 100, 13: 499 }, juel: { 100: 5 } },
    line: '否定点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A05 + \u00A0\u00A0\u00A0\u00A0\u00A0103) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 = \u00A0\u00A0\u00A0\u00A0\u00A0108|',
    juel_key: 100,
    juel_now: 108,
    header: '调教结果：否定点数108个抵消。',
  },
  {
    row: 12,
    desc: '癖好（基础行，juel 15）：未定制癖好名显示「癖好」',
    seed: { palam: { 15: 1500 }, juel: { 15: 7 } },
    line: '癖好点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A07 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A020)\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0= \u00A0\u00A0\u00A0\u00A0\u00A0\u00A027|',
    juel_key: 15,
    juel_now: 27,
  },
];

for (const tc of ROW_CASES) {
  test(`结算表第 ${tc.row} 行：${tc.desc}`, () => {
    const fixture = create_era_fixture();
    const mod = seed_world(fixture);
    for (const [key, value] of Object.entries(tc.seed.palam || {})) {
      fixture.store.set(`palam:31:${key}`, value);
    }
    for (const [key, value] of Object.entries(tc.seed.ex || {})) {
      fixture.store.set(`ex:31:${key}`, value);
    }
    for (const [key, value] of Object.entries(tc.seed.juel || {})) {
      fixture.store.set(`juel:31:${key}`, value);
    }

    mod.juel_check_main(31, pick_first_candidate());

    const texts = fixture.text_lines();
    // 表头：TFLAG:58（相殺前的否定保有）> 0 才有抵消句——仅第 11 行用例
    // 会造出非零否定（本组其余用例 juel:100 恒 0）
    assert.equal(texts[HEADER_INDEX], tc.header ?? '调教结果：');
    assert.equal(texts[1 + tc.row], tc.line);
    assert.equal(texts[FOOTER_INDEX], '以上的点数变化了。');
    assert.equal(settled_juel(fixture, tc.juel_key), tc.juel_now);
    // 游戏侧不再当场写 juel：原始值仍是结算前的种子（没有种子的键连键都没有）
    assert.equal(
      fixture.store.get(`juel:31:${tc.juel_key}`),
      tc.seed.juel?.[tc.juel_key],
      'juel 不应当场写，等待引擎 endTrain 加算 gotjuel',
    );
  });
}

test('结算表第 12 行：CSTR:7 定制癖好名替换「癖好」标签', () => {
  const fixture = create_era_fixture();
  const mod = seed_world(fixture);
  fixture.store.set('palam:31:15', 1500);
  fixture.store.set('cstr:31:7', '足交');

  mod.juel_check_main(31, pick_first_candidate());

  assert.equal(
    fixture.text_lines()[1 + 12],
    '足交点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A020)\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0= \u00A0\u00A0\u00A0\u00A0\u00A0\u00A020|',
  );
});

// ———— 相殺与 TFLAG 快照 ————

test('相殺：否定余量逐轮减半（定值随机源），逐步写序固定', () => {
  const fixture = create_era_fixture();
  const mod = seed_world(fixture);
  fixture.store.set('juel:31:100', 100);
  fixture.store.set('juel:31:4', 1000); // 池子远大于否定 → 不触发钳制

  mod.offset_negative_group(31, [4, 5, 6], pick_first_candidate()); // 恒挑池 4

  // 每轮扣余量一半（向下取整）：100 → 50 → 25 → 13 → 7 → 4 → 2 → 1 → 0；
  // 余量 1 时半值为 0、改扣 1。逐步写序断言——终态守恒（总量 = 100）对
  // 取量公式的变化不敏感，只有中间步能区分。扣减写进 gotjuel 的负值
  //（夹具记的是写入后的值，所以是累加结果），juel 本身一动不动
  assert.deepEqual(
    fixture.var_writes
      .filter((w) => w.name === 'gotjuel:31:100')
      .map((w) => w.value),
    [-50, -75, -87, -93, -96, -98, -99, -100],
    '抵消的逐步扣减量（负值累加进 gotjuel）',
  );
  assert.equal(fixture.store.get('juel:31:100'), 100, 'juel 不被当场写');
  assert.equal(
    fixture.store.get('juel:31:4'),
    1000,
    '池子的 juel 也不被当场写',
  );
  assert.equal(settled_juel(fixture, 4), 900, '结算后的值 1000 - 100 = 900');
  assert.equal(settled_juel(fixture, 100), 0, '否定余量清零');
});

test('相殺：池子里不够时整池扣走（钳制），否定余量留在池空之后', () => {
  const fixture = create_era_fixture();
  const mod = seed_world(fixture);
  fixture.store.set('juel:31:100', 1000);
  fixture.store.set('juel:31:5', 30); // 池 5 是唯一非空池：take=min(500,30)=30

  mod.offset_negative_group(31, [4, 5, 6], pick_first_candidate());

  assert.equal(settled_juel(fixture, 5), 0, '现有 30 整池扣走');
  assert.equal(settled_juel(fixture, 100), 970, '三池皆空 → 否定残留');
  assert.equal(fixture.store.get('juel:31:100'), 1000, 'juel 原始值不动');
});

test('相殺：余量取半为 0 且未清零时改扣 1（单点余量路径）', () => {
  const fixture = create_era_fixture();
  const mod = seed_world(fixture);
  fixture.store.set('juel:31:100', 1);
  fixture.store.set('juel:31:6', 5);

  // 候选集只有池 6，定值随机源取首个候选即池 6
  mod.offset_negative_group(31, [4, 5, 6], pick_first_candidate());

  assert.equal(settled_juel(fixture, 100), 0);
  assert.equal(settled_juel(fixture, 6), 4);
});

test('相殺：三池之和 > 0 而随机源总挑空池时仍然返回（不空转）', () => {
  const fixture = create_era_fixture();
  const mod = seed_world(fixture);
  fixture.store.set('juel:31:100', 100);
  fixture.store.set('juel:31:6', 30); // 只有屈服池非空（池 4/5 均为 0）

  // 定值随机源恒返回 0：候选集过滤前它指向池 4（空池）。修复前这一抽
  // 折成 take = 0、两笔 `-= 0` 之后循环条件不变——池 4 永远是空的，于是
  // 死循环（上界断言把它变成失败的用例，而不是挂住测试进程）
  mod.offset_negative_group(31, [4, 5, 6], pick_first_candidate());

  assert.equal(settled_juel(fixture, 6), 0, '唯一非空池整池扣走（30）');
  assert.equal(settled_juel(fixture, 100), 70, '否定余量 100 - 30 = 70');
});

test('相殺：缺省随机源（Math.random）也只在非空池里抽——恒挑首个候选不空转', () => {
  const fixture = create_era_fixture();
  const mod = seed_world(fixture);
  fixture.store.set('juel:31:100', 300);
  fixture.store.set('juel:31:6', 40); // 同上：池 4/5 为空
  let picks = 0;
  // 0.5 落在「按池数取整」与「按候选数取整」之间：候选只剩一个时，缺省
  // 随机源若仍按 pools.length 折算就会越出候选集，抽到 undefined
  fixture.override_math_random(() => {
    picks += 1;
    assert.ok(picks <= 64, `缺省随机源被抽 ${picks} 次仍未收敛`);
    return 0.5;
  });

  try {
    mod.juel_check_main(31); // 不传 rng：走生产缺省
  } finally {
    fixture.restore_math_random();
  }

  assert.equal(settled_juel(fixture, 6), 0, '唯一非空池整池扣走（40）');
  assert.equal(settled_juel(fixture, 100), 260, '否定余量 300 - 40 = 260');
});

test('相殺两组先后（恭顺组在前、耻情组在后）：前组吃满后组不动', () => {
  const fixture = create_era_fixture();
  const mod = seed_world(fixture);
  // 否定余量小于第一组容量：全部由恭顺组消化（juel-check_main 的调用序，
  // 经主入口断言——直接调 offset_negative_group 证不了先后）
  fixture.store.set('juel:31:100', 30);
  fixture.store.set('juel:31:4', 1000);
  fixture.store.set('juel:31:8', 500);

  mod.juel_check_main(31, pick_first_candidate());

  assert.equal(settled_juel(fixture, 100), 0);
  assert.equal(settled_juel(fixture, 4), 970, '恭顺组消化全部 30');
  assert.equal(settled_juel(fixture, 8), 500, '否定已清 → 耻情组不动');
});

test('TFLAG 快照：相殺前的 juel 4/5/6/8/9/10/100 记入 51-53/55-57/58，tflag:54 不写', () => {
  const fixture = create_era_fixture();
  const mod = seed_world(fixture);
  const pre = { 4: 11, 5: 22, 6: 33, 7: 44, 8: 55, 9: 66, 10: 77, 100: 88 };
  for (const [key, value] of Object.entries(pre)) {
    fixture.store.set(`juel:31:${key}`, value);
  }

  mod.juel_check_main(31, pick_first_candidate());

  // count 0-2、4-6 → tflag:(count+51) = juel:(count+4)；count 3 跳过
  assert.equal(fixture.store.get('tflag:51'), 11);
  assert.equal(fixture.store.get('tflag:52'), 22);
  assert.equal(fixture.store.get('tflag:53'), 33);
  assert.equal(fixture.store.get('tflag:55'), 55);
  assert.equal(fixture.store.get('tflag:56'), 66);
  assert.equal(fixture.store.get('tflag:57'), 77);
  assert.equal(fixture.store.get('tflag:58'), 88);
  assert(
    !fixture.var_writes.some((w) => w.name === 'tflag:54'),
    'tflag:54 对应 juel:7（习得），不参与抵消、不落快照',
  );
});

// ———— 与引擎 endTrain 的职责划分（#875：引擎是唯一结算点） ————

test('职责划分：结算尾部不清零 gotjuel、不写 juel——留给引擎 endTrain 加算', () => {
  const fixture = create_era_fixture();
  const mod = seed_world(fixture);
  // 复合前态：多个键有非零增量的结算路径
  fixture.store.set('palam:31:0', 10000);
  fixture.store.set('ex:31:0', 1);
  fixture.store.set('palam:31:5', 3000);
  fixture.store.set('palam:31:11', 60000);
  fixture.store.set('juel:31:0', 2279);
  fixture.store.set('juel:31:100', 108);

  mod.juel_check_main(31, pick_first_candidate());

  // 本次调教的收益留在 gotjuel 里，juel 原始值一格没动
  assert.equal(
    fixture.store.get('gotjuel:31:0'),
    2000,
    '阴核收益（1000 梯子 + 绝顶 ×1000）落 gotjuel',
  );
  assert.equal(
    fixture.store.get('gotjuel:31:100'),
    2900,
    '否定收益 3000 减掉抵消掉的 100 后落 gotjuel',
  );
  assert.equal(fixture.store.get('juel:31:0'), 2279, 'juel 不应当场写');
  assert.equal(fixture.store.get('juel:31:100'), 108, 'juel 不应当场写');
  assert(
    !fixture.var_writes.some((w) => w.name.startsWith('juel:31:')),
    '结算路径上不得再写 juel（加算归引擎）',
  );
  // 死存储不落笔（引擎 endTrain 会把非零 gotjuel:3 加进 juel:3、造成偏差）
  assert(
    !fixture.var_writes.some((w) => w.name === 'gotjuel:31:3'),
    'GOTJUEL:3（润滑）是死存储，ere 侧不得写',
  );

  // 引擎 endTrain 加算后，终值与 #47 定案的数一致
  fixture.era.endTrain();
  assert.equal(fixture.store.get('juel:31:0'), 4279, '2279 + 2000');
  assert.equal(fixture.store.get('juel:31:100'), 3008, '108 + 2900');
});

const { load_engine_bundle } = require('./helpers/engine-bundle');

const engine = load_engine_bundle();
const engine_test = engine ? test : test.skip;

engine_test(
  '引擎比对：endTrain 逐键把 gotjuel 加进 juel——这是唯一的结算点',
  () => {
    const { era_api } = engine;
    const settle = (got0, got100) => {
      const data = {
        no: [31],
        gotjuel: { 31: { 0: got0, 100: got100 } },
        juel: { 31: { 0: 10, 100: 20 } },
      };
      era_api.prototype.endTrain.call({
        data,
        getCharactersInTrain: () => data.no,
      });
      return data.juel[31];
    };
    // 引擎确实会加（app.asar 源码：Object.entries(gotjuel[e]) 全键遍历）——
    // #875 起游戏侧把收益、抵消（负）、消费（负）全写进 gotjuel，正是等这一步
    assert.deepEqual(settle(5, 7), { 0: 15, 100: 27 });
    assert.deepEqual(settle(-5, -7), { 0: 5, 100: 13 }, '负的增量照样加');
    // 全零是空操作（收尾不再手工清零，但引擎语义本身允许零值）
    assert.deepEqual(settle(0, 0), { 0: 10, 100: 20 });
  },
);

// ———— 交互循环 ————

test('交互循环：选 999 退出，收尾三查全走真身（#565：check_specialskil 接入）', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  // 让 check_specialskil 有可观察产出：异种妊娠经验 20 → 体变检查取得
  //【同族妊娠不能】（test/event-get-specialtalent.test.js 同款前态）
  fixture.store.set('exp:31:62', 20);
  fixture.set_inputs(999);

  await fixture.load_module('system/train/juel-check').run_juel_check();

  // 先断文本产出，再断输入序列：收尾三查少一查时，只有这里的播报能指认
  // 是 check_specialskil 没走真身；输入条数断言会先抛，把这条带原因的断言
  // 挡在后面（夹具自 #842 起把 printAndWait 的内部等待也记进 inputs_consumed，
  // 三查全走与缺一查在条数上差 2，但说不出缺的是哪一查）
  assert.ok(
    fixture.text_lines().some((line) => line.includes('生育了太多异种的孩子')),
    'check_specialskil 真身必须真的被调到（体变检查的播报）',
  );
  assert.deepEqual(fixture.inputs_consumed, [
    { api: 'waitAnyKey' }, // 读键（结算表后）
    { api: 'input', value: 999 }, // 输入 999 退出
    { api: 'waitAnyKey' }, // 收尾三查内的 printAndWait 内部等待（#842）
    { api: 'waitAnyKey' },
  ]);
  assert.equal(
    fixture.store.get('talent:31:158'),
    1,
    'check_specialskil 的实参链要落到目标角色',
  );
  // [999] 按钮按 PR #53 通则断言 rendered（正文不写编号前缀，引擎拼）
  const exit_button = fixture.lines.find(
    (line) => line.type === 'button' && line.accelerator === 999,
  );
  assert.equal(exit_button.rendered, '[999] - 能力值提高结束');
});

test('交互循环：999 退出后欲情变化检查走真身（压抑清除 + 否定点数减半）', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.store.set('abl:31:11', 3);
  fixture.store.set('talent:31:32', 1);
  fixture.store.set('juel:31:100', 9);
  fixture.set_inputs(999);

  await fixture.load_module('system/train/juel-check').run_juel_check();

  assert.ok(
    fixture.text_lines().some((line) => line.includes('【压抑】')),
    '真身应打印失去压抑的提示',
  );
  assert.equal(fixture.store.get('talent:31:32'), 0, '压抑清除');
  assert.equal(fixture.store.get('tflag:25'), 1, '压抑抵抗消灭旗标');
  assert.equal(settled_juel(fixture, 100), 4, '否定点数减半截断（结算后的值）');
  fixture.era.endTrain();
  assert.equal(fixture.store.get('juel:31:100'), 4, '引擎加算后落到 juel');
});

test('交互循环：能力分支走真身、重绘后可再选（进得去出得来）', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  // #467 起 ablup37 也接了真身（0-4/10-17/20-23/30-33/37/39/40/99 全部实现），
  // 主循环里已没有未实现的编号：喂 37 → 真身的子菜单（[0]/[100]）→
  // 喂 100（停止）回主循环 → 999 退出
  fixture.set_inputs(37, 100, 999);

  await fixture.load_module('system/train/juel-check').run_juel_check();

  assert.ok(
    fixture.text_lines().some((line) => line.includes('卖淫经验')),
    '真身分支的需求画面应被渲染（decide_ablup37 的 D 行）',
  );
  // 重绘两次首轮：show_info_exp 的等级行每轮一条
  assert.equal(
    fixture.text_lines().filter((line) => line.includes('当前是Lv')).length,
    2,
    '一次能力尝试 + 一次退出 → 等级行出现两轮',
  );
});

// 原「交互循环：能力分支命中表默认回落」用例已删（#638）：占位回落随
// 占位机制删除一并移除，默认分支不再有实体；ABLUP_IDS 与 ABLUP_HANDLERS 的一一对应由下一文件的
// 分发表覆盖用例钉住。

// 原「交互循环：无分支输入静默重绘」用例（喂 7）已删（#130）：7 不是
// 已打印按钮的快捷键，引擎的 input() 在渲染层就把它弹回——「无分支输入」
// 在引擎侧不可达（本画面印出的编号全部落在 ABLUP_IDS ∪ {999}）。重绘
// 机理本身由上一用例（能力尝试 + 退出 → 等级行两轮）覆盖。

test('自动升级（FLAG:5 位 35）：不吃输入，auto_ablup 真身三连生效', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.store.set('flag:5', 2 ** 35);
  fixture.store.set('juel:31:0', 1); // 阴蒂感觉 Lv0 的 1 点，目标可自动升一级

  await fixture.load_module('system/train/juel-check').run_juel_check();

  assert.deepEqual(
    fixture.inputs_consumed,
    [{ api: 'waitAnyKey' }],
    '自动模式不吃 INPUT',
  );
  // 三连：目标升一级并打印；ASSI 分支由 ASSI <= 0 跳过，
  // MASTER（角色 0）确实被调到（读过它的 abl:0:0）
  assert.equal(fixture.store.get('abl:31:0'), 1);
  assert.equal(settled_juel(fixture, 0), 0, '升级消耗结算后的珠');
  fixture.era.endTrain();
  assert.equal(fixture.store.get('juel:31:0'), 0, '引擎加算后落到 juel');
  assert.ok(
    fixture.text_lines().some((line) => line.includes('温妮的阴蒂感觉变为LV1')),
    'auto_ablup_core 的等级行',
  );
  assert.ok(
    fixture.var_reads.some((read) => read.name === 'abl:0:0'),
    'MASTER 那一连确实执行了',
  );
  // 位 34 不得误触发（相邻位防串）
  const other = create_era_fixture();
  seed_world(other);
  other.store.set('flag:5', 2 ** 34);
  other.set_inputs(999);
  await other.load_module('system/train/juel-check').run_juel_check();
  assert(
    !other.text_lines().some((line) => line.includes('auto_ablup')),
    '位 34 不是自动升级开关',
  );
});

// ———— 逐字比对（前态复刻 + 定值随机源） ————

test('结算表头与 13 行逐字一致（否定点数 208 抵消 41）', () => {
  const fixture = create_era_fixture();
  const mod = seed_world(fixture);
  // 前态 = 结算前的持有/参数面
  fixture.store.set('juel:31:0', 2279); // 阴核保有
  fixture.store.set('juel:31:7', 3); // 习得保有
  fixture.store.set('juel:31:100', 108); // 否定保有
  fixture.store.set('palam:31:0', 9999); // 阴核 → 梯子 200（[6000,10000) 档）
  fixture.store.set('ex:31:0', 1); // 阴蒂绝顶 1 次 → +1000
  fixture.store.set('palam:31:5', 2000); // 欲情 → 20（[1500,3000) 档）
  fixture.store.set('palam:31:6', 200); // 屈服 → 1（[100,300) 档）
  fixture.store.set('palam:31:7', 200); // 习得 → 1（同上）
  fixture.store.set('palam:31:8', 2000); // 耻情 → 20（同欲情档）
  fixture.store.set('palam:31:11', 3000); // 反感 → 100（[3000,6000) 档，汇入否定）
  // 相殺抽取（定值随机源恒取首个候选）：第一组依次清空欲情 20、屈服 1
  // （共 21），第二组清空耻情 20——否定的 208 - 21 - 20 = 167
  mod.juel_check_main(31, pick_first_candidate());
  // #577：13 行算式列的补位（`figure_indent` 的右对齐 8 格、`)` 与 `=` 之间
  // 的 12 格）都得是 NBSP——退回半角空格会留下连续半角空格，实机合并后错位。
  // 放在逐字比对之前：补位字符退回半角时，先红的是这条（点名补位而非整行 diff）
  for (const line of fixture.text_lines().slice(0, 15)) {
    assert.ok(
      !/ {2,}/.test(line),
      `结算表行的列补位须是 NBSP、不得出现连续半角空格（实得 ${JSON.stringify(line)}）`,
    );
  }
  assert.deepEqual(fixture.text_lines().slice(0, 15), [
    '调教结果：否定点数208个抵消。',
    '阴核点数：(\u00A0\u00A0\u00A0\u00A02279 + \u00A0\u00A0\u00A0\u00A01200)\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0= \u00A0\u00A0\u00A0\u00A03479|',
    '私处点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00)\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0= \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00|',
    '肛门点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00)\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0= \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00|',
    '乳房点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00)\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0= \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00|',
    '恭顺点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 = \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00|',
    '欲情点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A020) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A020 = \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00|',
    '屈服点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A01) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A01 = \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00|',
    '习得点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A03 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A01)\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0= \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A04|',
    '耻情点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A020) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A020 = \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00|',
    '苦痛点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 = \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00|',
    '恐怖点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 = \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00|',
    '否定点数：(\u00A0\u00A0\u00A0\u00A0\u00A0108 + \u00A0\u00A0\u00A0\u00A0\u00A0100) - \u00A0\u00A0\u00A0\u00A0\u00A0\u00A041 = \u00A0\u00A0\u00A0\u00A0\u00A0167|',
    '癖好点数：(\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00 + \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00)\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0= \u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A00|',
    '以上的点数变化了。',
  ]);
  // 相殺后的账面（show_juel 的读数源）：结算后的值在 gotjuel 里，juel 原始
  // 值保持结算前——引擎 endTrain 加算后才落进 juel
  assert.equal(settled_juel(fixture, 0), 3479);
  assert.equal(settled_juel(fixture, 7), 4);
  assert.equal(settled_juel(fixture, 100), 167);
  assert.equal(fixture.store.get('juel:31:0'), 2279, 'juel 未被当场写');
  assert.equal(fixture.store.get('juel:31:7'), 3, 'juel 未被当场写');
  assert.equal(fixture.store.get('juel:31:100'), 108, 'juel 未被当场写');
  fixture.era.endTrain();
  assert.equal(fixture.store.get('juel:31:0'), 3479, 'endTrain 加算');
  assert.equal(fixture.store.get('juel:31:7'), 4, 'endTrain 加算');
  assert.equal(fixture.store.get('juel:31:100'), 167, 'endTrain 加算');
});

test('show_info_exp：经验一览是每项三格的网格，数值格右对齐', () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.store.set('exp:31:2', 3); // 绝顶经验 3
  const { show_info_exp } = fixture.load_module('system/train/info-exp-screen');

  show_info_exp(31);

  // 一行 = 名字格 + 数值格 + 间距格（每项三格），名字格左对齐宽 3、数值格
  // 右对齐宽 2、间距格宽 1；格内不再补位（NBSP 与连续半角空格都不该出现）
  const [first] = grid_rows(fixture);
  assert.deepEqual(
    cell_texts(first),
    ['绝顶经验', '3', ''],
    '名字格 + 数值格 + 间距格',
  );
  assert.deepEqual(
    first.map((cell) => cell.grid_width),
    [3, 2, 1],
    '格宽：名字 3 + 数值 2 + 间距 1（每行 4 项占满 24 列）',
  );
  assert.deepEqual(
    first.map((cell) => cell.grid_align),
    ['left', 'right', 'left'],
    '数值列靠格对齐右对齐，不再用 pad_left 补位',
  );
  for (const cell of first) {
    assert.doesNotMatch(
      cell.text,
      /[\u00A0\u3000]| {2,}/,
      `格内不得再用补位字符（实得 ${JSON.stringify(cell.text)}）`,
    );
  }
  // 等级行与括号行仍是普通文本行（不是表格）
  assert.deepEqual(fixture.text_lines().slice(-1), [
    '　温妮当前是Lv1，战斗经验值总计0点，本级经验：0/20',
  ]);
});

test('show_info_exp：四个经验一行、残行按实际格数收尾', () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  for (const id of [0, 1, 2, 3, 5]) {
    fixture.store.set(`exp:31:${id}`, 10 + id);
  }
  const { show_info_exp } = fixture.load_module('system/train/info-exp-screen');

  show_info_exp(31);

  const rows = grid_rows(fixture);
  // 5 项：第一行 4 项（12 格）、第二行 1 项（3 格）；末尾那条等级行是普通
  // 文本行，不是表格（不计入表格行）
  assert.equal(rows.length, 3, '2 行表格 + 等级行');
  assert.deepEqual(
    cell_texts(rows[0]),
    [
      '私处经验',
      '10',
      '',
      '肛门经验',
      '11',
      '',
      '绝顶经验',
      '12',
      '',
      '射精经验',
      '13',
      '',
    ],
    '第一行 4 项共 12 格（每项名字格 + 数值格 + 间距格）',
  );
  assert.deepEqual(
    cell_texts(rows[1]),
    ['性交经验', '15', ''],
    '残行只出实际项的三格，不补占位格',
  );
});

test('show_info_exp：初吻/初体验括号行（两者皆无时不输出）', () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.store.set('cflag:31:16', 993);
  fixture.store.set('cflag:31:15', 103);
  const { show_info_exp } = fixture.load_module('system/train/info-exp-screen');

  show_info_exp(31);

  assert.deepEqual(fixture.text_lines().slice(-1), [
    '　[初吻对象：狂王][初体验对象：野狗]',
  ]);
});

test('show_juel：12 项按 4 列网格排三行，末尾空行与点线不变', () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.store.set('juel:31:0', 3479);
  fixture.store.set('juel:31:7', 4);
  fixture.store.set('juel:31:100', 167);
  const { show_juel } = fixture.load_module('system/train/ablup-screen');

  show_juel(31);

  // 每项三格：名字格（`{名}点数：`，左对齐宽 3）+ 数值格（右对齐宽 2）+
  // 间距格（宽 1）
  const rows = grid_rows(fixture);
  assert.equal(rows.length, 3, '4 列 × 3 行');
  assert.deepEqual(cell_texts(rows[0]), [
    '阴核点数：',
    '3479',
    '',
    '私处点数：',
    '0',
    '',
    '肛门点数：',
    '0',
    '',
    '乳房点数：',
    '0',
    '',
  ]);
  assert.deepEqual(cell_texts(rows[1]), [
    '恭顺点数：',
    '0',
    '',
    '欲情点数：',
    '0',
    '',
    '屈服点数：',
    '0',
    '',
    '习得点数：',
    '4',
    '',
  ]);
  assert.deepEqual(cell_texts(rows[2]), [
    '耻情点数：',
    '0',
    '',
    '苦痛点数：',
    '0',
    '',
    '恐怖点数：',
    '0',
    '',
    '否定点数：',
    '167',
    '',
  ]);
  assert.deepEqual(
    rows[0].map((cell) => [cell.grid_width, cell.grid_align]),
    [
      [3, 'left'],
      [2, 'right'],
      [1, 'left'],
      [3, 'left'],
      [2, 'right'],
      [1, 'left'],
      [3, 'left'],
      [2, 'right'],
      [1, 'left'],
      [3, 'left'],
      [2, 'right'],
      [1, 'left'],
    ],
    '名字 3 + 数值 2（右对齐）+ 间距 1 逐项重复',
  );
  assert.doesNotMatch(
    rows
      .flat()
      .map((cell) => cell.text)
      .join(''),
    /[\u00A0\u3000]/,
    '格内不再用补位字符凑定宽',
  );
  // 首尾各一条点线，末项恰为 4 的倍数 → 中间补一空行（br）
  assert.equal(fixture.era.getLineCount(), 6, '前点线 + 三行 + 空行 + 后点线');
  assert.equal(fixture.lines.at(-2).type, 'br', '末行后有空行');
  assert.equal(fixture.lines.at(-1).type, 'divider', '尾部点线');
});

test('show_juel：男人（TALENT:122）第 0 项显示「阴茎」', () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.store.set('talent:31:122', 1);
  fixture.store.set('juel:31:0', 3479);
  const { show_juel } = fixture.load_module('system/train/ablup-screen');

  show_juel(31);

  assert.deepEqual(cell_texts(grid_rows(fixture)[0]).slice(0, 3), [
    '阴茎点数：',
    '3479',
    '',
  ]);
});

test('show_ablup_select：能力按钮化（PR #53）——编号空间、性别过滤与 [999]', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.store.set('abl:31:0', 3);
  fixture.store.set('mark:31:3', 1);
  const { show_ablup_select } = fixture.load_module(
    'system/train/ablup-screen',
  );

  // #467 起本函数是 async（逐行调 decide_ablup 打 `*`）
  await show_ablup_select(31);

  const buttons = fixture.lines.filter((line) => line.type === 'button');
  // 条目序（0-3、10-17、20-22、30-33、37、39、99）——女性对象（无
  // TALENT:122）过滤掉 23 断背气质
  assert.deepEqual(
    buttons.map((b) => b.accelerator),
    [
      0, 1, 2, 3, 10, 11, 12, 13, 14, 15, 16, 17, 20, 21, 22, 30, 31, 32, 33,
      37, 39, 99, 999,
    ],
  );
  // 首条与 [99]：「阴蒂感觉 - LV 3」「反抗刻印 - LV 1」（编号由
  // 引擎拼、正文空白折叠——[ 0] 的补位不可再现，见 page-ablup.js 文件头）
  assert.equal(buttons[0].rendered, '[0] 阴蒂感觉 - LV 3');
  assert.equal(buttons.at(-2).rendered, '[99] 反抗刻印 - LV 1');
  assert.equal(buttons.at(-1).rendered, '[999] - 能力值提高结束');
  // 每 4 条一行的网格行不产生空行：五行能力按钮、[99] 行、尾部分割线与
  // [999] 行全部逐行相邻（#596）。
  // 空行的两种写法都算（println 落 br、print('') 落 text 空串）
  const blank_line = (line) =>
    line.type === 'br' || (line.type === 'text' && line.text === '');
  const br_count = fixture.lines.filter(blank_line).length;
  assert.equal(br_count, 0, '按钮行之间不夹空行');
  assert.deepEqual(
    fixture.lines.map((line) => line.type),
    Array.from({ length: buttons.length - 1 }, () => 'button').concat([
      'divider', // 点线 ‥（夹在 [99] 行与 [999] 行之间）
      'button', // [999] - 能力值提高结束
    ]),
    '能力按钮按每行 4 格进网格，[99] 行与尾部分割线、[999] 行之间都没有空行',
  );
});

test('show_ablup_select：能力按钮按每行 4 列排布，[99]/癖好两枚并入同一行', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.store.set('abl:31:0', 3);
  fixture.store.set('mark:31:3', 1);
  fixture.store.set('cstr:31:7', '足交');
  fixture.store.set('abl:31:4', 2);
  const { show_ablup_select } = fixture.load_module(
    'system/train/ablup-screen',
  );

  await show_ablup_select(31);

  // 女性对象的 21 枚能力按钮（0-3、10-17、20-22、30-33、37、39）：
  // 6 行 = 5 行满 4 格 + 末行 1 格，每格宽 24/4 = 6
  const rows = new Map();
  for (const line of fixture.lines) {
    if (line.type !== 'button') continue;
    if (!rows.has(line.row)) rows.set(line.row, []);
    rows.get(line.row).push(line.accelerator);
  }
  const grid = [...rows.entries()];
  // [99] 行起是尾部组（[99]/癖好两枚/[999]）：按 [99] 所在行切分，不受
  // 每行格数变化影响
  const tail_start = grid.findIndex(([, accs]) => accs.includes(99));
  const loop_rows = grid.slice(0, tail_start);
  const tail_rows = grid.slice(tail_start);
  assert.equal(loop_rows.length, 6, '21 枚能力按钮每行 4 格 → 6 行');
  assert.deepEqual(
    loop_rows.map(([, accs]) => accs),
    [
      [0, 1, 2, 3],
      [10, 11, 12, 13],
      [14, 15, 16, 17],
      [20, 21, 22, 30],
      [31, 32, 33, 37],
      [39],
    ],
    '能力按钮每行 4 列（原版 U % 4 换行）',
  );
  // [99]/[4]/[40] 并入同一行（原版三枚同打一行），[999] 独占一行
  assert.deepEqual(
    tail_rows.map(([, accs]) => accs),
    [[99, 4, 40], [999]],
    '[99] 与癖好两枚同一行，[999] 结束键独占一行',
  );
  const grid_buttons = fixture.lines.filter(
    (line) => line.type === 'button' && line.grid_width !== undefined,
  );
  assert.ok(
    grid_buttons.every((line) => line.grid_width === 6),
    '每格宽 24/4 = 6',
  );
  // [999] 结束键是普通按钮（不在网格里，独占一行）
  assert.equal(
    fixture.lines.find((line) => line.accelerator === 999).grid_width,
    undefined,
  );
});

test('show_ablup_select：男无 私处感觉/百合气质/百合中毒，第 0 项改「阴茎感觉」', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.store.set('talent:31:122', 1);
  const { show_ablup_select } = fixture.load_module(
    'system/train/ablup-screen',
  );

  await show_ablup_select(31);

  const accelerators = fixture.lines
    .filter((line) => line.type === 'button')
    .map((line) => line.accelerator);
  assert.ok(!accelerators.includes(2));
  assert.ok(!accelerators.includes(22));
  assert.ok(!accelerators.includes(33));
  assert.ok(accelerators.includes(23), '男人可提升断背气质');
  assert.equal(
    fixture.lines.find((line) => line.accelerator === 0).rendered,
    '[0] 阴茎感觉 - LV 0',
  );
});

test('show_ablup_select：感觉缺失灰显（TALENT:101 & 2 → 阴蒂钮变灰）', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.store.set('talent:31:101', 2);
  const { show_ablup_select } = fixture.load_module(
    'system/train/ablup-screen',
  );

  await show_ablup_select(31);

  const button = fixture.lines.find((line) => line.accelerator === 0);
  assert.equal(button.color, '#808080');
});

test('show_ablup_select：CSTR:7 定制癖好 → 追加 [4] 感觉与 [40] 中毒钮', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.store.set('cstr:31:7', '足交');
  fixture.store.set('abl:31:4', 2);
  const { show_ablup_select } = fixture.load_module(
    'system/train/ablup-screen',
  );

  await show_ablup_select(31);

  assert.equal(
    fixture.lines.find((line) => line.accelerator === 4).rendered,
    '[4] 足交感觉 - LV 2',
  );
  assert.equal(
    fixture.lines.find((line) => line.accelerator === 40).rendered,
    '[40] 足交中毒 - LV 0',
  );
});

// ———— decide_ablup 族的 `*` 标记（issue #467） ————

test('show_ablup_select：#467 `*` 标记按 decide_ablup 结果逐行渲染', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  // 阴蒂感觉 Lv0 只需 JUEL:0 ≥ 1；反抗刻印 Lv1 需屈服刻印(2)≥反抗刻印(3)、
  // 顺从(10) ≥ 反抗刻印+2，且屈服珠(6) ≥ 5000
  fixture.store.set('juel:31:0', 1);
  fixture.store.set('mark:31:2', 1);
  fixture.store.set('mark:31:3', 1);
  fixture.store.set('abl:31:10', 3);
  fixture.store.set('juel:31:6', 5000);
  const { show_ablup_select } = fixture.load_module(
    'system/train/ablup-screen',
  );

  await show_ablup_select(31);

  const rendered = (acc) =>
    fixture.lines.find((line) => line.accelerator === acc).rendered;
  assert.equal(
    rendered(0),
    '[0] 阴蒂感觉 - LV 0 *',
    'JUEL:0=1 恰好够 Lv0 的 1 点',
  );
  assert.equal(
    rendered(1),
    '[1] 乳房感觉 - LV 0',
    'JUEL:14=0 → 点数不足，无标记',
  );
  assert.equal(rendered(99), '[99] 反抗刻印 - LV 1 *', '两门槛与屈服珠全达标');
});

test('show_ablup_select：#467 满级行不打 `*`（decide_ablup 的提前返回 0）', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.store.set('abl:31:0', 5); // Lv5 且无[自慰狂] → 需要特殊素质
  fixture.store.set('juel:31:0', 999999); // 珠再多也不可提升
  const { show_ablup_select } = fixture.load_module(
    'system/train/ablup-screen',
  );

  await show_ablup_select(31);

  assert.equal(
    fixture.lines.find((line) => line.accelerator === 0).rendered,
    '[0] 阴蒂感觉 - LV 5',
  );
});

test('show_ablup_select：#467 癖好行（[4]／[40]）也按各自 decide_ablup 打 `*`', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.store.set('cstr:31:7', '舔'); // 两行只在定制癖好名后才渲染
  fixture.store.set('juel:31:15', 1); // 局部感觉 Lv0 恰需 1 点
  const { show_ablup_select } = fixture.load_module(
    'system/train/ablup-screen',
  );

  await show_ablup_select(31);

  const rendered = (acc) =>
    fixture.lines.find((line) => line.accelerator === acc).rendered;
  assert.equal(rendered(4), '[4] 舔感觉 - LV 0 *', '局部感觉 Lv0 的 1 点够了');
  assert.equal(
    rendered(40),
    '[40] 舔中毒 - LV 0',
    '局部中毒 Lv0 需 2000，不够',
  );
});

// ———— #595：结算表头的收尾空行 ————

test('#595 调教结果表头与表格首行之间不夹空行（收尾输出只结束拼行）', () => {
  const fixture = create_era_fixture();
  const mod = seed_world(fixture);

  mod.juel_check_main(31, pick_first_candidate());

  const header = fixture.lines.find((l) => l.text?.startsWith('调教结果：'));
  assert.ok(header, '结算表头在场');
  const next = fixture.lines.find((l) => l.row === header.row + 1);
  assert.equal(
    next?.type,
    'divider',
    '表头之后直接是点线，不补空行（收尾输出只结束拼行链）',
  );
});
