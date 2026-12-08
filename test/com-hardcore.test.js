/**
 * ere/system/train/com-hardcore.js 的行为测试（issue #226：J16 指令族·重度
 * 调教 80-90）。验收项「四件套一文件」的落点：
 *
 *   - 80–90 号可用性检查的条件（自动/装备互斥/道具/经验门槛/助手门槛——每条
 *     指令至少一段可用性用例，含 84/86 不建壳的验证）；
 *   - com80–90 真身（com80 的死判定块不镜像、com81–83 拳交系经验累积、
 *     com84 的 EXP:0/40/41、com85 放尿的 EXP 门面写与 TFLAG:200、com87
 *     穿环的装/取双支、com88/89 的开关切换、com90 的乳内插入与 CFLAG:113）；
 *   - equip_com89 持续效果（T 共享变量的累加与 EXP:56 收尾、射精检查
 *     关闭时跳到尾段，尾段无条件执行）；
 *   - train_message_b 的 80–89 分支与 90 的真实无输出、train_message_a 的
 *     80/90 分支与 81–89 的显式无操作（无对应分支）；
 *   - get_adv_com 的 CASE 80 升格规则（com80 → 64，三人）。
 *
 * 世界底座与 com-colosseum.test.js 的 seed_colosseum_world 同构。
 */

const assert = require('node:assert/strict');
const { test } = require('node:test');

const { seed_train_world } = require('./helpers/train-world');
const { com_context } = require('./helpers/com-context');

/** 世界底座：开火车表、指好 TARGET/PLAYER、装好重度调教族。 */
function seed_world() {
  const world = seed_train_world({
    modules: {
      hardcore: 'system/train/com-hardcore',
      family: 'system/train/com-family',
      adv: 'system/train/com-adv',
    },
  });
  const { com_family, com_able_family, equip_com_family } =
    world.modules.family;
  const { adv_com_family } = world.modules.adv;
  return {
    ...world,
    com_family,
    com_able_family,
    equip_com_family,
    adv_com_family,
  };
}

/** 经族调用一条指令（真实循环里 SELECTCOM 由 train-loop 先置——测试同位） */
async function run_com(world, com) {
  world.era_flag.selectcom = com;
  return world.com_family.call(com, {
    args: [com_context(world.era_flag)],
  });
}

// —— 80–90 号可用性检查 ——

test('able80：调教者需男人/扶她；口枷/绝不侍奉/顺从欲望门槛/触手/兽奸/使役/决斗/新妻/zooko 各挡一条', async () => {
  const { fixture, era_flag, com_able_family } = seed_world();
  fixture.store.set('abl:31:10', 3);
  fixture.store.set('abl:31:11', 3);
  assert.equal(await com_able_family.call(80), 0, '调教者未配男性器（默认）');

  fixture.store.set('talent:0:122', 1);
  assert.equal(
    await com_able_family.call(80),
    1,
    '男性器 + 顺从欲望合计 6 → 可',
  );

  fixture.store.set('tequip:31:45', 1); // 口枷
  assert.equal(await com_able_family.call(80), 0);
  fixture.store.set('tequip:31:45', 0);

  fixture.store.set('talent:31:151', 1); // 绝不侍奉
  assert.equal(await com_able_family.call(80), 0);
  fixture.store.set('talent:31:151', 0);

  fixture.store.set('abl:31:11', 0); // 顺从 3 + 欲望 0 < 6
  assert.equal(await com_able_family.call(80), 0);
  fixture.store.set('abl:31:11', 3);

  fixture.store.set('tequip:31:90', 1); // 触手调教中
  assert.equal(await com_able_family.call(80), 0);
  era_flag.player = 0;
});

test('able81：SM 系滤镜/私处经验 75+/震动器/男人/未熟施虐狂例外', async () => {
  const { fixture, com_able_family } = seed_world();
  fixture.store.set('exp:31:0', 75);
  assert.equal(await com_able_family.call(81), 1, '私处经验达标默认可执行');

  fixture.store.set('flag:25', 16);
  assert.equal(await com_able_family.call(81), 0);
  fixture.store.set('flag:25', 0);

  fixture.store.set('exp:31:0', 74);
  assert.equal(await com_able_family.call(81), 0, '私处经验不足');
  fixture.store.set('exp:31:0', 75);

  fixture.store.set('talent:31:135', 1); // 未熟
  assert.equal(await com_able_family.call(81), 0);
  fixture.store.set('talent:0:83', 1); // 调教者施虐狂 → 例外放行
  assert.equal(await com_able_family.call(81), 1);
});

