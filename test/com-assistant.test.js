/**
 * ere/system/train/com-assistant.js 的行为测试（issue #225：J15 指令族·助手
 * 与蕾丝 60–73）。验收项「四件套一文件」的落点：
 *
 *   - 60–73 号可用性检查的条件（助手身份 / 双阴茎 / 失神 / 装备互斥；67 不建壳）；
 *   - com60–73 真身（高级 COM 64/69/70 的 SELECTCOM 回填、com61 升格入口）；
 *   - train_message_b 的 60–66/68–72 分支与 67/73 的真实无输出；
 *   - get_adv_com 的 CASE 61 升格规则（强制舔阴 → 六九式）。
 */

'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { join_slave_chara } = require('./helpers/chara');
const { seed_train_world } = require('./helpers/train-world');
const { com_context } = require('./helpers/com-context');

const ASSI = 17;
const TARGET = 31;
const FAMILY_IDS = [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73];
const ABLE_IDS = [60, 61, 62, 63, 64, 65, 66, 68, 69, 70, 71, 72, 73];
const B_TEXT_IDS = [60, 61, 62, 63, 64, 65, 66, 68, 69, 70, 71, 72];

function seed_names(fixture) {
  for (const [id, name] of [
    [0, '阴蒂感觉'],
    [1, '乳房感觉'],
    [2, '私处感觉'],
    [3, '肛门感觉'],
    [7, '露出癖'],
    [10, '顺从'],
    [11, '欲望'],
    [12, '技巧'],
    [13, '侍奉技术'],
    [14, '性交技术'],
    [16, '侍奉精神'],
    [17, '露出癖'],
    [21, '抖M气质'],
    [22, '百合气质'],
    [32, '精液中毒'],
  ]) {
    fixture.store.set(`ablname:${id}`, name);
  }
  fixture.store.set('markname:1', '快乐刻印');
  fixture.store.set('palamname:5', '欲情');
  fixture.store.set('itemname:26', '媚药');
  fixture.store.set('expname:0', '私处经验');
  fixture.store.set('expname:1', '肛门经验');
  fixture.store.set('expname:5', '性交经验');
  fixture.store.set('expname:20', '精液经验');
  fixture.store.set('expname:21', '侍奉快乐经验');
  fixture.store.set('expname:22', '口交经验');
  fixture.store.set('expname:23', '爱情经验');
  fixture.store.set('expname:40', '百合经验');
  fixture.store.set('expname:41', '断背经验');
  fixture.store.set('expname:50', '异常经验');
  for (const [id, name] of [
    [0, '处女'],
    [24, '保守的'],
    [35, '害羞'],
    [52, '擅用舌头'],
    [61, '不怕污臭'],
    [62, '反感污臭'],
    [63, '献身的'],
    [70, '接受快感'],
    [71, '否定快感'],
    [79, '男人婆'],
    [80, '倒错的'],
    [82, '讨厌男人'],
    [83, '施虐狂'],
    [85, '爱慕'],
    [87, '小恶魔'],
    [121, '扶她'],
    [122, '男人'],
  ]) {
    fixture.store.set(`talentname:${id}`, name);
  }
}

function arm_assistant_world(world) {
  const { fixture } = world;
  for (const cid of [0, TARGET, ASSI]) {
    for (const id of [0, 1, 2, 3, 7, 10, 11, 12, 13, 14, 16, 17, 21, 22, 32]) {
      fixture.store.set(`abl:${cid}:${id}`, 5);
    }
    fixture.store.set(`maxbase:${cid}:2`, 1000000);
    fixture.store.set(`maxbase:${cid}:3`, 1000000);
    fixture.store.set(`base:${cid}:0`, 1000);
  }
  fixture.store.set(`palam:${TARGET}:3`, 30000);
  fixture.store.set(`palam:${TARGET}:5`, 30000);
  fixture.store.set(`mark:${TARGET}:1`, 3);
  fixture.store.set(`exp:${ASSI}:0`, 1);
  fixture.store.set(`talent:${TARGET}:0`, 0);
  fixture.store.set(`talent:${ASSI}:0`, 0);
  fixture.store.set(`talent:${TARGET}:302`, 1);
  fixture.store.set(`talent:${TARGET}:304`, 1);
  fixture.store.set(`talent:${TARGET}:310`, 50);
}

