/**
 * 菲娅两套口上的行为测试（K19 = issue #247 / J37，K904 = issue #250 / J40；
 * #858 起 K904 继承 K19，本文件合并了原先两份重复的用例）。
 *
 * 缝 = test/helpers/era-fixture.js。世界底座：菲娅（K19 走旧口上标记
 * TALENT:179 → GET_KOJO_NUM = 119 → 分发 key 19；K904 走 EX_TALENT:104 →
 * LOCAL 1004 → 分发 key 904）。
 *
 * == 为什么一次跑两套口上 ==
 *
 * #858 之前 K904 是 K19 的整份复制品，两个测试文件里的台词断言逐字相同（只是
 * 键不同）。K904 改成子类后两套口上执行的是**同一份台词本体**，重复的用例因此
 * 合并成表驱动：`FIA_KOJOS` 的每一行跑一遍，键、素质与存在标志由表给出。
 *
 * 三处差异之外的一切都走同一段代码，所以深度扫描类用例（SELECTCOM 全分支状态
 * 机、PALAMCNG / MARKCNG / SELF_KOJO 分阶段）仍只跑一次——它们验证的是本体，
 * 不是入口；两套入口的差异由这里的第一、二条用例和
 * test/kojo-classes-k19-k904.test.js 覆盖。
 */

'use strict';

const assert = require('node:assert/strict');
const { test: node_test } = require('node:test');
const { create_era_fixture } = require('./helpers/era-fixture');
const { load_engine_bundle } = require('./helpers/engine-bundle');
const {
  register_handlers,
  load_modules,
} = require('./helpers/event-registration');
const { join_slave_chara, preset_chara_0 } = require('./helpers/chara');

// 口上正文已搬进 .kojo（#894）：装载篇目要用引擎自己的解析器（#891 的夹具
// 链路），无引擎环境整文件跳过；跳过数记在 test/engine-skip-baseline.txt。
const engine = load_engine_bundle();
const test = engine ? node_test : node_test.skip;

const CID = 35;

/**
 * 两套口上的接口面：键、模块、本口上素质、存在标志。`other_talent` 是另一套
 * 的素质——两套互斥，装上它就该本套不响（「素质互斥」用例）。
 */
const FIA_KOJOS = [
  {
    name: 'K19',
    key: 19,
    module: 'kojo/kojo-k19-fia',
    own_talent: `talent:${CID}:179`,
    other_talent: `ex_talent:${CID}:104`,
  },
  {
    name: 'K904',
    key: 904,
    module: 'kojo/kojo-k904-fia',
    own_talent: `ex_talent:${CID}:104`,
    other_talent: `talent:${CID}:179`,
  },
];

/** K19（深度扫描类用例只跑这一套：本体只有一份） */
const K19 = FIA_KOJOS[0];

async function setup_fia(kojo, seed, selectcom = 0) {
  const fixture = create_era_fixture();
  preset_chara_0(fixture);
  fixture.era.addCharacter(0);
  join_slave_chara(fixture, CID, '菲娅');
  fixture.era.beginTrain(0, CID);
  const era_flag = fixture.load_module('era-utils/era-flag');
  era_flag.target = CID;
  era_flag.player = 0;
  era_flag.assi = -1;
  era_flag.assiplay = 0;
  era_flag.selectcom = selectcom;
  fixture.store.set(kojo.own_talent, 1);
  for (const talent of [0, 9, 76, 85, 314]) {
    fixture.store.set(`talent:${CID}:${talent}`, 0);
  }
  for (const mark of [0, 1, 2, 3]) {
    fixture.store.set(`mark:${CID}:${mark}`, 0);
  }
  fixture.store.set('flag:7', 2);
  if (seed) seed(fixture, era_flag);
  register_handlers(fixture, 'kojo/kojo-system');
  load_modules(fixture, kojo.module);
  return fixture;
}

async function emit(fixture, event) {
  const registry = fixture.load_module('system/event/registry');
  await registry.emit(event);
}

async function speak_k19(fixture, rand = () => 0) {
  const { kojo_message_com_family } = require('./helpers/kojo-families');
  return kojo_message_com_family.call(K19.key, { args: [rand] });
}

async function palam_k19() {
  const { kojo_message_palamcng_family } = require('./helpers/kojo-families');
  return kojo_message_palamcng_family.call(K19.key, { args: [] });
}

async function mark_k19() {
  const { kojo_message_markcng_family } = require('./helpers/kojo-families');
  return kojo_message_markcng_family.call(K19.key, { args: [] });
}

async function self_k19() {
  const { self_kojo_family } = require('./helpers/kojo-families');
  return self_kojo_family.call(K19.key, { args: [] });
}

