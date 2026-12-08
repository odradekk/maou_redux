/**
 * ere/kojo/kojo-k14-nobleman.js 的行为测试（issue #245：J35 口上·K14 貴公子）。
 *
 * 缝 = test/helpers/era-fixture.js。世界底座：貴公子（性格素质 174 →
 * GET_KOJO_NUM = 114 → 分发 key 14）。
 */

'use strict';

const assert = require('node:assert/strict');
const { test: node_test } = require('node:test');

const { create_era_fixture } = require('./helpers/era-fixture');
const {
  load_modules,
  register_handlers,
} = require('./helpers/event-registration');
const { load_engine_bundle } = require('./helpers/engine-bundle');
const { preset_chara_0, join_slave_chara } = require('./helpers/chara');

// 口上正文已搬进 .kojo（#892）：装载篇目要用引擎自己的解析器（#891 的夹具
// 链路），无引擎环境整文件跳过，跳过数进 test/engine-skip-baseline.txt 的基线。
const engine = load_engine_bundle();
const test = engine ? node_test : node_test.skip;

// 世界底座：貴公子（素质 174 → GET_KOJO_NUM = 114 → 分发 key 14）入列调教
async function setup_k14(seed) {
  const fixture = create_era_fixture();
  preset_chara_0(fixture);
  fixture.era.addCharacter(0);
  join_slave_chara(fixture, 20, '貴公子');
  fixture.era.beginTrain(0, 20);
  const era_flag = fixture.load_module('era-utils/era-flag');
  era_flag.target = 20;
  era_flag.player = 0;
  era_flag.assi = -1;
  era_flag.assiplay = 0;
  fixture.store.set('talent:20:174', 1); // 貴公子 → GET_KOJO_NUM = 114
  fixture.store.set('flag:114', 1); // K14 存在标志
  fixture.store.set('flag:7', 2); // 口上总开关默认
  if (seed) {
    seed(fixture, era_flag);
  }
  register_handlers(fixture, 'kojo/kojo-system');
  load_modules(fixture, 'kojo/kojo-k14-nobleman');
  return fixture;
}

// —— EVENTTRAIN / EVENTEND：存在标志一对 ——

test('EVENTTRAIN #PRI 档口上开关补 0（FLAG:7 从 0 补到 2）', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('flag:7', 0);
    f.store.set('cflag:20:201', 9); // 越过状态机
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.equal(fixture.store.get('flag:7'), 2);
});

// —— EVENTTRAIN：自身检查 ——

test('EVENTTRAIN 检查①口上开关<0（玩家显式关掉）静默跳过', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('flag:7', -1);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), []);
  assert.equal(fixture.store.get('cflag:20:201'), undefined);
});

test('EVENTTRAIN 检查②TALENT:174!=1 静默跳过', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('talent:20:174', 0);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), []);
  assert.equal(fixture.store.get('cflag:20:201'), undefined);
});

// —— EVENTTRAIN：初调教 CFLAG:201 状态机 ——

test('初调教（CFLAG:201==0）通常男（TALENT:122）：置 201=1，无 RETURN 1', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('talent:20:122', 1); // 男
    f.store.set('talent:20:314', 0);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), [
    '「可…可恶啊！！！你这个肮脏的魔王！！我郑重告诉你！我是绝对不会屈服于你的…！！」',
    '怒目圆睁的眼睛中，隐约可以窥见他内心的恐惧……',
  ]);
  assert.equal(fixture.store.get('cflag:20:201'), 1);
  assert.equal(fixture.store.get('cflag:20:370'), undefined); // 男魔族分支才置 370
});

test('初调教 男魔族（TALENT:122 && 314==9）：置 201=1 且 370=1', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('talent:20:122', 1);
    f.store.set('talent:20:314', 9); // 魔族
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.equal(fixture.store.get('cflag:20:201'), 1);
  assert.equal(fixture.store.get('cflag:20:370'), 1); // 魔族スイッチ１
});