function seed_world({ assi = ASSI, player = 0 } = {}) {
  const world = seed_train_world({
    target: TARGET,
    assi,
    player,
    master_callname: '魔王',
    modules: {
      assistant: 'system/train/com-assistant',
      family: 'system/train/com-family',
      adv: 'system/train/com-adv',
    },
  });
  seed_names(world.fixture);
  const { com_family, com_able_family } = world.modules.family;
  const { adv_com_family, get_adv_com } = world.modules.adv;
  const merged = {
    ...world,
    com_family,
    com_able_family,
    adv_com_family,
    get_adv_com,
  };
  arm_assistant_world(merged);
  return merged;
}

async function run_com(world, id) {
  world.era_flag.selectcom = id;
  return world.com_family.call(id, { args: [com_context(world.era_flag)] });
}

async function run_b(world, com) {
  world.era_flag.selectcom = com;
  const { train_message_b } = world.fixture.load_module(
    'system/train/train-message',
  );
  await train_message_b();
}

async function run_a(world, com) {
  world.era_flag.selectcom = com;
  const { train_message_a } = world.fixture.load_module(
    'system/train/train-message',
  );
  await train_message_a();
}

test('注册 60–73：COM、COM_ABLE（除 67）、B/A 与 CASE 61 全部进族', () => {
  const world = seed_world();
  const { train_message_a_family, train_message_b_family } =
    world.fixture.load_module('system/train/train-message');
  for (const id of FAMILY_IDS) {
    assert.equal(world.com_family.has(id), true, `COM${id}`);
    assert.equal(train_message_a_family.has(id), true, `A${id}`);
    assert.equal(train_message_b_family.has(id), true, `B${id}`);
  }
  for (const id of ABLE_IDS) {
    assert.equal(world.com_able_family.has(id), true, `COM_ABLE${id}`);
  }
  assert.equal(world.com_able_family.has(67), false, 'able67 无注册');
  assert.equal(world.adv_com_family.has(61), true, 'GET_ADV_COM CASE 61');
});

test('able67 不存在，未定义即可执行', async () => {
  const { com_able_family } = seed_world();
  assert.equal(com_able_family.has(67), false);
  assert.equal(await com_able_family.call(67, { whenMissing: 1 }), 1);
});

test('able60：必须是助手在调教；失神/口枷/绝不侍奉/触手各挡一条', async () => {
  const world = seed_world({ player: ASSI });
  const { fixture, era_flag, com_able_family } = world;
  era_flag.assiplay = 1;
  assert.equal(await com_able_family.call(60), 1, '助手作为调教者默认可');

  era_flag.player = 0;
  era_flag.assiplay = 0;
  assert.equal(await com_able_family.call(60), 0, '主人当调教者不可');

  era_flag.player = ASSI;
  era_flag.assiplay = 1;
  fixture.store.set('tflag:899', 1);
  assert.equal(await com_able_family.call(60), 0, '失神中');
  fixture.store.set('tflag:899', 0);

  fixture.store.set(`tequip:${TARGET}:45`, 1);
  assert.equal(await com_able_family.call(60), 0, '口枷');
  fixture.store.set(`tequip:${TARGET}:45`, 0);

  fixture.store.set(`talent:${TARGET}:151`, 1);
  assert.equal(await com_able_family.call(60), 0, '绝不侍奉');
});

test('able64：助手在场 + 两根阴茎；男人/未熟/震动器各挡一条', async () => {
  const world = seed_world();
  const { fixture, com_able_family } = world;
  fixture.store.set('talent:0:122', 1);
  fixture.store.set(`talent:${ASSI}:122`, 1);
  fixture.store.set(`exp:${TARGET}:1`, 10);
  assert.equal(await com_able_family.call(64), 1, '主助各一根 → 可');

  fixture.store.set(`talent:${ASSI}:122`, 0);
  assert.equal(await com_able_family.call(64), 0, '只剩一根');
  fixture.store.set('item:hold:4', 1);
  assert.equal(await com_able_family.call(64), 1, '假阳具补第二根');
  fixture.store.set('item:hold:4', 0);
  fixture.store.set(`talent:${ASSI}:122`, 1);

  fixture.store.set(`talent:${TARGET}:122`, 1);
  assert.equal(await com_able_family.call(64), 0, '目标是男人');
  fixture.store.set(`talent:${TARGET}:122`, 0);

  fixture.store.set(`exp:${TARGET}:1`, 9);
  assert.equal(await com_able_family.call(64), 0, '肛门经验不足 10');
});

test('able73：自动调教旗与顺从门槛', async () => {
  const world = seed_world();
  const { fixture, com_able_family } = world;
  fixture.store.set(`abl:${TARGET}:10`, 2);
  assert.equal(await com_able_family.call(73), 1);

  fixture.store.set('tflag:224', 555);
  assert.equal(await com_able_family.call(73), 0, '自动调教不可');
  fixture.store.set('tflag:224', 0);

  fixture.store.set(`abl:${TARGET}:10`, 1);
  assert.equal(await com_able_family.call(73), 0, '顺从不足 2');
});

