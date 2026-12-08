/**
 * ere/system/train/train-loop.js 的行为测试（issue #44：调教回合循环的形状
 * ——谁驱动、回调顺序、SELECTCOM 从哪来）。
 *
 * 缝 = test/helpers/era-fixture.js。**回调顺序是验收项**（顺序错了不报错、
 * 只会静默改变游戏行为）：用探针处理器固定 SHOW_STATUS → COM_ABLE 扫描 →
 * SHOW_USERCOM → 输入 → SELECTCOM → NOWEX 清零 → EVENTCOM → 指令处理器 →
 * 结算 → EVENTCOMEND 的完整顺序。
 * 另含：引擎初始化（beginTrain 先于一切火车表写入）、COM_ABLE 未定义即
 * 可执行、指令处理器未定义重新要求输入、999 经 USERCOM 退出、AFTERTRAIN
 * 收尾 endTrain，以及「主菜单 → 调教 → 回主菜单」的端到端完整流程。
 *
 * 引擎比对：夹具的调教域表检查（beginTrain 前写 tflag 报错）在此用引擎
 *
 * 自己的寻址代码锁定（app.asar，engine-bundle）——夹具镜像的是这里的证据。
 */

const assert = require('node:assert/strict');
const { test } = require('node:test');

const { create_era_fixture } = require('./helpers/era-fixture');
const { register_handlers } = require('./helpers/event-registration');
const {
  join_slave_chara,
  preset_chara_0,
  preset_chara_1,
} = require('./helpers/chara');
const { preset_gamebase } = require('./helpers/gamebase');

// 首次调教的叙述正文在 .kojo（#899）：走到首次调教的用例要引擎解析器，
// 无引擎环境跳过（跳过数进 test/engine-skip-baseline.txt 的基线）。后文
// 「引擎比对」也用同一个 engine 实例。
const { load_engine_bundle } = require('./helpers/engine-bundle');

const engine = load_engine_bundle();
const engine_test = engine ? test : test.skip;

// 世界底座：魔王 + 奴隶 31、目标 31、火车表已开。直接驱动 run_train
//（不经主循环），页面模块按需加载。
function seed_world(fixture) {
  preset_chara_0(fixture);
  fixture.era.addCharacter(0);
  join_slave_chara(fixture, 31, '温妮');
  const era_flag = fixture.load_module('era-utils/era-flag');
  era_flag.target = 31;
  era_flag.assi = -1;
  return era_flag;
}

engine_test(
  '引擎初始化：ASSIPLAY/PREVCOM/NEXTCOM 置位，beginTrain 全角色入列且先于火车表写入',
  async () => {
    const fixture = create_era_fixture();
    const era_flag = seed_world(fixture);
    register_handlers(fixture, 'event/event-train'); // EVENTTRAIN 处理器真身（写 TFLAG）
    fixture.set_inputs(999);
    const { run_train } = fixture.load_module('system/train/train-loop');

    assert.equal(await run_train(), 'AFTERTRAIN');

    // 三面引擎旗标 + 全部已加入角色入列
    assert.equal(era_flag.assiplay, 0);
    assert.equal(era_flag.prevcom, -1);
    assert.equal(era_flag.nextcom, -1);
    const begin = fixture.calls.find((c) => c.api === 'beginTrain');
    assert.deepEqual(begin.args, [0, 31], 'beginTrain 必须收全部已加入角色');
    // beginTrain 在 EVENTTRAIN 之前（引擎行为：建表 → 事件链）。夹具的检查
    // （tflag 写入要求表已开）让顺序颠倒在这里炸——EVENTTRAIN 写 200 个 tflag
    assert(
      fixture.var_writes.some((w) => w.name === 'tflag:0' && w.value === 0),
      'EVENTTRAIN 的 TFLAG 清零必须已执行（表已开）',
    );
  },
);

