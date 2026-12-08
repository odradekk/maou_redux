/**
 * ere/system/chara/chara-custom2.js 的行为测试（issue #392，N8 段 2）。
 *
 * 缝 = test/helpers/era-fixture.js ＋ 三个随机源形参（RAND:3 / RAND:6 / RAND:2）。
 * 随机上界单独钉：`rand(n)` 捕获实参 n（只取上界不取命中）。
 */

'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');

const { create_era_fixture } = require('./helpers/era-fixture');
const { parse_yml_ids } = require('./helpers/static-names');

function load(fixture) {
  return fixture.load_module('system/chara/chara-custom2');
}

function setup(cid = 1) {
  const fixture = create_era_fixture();
  fixture.seed_chara(cid, { id: cid, name: '测试角色', callname: '测试角色' });
  fixture.era.addCharacter(cid);
  fixture.store.set('flag:10005', cid); // era_flag.target
  return fixture;
}

/**
 * 依次吐出给定值的确定随机源（序列耗尽后回落 0，同 chara-body.test.js）。
 * @param {number[]} values
 * @returns {(n: number) => number}
 */
function seq(values) {
  const queue = [...values];
  return () => (queue.length > 0 ? queue.shift() : 0);
}

/** 全部按钮（按出现顺序） */
function buttons(fixture) {
  return fixture.lines
    .filter((line) => line.type === 'button')
    .map((line) => ({ acc: line.accelerator, text: line.text }));
}

function texts(fixture) {
  return fixture.lines
    .filter((line) => line.type === 'text')
    .map((line) => line.text);
}

/** 文本行（含已被 clear 掉的历史——跨重绘的断言看它） */
function texts_history(fixture) {
  return fixture.lines_history
    .filter((line) => line.type === 'text')
    .map((line) => line.text);
}

/** 按 Row 分组的按钮快捷键 */
function button_rows(fixture) {
  const grouped = new Map();
  for (const line of fixture.lines) {
    if (line.type !== 'button') continue;
    if (!grouped.has(line.row)) grouped.set(line.row, []);
    grouped.get(line.row).push(line.accelerator);
  }
  return [...grouped.values()];
}

/**
 * 按 Row 分组的 [格数, 每格宽度]。`grid_width` 由夹具记录（与引擎
 * `getButtonObject` 的 `width: getValidWidth(data.config.width)` 同源）。
 */
function width_rows(fixture) {
  const grouped = new Map();
  for (const line of fixture.lines) {
    if (line.type !== 'button') continue;
    if (!grouped.has(line.row)) grouped.set(line.row, []);
    grouped.get(line.row).push(line);
  }
  return [...grouped.values()].map((cells) => [
    cells.length,
    cells[0].grid_width,
  ]);
}

const range = (start, end) =>
  Array.from({ length: end - start + 1 }, (_, i) => start + i);

// —— chara_cost ——

test('chara_cost：无素质时是基础价 500000', () => {
  const fixture = setup();
  const { chara_cost } = load(fixture);
  assert.equal(chara_cost(1), 500000);
});

test('chara_cost：十三档单价逐档核对（表驱动）', () => {
  const fixture = setup();
  const { chara_cost } = load(fixture);
  // 单价可以单独为负，但结果会被钳到 0，所以每轮都配一个
  // +15 万的基准素质（10 或 31，两者不同档）：基准素质 + 目标档位的净效果。
  // [基准素质, 目标档位, 期望价格]
  const table = [
    [31, 10, 800000], // +150000
    [31, 37, 800000],
    [31, 143, 800000],
    [10, 11, 600000], // -50000
    [10, 16, 600000],
    [10, 133, 600000],
    [10, 20, 550000], // -100000
    [10, 82, 550000],
    [10, 23, 800000], // +150000
    [10, 57, 800000],
    [10, 30, 550000], // -100000
    [10, 256, 550000],
    [10, 31, 800000], // +150000
    [10, 187, 800000],
    [10, 275, 800000], // 区间 275-279
    [10, 279, 800000],
    [10, 471, 800000], // 区间 471-485
    [10, 485, 800000],
    [10, 0, 800000], // +150000
    [10, 271, 800000],
    [10, 200, 660000], // +10000（区间 200-220）
    [10, 220, 660000],
    [10, 221, 660000], // +10000（单列）
    [10, 69, 550000], // -100000
    [10, 280, 550000],
    [10, 9, 550000], // -100000
    [10, 152, 550000],
    [10, 73, 800000], // +150000
    [10, 272, 800000],
    [10, 119, 850000], // +200000
    [10, 240, 850000], // 区间 240-252
    [10, 252, 850000],
    [10, 257, 850000], // 区间 257-263
    [10, 263, 850000],
    [10, 85, 1250000], // +600000
    [10, 86, 1250000],
  ];
  for (const [anchor, index, expected] of table) {
    for (const key of [...fixture.store.keys()]) {
      if (key.startsWith('talent:1:')) fixture.store.delete(key);
    }
    fixture.store.set(`talent:1:${anchor}`, 1);
    fixture.store.set(`talent:1:${index}`, 1);
    assert.equal(chara_cost(1), expected, `档位 ${index}`);
  }
});

test('chara_cost：只认「恰好等于 1」的素质（值为 2 不计价）', () => {
  const fixture = setup();
  fixture.store.set('talent:1:10', 2);
  const { chara_cost } = load(fixture);
  assert.equal(chara_cost(1), 500000);
});

test('chara_cost：扫描区间是 0-499（500 号不计价）', () => {
  const fixture = setup();
  fixture.store.set('talent:1:499', 1); // 表外档位，不计价
  fixture.store.set('talent:1:500', 1);
  const { chara_cost } = load(fixture);
  assert.equal(chara_cost(1), 500000);
});

test('chara_cost：粉毛（发色 11）额外加十万', () => {
  const fixture = setup();
  fixture.store.set('talent:1:300', 11);
  const { chara_cost } = load(fixture);
  assert.equal(chara_cost(1), 600000);
});

test('chara_cost：负价钳到 0（基础价仍是 500000）', () => {
  const fixture = setup();
  // 11(-5万) 20(-10万) 30(-10万) 69(-10万) 9(-10万) = -45 万
  for (const index of [11, 20, 30, 69, 9]) {
    fixture.store.set(`talent:1:${index}`, 1);
  }
  const { chara_cost } = load(fixture);
  assert.equal(chara_cost(1), 500000);
});

// —— custom_conflict_check ——

test('custom_conflict_check：84 对互斥素质逐对核对（表驱动）', () => {
  const fixture = setup();
  const { CONFLICT_PAIRS, custom_conflict_check } = load(fixture);
  // 表本体另抄一份：实现在表里改一个数、这里就对不上
  const SOURCE_PAIRS = [
    [0, 75],
    [30, 75],
    [10, 12],
    [11, 13],
    [13, 18],
    [14, 16],
    [15, 17],
    [17, 18],
    [20, 23],
    [21, 23],
    [22, 23],
    [20, 63],
    [21, 63],
    [22, 63],
    [23, 24],
    [25, 26],
    [27, 28],
    [30, 31],
    [32, 33],
    [35, 36],
    [40, 41],
    [42, 43],
    [44, 45],
    [50, 51],
    [61, 62],
    [62, 64],
    [70, 71],
    [74, 150],
    [76, 85],
    [74, 75],
    [74, 77],
    [74, 78],
    [75, 77],
    [75, 78],
    [77, 78],
    [122, 78],
    [79, 80],
    [79, 81],
    [79, 82],
    [79, 122],
    [80, 81],
    [80, 82],
    [81, 82],
    [99, 100],
    [101, 102],
    [103, 104],
    [105, 106],
    [103, 122],
    [104, 122],
    [107, 108],
    [111, 112],
    [109, 110],
    [109, 114],
    [109, 116],
    [119, 109],
    [119, 116],
    [119, 114],
    [119, 110],
    [122, 109],
    [122, 110],
    [122, 114],
    [122, 116],
    [122, 119],
    [110, 114],
    [110, 116],
    [114, 116],
    [121, 122],
    [153, 154],
    [99, 263],
    [153, 122],
    [154, 122],
    [130, 122],
    [155, 122],
    [157, 122],
    [155, 156],
    [10, 161],
    [26, 161],
    [60, 150],
    [0, 122],
    [248, 256],
    [244, 253],
    [244, 255],
    [253, 255],
    [259, 260],
  ];
  assert.deepEqual(CONFLICT_PAIRS, SOURCE_PAIRS, '表本体逐对一致');
  assert.equal(CONFLICT_PAIRS.length, 84);

  for (const [left, right] of SOURCE_PAIRS) {
    for (const key of fixture.store.keys()) {
      if (key.startsWith('talent:1:')) fixture.store.delete(key);
    }
    fixture.store.set(`talent:1:${left}`, 1);
    fixture.store.set(`talent:1:${right}`, 1);
    custom_conflict_check(left, 1);
    assert.equal(
      fixture.store.get(`talent:1:${left}`),
      1,
      `对 ${left}/${right}`,
    );
    assert.equal(
      fixture.store.get(`talent:1:${right}`),
      0,
      `对 ${left}/${right} 的右侧被清`,
    );
  }
});