/** 某一套口上的族调用（表驱动用例用它） */
async function speak_fia(fixture, kojo, rand = () => 0) {
  const { kojo_message_com_family } = require('./helpers/kojo-families');
  return kojo_message_com_family.call(kojo.key, { args: [rand] });
}

for (const kojo of FIA_KOJOS) {
  test(`${kojo.name}：EVENTTRAIN #PRI 档补总开关（存在标志已随 #859 删除）`, async () => {
    const fixture = await setup_fia(kojo, (f) => {
      f.store.set('flag:7', 0);
      f.store.set(`cflag:${CID}:201`, 9);
    });
    await emit(fixture, 'EVENTTRAIN');
    assert.equal(fixture.store.get('flag:7'), 2, '口上总开关从 0 补到 2');
    const written = fixture.var_writes.filter(
      (w) => /^flag:1\d\d$/.test(w.name) || /^exflag:10[34]$/.test(w.name),
    );
    assert.deepEqual(
      written,
      [],
      '口上存在标志不再写（FLAG:100-119 / EX_FLAG:103-104）',
    );
  });

  test(`${kojo.name}：EVENTTRAIN 初调教推进 CFLAG:201，人类与魔族分档`, async () => {
    const human = await setup_fia(kojo);
    await emit(human, 'EVENTTRAIN');
    assert.equal(human.store.get(`cflag:${CID}:201`), 1, '人类初调教推进到 1');
    assert.ok(
      human.text_lines().some((line) => line.includes('你是坏人吧')),
      '人类初调教台词',
    );

    const demon = await setup_fia(kojo, (f) =>
      f.store.set(`talent:${CID}:314`, 9),
    );
    await emit(demon, 'EVENTTRAIN');
    assert.equal(demon.store.get(`cflag:${CID}:201`), 1, '魔族初调教推进到 1');
    assert.equal(demon.store.get(`cflag:${CID}:370`), 1, '魔族化计数置 1');
  });

  test(`${kojo.name}：编号由素质决定（两套互斥地各自命中）`, async () => {
    const own = await setup_fia(kojo);
    const { get_kojo_num: own_num } = own.load_module('kojo/kojo-system');
    assert.equal(
      own_num(CID),
      kojo.key + 100,
      `${kojo.name}：本套素质 → 自己的编号`,
    );

    const other = await setup_fia(kojo, (f) => {
      f.store.delete(kojo.own_talent);
      f.store.set(kojo.other_talent, 1);
    });
    const { get_kojo_num: other_num } = other.load_module('kojo/kojo-system');
    assert.notEqual(
      other_num(CID),
      kojo.key + 100,
      `${kojo.name}：另一套素质不再命中本套（分发按编号走，不看素质自检）`,
    );
  });
}

test('EVENTTRAIN CFLAG:201 主状态机逐档推进到 2–9', async () => {
  const cases = [
    [1, 2, (f) => f.store.set(`mark:${CID}:2`, 1)],
    [2, 3, (f) => f.store.set(`mark:${CID}:2`, 2)],
    [3, 4, (f) => f.store.set(`mark:${CID}:2`, 3)],
    [4, 5, (f) => f.store.set(`talent:${CID}:76`, 1)],
    [
      5,
      6,
      (f) => {
        f.store.set(`talent:${CID}:314`, 9);
        f.store.set(`talent:${CID}:76`, 1);
      },
    ],
    [6, 7, (f) => f.store.set(`talent:${CID}:85`, 1)],
    [
      7,
      8,
      (f) => {
        f.store.set(`talent:${CID}:314`, 9);
        f.store.set(`talent:${CID}:85`, 1);
        f.store.set(`cflag:${CID}:370`, 1);
      },
    ],
    [8, 9, (f) => f.store.set(`talent:${CID}:9`, 1)],
  ];
  for (const [before, after, seed] of cases) {
    const fixture = await setup_fia(K19, (f) => {
      f.store.set(`cflag:${CID}:201`, before);
      f.store.set(`cflag:${CID}:650`, 0);
      seed(f);
    });
    await emit(fixture, 'EVENTTRAIN');
    assert.equal(
      fixture.store.get(`cflag:${CID}:201`),
      after,
      `初调教主状态机 ${before} → ${after}`,
    );
  }
});

for (const guard of [
  ['助手调教', (_f, flag) => ((flag.assi = 1), (flag.assiplay = 1))],
  ['口塞', (f) => f.store.set(`tequip:${CID}:45`, 1)],
  ['失神', (f) => f.store.set('tflag:899', 1)],
  ['兽奸', (f) => f.store.set(`tequip:${CID}:89`, 1)],
  ['触手', (f) => f.store.set(`tequip:${CID}:90`, 1)],
  ['崩坏', (f) => f.store.set(`talent:${CID}:9`, 1)],
]) {
  test(`KOJO_MESSAGE_COM 头部检查：${guard[0]}静默跳过`, async () => {
    const fixture = await setup_fia(K19, (f, flag) => {
      f.store.set(`cflag:${CID}:301`, 0);
      guard[1](f, flag);
    });
    await speak_k19(fixture);
    assert.deepEqual(fixture.text_lines(), [], `${guard[0]}检查无输出`);
    assert.equal(
      fixture.store.get(`cflag:${CID}:301`),
      0,
      `${guard[0]}检查不推进爱抚计数`,
    );
  });
}

