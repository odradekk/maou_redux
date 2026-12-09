/**
 * ere/system/dungeon/marriage-day.js 十七函数的行为测试（issue #342，阶段 5a L11）。
 */

'use strict';

const assert = require('node:assert/strict');
const { test: node_test } = require('node:test');

const { create_era_fixture } = require('./helpers/era-fixture');
const { load_engine_bundle } = require('./helpers/engine-bundle');

// 各分支的叙事正文已搬进 .kojo（#900）：执行正文要引擎自己的解析器（#891 的
// 夹具链路），无引擎环境整文件跳过；跳过数记在 test/engine-skip-baseline.txt。
const engine = load_engine_bundle();
const test = engine ? node_test : node_test.skip;

function seq(values) {
  let index = 0;
  return (n) => {
    const value = values[index++] ?? 0;
    assert(value >= 0 && value < n, `随机值 ${value} 不在 RAND:${n} 范围内`);
    return value;
  };
}

function setup() {
  const fixture = create_era_fixture();
  for (const [cid, name] of [
    [0, '魔王'],
    [1, '莉莉'],
    [2, '伴侣'],
  ]) {
    fixture.seed_chara(cid, { id: cid, name, callname: name });
    fixture.era.addCharacter(cid);
  }
  fixture.store.set('itemname:100', '兽人');
  fixture.store.set('itemname:104', '丧尸');
  fixture.store.set('itemname:900', '野狗');
  fixture.store.set('itemname:901', '魔王');
  fixture.store.set('itemname:902', '恋人');
  fixture.store.set('cflag:0:1', 0);
  fixture.store.set('cflag:1:1', 0);
  return { fixture, api: fixture.load_module('system/dungeon/marriage-day') };
}

function texts(fixture) {
  return fixture.lines_history
    .filter((line) => line.type === 'text')
    .map((line) => line.text);
}

test('十七个函数全部通过模块公开', () => {
  const { api } = setup();
  assert.deepEqual(
    Object.keys(api).sort(),
    [
      'beast_marriage_day',
      'brain_marriage_day',
      'faily_marriage_day',
      'giant_marriage_day',
      'girl_marriage_day',
      'horse_marriage_day',
      'insect_marriage_day',
      'ivy_marriage_day',
      'man_marriage_day',
      'marriage_day',
      'marriage_day_dog',
      'marriage_day_lovers',
      'marriage_day_slave',
      'orc_marriage_day',
      'slime_marriage_day',
      'syokusyu_marriage_day',
      'marriage_day_you',
    ].sort(),
  );
});

test('主函数：未婚角色只尝试恋人事件，不增加结婚爱情', async () => {
  const { fixture, api } = setup();
  fixture.store.set('cflag:1:601', 0);
  assert.equal(await api.marriage_day(1, seq([])), 0);
  assert.equal(fixture.store.get('cflag:1:602') || 0, 0);
});

test('主函数：怪物库存不足时爱情已增加，但不进入婚后事件', async () => {
  const { fixture, api } = setup();
  fixture.store.set('cflag:1:601', 100);
  fixture.store.set('item:hold:100', 0);
  assert.equal(await api.marriage_day(1, seq([])), 0);
  assert.equal(fixture.store.get('cflag:1:602'), 1);
  assert.equal(fixture.store.get('cflag:1:107') || 0, 0);
});

test('主函数：妊娠分支在标题后返回，不清射精与父怪物记录', async () => {
  const { fixture, api } = setup();
  fixture.store.set('cflag:1:601', 900);
  fixture.store.set('cflag:1:107', 7);
  fixture.store.set('cflag:1:112', 108);
  fixture.store.set('talent:1:153', 1);
  assert.equal(await api.marriage_day(1, seq([])), 0);
  assert.equal(fixture.store.get('cflag:1:602'), 1);
  assert.equal(fixture.store.get('cflag:1:107'), 7);
  assert.equal(fixture.store.get('cflag:1:112'), 108);
  assert(texts(fixture).some((line) => line.includes('期待着孩子的出生')));
});

test('主函数：野狗婚姻完成分支后清记录并发出 TURNEND', async () => {
  const { fixture, api } = setup();
  const { STATE } = fixture.load_module('system/flow/game-state');
  fixture.store.set('cflag:1:601', 900);
  fixture.store.set('cflag:1:107', 9);
  fixture.store.set('cflag:1:112', 108);
  fixture.store.set('abl:1:39', 1);
  assert.equal(await api.marriage_day(1, seq([0])), STATE.TURNEND);
  assert.equal(fixture.store.get('cflag:1:602'), 1);
  assert.equal(fixture.store.get('cflag:1:112'), 0);
  assert.equal(fixture.store.get('exp:1:0'), 1);
  assert.equal(fixture.store.get('exp:1:56'), 1);
});

