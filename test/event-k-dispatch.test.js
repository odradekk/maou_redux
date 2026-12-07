/**
 * 口上分发表的行为测试（issue #403，N19 段 4）。
 *
 * 表在 ere/kojo/kojo-system.js 的 EVENT_K_DISPATCH_TABLE（分片在
 *
 * 缝 = test/helpers/era-fixture.js（全项目唯一注入点）。覆盖：
 *   - 21 条派发的编号换算（性格素质 160-179 → LOCAL 100-119 → 分发键
 *     LOCAL - 100；EX_TALENT 101-800 → LOCAL 1001-1700 → 键 901-1600）；
 *   - 各入口的检查集与目标语义逐条驱动（有无 FLAG:7 检查、有无存在判定）；
 *   - 缺席语义：未命中一律静默（TRYCALL 落空；#565 返工统一）——逐条钉住；
 *   - ATTACK_KOUJO_B（调用方在侵略域、尚未移植）；
 *   - #860：七处入口不再临时改写 TARGET——迷宫四入口把目标装进参数对象
 *     （ctx.target），奖惩三入口传 cid 实参；cid 缺省侧吃当前 TARGET、
 *     合法 0 侧按它自己，两界都钉住；
 *   - 分发窗口（in_kojo_window）与键偏移：本地可达格在这里、边界格与窗口
 *     谓词本身在 test/kojo-system.test.js、ravish 站点另有逐点扫描；
 *   - DispatchFamily 族名全库唯一（#403 实测的缺陷形式：同名两实例，
 *     一边注册一边分发，玩家侧静默失声）。
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const { create_era_fixture } = require('./helpers/era-fixture');
const { join_slave_chara, preset_chara_0 } = require('./helpers/chara');

const REPO = path.resolve(__dirname, '..');
const KOJO_DIR = path.join(REPO, 'ere', 'kojo');

/**
 * 世界底座：玛奥（17）入列、口上总开关开、无性格素质（由各用例自行 seed）。
 * 目标角色号固定 17（join_slave_chara 的预置形状），需要时用参数换。
 */
function setup_kojo(cid = 17) {
  const fixture = create_era_fixture();
  preset_chara_0(fixture);
  fixture.era.addCharacter(0);
  join_slave_chara(fixture, cid, '玛奥');
  const era_flag = fixture.load_module('era-utils/era-flag');
  era_flag.target = cid;
  era_flag.player = 0;
  era_flag.assi = -1;
  era_flag.assiplay = 0;
  era_flag.selectcom = 0;
  fixture.store.set('flag:7', 2);
  return fixture;
}

/** 性格素质 163（高貴）→ LOCAL 103 → 分发键 3；存在标志 FLAG:103。 */
function seed_noble(fixture, cid = 17) {
  fixture.store.set(`talent:${cid}:163`, 1);
  fixture.store.set('flag:103', 1);
}

/** EX 口上 EX_TALENT:102 → LOCAL 1002 → 键 902；存在标志 EX_FLAG:102。 */
function seed_ex(fixture, cid = 17) {
  fixture.store.set(`ex_talent:${cid}:102`, 1);
  fixture.store.set('exflag:102', 1);
}

/** 确定性随机源：恒 0（不读上界——上界另有专测，见各 file 的 RAND 断言）。 */
const always = () => 0;

/** 探针 handler：记录收到的实参，返回 0（TRYCALL 不读返回值）。 */
function probe(sink) {
  return async (...args) => {
    sink.push(args);
    return 0;
  };
}

// —— ATTACK_KOUJO_B ——

test('ATTACK_KOUJO_B：目标经参数对象传给钩子、TARGET 不被改写', async () => {
  const fixture = setup_kojo();
  seed_noble(fixture); // 高貴 163 → LOCAL 103 → 键 3
  const era_flag = fixture.load_module('era-utils/era-flag');
  const { attack_koujo_b, dungeon_attack_family } = kojo_system(fixture);
  const seen = [];
  dungeon_attack_family.register(3, async (...args) => {
    seen.push(args);
    return 0;
  });
  const rand = always;

  era_flag.target = 5; // 调用前的 TARGET（另一角色）
  assert.equal(await attack_koujo_b(17, rand), 0);
  assert.deepEqual(
    seen,
    [[{ target: 17 }, rand]],
    '目标角色以参数对象交给钩子（同族两入口一致），随机源透传',
  );
  assert.equal(
    era_flag.target,
    5,
    'TARGET 不再是调用期临时量：返回后仍是调用前的值',
  );
});