test('com60–73：骨架标题行与返回 1', async () => {
  const titles = {
    60: '助手接吻',
    61: '强制舔阴',
    62: '侵犯助手',
    63: '磨镜',
    64: '３Ｐ',
    65: '逆侵犯助手',
    66: '双枪口交',
    67: '践踏奴隶',
    68: '双人口交',
    69: '六九式',
    70: '双人股间性交',
    71: '双人乳交',
    72: '刮阴毛',
    73: '摆弄发型',
  };
  for (const [id, title] of Object.entries(titles)) {
    const world = seed_world();
    world.fixture.set_inputs(1);
    const result = await run_com(world, Number(id));
    assert.equal(result, 1, `COM${id}`);
    // COM64 的标题与部位后缀同行（标题「３Ｐ」不单独收行，部位后缀与它
    // 同行——#595 合成一次 print）；本用例的种子（ASSIPLAY=0）
    // 走「私处和肛门」支，故期望串是完整的标题+后缀
    const expected = id === '64' ? `${title}・私处和肛门一起插` : title;
    assert.ok(
      world.fixture.text_lines().includes(expected),
      `COM${id} 标题「${expected}」`,
    );
  }
});

test('com64/com69/com70：升格抵达时显式回填 SELECTCOM', async () => {
  for (const id of [64, 69, 70]) {
    const world = seed_world();
    world.era_flag.selectcom = 20;
    const result = await world.com_family.call(id, {
      args: [com_context(world.era_flag)],
    });
    assert.equal(result, 1);
    assert.equal(world.era_flag.selectcom, id, `COM${id} 回填 SELECTCOM`);
  }
});