test('BEGIN TRAIN 清空 TSTR:90（整族清空的 ere 手动镜像，#212）', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.set_inputs(999);
  // 上一局残留的前回指令名（tstr 是持久普通表，见 yml/TStr.yml）
  fixture.store.set('tstr:90', '振动杖');
  const { run_train } = fixture.load_module('system/train/train-loop');

  assert.equal(await run_train(), 'AFTERTRAIN');

  // 清空发生在 beginTrain 之前（与 ASSIPLAY/PREVCOM/NEXTCOM 同批：引擎在
  // BEGIN TRAIN 一开始就清，ere 侧镜像同位），且值是空串不是删除
  const clear = fixture.var_writes.find((w) => w.name === 'tstr:90');
  assert.ok(clear, 'BEGIN TRAIN 必须清 TSTR:90');
  assert.equal(clear.value, '');
  const begin = fixture.calls.findIndex((c) => c.api === 'beginTrain');
  assert.ok(
    begin >= 0 && begin < fixture.calls.length,
    'beginTrain 必须发生过',
  );
});

test('回合循环的回调顺序：逐条钉死（探针固定）', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.era.beginTrain(0, 31); // 探针世界：表已开（run_train 会再调，幂等）
  const { on } = fixture.load_module('system/event/registry');
  const { com_able_family, com_family } = fixture.load_module(
    'system/train/com-family',
  );
  const probe = [];

  // 状态画面与指令菜单各只有一个调用者（回合循环直接调用，#853）：把模块导出
  // 的钩子换成探针，装载回合循环时它绑定的就是探针
  const page_train = fixture.load_module('page/page-train');
  page_train.handle_show_status = async () => {
    probe.push('show_status');
  };
  const page_usercom = fixture.load_module('page/page-usercom');
  const real_show_usercom = page_usercom.handle_show_usercom;
  page_usercom.handle_show_usercom = async (usable = []) => {
    probe.push('show_usercom');
    return real_show_usercom(usable);
  };
  // COM_ABLE 探针：指令 0 显式可执行，并记录执行时刻的标记面
  com_able_family.register(0, async () => {
    probe.push(`com_able_0(after=${probe.includes('show_status')})`);
    return 1;
  });
  // 指令 0 的实现（记录 NOWEX 已清零——顺序 10 先于 11 的证据）
  com_family.register(0, async () => {
    probe.push(`com_0(nowex=${fixture.era.get('nowex:31:0')})`);
  });
  on('EVENTCOMEND', async () => {
    probe.push('eventcomend');
  });

  // 上一回合结算（nextTurnInTrain）夹具记录在 calls，顺序看探针。exkeys 不在
  // 这里播种：夹具按 yml/Ex.yml 现算（#821），清零要清的正是游戏真实会写的
  // 那几格（#815 前这条用例自己塞 [0, 1]，把「Ex.yml 空表 → 什么都没清」盖住了）
  fixture.store.set('nowex:31:0', 7); // 待清零的 NOWEX
  fixture.set_inputs(0, 999);
  const { run_train } = fixture.load_module('system/train/train-loop');
  assert.equal(await run_train(), 'AFTERTRAIN');

  assert.deepEqual(probe, [
    'show_status',
    'com_able_0(after=true)', // COM_ABLE 扫描在 SHOW_STATUS 之后
    'show_usercom', // …且在指令菜单之前
    'com_0(nowex=0)', // 输入 0：SELECTCOM → NOWEX 清零 → 指令处理器
    'eventcomend', // 指令执行完 → 结算 → EVENTCOMEND
    'show_status', // 回合循环回到第一步
    'com_able_0(after=true)',
    'show_usercom',
    // 输入 999：非指令 → 指令菜单页的 999 → AFTERTRAIN
  ]);
  // SELECTCOM 与 PREVCOM 的来源（写记录为准——包装层的 || 0 默认值会把
  //「没写」伪装成 0，变异测试抓过的误报通过写法）：
  const flag_writes = (id) =>
    fixture.var_writes.filter((w) => w.name === id).map((w) => w.value);
  assert.deepEqual(flag_writes('flag:10011'), [0], 'SELECTCOM = 玩家输入');
  assert.deepEqual(
    flag_writes('flag:10009'),
    [-1, 0],
    'PREVCOM：引擎初始化 -1，指令执行后更新为 SELECTCOM',
  );
  // UPCHECK 等价结算恰一次（指令执行后、EVENTCOMEND 前）
  assert.equal(
    fixture.calls.filter((c) => c.api === 'nextTurnInTrain').length,
    1,
  );
});

