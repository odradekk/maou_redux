/**
 * ere/system/dungeon/dungeon-battle.js / dungeon-battle2.js / monster-data.js /
 * data/monster-database-const.js 的行为测试（issue #175，阶段 3 H6）。
 *
 * 缝 = test/helpers/era-fixture.js。随机源经 rand 参数注入（run_dungeon
 * 先例）；对比测试的「存根态世界」以 Math.random 替换驱动（e2e 的
 * mulberry32 先例——run_dungeon 不带 rand 时战斗与 WALK 同走缺省源）。
 *
 * 验收对应（#175 清单）：
 *   - 「勇者会因战斗掉体力并可能撤退——同一种子下层数与 H3 存根态不同」
 *     的对比测试（核心，此行为必须有测试）；
 *   - death_check / death_check2 的战败分支各有测试；
 *   - dungeon_spy 的 CFLAG:1 == 3 迎击入口（dungeon-main.test.js 已有一
 *     条真身行为用例，此处补 spy_battle 三分支的数值与背叛分支）；
 *   - monster-database-const 与原始数据表逐条比对（SOP §5 判断条件 7：机械转写的验收
 *     证据是逐条等价，equip-database.test.js 先例）；
 *   - MONSTER_ATTACK 修好后的行为钉（#651）：怪物攻击按 数量 × 攻撃 扣
 *     勇者 HP 与气力（旧 off-by-one 写法已由本文件修复并删除反向变异）。
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const { create_era_fixture } = require('./helpers/era-fixture');

const REPO_ROOT = path.resolve(__dirname, '..');

/** mulberry32：种子化 PRNG（e2e 同款） */
function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function load(fixture, name) {
  return fixture.load_module(name);
}

/** 最小世界：魔王 0 + 勇者 1（阿尔）+ 怪物库存 */
function setup_world() {
  const fixture = create_era_fixture();
  fixture.seed_chara(0, { id: 0, name: '你', callname: '你' });
  fixture.seed_chara(1, { id: 1, name: '阿尔', callname: '阿尔' });
  fixture.era.addCharacter(0);
  fixture.era.addCharacter(1);
  for (const cid of [0, 1]) {
    fixture.store.set(`maxbase:${cid}:0`, 2000);
    fixture.store.set(`maxbase:${cid}:1`, 1000);
    fixture.store.set(`base:${cid}:0`, 2000);
    fixture.store.set(`base:${cid}:1`, 1000);
  }
  // 勇者 1：侵攻中（CFLAG:1 = 2）、第 1 层、有攻防（战斗有杀伤）
  fixture.store.set('cflag:1:1', 2);
  fixture.store.set('cflag:1:11', 50);
  fixture.store.set('cflag:1:12', 30);
  fixture.store.set('cflag:1:501', 1);
  // 怪物名与库存（Item.yml 等价预置；狗头人 5 只在库）
  fixture.store.set('itemname:100', '狗头人');
  fixture.store.set('itemname:190', '骷髅兵');
  fixture.store.set('item:hold:100', 5);
  return fixture;
}

/** 同构的两人世界：奴隶 a（迎击 3）+ 勇者 b（侵攻 2）同层 */
function setup_duel_world() {
  const fixture = create_era_fixture();
  fixture.seed_chara(0, { id: 0, name: '你', callname: '你' });
  fixture.seed_chara(1, { id: 1, name: '贝丝', callname: '贝丝' });
  fixture.seed_chara(2, { id: 2, name: '勇者甲', callname: '勇者甲' });
  fixture.era.addCharacter(0);
  fixture.era.addCharacter(1);
  fixture.era.addCharacter(2);
  for (const cid of [0, 1, 2]) {
    fixture.store.set(`maxbase:${cid}:0`, 2000);
    fixture.store.set(`maxbase:${cid}:1`, 1000);
    fixture.store.set(`base:${cid}:0`, 2000);
    fixture.store.set(`base:${cid}:1`, 1000);
  }
  fixture.store.set('cflag:1:1', 3); // 奴隶 1 迎击中
  fixture.store.set('cflag:1:11', 60);
  fixture.store.set('cflag:1:12', 20);
  fixture.store.set('cflag:1:501', 1);
  fixture.store.set('cflag:1:533', 1);
  fixture.store.set('cflag:2:1', 2); // 勇者 2 侵攻中
  fixture.store.set('cflag:2:11', 10);
  fixture.store.set('cflag:2:12', 5);
  fixture.store.set('cflag:2:501', 1);
  fixture.store.set('itemname:100', '狗头人');
  return fixture;
}

// —— campaign_monster_list（#469 起真身）——

test('campaign_monster_list()：FLAG:400 < 1 时恒 190（骸骨缺省）', async () => {
  const fixture = create_era_fixture();
  const { campaign_monster_list } = load(
    fixture,
    'system/dungeon/dungeon-battle',
  );
  assert.equal(await campaign_monster_list(3), 190);
});