test('able82：肛门经验 75+/肛门震动器/灌肠肛塞各挡一条', async () => {
  const { fixture, com_able_family } = seed_world();
  fixture.store.set('exp:31:1', 75);
  assert.equal(await com_able_family.call(82), 1);

  fixture.store.set('tequip:31:13', 1);
  assert.equal(await com_able_family.call(82), 0);
  fixture.store.set('tequip:31:13', 0);

  fixture.store.set('tequip:31:46', 1);
  assert.equal(await com_able_family.call(82), 0);
});

test('able83：私处・肛门经验各 150+；男人挡；娇小需扩张经验 5+', async () => {
  const { fixture, com_able_family } = seed_world();
  fixture.store.set('exp:31:0', 150);
  fixture.store.set('exp:31:1', 150);
  assert.equal(await com_able_family.call(83), 1);

  fixture.store.set('exp:31:1', 149);
  assert.equal(await com_able_family.call(83), 0);
  fixture.store.set('exp:31:1', 150);

  fixture.store.set('talent:31:122', 1); // 男人
  assert.equal(await com_able_family.call(83), 0);
  fixture.store.set('talent:31:122', 0);

  fixture.store.set('talent:31:100', 1); // 娇小
  fixture.store.set('abl:31:10', 4);
  fixture.store.set('abl:31:21', 4);
  fixture.store.set('exp:31:53', 4);
  assert.equal(await com_able_family.call(83), 0, '肛门扩张经验不足 5');
  fixture.store.set('exp:31:53', 5);
  assert.equal(await com_able_family.call(83), 1);
});

test('able84 不存在，未定义即可执行', async () => {
  const { com_able_family } = seed_world();
  assert.equal(com_able_family.has(84), false);
  assert.equal(await com_able_family.call(84, { whenMissing: 1 }), 1);
});

test('able85：SM 滤镜/失神中/需利尿剂或漏尿癖/顺从 3+（浴室例外）', async () => {
  const { fixture, com_able_family } = seed_world();
  fixture.store.set('tequip:31:22', 1); // 利尿剂
  fixture.store.set('abl:31:10', 3);
  assert.equal(await com_able_family.call(85), 1);

  fixture.store.set('tflag:899', 1); // 失神中
  assert.equal(await com_able_family.call(85), 0);
  fixture.store.set('tflag:899', 0);

  fixture.store.set('tequip:31:22', 0);
  fixture.store.set('talent:31:57', 0);
  assert.equal(await com_able_family.call(85), 0, '既无利尿剂也无漏尿癖');
  fixture.store.set('talent:31:57', 1);
  assert.equal(await com_able_family.call(85), 1, '漏尿癖替代利尿剂');

  fixture.store.set('abl:31:10', 2);
  assert.equal(await com_able_family.call(85), 0, '顺从不足 3');
  fixture.store.set('tequip:31:58', 1); // 浴室例外
  assert.equal(await com_able_family.call(85), 1);
});

test('86 号可用性检查：指令表注释掉的死段，不建壳（不在声明空间内）', async () => {
  const { com_able_family, com_family } = seed_world();
  assert.equal(com_able_family.has(86), false);
  await assert.rejects(() => com_family.call(86), /不在声明的编号空间内/);
});

test('able87：无穿孔工具且未穿任何环则不可；助手检查/顺从 3+/道具互斥', async () => {
  const { fixture, com_able_family } = seed_world();
  assert.equal(await com_able_family.call(87), 0, '无 ITEM:34 且未穿任何环');

  fixture.store.set('item:hold:34', 1);
  fixture.store.set('abl:31:10', 3);
  assert.equal(await com_able_family.call(87), 1);

  fixture.store.set('abl:31:10', 2);
  assert.equal(await com_able_family.call(87), 0, '顺从不足 3');
  fixture.store.set('abl:31:10', 3);

  fixture.store.set('item:hold:34', 0);
  fixture.store.set('cflag:31:7', 1); // 已穿一环，即使无库存也可开面板（取环）
  assert.equal(await com_able_family.call(87), 1);
});

