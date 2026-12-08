'use strict';
/**
 * TEQUIP 表建模的行为测试（issue #215 J5：服装系统与 TEQUIP 建模）。
 *
 * 缝 = test/helpers/era-fixture.js。覆盖：
 *   - **12 个区段各有测试**（验收项）：区间取 #133 的文件级实测结果
 *     （原表随 #832 删除 ownership/ 后内联在下方 INTERVALS），每条区间
 *     取代表下标，火车表内写入→读回持久；
 *   - 四个口上头部检查位（45 口塞 / 55 死斗场 / 89 兽奸 / 90 触手，
 *     #213 的 kojo_message_com 七道检查读它们）经开发套件可写，
 *     且检查真实触发（tequip:55 → COLOSSEUM_KOJO 支、tequip:90 → 静默
 *     跳过）——写入路径打通的端到端证明；
 *   - 跨域两段（22 属 system、35 属 event）经开发套件写；
 *   - 引擎建删语义：调教外三段寻址写入静默丢弃、读回 undefined（不抛
 *     错）；beginTrain 后可写、endTrain 删表（夹具 TRAIN_ONLY_TABLES
 *     镜像的同一条，此处从游戏代码视角钉住给族票当契约）。
 *
 * 全用例走夹具（纯 Node），无引擎依赖。
 */

const assert = require('node:assert/strict');
const { test } = require('node:test');

const { create_era_fixture } = require('./helpers/era-fixture');
const { load_modules } = require('./helpers/event-registration');
const { join_slave_chara, preset_chara_0 } = require('./helpers/chara');

const { load_engine_bundle } = require('./helpers/engine-bundle');

// 口上正文已搬进 .kojo（#896）：执行 K3/K5 的台词要用引擎自己的解析器，
// 无引擎环境这些用例按跳过放行（跳过数进 test/engine-skip-baseline.txt）。
const engine = load_engine_bundle();

// —— 世界底座：开火车表、指好 TARGET、装开发套件与口上 ——

function seed_world() {
  const fixture = create_era_fixture();
  preset_chara_0(fixture);
  fixture.era.addCharacter(0);
  join_slave_chara(fixture, 31, '温妮');
  fixture.era.beginTrain(0, 31);
  const era_flag = fixture.load_module('era-utils/era-flag');
  era_flag.target = 31;
  era_flag.assi = -1;
  era_flag.assiplay = 0;
  era_flag.player = 0;
  load_modules(fixture, 'kojo/kojo-k3-noble');
  return fixture;
}

// —— 1. 12 个区段各有测试（区间数据内联，数据驱动） ——

/** #133 对全库 TEQUIP 写入点的文件级实测：12 条区段与属主域 */
const INTERVALS = [
  { key: '11', start: 11, end: 11, owner: 'train' },
  { key: '13-19', start: 13, end: 19, owner: 'train' },
  { key: '21', start: 21, end: 21, owner: 'train' },
  { key: '22', start: 22, end: 22, owner: 'system' },
  { key: '35', start: 35, end: 35, owner: 'event' },
  { key: '36-37', start: 36, end: 37, owner: 'train' },
  { key: '43-47', start: 43, end: 47, owner: 'train' },
  { key: '49', start: 49, end: 49, owner: 'train' },
  { key: '53-55', start: 53, end: 55, owner: 'train' },
  { key: '57-59', start: 57, end: 59, owner: 'train' },
  { key: '88-90', start: 88, end: 90, owner: 'train' },
  { key: '98', start: 98, end: 98, owner: 'train' },
];

// 旗标一览（eramaou 的旗标汇总资料）的代表下标注释——区间代表取首下标，语义名照旗标一览
const INTERVAL_NOTES = {
  11: '振动棒（TEQUIP:11 バイブ装着）',
  13: '肛门振动棒',
  21: '幸福草',
  22: '利尿剂（属主 system）',
  35: '主人避孕套（属主 event）',
  36: '助手避孕套',
  43: '眼罩',
  49: '肛门电极',
  53: '录像摄影',
  57: '羞耻 PLAY',
  88: '使役魔兽 PLAY',
  98: '触手口辱',
};

for (const interval of INTERVALS) {
  const index = interval.start;
  test(`TEQUIP 区间 ${interval.key}（属主 ${interval.owner}）：火车表内写入持久——${INTERVAL_NOTES[index] ?? `代表下标 ${index}`}`, () => {
    const fixture = seed_world();
    assert.equal(
      fixture.era.set(`tequip:31:${index}`, 1),
      1,
      'era.set 的落盘返回值',
    );
    assert.equal(fixture.era.get(`tequip:31:${index}`), 1);
  });
}