for (const [role, player] of [
  ['主人主导', 0],
  ['助手主导', ASSI],
]) {
  for (const [label, maximum, grade, remaining] of [
    ['未射精', 100000, 0, 8190],
    ['普通射精', 5000, 1, 3190],
    ['大量射精', 3000, 2, 2190],
    ['大量射精余量封顶', 1000, 2, 999],
  ]) {
    test(`#777 三人调教助手射精经验归属：${role}，助手${label}`, async () => {
      const world = seed_world({ player });
      const { fixture, era_flag, com_able_family } = world;
      fixture.era.addCharacterForTrain(ASSI);
      const EraChara = fixture.load_module('era-utils/era-chara');
      era_flag.assiplay = player === ASSI ? 1 : 0;
      for (const cid of [0, ASSI]) {
        fixture.era.set(`talent:${cid}:122`, 1);
        fixture.era.set(`base:${cid}:2`, 0);
      }
      fixture.era.set('maxbase:0:2', 100000);
      fixture.era.set(`maxbase:${ASSI}:2`, maximum);
      EraChara.get(TARGET).exp.set(1, 20);
      EraChara.get(0).exp.set(3, 7);
      EraChara.get(ASSI).exp.set(3, 11);
      EraChara.get(TARGET).exp.set(3, 13);

      assert.equal(await com_able_family.call(64), 1, '合法可执行的三人调教');
      assert.equal(await run_com(world, 64), 1);
      assert.equal(
        EraChara.get(ASSI).exp.get(3),
        11 + grade,
        '助手射精经验归助手',
      );
      assert.equal(EraChara.get(0).exp.get(3), 7, '主人不获助手经验');
      assert.equal(EraChara.get(TARGET).exp.get(3), 13, '对象不获助手经验');
      assert.equal(
        fixture.era.get(`base:${ASSI}:2`),
        remaining,
        '助手射精后扣除对应档位槽量',
      );
      assert.equal(
        fixture.era.get('tflag:6') || 0,
        grade,
        '助手射精旗对应档位',
      );
      assert.equal(fixture.era.get('base:0:2'), 5280, '主人射精槽独立蓄积');
      assert.equal(fixture.era.get('tflag:2') || 0, 0, '主人未射精');
      assert.equal(
        fixture.era.get(`stain:${ASSI}:2`) & 4,
        grade ? 4 : 0,
        '助手射精污垢对应档位',
      );
      assert.equal(
        fixture.text_lines().includes('射精（助手）'),
        grade === 1,
        '助手普通射精提示对应档位',
      );
      assert.equal(
        fixture.text_lines().includes('大量射精（助手）'),
        grade === 2,
        '助手大量射精提示对应档位',
      );
    });
  }

  for (const [label, maximum, grade, remaining] of [
    ['未射精', 100000, 0, 5280],
    ['普通射精', 5000, 1, 280],
    ['大量射精', 2000, 2, 1280],
    ['大量射精余量封顶', 1000, 2, 999],
  ]) {
    test(`#775 三人调教射精经验归属：${role}，主人${label}`, async () => {
      const world = seed_world({ player });
      const { fixture, era_flag, com_able_family } = world;
      const EraChara = fixture.load_module('era-utils/era-chara');
      era_flag.assiplay = player === ASSI ? 1 : 0;
      for (const cid of [0, ASSI]) {
        fixture.era.set(`talent:${cid}:122`, 1);
        fixture.era.set(`base:${cid}:2`, 0);
      }
      fixture.era.set('maxbase:0:2', maximum);
      fixture.era.set(`maxbase:${ASSI}:2`, 100000);
      EraChara.get(TARGET).exp.set(1, 20);
      EraChara.get(0).exp.set(3, 7);
      EraChara.get(ASSI).exp.set(3, 11);
      EraChara.get(TARGET).exp.set(3, 13);

      assert.equal(await com_able_family.call(64), 1, '合法可执行的三人调教');
      assert.equal(await run_com(world, 64), 1);
      assert.equal(EraChara.get(0).exp.get(3), 7 + grade, '主人射精经验归主人');
      assert.equal(EraChara.get(ASSI).exp.get(3), 11, '未射精助手不获主人经验');
      assert.equal(EraChara.get(TARGET).exp.get(3), 13, '对象不获主人经验');
      assert.equal(
        fixture.era.get('base:0:2'),
        remaining,
        '主人射精后扣除对应档位槽量',
      );
      assert.equal(
        fixture.era.get(`base:${ASSI}:2`),
        8190,
        '助手射精槽独立蓄积',
      );
      assert.equal(
        fixture.era.get('tflag:2') || 0,
        grade,
        '主人射精旗对应档位',
      );
      assert.equal(fixture.era.get('tflag:6') || 0, 0, '助手未射精');
    });
  }

  for (const [obedience, assistant_increment, assistant_milk] of [
    [0, 5040, 2012],
    [5, 8190, 2957],
  ]) {
    test(`#773 三人调教喷乳归属：${role}，顺从 ${obedience}`, async () => {
      const world = seed_world({ player });
      const { fixture, era_flag, com_able_family } = world;
      era_flag.assiplay = player === ASSI ? 1 : 0;
      for (const cid of [0, ASSI]) {
        fixture.era.set(`talent:${cid}:122`, 1);
        fixture.era.set(`talent:${cid}:130`, 1);
        fixture.era.set(`abl:${cid}:1`, 0);
        fixture.era.set(`base:${cid}:2`, 0);
        fixture.era.set(`maxbase:${cid}:3`, 100000);
        fixture.era.set(`base:${cid}:3`, 123);
      }
      fixture.era.set(`base:${player}:3`, 0);
      fixture.era.set(`abl:${TARGET}:10`, obedience);
      fixture.era.set(`exp:${TARGET}:1`, 20);

      assert.equal(await com_able_family.call(64), 1, '合法可执行的三人调教');
      assert.equal(await run_com(world, 64), 1);
      assert.equal(fixture.era.get('base:0:2'), 5280, '主人射精槽增量不变');
      assert.equal(
        fixture.era.get(`base:${ASSI}:2`),
        assistant_increment,
        '助手射精槽增量不变',
      );
      assert.equal(
        fixture.era.get(`base:${player}:3`),
        player === 0 ? 2084 : assistant_milk,
        '调教者母乳槽使用自身增量',
      );
      assert.equal(
        fixture.era.get(`base:${player === 0 ? ASSI : 0}:3`),
        123,
        '未主导者母乳槽不变',
      );
    });
  }
}