test('custom_conflict_check：只有一侧为真时不动', () => {
  const fixture = setup();
  fixture.store.set('talent:1:10', 1);
  const { custom_conflict_check } = load(fixture);
  custom_conflict_check(10, 1);
  assert.equal(fixture.store.get('talent:1:10'), 1);
  assert.equal(fixture.store.get('talent:1:12') || 0, 0);
});

test('custom_conflict_check：实参不在任何一对里时什么也不发生', () => {
  const fixture = setup();
  fixture.store.set('talent:1:10', 1);
  fixture.store.set('talent:1:12', 1);
  const { custom_conflict_check } = load(fixture);
  custom_conflict_check(999, 1);
  assert.equal(fixture.store.get('talent:1:10'), 1);
  assert.equal(fixture.store.get('talent:1:12'), 1);
});

// —— char_custom_talent_deal ——

test('char_custom_talent_deal：越界返回 -1 且不动任何素质', () => {
  const fixture = setup();
  const { char_custom_talent_deal } = load(fixture);
  for (const index of [-1, 501]) {
    assert.equal(char_custom_talent_deal(index, 1), -1, `下标 ${index}`);
  }
  assert.deepEqual(
    fixture.var_writes.filter((w) => w.name.startsWith('talent:')),
    [],
  );
});

test('char_custom_talent_deal：区间两端（0 与 500）都放行', () => {
  const fixture = setup();
  const { char_custom_talent_deal } = load(fixture);
  // 判断条件是 `l_tal >= 0 && l_tal <= 500`：两端各取一次，
  // 改动任一端（<= 499 / >= 1）本用例即红
  assert.equal(char_custom_talent_deal(0, 1), 0, '下界 0 放行');
  assert.equal(char_custom_talent_deal(500, 1), 0, '上界 500 放行');
  assert.deepEqual(
    [fixture.store.get('talent:1:0'), fixture.store.get('talent:1:500')],
    [1, 1],
    '两端都被取反设上',
  );
});

test('char_custom_talent_deal：取反——已设的取消、未设的设上', () => {
  const fixture = setup();
  fixture.store.set('talent:1:10', 1);
  const { char_custom_talent_deal } = load(fixture);
  assert.equal(char_custom_talent_deal(10, 1), 0);
  assert.equal(fixture.store.get('talent:1:10'), 0);
  assert.equal(char_custom_talent_deal(10, 1), 0);
  assert.equal(fixture.store.get('talent:1:10'), 1);
});

test('char_custom_talent_deal：胸围五档互斥，选中项保留原值（1），并重掷三围（#406）', () => {
  const fixture = setup();
  fixture.store.set('flag:5', 1 << 15); // 显示三围开关，重掷才会真的落盘
  fixture.store.set('cflag:1:451', 22); // 年龄
  fixture.store.set('cflag:1:453', 160); // 身高
  // 四档非选中项都先设上：只把选中项设为 1 的话，「漏清某一档」的改动看不见
  // ——没设过的档本来就是 0，断言恒真
  // （注：五档在 CONFLICT_PAIRS 里两两互斥，组内清空与互斥检查重叠，
  //  119 这一档由互斥对 [119,114] 兜住；组内清空循环由本用例钉住）
  for (const index of [109, 110, 116, 119]) {
    fixture.store.set(`talent:1:${index}`, 1);
  }
  fixture.store.set('talent:1:117', 1); // 组外哨兵（治愈），不该被动
  const { char_custom_talent_deal } = load(fixture);
  char_custom_talent_deal(114, 1, seq([7]));

  assert.equal(fixture.store.get('talent:1:114'), 1);
  for (const index of [109, 110, 116, 119]) {
    assert.equal(
      fixture.store.get(`talent:1:${index}`) || 0,
      0,
      `第 ${index} 档被清`,
    );
  }
  assert.equal(fixture.store.get('talent:1:117'), 1, '胸围组外的 117 不动');

  // 对照组：同一种子、同一 talent 状态（重掷发生在互斥赋值之后，此时
  // talent:1:114 已经是 1）下直接调 char_bust_generate 核对接入（#406）
  const control = create_era_fixture();
  control.store.set('talent:1:114', 1);
  const [expected_bust] = control
    .load_module('system/chara/chara-body')
    .char_bust_generate(1, 22, 16000, seq([7]));
  assert.equal(
    fixture.store.get('cflag:1:455'),
    Math.trunc(expected_bust / 100),
    '胸围重掷写 CFLAG:455（#406 接真身，取代旧的占位断言）',
  );
});

test('char_custom_talent_deal：胸围组外的素质不触发重掷', () => {
  const fixture = setup();
  fixture.store.set('flag:5', 1 << 15);
  fixture.store.set('cflag:1:451', 22);
  fixture.store.set('cflag:1:453', 160);
  const { char_custom_talent_deal } = load(fixture);
  char_custom_talent_deal(50, 1);
  assert.equal(
    fixture.store.get('cflag:1:455'),
    undefined,
    '非胸围组不触发重掷，CFLAG:455 不写',
  );
});

test('char_custom_talent_deal：口上组唯一，且 174（贵公子）置男人、166 清男人', () => {
  const fixture = setup();
  fixture.store.set('talent:1:160', 1);
  const { char_custom_talent_deal } = load(fixture);

  char_custom_talent_deal(174, 1);
  assert.equal(fixture.store.get('talent:1:174'), 1);
  assert.equal(fixture.store.get('talent:1:160') || 0, 0, '同组被清');
  for (const index of [161, 162, 163, 164, 166, 172, 173, 175]) {
    assert.equal(
      fixture.store.get(`talent:1:${index}`) || 0,
      0,
      `第 ${index} 位被清`,
    );
  }
  assert.equal(fixture.store.get('talent:1:122'), 1, '贵公子是男人');

  char_custom_talent_deal(166, 1);
  assert.equal(fixture.store.get('talent:1:122') || 0, 0, '166 清掉男人位');
  assert.equal(fixture.store.get('talent:1:174') || 0, 0, '同组被清');
});

test('char_custom_talent_deal：职业唯一（200-220 只留一个）', () => {
  const fixture = setup();
  // 整段 200-220 都先设上：区间的两端（200 与 220）只有「本来设过」才验得出
  // ——只设 205 的话，收窄到 201-220 或 200-219 都看不出来
  for (let index = 200; index <= 220; index += 1) {
    fixture.store.set(`talent:1:${index}`, 1);
  }
  fixture.store.set('talent:1:199', 1); // 区间外的邻值（其下）
  fixture.store.set('talent:1:221', 1); // 区间外的邻值（其上）
  const { char_custom_talent_deal } = load(fixture);
  char_custom_talent_deal(210, 1);

  assert.equal(fixture.store.get('talent:1:210'), 1);
  for (let index = 200; index <= 220; index += 1) {
    if (index === 210) continue;
    assert.equal(
      fixture.store.get(`talent:1:${index}`) || 0,
      0,
      `第 ${index} 位被清`,
    );
  }
  assert.equal(fixture.store.get('talent:1:199'), 1, '199 不在职业唯一区间内');
  assert.equal(fixture.store.get('talent:1:221'), 1, '221 不在职业唯一区间内');
});

test('char_custom_talent_deal：职业组外的素质不动职业位', () => {
  const fixture = setup();
  fixture.store.set('talent:1:205', 1);
  const { char_custom_talent_deal } = load(fixture);
  char_custom_talent_deal(50, 1);
  assert.equal(fixture.store.get('talent:1:205'), 1);
});