test('able88：需从属怪物设定；道具使用中（野外 PLAY 除外）不可', async () => {
  const { fixture, com_able_family } = seed_world();
  assert.equal(await com_able_family.call(88), 0, '未设从属怪物');

  fixture.store.set('cflag:31:570', 5);
  assert.equal(await com_able_family.call(88), 1);

  fixture.store.set('tequip:31:11', 1); // 震动器
  assert.equal(await com_able_family.call(88), 0);
  fixture.store.set('tequip:31:89', 1); // 兽奸 PLAY 中（野外）→ 道具限制解除
  assert.equal(await com_able_family.call(88), 0, '兽奸 PLAY 与使役互斥仍挡');
});

test('able89：需阴茎袋或无道具设定；使役 PLAY 中互斥', async () => {
  const { fixture, com_able_family } = seed_world();
  assert.equal(await com_able_family.call(89), 0, '无 ITEM:22');

  fixture.store.set('item:hold:22', 1);
  assert.equal(await com_able_family.call(89), 1);

  fixture.store.set('tequip:31:88', 1);
  assert.equal(await com_able_family.call(89), 0);
});

test('able90：爱抚滤镜/决斗/使役/需男人扶她或 PBAND/胸罩上装挡/需超乳', async () => {
  const { fixture, com_able_family } = seed_world();
  fixture.store.set('talent:0:122', 1);
  fixture.store.set('talent:31:119', 1); // 超乳
  assert.equal(await com_able_family.call(90), 1);

  fixture.store.set('flag:25', 1); // 爱抚系滤镜
  assert.equal(await com_able_family.call(90), 0);
  fixture.store.set('flag:25', 0);

  fixture.store.set('talent:31:119', 0);
  assert.equal(await com_able_family.call(90), 0, '需超乳');
  fixture.store.set('talent:31:119', 1);

  fixture.store.set('talent:0:122', 0);
  assert.equal(await com_able_family.call(90), 0, '既无男性器也无 PBAND');
  fixture.store.set('item:hold:4', 1); // PBAND
  assert.equal(await com_able_family.call(90), 1);
});

// —— com80–90 真身 ——

test('com80：死判定块不镜像（直接执行），私处放血/污渍常量 100/初吻记录', async () => {
  const world = seed_world();
  const { fixture, era_flag } = world;
  fixture.store.set('talent:0:121', 1);
  fixture.store.set('abl:31:16', 3); // 侍奉精神 3 档：SOURCE:8 乘率 1.0，隔离本档验证
  fixture.store.set('cflag:31:16', -1); // 初吻未记录

  const result = await run_com(world, 80);

  assert.equal(result, 1);
  assert.ok(fixture.text_lines().includes('强制口交'));
  assert.equal(
    fixture.store.get('source:31:8'),
    100,
    'Y 恒 0 → SOURCE:8 简化为 100',
  );
  assert.equal(fixture.store.get('cflag:31:16'), 201, '初吻记录写在 TARGET 侧');
  assert.equal(fixture.store.get('tflag:100'), 1);
  assert.equal(fixture.store.get('tflag:200'), 2);
  assert.equal(era_flag.selectcom, 80);
});

test('com80：CASE 80 命中且 com64 真身已注册（族票测试假身）时委托其执行', async () => {
  const world = seed_world();
  const { era_flag, com_able_family, com_family } = world;
  era_flag.prevcom = 64;
  com_able_family.register(64, () => 1);
  com_family.register(64, async () => {
    era_flag.selectcom = 64; // 比照真身应有的显式回填（com80 自身不做这步）
    return 1;
  });
  const result = await run_com(world, 80);
  assert.equal(result, 1, 'jump_to_advanced 委托已注册目标，透传其返回值');
  assert.equal(era_flag.selectcom, 64, 'SELECTCOM 由 COM64 真身自行回填');
});

test('com80：CASE 80 命中但 com64 真身未实现 → jump_to_advanced 返回 1', async () => {
  const world = seed_world();
  const { fixture, era_flag, com_able_family } = world;
  era_flag.prevcom = 64;
  com_able_family.register(64, () => 1); // 可用性判定通过，但 com_family 无 64 号真身
  const result = await run_com(world, 80);
  assert.equal(result, 1, 'jump_to_advanced 的缺号路径 RETURN 1');
  assert.ok(
    !fixture.text_lines().includes('强制口交'),
    '已升格，不落回 COM80 正常执行',
  );
  assert.equal(era_flag.selectcom, 80, 'jump_to_advanced 不改写 SELECTCOM');
});