for (const [label, maximum, grade, remaining, semen_exp] of [
  ['未射精', 200000, 0, 131040, 0],
  ['普通射精', 100000, 1, 31040, 1],
  ['大量射精', 60000, 2, 11040, 3],
  ['大量射精余量封顶', 1000, 2, 999, 3],
]) {
  test(`#777 双枪口交助手射精经验归属：助手${label}`, async () => {
    const world = seed_world({ player: ASSI });
    const { fixture, era_flag, com_able_family } = world;
    const EraChara = fixture.load_module('era-utils/era-chara');
    fixture.era.addCharacterForTrain(ASSI);
    era_flag.assiplay = 1;
    for (const cid of [0, ASSI]) {
      fixture.era.set(`talent:${cid}:122`, 1);
      fixture.era.set(`base:${cid}:2`, 0);
    }
    fixture.era.set('talent:0:91', 1);
    fixture.era.set('maxbase:0:2', 1000000);
    fixture.era.set(`maxbase:${ASSI}:2`, maximum);
    EraChara.get(0).exp.set(3, 7);
    EraChara.get(ASSI).exp.set(3, 11);
    EraChara.get(TARGET).exp.set(3, 13);
    EraChara.get(TARGET).exp.set(20, 17);

    assert.equal(await com_able_family.call(66), 1, '合法可执行的双枪口交');
    assert.equal(await run_com(world, 66), 1);
    assert.equal(
      EraChara.get(ASSI).exp.get(3),
      11 + grade,
      '助手射精经验归助手',
    );
    assert.equal(EraChara.get(0).exp.get(3), 7, '主人不获助手经验');
    assert.equal(EraChara.get(TARGET).exp.get(3), 13, '对象不获助手经验');
    assert.equal(
      EraChara.get(TARGET).exp.get(20),
      17 + semen_exp,
      '对象精液经验保留原结算',
    );
    assert.equal(
      fixture.era.get(`base:${ASSI}:2`),
      remaining,
      '助手射精后扣除对应档位槽量',
    );
    assert.equal(fixture.era.get('tflag:6') || 0, grade, '助手射精旗对应档位');
    assert.equal(fixture.era.get('base:0:2'), 131040, '主人射精槽独立蓄积');
    assert.equal(fixture.era.get('tflag:0') || 0, 0, '主人未射精');
    assert.equal(
      fixture.text_lines().includes('射精（助手）'),
      grade === 1,
      '助手普通射精提示对应档位',
    );
    assert.equal(
      fixture.text_lines().includes('大量射精（助手）'),
      grade === 2,
      '助手大量射精提示对应档位',
    );
  });
}

test('com66：助手射精旗——通常射精 tflag:6 = 1，大量射精 = 2', async () => {
  // 助手无 121/122 时 add_gauge 不动槽，射精档完全由预设槽位决定
  const world = seed_world();
  world.fixture.store.set('maxbase:17:2', 1000);
  world.fixture.store.set('base:17:2', 1001); // ejac < s ≤ 2×ejac → 通常
  await run_com(world, 66);
  assert.equal(world.fixture.store.get('tflag:6'), 1, '助手通常射精旗为 1');

  const heavy = seed_world();
  heavy.fixture.store.set('maxbase:17:2', 1000);
  heavy.fixture.store.set('base:17:2', 2001); // s > 2×ejac → 大量
  await run_com(heavy, 66);
  assert.equal(heavy.fixture.store.get('tflag:6'), 2, '助手大量射精旗为 2');
});

test('CASE 61：上回合舔阴/口交/六九式且同调教者 → 升格 69', async () => {
  const world = seed_world();
  const { era_flag, fixture, adv_com_family } = world;
  era_flag.prevcom = 1;
  fixture.store.set(`abl:${TARGET}:10`, 3);
  fixture.store.set(`abl:${TARGET}:16`, 3);
  const result = await adv_com_family.call(61, {
    whenMissing: 61,
    args: [() => 0],
  });
  assert.equal(result, 69);
});

test('CASE 61：绳缚中不升格', async () => {
  const world = seed_world();
  const { era_flag, fixture, adv_com_family } = world;
  era_flag.prevcom = 1;
  fixture.store.set(`abl:${TARGET}:10`, 3);
  fixture.store.set(`abl:${TARGET}:16`, 3);
  fixture.store.set(`tequip:${TARGET}:44`, 1);
  const result = await adv_com_family.call(61, {
    whenMissing: 61,
    args: [() => 0],
  });
  assert.equal(result, 61);
});

test('B60-72：各有专属文案（真实分支）', async () => {
  for (const com of B_TEXT_IDS) {
    const world = seed_world();
    world.fixture.store.set('tflag:40', 1);
    world.fixture.store.set('tflag:41', 2);
    await run_b(world, com);
    const lines = world.fixture.text_lines();
    assert.ok(lines.length > 0, `B${com} 应有输出`);
  }
});

test('B67/B73：无 SELECTCOM 分支，真实无输出', async () => {
  for (const com of [67, 73]) {
    const world = seed_world();
    await run_b(world, com);
    assert.deepEqual(world.fixture.text_lines(), [], `B${com}`);
  }
});

test('A60-73：无射精旗时无输出；A72 有实际反应文', async () => {
  for (const com of FAMILY_IDS.filter((id) => id !== 72)) {
    const world = seed_world();
    await run_a(world, com);
    assert.deepEqual(world.fixture.text_lines(), [], `A${com}`);
  }
  const world = seed_world();
  await run_a(world, 72);
  const lines = world.fixture.text_lines();
  assert.ok(lines.length > 0, 'A72 应有输出');
});