test('回合开始的 NOWEX 清零真生效：取消回合写下的值不带到下一回合（#815）', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  const { com_family } = fixture.load_module('system/train/com-family');

  // 第一回合：写满全部绝顶槽后返回 0（回合取消——不结算，引擎的
  // nextTurnInTrain 不会跑，这一步是这段唯一的清零点）
  com_family.register(0, async () => {
    for (let index = 0; index <= 5; index += 1) {
      fixture.era.set(`nowex:31:${index}`, index + 1);
    }
    return 0;
  });
  // 第二回合：在指令处理器里读上一回合留下的值（处理器排在清零之后，
  // 读到的是清零后的 NOWEX）
  const seen = [];
  com_family.register(1, async () => {
    for (let index = 0; index <= 5; index += 1) {
      seen.push(fixture.era.get(`nowex:31:${index}`));
    }
  });

  fixture.set_inputs(0, 1, 999);
  const { run_train } = fixture.load_module('system/train/train-loop');
  assert.equal(await run_train(), 'AFTERTRAIN');

  assert.deepEqual(
    seen,
    [0, 0, 0, 0, 0, 0],
    '取消回合写下的 NOWEX 必须被下一回合的清零抹掉（Ex.yml 登记 0-5 才能枚举到）',
  );
});

test('正常回合的 NOWEX 只清一次：本回合写的值留到 nextTurnInTrain 结算（#815）', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  const { com_family } = fixture.load_module('system/train/com-family');
  // 指令写下本回合的绝顶计数（回合内的真实写点，同 com-vaginasex 的 NOWEX:5）
  com_family.register(0, async () => {
    fixture.era.add('nowex:31:5', 1);
  });
  // 结算点快照：引擎的 nextTurnInTrain 是 NOWEX→EX 的唯一换算点兼清零点，
  // 它看到的 NOWEX 必须还是本回合写的值——清零只发生在指令之前
  const real_next_turn = fixture.era.nextTurnInTrain;
  let at_settle;
  fixture.era.nextTurnInTrain = () => {
    at_settle = fixture.era.get('nowex:31:5');
    return real_next_turn();
  };
  // 上一回合的残留：清零该抹掉的是它，不是本回合的写
  fixture.store.set('nowex:31:5', 7);

  fixture.set_inputs(0, 999);
  const { run_train } = fixture.load_module('system/train/train-loop');
  assert.equal(await run_train(), 'AFTERTRAIN');

  assert.equal(
    at_settle,
    1,
    '本回合写的 NOWEX 必须活到结算（清零排在指令之前，不得二次清零）',
  );
});

test('COM_ABLE 未定义即视为可执行：零实现下可直选空间 101 个编号全可用', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  const { scan_usable_commands } = fixture.load_module(
    'system/train/train-loop',
  );
  const { DECLARED_TRAIN_IDS } = fixture.load_module('system/train/com-family');

  // 扫描域是**可直选空间**（Train.csv 101）——分发空间的另外 20 个高级
  // COM 不可直选（#213），不得进菜单
  assert.deepEqual(
    await scan_usable_commands(),
    [...DECLARED_TRAIN_IDS].sort((a, b) => a - b),
  );
});

test('#213 输入映射：玩家输入是 L_IDX，SELECTCOM 取 L_I（39→40 / 89→110）', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  const { com_family } = fixture.load_module('system/train/com-family');
  const probe = [];
  // 指令 40（打屁股）的探针实现：证明经映射分发到位
  com_family.register(40, async () => {
    probe.push('com_40');
    return 1;
  });

  // 玩家按 39（打屁股的紧凑序号）→ SELECTCOM = 40（Train.csv 号）
  fixture.set_inputs(39, 999);
  const { run_train } = fixture.load_module('system/train/train-loop');
  assert.equal(await run_train(), 'AFTERTRAIN');
  assert.deepEqual(probe, ['com_40'], 'L_IDX 39 必须分发到指令 40');
  const flag_writes = (id) =>
    fixture.var_writes.filter((w) => w.name === id).map((w) => w.value);
  assert.deepEqual(
    flag_writes('flag:10011'),
    [40],
    'SELECTCOM = 40（映射后的 L_I；BEGIN TRAIN 不写 SELECTCOM）',
  );
  assert.deepEqual(flag_writes('flag:10009'), [-1, 40], 'PREVCOM 推进到 40');
});