test('KOJO_MESSAGE_COM 头部检查：死斗场转入专用口上', async () => {
  const fixture = await setup_fia(
    K19,
    (f) => {
      f.store.set(`tequip:${CID}:55`, 1);
      // BASE:1（气力）是引擎给声明列的缺省 0，colosseum_kojo_19 用 `<= 0`
      // 判「站都站不起来」——不置正数就会走那句而不是死斗场专用口上。
      f.store.set(`base:${CID}:1`, 100);
    },
    55,
  );
  await speak_k19(fixture);
  assert.ok(
    fixture.text_lines().some((line) => line.includes('死斗场')),
    '死斗场检查转入专用口上',
  );
});

test('SELECTCOM 0 爱抚首回合：输出并将 CFLAG:301 从 0 推进到 1', async () => {
  const fixture = await setup_fia(K19);
  await speak_k19(fixture);
  assert.equal(fixture.store.get(`cflag:${CID}:301`), 1, '爱抚计数推进到 1');
  assert.ok(fixture.text_lines().length > 0, '爱抚首回合有角色台词');
});

test('KOJO_MESSAGE_COM：全部 SELECTCOM 顶层分支的首回合状态可达', async () => {
  const cases = [
    [0, 301],
    [1, 302],
    [2, 303],
    [3, 304],
    [5, 306],
    [6, 307],
    [7, 308],
    [8, 309],
    [9, 310],
    [10, 311],
    [11, 312, 11, 1],
    [11, 372, 11, 0],
    [12, 313],
    [13, 314, 13, 1],
    [13, 374, 13, 0],
    [14, 315, 14, 1],
    [14, 375, 14, 0],
    [15, 316, 15, 1],
    [15, 376, 15, 0],
    [19, 320, 19, 1],
    [19, 379, 19, 0],
    [20, 321],
    [21, 322],
    [22, 323],
    [23, 324],
    [26, 327],
    [27, 328],
    [28, 329],
    [29, 337],
    [30, 331],
    [31, 332],
    [32, 333],
    [33, 334],
    [34, 335],
    [35, 336],
    [36, 337],
    [37, 338],
    [38, 339],
    [40, 341],
    [41, 342],
    [42, 343],
    [43, 344, 43, 1],
    [43, 380, 43, 0],
    [44, 345, 44, 1],
    [44, 385, 44, 0],
    [45, 346, 45, 1],
    [45, 386, 45, 0],
    [46, 347, 46, 1],
    [55, 356],
    [56, 357],
    [125, 361],
    [126, 362],
    [127, 363],
    [69, 364],
    [124, 365],
    [80, 381],
  ];
  for (const [selectcom, counter, tequip, equipped] of cases) {
    const fixture = await setup_fia(
      K19,
      (f) => {
        if (tequip) f.store.set(`tequip:${CID}:${tequip}`, equipped);
      },
      selectcom,
    );
    await speak_k19(fixture);
    assert.equal(
      fixture.store.get(`cflag:${CID}:${counter}`),
      1,
      `SELECTCOM ${selectcom}${tequip ? ` TEQUIP:${tequip}=${equipped}` : ''} 首回合推进 CFLAG:${counter}`,
    );
  }
});