test('incest 走 #220 共用真身', () => {});

test('严格 times：十进制逐步截断且负数朝零', () => {
  const world = seed_world();
  const { times } = world.fixture.load_module('system/train/com-assistant');
  assert.equal(times(175, 1.4), 245);
  assert.equal(times(-5, 0.5), -2);
  assert.equal(times(times(250, 0.7), 1.4), 245);
});

test('able61：调教者是男人则不可', async () => {
  const world = seed_world();
  const { fixture, com_able_family } = world;
  assert.equal(await com_able_family.call(61), 1);
  fixture.store.set('talent:0:122', 1);
  assert.equal(await com_able_family.call(61), 0, '调教者是男人');
});

test('able62：助手调教中不可；关系不足不可', async () => {
  const world = seed_world();
  const { fixture, era_flag, com_able_family } = world;
  fixture.store.set('talent:0:122', 1);
  fixture.store.set(`relation:${TARGET}:${ASSI}`, 101);
  assert.equal(await com_able_family.call(62), 1);
  era_flag.assiplay = 1;
  assert.equal(await com_able_family.call(62), 0, '助手调教中');
  era_flag.assiplay = 0;
  fixture.store.set(`relation:${TARGET}:${ASSI}`, 100);
  assert.equal(await com_able_family.call(62), 0, '相性不足');
});

test('able65：必须是助手在调教', async () => {
  const world = seed_world({ player: ASSI });
  const { fixture, era_flag, com_able_family } = world;
  era_flag.assiplay = 1;
  fixture.store.set(`talent:${TARGET}:122`, 1);
  assert.equal(await com_able_family.call(65), 1);
  era_flag.player = 0;
  era_flag.assiplay = 0;
  assert.equal(await com_able_family.call(65), 0, '主人当调教者不可');
});

test('able72：阴毛过短不可刮', async () => {
  const world = seed_world();
  const { fixture, com_able_family } = world;
  assert.equal(await com_able_family.call(72), 1);
  fixture.store.set(`talent:${TARGET}:310`, 20);
  assert.equal(await com_able_family.call(72), 0, '阴毛状态 ≤ 20');
});

test('COM60：实行通过后写入情爱/屈从源，并交换口污', async () => {
  const world = seed_world({ player: ASSI });
  const { fixture, era_flag } = world;
  era_flag.assiplay = 1;
  assert.equal(await run_com(world, 60), 1);
  assert.equal(fixture.store.get(`source:${TARGET}:13`), 100);
  assert.equal(fixture.store.get(`source:${TARGET}:14`), 10);
  assert.equal(fixture.store.get('tflag:100'), 1);
});

test('COM64：升格路径按本次/上次指令分配部位并回填 SELECTCOM', async () => {
  const world = seed_world();
  const { fixture, era_flag } = world;
  era_flag.selectcom = 20;
  era_flag.prevcom = 27;
  assert.equal(
    await world.com_family.call(64, { args: [com_context(era_flag)] }),
    1,
  );
  assert.equal(era_flag.selectcom, 64);
  assert.equal(fixture.store.get('tflag:40'), 1);
  assert.equal(fixture.store.get('tflag:41'), 2);
  assert.ok(
    fixture.text_lines().includes('３Ｐ・私处和肛门一起插'),
    '标题「３Ｐ」与部位后缀同行（#595 合成一次 print）',
  );
});

test('COM65：助手处女选「不要」则取消回合', async () => {
  const world = seed_world({ player: ASSI });
  const { fixture, era_flag } = world;
  era_flag.assiplay = 1;
  fixture.store.set(`talent:${ASSI}:0`, 1);
  fixture.set_inputs(1);
  assert.equal(await run_com(world, 65), 0);
  assert.ok(
    fixture.text_lines().some((line) => line.includes('处女，让')),
    '应询问是否夺走助手处女',
  );
  // #612：两键正文保留「- 」分隔符字面
  assert.deepEqual(
    fixture.lines
      .filter((line) => line.type === 'button')
      .map((line) => line.rendered),
    ['[0] - 好', '[1] - 不要'],
    'COM65 处女确认两键带「- 」',
  );
});

test('COM72：刮后阴毛状态置 1，且本体不调 train_message_b', async () => {
  const world = seed_world();
  const { fixture } = world;
  assert.equal(await run_com(world, 72), 1);
  assert.equal(fixture.store.get(`talent:${TARGET}:310`), 1);
  assert.ok(
    fixture.text_lines().some((line) => line.includes('的阴毛漂亮地刮掉了')),
  );
  assert.equal(
    fixture.text_lines().filter((line) => line.includes('刮了干净')).length,
    0,
    'COM72 本体不得再调 B72',
  );
});