test('初调教 已性转（CFLAG:70=1 && !TALENT:122）：RETURN 1（完整过场）', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('talent:20:122', 0);
    f.store.set('cflag:20:70', 1); // 性転換済
    f.store.set('talent:20:0', 1); // 处女（可选分档）
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.equal(fixture.store.get('cflag:20:201'), 1);
  assert.ok(
    fixture.text_lines().some((l) => l.includes('被改造成了女性的肉体')),
    fixture.text_lines().join('\n'),
  );
  // 已性转档有 RETURN 1（与前面几档不同）
});

test('魔族化仅一次（201<5 && 370==0 && 魔族 && 无爱无淫乱）：置 370=2', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('cflag:20:201', 1);
    f.store.set('cflag:20:370', 0);
    f.store.set('talent:20:314', 9);
    f.store.set('talent:20:85', 0);
    f.store.set('talent:20:76', 0);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.equal(fixture.store.get('cflag:20:370'), 2);
  assert.equal(fixture.store.get('cflag:20:201'), 1);
});

test('NTR 再捕获（201>=1 && CFLAG:650==1）愛/淫乱档：清 650=0', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('cflag:20:201', 1);
    f.store.set('cflag:20:650', 1);
    f.store.set('talent:20:85', 1);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.equal(fixture.store.get('cflag:20:650'), 0);
  assert.equal(fixture.store.get('cflag:20:201'), 1);
});

test('屈服刻印 Lv1（201<2 && MARK:2==1）：推进到 2', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('cflag:20:201', 1);
    f.store.set('mark:20:2', 1);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.equal(fixture.store.get('cflag:20:201'), 2);
});

test('屈服刻印 Lv2（201<3 && MARK:2==2）男档：推进到 3', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('cflag:20:201', 2);
    f.store.set('mark:20:2', 2);
    f.store.set('talent:20:122', 1);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), [
    '「呃…，今天也要继续做那种事情啊…！？」',
  ]);
  assert.equal(fixture.store.get('cflag:20:201'), 3);
});

test('爱（201<6 && 85）：男档台词 + 推进到 6', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('cflag:20:201', 5);
    f.store.set('talent:20:85', 1);
    f.store.set('talent:20:122', 1);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.equal(fixture.store.get('cflag:20:201'), 6);
  assert.ok(
    fixture.text_lines().some((l) => l.includes('已经绝对不会再反抗您了')),
    fixture.text_lines().join('\n'),
  );
});

// —— k14_kojo2：二回目以降（经 EVENTTRAIN 尾档进入） ——

test('无助手时 EVENTTRAIN 尾档 CALL K14_KOJO2：反抗刻印Lv3 分档台词', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('cflag:20:201', 9); // 越过前段全部状态机分档
    f.store.set('mark:20:3', 3); // 反抗刻印Lv3
    f.store.set('talent:20:85', 0);
    f.store.set('talent:20:76', 0);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), [
    '「去死一死吧！！你这个又脏又可恶的魔王！！」',
  ]);
});

test('K14_KOJO2 淫乱档：RAND 三选一（rand=0 时首句）', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('cflag:20:201', 9);
    // MARK:2 是引擎给声明列的缺省 0 —— 不置 3 的话会先命中「屈服刻印Lv0」
    // 那支（原作同序，EVENT_K14_貴公子.ERB:427 起），淫乱支在真机上不可达。
    f.store.set('mark:20:2', 3);
    f.store.set('talent:20:76', 1);
    f.store.set('talent:20:85', 0);
    f.store.set('talent:20:122', 1);
  });
  const { k14_kojo2 } = fixture.load_module('kojo/kojo-k14-nobleman');
  // 随机三选一在篇目里由引擎的 Math.random 抽取（#890 结论 2：夹具换定序随机源）
  fixture.override_math_random(() => 0);
  try {
    await k14_kojo2(() => 0);
  } finally {
    fixture.restore_math_random();
  }
  assert.equal(
    fixture.text_lines()[0],
    '「啊~，魔王大人~，我啊…，一直都在这里等待着您的到来呢~」',
  );
});