engine_test(
  '升格回合：COM8 跳到 COM84 后 PREVCOM 保留回填的 SELECTCOM',
  async () => {
    const fixture = create_era_fixture();
    seed_world(fixture);
    fixture.load_module('system/flow/main-loop'); // 注册 COM8、CASE 8 与 COM84 真身
    // 直接以最小真实回合驱动：默认目标非处女，COM8 不进确认；CASE 8 命中后
    // 升格到 COM84 后由 COM84 自行回填 SELECTCOM = 84。
    // 执行回合的前置 PREVCOM 在 EVENTTRAIN 之后（run_train 的初始化之后）设为
    // 8，避免它被 BEGIN TRAIN 清为 -1。
    const { on } = fixture.load_module('system/event/registry');
    on('EVENTTRAIN', async () => {
      const era_flag = fixture.load_module('era-utils/era-flag');
      era_flag.prevcom = 8;
      fixture.store.set('abl:0:12', 3); // 玩家技巧 ≥ 3
    });
    fixture.set_inputs(8, 999);
    const { run_train } = fixture.load_module('system/train/train-loop');

    assert.equal(await run_train(), 'AFTERTRAIN');
    const era_flag = fixture.load_module('era-utils/era-flag');
    assert.equal(
      era_flag.prevcom,
      84,
      'PREVCOM 必须读取高级 COM 回填后的 SELECTCOM，而非执行入口 COM8',
    );
  },
);

test('#213 输入映射：89 跑出穿脱衣服的路由，未实现 → 重新要求输入', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);

  // 89 = 穿脱衣服的 L_IDX（Train.csv 110）。指令 110 未实现 → 引擎「重新要求输入」：
  // SELECTCOM 已置、无输出、PREVCOM 不推进、下一输入（999）正常退出
  fixture.set_inputs(89, 999);
  const { run_train } = fixture.load_module('system/train/train-loop');
  assert.equal(await run_train(), 'AFTERTRAIN');
  assert.ok(
    fixture.var_writes.some((w) => w.name === 'flag:10011' && w.value === 110),
    'SELECTCOM 必须 = 110（不是玩家输入的 89）',
  );
  const prevcom_writes = fixture.var_writes
    .filter((w) => w.name === 'flag:10009')
    .map((w) => w.value);
  assert.deepEqual(
    prevcom_writes,
    [-1],
    '未实现的指令不推进 PREVCOM（重新要求输入语义）',
  );
  assert.deepEqual(
    fixture.text_lines().filter((l) => l.includes('爱抚')),
    [],
    '89 不得被误当 COM0 之前的编号执行出任何指令输出',
  );
});

test('#213 输入映射：映射外的编号原样落 USERCOM（999 出口照常）', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  // 指令菜单页只有一个调用者（回合循环直接调用，#853）：把模块导出的分发
  // 函数换成探针，装载回合循环时它绑定的就是探针，探针再交回真身
  const page_usercom = fixture.load_module('page/page-usercom');
  const real_usercom = page_usercom.handle_usercom;
  const probe = [];
  page_usercom.handle_usercom = async (result) => {
    probe.push(`usercom(${result})`);
    return real_usercom(result);
  };

  // 999 不是任何指令的紧凑序号 → 分发函数收到原始输入 999 → AFTERTRAIN
  fixture.set_inputs(999);
  const { run_train } = fixture.load_module('system/train/train-loop');
  assert.equal(await run_train(), 'AFTERTRAIN');
  assert.deepEqual(probe, ['usercom(999)']);
  assert(
    !fixture.var_writes.some((w) => w.name === 'flag:10011'),
    'USERCOM 路径不得写 SELECTCOM',
  );
});