test('KOJO_MESSAGE_COM：全部可达计数器至少推进一个后续档', async () => {
  const cases = [
    [0, 301, 2],
    [1, 302, 2],
    [2, 303, 2],
    [3, 304, 2],
    [5, 306, 2],
    [6, 307, 2],
    [7, 308, 2],
    [8, 309, 2],
    [9, 310, 2],
    [10, 311, 2],
    [11, 312, 2, 11, 1],
    [11, 372, 3, 11, 0, 85],
    [12, 313, 2],
    [13, 314, 2, 13, 1],
    [13, 374, 3, 13, 0, 85],
    [14, 315, 2, 14, 1],
    [14, 375, 2, 14, 0, 85],
    [15, 316, 2, 15, 1],
    [15, 376, 2, 15, 0, 85],
    [19, 320, 2, 19, 1],
    [19, 379, 3, 19, 0, 85],
    [20, 321, 2],
    [21, 322, 2],
    [22, 323, 2],
    [23, 324, 2],
    [26, 327, 2],
    [27, 328, 2],
    [28, 329, 2],
    [29, 337, 2],
    [30, 331, 2],
    [31, 332, 2],
    [32, 333, 2],
    [33, 334, 2],
    [34, 335, 2],
    [35, 336, 2],
    [36, 337, 2],
    [37, 338, 2],
    [38, 339, 2],
    [40, 341, 2],
    [41, 342, 2],
    [42, 343, 2],
    [43, 344, 2, 43, 1],
    [43, 380, 2, 43, 0, 85],
    [44, 345, 2, 44, 1],
    [44, 385, 2, 44, 0, 85],
    [45, 346, 2, 45, 1],
    [45, 386, 2, 45, 0, 85],
    [46, 347, 2, 46, 1],
    [55, 356, 2, 55, 0],
    [56, 357, 1, 55, 0],
    [125, 361, 2],
    [126, 362, 2],
    [127, 363, 2],
    [69, 364, 2],
    [124, 365, 2],
    [80, 381, 2],
  ];
  for (const [
    selectcom,
    counter,
    expected,
    tequip,
    equipped,
    talent,
  ] of cases) {
    const fixture = await setup_fia(
      K19,
      (f) => {
        f.store.set(`cflag:${CID}:${counter}`, 1);
        if (tequip) f.store.set(`tequip:${CID}:${tequip}`, equipped);
        if (talent) f.store.set(`talent:${CID}:${talent}`, 1);
      },
      selectcom,
    );
    await speak_k19(fixture);
    assert.equal(
      fixture.store.get(`cflag:${CID}:${counter}`),
      expected,
      `SELECTCOM ${selectcom}${tequip ? ` TEQUIP:${tequip}=${equipped}` : ''} 后续档推进 CFLAG:${counter}=${expected}`,
    );
  }
});

test('SELECTCOM 123 无口上分支：不输出也不推进 CFLAG:360', async () => {
  for (const kojo of FIA_KOJOS) {
    const fixture = await setup_fia(kojo, undefined, 123);
    await speak_fia(fixture, kojo);
    assert.deepEqual(
      fixture.text_lines(),
      [],
      `${kojo.name} SELECTCOM 123 无输出`,
    );
    assert.equal(
      fixture.store.get(`cflag:${CID}:360`),
      undefined,
      `${kojo.name} SELECTCOM 123 不推进 CFLAG:360`,
    );
  }
});

test('PALAMCNG：润滑首超、四类 NOWEX 首次绝顶分别推进状态', async () => {
  const fixture = await setup_fia(K19, (f) => {
    for (const index of [3, 5, 8, 10])
      f.store.set(`palam:${CID}:${index}`, 600);
    f.store.set('tflag:3', 1);
    for (const index of [0, 1, 2, 3]) f.store.set(`nowex:${CID}:${index}`, 1);
  });
  await palam_k19();
  for (const [index, label] of [
    [221, '首次润滑'],
    [222, '首次欲情'],
    [223, '首次耻情'],
    [224, '首次恐怖'],
    [225, '首次C绝顶'],
    [226, '首次V绝顶'],
    [227, '首次A绝顶'],
    [228, '首次B绝顶'],
  ]) {
    assert.equal(fixture.store.get(`cflag:${CID}:${index}`), 1, `${label}推进`);
  }
  assert.equal(fixture.store.get(`cflag:${CID}:229`), 1, '处女丧失推进');
});

test('MARKCNG：苦痛、快乐、屈服、反抗刻印首超分别推进', async () => {
  const fixture = await setup_fia(K19, (f) => {
    for (const index of [21, 22, 23, 24]) f.store.set(`tflag:${index}`, 3);
  });
  await mark_k19();
  for (const [index, label] of [
    [297, '苦痛刻印'],
    [298, '快乐刻印'],
    [299, '屈服刻印'],
    [300, '反抗刻印'],
  ]) {
    assert.equal(
      fixture.store.get(`cflag:${CID}:${index}`),
      1,
      `${label}首超推进`,
    );
  }
});

test('SELF_KOJO 读取参数对象的 Q 并在结束时清 TFLAG:13', async () => {
  const fixture = await setup_fia(K19, (f, era_flag) => {
    join_slave_chara(f, 1, '助手');
    era_flag.assi = 1;
    f.store.set('tflag:13', 1);
  });
  const after = fixture.load_module('event/event-aftertrain');
  fixture.store.set(`abl:${CID}:0`, 3);
  fixture.store.set(`abl:${CID}:11`, 2);
  fixture.store.set(`abl:${CID}:31`, 2);
  fixture.store.set(`abl:${CID}:22`, 4);
  fixture.store.set(`base:${CID}:0`, 1000);
  await after.aftertrain_masturbation_check(0, 1, () => 2);
  assert.equal(fixture.store.get('tflag:13'), 0, 'SELF_KOJO 清 TFLAG:13');
  assert.ok(fixture.text_lines().length > 0, 'SELF_KOJO Q==1 有输出');
});