test('campaign_monster_list()：FLAG:400 = 1 时按 campaign_monster_list_1 三选一（DICE = RAND:3）', async () => {
  const fixture = create_era_fixture();
  fixture.store.set('flag:400', 1);
  fixture.load_module('page/page-campaign-1'); // 触发战役 1 的 register()
  const { campaign_monster_list } = load(
    fixture,
    'system/dungeon/dungeon-battle',
  );
  // 战役 1 的 6 层 × 3 怪整表（#469 需求审查 3a 指出
  // 旧用例只抽了 4 格）
  const TABLE = [
    [1, [600, 601, 602]],
    [2, [601, 602, 603]],
    [3, [603, 604, 605]],
    [4, [604, 605, 606]],
    [5, [606, 607, 608]],
    [6, [607, 608, 609]],
  ];
  for (const [floor, ids] of TABLE) {
    for (const dice of [0, 1, 2]) {
      assert.equal(
        await campaign_monster_list(floor, () => dice),
        ids[dice],
        `${floor} 层 DICE ${dice}`,
      );
    }
  }
  assert.equal(await campaign_monster_list(0, () => 0), 0, '未登记楼层恒 0');
});

test('campaign_monster_list()：FLAG:400 = 1 但战役 1 未注册时走 whenMissing 骸骨缺省', async () => {
  const fixture = create_era_fixture();
  fixture.store.set('flag:400', 1);
  // 不 load_module('page/page-campaign-1')：族声明空间含 1 但未注册实现，
  // 命中 DispatchFamily 的合法缺失分支（非拼写错误）
  const { campaign_monster_list } = load(
    fixture,
    'system/dungeon/dungeon-battle',
  );
  assert.equal(
    await campaign_monster_list(1, () => 0),
    190,
    'whenMissing 骸骨缺省',
  );
});

// —— source_check_auto 接入（#461：真身落在 system/train/source-check.js，
//    dungeon-battle.js 的 source_check_auto 直接调用它：#853 起只有一个
//    处理者，不再经过事件总线）——

test('source_check_auto 接入：转发到 system/train/source-check 的真实处理器', async () => {
  const fixture = create_era_fixture();
  fixture.seed_chara(0, { id: 0, name: '你', callname: '你' });
  fixture.seed_chara(1, { id: 1, name: '阿尔', callname: '阿尔' });
  fixture.era.addCharacter(0);
  fixture.era.addCharacter(1);
  fixture.store.set('maxbase:1:0', 2000);
  fixture.store.set('maxbase:1:1', 2000);
  fixture.store.set('base:1:0', 1450);
  fixture.store.set('base:1:1', 410);
  fixture.era.beginTrain(0, 1);
  const era_flag = load(fixture, 'era-utils/era-flag');
  era_flag.target = 1;
  era_flag.player = 0;
  era_flag.assi = -1;
  era_flag.assiplay = 0;
  fixture.store.set('palam:1:0', 10000); // 与本回合 UP:0=0 合计恰好触及 LV4 门槛
  const battle = load(fixture, 'system/dungeon/dungeon-battle');

  await battle.source_check_auto();
  assert.equal(
    fixture.store.get('palam:1:0'),
    1000,
    '首次调用：EX_CHECK_UP 触发 DOWN:0=9000，结算为 10000-9000——真实处理器执行',
  );
  await battle.source_check_auto();
  assert.equal(
    fixture.store.get('palam:1:0'),
    1000,
    '第二次调用：down_map 已清空（同一事件处理器持续生效）',
  );
});

// —— com13_auto 接入（#500：肛门虫自动调教三连直调真身）——
//
// 两个战斗入口的 TALENT:193 分支都走「before_autotrain → com13_auto →
// source_check_auto」三连。此处只观察 com13_auto 真身的效果：把后续的
// magic 短路，让被调真身的常量落进变量——com13_auto 的 LOSEBASE:0 = 10
// 是同族四个变体里唯一的值（COM0 1 / COM3 5 / COM50 0），可分辨「调错变体」。
// #508 订正后 LOSEBASE 走 `deltabase` 负值通道（原写 `losebase:0` 在真机上
// 落 key error）。三连末尾的 nextTurnInTrain 会把 deltabase 结算进 BASE 并
// 清零（#875 起夹具也照引擎结算），所以观察值是扣减后的 base 与清零后的
// deltabase。短路要按各自的查表路径下手：enemy_attack 走魔法的模块对象
// （dungeon-battle.js 的 magic_mod.magic），duel_attack 走 dungeon-battle
// 的导出属性（dungeon-battle2.js 的 battle.magic，dungeon-magic.test.js:147
// 先例）。