test('ATTACK_KOUJO_B：缺席目标静默（TRYCALLFORM 落空，#565 返工）', async () => {
  const fixture = setup_kojo();
  seed_noble(fixture); // 高貴 163 → 键 3，不注册 handler
  const { attack_koujo_b } = kojo_system(fixture);
  await attack_koujo_b(17, always);
  assert.deepEqual(
    fixture.text_lines(),
    [],
    '未命中静默（TRYCALLFORM 落空；真缺口由 kojo-family-coverage 的集合比对拦）',
  );
});

// —— KOJO_MESSAGE_PALAMCNG ——

test('KOJO_MESSAGE_PALAMCNG：存在判定的 EX_FLAG 分支——EX 口上不被普通 FLAG 拦掉', async () => {
  const fixture = setup_kojo();
  seed_ex(fixture); // LOCAL 1002；存在标志是 EX_FLAG:102，FLAG:1002 不在册
  const { kojo_message_palamcng, kojo_message_palamcng_family } =
    kojo_system(fixture);
  const seen = [];
  kojo_message_palamcng_family.register(902, probe(seen));
  const rand = always;

  assert.equal(await kojo_message_palamcng(rand), 0);
  assert.deepEqual(
    seen,
    [[rand]],
    'FLAG:1002 == 0 但 EX_FLAG:102 == 1 → 照常分发',
  );
});

test('KOJO_MESSAGE_MARKCNG：无存在判定（存在判定行是注释态）→ FLAG:LOCAL == 0 也派发', async () => {
  const fixture = setup_kojo();
  fixture.store.set('talent:17:163', 1); // FLAG:103 特意不置
  const { kojo_message_markcng, kojo_message_markcng_family } =
    kojo_system(fixture);
  const seen = [];
  kojo_message_markcng_family.register(3, probe(seen));
  const rand = always;
  await kojo_message_markcng(rand);
  assert.deepEqual(seen, [[rand]], '没有存在判定这道闸（该行是注释态）');
});

// —— GOHOUBI_REQUEST_KOUJO ——

test('GOHOUBI_REQUEST_KOUJO：签名 (cid) 由 #397 冻结，目标经 cid 实参分发（#403/#860）', async () => {
  const fixture = setup_kojo();
  seed_noble(fixture);
  const era_flag = fixture.load_module('era-utils/era-flag');
  const { gohoubi_request_koujo } = fixture.load_module(
    'kojo/kojo-dungeon-after',
  );
  const { gohoubi_request_koujo_family } = require('./helpers/kojo-families');
  assert.equal(
    gohoubi_request_koujo.length,
    1,
    '签名仍是 #397 冻结的单参 cid（#403 只换函数体）',
  );

  const seen = [];
  gohoubi_request_koujo_family.register(3, async (...args) => {
    seen.push(args);
    return 0;
  });
  era_flag.target = 5; // 调用前的 TARGET（另一角色，验不改写）
  assert.equal(await gohoubi_request_koujo(17), 0);
  assert.deepEqual(seen, [[17]], 'K 侧收 cid（K7 直接用它读 CFLAG:504）');
  assert.equal(era_flag.target, 5, 'TARGET 不动（目标经 cid 参数传递）');
});

test('GOHOUBI_REQUEST_KOUJO：缺席目标静默（TRYCALLFORM 落空，#565 返工）', async () => {
  const fixture = setup_kojo(); // 无性格素质 → 键 -1
  const { gohoubi_request_koujo } = fixture.load_module(
    'kojo/kojo-dungeon-after',
  );
  assert.equal(await gohoubi_request_koujo(17), 0);
  assert.deepEqual(
    fixture.text_lines(),
    [],
    '未命中静默（「原 dispatch 恒空转不许静默吞掉」的旧占位语义随 #565 返工取消；真缺口由 kojo-family-coverage 拦）',
  );
});