test('主函数：种族分支修改后的 Y 用于售乳双账本', async () => {
  const { fixture, api } = setup();
  fixture.store.set('cflag:1:601', 100);
  fixture.store.set('cflag:1:602', 50);
  fixture.store.set('item:hold:100', 1);
  fixture.store.set('talent:1:130', 1);
  fixture.store.set('abl:1:11', 2);
  fixture.store.set('abl:1:13', 3);

  assert.equal(await api.marriage_day(1, seq([0, 0, 0, 2, 0])), 'TURNEND');
  assert.equal(fixture.store.get('flag:10004'), 1500);
  assert.equal(fixture.store.get('exflag:4444'), 1500);
});

test('主函数：种类零回退到默认角色的同居正文', async () => {
  const { fixture, api } = setup();
  fixture.store.set('cflag:1:601', 104);
  fixture.store.set('item:hold:104', 1);

  assert.equal(await api.marriage_day(1, seq([0, 0])), 'TURNEND');
  assert(texts(fixture).includes('*莉莉和丧尸的结婚生活*'));
  assert(texts(fixture).includes('莉莉和魔王一起生活着。'));
});

test('角色与恋人配偶分支沿用现有名字并执行等待', async () => {
  const { fixture, api } = setup();
  await api.marriage_day_slave(1, 2);
  assert(texts(fixture).includes('莉莉和伴侣一起生活着。'));
  assert.equal(fixture.waits.length, 1);

  fixture.lines_history.length = 0;
  fixture.waits.length = 0;
  await api.marriage_day_lovers(1, 1, seq([]));
  assert.deepEqual(texts(fixture), [
    `莉莉和${'温柔的青年'.padEnd(14, '　')}一起生活着。`,
  ]);
  assert.equal(fixture.waits.length, 1);

  fixture.lines_history.length = 0;
  await api.marriage_day_lovers(0, 1, seq([]));
  assert.equal(texts(fixture)[0], '莉莉和一起生活着。');
});

test('marriage_day_dog / marriage_day_you：身体分流写入不同经验，后者另有显式等待', async () => {
  const dog = setup();
  await dog.api.marriage_day_dog(0, 3, seq([]));
  assert.equal(dog.fixture.store.get('exp:0:0'), 3);
  assert.equal(dog.fixture.store.get('exp:0:56'), 3);

  const non_master = setup();
  await non_master.api.marriage_day_dog(1, 3, seq([]));
  assert.equal(non_master.fixture.store.get('exp:1:0') || 0, 0);

  const dog_wife = setup();
  dog_wife.fixture.store.set('talent:1:136', 1);
  await dog_wife.api.marriage_day_dog(1, 3, seq([0]));
  assert(texts(dog_wife.fixture).includes('莉莉摇着屁股和野狗发情交尾着。'));

  const you = setup();
  you.fixture.store.delete('cflag:0:1');
  you.fixture.store.set('talent:1:85', 1);
  await you.api.marriage_day_you(1, 3);
  assert.equal(you.fixture.store.get('exp:1:0'), 3);
  // #842 起 printAndWait 的内部等待与显式 waitAnyKey 同记录，总数含两部分
  assert.equal(you.fixture.waits.length, 4);
});

test('orc_marriage_day / slime_marriage_day：种族正文按确定性随机源结算经验', async () => {
  const orc = setup();
  await orc.api.orc_marriage_day(1, 3, seq([0]));
  assert.equal(orc.fixture.store.get('exp:1:0'), 3);
  assert.equal(orc.fixture.store.get('exp:1:20'), 3);
  // #842 起 printAndWait 的内部等待与显式 waitAnyKey 同记录，总数含两部分
  assert.equal(orc.fixture.waits.length, 3);

  const slime = setup();
  slime.fixture.store.set('abl:1:11', 3);
  await slime.api.slime_marriage_day(1, 3);
  assert.equal(slime.fixture.store.get('exp:1:10'), 3);
  assert.equal(slime.fixture.store.get('exp:1:2'), 1);
});