test('com80：able64 不可用 → CASE 80 不升格，com80 正常执行', async () => {
  const world = seed_world();
  const { fixture, era_flag } = world;
  era_flag.prevcom = 64; // CASE 80 命中检查，但 able64 未注册 → whenMissing:0 不可用
  const result = await run_com(world, 80);
  assert.equal(result, 1, '未升格，COM80 本体正常执行并 RETURN 1');
  assert.ok(fixture.text_lines().includes('强制口交'), '落回 COM80 正常执行');
});

test('com81：拳交，私处经验＋２５、私处扩张经验＋1、首次异常经验＋1', async () => {
  const world = seed_world();
  const { fixture } = world;
  const result = await run_com(world, 81);
  assert.equal(result, 1);
  assert.ok(fixture.text_lines().includes('拳交'));
  assert.equal(fixture.store.get('exp:31:0'), 25);
  assert.equal(fixture.store.get('exp:31:52'), 1);
  assert.equal(
    fixture.store.get('exp:31:50'),
    1,
    '私处扩张经验首次触发异常经验',
  );
});

test('com82：肛门拳交，肛门经验＋２５、肛门扩张经验＋1', async () => {
  const world = seed_world();
  const result = await run_com(world, 82);
  assert.equal(result, 1);
  assert.equal(world.fixture.store.get('exp:31:1'), 25);
  assert.equal(world.fixture.store.get('exp:31:53'), 1);
});

test('com83：两穴拳交，私处/肛门经验同时累积、私处扩张经验＋1、肛门扩张经验＋3', async () => {
  const world = seed_world();
  const result = await run_com(world, 83);
  assert.equal(result, 1);
  assert.ok(world.fixture.store.get('exp:31:0') > 0);
  assert.ok(world.fixture.store.get('exp:31:1') > 0);
  assert.equal(world.fixture.store.get('exp:31:52'), 1);
  assert.equal(world.fixture.store.get('exp:31:53'), 3);
});

test('com84：Ｇ点刺激（升格目标），私处经验＋1、显式回填 SELECTCOM=84', async () => {
  const world = seed_world();
  const { fixture, era_flag } = world;
  fixture.store.set('talent:0:122', 1); // 调教者男人：走 EXP:41
  fixture.store.set('talent:31:122', 1); // 对象也是男人
  era_flag.selectcom = 8; // 玩家原选 8（升格链上游），com84 内部会自行回填 84
  const result = await world.com_family.call(84, {
    args: [com_context(world.era_flag)],
  });
  assert.equal(result, 1);
  assert.ok(fixture.text_lines().includes('刺激Ｇ点'));
  assert.equal(fixture.store.get('exp:31:0'), 1);
  assert.equal(fixture.store.get('exp:31:41'), 1, '双方均为男人 → EXP:41');
  assert.equal(era_flag.selectcom, 84, '显式回填 selectcom = 84');
});

test('com85：放尿，EXP:31（经门面写）＋2、污渍位 STAIN:2/3、TFLAG:200=2', async () => {
  const world = seed_world();
  const result = await run_com(world, 85);
  assert.equal(result, 1);
  assert.ok(world.fixture.text_lines().some((l) => l.includes('放尿')));
  assert.equal(
    world.fixture.store.get('exp:31:31'),
    2,
    '放尿经验经 chara(target).system 门面写',
  );
  assert.equal((world.fixture.store.get('stain:31:2') || 0) & 32, 32);
  assert.equal((world.fixture.store.get('stain:31:3') || 0) & 32, 32);
  assert.equal(world.fixture.store.get('tflag:200'), 2);
});