test('enemy_attack：TALENT:193 的自动调教三连接 com13_auto 真身', async () => {
  const fixture = setup_world();
  const magic_mod = load(fixture, 'system/dungeon/magic');
  magic_mod.magic = async () => 999; // 战斗链短路（enemy_attack 的查表路径）
  // 三连末尾的自动结算不是本用例的观察对象：换成空操作（钩子只有一个
  // 调用者，装载 dungeon-battle 之前换掉才生效）
  load(fixture, 'system/train/source-check').handle_source_check_auto =
    async () => {};
  const battle = load(fixture, 'system/dungeon/dungeon-battle');
  fixture.era.beginTrain(0, 1); // #508：三连的调教域表要建起来
  fixture.store.set('talent:1:193', 1); // 肛门虫寄生

  assert.equal(await battle.enemy_attack(1, 0, () => 0), 999, 'MAGIC 短路');
  assert.equal(
    fixture.store.get('base:1:0'),
    1990,
    'LOSEBASE:0 = 10（COM13 专属，结算后 2000 - 10）',
  );
  assert.equal(
    fixture.store.get('deltabase:1:0'),
    0,
    'deltabase 由 nextTurnInTrain 清零',
  );
  assert.equal(fixture.store.get('cflag:1:666'), 1, '自动调教回数 +1');
});

// —— 攻击演出：肉便器（TALENT:204）＋ 常识改变【战斗】（281）（#991）——
//
// 这一支原先读 TALENT:178：那一格既没有名字条目、全库也没有写点，判断恒
// false，演出永远走武器文。正确的槽是素质表里的「肉便器」= 204（战斗以外
// 的卖春/处刑/职业切换都按 204 读写），所以改号之后这一支才第一次可达。

test('enemy_attack：肉便器（TALENT:204）与常识改变【战斗】（281）同时为真才走诱惑文', async () => {
  for (const [label, talents, expect_benki] of [
    ['两项都有', [204, 281], true],
    ['只有肉便器', [204], false],
    ['只有常识改变', [281], false],
  ]) {
    const fixture = setup_world();
    load(fixture, 'system/dungeon/magic').magic = async () => 0;
    const battle = load(fixture, 'system/dungeon/dungeon-battle');
    fixture.store.set('flag:5', 32); // 攻击演出开关（FLAG:5 位 32）
    for (const talent of talents) {
      fixture.store.set(`talent:1:${talent}`, 1);
    }

    await battle.enemy_attack(1, 0, () => 0);

    const lines = fixture.text_lines();
    const benki_line = lines.find((line) => line.includes('进行了诱惑'));
    if (expect_benki) {
      assert.ok(
        benki_line,
        `${label}：应有诱惑文，实际 ${JSON.stringify(lines)}`,
      );
      assert.ok(
        benki_line.includes('作为肉便器的阿尔'),
        `${label}：主语是肉便器`,
      );
    } else {
      assert.equal(benki_line, undefined, `${label}：不该出诱惑文`);
      assert.ok(
        lines.some((line) => line.includes('阿尔使用')),
        `${label}：走武器文`,
      );
    }
  }
});

test('duel_attack：TALENT:193 的自动调教三连接 com13_auto 真身', async () => {
  const fixture = setup_duel_world();
  // 三连末尾的自动结算不是本用例的观察对象：换成空操作（钩子只有一个
  // 调用者，装载 dungeon-battle 之前换掉才生效）
  load(fixture, 'system/train/source-check').handle_source_check_auto =
    async () => {};
  const battle = load(fixture, 'system/dungeon/dungeon-battle');
  battle.magic = async () => 999; // 战斗链短路（duel_attack 的查表路径）
  const battle2 = load(fixture, 'system/dungeon/dungeon-battle2');
  fixture.era.beginTrain(0, 1); // #508
  fixture.store.set('talent:1:193', 1); // 攻击方（奴隶 1）带肛门虫

  assert.equal(
    await battle2.duel_attack(1, 0, 2, 0, () => 0),
    999,
    'MAGIC 短路',
  );
  assert.equal(
    fixture.store.get('base:1:0'),
    1990,
    'LOSEBASE:0 = 10（COM13 专属，结算后 2000 - 10）',
  );
  assert.equal(
    fixture.store.get('deltabase:1:0'),
    0,
    'deltabase 由 nextTurnInTrain 清零',
  );
  assert.equal(fixture.store.get('cflag:1:666'), 1, '自动调教回数 +1');
});

// —— monster_data 分发器 ——

test('monster_data：库存怪物照 ITEM 数量生成、等级 +4、攻防 ×2 加等级骰', () => {
  const fixture = setup_world();
  const md = load(fixture, 'system/dungeon/monster-data');
  const zero = () => 0;
  fixture.store.set('cflag:0:9', 24); // 魔王等级：LV = 24/12 + 2 = 4；24%10=4 > rand(10)=0 → +1 → 5

  md.monster_data(100, 0, 1, -1, -1, zero);
  assert.equal(fixture.battle('DEFENSE_1').id, 100, '怪物番号');
  assert.equal(fixture.battle('DEFENSE_1').level, 1 + 4, '等级 = 基础 1 + 4');
  assert.equal(
    fixture.battle('DEFENSE_1').count,
    5,
    '数量两骰都读 ITEM:100 = 5',
  );
  assert.equal(
    fixture.battle('DEFENSE_1').boss,
    0,
    'first_count = 5 > 1 → 不 boss 化',
  );
  // 攻防 = 基础 × 2 + LVUP（LVUP = 等级×2 次 rand(5)，zero 全 0 → 0）
  assert.equal(
    fixture.battle('DEFENSE_1').attack,
    1 * 2,
    '攻击力 = 基础 1 × 2 + 0',
  );
  assert.equal(
    fixture.battle('DEFENSE_1').defense,
    2 * 2,
    '防御力 = 基础 2 × 2 + 0',
  );
});