// —— 处刑首五族与迷宫凌辱两族 ——

// 入口 → 族。五族同构：LOCAL = GET_KOJO_NUM() → 检查 →
// TRYCALLFORM <族>_K{LOCAL - 100}。
// 入口在 kojo-system.js（#403 从五个事件模块的内联块整合，行为不变）。
const EXECUTION_DISPATCH = [
  ['EXUCUTION_KOUJO', 'exucution_koujo'],
  ['MUSEUM_KOUJO', 'museum_koujo'],
  ['BANISHMENT_KOUJO', 'banishment_koujo'],
  ['PUBLIC_EXUCUTION_KOUJO', 'public_exucution_koujo'],
  ['GROTESQUE_KOUJO', 'grotesque_koujo'],
];

test('处刑首五族：分发到 <族>_K{LOCAL-100}、处分编号透传、不改写 TARGET（这五处不设 TARGET）', async () => {
  for (const [label, entry] of EXECUTION_DISPATCH) {
    const fixture = setup_kojo();
    seed_noble(fixture); // 高貴 163 → LOCAL 103 → 键 3
    const era_flag = fixture.load_module('era-utils/era-flag');
    const kojo = kojo_system(fixture);
    const seen = [];
    fam(`${entry}_family`).register(3, async (...args) => {
      seen.push(args);
      return 0;
    });

    era_flag.target = 5;
    assert.equal(await kojo[entry](17, 42), 0, label);
    assert.deepEqual(seen, [[42]], `${label}：handler 收处分编号`);
    assert.equal(era_flag.target, 5, `${label}：TARGET 不动`);
  }
});

test('处刑首五族：K0（键 0）与其余键收同一个处分编号', async () => {
  for (const [label, entry] of EXECUTION_DISPATCH) {
    const fixture = setup_kojo();
    fixture.store.set('talent:17:160', 1); // 慈愛 → LOCAL 100 → 键 0
    const kojo = kojo_system(fixture);
    const rand = always;
    const seen = [];
    fam(`${entry}_family`).register(0, async (...args) => {
      seen.push(args);
      return 0;
    });

    await kojo[entry](17, 42, rand);
    assert.deepEqual(seen, [[42]], `${label}：K0 收展品/处刑编号`);
  }
});

test('处刑首五族：无性格编号（键 -1）→ 静默（TRYCALL 落空）', async () => {
  for (const [label, entry] of EXECUTION_DISPATCH) {
    const fixture = setup_kojo();
    const kojo = kojo_system(fixture);
    const seen = [];
    fam(`${entry}_family`).register(3, probe(seen));
    await kojo[entry](17, 42, always);
    assert.deepEqual(seen, [], label);
    assert.deepEqual(fixture.text_lines(), [], `${label}：静默`);
  }
});

test('DUNGEON_RYOUZYOKU/DUNGEON_RYOUZYOKU_AFTER：读当前 TARGET 分发、无参、不改写 TARGET', async () => {
  const fixture = setup_kojo();
  seed_noble(fixture);
  const era_flag = fixture.load_module('era-utils/era-flag');
  const ravish = fixture.load_module('kojo/kojo-dungeon-ravish');
  const seen_before = [];
  const seen_after = [];
  require('./helpers/kojo-families').ryouzyoku_kojo_family.register(
    3,
    probe(seen_before),
  );
  require('./helpers/kojo-families').ryouzyoku_after_kojo_family.register(
    3,
    probe(seen_after),
  );

  era_flag.target = 17;
  assert.equal(await ravish.dungeon_ryouzyoku(), 0);
  assert.equal(await ravish.dungeon_ryouzyoku_after(), 0);
  assert.deepEqual(seen_before, [[]], 'GET_KOJO_NUM() 走当前 TARGET');
  assert.deepEqual(seen_after, [[]]);
  assert.equal(era_flag.target, 17, 'TARGET 由调用方（分派前置）管');
});