test('char_custom_talent_deal：精英（220）固定魔族；非魔族时清掉精英位', () => {
  const fixture = setup();
  const { char_custom_talent_deal } = load(fixture);

  char_custom_talent_deal(220, 1);
  assert.equal(fixture.store.get('talent:1:220'), 1);
  assert.equal(fixture.store.get('talent:1:314'), 9, '精英固定魔族：种族码 9');

  // 换一个非精英的职业 → 精英位被清（但点选的是职业，故 220 归 0）
  fixture.store.set('talent:1:220', 1);
  fixture.store.set('talent:1:314', 3);
  char_custom_talent_deal(50, 1);
  assert.equal(fixture.store.get('talent:1:220'), 0);
});

test('char_custom_talent_deal：龍族（种族 5）补鬼角', () => {
  const fixture = setup();
  const { char_custom_talent_deal } = load(fixture);
  fixture.store.set('talent:1:314', 5);
  char_custom_talent_deal(50, 1);
  assert.equal(fixture.store.get('talent:1:264'), 1);

  fixture.store.set('talent:1:264', 0);
  fixture.store.set('talent:1:314', 3);
  char_custom_talent_deal(51, 1);
  assert.equal(fixture.store.get('talent:1:264') || 0, 0, '非龍族不补');
});

test('char_custom_talent_deal：非扶她也非男人时清童贞（train 域门面）', () => {
  const fixture = setup();
  fixture.store.set('talent:1:1', 1);
  const { char_custom_talent_deal } = load(fixture);
  char_custom_talent_deal(50, 1);
  assert.equal(fixture.store.get('talent:1:1'), 0);

  fixture.store.set('talent:1:1', 1);
  fixture.store.set('talent:1:122', 1); // 男人
  char_custom_talent_deal(51, 1);
  assert.equal(fixture.store.get('talent:1:1'), 1, '男人保留童贞位');

  fixture.store.set('talent:1:122', 0);
  fixture.store.set('talent:1:121', 1); // 扶她
  char_custom_talent_deal(52, 1);
  assert.equal(fixture.store.get('talent:1:1'), 1, '扶她保留童贞位');
});

test('char_custom_talent_deal：纤细体型（308 <= 100）清肥胖位', () => {
  const fixture = setup();
  fixture.store.set('talent:1:115', 1);
  const { char_custom_talent_deal } = load(fixture);

  fixture.store.set('talent:1:308', 100);
  char_custom_talent_deal(50, 1);
  assert.equal(fixture.store.get('talent:1:115') || 0, 0);

  fixture.store.set('talent:1:115', 1);
  fixture.store.set('talent:1:308', 101);
  char_custom_talent_deal(51, 1);
  assert.equal(fixture.store.get('talent:1:115'), 1, '标准体型不清');
});

// —— print_single_talent 与 char_custom_talent_page ——

test('char_custom_talent_page：三页只显示已声明素质，跳过的编号不占格', () => {
  // 名字由夹具按 yml 现算；断言期望值这边也过一遍 toLowerCase——引擎装载
  // 静态数据时把名称列转小写（eraStart 的 `o.map((e) => (e[1] =
  // toLowerCase(e[1]), e))`），玩家看到的是小写那份
  const names = new Map(
    [...parse_yml_ids('Talent.yml')].map(([id, name]) => [
      id,
      name.toLowerCase(),
    ]),
  );
  for (const page of [0, 1, 2]) {
    const fixture = setup();
    const { char_custom_talent_page } = load(fixture);
    char_custom_talent_page(page, 0, 1);
    const displayed = buttons(fixture);
    assert.ok(displayed.length > 0);
    assert.ok(displayed.every(({ acc, text }) => names.get(acc) === text));
    if (page === 0) {
      // 0/1/2/9：2 号「狂王替身」自 #814 起登记进 yml/Talent.yml
      assert.deepEqual(button_rows(fixture)[0], [0, 1, 2, 9]);
    }
  }
});

test('char_custom_talent_page 0：九组的分组边界与每行 6 格', () => {
  const fixture = setup();
  const { char_custom_talent_page } = load(fixture);
  for (let index = 0; index < 500; index += 1) {
    fixture.store.set(`talentname:${index}`, `T${index}`);
  }
  char_custom_talent_page(0, 0, 1);

  const rows = button_rows(fixture);
  assert.deepEqual(
    rows.map((row) => row.length),
    [6, 4, 6, 4, 6, 4, 6, 4, 6, 4, 6, 4, 5, 5, 5],
    '每组末尾冲行（残行不满 6）',
  );
  // 每格宽度 = floor(24 / 行内格数)：6 格 → 4、4 格 → 6、5 格 → 4。
  // 栅格常量两个方向都钉住：24 → 23 时 6 格变 3，24 → 25 时 5 格变 5
  assert.deepEqual(
    width_rows(fixture),
    [
      [6, 4],
      [4, 6],
      [6, 4],
      [4, 6],
      [6, 4],
      [4, 6],
      [6, 4],
      [4, 6],
      [6, 4],
      [4, 6],
      [6, 4],
      [4, 6],
      [5, 4],
      [5, 4],
      [5, 4],
    ],
    '每行格数与每格宽度（栅格 24 列均分）',
  );
  assert.deepEqual(rows.flat(), [
    ...range(0, 9),
    ...range(10, 19),
    ...range(20, 29),
    ...range(30, 39),
    ...range(40, 49),
    ...range(50, 59),
    ...range(60, 64),
    ...range(69, 73),
    ...range(74, 78),
  ]);
  assert.deepEqual(texts(fixture), [
    '■=== 基本素质 ===■',
    '■=== 性格 ===■',
    '■=== 性态度 ===■',
    '■=== 性表现 ===■',
    '■=== 体质 ===■',
    '■=== 技术 ===■',
    '■=== 洁癖度 ===■',
    '■=== 正直度 ===■',
    '■=== 特殊性癖 ===■',
  ]);
});

test('char_custom_talent_page 1：口上组在模式 1 多出 165-179（剔除 166/172/173/174/175）', () => {
  const fixture = setup();
  const { char_custom_talent_page } = load(fixture);
  for (let index = 0; index < 500; index += 1) {
    fixture.store.set(`talentname:${index}`, `T${index}`);
  }
  char_custom_talent_page(1, 0, 1);
  const mode0 = button_rows(fixture).flat();

  fixture.lines.length = 0;
  char_custom_talent_page(1, 1, 1);
  const mode1 = button_rows(fixture).flat();

  const group = (list, from, to) => list.filter((n) => n >= from && n <= to);
  assert.deepEqual(
    group(mode0, 160, 179),
    [160, 161, 162, 163, 164, 166, 172, 173, 174, 175],
  );
  assert.deepEqual(
    group(mode1, 160, 179),
    [
      160, 161, 162, 163, 164, 166, 172, 173, 174, 175, 165, 167, 168, 169, 170,
      171, 176, 177, 178, 179,
    ],
  );
});

test('char_custom_talent_page 1：各组编码逐组核对（含身体特征尾项 119 与混杂的首三项）', () => {
  const fixture = setup();
  const { char_custom_talent_page } = load(fixture);
  for (let index = 0; index < 500; index += 1) {
    fixture.store.set(`talentname:${index}`, `T${index}`);
  }
  char_custom_talent_page(1, 0, 1);
  const flat = button_rows(fixture).flat();

  assert.deepEqual(flat, [
    ...range(79, 89), // 性癖
    ...range(91, 98), // 魅力
    ...range(99, 116), // 身体特征
    119, // 身体特征的尾项（单独列出的一点）
    ...[117, 118, 121], // 混杂的前三项
    ...range(122, 159), // 混杂的主体
    ...[160, 161, 162, 163, 164, 166, 172, 173, 174, 175], // 性格（口上）
    ...range(180, 189), // 卖春相关
  ]);
});

test('char_custom_talent_page 2：特殊素质/境遇的跳过项与精英组 471-489', () => {
  const fixture = setup();
  const { char_custom_talent_page } = load(fixture);
  for (let index = 0; index < 500; index += 1) {
    fixture.store.set(`talentname:${index}`, `T${index}`);
  }
  char_custom_talent_page(2, 0, 1);
  const flat = button_rows(fixture).flat();

  assert.deepEqual(flat.slice(-19), range(471, 489));
  const special = flat.filter((n) => n >= 270 && n <= 289);
  assert.deepEqual(special, [...range(270, 279), 282, 284, ...range(285, 288)]);
  const circumstance = flat.filter((n) => n >= 290 && n <= 299);
  assert.deepEqual(circumstance, [...range(290, 291), ...range(293, 299)]);
});