test('SELF_KOJO 各阶段推进 CFLAG:261–265 与 271–274', async () => {
  for (const [phase, counter] of [
    [1, 261],
    [2, 262],
    [3, 263],
    [4, 264],
    [5, 265],
    [11, 271],
    [12, 272],
    [13, 273],
    [14, 274],
  ]) {
    const fixture = await setup_fia(K19, (f) => f.store.set('tflag:13', phase));
    await self_k19();
    assert.equal(
      fixture.store.get(`cflag:${CID}:${counter}`),
      1,
      `SELF_KOJO TFLAG:13=${phase} 推进 CFLAG:${counter}`,
    );
    assert.equal(
      fixture.store.get('tflag:13'),
      0,
      `SELF_KOJO ${phase} 后清 TFLAG:13`,
    );
  }
});

test('自己扒开二次各档推进 CFLAG:308 自身，不再碰胸爱抚 306', async () => {
  const cases = [
    ['淫乱', (f) => f.store.set(`talent:${CID}:76`, 1), 5],
    ['爱慕', (f) => f.store.set(`talent:${CID}:85`, 1), 4],
    ['ABL:17>=3', (f) => f.store.set(`abl:${CID}:17`, 3), 3],
    ['无素质保底', () => {}, 2],
  ];
  for (const kojo of FIA_KOJOS) {
    for (const [name, seed, expected] of cases) {
      const fixture = await setup_fia(
        kojo,
        (f) => {
          f.store.set(`cflag:${CID}:308`, 1);
          seed(f);
        },
        7,
      );
      await speak_fia(fixture, kojo);
      assert.equal(
        fixture.store.get(`cflag:${CID}:308`),
        expected,
        `${kojo.name} ${name}档推进 CFLAG:308=${expected}`,
      );
      assert.equal(
        fixture.store.get(`cflag:${CID}:306`) || 0,
        0,
        `${kojo.name} ${name}档不写胸爱抚 CFLAG:306`,
      );
    }

    const guard_fixture = await setup_fia(
      kojo,
      (f) => {
        f.store.set('flag:7', 1); // 关掉总开关旁路，让条件真正生效
        f.store.set(`cflag:${CID}:308`, 1);
        f.store.set(`cflag:${CID}:306`, 6); // 干扰项：胸爱抚计数偏高
      },
      7,
    );
    await speak_fia(guard_fixture, kojo);
    assert.equal(
      guard_fixture.store.get(`cflag:${CID}:308`),
      2,
      `${kojo.name} 保底条件读 308 自身：306=6 不影响命中`,
    );
  }
});

test('MUSEUM 口上不按博物馆口上编号分派：固定低头正文，爱慕加印求慰台词', async () => {
  const plea =
    '「如，如果这样能取悦魔王大人的话……就算要死也……没，没什么……好，好怕的……呢……」';
  const bowed =
    '菲娅深深的低下了头，小小的身体颤抖个不停，努力的不让眼泪流下来。';
  for (const kojo of FIA_KOJOS) {
    for (const [love, stage] of [
      [0, 0],
      [0, 9],
      [1, 0],
      [1, 9],
    ]) {
      const fixture = await setup_fia(kojo, (f) => {
        if (love) f.store.set(`talent:${CID}:85`, 1);
      });
      const era_tflag = fixture.load_module('era-utils/era-tflag');
      era_tflag.set(500, stage);
      const { museum_koujo_family } = require('./helpers/kojo-families');
      await museum_koujo_family.call(kojo.key, { args: [] });
      assert.deepEqual(
        fixture.text_lines(),
        love ? [plea, bowed] : [bowed],
        `${kojo.name} TALENT:85=${love}、博物馆口上=${stage}：输出固定`,
      );
    }
  }
});

test('非调教族：NTR、处刑与语尾均注册并执行关键状态', async () => {
  for (const kojo of FIA_KOJOS) {
    const fixture = await setup_fia(kojo);
    await require('./helpers/kojo-families').ntr_koujo_family.call(kojo.key, {
      args: [1],
    });
    assert.equal(
      fixture.store.get(`cflag:${CID}:650`),
      1,
      `${kojo.name} NTR 再捕获状态推进`,
    );
    assert.equal(
      fixture.store.get(`cflag:${CID}:651`),
      1,
      `${kojo.name} NTR P==1 状态推进`,
    );

    const era_tflag = fixture.load_module('era-utils/era-tflag');
    era_tflag.set(16, 4);
    await require('./helpers/kojo-families').exucution_koujo_family.call(
      kojo.key,
      { args: [] },
    );
    const before = fixture.text_lines().length;
    const gobi_text =
      await require('./helpers/kojo-families').gobi_koujo_family.call(
        kojo.key,
        {
          args: [1, () => 0],
        },
      );
    assert.equal(gobi_text, '，诶嘿嘿～♪', `${kojo.name} 语尾返回文字（#570）`);
    assert.equal(
      fixture.text_lines().length,
      before,
      `${kojo.name} 语尾真身不打印（行内拼接由调用方做）`,
    );
  }
});