test('TEQUIP 区间覆盖完整：实测恰 12 条（J5 验收面的数据源）', () => {
  assert.equal(INTERVALS.length, 12, '区间数与 #133 文件级重测一致');
  assert.deepEqual(
    INTERVALS.map((i) => i.owner),
    [
      'train',
      'train',
      'train',
      'system',
      'event',
      'train',
      'train',
      'train',
      'train',
      'train',
      'train',
      'train',
    ],
    '两段跨域（22 属 system、35 属 event）+ 十段 train',
  );
});

// —— 2. 四个口上检查位可写（验收项：写入路径归 J5）——

test('四个口上检查位经开发套件可写：口塞 45 / 死斗场 55 / 兽奸 89 / 触手 90', () => {
  const fixture = seed_world();
  const EraChara = fixture.load_module('era-utils/era-chara');
  EraChara.get(31).tequip.set(45, 1);
  EraChara.get(31).tequip.set(55, 1);
  EraChara.get(31).tequip.set(89, 1);
  EraChara.get(31).tequip.set(90, 1);
  assert.equal(fixture.era.get('tequip:31:45'), 1, '口塞（TEQUIP:45）');
  assert.equal(fixture.era.get('tequip:31:55'), 1, '死斗场（TEQUIP:55）');
  assert.equal(fixture.era.get('tequip:31:89'), 1, '兽奸（TEQUIP:89）');
  assert.equal(fixture.era.get('tequip:31:90'), 1, '触手（TEQUIP:90）');
});

test('检查真实触发：死斗场位置位 → K3 口上走 COLOSSEUM_KOJO 支', async (t) => {
  if (!engine) {
    t.skip('无引擎：K3/K5 的口上在 .kojo，执行它需要引擎解析器');
    return;
  }
  const fixture = seed_world();
  fixture.store.set('tequip:31:55', 1);
  fixture.store.set('base:31:1', 100);
  const { kojo_message_com_3 } = fixture.load_module('kojo/kojo-k3-noble');
  const era_flag = fixture.load_module('era-utils/era-flag');
  era_flag.selectcom = 55;
  await kojo_message_com_3(() => 0);
  assert(
    fixture.text_lines().some((line) => line.includes('吓得直发抖')),
    '死斗场专用口上的真台词在场（分发层已通）',
  );
});

test('检查真实触发：触手位置位 → 口上静默跳过（无爱抚台词）', async () => {
  const fixture = seed_world();
  fixture.store.set('cflag:31:301', 0); // 初めて分支可用（无检查时会出台词）
  fixture.store.set('tequip:31:90', 1);
  const { kojo_message_com_3 } = fixture.load_module('kojo/kojo-k3-noble');
  const era_flag = fixture.load_module('era-utils/era-flag');
  era_flag.selectcom = 0;
  await kojo_message_com_3(() => 0);
  assert(
    !fixture.text_lines().some((line) => line.includes('「')),
    '触手检查命中：不打常规台词',
  );
});

// —— 3. 跨域两段经开发套件写（#71 的属主约定仍在语言层）——

test('跨域两段经开发套件写：tequip:22 与 tequip:35 都走 era-chara 的动态访问器', () => {
  const fixture = seed_world();
  const EraChara = fixture.load_module('era-utils/era-chara');
  EraChara.get(31).tequip.set(22, 1);
  EraChara.get(31).tequip.set(35, 1);
  assert.equal(
    fixture.era.get('tequip:31:22'),
    1,
    '利尿剂（tequip:22，属主 system）',
  );
  assert.equal(
    fixture.era.get('tequip:31:35'),
    1,
    '主人避孕套（tequip:35，属主 event）',
  );
});

// —— 4. 引擎建删语义（给族票的写入契约）——

test('调教外：三段寻址写入静默丢弃、读回 undefined（不抛错）', () => {
  const fixture = create_era_fixture();
  preset_chara_0(fixture);
  fixture.era.addCharacter(0);
  join_slave_chara(fixture, 31, '温妮');
  // 未 beginTrain：tequip 桶不存在，三段寻址走引擎的静默丢弃分支
  assert.equal(
    fixture.era.set('tequip:31:45', 1),
    undefined,
    '写入被丢弃（era.set 返回 undefined）',
  );
  assert.equal(fixture.era.get('tequip:31:45'), undefined);
});

test('endTrain 删表：火车表内的写入随收尾消失（跨期残留窗口关闭，#179 等价）', () => {
  const fixture = seed_world();
  fixture.era.set('tequip:31:45', 1);
  fixture.era.endTrain();
  assert.equal(fixture.era.get('tequip:31:45'), undefined, '表已删');
  // 再开火车表：新桶按 TEquip.yml 的声明集从 0 起步，不留上一场的 1
  fixture.era.beginTrain(0, 31);
  assert.equal(fixture.era.get('tequip:31:45'), 0, '重开只剩预置的 0');
});