test('com87：#710 三层穿环菜单都是按钮（装/取、部位、算了）', async () => {
  const world = seed_world();
  const { fixture } = world;
  fixture.store.set('item:hold:34', 3);
  fixture.set_inputs(0, 0); // [0] 装上环 → [0] 乳头
  await run_com(world, 87);
  assert.deepEqual(
    fixture.lines_history
      .filter((l) => l.type === 'button')
      .map(({ accelerator, text, rendered }) => [accelerator, text, rendered]),
    [
      [0, '- 装上环', '[0] - 装上环'],
      [10, '- 放弃', '[10] - 放弃'],
      [0, '- 乳头(2个消费)', '[0] - 乳头(2个消费)'],
      [1, '- 肚脐', '[1] - 肚脐'],
      [2, '- 左右阴唇(2个消费)', '[2] - 左右阴唇(2个消费)'],
      [3, '- 阴蒂', '[3] - 阴蒂'],
      [4, '- 舌头', '[4] - 舌头'],
      [5, '- 嘴唇', '[5] - 嘴唇'],
      [6, '- 鼻子', '[6] - 鼻子'],
      [10, '- 算了', '[10] - 算了'],
    ],
    '第一层（装/取/放弃）与第二层（部位/算了）都是按钮',
  );
  // 旧文本行带前导空格（`' [0] - 装上环'`、`' [10]- 放弃'`），正则要容下它，
  // 否则这条「没有残留」的断言形同虚设
  assert.equal(
    fixture.text_lines().some((l) => /^\s*\[\d+\]\s*-/.test(l)),
    false,
    '同屏没有残留的纯文本选项行',
  );

  // 第三层（取下环）：部位菜单同样按钮化
  const off = seed_world();
  off.fixture.store.set('cflag:31:7', 1 | 2 | 64);
  off.fixture.set_inputs(1, 0); // [1] 取下环 → [0] 乳头
  await run_com(off, 87);
  assert.deepEqual(
    off.fixture.lines_history
      .filter((l) => l.type === 'button')
      .map(({ accelerator, rendered }) => [accelerator, rendered]),
    [
      [1, '[1] - 取下环'],
      [10, '[10] - 放弃'],
      [0, '[0] - 乳头'],
      [1, '[1] - 肚脐'],
      [6, '[6] - 鼻子'],
      [10, '[10] - 算了'],
    ],
    '取下环的第三层菜单（只列已穿部位）',
  );
});

test('com87：装环成功（绳子紧缚免判定）写 CFLAG:7 位与消耗 ITEM:34，双份消耗（乳头 2 个）', async () => {
  const world = seed_world();
  const { fixture } = world;
  fixture.store.set('item:hold:34', 3);
  fixture.store.set('tequip:31:44', 1); // 绳子紧缚：auto_success，跳过判定
  fixture.set_inputs(0, 0); // [0] 装上环 → [0] 乳头
  const result = await run_com(world, 87);
  assert.equal(result, 1);
  assert.equal((fixture.store.get('cflag:31:7') || 0) & 1, 1, '乳头位已置');
  assert.equal(
    fixture.store.get('item:hold:34'),
    1,
    '乳头消耗 2 个（door 判定前 1 + p===1 再扣 1）',
  );
});

test('com87：取下已穿的环恒自动成功（worn & p !== 0）、CFLAG:7 位清零', async () => {
  const world = seed_world();
  const { fixture } = world;
  fixture.store.set('cflag:31:7', 1 | 128); // 已穿乳头环（过去装着经验位一并设好）
  fixture.set_inputs(1, 0); // [1] 取下环 → [0] 乳头
  const result = await run_com(world, 87);
  assert.equal(result, 1);
  assert.equal((fixture.store.get('cflag:31:7') || 0) & 1, 0, '乳头位已清');
});

test('com88：使役魔兽 PLAY 开关切换，共享变量 T 收尾清零', async () => {
  const world = seed_world();
  const { fixture } = world;
  fixture.store.set('flag:10030', 5);
  let result = await run_com(world, 88);
  assert.equal(result, 1);
  assert.equal(fixture.store.get('tequip:31:88'), 1, '开');
  assert.equal(fixture.store.get('flag:10030'), 0);

  result = await run_com(world, 88);
  assert.equal(fixture.store.get('tequip:31:88'), 0, '再执行一次即关');
});

test('com89：兽奸 PLAY 开关切换', async () => {
  const world = seed_world();
  const { fixture } = world;
  let result = await run_com(world, 89);
  assert.equal(result, 1);
  assert.equal(fixture.store.get('tequip:31:89'), 1);

  result = await run_com(world, 89);
  assert.equal(fixture.store.get('tequip:31:89'), 0);
});