test('print_single_talent：无名素质不占格（空名早退）', () => {
  const fixture = setup();
  fixture.store.set('talentname:0', '有名字');
  fixture.store.set('talentname:1', ''); // 无名（早退）
  fixture.store.set('talentname:2', '也有名字');
  const { print_single_talent, new_talent_row } = load(fixture);
  const row = new_talent_row();

  print_single_talent(row, 0, 1);
  print_single_talent(row, 1, 1);
  print_single_talent(row, 2, 1);
  print_single_talent(row, -1, 1);
  assert.deepEqual(
    button_rows(fixture).flat(),
    [0, 2],
    '无名的 1 号被跳过，0 与 2 在同一行',
  );
  assert.deepEqual(
    width_rows(fixture),
    [[2, 12]],
    '整数行的宽度也是 floor(24 / 本行格数)',
  );
});

test('print_single_talent：返回累计格数，哨兵分支归零', () => {
  const fixture = setup();
  for (let index = 0; index < 10; index += 1) {
    fixture.store.set(`talentname:${index}`, `T${index}`);
  }
  const { print_single_talent, new_talent_row } = load(fixture);
  const row = new_talent_row();
  assert.equal(print_single_talent(row, 0, 1), 1);
  assert.equal(print_single_talent(row, 1, 1), 2);
  assert.equal(print_single_talent(row, -1, 1), 0);
  assert.equal(print_single_talent(row, 2, 1), 1, '归零后从 1 重新数');
  print_single_talent(row, -1, 1);
  assert.deepEqual(
    width_rows(fixture),
    [
      [2, 12],
      [1, 24], // 一格独占整行（宽度下限 Math.max(3, …) 在此不生效）
    ],
    '每格宽度 = floor(24 / 行内格数)',
  );
});

test('print_single_talent：空缓冲的冲行不产出 Row（flush 的 length 检查）', () => {
  const fixture = setup();
  const { print_single_talent, new_talent_row } = load(fixture);
  const row = new_talent_row();
  const before = fixture.era.getLineCount();

  assert.equal(print_single_talent(row, -1, 1), 0);
  assert.equal(
    fixture.era.getLineCount(),
    before,
    '缓冲为空时 flush 直接返回，不调 printMultiColumns',
  );
});

test('print_single_talent：已设素质不灰、未设为灰', () => {
  const fixture = setup();
  fixture.store.set('talentname:0', '甲');
  fixture.store.set('talentname:1', '乙');
  fixture.store.set('talent:1:1', 1);
  const { print_single_talent, new_talent_row } = load(fixture);
  const row = new_talent_row();
  print_single_talent(row, 0, 1);
  print_single_talent(row, 1, 1);
  print_single_talent(row, -1, 1);

  const colors = fixture.lines
    .filter((line) => line.type === 'button')
    .map((line) => line.color);
  assert.deepEqual(colors, ['#808080', undefined]);
});

// —— talent_empty_check ——

/** 造一个「设定完备」的角色 */
function complete_chara(fixture, cid = 1) {
  fixture.store.set(`talent:${cid}:160`, 1); // 性格
  fixture.store.set(`talent:${cid}:205`, 1); // 职业
  for (const index of [
    300, 301, 303, 304, 305, 306, 307, 309, 310, 312, 313, 317,
  ]) {
    fixture.store.set(`talent:${cid}:${index}`, 1);
  }
}

test('talent_empty_check：完备时返回 0，给出「人物设定完成」并进入初体验问卷', async () => {
  const fixture = setup();
  complete_chara(fixture);
  fixture.set_inputs(998, 998, 0); // 初吻=无、初体验=无、确认
  const { talent_empty_check } = load(fixture);

  assert.equal(await talent_empty_check(1), 0);
  assert.ok(texts(fixture).includes('人物设定完成'));
  assert.ok(texts(fixture).includes('设定初体验'), 'chara_first_xp 真的跑了');
  assert.deepEqual(
    fixture.inputs_consumed
      .filter((i) => i.api === 'input')
      .map((i) => i.value),
    [998, 998, 0],
    '问卷的三次输入被消费',
  );
  assert.ok(fixture.waits.length > 0, 'PRINTW 的等键');
});

test('talent_empty_check：缺项逐条提示（表驱动），返回 1', async () => {
  // [缺什么, 期望提示]
  const table = [
    ['性格', '需要设定性格（口上）'],
    ['职业', '需要有【近卫】及【后代】之外的职业设定'],
    [300, '需要设定发色'],
    [301, '需要设定头发状态'],
    [303, '需要设定头发修剪方式'],
    [304, '需要设定发型'],
    [305, '需要设定眼型'],
    [306, '需要设定瞳色'],
    [307, '需要设定唇型'],
    [309, '需要设定乳头'],
    [310, '需要设定阴毛状态'],
    [312, '需要设定魅力点'],
    [313, '需要设定癖好'],
    [317, '需要设定喜欢的东西'],
  ];
  for (const [missing, message] of table) {
    const fixture2 = setup();
    const api = load(fixture2);
    complete_chara(fixture2);
    if (missing === '性格') {
      fixture2.store.delete('talent:1:160');
    } else if (missing === '职业') {
      fixture2.store.delete('talent:1:205');
    } else {
      fixture2.store.delete(`talent:1:${missing}`);
    }
    assert.equal(await api.talent_empty_check(1), 1, `${missing}`);
    assert.ok(
      texts(fixture2).includes(message),
      `${missing} 的提示：${texts(fixture2).join(' / ')}`,
    );
  }
});

test('talent_empty_check：精英另需精英种族 319', async () => {
  const fixture = setup();
  complete_chara(fixture);
  fixture.store.set('talent:1:220', 1);
  const { talent_empty_check } = load(fixture);

  assert.equal(await talent_empty_check(1), 1);
  assert.ok(texts(fixture).includes('精英需要设定精英种族'));

  fixture.lines.length = 0;
  fixture.store.set('talent:1:319', 1);
  fixture.set_inputs(998, 998, 0);
  assert.equal(await talent_empty_check(1), 0);
  assert.deepEqual(
    texts(fixture).filter((t) => t === '精英需要设定精英种族'),
    [],
  );
});

test('talent_empty_check：性格只设 175（区间上界）也算有性格', async () => {
  const fixture = setup();
  complete_chara(fixture);
  fixture.store.delete('talent:1:160');
  fixture.store.set('talent:1:175', 1); // 表内最后一项
  fixture.set_inputs(998, 998, 0);
  const { talent_empty_check } = load(fixture);

  assert.equal(await talent_empty_check(1), 0);
  assert.deepEqual(
    texts(fixture).filter((t) => t === '需要设定性格（口上）'),
    [],
  );
});

test('talent_empty_check：非精英不看 319', async () => {
  const fixture = setup();
  complete_chara(fixture);
  fixture.set_inputs(998, 998, 0);
  const { talent_empty_check } = load(fixture);
  assert.equal(await talent_empty_check(1), 0);
});

test('talent_empty_check：性格与职业区间的四端（含区间外的邻值）', async () => {
  // [动哪一组, 设上的素质, 期望返回值]——两组各钉住区间的两端与两端外的邻值
  // （性格段 160-175 与职业段 200-220 的端点判断）
  const table = [
    ['性格', 160, 0], // 下界：算性格
    ['性格', 175, 0], // 上界：算性格
    ['性格', 159, 1], // 区间外（其下）
    ['性格', 176, 1], // 区间外（其上）
    ['职业', 200, 0], // 下界
    ['职业', 220, 0], // 上界
    ['职业', 199, 1], // 区间外（其下）
    ['职业', 221, 1], // 区间外（其上）
  ];
  for (const [kind, index, expected] of table) {
    const fixture = setup();
    complete_chara(fixture);
    if (kind === '性格') {
      fixture.store.delete('talent:1:160');
    } else {
      fixture.store.delete('talent:1:205');
    }
    fixture.store.set(`talent:1:${index}`, 1);
    if (index === 220) {
      fixture.store.set('talent:1:319', 1); // 精英另需精英种族
    }
    fixture.set_inputs(998, 998, 0);
    const { talent_empty_check } = load(fixture);
    assert.equal(await talent_empty_check(1), expected, `设了 ${index}`);
    if (expected === 1) {
      const message =
        kind === '性格'
          ? '需要设定性格（口上）'
          : '需要有【近卫】及【后代】之外的职业设定';
      assert.ok(texts(fixture).includes(message), `设了 ${index} 的提示`);
    }
  }
});