// —— EVENTEND：调教结束 ——

test('EVENTEND 检查①口上开关<0 静默跳过', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('flag:7', -1);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTEND');
  assert.deepEqual(fixture.text_lines(), []);
});

test('EVENTEND 反発刻印Lv3+愛なし：去死台词', async () => {
  const fixture = await setup_k14((f) => {
    // BASE:0 是引擎给声明列的缺省 0，`<= 0` 就是死亡判定（handle_end 的第二道检查）：
    // 不置正数的话这一支在真机上按死人跳过，台词永远不会出。
    f.store.set('base:20:0', 1000);
    f.store.set('mark:20:3', 3);
    f.store.set('mark:20:2', 3);
    f.store.set('talent:20:85', 0);
    f.store.set('talent:20:122', 1);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTEND');
  assert.deepEqual(fixture.text_lines(), ['「嘁…！给我去死啊…！！！」']);
});

test('EVENTEND 爱（85）体力 500 未満：感谢台词（非魔族档）', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('talent:20:85', 1);
    f.store.set('base:20:0', 300);
    f.store.set('talent:20:314', 0);
    f.store.set('talent:20:122', 1);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTEND');
  assert.deepEqual(fixture.text_lines(), [
    '「啊…，今天真的是辛苦您了…，还真的是非常感谢呢~」',
  ]);
});

// —— kojo_message_com_14：空模板骨架的状态机（S2） ——
//
// K14 指令口上是未填写模板：PRINTFORMW 全空，行为契约 = 计数器推进 + 检查
// 分派。本节断言计数器写入与检查，不断言文本（空模板按原样保留，见模块头）。

test('COM 检查①口塞（TEQUIP:45 && SELECTCOM!=45）return 0', async () => {
  const fixture = await setup_k14((f, era_flag) => {
    era_flag.selectcom = 0; // 爱抚（若检查失效会被推进）
    f.store.set('tequip:20:45', 1);
    f.store.set('mark:20:2', 2);
  });
  const { kojo_message_com_14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  await kojo_message_com_14(() => 0);
  assert.equal(
    fixture.store.get('cflag:20:301'),
    undefined,
    '口塞检查：爱抚不得推进（检查删松即红）',
  );
});

test('COM 检查②失神（TFLAG:899）return 0', async () => {
  const fixture = await setup_k14((f, era_flag) => {
    era_flag.selectcom = 0;
    f.store.set('tflag:899', 1);
  });
  const { kojo_message_com_14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  await kojo_message_com_14(() => 0);
  assert.equal(fixture.store.get('cflag:20:301'), undefined);
});

test('COM 爱抚初回：置 CFLAG:301 = 1 并出空行', async () => {
  const fixture = await setup_k14((f, era_flag) => {
    era_flag.selectcom = 0;
    f.store.set('mark:20:2', 2); // 屈服刻印Lv2 档
  });
  const { kojo_message_com_14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  await kojo_message_com_14(() => 0);
  assert.equal(fixture.store.get('cflag:20:301'), 1);
  assert.equal(fixture.text_lines().length, 1); // 空模板仅一个空 PRINTFORMW
});

test('COM 爱抚二回目 淫乱（76）FLAG:7=2 上限旁路：置 301=6', async () => {
  const fixture = await setup_k14((f, era_flag) => {
    era_flag.selectcom = 0;
    f.store.set('cflag:20:301', 4);
    f.store.set('talent:20:76', 1);
  });
  const { kojo_message_com_14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  await kojo_message_com_14(() => 0);
  assert.equal(fixture.store.get('cflag:20:301'), 6);
});

test('COM 肛门爱抚二回目 润滑 Lv2 未満（P<500）：置 303=2（それ以外档）', async () => {
  const fixture = await setup_k14((f, era_flag) => {
    era_flag.selectcom = 2;
    f.store.set('cflag:20:303', 1);
    f.store.set('palam:20:3', 100);
    f.store.set('delta:20:3', 0);
  });
  const { kojo_message_com_14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  await kojo_message_com_14(() => 0);
  // 无淫乱/爱/屈服Lv3 → 「それ以外」档（CFLAG:223 <= 1 || FLAG:7==2 成立）
  assert.equal(fixture.store.get('cflag:20:303'), 2);
});

test('COM 穿环初回 淫乱＋未装（CFLAG:7 & P==0）：置 CFLAG:348 = 1', async () => {
  const fixture = await setup_k14((f, era_flag) => {
    era_flag.selectcom = 87;
    f.store.set('talent:20:76', 1);
  });
  // piercing_state.p 由 com87 写入（本测试直接注入）
  const { kojo_message_com_14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  const ps = fixture.load_module('system/train/piercing-state');
  ps.piercing_state.p = 1; // 両乳首
  await kojo_message_com_14(() => 0);
  assert.ok(fixture.text_lines().length >= 1); // 空模板分档至少 1 行
  assert.equal(
    fixture.store.get('cflag:20:348'),
    1,
    '穿环初回写回 CFLAG:348 = 1',
  );
});

// —— S3：DOG / PALAMCNG / MARKCNG / SELF / 迷宫 / 肉便器 / 胜利 / 攻击 / 死斗场 ——

test('COM 兽奸检查（TEQUIP:89）CALL DOG：走兽奸计数器（爱抚初回→301=1）', async () => {
  const fixture = await setup_k14((f, era_flag) => {
    era_flag.selectcom = 0;
    f.store.set('tequip:20:89', 1);
    f.store.set('mark:20:2', 1); // 屈服刻印Lv1（兽奸爱抚初回·それ以外）
  });
  const { kojo_message_com_14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  await kojo_message_com_14(() => 0);
  assert.equal(fixture.store.get('cflag:20:301'), 1);
});

test('COM 死斗场检查（TEQUIP:55）CALL COLOSSEUM：55 号指令空行返回', async () => {
  const fixture = await setup_k14((f, era_flag) => {
    era_flag.selectcom = 55;
    f.store.set('tequip:20:55', 1);
  });
  const { kojo_message_com_14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  await kojo_message_com_14(() => 0);
  assert.ok(fixture.text_lines().length >= 1);
});

test('PALAMCNG 首次润滑超Lv2（P1>500 && CFLAG:221==0）：置 221=1', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('palam:20:3', 600);
    f.store.set('delta:20:3', 0);
    f.store.set('talent:20:85', 1);
  });
  const { kojo_message_palamcng_14 } = fixture.load_module(
    'kojo/kojo-k14-nobleman',
  );
  await kojo_message_palamcng_14(() => 0);
  assert.equal(fixture.store.get('cflag:20:221'), 1);
});

test('PALAMCNG 首次耻情超Lv2（P3 = PALAM:8 + UP:8 > 500 && CFLAG:223==0）：置 223=1', async () => {
  // 耻情块 P = PALAM:8 + UP:8，#493 修前读的是 train 域不存在的「耻情」
  // （同域只有 delta:8 的「耻情增量」），NaN > PALAMLV:2 恒假、本块恒不成立
  const fixture = await setup_k14((f) => {
    f.store.set('palam:20:8', 600);
    f.store.set('delta:20:8', 0);
  });
  const { kojo_message_palamcng_14 } = fixture.load_module(
    'kojo/kojo-k14-nobleman',
  );
  await kojo_message_palamcng_14(() => 0);
  assert.equal(fixture.store.get('cflag:20:223'), 1, '首次耻情 Lv2 置 223=1');
  assert.equal(fixture.text_lines().length, 1, '耻情超 Lv2 出一行');
});

test('PALAMCNG 首次耻情超Lv2 的算式含增量：PALAM:8 + UP:8 一起过阈值', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('palam:20:8', 400);
    f.store.set('delta:20:8', 200); // 400 + 200 = 600 > PALAMLV:2
  });
  const { kojo_message_palamcng_14 } = fixture.load_module(
    'kojo/kojo-k14-nobleman',
  );
  await kojo_message_palamcng_14(() => 0);
  assert.equal(fixture.store.get('cflag:20:223'), 1, '增量计入 P3');
});

test('PALAMCNG 首次恐怖超Lv2（P4 = PALAM:10 + UP:10 > 500 && CFLAG:224==0）：置 224=1', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('palam:20:10', 600);
    f.store.set('delta:20:10', 0);
  });
  const { kojo_message_palamcng_14 } = fixture.load_module(
    'kojo/kojo-k14-nobleman',
  );
  await kojo_message_palamcng_14(() => 0);
  assert.equal(fixture.store.get('cflag:20:224'), 1, '首次恐怖 Lv2 置 224=1');
  assert.equal(fixture.text_lines().length, 1, '恐怖超 Lv2 出一行');
});