test('迷宫凌辱两族：无性格编号时静默（TRYCALL 落空）', async () => {
  const fixture = setup_kojo();
  const ravish = fixture.load_module('kojo/kojo-dungeon-ravish');
  const seen = [];
  require('./helpers/kojo-families').ryouzyoku_kojo_family.register(
    3,
    probe(seen),
  );
  await ravish.dungeon_ryouzyoku();
  assert.deepEqual(seen, []);
  assert.deepEqual(fixture.text_lines(), []);
});

// —— 21 条分发表（EVENT_K_DISPATCH_TABLE）——
/** 读分发表（独立夹具加载一次；表是纯数据，后续夹具重建不影响它）。 */
function table_rows() {
  return create_era_fixture().load_module('kojo/kojo-system')
    .EVENT_K_DISPATCH_TABLE;
}

/**
 * kojo-system 的入口 + 测试用的族形对象（#859：族已删，族形对象在 helpers 里）。
 * 用例大量按「入口 + 同名族」一起解构，这里保留那种取法。
 * @param {object} fixture 夹具
 * @returns {object} 合并后的对象
 */
function kojo_system(fixture) {
  return {
    ...fixture.load_module('kojo/kojo-system'),
    ...require('./helpers/kojo-families'),
  };
}

/**
 * #859：分发族删除后，探针注册改为「取出与已删族同形的对象再 register」
 * （test/helpers/kojo-families.js）。名字仍是 `<钩子>_family`。
 * @param {string} name 族名
 * @returns {object} 族形对象
 */
function fam(name) {
  return require('./helpers/kojo-families')[name];
}

/** 实参名 → 取值（驱动方上下文）。 */
function arg_value(name, ctx, row) {
  switch (name) {
    case 'cid':
      return ctx.cid;
    case 'event_no':
      return 42;
    case 'choice':
      return 9;
    case 'arg0':
      return 2;
    case 'q':
      return 1;
    case 'rand':
      return ctx.rand;
    case 'ctx':
      // #860：需要目标角色的钩子收参数对象（run_kojo 组装，target = cid）；
      // SELF_KOJO 的参数对象还带调教后遗留值（缺省 0）
      return row.entry === 'self_kojo'
        ? {
            target: ctx.cid,
            q: arg_value('q', ctx, row),
            s: 0,
            masturbation_count: 0,
            sale_price: 0,
          }
        : { target: ctx.cid };
    default:
      throw new Error(`表里出现未登记的实参名：${name}`);
  }
}

/**
 * 表驱动的单行驱动：一份新夹具 + 探针注册 + 调用入口。
 *
 * 每行一份新夹具：DUNGEON_ATTACK_K 一族被两行共用（ATTACK_KOUJO 与
 * ATTACK_KOUJO_B），同族重复注册会被 DispatchFamily 当场拦下（同名遮蔽检查）。
 *
 * @param {object} row 表行
 * @param {object} [options]
 * @param {number} [options.key=3] 探针注册的族键（3 = 普通口上、902 = EX 口上）
 * @param {(fixture: object, cid: number) => void} [options.seed] 追加种子
 * @returns {Promise<object>} 观测（fixture / era_flag / seen / target_during …）
 */