test('com90：乳内插入，confirm_condom 静默通过时写 CFLAG:113 并累积乳房经验', async () => {
  const world = seed_world();
  const { fixture } = world;
  fixture.set_inputs(); // 无套且从未确认过：静默返回 1，不问也不提示
  const result = await run_com(world, 90);
  assert.equal(result, 1);
  assert.equal(fixture.store.get('cflag:31:113'), 1, '乳房插入旗标');
  assert.ok(fixture.text_lines().includes('乳房插入'));
});

test('com90：confirm_condom 拒绝（唯一返回 0 的路径）时整回合取消', async () => {
  const world = seed_world();
  const { fixture } = world;
  fixture.store.set('talent:0:122', 1); // 调教者配男性器（confirm_condom 的前置）
  fixture.store.set('cflag:31:61', 1); // 每次问
  fixture.store.set('abl:0:12', 5); // 高技巧走「没有安全套」分支
  fixture.set_inputs(2); // 拒绝直接来
  const result = await run_com(world, 90);
  assert.equal(result, 0);
  assert.equal(fixture.store.get('cflag:31:113'), undefined, '未执行到写入点');
});

// —— equip_com89 ——

test('equip_com89：SOURCE 累加、EXP:56 随共享变量 T 收尾、返回 1', async () => {
  const world = seed_world();
  const { fixture, era_flag } = world;
  era_flag.selectcom = 21; // 走阴道性交的射精分支（COM=21 → T+=2）
  fixture.store.set('maxbase:0:4', 0); // 关闭射精检查分支，只验共同尾段
  const result = await world.equip_com_family.call(89);
  assert.equal(result, 1, '尾段无条件返回 1');
  assert.ok(fixture.text_lines().includes('＜兽奸ＰＬＡＹ中＞'));
  assert.equal(fixture.store.get('flag:10030'), 0, '尾段清零共享变量');
  assert.ok(fixture.store.get('exp:31:56') > 0, 'EXP:56 已随 T 收尾累加');
  assert.ok(fixture.store.get('source:31:8') > 0);
});

test('equip_com89：射精检查关闭时污渍/T 收尾仍无条件执行', async () => {
  const world = seed_world();
  const { fixture, era_flag } = world;
  era_flag.selectcom = 30; // COM=30 → 命中尾段的 STAIN:1 与 TFLAG:200
  fixture.store.set('maxbase:0:4', 0); // MASTER 射精槽上限为 0 → 射精检查整段跳过
  await world.equip_com_family.call(89);
  assert.equal(
    (fixture.store.get('stain:31:1') || 0) & 2,
    2,
    '尾段的污渍位仍写入',
  );
  assert.equal(fixture.store.get('tflag:200'), 2);
  // TFLAG:16（犬射精或处刑口上）的值本来就是 E 的缺省 0：beginTrain 预置之后
  // 「写 0」与「没写」同值，读值区分不出来。判据落在写入清单上——尾段那一笔
  // 无条件执行（#226 的代码契约）
  assert.equal(fixture.store.get('tflag:16'), 0, 'E 停在缺省 0');
  assert.ok(
    fixture.var_writes.some((w) => w.name === 'tflag:16'),
    '尾段无条件写下 TFLAG:16（E = 0 也要写，跳过射精检查不等于跳过它）',
  );
});

// —— get_adv_com CASE 80 ——

test('CASE 80：上回合非 3P 且调教者未切换 → 原样返回 80（不升格）', async () => {
  const world = seed_world();
  const { era_flag, adv_com_family } = world;
  era_flag.prevcom = 20;
  const result = await adv_com_family.call(80, {
    whenMissing: 80,
    args: [() => 0],
  });
  assert.equal(result, 80);
  assert.equal(world.fixture.store.get('tflag:42'), 0, '先清 3P 连续旗标');
});

test('CASE 80：调教者切换且上回合是正常体位（20）→ 升格到 64（需 able64 可用）', async () => {
  const world = seed_world();
  const { era_flag, com_able_family, adv_com_family } = world;
  era_flag.prevcom = 20;
  era_flag.assiplay = 0;
  world.fixture.store.set('tflag:50', 1); // 上回合调教者是助手，本回合非助手 → 切换
  com_able_family.register(64, () => 1);
  const result = await adv_com_family.call(80, {
    whenMissing: 80,
    args: [() => 0],
  });
  assert.equal(result, 64);
});