test('monster_data：无库存转骷髅（190）、两骰取小、skeleton 随层走', () => {
  const zero = () => 0;
  const fixture = setup_world();
  const md = load(fixture, 'system/dungeon/monster-data');
  fixture.store.set('item:hold:100', 0); // 无库存 → 骷髅
  fixture.store.set('cflag:1:501', 3); // 队长的阶层 3（skeleton 用）

  // 掷序（zero 下全 0）：lv 段 rand(10)（0 < 0%10 假，不 +1）→ 第一骰
  // rand(10)+1 = 1 → skeleton rand(9)+1 = 1 → 第二骰 rand(10)+1 = 1 →
  // 等级骰 local×2 次 rand(lv) 全 0
  // arg2 = 1（勇者号 >= 0）→ skeleton 走阶层分支：lv = CFLAG:1:501 = 3
  md.monster_data(100, 0, 1, -1, -1, zero);
  assert.equal(fixture.battle('DEFENSE_1').id, 190, '无库存转骷髅');
  assert.equal(fixture.battle('DEFENSE_1').count, 1, '两骰各掷 1，取小 1');
  assert.equal(
    fixture.battle('DEFENSE_1').level,
    3 + 1 + 4,
    'skeleton 等级 = 队长阶层 3 + 1，再 +4',
  );
  assert.equal(fixture.battle('DEFENSE_1').boss, 0, '骷髅不 boss 化');
  assert.equal(
    fixture.battle('DEFENSE_1').attack,
    (3 + 1) * 2,
    '攻击 = (阶层+1)×2 + LVUP 0',
  );

  // arg2 = -1 → skeleton 走掷点分支：rand(9)+1（m9 控制 = 9）；两骰各 10 取小
  const fixture2 = setup_world();
  fixture2.store.set('item:hold:100', 0);
  const md2 = load(fixture2, 'system/dungeon/monster-data');
  const m9 = (n) => (n === 9 ? 8 : n - 1);
  md2.monster_data(100, 0, -1, -1, -1, m9);
  assert.equal(fixture2.battle('DEFENSE_1').count, 10, '两骰各掷 10，取小 10');
  assert.equal(
    fixture2.battle('DEFENSE_1').level,
    9 + 1 + 4,
    'skeleton 等级 = rand(9)+1 = 9，再 +1 后 +4',
  );
});

test('monster_data：LINE 3 的配下怪物（CFLAG:570 < 100 时清列返回）', () => {
  const fixture = setup_world();
  const md = load(fixture, 'system/dungeon/monster-data');
  const zero = () => 0;

  // 无配下：E:300 清 0 直接返回
  md.monster_data(100, 3, 1, -1, -1, zero);
  assert.equal(fixture.battle('MINION_A').id, 0, 'LINE 3 无配下 → E:300 = 0');

  // 有配下：读 CFLAG:570 的怪物号，数量恒 1
  fixture.store.set('cflag:1:570', 152); // 魅魔
  md.monster_data(100, 3, 1, -1, -1, zero);
  assert.equal(fixture.battle('MINION_A').id, 152, '配下怪物号 = CFLAG:570');
  assert.equal(fixture.battle('MINION_A').count, 1, '配下恒 1 只');
});

// —— 战斗状态不再占用引擎变量表（#883）——

test('战斗状态：monster_data 的写入不落 store（没有 e: 地址），yml/E.yml 已撤除', () => {
  const fixture = setup_world();
  const md = load(fixture, 'system/dungeon/monster-data');
  md.monster_data(100, 0, 1, -1, -1, () => 0);
  assert.equal(
    [...fixture.store.keys()].filter((key) => /^e:/.test(key)).length,
    0,
    'monster_data 写的是普通对象，一个 e: 键都不该出现',
  );
  assert.equal(fixture.battle(0).id, 100, '值落在列对象上');
  assert.equal(
    fs.existsSync(path.join(REPO_ROOT, 'yml/E.yml')),
    false,
    'yml/E.yml 已撤除——留着它，引擎仍会给新档建 e 桶',
  );
});

// —— death_check 战败分支（验收「此行为必须有测试」）——