async function drive_row(row, { key = 3, seed = () => {} } = {}) {
  const cid = 17;
  const rand = always;
  const fixture = create_era_fixture();
  const era_flag = fixture.load_module('era-utils/era-flag');
  era_flag.target = cid;
  fixture.store.set('flag:7', 2);
  seed(fixture, cid);
  // SELF_KOJO 的 FLAG:7 检查会写 TFLAG:15（调教期才存在的表），照真实调用
  // 场景把调教开起来——kojo-system.test.js 的 setup_kojo 同款
  fixture.era.beginTrain(0, cid);
  const mod = fixture.load_module(row.module);
  const entry = mod[row.entry];
  assert.equal(typeof entry, 'function', `${row.entry} 在 ${row.module} 导出`);
  const seen = [];
  let target_during = null;
  // #859：分发族已删除，探针装在工厂实例上（入口 run_kojo → 实例钩子）。
  // 每个时机各是一个钩子名，这里统一装上同一个探针，谁被调用就记谁。
  const { get_kojo } = fixture.load_module('kojo/kojo-factory');
  const instance = get_kojo(key);
  const probe = async (...args) => {
    seen.push(args);
    target_during = era_flag.target;
    return 0;
  };
  for (const hook of require('./helpers/kojo-families').HOOKS) {
    instance[hook] = probe;
  }
  fixture.set_inputs(...Array(4).fill(0)); // 预置输入：入口里若有等键调用也不会卡住
  const ctx = { cid, rand };
  const result = await entry(
    ...row.call.map((name) => arg_value(name, ctx, row)),
  );
  return { fixture, era_flag, mod, seen, target_during, rand, cid, result };
}

test('21 行逐条驱动：注册 handler 后按 LOCAL-100 命中，实参形状与实现一致', async () => {
  for (const row of table_rows()) {
    const { seen, era_flag, fixture, cid, rand, result } = await drive_row(
      row,
      {
        seed: seed_noble, // LOCAL 103 → 键 3
      },
    );
    assert.deepEqual(
      seen,
      [row.handler.map((name) => arg_value(name, { cid, rand }, row))],
      `${row.entry}：handler 实参逐条对上`,
    );
    assert.equal(era_flag.target, cid, `${row.entry}：分发后不留 target 残留`);
    assert.deepEqual(
      fixture.text_lines(),
      [],
      `${row.entry}：命中 handler 时无输出`,
    );
    assert.equal(
      result,
      row.entry === 'gobi_koujo' ? '' : 0,
      // #570：gobi_koujo 转交真身返回值并归一为字符串（mock 返回 0 → 空串）；
      // 其余入口契约仍是 0（TRYCALLFORM 不读）
      `${row.entry}：返回值`,
    );
  }
});
test('GET_KOJO_NUM 素质扫描全范围：160-179 逐格 → LOCAL 100-119', async () => {
  for (let talent = 160; talent <= 179; talent += 1) {
    const fixture = create_era_fixture();
    const era_flag = fixture.load_module('era-utils/era-flag');
    era_flag.target = 17;
    fixture.store.set(`talent:17:${talent}`, 1);
    const { get_kojo_num } = kojo_system(fixture);
    assert.equal(
      get_kojo_num(17),
      talent - 60,
      `素质 ${talent} → LOCAL ${talent - 60}（含末格 179：上界是 < 180）`,
    );
  }
});

test('21 行逐条驱动（EX 分支）：EX_TALENT:102 → LOCAL 1002 → 键 902 同样命中', async () => {
  for (const row of table_rows()) {
    const { seen, cid, rand } = await drive_row(row, {
      key: 902,
      seed: seed_ex, // LOCAL 1002 → 键 902
    });
    assert.deepEqual(
      seen,
      [row.handler.map((name) => arg_value(name, { cid, rand }, row))],
      `${row.entry}：检查的 LOCAL > 1000 分支可达`,
    );
  }
});

test('FLAG:7 = 0（口上总开关关）：flag_guard 行不派发，其余行照常派发', async () => {
  for (const row of table_rows()) {
    const { seen, fixture } = await drive_row(row, {
      seed: (fixture0, cid) => {
        seed_noble(fixture0, cid);
        fixture0.store.set('flag:7', 0);
      },
    });
    if (row.flag_guard) {
      assert.deepEqual(seen, [], `${row.entry}：有 FLAG:7 检查 → 关掉时不派发`);
      assert.deepEqual(
        fixture.text_lines(),
        [],
        `${row.entry}：检查命中时无输出`,
      );
    } else {
      assert.equal(
        seen.length,
        1,
        `${row.entry}：同段没有 FLAG:7 检查 → 关掉也照常派发`,
      );
    }
  }
});