// —— #625：同一行输出被拆成多条 era.print 的合并点 ——

test('#625 交谈·自我介绍：名字与后续是同一行（两处 × ABL:31 两档）', async () => {
  // 首次段（PRINTFORM + SIF ABL:31 >= 3 只护这一段 + PRINTFORMW 收行）
  // 与二次以后的同型行各是一整行；
  // 曾各拆成三条 era.print（#625）
  const cases = [
    [0, 0],
    [0, 3],
    [1, 0],
    [1, 3],
  ];
  for (const kojo of FIA_KOJOS) {
    for (const [talked, abl31] of cases) {
      const fixture = await setup_fia(
        kojo,
        (f) => {
          f.store.set(`tequip:${CID}:53`, 1); // 摄影中
          f.store.set(`abl:${CID}:17`, 5); // 的 (TALENT:89 || ABL:17 >= 5)
          f.store.set(`abl:${CID}:31`, abl31);
          if (talked) {
            f.load_module('era-utils/era-chara').get(CID).cflag.set(357, 1); // 二次以后
          }
        },
        56,
      );
      await speak_fia(fixture, kojo);
      const merged = fixture.text_lines().find((l) => l.startsWith('于是'));
      assert.ok(
        merged,
        `${kojo.name} 交谈${talked ? '二次' : '首次'}：自我介绍必须出声`,
      );
      assert.ok(
        merged.endsWith('之类的介绍了出来……') &&
          (abl31 >= 3
            ? merged ===
              '于是菲娅将自己的名字、喜欢的H的方式还有手淫时妄想的内容之类的介绍了出来……'
            : merged ===
              '于是菲娅将自己的名字、喜欢的H的方式之类的介绍了出来……'),
        `${kojo.name} 交谈${talked ? '二次' : '首次'}（ABL:31==${abl31}）：名字段与后文落在同一行（#625）`,
      );
    }
  }
});

test('#625 交谈·压抑着呼吸声：工具档与前后文同一行（两处 × 两档）', async () => {
  // 两处工具档段（无 ELSE，两档都不满足时中间为空）
  // 各是一整行，末行 PRINTFORML 收行；曾各拆成
  // 四条 era.print（#625）。PLAYER 前缀行之后的那一处，
  // 行首要带前缀
  const cases = [
    { talked: 0, tequip: 11, prefix: '' },
    { talked: 0, tequip: 44, prefix: '' },
    { talked: 0, tequip: 0, prefix: '' }, // 两档都不满足 → 中间为空串
    { talked: 1, tequip: 11, prefix: '你' },
    { talked: 1, tequip: 44, prefix: '你' },
    { talked: 1, tequip: 0, prefix: '你' },
  ];
  for (const kojo of FIA_KOJOS) {
    for (const { talked, tequip, prefix } of cases) {
      const fixture = await setup_fia(
        kojo,
        (f) => {
          f.store.set(`palam:${CID}:5`, 10000); // >= PALAMLV[4]
          f.store.set(`palam:${CID}:4`, 10000);
          if (tequip) {
            f.store.set(`tequip:${CID}:${tequip}`, 1);
          }
          if (talked) {
            f.load_module('era-utils/era-chara').get(CID).cflag.set(357, 1);
          }
        },
        56,
      );
      await speak_fia(fixture, kojo);
      const word = tequip === 11 ? '快乐的' : tequip === 44 ? '痛苦的' : '';
      assert.deepEqual(
        fixture.text_lines(),
        [`${prefix}菲娅一边压抑着${word}呼吸声，一边努力回应着你……`],
        `${kojo.name} 交谈${talked ? '二次' : '首次'}（${word || '空'}档）：工具档与前后文落在同一行（#625）`,
      );
    }
  }
});