test('death_check：HP <= 300 投降（CFLAG:1 = 0，RETURN 2）；气力尽同型', async () => {
  const fixture = setup_world();
  const b = load(fixture, 'system/dungeon/dungeon-battle');
  fixture.store.set('base:1:0', 200); // HP 200 <= 300
  const r = await b.death_check(1);
  assert.equal(r, 2, '生命垂危 → RETURN 2');
  assert.equal(fixture.store.get('cflag:1:1'), 0, '投降（CFLAG:1 = 0）');

  const fixture2 = setup_world();
  const b2 = load(fixture2, 'system/dungeon/dungeon-battle');
  fixture2.store.set('base:1:1', 0); // 气力 0
  const r2 = await b2.death_check(1);
  assert.equal(r2, 2, '失去战意 → RETURN 2');
  assert.equal(fixture2.store.get('cflag:1:1'), 0, '丢武器投降');
});

test('death_check：怪物全灭 → RETURN 1（胜利）；健在 → 0（继续）', async () => {
  const fixture = setup_world();
  const b = load(fixture, 'system/dungeon/dungeon-battle');
  const md = load(fixture, 'system/dungeon/monster-data');
  const zero = () => 0;
  // 全灭：数量槽全 0
  assert.equal(await b.death_check(1), 1, 'E:99/199/299 全 0 → 勇者胜');

  // 健在：放一只
  md.monster_data(100, 0, 1, -1, -1, zero);
  assert.equal(await b.death_check(1), 0, '有存活怪物 → 继续');
});

// —— 防御侧选列（#936：永假的全灭守卫已删，全灭由 death_check 判）——
//
// pick_defender_column 不导出，从两个调用方的可观察结果反推它选了哪一列：
// enemy_attack 把列号透传给 magic，slave_monster_attack 直接打那一列。

const DEFENCE_LINES = ['DEFENSE_1', 'DEFENSE_2', 'DEFENSE_3'];

/** 三列数量按 counts 摆好后跑一次 enemy_attack，回 magic 收到的目标列 */
async function probe_enemy_attack_column(counts) {
  const fixture = setup_world();
  const magic_mod = load(fixture, 'system/dungeon/magic');
  let column = 'not-called';
  magic_mod.magic = async (_type, _user, target_column) => {
    column = target_column;
    return 999; // 战斗链短路：本用例只观察到选列为止
  };
  const battle = load(fixture, 'system/dungeon/dungeon-battle');
  counts.forEach((n, i) => {
    fixture.battle(DEFENCE_LINES[i]).id = 100 + i;
    fixture.battle(DEFENCE_LINES[i]).count = n;
  });
  fixture.store.set('flag:5', 32); // 演出开关：守卫若命中会打印全灭文案
  await battle.enemy_attack(1, 0, () => 0);
  return { column, fixture };
}

test('enemy_attack：防御侧取首个非空列，三列全空落到越界列（不报全灭）', async () => {
  const three = await probe_enemy_attack_column([3, 2, 1]);
  assert.equal(three.column, 0, '三列都有怪 → 第 1 列');

  const skip_first = await probe_enemy_attack_column([0, 2, 1]);
  assert.equal(skip_first.column, 1, '第 1 列空 → 第 2 列');

  const only_last = await probe_enemy_attack_column([0, 0, 1]);
  assert.equal(only_last.column, 2, '前两列空 → 第 3 列');

  const wiped = await probe_enemy_attack_column([0, 0, 0]);
  assert.equal(
    wiped.column,
    -1,
    '三列全空 → 越界列号 -1（battle_column 回落全 0 列）',
  );
  assert.equal(
    wiped.fixture
      .text_lines()
      .some((line) => line.includes('负责防御的怪物全灭了')),
    false,
    '全灭文案不在这里：结束战斗的判定是同一回合末尾的 death_check',
  );
});

test('slave_monster_attack：打首个非空列；三列全空时走「列全灭」杀伤分支', async () => {
  // 首列空、第 2 列有 4 只：配下 12 点攻击力打穿 10 点防御 → 杀 2 只
  const fixture = setup_world();
  const battle = load(fixture, 'system/dungeon/dungeon-battle');
  fixture.load_module('era-utils/era-flag').target = 1;
  fixture.store.set('cflag:1:570', 100); // 有配下
  fixture.store.set('cflag:1:9', 2); // 等级 2：攻击力 = 2 ×（配下攻击 5 + 1）
  fixture.store.set('flag:5', 32);
  fixture.store.set('itemname:101', '兽人');
  fixture.battle('DEFENSE_2').id = 101;
  fixture.battle('DEFENSE_2').defense = 10;
  fixture.battle('DEFENSE_2').count = 4;
  fixture.battle('MINION_A').id = 100;
  fixture.battle('MINION_A').attack = 5;

  assert.equal(await battle.slave_monster_attack(() => 0), 0, '打穿但没全灭');
  assert.equal(fixture.battle('DEFENSE_2').count, 2, '打的是第 2 列：4 - 2');
  assert.equal(fixture.battle('DEFENSE_1').count, 0, '第 1 列没被碰');
  assert.equal(
    fixture
      .text_lines()
      .some((line) => line.includes('破坏') && line.includes('兽人')),
    true,
    '演出念的是第 2 列的怪物名',
  );

  // 三列全空：没有可打的列，照旧按 z <= 0 的全灭杀伤分支收尾
  const empty = setup_world();
  const battle2 = load(empty, 'system/dungeon/dungeon-battle');
  empty.load_module('era-utils/era-flag').target = 1;
  empty.store.set('cflag:1:570', 100);
  empty.store.set('cflag:1:9', 2);
  empty.store.set('flag:5', 32);
  empty.battle('MINION_A').id = 100;
  empty.battle('MINION_A').attack = 5;

  assert.equal(await battle2.slave_monster_attack(() => 0), 1, '列全灭');
  assert.equal(
    empty.text_lines().some((line) => line.includes('负责防御的怪物全灭了')),
    false,
    '「负责防御的怪物全灭了」是删掉的守卫的文案，不该出现在这里',
  );
});