test('缺席语义：未命中一律静默（TRYCALLFORM 落空，#565 返工统一）', async () => {
  for (const row of table_rows()) {
    const fixture = create_era_fixture();
    const era_flag = fixture.load_module('era-utils/era-flag');
    era_flag.target = 17;
    fixture.store.set('flag:7', 2);
    seed_noble(fixture); // 有性格编号、但族里没注册 handler

    const mod = fixture.load_module(row.module);
    const result = await mod[row.entry](
      ...row.call.map((name) =>
        arg_value(name, { cid: 17, rand: always }, row),
      ),
    );
    const lines = fixture.text_lines();

    // #570 起 GOBI_KOUJO 的未命中值是空串（调用方拿它拼行，0 会被拼进
    // 台词）；其余入口仍是 TRYCALL 落空的 RESULT 0
    const missing_value = row.entry === 'gobi_koujo' ? '' : 0;
    assert.equal(
      result,
      missing_value,
      `${row.entry}：缺 handler 时返回 ${JSON.stringify(missing_value)}（TRYCALL 落空）`,
    );
    // 未命中一律静默（#565 返工），各入口没有差别
    assert.deepEqual(lines, [], `${row.entry}：未命中静默（TRYCALLFORM 落空）`);
  }
});

// —— 七处入口不再临时改写 TARGET（#860） ——

// 胜利 / 攻击 / 攻击(B) / 遭遇敌人 把目标角色装进参数对象交给钩子；
// 奖赏请求 / 奖赏结算 / 惩罚结算 的钩子历来收 cid 实参。七处都不再
// 「调用前改 TARGET、调用后还原」——中途抛异常不会把改过的存档变量留下。
const TARGET_FREE_ENTRIES = [
  [
    'kojo/kojo-system',
    'victory_koujo',
    'dungeon_victory_family',
    ['cid', 'rand'],
    (cid, rand) => [{ target: cid }, rand],
  ],
  [
    'kojo/kojo-system',
    'attack_koujo',
    'dungeon_attack_family',
    ['cid', 'rand'],
    (cid, rand) => [{ target: cid }, rand],
  ],
  [
    'kojo/kojo-system',
    'attack_koujo_b',
    'dungeon_attack_family',
    ['cid', 'rand'],
    (cid, rand) => [{ target: cid }, rand],
  ],
  [
    'kojo/kojo-system',
    'enterenemy_koujo',
    'enterenemy_koujo_family',
    ['cid', 'rand'],
    (cid, rand) => [{ target: cid }, rand],
  ],
  [
    'kojo/kojo-dungeon-after',
    'gohoubi_request_koujo',
    'gohoubi_request_koujo_family',
    ['cid'],
    (cid) => [cid],
  ],
  [
    'kojo/kojo-dungeon-after',
    'gohoubi_after_koujo',
    'gohoubi_after_koujo_family',
    ['cid', 'choice'],
    (cid, _rand, choice) => [cid, choice],
  ],
  [
    'kojo/kojo-dungeon-after',
    'osioski_koujo',
    'osioski_koujo_family',
    ['cid', 'choice'],
    (cid, _rand, choice) => [cid, choice],
  ],
];

test('七处入口不改写 TARGET：目标经参数对象/实参交给钩子，返回后 TARGET 不变', async () => {
  for (const [
    module_name,
    entry_name,
    family_name,
    call,
    expected_args,
  ] of TARGET_FREE_ENTRIES) {
    const cid = 17;
    const rand = always;
    const fixture = create_era_fixture();
    const era_flag = fixture.load_module('era-utils/era-flag');
    fixture.store.set('flag:7', 2);
    seed_noble(fixture, cid); // 高貴 163 → LOCAL 103 → 键 3
    const mod = fixture.load_module(module_name);
    const seen = [];
    fam(family_name).register(3, async (...args) => {
      seen.push(args);
      return 0;
    });

    era_flag.target = 5; // 调用前的 TARGET（另一角色）
    const values = { cid, rand, choice: 9 };
    await mod[entry_name](...call.map((name) => values[name]));
    assert.equal(seen.length, 1, `${entry_name}：handler 被调用`);
    assert.deepEqual(
      seen[0],
      expected_args(cid, rand, 9),
      `${entry_name}：目标经参数/实参传给钩子`,
    );
    assert.equal(
      era_flag.target,
      5,
      `${entry_name}：TARGET 不再被临时改写（返回后仍是调用前的值）`,
    );
  }
});