test('#625 交谈·PLAYER 前缀行与各互斥尾段同属一行', async () => {
  // PLAYER 前缀 `PRINTFORM %SAVESTR:PLAYER%` 不换行，随后的 IF/ELSEIF 各支
  // 用自己的 PRINTFORML 收行——整条链每一支都是「前缀 + 尾段」的一行。
  // 曾把前缀单独打成一行（#625）。各支各断言整行
  const cases = [
    {
      name: ':4442 爱慕+插着不拔',
      seed: (f) => {
        f.store.set(`palam:${CID}:5`, 10000);
        f.store.set(`talent:${CID}:85`, 1);
        f.load_module('era-utils/era-tflag').set(60, 1);
      },
      line: '你菲娅一边与你说着话，一边对着你露出了重要的地方。',
    },
    {
      name: ':4444 淫乱+插着不拔',
      seed: (f) => {
        f.store.set(`palam:${CID}:5`, 10000);
        f.store.set(`talent:${CID}:76`, 1);
        f.load_module('era-utils/era-tflag').set(60, 1);
      },
      line: '你菲娅开心的朝着你撒着娇，对着你说着色色的话语。',
    },
    {
      name: ':4455 淫乱（无插着不拔、欲情低）',
      seed: (f) => f.store.set(`talent:${CID}:76`, 1),
      line: '你菲娅一边这么说着，一边对着你露出了重要的地方。',
    },
    {
      name: ':4458 欲情LV4 但欲情5 未达标',
      seed: (f) => f.store.set(`palam:${CID}:4`, 10000),
      line: '你菲娅开心的朝着你撒着娇，说着色色的话语。',
    },
    {
      name: ':4461 技巧Lv3',
      seed: (f) => f.store.set(`abl:${CID}:10`, 3),
      line: '你菲娅大口大口的喘着气，小小的身体因为快感而像触电一样痉挛个不停。',
    },
    {
      name: ':4464 都不满足',
      seed: () => {},
      line: '你菲娅乖巧的低着头听着。',
    },
  ];
  for (const kojo of FIA_KOJOS) {
    for (const { name, seed, line } of cases) {
      const fixture = await setup_fia(
        kojo,
        (f) => {
          seed(f);
          f.load_module('era-utils/era-chara').get(CID).cflag.set(357, 1);
        },
        56,
      );
      await speak_fia(fixture, kojo);
      assert.ok(
        fixture.text_lines().includes(line),
        `${kojo.name} ${name}：PLAYER 前缀与尾段落在同一行（#625）`,
      );
    }
  }
});

test('#625 COLOSSEUM_KOJO_19：SC31/21/27 武器名与前后文同一行（三种 selectcom × 三档）', async () => {
  // 三处武器名行（SC31/21/27）
  // 各是一整行（无后缀 PRINT 不换行，末行 PRINTFORMW 收行），
  // 曾把每行拆成四条 era.print（#625）。助手分支在 KOJO_MESSAGE_COM 的
  // ASSI 检查之后、运行时不带助手才可达，直接调真身覆盖（同 K2/K4/K903）。
  // K904 继承同一个本体（#858），两套口上共用这一具真身，因此只驱动一次。
  const cases = [
    {
      selectcom: 31,
      quote: '「啊唔…我、我会好好舔的…不要做很痛的事……嗯咕……」',
      head: '玛奥因为',
      tail: '被菲娅含住而露出了快乐的的表情……',
      weapon_penis: '阴茎',
    },
    {
      selectcom: 21,
      quote: '「不要不要…太过分了…不要了啊…啊啊！」',
      head: '玛奥一边听着悲鸣，一边用',
      tail: '毫不留情的继续蹂躏着菲娅的腔内……',
      weapon_penis: '肉棒',
    },
    {
      selectcom: 27,
      quote: '「不要不要…不是插进哪里啊…不要了啊…啊啊！」',
      head: '玛奥一边听着悲鸣，一边用',
      tail: '毫不留情的继续蹂躏着菲娅的肛门……',
      weapon_penis: '肉棒',
    },
  ];
  for (const { selectcom, quote, head, tail, weapon_penis } of cases) {
    const tiers = [
      { weapon: weapon_penis, seed: (f) => f.store.set('talent:17:121', 1) },
      { weapon: '假阴茎', seed: (f) => f.store.set('item:hold:4', 1) },
      { weapon: '', seed: undefined },
    ];
    for (const { weapon, seed } of tiers) {
      const fixture = await setup_fia(
        K19,
        (f, era_flag) => {
          join_slave_chara(f, 17, '玛奥');
          f.store.set(`tequip:${CID}:55`, 1); // 死斗场
          era_flag.assi = 17;
          era_flag.assiplay = 1;
          if (seed) {
            seed(f);
          }
        },
        selectcom,
      );
      const { colosseum_kojo_19 } = fixture.load_module('kojo/kojo-k19-fia');
      await colosseum_kojo_19();
      assert.ok(
        fixture.text_lines().includes(quote),
        `selectcom ${selectcom}：开场白仍在`,
      );
      assert.ok(
        fixture.text_lines().includes(`${head}${weapon}${tail}`),
        `selectcom ${selectcom}（武器档「${weapon}」）：武器名与前后文落在同一行（#625）`,
      );
    }
  }
});