// —— chara_first_xp ——

test('chara_first_xp：后代（EX_TALENT:2）直接返回 0 且不问', async () => {
  const fixture = setup();
  fixture.store.set('ex_talent:1:2', 1);
  const { chara_first_xp } = load(fixture);

  assert.equal(await chara_first_xp(1), 0);
  assert.deepEqual(texts(fixture), []);
});

test('chara_first_xp：处女（TALENT:0 == 1）不问初体验', async () => {
  const fixture = setup();
  fixture.store.set('talent:1:0', 1);
  const { chara_first_xp } = load(fixture);
  fixture.set_inputs(0, 0); // 初吻=不明、确认

  await chara_first_xp(1);
  assert.equal(fixture.store.get('cflag:1:16'), 0);
  assert.equal(fixture.store.get('cflag:1:15'), 0);
  assert.deepEqual(
    texts(fixture).filter((t) => t === '初体验对象是？'),
    [],
  );
});

test('chara_first_xp：非处女会问初体验，初体验编码落 CFLAG:15', async () => {
  const fixture = setup();
  // TALENT:0 非处女（未设 = 0，即「不是処女」）
  const { chara_first_xp } = load(fixture);
  fixture.set_inputs(0, 103, 0); // 初吻=不明、初体验=野狗、确认

  await chara_first_xp(1);
  assert.equal(fixture.store.get('cflag:1:15'), 103);
  assert.ok(texts(fixture).includes('[初体验对象：野狗]'));
});

test('chara_first_xp：初吻对象各编码的回显（表驱动）', async () => {
  const fixture = setup();
  const { chara_first_xp } = load(fixture);
  // [输入, 期望回显, 期望写入的 CFLAG:16]
  const table = [
    [0, '[初吻对象：不明]', 0],
    [993, '[初吻对象：狂王]', 993],
    [994, '[初吻对象：怪物]', 994],
    [999, '[初吻对象：触手]', 999],
    [998, undefined, -2], // 无：CFLAG:16 = -2，回显分支不打印
  ];
  for (const [input, expected, written] of table) {
    fixture.reset_inputs(input, 998, 0);
    fixture.lines.length = 0;
    await chara_first_xp(1);
    assert.equal(fixture.store.get('cflag:1:16'), written, `输入 ${input}`);
    if (expected !== undefined) {
      assert.ok(texts(fixture).includes(expected), `输入 ${input} 的回显`);
    } else {
      assert.deepEqual(
        texts(fixture).filter((t) => t.startsWith('[初吻对象')),
        [],
        `输入 ${input} 不回显`,
      );
    }
  }
});

test('chara_first_xp：野狗（995）把部位码加到编码上', async () => {
  const fixture = setup();
  const { chara_first_xp } = load(fixture);
  // [部位输入, 期望编码, 期望回显]
  const table = [
    [1, 996, '[初吻对象：野狗的肛门]'],
    [2, 997, '[初吻对象：野狗的阴茎]'],
    [3, 998, '[初吻对象：野狗的嘴]'],
  ];
  for (const [position, code, expected] of table) {
    fixture.reset_inputs(995, position, 998, 0);
    fixture.lines.length = 0;
    await chara_first_xp(1);
    assert.equal(fixture.store.get('cflag:1:16'), code);
    assert.ok(texts(fixture).includes(expected), `部位 ${position}`);
    if (position === 1) {
      // #572 审查返工：按钮条目逐个钉住（正文不带 [N]，引擎按 showAcc 拼）。
      // 按正文筛出野狗那三枚（对象菜单不含这三个词）。
      assert.deepEqual(
        buttons(fixture)
          .filter((b) => ['肛门', '阴茎', '嘴'].includes(b.text))
          .map((b) => [b.acc, b.text]),
        [
          [1, '肛门'],
          [2, '阴茎'],
          [3, '嘴'],
        ],
        '野狗部位的三枚按钮',
      );
    }
  }
});

test('chara_first_xp：魔王（1）按部位编码与部位词，名字取魔王的称呼', async () => {
  const fixture = setup(1);
  fixture.seed_chara(0, { id: 0, name: '魔王', callname: '魔王' });
  fixture.era.addCharacter(0);
  // #572 审查返工：部位菜单的显示是有条件的，**受理是无条件的**
  // （消费点收 1/201/301/401 一组）——女性魔王键入 201 也被受理。
  // 所以消费点保留了 `useRule: false`，本用例就在「魔王不是扶她/
  // 男人」的世界里直接键入未显示的 201（改回默认白名单即红）。
  const { chara_first_xp } = load(fixture);
  // [部位输入, 期望编码, 期望部位词]——部位词链的四个区间字面量（<100 / <300
  // / <400 / <500）各取一端
  const table = [
    [1, 1, '魔王的唇]'],
    [201, 201, '魔王的阴茎]'], // 未显示（魔王非扶她非男人）但仍被受理
    [301, 301, '魔王的私处]'], // <400 档
    [401, 401, '魔王的肛门]'],
  ];
  for (const [position, code, tail] of table) {
    fixture.reset_inputs(1, position, 998, 0);
    fixture.lines.length = 0;
    await chara_first_xp(1, () => 0); // RAND:2 不中 → 走区间链
    assert.equal(fixture.store.get('cflag:1:16'), code, `部位 ${position}`);
    assert.equal(fixture.store.get('cstr:1:4'), '魔王');
    assert.ok(
      texts(fixture).includes(`[初吻对象：${tail}`),
      `部位 ${position} 的回显：${texts(fixture).join(' / ')}`,
    );
    // #572：四个选项都是按钮，实显文本由引擎按 showAcc 拼（正文不带 [N]）。
    // 按正文筛出这一问的三枚（对象菜单不含这三个词）。
    if (position === 1) {
      // 初吻对象菜单的九枚也一并钉住（本轮的按钮前九枚就是它）
      assert.deepEqual(
        buttons(fixture)
          .slice(0, 9)
          .map((b) => [b.acc, b.text]),
        [
          [0, '不明'],
          [1, '魔王'],
          [993, '狂王'],
          [994, '怪物'],
          [995, '野狗'],
          [999, '触手'],
          [996, '随机'],
          [997, '自定义输入'],
          [998, '无'],
        ],
        '初吻对象菜单的九枚按钮',
      );
      assert.deepEqual(
        buttons(fixture)
          .filter((b) => ['唇', '私处', '肛门'].includes(b.text))
          .map((b) => [b.acc, b.text]),
        [
          [1, '唇'],
          [301, '私处'],
          [401, '肛门'],
        ],
        '魔王非扶她非男人 → [201] 不显示，其余三枚照常',
      );
    }
  }
});

test('chara_first_xp：RAND:2 掷中即「唇」，上界被测试固定', async () => {
  const fixture = setup(1);
  fixture.seed_chara(0, { id: 0, name: '魔王', callname: '魔王' });
  fixture.era.addCharacter(0);
  const { chara_first_xp } = load(fixture);
  const upper = [];
  const rand = (n) => {
    upper.push(n);
    return 1; // 非 0 = 真
  };
  fixture.set_inputs(1, 401, 998, 0);

  await chara_first_xp(1, rand);
  assert.ok(upper.includes(2), 'RAND:2 的上界');
  assert.ok(
    texts(fixture).includes('[初吻对象：魔王的唇]'),
    texts(fixture).join(' / '),
  );
});