test('PALAMCNG 阈值闸恰在 PALAMLV:2（500）：> 而非 >=，500 不触发、501 触发', async () => {
  // 两处阈值都是 `P > PALAMLV:2`，阈值本身不算命中——门槛条件
  // 写成 >= 会把恰好 500 的情形也触发（边界的两个方向各断言一次）。
  const cases = [
    { name: '耻情 500', index: 8, cflag: 223, value: 500, fires: false },
    { name: '耻情 501', index: 8, cflag: 223, value: 501, fires: true },
    { name: '恐怖 500', index: 10, cflag: 224, value: 500, fires: false },
    { name: '恐怖 501', index: 10, cflag: 224, value: 501, fires: true },
  ];
  for (const item of cases) {
    const fixture = await setup_k14((f) => {
      f.store.set(`palam:20:${item.index}`, item.value);
      f.store.set(`delta:20:${item.index}`, 0);
    });
    const { kojo_message_palamcng_14 } = fixture.load_module(
      'kojo/kojo-k14-nobleman',
    );
    await kojo_message_palamcng_14(() => 0);
    // 未写入的序号读出 undefined（issue #13），未触发即等于「没写」
    assert.equal(
      fixture.store.get(`cflag:20:${item.cflag}`) ?? 0,
      item.fires ? 1 : 0,
      `PALAMLV:2 边界 ${item.name}`,
    );
    assert.equal(
      fixture.text_lines().length,
      item.fires ? 1 : 0,
      `PALAMLV:2 边界 ${item.name}`,
    );
  }
});