test('#625 GOHOUBI_REQUEST：空首尾夹着的兽名单独成行（CFLAG:504 三档）', async () => {
  // 兽名段（PRINTFORM 空串 + IF/ELSEIF 三档 + PRINTFORMW 空串）是一整行，
  // 内容只有兽名；曾拆成三条 era.print（前后两条还是空行）（#625）
  const cases = [
    [1, '犬'],
    [2, '豚'],
    [3, '马'],
  ];
  for (const kojo of FIA_KOJOS) {
    for (const [req, beast] of cases) {
      const fixture = await setup_fia(kojo, (f) => {
        f.load_module('era-utils/era-chara').get(CID).cflag.set(504, req);
      });
      const {
        gohoubi_request_koujo_family,
      } = require('./helpers/kojo-families');
      await gohoubi_request_koujo_family.call(kojo.key, { args: [CID] });
      assert.deepEqual(
        fixture.text_lines(),
        [beast],
        `${kojo.name} CFLAG:504==${req}：空首尾不再各占一行（#625）`,
      );
    }
  }
});

// —— #688：SELECTCOM 30 手淫「侍奉精神Lv3以上」档不再要求爱慕 ——

test('SELECTCOM 30 手淫：侍奉精神Lv3以上档不再要求爱慕（#688），口上开关关闭时在 CFLAG:331=2 命中推进到 3', async () => {
  for (const kojo of FIA_KOJOS) {
    const fixture = await setup_fia(
      kojo,
      (f) => {
        f.store.set('flag:7', 0); // 口上开关关闭，档推进上限生效
        f.store.set(`cflag:${CID}:331`, 2);
        f.store.set(`abl:${CID}:16`, 3);
      },
      30,
    );
    await speak_fia(fixture, kojo);
    assert.deepEqual(fixture.text_lines(), [
      '「主人的兴趣……真是奇怪呢……」',
      '虽然对H的事情还不是特别理解，但是菲娅还是乖乖的照做了。',
      '「这样子……会舒服吗……？」',
    ]);
    assert.equal(
      fixture.store.get(`cflag:${CID}:331`),
      3,
      `${kojo.name} CFLAG:331 推进到 3`,
    );
  }
});

// —— #688：肛珠五档档位误写尻穴狂，按同型模板改回肛门感觉 ——

test('SELECTCOM 19 肛珠：五档档位不再要求尻穴狂（#688），口上开关关闭时在 CFLAG:320=4 命中推进到 5', async () => {
  for (const kojo of FIA_KOJOS) {
    const fixture = await setup_fia(
      kojo,
      (f) => {
        f.store.set('flag:7', 0); // 口上开关关闭，档推进上限生效
        f.store.set(`tequip:${CID}:19`, 1); // 肛珠已插入
        f.store.set(`cflag:${CID}:320`, 4);
        f.store.set(`talent:${CID}:85`, 1);
        f.store.set(`abl:${CID}:3`, 3);
      },
      19,
    );
    await speak_fia(fixture, kojo);
    assert.deepEqual(fixture.text_lines(), [
      '「呼啊啊……主人……请……更多的……呜……玩弄……我吧……」',
      '菲娅红着脸用纤细的小手分开菊穴，感受着肛珠被一颗一颗塞进去的异样的快感。',
    ]);
    assert.equal(
      fixture.store.get(`cflag:${CID}:320`),
      5,
      `${kojo.name} CFLAG:320 推进到 5`,
    );
  }
});

// —— #688：SELF_KOJO 调教后自慰「尻穴狂」档不再叠加淫乱要求 ——

test('SELF_KOJO 调教后自慰：尻穴狂档（TALENT:77）不再叠加淫乱要求（#688），口上开关关闭时在 CFLAG:261=4（本档上限）命中推进到 4', async () => {
  for (const kojo of FIA_KOJOS) {
    const fixture = await setup_fia(kojo, (f) => {
      f.store.set('tflag:13', 1); // 初吻与自我口上 === 1 → 调教后自慰段
      f.store.set('flag:7', 0); // 口上开关关闭，档推进上限生效
      f.store.set(`cflag:${CID}:261`, 4); // 推进值取在本档上限
      f.store.set(`talent:${CID}:77`, 1); // 尻穴狂
    });
    const { self_kojo_family } = require('./helpers/kojo-families');
    await self_kojo_family.call(kojo.key, { args: [] });
    assert.deepEqual(fixture.text_lines(), [
      '「主人……想被主人……疼爱后面……想和主人……更加的……亲热……」',
      '菲娅轻弄着雏菊，朝你撒着娇。',
      '「主人……哈啊……主人…………❤」',
    ]);
    assert.equal(
      fixture.store.get(`cflag:${CID}:261`),
      4,
      `${kojo.name} CFLAG:261 推进到 4`,
    );
  }
});