test('chara_first_xp：自定义输入（997）写下名字与部位', async () => {
  const fixture = setup(1);
  fixture.seed_chara(0, { id: 0, name: '魔王', callname: '魔王' });
  fixture.era.addCharacter(0);
  const { chara_first_xp } = load(fixture);
  fixture.set_inputs(997, '青梅竹马', 301, 998, 0);

  await chara_first_xp(1);
  assert.equal(fixture.store.get('cflag:1:16'), 301);
  assert.equal(fixture.store.get('cstr:1:4'), '魔王');
  assert.ok(texts(fixture).includes('新建人物初吻对象为青梅竹马。'));
  assert.ok(
    texts(fixture).includes('（输入 0 随机生成初吻对象）'),
    'ere 侧补的输入 0 说明（#567）',
  );
  // #572 审查返工：997 支路的部位一问四枚按钮与对象菜单那支同集
  for (const [acc, text] of [
    [1, '唇'],
    [201, '阴茎'],
    [301, '私处'],
    [401, '肛门'],
  ]) {
    assert.ok(
      buttons(fixture).some((b) => b.acc === acc && b.text === text),
      `部位一问的按钮 [${acc}] ${text}`,
    );
  }
  assert.ok(
    buttons(fixture).every((b) => !b.text.startsWith('[')),
    '按钮正文不许自带 [N] 前缀（引擎会再拼一层，PR #30）',
  );
});

test('chara_first_xp：初吻自定义输入 0 走随机生成支（#567：0 视为空输入）', async () => {
  const fixture = setup(1);
  fixture.seed_chara(0, { id: 0, name: '魔王', callname: '魔王' });
  fixture.era.addCharacter(0);
  const { chara_first_xp } = load(fixture);
  // 引擎把回传值按 getNumber 归一（夹具同款）：空输入与 "0" 都是数值 0。
  // #567 的结论是 0 视为空输入：走「随机生成。」支（随机标记 = -1），
  // 部位一问随随机支一并跳过，编码不落盘。
  // 第三项 1 是接着的初体验对象一问（[1] 魔王，两侧都合法），末项 0 是
  // #572 起按钮化的最终确认（[0] 好的）。A 语义的变异（M11835）会让部位
  // 一问照问，输入序列随即错位、由引擎的按钮白名单当场拒收——变异仍被判红。
  fixture.set_inputs(997, 0, 1, 0);

  await chara_first_xp(1);
  assert.ok(texts(fixture).includes('随机生成。'), '该支的播报');
  assert.ok(
    !texts(fixture).includes('新建人物初吻对象为0。'),
    '不再把 0 当字面量名字',
  );
  assert.ok(!texts(fixture).includes('初吻位置是？'), '部位一问被跳过');
  // 随机支不落盘：写入被 `kiss !== -1` 拦下，CFLAG:16 保持
  // cm_ns_exp 写下的值（同下一条用例的既有写法）
  assert.notEqual(fixture.store.get('cflag:1:16'), -1);
});

test('chara_first_xp：名字过长（>16）重问', async () => {
  const fixture = setup(1);
  fixture.seed_chara(0, { id: 0, name: '魔王', callname: '魔王' });
  fixture.era.addCharacter(0);
  const { chara_first_xp } = load(fixture);
  fixture.set_inputs(
    997,
    '一二三四五六七八九十一二三四五六七',
    '短名',
    401,
    998,
    0,
  );

  await chara_first_xp(1);
  assert.ok(texts(fixture).includes('太长，请使用全角八字以下。'));
  assert.equal(fixture.store.get('cflag:1:16'), 401);
});

test('chara_first_xp：非法输入由引擎拒收（#572：选项已按钮化）', async () => {
  // 旧行为是「非菜单值 → 输入错误，请重新开始」——按钮化后白名单就是本轮
  // 打印的按钮集，77 这类值在引擎那头被拒收、不回传游戏，「输入错误」支
  // 结构性不可达（行为保留，page-ability-up.js 文件头同款登记）。
  const fixture = setup();
  fixture.set_inputs(77);
  const { chara_first_xp } = load(fixture);

  await assert.rejects(
    () => chara_first_xp(1),
    /输入不合法！请输入以下值之一：0, 1, 993, 994, 995, 999, 996, 997, 998/,
  );
  assert.ok(
    !texts(fixture).includes('输入错误，请重新开始。'),
    '越界输入进不了「输入错误」支',
  );
});

test('chara_first_xp：初吻部位的四码写在 rule 里，其余编号被拦下（#872）', async () => {
  // 魔王（1）这一支的部位码显示是有条件的、受理是无条件的：按钮集写不全
  // 201/301，改用 rule 把 KISS_POSITIONS 整集写进正则。77 这类值在引擎
  // 那头被拒收、不回传游戏，「输入错误，请重新开始」支随之删除。
  for (const typed of [77, 2]) {
    const fixture = setup(1);
    fixture.seed_chara(0, { id: 0, name: '魔王', callname: '魔王' });
    fixture.era.addCharacter(0);
    fixture.set_inputs(1, typed, 998, 0);
    const { chara_first_xp } = load(fixture);
    await assert.rejects(
      () => chara_first_xp(1, () => 0),
      /输入不合法！输入规范：\(\?:1\|201\|301\|401\)/,
      `${typed} 不在部位码受理集`,
    );
    assert.ok(
      !texts(fixture).includes('输入错误，请重新开始。'),
      '越界输入进不了「输入错误」支',
    );
  }
});

test('chara_first_xp：确认时输入 1 → 重来问卷', async () => {
  const fixture = setup();
  fixture.set_inputs(993, 998, 1, 993, 998, 0);
  const { chara_first_xp } = load(fixture);

  await chara_first_xp(1);
  assert.equal(
    texts(fixture).filter((t) => t === '初吻对象是？').length,
    2,
    '问卷跑了两轮',
  );
  // #572 审查返工：确认一问的两枚按钮逐个钉住
  assert.deepEqual(
    buttons(fixture)
      .slice(-2)
      .map((b) => [b.acc, b.text]),
    [
      [0, '好的'],
      [1, '还是改一下吧'],
    ],
    '最终确认的 [0]/[1] 按钮（正文不带 [N]）',
  );
});

test('chara_first_xp：初体验自定义输入（997）写下名字', async () => {
  const fixture = setup();
  const { chara_first_xp } = load(fixture);
  fixture.set_inputs(0, 997, '初恋', 0);

  await chara_first_xp(1);
  // 997 支只写名字、**不改编码变量**，故编码留在 997
  assert.equal(fixture.store.get('cflag:1:15'), 997);
  assert.equal(fixture.store.get('cstr:1:3'), '初恋');
  assert.ok(texts(fixture).includes('新建人物初体验对象为初恋。'));
  assert.ok(texts(fixture).includes('[初体验对象：初恋]'));
  // #572 审查返工：初体验对象一问的九枚按钮
  for (const [acc, text] of [
    [1, '魔王'],
    [101, '蠕虫'],
    [102, '触手生物'],
    [103, '野狗'],
    [104, '怪物'],
    [105, '狂王'],
    [996, '随机'],
    [997, '自定义输入'],
    [998, '无'],
  ]) {
    assert.ok(
      buttons(fixture).some((b) => b.acc === acc && b.text === text),
      `初体验对象一问的按钮 [${acc}] ${text}`,
    );
  }
  assert.ok(
    buttons(fixture).every((b) => !b.text.startsWith('[')),
    '按钮正文不许自带 [N] 前缀（引擎会再拼一层，PR #30）',
  );
});

test('chara_first_xp：初体验 996（随机）不写编码', async () => {
  const fixture = setup();
  const { chara_first_xp } = load(fixture);

  fixture.set_inputs(0, 996, 0);
  await chara_first_xp(1);
  // 源码序：cm_ns_exp（内含 #394 的 chara_first_exp）先写 CFLAG:15，
  // 问卷的随机支不覆盖它——所以这里只钉「没被写成 -1」
  assert.notEqual(fixture.store.get('cflag:1:15'), -1);
});

test('chara_first_xp：初体验自定义输入 0 走随机生成支（#567：0 视为空输入）', async () => {
  const fixture = setup();
  const { chara_first_xp } = load(fixture);
  // 引擎把回传值按 getNumber 归一（夹具同款）：空输入与 "0" 都是数值 0。
  // #567 的结论是 0 视为空输入：走「随机生成。」支（随机标记 = -1），
  // 编码不落盘（写入前的检查拦下）。
  fixture.set_inputs(0, 997, 0, 0);

  await chara_first_xp(1);
  assert.ok(texts(fixture).includes('随机生成。'), '该支的播报');
  assert.ok(
    !texts(fixture).includes('新建人物初体验对象为0。'),
    '不再把 0 当字面量名字',
  );
  assert.ok(
    texts(fixture).includes('（输入 0 随机生成初体验对象）'),
    'ere 侧补的输入 0 说明（#567）',
  );
  // 随机支不落盘：写入被 `sex !== -1` 拦下（同 996 支的既有写法）
  assert.notEqual(fixture.store.get('cflag:1:15'), -1);
});