test('insect_marriage_day：母乳进化经属主门面写素质与寄生经验', async () => {
  const { fixture, api } = setup();
  fixture.store.set('abl:1:11', 5);
  fixture.store.set('talent:1:0', 0);
  fixture.store.set('talent:1:122', 0);
  await api.insect_marriage_day(1, 3, seq([0]));
  assert.equal(fixture.store.get('talent:1:130'), 1);
  assert.equal(fixture.store.get('talent:1:190'), 1);
  assert.equal(fixture.store.get('talent:1:191'), 1);
  assert.equal(fixture.store.get('exp:1:50'), 3);
});

test('ivy_marriage_day / syokusyu_marriage_day：高欲望与身体分流分别结算', async () => {
  const ivy = setup();
  ivy.fixture.store.set('abl:1:11', 4);
  ivy.fixture.store.set('abl:1:16', 1);
  ivy.fixture.store.set('abl:1:31', 1);
  await ivy.api.ivy_marriage_day(1, 3);
  assert.equal(ivy.fixture.store.get('cflag:1:2'), 100);
  assert.equal(ivy.fixture.store.get('exp:1:10'), 7);

  const tentacle = setup();
  tentacle.fixture.store.set('talent:1:122', 1);
  await tentacle.api.syokusyu_marriage_day(1, 3);
  assert.equal(tentacle.fixture.store.get('exp:1:1'), 3);
  assert.equal(tentacle.fixture.store.get('exp:1:0') || 0, 0);
});

test('faily_marriage_day：依次授予魅惑，并用同一随机源决定教学', async () => {
  const { fixture, api } = setup();
  fixture.store.set('abl:1:11', 1);
  assert.equal(await api.faily_marriage_day(1, 3, seq([0])), 4);
  assert.equal(fixture.store.get('talent:1:91'), 1);
  assert.equal(fixture.store.get('talent:1:92') || 0, 0);
});

test('giant_marriage_day / man_marriage_day / girl_marriage_day：三种人形配偶都执行可区分的初婚结算', async () => {
  const giant = setup();
  await giant.api.giant_marriage_day(0, 3, seq([]));
  assert.equal(giant.fixture.store.get('exp:0:0'), 3);

  const man = setup();
  man.fixture.store.set('talent:0:141', 1);
  await man.api.man_marriage_day(0, 3, seq([]));
  assert.equal(man.fixture.store.get('exp:0:0'), 3);
  assert(texts(man.fixture).some((line) => line.includes('中年')));

  const girl = setup();
  girl.fixture.store.set('talent:1:140', 1);
  girl.fixture.store.set('talent:1:122', 1);
  await girl.api.girl_marriage_day(1, 3, seq([0]));
  assert(texts(girl.fixture).some((line) => line.includes('熟女')));
  assert.equal(girl.fixture.store.get('exp:1:3'), 1);
});

test('giant_marriage_day：结算数字的裸 print 在换屏清空前经按键确认（#723）', async () => {
  const { fixture, api } = setup();
  await api.giant_marriage_day(0, 3, seq([]));

  const { change_screen } = fixture.load_module('utils/screen-change');
  await change_screen();
  assert.deepEqual(
    fixture.unread_output_clears,
    [],
    '巨人婚后结算的收尾裸 print 是本段最后一批输出，换屏前必须已确认',
  );
});

test('beast_marriage_day / brain_marriage_day / horse_marriage_day：兽类、脑寄生与马匹分支写各自状态', async () => {
  const beast = setup();
  await beast.api.beast_marriage_day(0, 3);
  assert.equal(beast.fixture.store.get('cflag:0:107'), 3);
  assert.equal(beast.fixture.store.get('exp:0:56'), 3);

  const brain = setup();
  brain.fixture.store.set('talent:1:57', 0);
  brain.fixture.store.set('abl:1:11', 2);
  await brain.api.brain_marriage_day(1, 3, seq([0]));
  assert.equal(brain.fixture.store.get('talent:1:57'), 1);
  assert.equal(brain.fixture.store.get('exp:1:31'), 2);

  const horse = setup();
  await horse.api.horse_marriage_day(0, 3, seq([0]));
  assert.equal(horse.fixture.store.get('cflag:0:107'), 3);
  assert.equal(horse.fixture.store.get('exp:0:56'), 30);
});

test('orc_marriage_day：低爱情的随机分支不会误跳高爱情标签', async () => {
  const { fixture, api } = setup();
  fixture.store.set('cflag:0:602', 35);
  await api.orc_marriage_day(0, 3, seq([1]));
  assert.equal(fixture.store.get('exp:0:22'), 3);
  assert.equal(fixture.store.get('exp:0:20'), 3);
});