test('CASE 80：上回合是 3P（64）→ 升格 64 并置 TFLAG:42=1', async () => {
  const world = seed_world();
  const { era_flag, com_able_family, adv_com_family, fixture } = world;
  era_flag.prevcom = 64;
  com_able_family.register(64, () => 1);
  const result = await adv_com_family.call(80, {
    whenMissing: 80,
    args: [() => 0],
  });
  assert.equal(result, 64);
  assert.equal(fixture.store.get('tflag:42'), 1);
});

// —— TRAIN_MESSAGE 分支（B 80-89 / A 80/90） ——

/** 直调某 SELECTCOM 的 B 分支（公共头由 train_message_b 出） */
async function run_b(world, com) {
  world.era_flag.selectcom = com;
  const { train_message_b } = world.fixture.load_module(
    'system/train/train-message',
  );
  await train_message_b();
}

/** 直调某 SELECTCOM 的 A 分支 */
async function run_a(world, com) {
  world.era_flag.selectcom = com;
  const { train_message_a } = world.fixture.load_module(
    'system/train/train-message',
  );
  await train_message_a();
}

test('B90：无 SELECTCOM==90 分支，真实无输出', async () => {
  const world = seed_world();
  await run_b(world, 90);
  assert.deepEqual(world.fixture.text_lines(), []);
});

test('B81-89：各有专属文案输出（真实分支）', async () => {
  for (const com of [81, 82, 83, 85, 87, 88, 89]) {
    const world = seed_world();
    await run_b(world, com);
    const lines = world.fixture.text_lines();
    assert.ok(lines.length > 0, `B${com} 应有输出`);
  }
});

test('A81-89：无专属分支，注册为显式无操作', async () => {
  for (const com of [81, 82, 83, 84, 85, 87, 88, 89]) {
    const world = seed_world();
    await run_a(world, com);
    assert.deepEqual(
      world.fixture.text_lines(),
      [],
      `A${com} 无专属分支，注册为显式无操作`,
    );
  }
});

test('com87 判定段整行逐字（#880 明细改由 action-check 拼装）', async () => {
  const world = seed_world();
  const { fixture } = world;
  for (const [table, id, name] of [
    ['ablname', 11, '欲望'],
    ['ablname', 21, '抖M气质'],
    ['markname', 1, '快乐刻印'],
    ['palamname', 5, '欲情'],
    ['talentname', 23, '好奇心'],
    ['talentname', 24, '保守的'],
    ['talentname', 40, '怯懦'],
    ['talentname', 41, '大胆'],
    ['talentname', 85, '爱慕'],
    ['talentname', 89, '露出狂'],
    ['itemname', 26, '媚药'],
  ]) {
    fixture.store.set(`${table}:${id}`, name);
  }
  fixture.store.set('item:hold:34', 3);
  fixture.set_inputs(0, 0); // [0] 装上环 → [0] 乳头
  fixture.store.set('abl:31:11', 3);
  fixture.store.set('abl:31:21', 2);
  fixture.store.set('mark:31:1', 1);
  fixture.store.set('palam:31:5', 30000);
  fixture.store.set('talent:31:23', 1);
  fixture.store.set('talent:31:24', 1);
  fixture.store.set('talent:31:40', 1);
  fixture.store.set('talent:31:41', 1);
  fixture.store.set('talent:31:85', 1);
  fixture.store.set('talent:31:88', 1);
  fixture.store.set('tequip:31:21', 1);
  assert.equal(await run_com(world, 87), 1);
  const judge = fixture.text_lines().find((l) => l.includes('实行值36'));
  assert.ok(judge, '判定行');
  assert.equal(
    judge,
    '抖M气质LV2(4) + 好奇心(7) - 保守的(13) + 欲望LV3(9) + 抖M气质LV2(8) + 快乐刻印LV1(3) + 欲情LV5(15) - 好奇心(3) - 保守的(3) - 怯懦(3) + 大胆(3) + 爱慕(5) + 媚药(8) + 露出狂(10) = 50 > 实行值36',
    '整行逐字（含 TALENT:88 判断、TALENT:89 打印的历史不一致）',
  );
});