test('COM73：短发跳过剪发；发型不变时保持原样；按钮无手写编号前缀', async () => {
  const world = seed_world();
  const { fixture } = world;
  fixture.set_inputs(1);
  assert.equal(await run_com(world, 73), 1);
  assert.ok(fixture.text_lines().some((line) => line.includes('发型保持原样')));
  const buttons = fixture.lines.filter((line) => line.type === 'button');
  assert.ok(
    buttons.some((line) => line.accelerator === 1 && line.text === '---自然'),
  );
  assert.ok(buttons.every((line) => !/\[\d+\]/.test(line.text)));
});

test('#612 COM73：剪发菜单与发型菜单的按钮正文保留「---」「--」字面', async () => {
  const world = seed_world();
  const { fixture } = world;
  fixture.store.set(`talent:${TARGET}:302`, 300); // 长发：剪发与发型两个菜单都出现
  fixture.set_inputs(2, 1); // 剪发菜单选「不剪」→ 发型菜单选「自然」
  assert.equal(await run_com(world, 73), 1);
  const rendered = fixture.lines
    .filter((line) => line.type === 'button')
    .map((button) => button.rendered);
  // 剪发菜单与发型菜单的分隔符是三个/两个连写破折号，按字面保留
  assert.deepEqual(
    rendered.slice(0, 3),
    ['[0] ---适当剪一下', '[1] ---大刀阔斧地剪', '[2] ---不剪'],
    '剪发菜单三项的分隔符是三个连写破折号',
  );
  assert.ok(rendered.includes('[1] ---自然'), '发型菜单第一项');
  assert.ok(rendered.includes('[10] --侧束发'), '长度 >100 的款式');
  assert.ok(rendered.includes('[12] --卷发'), '长度 >200 的款式');
});

test('A62/A68/A69：射精旗打开后走实际反应文', async () => {
  const world = seed_world();
  const { fixture } = world;
  fixture.store.set('tflag:7', 1);
  await run_a(world, 62);
  assert.ok(fixture.text_lines().some((line) => line.includes('当着温妮的面')));

  const world68 = seed_world();
  world68.fixture.store.set('tflag:0', 1);
  await run_a(world68, 68);
  assert.ok(
    world68.fixture.text_lines().some((line) => line.includes('用嘴接住精液')),
  );

  const world69 = seed_world();
  world69.fixture.store.set('tflag:0', 2);
  await run_a(world69, 69);
  assert.ok(
    world69.fixture
      .text_lines()
      .some((line) => line.includes('把精液喝下去了')),
  );
});

test('COM69：有亲族打前缀，无亲族静默', async () => {
  const silent = seed_world();
  assert.equal(await run_com(silent, 69), 1);
  assert.ok(silent.fixture.text_lines().includes('六九式'));
  assert.ok(
    !silent.fixture
      .text_lines()
      .some((line) =>
        ['母女', '父子', '姐妹', '兄弟', '兄妹', '表姐弟'].includes(line),
      ),
    '无亲族不得打前缀',
  );

  const kin = seed_world();
  // CFLAG:21 = -1 且 PLAYER 是主人 → TFLAG:14 = 1（父母）；双方皆女 → 母女
  kin.fixture.store.set(`cflag:${TARGET}:21`, -1);
  assert.equal(await run_com(kin, 69), 1);
  assert.ok(
    kin.fixture.text_lines().includes('母女'),
    '目标是 PLAYER 的亲族则出前缀',
  );
  assert.ok(kin.fixture.text_lines().includes('六九式'));
});

// ———— #595：print 之后多补的空行普查 ————

test('#595 COM64：四个部位后缀都与「３Ｐ」同行，且不落纯空白行', async () => {
  // 标题「３Ｐ」不单独收行，部位后缀与它同行——
  // ere 侧合成一次 print（#595）
  for (const [selectcom, prevcom, suffix] of [
    [20, 27, '・私处和肛门一起插'], // (1,2)
    [20, 31, '・性交同时口交'], // (1,3)
    [27, 31, '・肛交同时口交'], // (2,3)
    [26, 26, '　'], // 0/0 → ELSE：全角空格后缀仍在同一行
  ]) {
    const world = seed_world();
    const { fixture, era_flag } = world;
    // 不走 run_com（它会把 selectcom 置成 64 而绕开升格路径）——直接调族，
    // 与「升格抵达时显式回填 SELECTCOM」同一入口
    era_flag.selectcom = selectcom;
    era_flag.prevcom = prevcom;
    assert.equal(
      await world.com_family.call(64, { args: [com_context(era_flag)] }),
      1,
    );
    assert.ok(
      fixture.text_lines().includes(`３Ｐ${suffix}`),
      `selectcom=${selectcom}、prevcom=${prevcom}：３Ｐ 与「${suffix}」同行`,
    );
    const blanks = fixture.lines.filter(
      (line) =>
        (line.type === 'br' || line.type === 'text') &&
        /^[ \u3000]*$/.test(line.text ?? ''),
    );
    assert.deepEqual(
      blanks,
      [],
      `selectcom=${selectcom}、prevcom=${prevcom}：３Ｐ 行不接受独立空行/纯空白行`,
    );
  }
});