// —— death_check2 战败分支 ——

test('death_check2：勇者 HP <= 0 用尽 → RETURN 2 且 CFLAG:1 = 0', () => {
  const fixture = setup_duel_world();
  const b2 = load(fixture, 'system/dungeon/dungeon-battle2');
  fixture.store.set('base:2:0', 0);
  assert.equal(b2.death_check2(1, 2), 2, '勇者侧退场');
  assert.equal(fixture.store.get('cflag:2:1'), 0, '勇者 CFLAG:1 = 0');
});

test('death_check2：奴隶侧退场 → RETURN 1；狂王线（FLAG:5 位 7）状态 9', () => {
  const fixture = setup_duel_world();
  const b2 = load(fixture, 'system/dungeon/dungeon-battle2');
  fixture.store.set('base:1:0', 100); // 奴隶 HP <= 300
  assert.equal(b2.death_check2(1, 2), 1, '魔王侧退场 → RETURN 1');
  assert.equal(fixture.store.get('cflag:1:1'), 0, '通常线状态 0');

  const fixture2 = setup_duel_world();
  const b2v2 = load(fixture2, 'system/dungeon/dungeon-battle2');
  fixture2.store.set('flag:5', 128); // 狂王线
  fixture2.store.set('base:1:0', 100);
  assert.equal(b2v2.death_check2(1, 2), 1, '狂王线同样 RETURN 1');
  assert.equal(
    fixture2.store.get('cflag:1:1'),
    9,
    '狂王线状态 9（成为狂王的东西）',
  );
});

// —— dungeon_spy / spy_battle ——

test('spy_battle：三分支扣勇者 HP/气力并写 JUEL（谜药分支的欲情珠）', async () => {
  const fixture = setup_duel_world();
  const b2 = load(fixture, 'system/dungeon/dungeon-battle2');
  fixture.store.set('abl:1:12', 2); // 技巧 2

  // rand(3) === 0 → 谜药：MDMG += 20、JUEL:5 += 10+16
  await b2.spy_battle(1, 2, (n) => (n === 3 ? 0 : 0));
  assert.equal(fixture.store.get('base:2:0'), 2000 - 10, 'HP -10');
  assert.equal(
    fixture.store.get('base:2:1'),
    1000 - 30,
    '气力 -(10 + 技巧×10)',
  );
  assert.equal(fixture.store.get('juel:2:5'), 26, '欲情珠 +10+技巧×8');
});

test('spy_battle：施虐狂 1.2 倍；KARMA 真身扣善恶值', async () => {
  const fixture = setup_duel_world();
  const b2 = load(fixture, 'system/dungeon/dungeon-battle2');
  fixture.store.set('talent:1:83', 1); // 施虐狂
  fixture.store.set('abl:1:12', 0);
  fixture.store.set('cflag:2:151', 50);

  await b2.spy_battle(1, 2, () => 2); // rand(3)=2、rand(2)=2 → 下剤分支
  // 下剤：HDMG = 10+0、MDMG = 10+0、KDMG = 2；施虐狂 ×1.2 → 12/12
  assert.equal(fixture.store.get('base:2:0'), 2000 - 12, 'HP -12（1.2 倍）');
  assert.equal(fixture.store.get('base:2:1'), 1000 - 12, '气力 -12');
  assert.equal(fixture.store.get('cflag:2:151'), 48, 'KARMA 真身扣善恶值 2');
});