// —— char_custom ——

test('char_custom：页眉显示设定与价格，页脚四键（模式 0 有取消）', async () => {
  const fixture = setup();
  const { char_custom } = load(fixture);
  fixture.set_inputs(996); // 取消

  await char_custom(1, 0);
  assert.ok(
    texts_history(fixture).some((t) =>
      t.startsWith('设定角色属性（测试角色）'),
    ),
    texts_history(fixture).join(' / '),
  );
  assert.ok(
    texts_history(fixture).some((t) => t.includes('角色现价值为500000')),
  );
  assert.deepEqual(
    buttons(fixture)
      .filter((b) => b.acc >= 996)
      .map((b) => [b.acc, b.text]),
    [
      [997, '前一页'],
      [999, '确定'],
      [996, '取消'],
      [998, '后一页'],
    ],
  );
  assert.deepEqual(fixture.era.getAddedCharacters(), [], '取消删掉了角色');
});

/** 最后一个按钮所在的行号（页脚空行断言的取证面：页脚是本屏最后打印的一组） */
function last_button_row(fixture) {
  const buttons = fixture.lines.filter((line) => line.type === 'button');
  return buttons[buttons.length - 1].row;
}

test('char_custom：页脚四键之后没有空行（按键不换行，收尾换行只收那一行）', async () => {
  const fixture = setup();
  const { char_custom } = load(fixture);
  fixture.set_inputs(996); // 取消：只画一屏就走

  await char_custom(1, 0);
  // 页脚是四个按钮（模式 0；模式 1 三个）：每枚按钮按固定列宽补位、
  // 打在同一行上；行末的收尾换行只结束它所在的那一行，不产生空行。
  // ere 的 printButton 自成一行，页脚之后再补一条换行就是多出来的空行。
  assert.deepEqual(
    fixture.lines.filter((line) => line.row > last_button_row(fixture)),
    [],
    '角色定制页脚按钮之后不应有空行',
  );
});

test('char_custom：模式 1 无取消键、页眉不显示价格', async () => {
  const fixture = setup();
  const { char_custom } = load(fixture);
  fixture.set_inputs(998, 998, 998, 999); // 翻到第 5 页再确定

  await char_custom(1, 1);
  assert.ok(
    texts_history(fixture).some((t) =>
      t.startsWith('修改角色属性（测试角色）'),
    ),
  );
  assert.deepEqual(
    buttons(fixture).filter((b) => b.acc === 996),
    [],
  );
  assert.ok(
    texts_history(fixture).some((t) => t.includes('现已加入啃鸡鸡豪华午餐')),
  );
});

test('char_custom：后退页在 0 页不生效', async () => {
  const fixture = setup();
  const { char_custom } = load(fixture);
  fixture.set_inputs(997, 998, 999); // 先按「前一页」（无效），再后一页，再确定

  await char_custom(1, 1);
  const headers = texts_history(fixture)
    .filter((t) => t.includes('/5>'))
    .map((t) => t.slice(t.lastIndexOf('<'))); // <N/5>
  assert.deepEqual(headers, ['<1/5>', '<1/5>', '<2/5>']);
});

test('char_custom：前进页在第 5 页封顶', async () => {
  const fixture = setup();
  const { char_custom } = load(fixture);
  fixture.set_inputs(998, 998, 998, 998, 998, 998, 999); // 六次「后一页」

  await char_custom(1, 1);
  const headers = texts_history(fixture)
    .filter((t) => t.includes('/5>'))
    .map((t) => t.slice(t.lastIndexOf('<'))); // <N/5>
  assert.deepEqual(headers, [
    '<1/5>',
    '<2/5>',
    '<3/5>',
    '<4/5>',
    '<5/5>',
    '<5/5>',
    '<5/5>',
  ]);
});

test('char_custom：素质页点选后重算价格并重绘', async () => {
  const fixture = setup();
  fixture.store.set('talentname:10', '胆怯');
  const { char_custom } = load(fixture);
  fixture.set_inputs(10, 996); // 点选素质 10（+15 万）后取消

  await char_custom(1, 0);
  const prices = texts_history(fixture)
    .filter((t) => t.includes('角色现价值为'))
    .map((t) => Number(t.replace(/^.*角色现价值为/, '').split('\t')[0]));
  assert.deepEqual(prices, [500000, 650000], '重绘时价格已重算');
});

test('char_custom：模式 0 的确定流程——检查不过则留在页内', async () => {
  const fixture = setup();
  const { char_custom } = load(fixture);
  fixture.set_inputs(999, 996); // 确定（不完备）→ 取消

  await char_custom(1, 0);
  assert.ok(texts_history(fixture).includes('请返回继续设定'));
  assert.deepEqual(fixture.era.getAddedCharacters(), [], '取消删掉了角色');
});

test('char_custom：模式 0 完备时扣款并收下（MONEY 与 EX_FLAG:4444 同步）', async () => {
  const fixture = setup();
  fixture.store.set('talent:1:160', 1);
  fixture.store.set('talent:1:205', 1);
  for (const index of [
    300, 301, 303, 304, 305, 306, 307, 309, 310, 312, 313, 317,
  ]) {
    fixture.store.set(`talent:1:${index}`, 1);
  }
  fixture.store.set('flag:10004', 10000000); // MONEY
  fixture.store.set('exflag:4444', 10000000); // EX_FLAG:4444
  const { char_custom } = load(fixture);
  // 确定 → EMPTY_CHECK 通过（问初体验：初吻=无、初体验=无、确认）→ 最终确认 [1]
  fixture.set_inputs(999, 998, 998, 0, 1);

  await char_custom(1, 0);
  const line = texts_history(fixture).find((t) => t.includes('的最终价格是'));
  assert.ok(line, texts_history(fixture).join(' / '));
  // 最终价格含身体、种族、着装三段刚设上的素质（它们在再次计价之前
  // 运行），故取屏上那个数——chara_cost 的数值本身另有专测钉住
  const price = Number(/最终价格是(\d+)点/.exec(line)[1]);
  assert.ok(price > 0);
  assert.equal(fixture.store.get('flag:10004'), 10000000 - price);
  assert.equal(fixture.store.get('exflag:4444'), 10000000 - price);
  assert.equal(fixture.store.get('cflag:1:9'), 1, '等级初始化');
});

test('char_custom：钱不够则退回重画（不扣款）', async () => {
  const fixture = setup();
  fixture.store.set('talent:1:160', 1);
  fixture.store.set('talent:1:205', 1);
  for (const index of [
    300, 301, 303, 304, 305, 306, 307, 309, 310, 312, 313, 317,
  ]) {
    fixture.store.set(`talent:1:${index}`, 1);
  }
  fixture.store.set('flag:10004', 1); // 只有 1 点钱
  const { char_custom } = load(fixture);
  fixture.set_inputs(999, 998, 998, 0, 1, 996);

  await char_custom(1, 0);
  assert.ok(texts_history(fixture).includes('钱不够，还是重新设定吧！'));
  assert.equal(fixture.store.get('flag:10004'), 1, '未扣款');
});

test('char_custom：最终确认的越界输入由引擎拒收（#572：选项已按钮化）', async () => {
  // 旧行为是「其余输入回到 $LOOP 重问」——按钮化后白名单就是 1/2，7 这类值
  // 被引擎拒收、不回传游戏，重问支结构性不可达（行为保留）。
  const fixture = setup();
  fixture.store.set('talent:1:160', 1);
  fixture.store.set('talent:1:205', 1);
  for (const index of [
    300, 301, 303, 304, 305, 306, 307, 309, 310, 312, 313, 317,
  ]) {
    fixture.store.set(`talent:1:${index}`, 1);
  }
  fixture.store.set('flag:42', 1000000);
  const { char_custom } = load(fixture);
  fixture.set_inputs(999, 998, 998, 0, 7);

  await assert.rejects(
    () => char_custom(1, 0),
    /输入不合法！请输入以下值之一：1, 2/,
  );
  assert.equal(
    texts_history(fixture).filter((t) => t.includes('的最终价格是')).length,
    1,
    '只问过一次最终价格（拒收就发生在最终确认处）',
  );
  // #572 审查返工：最终确认的两枚按钮逐个钉住
  assert.deepEqual(
    buttons(fixture)
      .slice(-2)
      .map((b) => [b.acc, b.text]),
    [
      [1, '好，就是这样了！'],
      [2, '我还想再修改一下。'],
    ],
    '最终确认的 [1]/[2] 按钮（正文不带 [N]）',
  );
});