test('MARKCNG 苦痛刻印 Lv3 初回（TFLAG:22==3 && CFLAG:297==0）：置 297=1', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('tflag:22', 3);
  });
  const { kojo_message_markcng_14 } = fixture.load_module(
    'kojo/kojo-k14-nobleman',
  );
  await kojo_message_markcng_14(() => 0);
  assert.equal(fixture.store.get('cflag:20:297'), 1);
});

test('SELF 调教后性交（TFLAG:13==4）空模板：置 CFLAG:264=1', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('tflag:13', 4);
  });
  const { self_kojo_k14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  await self_kojo_k14({ q: 0 }, () => 0);
  assert.equal(fixture.store.get('cflag:20:264'), 1);
});

test('DUNGEON_VICTORY 臆病（TALENT:10）：弱气台词（整句日文已归一）', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('talent:20:10', 1);
  });
  const { dungeon_victory_k14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  await dungeon_victory_k14({ target: 20 }, () => 0);
  assert.ok(
    fixture
      .text_lines()
      .some((l) => l.includes('魔的力量、居然强大到了这种地步')),
    fixture.text_lines().join('\n'),
  );
});

test('DUNGEON_ATTACK 侵攻中（CFLAG:1==2）反抗的（TALENT:11）：威势台词', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('cflag:20:1', 2);
    f.store.set('talent:20:11', 1);
  });
  const { dungeon_attack_k14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  // 三选一在篇目里由引擎的 Math.random 抽取（#890 结论 2：夹具换定序随机源）
  fixture.override_math_random(() => 0);
  try {
    await dungeon_attack_k14({ target: 20 }, () => 0);
  } finally {
    fixture.restore_math_random();
  }
  assert.ok(fixture.text_lines().length >= 1);
  assert.ok(
    fixture.text_lines().some((l) => l.includes('怪物') || l.includes('不净')),
    fixture.text_lines().join('\n'),
  );
});