test('dungeon_spy：背叛成立时勇者陷落（CFLAG:1 = 0、party_del、赏金）', async () => {
  const fixture = setup_duel_world();
  const b2 = load(fixture, 'system/dungeon/dungeon-battle2');
  fixture.store.set('flag:10004', 0); // MONEY
  fixture.store.set('exflag:4444', 0);
  // 潜入奴隶 1 在勇者 2 队里（队长记忆与仲間位）
  fixture.store.set('cflag:2:531', 1); // 勇者 2 的仲間A = 奴隶 1
  fixture.store.set('cflag:2:533', 2); // 勇者 2 自己是队长（party_del 的读点）
  fixture.store.set('cflag:1:533', 2); // 奴隶的队长记忆
  fixture.store.set('cflag:1:500', 4); // 潜入工作中
  fixture.store.set('cflag:2:9', 3); // 勇者等级 3 → 赏金 300
  // 背叛率拉满：勇者 HP/气力打到极低（体力项与气力项各趋 100）
  fixture.store.set('base:2:0', 10);
  fixture.store.set('base:2:1', 1);
  fixture.set_inputs(1); // 「要让XX回来吗？」→ 按钮 [1] 不要

  await b2.dungeon_spy(1, () => 2); // rand(100) = 2 < BETRAY；rand(3) = 2 ≠ 0 不踌躇
  assert.deepEqual(
    fixture.lines_history
      .filter((line) => line.type === 'button')
      .map(({ accelerator, text, rendered }) => [accelerator, text, rendered]),
    [
      [0, '- 好的', '[0] - 好的'],
      [1, '- 不要', '[1] - 不要'],
    ],
    '回来确认是按钮，正文保留 `- ` 分隔符、不带 [N] 前缀',
  );
  assert.equal(
    fixture.text_lines().some((line) => /^\s*\[0\]\s*-/.test(line)),
    false,
    '同屏没有残留的纯文本选项行',
  );
  assert.equal(fixture.store.get('cflag:2:1'), 0, '勇者陷落（CFLAG:1 = 0）');
  assert.equal(fixture.store.get('flag:10004'), 300, 'MONEY += 100 × 等级 3');
  assert.equal(fixture.store.get('exflag:4444'), 300, 'EX_FLAG:4444 镜像');
  assert.equal(fixture.store.get('cflag:1:505'), 1, '奴隶讨伐数 +1');
  // party_del(leader) 队长离队 = 解散：队长 2 的队伍数据全套复位
  // （530/531/532/533 清 0），奴隶 1 的 533（队长记忆）同遭复位
  assert.equal(fixture.store.get('cflag:2:530') ?? 0, 0, '队长行动完了复位');
  assert.equal(fixture.store.get('cflag:2:533') ?? 0, 0, '队长记忆复位');
  assert.equal(fixture.store.get('cflag:1:533') ?? 0, 0, '奴隶的队长记忆复位');
  // #597：PRINTL 落在 PRINTFORMW 之后（那一行已结束）——它是**真空行**，
  // 「XX被抓住了……」与「要让XX回来吗？」之间恰有一个空行
  const lines = fixture.lines;
  const ask = lines.findIndex(
    (line) => line.type === 'text' && line.text.startsWith('要让'),
  );
  assert.ok(ask >= 2, '「要让…回来吗？」行出现且不在首两行');
  assert.equal(lines[ask - 1].type, 'br', '真空行在提问行之前');
  assert.equal(
    lines[ask - 2].type,
    'text',
    '空行之前是被抓住播报（不多不少一个空行）',
  );
});

// —— monster_attack 修好后按 数量 × 攻撃 造成伤害（#651，#574 第 6 条）——

test('monster_attack：换算 -99 读数量槽，按 数量 × 攻撃 扣勇者 HP 与气力', async () => {
  const fixture = setup_world();
  fixture.store.set('cflag:1:12', 0); // 防御归零：伤害全额透过
  const b = load(fixture, 'system/dungeon/dungeon-battle');
  const md = load(fixture, 'system/dungeon/monster-data');
  const zero = () => 0;
  md.monster_data(100, 0, 1, -1, -1, zero); // 第一列狗头人 ×5

  // 选列循环 BREAK 在数量槽 99，换算 -99 得列头 0：数量 E:99 = 5、
  // 攻撃 E:2 = 数据表 1 × 2（等级骰 0 无追加）——DMG = 5 × 2 = 10
  const r = await b.monster_attack(1, 0, zero);
  assert.equal(r, 0, 'RETURN 0（通常）');
  assert.equal(fixture.store.get('base:1:0'), 1990, 'HP -10');
  assert.equal(fixture.store.get('base:1:1'), 990, '气力 -10（同值）');
});

// —— #651 修好的另两处战斗缺陷的回归钉 ——

test('victory_get：骄傲低只扣一次意愿（重印段不回潮）', async () => {
  const fixture = setup_world();
  fixture.store.set('talent:1:17', 1); // プライド低い
  // 善恶 0 → will = rand(15) = 7；骄傲低 -1 → 6 > 5 不搜刮。
  // 重印段若回潮（-2 → 5）会走进搜刮分支（RETURN 1 且善恶 -5）
  const b = load(fixture, 'system/dungeon/dungeon-battle');
  assert.equal(await b.victory_get(1, () => 7), 0, 'will 6 > 5，RETURN 0');
  assert.equal(
    fixture.store.get('cflag:1:151'),
    undefined,
    '搜刮分支未进：善恶值无 Karma -5 写动',
  );
});