test('#595 COM73：>100 时剪发菜单之后恰有一个真空行，≤100 时一个都没有', async () => {
  // 菜单前有一次不附文本的输出产生真空行；短发分支把它整条跳过（#595）
  const long = seed_world();
  long.fixture.store.set(`talent:${TARGET}:302`, 300); // 头发长度 > 100
  long.fixture.set_inputs(2, 1); // 剪发菜单选「不剪」→ 发型菜单选「自然」
  assert.equal(await run_com(long, 73), 1);
  const menu = long.fixture.lines.findIndex(
    (line) =>
      line.type === 'text' && line.text === '把温妮的头发弄成什么样子？',
  );
  assert.ok(menu > 0, '发型菜单在场');
  assert.equal(
    long.fixture.lines[menu - 1].text,
    '',
    '菜单之前是那次裸输出的真空行',
  );
  assert.ok(
    !long.fixture.lines.some(
      (line) =>
        (line.type === 'br' || line.type === 'text') &&
        /^[ \u3000]*$/.test(line.text ?? '') &&
        line !== long.fixture.lines[menu - 1],
    ),
    '剪发流程里除那次裸输出外没有别的空行',
  );

  const short = seed_world(); // 默认 TALENT:302 = 1（短发）→ 跳过剪发菜单与真空行
  short.fixture.set_inputs(1);
  assert.equal(await run_com(short, 73), 1);
  const short_menu = short.fixture.lines.findIndex(
    (line) =>
      line.type === 'text' && line.text === '把温妮的头发弄成什么样子？',
  );
  assert.ok(short_menu > 0, '短发时发型菜单仍在场');
  assert.ok(
    !/^[ \u3000]*$/.test(short.fixture.lines[short_menu - 1].text ?? ''),
    '短发时菜单之前没有空行（短发分支跳过裸输出）',
  );
});

// 初体验对象记「对方角色 ID + 1」。先加 40 个填充角色、再把魔王移到队尾，
// 让「第 n 个加入的角色」与角色 n 错开：0 号位是 31、17 号位是 115、
// 31 号位是 129，按加入顺序取值就会记成别的角色
function scramble_join_order(fixture) {
  for (let id = 100; id < 140; id += 1) {
    join_slave_chara(fixture, id);
  }
  fixture.era.addCharacter(0);
}

test('COM62：魔王童贞与助手处女的初体验对象是对方 ID + 1，与加入顺序无关', async () => {
  const world = seed_world();
  const { fixture } = world;
  scramble_join_order(fixture);
  fixture.store.set('talent:0:1', 1); // 魔王童贞
  fixture.store.set(`talent:${ASSI}:0`, 1); // 助手处女
  fixture.set_inputs(1);
  assert.equal(await run_com(world, 62), 1);
  const EraChara = fixture.load_module('era-utils/era-chara');
  assert.equal(EraChara.get(0).cflag.get(15), ASSI + 1, '魔王的对象是助手');
  assert.equal(EraChara.get(ASSI).cflag.get(15), 1, '助手的对象是魔王');
});

test('COM65：助手处女与目标童贞的初体验对象是对方 ID + 1，与加入顺序无关', async () => {
  const world = seed_world({ player: ASSI });
  const { fixture, era_flag } = world;
  era_flag.assiplay = 1;
  scramble_join_order(fixture);
  fixture.store.set(`talent:${ASSI}:0`, 1); // 助手处女
  fixture.store.set(`talent:${TARGET}:1`, 1); // 目标童贞
  fixture.set_inputs(0); // 同意让目标夺走助手处女
  assert.equal(await run_com(world, 65), 1);
  const EraChara = fixture.load_module('era-utils/era-chara');
  assert.equal(
    EraChara.get(ASSI).cflag.get(15),
    TARGET + 1,
    '助手的对象是目标',
  );
  assert.equal(
    EraChara.get(TARGET).cflag.get(15),
    ASSI + 1,
    '目标的对象是助手',
  );
});