test('BENKI FLAG:62==9 野外露出配信（常识改写）：填了的台词 + %SELF_CALL(A)% 渲染', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('flag:62', 9);
    f.store.set('flag:63', 1);
    f.store.set('talent:20:122', 0);
  });
  const { benki_koujo_k14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  await benki_koujo_k14(() => 0);
  const lines = fixture.text_lines();
  assert.ok(
    lines.some((l) => l.includes('元冒险者的')),
    lines.join('\n'),
  );
  assert.ok(!lines.some((l) => l.includes('%SELF_CALL')), lines.join('\n'));
});

// —— S4：NTR / 处刑系 / ENTERENEMY / 迎击奖惩 / GOBI ——

test('NTR 再捕获（P==1 处女丧失档）：CFLAG:650 置 1、场景 651 置 1', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('talent:20:76', 1); // 陥落済
  });
  const { ntr_koujo_k14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  await ntr_koujo_k14(() => 0, 1);
  assert.equal(fixture.store.get('cflag:20:650'), 1);
  assert.equal(fixture.store.get('cflag:20:651'), 1);
});

test('ENTERENEMY 反抗的（TALENT:11）：威势台词', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('talent:20:11', 1);
  });
  const { enterenemy_koujo_k14 } = fixture.load_module(
    'kojo/kojo-k14-nobleman',
  );
  await enterenemy_koujo_k14({ target: 20 });
  assert.deepEqual(
    fixture.text_lines(),
    ['「魔王！　不可原谅！」'],
    'ENTERENEMY 反抗的档原文',
  );
});

test('GOHOUBI_REQUEST CFLAG:504==4：接吻奖励台词（%SAVESTR:A% 渲染）', async () => {
  const fixture = await setup_k14((f) => {
    f.store.set('cflag:20:504', 4);
  });
  const { gohoubi_request_koujo_k14 } = fixture.load_module(
    'kojo/kojo-k14-nobleman',
  );
  await gohoubi_request_koujo_k14(20);
  assert.deepEqual(
    fixture.text_lines(),
    ['貴公子提出了回来之后想与你接吻的奖励。'],
    'GOHOUBI_REQUEST 接吻(4)档原文（%SAVESTR:A% → 角色称呼）',
  );
});

test('#625 GOHOUBI_REQUEST CFLAG:504 1/2/3：兽名与前后文是同一行', async () => {
  // 兽名三档段（前缀 PRINTFORM + IF/ELSEIF 三档 + PRINTFORMW 收行）是一整行
  // （无后缀 PRINT 不换行），曾拆成五条 era.print（#625）。断言整行文本，不是只查片段
  const cases = [
    [1, '狗'],
    [2, '猪'],
    [3, '马'],
  ];
  for (const [req, beast] of cases) {
    const fixture = await setup_k14((f) => {
      f.store.set('cflag:20:504', req);
    });
    const { gohoubi_request_koujo_k14 } = fixture.load_module(
      'kojo/kojo-k14-nobleman',
    );
    await gohoubi_request_koujo_k14(20);
    assert.deepEqual(
      fixture.text_lines(),
      [`貴公子提出了想要和${beast}进行交配的奖励。`],
      `CFLAG:504==${req}：兽名与前后文落在同一行（#625）`,
    );
  }
});