test('slime_marriage_day：低欲望不会获得自慰经验', async () => {
  const { fixture, api } = setup();
  fixture.store.set('abl:1:11', 2);
  await api.slime_marriage_day(1, 3);
  assert.equal(fixture.store.get('exp:1:10') || 0, 0);
});

test('insect_marriage_day：男性不会进入母乳进化分支', async () => {
  const { fixture, api } = setup();
  fixture.store.set('abl:1:11', 5);
  fixture.store.set('talent:1:0', 0);
  fixture.store.set('talent:1:122', 1);
  await api.insect_marriage_day(1, 3, seq([0]));
  assert.equal(fixture.store.get('talent:1:130') || 0, 0);
});

test('ivy_marriage_day：低欲望不会进入主动侍奉分支', async () => {
  const { fixture, api } = setup();
  fixture.store.set('abl:1:11', 3);
  fixture.store.set('abl:1:16', 1);
  fixture.store.set('abl:1:31', 1);
  await api.ivy_marriage_day(1, 3);
  assert.equal(fixture.store.get('cflag:1:2') || 0, 0);
  assert.equal(fixture.store.get('exp:1:10') || 0, 0);
});

test('syokusyu_marriage_day：未封印女性获得私处经验', async () => {
  const { fixture, api } = setup();
  await api.syokusyu_marriage_day(1, 3);
  assert.equal(fixture.store.get('exp:1:0'), 3);
  assert.equal(fixture.store.get('juel:1:1'), 10);
});

test('faily_marriage_day：教学随机未命中时不会授予魅惑', async () => {
  const { fixture, api } = setup();
  await api.faily_marriage_day(1, 3, seq([1]));
  assert.equal(fixture.store.get('talent:1:91') || 0, 0);
});

test('giant_marriage_day：高爱情展示的肛交分支增加肛门经验', async () => {
  const { fixture, api } = setup();
  fixture.store.set('cflag:1:602', 51);
  fixture.store.set('talent:1:122', 1);
  await api.giant_marriage_day(1, 3, seq([0, 0, 0, 0]));
  assert.equal(fixture.store.get('exp:1:1'), 13);
  assert.equal(fixture.store.get('exp:1:0') || 0, 0);
});

test('man_marriage_day：高爱情夫妻分支尊重私处封印', async () => {
  const { fixture, api } = setup();
  fixture.store.set('cflag:1:602', 51);
  fixture.store.set('talent:1:273', 1);
  await api.man_marriage_day(1, 3, seq([]));
  assert.equal(fixture.store.get('exp:1:1'), 3);
  assert.equal(fixture.store.get('exp:1:0') || 0, 0);
});

test('girl_marriage_day：百合气质角色接受妻子且不进入惩罚分支', async () => {
  const { fixture, api } = setup();
  fixture.store.set('abl:1:22', 1);
  await api.girl_marriage_day(1, 3, seq([]));
  assert(texts(fixture).some((line) => line.includes('也不是不能接受')));
  assert.equal(fixture.store.get('exp:1:2') || 0, 0);
});

test('beast_marriage_day：高爱情角色进入高收益兽奸分支', async () => {
  const { fixture, api } = setup();
  fixture.store.set('cflag:1:602', 41);
  await api.beast_marriage_day(1, 3);
  assert.equal(fixture.store.get('exp:1:56'), 6);
});

test('brain_marriage_day：漏尿随机未命中时进入脑侵与幻觉分支', async () => {
  const { fixture, api } = setup();
  fixture.store.set('talent:1:57', 0);
  fixture.store.set('abl:1:11', 2);
  await api.brain_marriage_day(1, 3, seq([1, 0]));
  assert(texts(fixture).some((line) => line.includes('从耳朵侵犯脑部')));
  assert.equal(fixture.store.get('talent:1:57') || 0, 0);
  assert.equal(fixture.store.get('exp:1:65'), 1);
});

test('horse_marriage_day：饮精分支获得五倍口交与兽奸经验', async () => {
  const { fixture, api } = setup();
  await api.horse_marriage_day(0, 3, seq([1]));
  assert.equal(fixture.store.get('exp:0:22'), 15);
  assert.equal(fixture.store.get('exp:0:56'), 15);
  assert.equal(fixture.store.get('cflag:0:107') || 0, 0);
});
