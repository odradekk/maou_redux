/**
 * @file ere/system/train/action-check.js 的单元测试（#880：实行值明细的
 * 共用拼装）。
 *
 * 覆盖调用方依赖的三层契约：
 *   - 分隔规则：S 未置时首项正项不打分隔、首项负项打 " - "；S 已置后按贡献
 *     正负打 " + " / " - "；分段入数组（分隔符与正文两段）；
 *   - 类别函数：ABL/MARK/PALAM 的「名称LV等级(贡献)」、TALENT/道具/自定义的
 *     「名称(贡献)」，以及等级/素质为 0 时不产生明细；
 *   - 收尾 judge_tail 的三段比较符。
 */

const assert = require('node:assert/strict');
const { test } = require('node:test');

const { seed_train_world } = require('./helpers/train-world');

function seed_check() {
  const world = seed_train_world({
    modules: { check: 'system/train/action-check' },
  });
  return { ...world, ...world.modules.check };
}

test('add_label_check：首项正项不打分隔，首项负项打 " - "，后续按贡献正负', () => {
  const { add_label_check } = seed_check();

  const firstPositive = [];
  const state1 = { a: 0, s: 0 };
  add_label_check(firstPositive, state1, '大胆', 3);
  assert.deepEqual(firstPositive, ['大胆(3)']);
  assert.equal(state1.a, 3);
  assert.equal(state1.s, 1);

  const parts = [];
  const state = { a: 0, s: 0 };
  add_label_check(parts, state, '害羞', -1);
  add_label_check(parts, state, '不知羞耻', 2);
  add_label_check(parts, state, '否定快感', -2);
  assert.deepEqual(parts, [
    ' - ',
    '害羞(1)',
    ' + ',
    '不知羞耻(2)',
    ' - ',
    '否定快感(2)',
  ]);
  assert.equal(parts.join(''), ' - 害羞(1) + 不知羞耻(2) - 否定快感(2)');
  assert.equal(state.a, -1);
  assert.equal(state.s, 1);
});

test('add_label_check：显示值可异于计入值（历史段打印值 ≠ 实扣值）', () => {
  const { add_label_check } = seed_check();
  const parts = [];
  const state = { a: 0, s: 0 };
  add_label_check(parts, state, '野狗', -15, 10);
  assert.equal(parts.join(''), ' - 野狗(10)');
  assert.equal(state.a, -15);
});

test('add_level_label_check：LV 格式、等级 0 不出段、负倍率按扣减', () => {
  const { add_level_label_check } = seed_check();
  const parts = [];
  const state = { a: 0, s: 0 };
  add_level_label_check(parts, state, '欲望', 3, 2);
  add_level_label_check(parts, state, '露出癖', 0, 4);
  add_level_label_check(parts, state, '反抗刻印', 2, -3);
  assert.equal(
    parts.join(''),
    '欲望LV3(6) - 反抗刻印LV2(6)',
    '等级 0 不推入；负倍率打 " - " 且显示绝对贡献',
  );
  assert.equal(state.a, 0);
});

test('add_abl_check：等级取整、名称读 ablname', () => {
  const world = seed_check();
  const { fixture } = world;
  fixture.store.set('ablname:11', '欲望');
  fixture.store.set('abl:31:11', 3);
  const parts = [];
  const state = { a: 0, s: 0 };
  world.add_abl_check(parts, state, 31, 11, 3);
  assert.equal(parts.join(''), '欲望LV3(9)');
  assert.equal(state.a, 9);

  const none = [];
  const noneState = { a: 0, s: 0 };
  assert.equal(world.add_abl_check(none, noneState, 31, 12, 3), 0);
  assert.equal(none.length, 0);
});

test('add_mark_check：名称读 markname', () => {
  const world = seed_check();
  const { fixture } = world;
  fixture.store.set('markname:1', '快乐刻印');
  fixture.store.set('mark:31:1', 2);
  const parts = [];
  const state = { a: 0, s: 0 };
  world.add_mark_check(parts, state, 31, 1, 3);
  assert.equal(parts.join(''), '快乐刻印LV2(6)');
  assert.equal(state.a, 6);
});

test('add_palam_check：按 0..5 阶梯取等级，名称读 palamname', () => {
  const world = seed_check();
  const { fixture } = world;
  fixture.store.set('palamname:5', '欲情');
  fixture.store.set('palam:31:5', 600); // LV2
  const parts = [];
  const state = { a: 0, s: 0 };
  world.add_palam_check(parts, state, 31, 5, 3);
  assert.equal(parts.join(''), '欲情LV2(6)');
  assert.equal(state.a, 6);

  fixture.store.set('palam:31:5', 30000); // LV5
  const high = [];
  const highState = { a: 0, s: 0 };
  world.add_palam_check(high, highState, 31, 5, 1);
  assert.equal(high.join(''), '欲情LV5(5)');
});

test('add_talent_check：无该素质不出段；有则按贡献（可为负）显示绝对值', () => {
  const world = seed_check();
  const { fixture } = world;
  fixture.store.set('talentname:35', '害羞');
  const empty = [];
  const emptyState = { a: 0, s: 0 };
  assert.equal(world.add_talent_check(empty, emptyState, 31, 35, -5), 0);
  assert.equal(empty.length, 0);

  fixture.store.set('talent:31:35', 1);
  const parts = [];
  const state = { a: 0, s: 0 };
  world.add_talent_check(parts, state, 31, 35, -5);
  assert.equal(parts.join(''), ' - 害羞(5)');
  assert.equal(state.a, -5);
});

test('add_item_check：道具名读 itemname', () => {
  const world = seed_check();
  world.fixture.store.set('itemname:26', '媚药');
  const parts = [];
  const state = { a: 0, s: 0 };
  world.add_item_check(parts, state, 26, 8);
  assert.equal(parts.join(''), '媚药(8)');
});

test('add_dirty_check：标签按不怕污臭/反感污臭/无素质三态，扣减量为负', () => {
  const world = seed_check();
  const { fixture } = world;
  fixture.store.set('talentname:61', '不怕污臭');
  fixture.store.set('talentname:62', '反感污臭');

  const plain = [];
  const plainState = { a: 0, s: 0 };
  world.add_dirty_check(plain, plainState, 31, 2);
  assert.equal(plain.join(''), ' - 脏(2)');

  fixture.store.set('talent:31:61', 1);
  const clean = [];
  const cleanState = { a: 0, s: 0 };
  world.add_dirty_check(clean, cleanState, 31, 2);
  assert.equal(clean.join(''), ' - 脏、不怕污臭(2)');

  const zero = [];
  const zeroState = { a: 0, s: 0 };
  assert.equal(world.add_dirty_check(zero, zeroState, 31, 0), 0);
  assert.equal(zero.length, 0);
});

test('judge_tail：A 与门槛的三段比较符与「实行值」字样', () => {
  const { judge_tail } = seed_check();
  const less = ['欲望LV1(3)'];
  judge_tail(less, 3, 5);
  assert.equal(less.join(''), '欲望LV1(3) = 3 < 实行值5');

  const equal = [];
  judge_tail(equal, 5, 5);
  assert.equal(equal.join(''), ' = 5 = 实行值5');

  const greater = [];
  judge_tail(greater, 8, 5);
  assert.equal(greater.join(''), ' = 8 > 实行值5');
});