test('GOBI 语尾 ARG:0==1（得意）：哦~♪（返回文字，#570）', async () => {
  const fixture = await setup_k14();
  const { gobi_koujo_k14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  assert.equal(await gobi_koujo_k14(1, () => 0), '哦~♪', 'GOBI 得意档语尾原文');
  assert.deepEqual(fixture.text_lines(), [], '语尾真身不得自行打印');
});

test('GOBI 语尾 ARG:0==0 随机三选（rand=0 → 啦。）（返回文字）', async () => {
  const fixture = await setup_k14();
  const { gobi_koujo_k14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  assert.equal(await gobi_koujo_k14(0, () => 0), '啦。', 'GOBI 默认档首支原文');
});

// —— #688：SELECTCOM 30 手淫「侍奉精神Lv3以上」档不再要求爱慕 ——

test('SELECTCOM 30 手淫：侍奉精神Lv3以上档不再要求爱慕（#688），口上开关关闭时在 CFLAG:331=2 命中推进到 3', async () => {
  const fixture = await setup_k14((f, era_flag) => {
    era_flag.selectcom = 30;
    f.store.set('flag:7', 0); // 口上开关关闭，档推进上限生效
    f.store.set('cflag:20:331', 2);
    f.store.set('abl:20:16', 3);
  });
  const { kojo_message_com_14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  await kojo_message_com_14(() => 0);
  assert.deepEqual(fixture.text_lines(), ['']);
  assert.equal(fixture.store.get('cflag:20:331'), 3, 'CFLAG:331 推进到 3');
});

test('DOG_KOJO_14 SC30 手淫：侍奉精神Lv3以上档不再要求爱慕（#688），口上开关关闭时在 CFLAG:331=2 命中推进到 3', async () => {
  const fixture = await setup_k14((f, era_flag) => {
    era_flag.selectcom = 30;
    f.store.set('tequip:20:89', 1); // 兽奸检查岔去 DOG_KOJO_14
    f.store.set('flag:7', 0); // 口上开关关闭，档推进上限生效
    f.store.set('cflag:20:331', 2);
    f.store.set('abl:20:16', 3);
  });
  const { kojo_message_com_14 } = fixture.load_module('kojo/kojo-k14-nobleman');
  await kojo_message_com_14(() => 0);
  assert.deepEqual(fixture.text_lines(), ['']);
  assert.equal(fixture.store.get('cflag:20:331'), 3, 'CFLAG:331 推进到 3');
});

// —— #688：SELECTCOM 56 交谈无摄像分支首档回正为淫乱（TALENT:76），爱慕二档不再被遮蔽 ——

test('SELECTCOM 56 交谈无摄像分支：首档回正为淫乱（#688），淫乱与爱慕档在口上开关关闭时各命中推进', async () => {
  const lewd = await setup_k14((f, era_flag) => {
    era_flag.selectcom = 56;
    f.store.set('flag:7', 0); // 口上开关关闭，档推进上限生效
    f.store.set('cflag:20:357', 3);
    f.store.set('talent:20:76', 1);
  });
  const { kojo_message_com_14 } = lewd.load_module('kojo/kojo-k14-nobleman');
  await kojo_message_com_14(() => 0);
  assert.deepEqual(lewd.text_lines(), ['']);
  assert.equal(lewd.store.get('cflag:20:357'), 4, '淫乱首档推进到 4');

  const love = await setup_k14((f, era_flag) => {
    era_flag.selectcom = 56;
    f.store.set('flag:7', 0); // 口上开关关闭，档推进上限生效
    f.store.set('cflag:20:357', 2);
    f.store.set('talent:20:85', 1);
  });
  const mod = love.load_module('kojo/kojo-k14-nobleman');
  await mod.kojo_message_com_14(() => 0);
  assert.deepEqual(love.text_lines(), ['']);
  assert.equal(love.store.get('cflag:20:357'), 3, '爱慕二档推进到 3');
});