test('char_custom：种族 9（魔族）随机补现种族，RAND:3 上界被测试固定', async () => {
  const fixture = setup();
  fixture.store.set('talent:1:160', 1);
  fixture.store.set('talent:1:205', 1);
  fixture.store.set('talent:1:314', 9);
  for (const index of [
    300, 301, 303, 304, 305, 306, 307, 309, 310, 312, 313, 317,
  ]) {
    fixture.store.set(`talent:1:${index}`, 1);
  }
  const { char_custom } = load(fixture);
  // 随机源把实参当返回值：现种族的 `RAND:3 + 191` 因此得 3 + 191 = 194。
  // 上界被改小（rand(2)）时这条算式给出 1 + 191 = 192，用例即红——上界与
  // 基数一次钉住（其余掷骰一律回 1，避免误命中）
  const rand = (n) => (n === 3 ? 3 : 1);
  fixture.store.set('flag:10004', 10000000); // MONEY
  fixture.reset_inputs(999, 998, 998, 0, 1);

  await char_custom(1, 0, rand);
  assert.equal(fixture.store.get('talent:1:322'), 194, '191 + RAND:3');
});

test('char_custom：五种妊娠素质各自触发预产日（DAY + 10 + RAND:6）', async () => {
  // 判断条件是五个素质的析取（153/341/342/343/344）：逐个单设，
  // 漏掉任何一项本用例即红
  for (const talent_index of [153, 341, 342, 343, 344]) {
    const fixture = setup();
    fixture.store.set('talent:1:160', 1);
    fixture.store.set('talent:1:205', 1);
    fixture.store.set(`talent:1:${talent_index}`, 1);
    for (const index of [
      300, 301, 303, 304, 305, 306, 307, 309, 310, 312, 313, 317,
    ]) {
      fixture.store.set(`talent:1:${index}`, 1);
    }
    fixture.store.set('flag:10004', 10000000); // MONEY
    fixture.store.set('flag:10000', 30); // DAY
    const { char_custom } = load(fixture);
    const upper = [];
    const rand = (n) => {
      upper.push(n);
      return 5;
    };
    fixture.set_inputs(999, 998, 998, 0, 1);

    await char_custom(1, 0, rand);
    assert.equal(
      fixture.store.get('cflag:1:110'),
      30 + 10 + 5,
      `妊娠素质 ${talent_index} 触发预产日`,
    );
    assert.equal(fixture.store.get('cflag:1:111'), 0);
    assert.ok(upper.includes(6), 'RAND:6 的上界');
  }
});

test('char_custom：不成立妊娠素质时不写预产日', async () => {
  const fixture = setup();
  fixture.store.set('talent:1:160', 1);
  fixture.store.set('talent:1:205', 1);
  for (const index of [
    300, 301, 303, 304, 305, 306, 307, 309, 310, 312, 313, 317,
  ]) {
    fixture.store.set(`talent:1:${index}`, 1);
  }
  fixture.store.set('flag:10004', 10000000); // MONEY
  const { char_custom } = load(fixture);
  fixture.set_inputs(999, 998, 998, 0, 1);

  await char_custom(1, 0);
  assert.equal(fixture.store.get('cflag:1:110') || 0, 0);
});

test('char_custom：不再补行凑 27 行页高', async () => {
  const fixture = setup();
  const { char_custom } = load(fixture);
  fixture.set_inputs(996); // 取消

  await char_custom(1, 0);
  // 原实现按 `LINECOUNT - L_LCOUNT < 27` 补空行，把页脚钉在固定页高之后；
  // 滚动视图里那只是一串无内容的空行，现在页脚紧接页体。
  // 页体 = CUSTOMDRAWLINE + 页眉 + 页眉后的分割线 + 若干内容行，之后是页脚
  // 分割线与四枚按钮（模式 0）；整屏没有一条空行
  const blanks = fixture.lines.filter(
    (line) => line.type === 'br' || (line.type === 'text' && line.text === ''),
  );
  assert.deepEqual(
    blanks.map((line) => line.text),
    [],
    '页体之后不再补空行',
  );
  // 页脚之前的那条分割线紧邻页体末行（不隔空行；末行通常是素质按钮）
  const footer_divider = fixture.lines
    .map((line, index) => ({ line, index }))
    .filter(({ line }) => line.type === 'divider')
    .at(-1);
  assert.ok(footer_divider, '页脚分割线在');
  assert.notEqual(
    fixture.lines[footer_divider.index - 1].type,
    'br',
    '分割线之上紧邻的是页体末行（不隔空行）',
  );
});

test('char_custom：第 3 页仍是素质页（点 205 能落到职业上）', async () => {
  const fixture = setup();
  fixture.store.set('talentname:205', '骑士');
  const { char_custom } = load(fixture);
  fixture.set_inputs(998, 998, 205, 996); // 翻到第 3 页 → 点职业 → 取消

  await char_custom(1, 0);
  assert.equal(fixture.store.get('talent:1:205'), 1, '第 3 页的素质按钮可达');
});

test('char_custom：外观页点选走 char_custom_look_deal（编码回传）', async () => {
  const fixture = setup();
  const { char_custom } = load(fixture);
  // 翻到第 4 页（外观页 1），点 1101（发色「金色」），再取消
  fixture.set_inputs(998, 998, 998, 1101, 996);

  await char_custom(1, 0);
  assert.equal(fixture.store.get('talent:1:300'), 1);
});

test('char_custom：外观页点选后按体型清肥胖位（两头）', async () => {
  const fixture = setup();
  const { char_custom } = load(fixture);
  // 第 4 页（页号 3）是外观页：点 1101（发色）落到 char_custom_look_deal，随后按
  // TALENT:308 决定要不要清 115（纤细体型不肥胖）
  const look_deal_round = async (body_size) => {
    fixture.store.set('talent:1:308', body_size);
    fixture.reset_inputs(998, 998, 998, 1101, 996); // 翻到第 4 页、点 1101、取消
    await char_custom(1, 0);
  };

  fixture.store.set('talent:1:115', 1);
  await look_deal_round(100); // 纤细档的上界
  assert.equal(
    fixture.store.get('talent:1:115') || 0,
    0,
    '308 = 100 清掉肥胖位',
  );

  fixture.store.set('talent:1:115', 1);
  await look_deal_round(101); // 标准档
  assert.equal(fixture.store.get('talent:1:115'), 1, '308 = 101 不动肥胖位');
});

test('char_custom：FLAG:5 位 12/15 打开时才调用身体生成（分支两侧）', async () => {
  // 真身 char_body_generate_wapped 自己带同一道 FLAG:5 检查（chara-body.js），
  // 只看 CFLAG:451-457 写没写分不出「分支没进」与「进了但被真身早退」——
  // 故把模块导出换成记录桩，让分支的两侧都能断言
  // （夹具 disable_enter_enemy 的同款手法：替换模块导出、游戏代码零修改）
  for (const [flag5, expected] of [
    [0, 0], // 两位都没开：不调用
    [1 << 12, 1], // 位 12（年龄身高显示）
    [1 << 15, 1], // 位 15
  ]) {
    const fixture = setup();
    const body = require('#/system/chara/chara-body');
    const real = body.char_body_generate_wapped;
    const called = [];
    body.char_body_generate_wapped = (cid) => called.push(cid);
    try {
      complete_chara(fixture);
      fixture.store.set('talent:1:160', 1);
      fixture.store.set('talent:1:205', 1);
      fixture.store.set('flag:10004', 10000000); // MONEY
      fixture.store.set('flag:5', flag5);
      const { char_custom } = load(fixture);
      fixture.set_inputs(999, 998, 998, 0, 1);

      await char_custom(1, 0, () => 5);
      assert.equal(called.length, expected, `FLAG:5 = ${flag5}`);
    } finally {
      body.char_body_generate_wapped = real;
    }
  }
});