test('COM_ABLE 返回 0 的指令不渲染按钮：引擎侧即不可送达（#130）', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  const { com_able_family } = fixture.load_module('system/train/com-family');
  com_able_family.register(5, async () => 0); // 指令 5 显式禁用
  const page_usercom = fixture.load_module('page/page-usercom');
  const real_usercom = page_usercom.handle_usercom;
  const probe = [];
  page_usercom.handle_usercom = async (result) => {
    probe.push(`usercom(${result})`);
    return real_usercom(result);
  };

  // 原用例喂 5 验证「输入走 USERCOM 而非指令路径」。可执行表驱动按钮
  // 渲染：COM_ABLE = 0 的 5 不印按钮，引擎的 input() 只送达已打印按钮的
  // 快捷键——5 在渲染层就被弹回，USERCOM 收不到（本引擎 input() 不接收
  // 未渲染快捷键的任意数字）。引擎可达的等价断言＝不渲染 + 拒收
  fixture.set_inputs(999);
  const { run_train } = fixture.load_module('system/train/train-loop');
  assert.equal(await run_train(), 'AFTERTRAIN');

  assert(
    !fixture.lines_history.some(
      (line) => line.type === 'button' && line.accelerator === 5,
    ),
    'COM_ABLE = 0 的指令不得渲染为按钮',
  );
  assert.deepEqual(probe, [
    'usercom(999)', // 退出键照常走 USERCOM（→ BEGIN AFTERTRAIN）
  ]);
  // 全程无指令路径：SELECTCOM 不被写
  assert(
    !fixture.var_writes.some((w) => w.name === 'flag:10011'),
    'USERCOM 路径不得写 SELECTCOM',
  );

  // 拒收锁：喂 5 当场抛「输入不合法」，合法值列表里没有 5
  const locked = create_era_fixture();
  seed_world(locked);
  const { com_able_family: family_locked } = locked.load_module(
    'system/train/com-family',
  );
  family_locked.register(5, async () => 0);
  locked.set_inputs(5);
  const { run_train: run_locked } = locked.load_module(
    'system/train/train-loop',
  );
  await assert.rejects(() => run_locked(), /输入不合法！请输入以下值之一：/);
  assert(!locked.inputs_consumed.some((e) => e.value === 5), '5 未被送达');
});

test('指令处理器未实现：指令前清理之后重新要求输入（不结算、不进 EVENTCOMEND）', async () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  const { on } = fixture.load_module('system/event/registry');
  const probe = [];
  // 状态画面只有一个调用者（回合循环直接调用，#853）：换掉模块导出的钩子
  const page_train = fixture.load_module('page/page-train');
  page_train.handle_show_status = async () => probe.push('show_status');
  on('EVENTCOMEND', async () => probe.push('eventcomend'));

  fixture.set_inputs(0, 999); // 0 可执行（COM_ABLE 默认）但指令 0 未实现
  const { run_train } = fixture.load_module('system/train/train-loop');
  assert.equal(await run_train(), 'AFTERTRAIN');

  assert.deepEqual(probe, [
    'show_status',
    'show_status', // 指令缺失 → 丢弃输入回到循环头；无 eventcomend
  ]);
  assert.equal(
    fixture.calls.filter((c) => c.api === 'nextTurnInTrain').length,
    0,
    '缺失指令不得触发结算',
  );
  const era_flag = fixture.load_module('era-utils/era-flag');
  assert.notEqual(era_flag.prevcom, 0, '缺失指令不得更新 PREVCOM');
});

engine_test(
  '999 → USERCOM → AFTERTRAIN：run_aftertrain 跑 EVENTEND 并收尾 endTrain',
  async () => {
    const fixture = create_era_fixture();
    seed_world(fixture);
    fixture.era.beginTrain(0, 31);
    fixture.store.set('base:31:0', 2000); // 存活——死亡分支会跳过其后的珠结算
    // 失神旗标（TFLAG:860）：EVENTEND 处理器体内要写 tflag——endTrain 若先跑（删表），
    // 这笔写入会被检查拦下（引擎寻址语义），flag:7 落不了盘。以此固定
    //「链后收尾」的顺序
    fixture.store.set('tflag:860', 1);
    register_handlers(fixture, 'event/event-train');
    register_handlers(fixture, 'event/event-end');
    // 直接驱动两段状态处理器（主循环接驳在端到端用例证）；第二枚 999 是
    // JUEL_CHECK 交互循环的退出键（#47）
    fixture.set_inputs(999, 999);
    const { run_train } = fixture.load_module('system/train/train-loop');
    const { run_aftertrain } = fixture.load_module('system/train/train-end');

    assert.equal(await run_train(), 'AFTERTRAIN');
    assert.equal(await run_aftertrain(), 'TURNEND');
    // EVENTEND 体内的 tflag 写入成功 = 收尾在其后
    assert(
      fixture.var_writes.some((w) => w.name === 'flag:7' && w.value === 1),
      'EVENTEND 的失神旗标复位必须发生在 endTrain 之前',
    );
    // endTrain 在 EVENTEND 链后收尾（gotjewel 结算 + 删表）
    const call_names = fixture.calls.map((c) => c.api);
    assert(call_names.indexOf('endTrain') > call_names.indexOf('beginTrain'));
    assert(fixture.text_lines().includes('调教结束了。'));
    // JUEL_CHECK 结算已是真身（#47）：结算表在 EVENTEND 链内实现（gotjuel 的
    // 读写都要求火车表仍在，endTrain 在其后收尾——上一条 tflag 断言同构）
    assert(fixture.text_lines().includes('以上的点数变化了。'));
  },
);