test('参数对象的 target 两侧：cid 缺省吃当前 TARGET，合法 0 按它自己，TARGET 均不变', async () => {
  // 三个入口的 `cid >= 0` 是哨兵与合法值的边界：缺省侧 target = 当前 TARGET
  // （GET_KOJO_NUM 的参缺省语义），0 侧是合法角色号。指针都不写 TARGET。
  for (const [entry_name, family_name] of [
    ['victory_koujo', 'dungeon_victory_family'],
    ['attack_koujo', 'dungeon_attack_family'],
    ['attack_koujo_b', 'dungeon_attack_family'],
  ]) {
    for (const cid_arg of [undefined, -1]) {
      const fixture = setup_kojo();
      seed_noble(fixture); // 当前 TARGET 17 的性格 → 键 3
      const era_flag = fixture.load_module('era-utils/era-flag');
      const kojo = kojo_system(fixture);
      const seen = [];
      fam(family_name).register(3, async (...args) => {
        seen.push(args);
        return 0;
      });
      era_flag.target = 17;
      const rand = always;

      await kojo[entry_name](cid_arg, rand);

      assert.equal(
        seen.length,
        1,
        `${entry_name}(cid=${cid_arg})：按当前 TARGET 分发`,
      );
      assert.deepEqual(
        seen[0],
        [{ target: 17 }, rand],
        `${entry_name}(cid=${cid_arg})：参数对象里的 target = 当前 TARGET`,
      );
      assert.equal(
        era_flag.target,
        17,
        `${entry_name}(cid=${cid_arg})：TARGET 不动`,
      );
    }
  }

  // 合法侧的另一端：cid = 0（魔王）是合法角色号，必须按它自己的编号分发
  // ——`cid >= 0` 收成 `cid > 0` 就会把它当缺省、静默换成 TARGET 的口上
  for (const [entry_name, family_name] of [
    ['victory_koujo', 'dungeon_victory_family'],
    ['attack_koujo', 'dungeon_attack_family'],
    ['attack_koujo_b', 'dungeon_attack_family'],
  ]) {
    const fixture = setup_kojo();
    seed_noble(fixture); // TARGET 17 的性格 → 键 3
    fixture.store.set('talent:0:160', 1); // 0 号自己的性格（慈愛）→ 键 0
    const era_flag = fixture.load_module('era-utils/era-flag');
    const kojo = kojo_system(fixture);
    const seen = [];
    fam(family_name).register(0, async (...args) => {
      seen.push(args);
      return 0;
    });
    era_flag.target = 17; // 调用前的 TARGET（验不被写成 0）
    const rand = always;

    await kojo[entry_name](0, rand);

    assert.equal(seen.length, 1, `${entry_name}(cid=0)：按 0 号自己的编号分发`);
    assert.deepEqual(
      seen[0],
      [{ target: 0 }, rand],
      `${entry_name}(cid=0)：参数对象里的 target = 0`,
    );
    assert.equal(era_flag.target, 17, `${entry_name}(cid=0)：TARGET 不动`);
  }
});

// —— 口上目录里不再有分发族（#859 的回归锁） ——

test('口上模块不再声明 DispatchFamily：分发只走工厂（#859 删除后的回归锁）', () => {
  const leftovers = [];
  for (const name of fs.readdirSync(KOJO_DIR)) {
    if (!name.endsWith('.js')) continue;
    const src = fs
      .readFileSync(path.join(KOJO_DIR, name), 'utf8')
      // 注释里的说明不算声明
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    if (/new\s+DispatchFamily\(/.test(src)) leftovers.push(name);
  }
  assert.deepEqual(
    leftovers,
    [],
    '口上目录里又出现了 DispatchFamily 实例：分发应只经 kojo-factory + run_kojo',
  );
});