test('defence_chara_extra_dmg：CFLAG:680 低位按 DEBUFF% 放大并衰减（681 判断条件不回潮）', () => {
  const fixture = setup_world();
  fixture.store.set('cflag:1:12', 0); // 防御 0：全额透过
  fixture.store.set('cflag:1:680', 10);
  const b = load(fixture, 'system/dungeon/dungeon-battle');
  const dmg = b.defence_chara_extra_dmg(1, 100, () => 50); // rand(100)=50 不闪避
  assert.equal(dmg, 110, 'DMG 100 × 110%');
  assert.equal(fixture.store.get('base:1:0'), 2000 - 110, 'HP 扣减');
  assert.equal(
    fixture.store.get('cflag:1:680'),
    8,
    '680 衰减 floor(10/10)+1 = 2（681 判断条件回潮则恒 10）',
  );
});

// —— BATTLE2 主流程的 result/loser 出口 ——

test('dungeon_battle2_party：勇者被打退 → result 2 + loser 败者号（B 的显式传参）', async () => {
  const fixture = setup_duel_world();
  const b2 = load(fixture, 'system/dungeon/dungeon-battle2');
  const one = (n) => (n === 3 ? 1 : 1); // 对象选择 rand(3)=1 不跳过
  const r = await b2.dungeon_battle2_party(1, one);
  assert.equal(r.result, 2, '勇者气力被打空 → 退场');
  assert.equal(r.loser, 2, '败者号 = 勇者 2（全局 B 的出口）');
  assert.equal(fixture.store.get('cflag:2:1'), 0, '勇者 CFLAG:1 = 0');
});

test('dungeon_battle2_party：找不到对手 → result 0 且无演出推进', async () => {
  const fixture = setup_duel_world();
  const b2 = load(fixture, 'system/dungeon/dungeon-battle2');
  fixture.store.set('cflag:2:501', 5); // 勇者不同层
  const r = await b2.dungeon_battle2_party(1, () => 2);
  assert.deepEqual(r, { result: 0, loser: 0 }, '对象选择失败');
});

// —— 核心验收：对比测试（同种子下真身态与存根态的层数轨迹不同）——

test('对比：同一种子下，接入战斗后勇者到达的层数与战斗短路态不同（核心验收）', async () => {
  const SEED = 20250601;
  const ROUNDS = 14; // e2e 实测 28 个半天轮的一半足够分层

  /** 跑一个世界，返回每轮后的层数轨迹与终态气力 */
  async function run_world(stub_battle) {
    const fixture = setup_world();
    const { run_dungeon } = load(fixture, 'system/dungeon/dungeon');
    const battle = load(fixture, 'system/dungeon/dungeon-battle');
    let battle_calls = 0;
    if (stub_battle) {
      // 战斗短路行为：直接 return 0（不改任何状态）——替换模块导出即短路
      // （disable_enter_enemy 的先例：调用点经模块对象属性查找）
      battle.dungeon_party_battle = async () => {
        battle_calls += 1;
        return 0;
      };
    } else {
      const real_battle = battle.dungeon_party_battle;
      battle.dungeon_party_battle = async (...args) => {
        battle_calls += 1;
        return real_battle(...args);
      };
    }
    fixture.override_math_random(mulberry32(SEED));
    try {
      const floors = [];
      for (let i = 0; i < ROUNDS; i += 1) {
        await run_dungeon(1);
        floors.push(fixture.store.get('cflag:1:501') || 0);
      }
      return {
        floors,
        hp: fixture.store.get('base:1:0') ?? 2000,
        wp: fixture.store.get('base:1:1') ?? 1000,
        battle_calls,
      };
    } finally {
      fixture.restore_math_random();
    }
  }

  const stub_world = await run_world(true);
  const real_world = await run_world(false);

  // EX 道具真身也会消费全局随机序列，存根态与战斗态此时可能走进不同的
  // 陷阱/回复分支，不能再用两边终态气力的大小关系证明战斗接入。
  assert(real_world.battle_calls > 0, '真身态实际进入过战斗');
  assert(real_world.wp < 1000, '战斗态气力产生了损耗');
  // 同一种子下层数轨迹出现分歧（PRNG 消费序列被战斗掷点推移——WALK 与
  // 战斗共用 Math.random，序列一旦错位，后续踏破/滞留轮次重排）
  const diff_at = stub_world.floors.findIndex(
    (f, i) => f !== real_world.floors[i],
  );
  assert(
    diff_at >= 0,
    `层数轨迹应有分歧（存根 ${stub_world.floors.join(',')} vs 真身 ${real_world.floors.join(',')}）`,
  );
  // 两态都真实推进（不是死循环或原地不动——轨迹非全 1）
  assert(
    stub_world.floors.some((f) => f > 1) ||
      real_world.floors.some((f) => f > 1),
    '至少一态推进过层数（世界构造有效）',
  );
});