test('Ex / NOWEX 表随 endTrain 整表删除：登记名字不改变生命周期（#815）', () => {
  const fixture = create_era_fixture();
  seed_world(fixture);
  fixture.era.beginTrain(0, 31);
  fixture.era.set('ex:31:0', 4);
  fixture.era.set('nowex:31:0', 2);
  assert.equal(fixture.era.raw().data.ex[31][0], 4);
  assert.equal(fixture.era.raw().data.nowex[31][0], 2);

  fixture.era.endTrain();

  // 登记名字只影响「可寻址、可枚举」，表本身仍在收尾时消失（引擎 endTrain
  // 的 delete 清单）：存档序列化的就是 data，两表不在其中，所以本票不影响存档
  assert.equal(fixture.era.raw().data.ex, undefined);
  assert.equal(fixture.era.raw().data.nowex, undefined);
});

engine_test(
  '端到端：主菜单输入 100 → 选目标 → 调教画面 → 999 → 回主菜单（一条用例）',
  async () => {
    const fixture = create_era_fixture();
    preset_gamebase(fixture);
    preset_chara_0(fixture);
    preset_chara_1(fixture); // rand ≡ 0 时随机路径掷勇者位 1（#565 起真身）
    // 初期奴隶由 #50 实现；本用例按工单事实 #12 在测试里播种：开局钩子
    // （只有一个调用者，#853 起直接调用）外面包一层，真身跑完再补上奴隶 31，
    // 等价「开局就有奴隶 31」
    fixture.seed_chara(31, { id: 31, name: '温妮', callname: '温妮' });
    // 体力预设（真实游戏由 Chara31.yml 的 基礎 行实现；EVENTEND 的死亡判定
    // 读它——无预设时体力 0 会触发死亡删除分支，那不是本用例的目标路径）
    fixture.store.set('base:31:0', 2000);
    // 行动完了预置（#172 起 PARTY_UNITE 真身：回合结算的队伍编成会把它
    // 复位为 0——该断言盯数据效果）
    fixture.store.set('cflag:31:530', 1);
    // 开局钩子在装载主启动图之前换成「真身 + 补角色」的包装：主循环在装载时
    // 取的就是这个包装（钩子只有一个调用者、直接调用，#853，没有链可挂 LATER）
    const event_first = fixture.load_module('event/event-first');
    const real_first = event_first.handle_first;
    event_first.handle_first = async () => {
      const next = await real_first();
      fixture.era.addCharacter(31);
      return next;
    };

    // FIRST_SETTING 五问（#463）夹在标题与开场叙事之间：魔王性别选 1=女性
    // （跳过肉棒尺寸一问）、狂王性别选 2=扶她、初期奴隶选 0=随机、地下城
    // 模式选 0=普通（#181）。#565 起随机路径走 RAND_CHARA_MAKE 真身：形象
    // 确认 [100] 進む + 收下 [2]（rand ≡ 0 掷勇者位 1，preset_chara_1 已种），
    // 随机奴隶顺路入列——选目标输入 31 不受影响，温妮由上面的包装播种。
    // 末尾四枚：菜单 100、选人 31、999 = 调教菜单退出、999 =
    // JUEL_CHECK 交互循环退出（#47）
    fixture.set_inputs(1, 1, 2, 0, 0, 100, 2, 100, 31, 999, 999);
    const main = fixture.load_module('main');

    // 标题(1) → FIRST（五问 + 随机奴隶生成）→ SHOP → 100 → SELECT_TARGET(31)
    // → TRAIN 一回合（SHOW_STATUS + 菜单）→ 999 → AFTERTRAIN（EVENTEND +
    // JUEL_CHECK）→ TURNEND → SHOP 重绘 → 下一次 input 队列已空，抛
    // 「预置输入已耗尽」到站
    fixture.override_math_random(() => 0);
    let err;
    try {
      await main();
    } catch (e) {
      err = e;
    } finally {
      fixture.restore_math_random();
    }
    assert.match(String(err), /预置输入已耗尽/);

    // 消费序列：标题(1) → 初期奴隶问答(0，#50) → 地下城模式问答(0，#181)
    // → 开场叙事读键 ×7
    //（EVENTFIRST）→ 菜单 100 → 选人 31 → PRITRAIN 读键 → 999 →
    // EVENTEND 读键 → JUEL_CHECK 的等键读键 → 999（能力值提高结束）
    assert.deepEqual(fixture.inputs_consumed, [
      { api: 'input', value: 1 }, // 标题「新的猎物」
      { api: 'input', value: 1 }, // 魔王性别「女性」（跳过肉棒尺寸一问）
      { api: 'input', value: 2 }, // 狂王性别「扶她」
      { api: 'input', value: 0 }, // 初期奴隶（随机）
      { api: 'input', value: 0 }, // #181 地下城模式（普通）
      ...Array.from({ length: 7 }, () => ({ api: 'waitAnyKey' })),
      // RAND_CHARA_MAKE 真身（#565）：形象确认 [100] → SHOW_CHARA_INFO 走
      // -2 贡品页（#565 订正，整页无读键）→ 收下 [2] →
      // 收下播报读键
      { api: 'input', value: 100 },
      { api: 'input', value: 2 },
      { api: 'waitAnyKey' },
      { api: 'input', value: 100 },
      { api: 'input', value: 31 },
      { api: 'waitAnyKey' },
      { api: 'input', value: 999 },
      { api: 'waitAnyKey' },
      { api: 'waitAnyKey' },
      { api: 'input', value: 999 },
      { api: 'waitAnyKey' },
      // 回合结算链尾的换屏确认等键（#723：衰减段分隔行在回主菜单换屏前
      // 经按键确认）
      { api: 'waitAnyKey' },
    ]);

    // 进过调教：目标选择画面（#722 起调教每轮换屏、#723 起回主菜单换屏，
    // 过去的屏都被清掉，行史取证）+ 调教状态画面 + 调教结束按钮；换屏前的
    // 读键都在上方 inputs_consumed 里，清掉的不算未读
    const history = fixture.lines_history;
    const history_texts = history
      .filter((l) => l.type === 'text')
      .map((l) => l.text);
    assert(history_texts.includes('请魔王大人选择将要调教的奴隶人选'));
    assert(history_texts.some((line) => line.includes('温妮 调教中')));
    assert(
      history.some(
        (line) => line.type === 'button' && line.accelerator === 999,
      ),
    );
    // 出过调教：EVENTEND 消息 + 珠结算表（#47）+ 回合结算三档链（#114）+
    // 回到主菜单（历史里状态行恰两次：100 之前一次、回程重绘一次；屏幕上
    // 只剩回程这一份）
    assert(history_texts.includes('调教结束了。'));
    assert(history_texts.includes('以上的点数变化了。'));
    assert(
      history.some(
        (line) =>
          line.type === 'button' &&
          line.accelerator === 999 &&
          line.rendered === '[999] - 能力值提高结束',
      ),
      'JUEL_CHECK 的退出键必须是按钮（PR #53）',
    );
    const texts = fixture.text_lines();
    assert(
      texts.filter((line) => line.includes('所持金')).length === 1,
      '换屏后屏幕上只有回程重绘的主菜单（去程那份已被换屏清掉）',
    );
    assert.deepEqual(
      fixture.unread_output_clears,
      [],
      '调教结束 → 回合结算 → 回主菜单的换屏前，输出都经按键确认',
    );
    // 回合结算三档链已实现（#114）：#PRI 档自 #401 起无占位（十个体外
    // 调用全落真身；本世界 FLAG:34 = 0、金钱不变量成立 → AUTO_BUYING 与
    // 0→1 断言作证
    assert.equal(
      fixture.store.get('cflag:31:530'),
      0,
      'PARTY_UNITE 真身应把行动完了复位（预置的 1 被清掉）',
    );
    assert.equal(
      history.filter((line) => (line.text ?? '').includes('所持金')).length,
      2,
      '主菜单状态行发生过两次（去程与回程，行史取证）',
    );
    // 循环走完后的指针：EVENTEND 尾部还原为记录值；FLAG:1 = 前回调教目标；
    // 体力充足不触发死亡删除（角色仍在场）
    const era_flag = fixture.load_module('era-utils/era-flag');
    assert.equal(era_flag.time, 1, '回合结算应把时段从午前推进到午后（#114）');
    assert.equal(era_flag.target, 31);
    assert.equal(fixture.store.get('flag:1'), 31);
    assert(fixture.era.getAddedCharacters().includes(31));
    // 调教回数 +1（PRITRAIN 承载头部）
    assert.equal(fixture.store.get('cflag:31:10'), 1);
    // beginTrain/endTrain 各恰两次：调教场一次 + 回合结算的自动调教窗口一次
    // （#508：普通档在 FORMAT_AUTOTRAIN 前开、AUTOTRAIN 后关），两次都成对
    assert.equal(
      fixture.calls.filter((c) => c.api === 'beginTrain').length,
      2,
      '调教场 + 回合结算的自动调教窗口',
    );
    assert.equal(fixture.calls.filter((c) => c.api === 'endTrain').length, 2);
  },
);

// —— 夹具检查的引擎比对：调教域表的寻址前置条件是真引擎行为 ——

engine_test(
  '引擎比对：beginTrain 前 tflag 寻址落到缺省分支报错，palam 三段静默丢弃',
  () => {
    const { set_var } = engine;
    const errors = [];
    const fake_this = {
      // staticData.flag 必须在：引擎二段寻址先经名字表翻译（safeUndefinedCheck
      // 回退原键），staticData 缺表会在翻译处就 TypeError——那不是本用例要证
      // 的行为
      staticData: { flag: {}, juel: {}, ex: {} },
      data: { flag: {}, palam: {} }, // 无 tflag 表、palam 无角色子表
      era: {
        error: (msg) => {
          errors.push(msg);
          throw new Error(msg);
        },
      },
    };
    // 二段 tflag：data.tflag 不存在 → 缺省分支 era.error（引擎原文）
    assert.throws(() => set_var.call(fake_this, 'tflag:0', 1), /key error/);
    // 三段 palam（角色未入调教）：`if(!this.data[a]||!this.data[a][c])return;`
    // 静默丢弃，不抛错、不建键
    assert.equal(set_var.call(fake_this, 'palam:5:3', 9), undefined);
    assert.equal(fake_this.data.palam[5], undefined);
    // 常驻 flag 表不受影响（对照组）
    assert.equal(set_var.call(fake_this, 'flag:0', 7), 7);
    assert.equal(errors.length, 1, '只有 tflag 一例报错');
  },
);

test('夹具镜像：beginTrain 前写 tflag 抛同款错，入列后放行，endTrain 后再关', () => {
  const fixture = create_era_fixture();

  assert.throws(() => fixture.era.set('tflag:0', 1), /key error/);
  fixture.era.beginTrain(0, 31);
  assert.equal(fixture.era.set('tflag:0', 1), 1);
  // 角色未入列：三段寻址静默丢弃（引擎同款）
  assert.equal(fixture.era.set('palam:99:3', 5), undefined);
  assert.equal(
    fixture.var_writes.some((w) => w.name === 'palam:99:3'),
    false,
  );
  fixture.era.addCharacterForTrain(99);
  assert.equal(fixture.era.set('palam:99:3', 5), 5);
  fixture.era.endTrain();
  assert.throws(() => fixture.era.set('tflag:0', 2), /key error/);
});
