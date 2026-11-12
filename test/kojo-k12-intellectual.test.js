/**
 * ere/kojo/kojo-k12-intellectual.js 的行为测试（issue #243：J33 口上·K12 知的）。
 *
 * 缝 = test/helpers/era-fixture.js。世界底座：智慧（性格素质 172 →
 * GET_KOJO_NUM = 112 → 分发 key 12）。
 */

'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');

const { create_era_fixture } = require('./helpers/era-fixture');
const {
  load_modules,
  register_handlers,
} = require('./helpers/event-registration');
const { preset_chara_0, join_slave_chara } = require('./helpers/chara');

// 世界底座：智慧（素质 172 → GET_KOJO_NUM = 112 → 分发 key 12）入列调教
async function setup_k12(seed, selectcom = 0) {
  const fixture = create_era_fixture();
  preset_chara_0(fixture);
  fixture.era.addCharacter(0);
  join_slave_chara(fixture, 20, '智慧');
  fixture.era.beginTrain(0, 20);
  const era_flag = fixture.load_module('era-utils/era-flag');
  era_flag.target = 20;
  era_flag.player = 0;
  era_flag.assi = -1;
  era_flag.assiplay = 0;
  era_flag.selectcom = selectcom;
  fixture.store.set('talent:20:172', 1); // 智慧 → GET_KOJO_NUM = 112
  fixture.store.set('flag:112', 1); // K12 存在标志
  fixture.store.set('flag:7', 2); // 口上总开关默认
  if (seed) {
    seed(fixture, era_flag);
  }
  register_handlers(fixture, 'kojo/kojo-system');
  load_modules(fixture, 'kojo/kojo-k12-intellectual');
  return fixture;
}

// —— EVENTTRAIN：存在标志一对 ——

test('EVENTTRAIN #PRI 档置存在标志、EVENTEND #LATER 档清 0（K12 一对）', async () => {
  const fixture = await setup_k12((f) => {
    f.store.delete('flag:112');
    f.store.set('cflag:20:201', 9); // 越过 EVENTTRAIN 前段状态机
  });

  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.equal(fixture.store.get('flag:112'), 1); // K12 存在标志
  assert.equal(fixture.store.get('flag:7'), 2); // 总开关随之默认开
  await emit('EVENTEND');
  assert.equal(fixture.store.get('flag:112'), 0);
});

test('EVENTTRAIN #PRI 档口上开关补 0（FLAG:7 从 0 补到 2）', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('flag:7', 0);
    f.store.set('cflag:20:201', 9); // 越过状态机
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.equal(fixture.store.get('flag:7'), 2);
});

test('EVENTTRAIN 自身检查①口上开关<=0（玩家显式关掉）静默跳过', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('flag:7', -1);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), []);
  assert.equal(fixture.store.get('cflag:20:201'), undefined);
});

test('EVENTTRAIN 自身检查②TALENT:172!=1 静默跳过', async () => {
  const fixture = await setup_k12((f) => f.store.set('talent:20:172', 0));
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), []);
  assert.equal(fixture.store.get('cflag:20:201'), undefined);
});

// —— EVENTTRAIN：初調教 CFLAG:201 状态机 ——

test('初调教（CFLAG:201==0）人狼分档（TALENT:种族==2）：CFLAG:201=1', async () => {
  const fixture = await setup_k12((f) => f.era.set('talent:20:种族', 2));

  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), [
    '「就表扬你一下吧。这是超出了我预想的力量」',
    '「但是没用的哦。我作为自豪的人狼、还拥有最高的智能……」',
    '智慧虽然带着清爽的表情逞强着、但轻飘飘的耳朵害怕的低了下来。',
  ]);
  assert.equal(fixture.store.get('cflag:20:201'), 1);
});

test('初调教（CFLAG:201==0）非人狼分档：CFLAG:201=1', async () => {
  const fixture = await setup_k12((f) => f.era.set('talent:20:种族', 1));

  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), [
    '「看起来你比我更厉害呢」',
    '「但我可是接受过特殊训练的。不管对我做什么都是没用的」',
    '智慧表情冷淡强装镇定、声音微微发颤',
  ]);
  assert.equal(fixture.store.get('cflag:20:201'), 1);
});

test('NTR 再捕获（CFLAG:201>=1 && CFLAG:650==1）爱慕侧：解 NTR 标志', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:201', 1);
    f.store.set('cflag:20:650', 1);
    f.store.set('talent:20:85', 1);
  });

  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), [
    '「对不住了呢……在其他人的身体上做了活塞运动的确是事实呢」',
    '「但是从生物学上看这并没有什么问题、只是感情上的问题哦、所以原谅我吧」',
    '智慧低着头小声辩解道',
  ]);
  assert.equal(fixture.store.get('cflag:20:650'), 0);
});

test('NTR 再捕获（CFLAG:201>=1 && CFLAG:650==1）非爱慕侧：解 NTR 标志', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:201', 1);
    f.store.set('cflag:20:650', 1);
    f.store.set('talent:20:85', 0);
    f.store.set('talent:20:76', 0);
  });

  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), [
    '「又被抓住了呢……我的运气真不好」',
    '「是要继续调教我吗？　还是当成肉便器处理？　随便你吧」',
    '智慧冷冷的看着你',
  ]);
  assert.equal(fixture.store.get('cflag:20:650'), 0);
});

test('屈服刻印 Lv1（CFLAG:201<2 && MARK:2==1）：推进到 2', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:201', 1);
    f.store.set('mark:20:2', 1);
  });

  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), [
    '「看起来你的能力好像比资料上要高呢……」',
  ]);
  assert.equal(fixture.store.get('cflag:20:201'), 2);
});

test('屈服刻印 Lv2（CFLAG:201<3 && MARK:2==2）：推进到 3', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:201', 2);
    f.store.set('mark:20:2', 2);
  });

  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), [
    '「你到底是……何方神圣、能把我逼到这种地步……」',
  ]);
  assert.equal(fixture.store.get('cflag:20:201'), 3);
});

test('屈服刻印 Lv3（CFLAG:201<4 && MARK:2==3 && 爱无）：推进到 4', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:201', 3);
    f.store.set('mark:20:2', 3);
    f.store.set('talent:20:85', 0);
  });

  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), [
    '「难以置信……这样的情况、不管是数据还是资料上都从未见过呢！？」',
  ]);
  assert.equal(fixture.store.get('cflag:20:201'), 4);
});

test('淫乱（CFLAG:201<5 && TALENT:76==1 && 爱无）：推进到 5', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:201', 4);
    f.store.set('talent:20:76', 1);
    f.store.set('talent:20:85', 0);
  });

  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), [
    '「竟然还存在着如此美妙的新世界……让我更多地对此进行研究吧、拜托了！」',
    '「想尝试一下、我的身体能淫靡化到什么地步……已经、睡不着了！」',
    '智慧一边流着口水一边用腰蹭着你的腿',
    '她的脑海中已经填满了对性知识的渴求了……',
  ]);
  assert.equal(fixture.store.get('cflag:20:201'), 5);
});

test('爱慕（CFLAG:201<6 && TALENT:85==1）：推进到 6', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:201', 5);
    f.store.set('talent:20:85', 1);
  });

  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), [
    '「竟然还存在着如此美妙的新世界……拜托了！　让我和你一起来研究吧」',
    '「魔界的动植物和文化、魔法……全都是我还不懂的东西呢」',
    '进入房间的智慧正专心致志地在笔记本上写着什么',
    '完全被魔之知识迷住了的样子……',
  ]);
  assert.equal(fixture.store.get('cflag:20:201'), 6);
});

// —— k12_kojo2：二回目以降 ——

test('K12_KOJO2 反抗刻印 Lv3（MARK:3==3）：进入视线的拒绝', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:201', 9); // 越过前段状态机
    f.store.set('mark:20:3', 3);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTTRAIN');
  assert.deepEqual(fixture.text_lines(), [
    '「不要再进入我的视线里……我很不高兴」',
  ]);
});

test('K12_KOJO2 淫乱（TALENT:76==1）rand=0 分档', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:201', 9);
    f.store.set('talent:20:76', 1);
    f.store.set('talent:20:85', 0);
    f.era.set('talent:20:种族', 2);
  });
  // 直接驱动 k12_kojo2（rand 固定 0 → rand_n(3)==0 第一支）
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  await mod.k12_kojo2(() => 0);
  // MARK:2（屈服刻印等级）声明于 yml/Mark.yml，引擎 addCharacter 后恒为 0；
  // 原作 @K12_KOJO2 的分支顺序是「MARK:2 == 0」在淫乱/爱慕之前
  // （ERB 口上/EVENT_K12_知的.ERB:245-249），所以淫乱/爱慕两支在
  // MARK∈{0..3} 时不可达，原作同序。这里锁真机行为（Lv0 支）。
  assert.deepEqual(fixture.text_lines(), [
    '「根据我的计算、即使是你的力量也无法让我屈服哦」',
  ]);
});

test('K12_KOJO2 爱慕（TALENT:85==1）rand=1（rand_n(3)=1 → 第二支）', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:201', 9);
    f.store.set('talent:20:85', 1);
    f.store.set('talent:20:76', 0);
    f.era.set('talent:20:种族', 1);
  });
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  // rand_n(3): 用 n=>Math.floor(n*0.4)? 不确定，直接驱动使第二支命中：
  // rand_n(3)=1 需 rand 返回 3..5 区间——用一个只在 n>=3 返回 1 的函数不方便；
  // 这里固定 rand = (n)=>Math.floor(n/3)（3→1,2→0）。爱慕第一层 rand_n(3)：floor(3/3)=1 中第二支。
  await mod.k12_kojo2((n) => Math.floor(n / 3));
  // 同上：MARK:2 在引擎里恒为 0，原作 Lv0 支先命中（ERB:245-249），
  // 爱慕支不可达。
  assert.deepEqual(fixture.text_lines(), [
    '「根据我的计算、即使是你的力量也无法让我屈服哦」',
  ]);
});

// —— EVENTEND：调教结束口上 ——

test('EVENTEND 死亡跳过（BASE:0<=0）静默', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('base:20:0', 0);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTEND');
  assert.deepEqual(fixture.text_lines(), []);
});

test('EVENTEND 爱慕低体力：回到研究桌继续工作', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('talent:20:85', 1);
    f.store.set('talent:20:76', 0);
    f.era.set('talent:20:种族', 1);
    f.store.set('base:20:0', 400);
  });
  const { emit } = fixture.load_module('system/event/registry');
  await emit('EVENTEND');
  assert.deepEqual(fixture.text_lines(), [
    '「果然、这种程度的体力消耗、是对研究的一大障碍呢……」',
    '智慧就那样以调教中的姿势回到了研究中的桌子旁，继续开始了工作。',
  ]);
});

// —— kojo_message_com_12：指令口上（S2a：检查 + SELECTCOM 0/1/2） ——

async function speak_k12(fixture, rand) {
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  return mod.kojo_message_com_12(rand);
}

test('KOJO_MESSAGE_COM_12 头部检查① TEQUIP:45（口塞）且 SELECTCOM!=45 跳过', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('tequip:20:45', 1);
  }, 0);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), []);
  assert.equal(fixture.store.get('cflag:20:301'), undefined);
});

test('KOJO_MESSAGE_COM_12 头部检查② TFLAG:899（失神）跳过', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('tflag:899', 1);
  }, 0);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), []);
});

test('KOJO_MESSAGE_COM_12 头部检查③ TEQUIP:89（兽奸）岔去 dog_kojo_12 真身', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('tequip:20:89', 1);
  }, 0);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), ['「讨厌！　不要啊！　住手～！！」']);
  assert.equal(fixture.store.get('cflag:20:301'), 1);
});

test('KOJO_MESSAGE_COM_12 头部检查④ TEQUIP:55（死斗场）岔去 colosseum_kojo_12 真身', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('tequip:20:55', 1);
    f.store.set('base:20:1', 10);
  }, 56);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), ['「我是绝对……不会认输的！」']);
});

test('SELECTCOM==0（爱抚）初回：MARK:2>=2 分档，推进到 1', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('mark:20:2', 2);
  }, 0);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「你知道这个理论吗？　一开始要先抚摸女性的肌肤呢」',
  ]);
  assert.equal(fixture.store.get('cflag:20:301'), 1);
});

test('SELECTCOM==0（爱抚）初回：MARK:2<2 分档', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('mark:20:2', 1);
  }, 0);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「哼、真无聊呢。跟教科书一样的步骤呢」',
  ]);
  assert.equal(fixture.store.get('cflag:20:301'), 1);
});

test('SELECTCOM==0 怀孕分支（TALENT:153 && CFLAG:111==0）爱慕：推进到 5', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:301', 3);
    f.store.set('talent:20:153', 1);
    f.store.set('cflag:20:111', 0); // 孩子父亲 = 主人
    f.store.set('talent:20:85', 1);
    f.era.set('talent:20:种族', 1);
  }, 0);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「又长大了呢、好想快点生下来啊♪」',
    '「嗯……我好想多做做脚部按摩啊。挺着大肚子可累了」',
  ]);
  assert.equal(fixture.store.get('cflag:20:301'), 5);
});

test('SELECTCOM==0 二回目以降淫乱：推进到 6', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:301', 5);
    f.store.set('talent:20:76', 1);
    f.era.set('talent:20:种族', 1);
  }, 0);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「不要再挑逗我了……明明知道单是这样子已经无法满足我了」',
  ]);
  assert.equal(fixture.store.get('cflag:20:301'), 6);
});

test('SELECTCOM==1（舔阴）初回处女分档：推进到 1', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('talent:20:0', 1);
  }, 1);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「哼、性器没被男人碰过真是对不住呢……」',
  ]);
  assert.equal(fixture.store.get('cflag:20:302'), 1);
});

test('SELECTCOM==2（肛门爱抚）二回目淫乱+润滑Lv2：推进到 7', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:303', 1);
    f.store.set('talent:20:76', 1);
    f.store.set('palam:20:3', 600);
    f.store.set('delta:20:3', 0);
  }, 2);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「啊啊～、已经做好肛交的准备了哦！　排泄……不、已经变成性器啦♪」',
  ]);
  assert.equal(fixture.store.get('cflag:20:303'), 7);
});

test('SELECTCOM==3（自慰）淫乱+自慰中毒Lv3：RAND 推进到 8', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:304', 7);
    f.store.set('talent:20:76', 1);
    f.store.set('abl:20:31', 3);
  }, 3);
  await speak_k12(fixture, () => 0);
  assert.equal(fixture.store.get('cflag:20:304'), 8);
  assert.ok(
    fixture.text_lines()[0].includes('痴态'),
    fixture.text_lines().join('\n'),
  );
});

test('SELECTCOM==3（自慰）淫乱+自慰中毒Lv3：RAND=1 第二支 + clitoris_word 展开', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:304', 7);
    f.store.set('talent:20:76', 1);
    f.store.set('abl:20:31', 3);
  }, 3);
  // rand_n(4)!=0 且 rand_n(3)==0 → 第二支「猴子……要变成猴子」
  await speak_k12(fixture, (n) => (n === 3 ? 0 : 1));
  assert.equal(fixture.store.get('cflag:20:304'), 8);
  assert.deepEqual(fixture.text_lines(), [
    '「猴子……要变成猴子了！　变成自慰猴子了啊！」',
  ]);
});

test('SELECTCOM==5（胸爱抚）二回目 B感覚Lv3：推进到 3', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:306', 2);
    f.store.set('abl:20:1', 3);
  }, 5);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), ['「胸部……乳头好有感觉啊～！」']);
  assert.equal(fixture.store.get('cflag:20:306'), 3);
});

test('SELECTCOM==6（接吻）初吻（TFLAG:13）淫乱主人：推进到 1', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('talent:20:76', 1);
    f.store.set('tequip:20:89', 0);
    f.store.set('tequip:20:90', 0);
    const { game } = f.load_module('facade/game');
    game.train.初吻与自我口上 = 13;
  }, 6);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「初吻什么的、感伤的感情是不必要的……不过还不错」',
  ]);
  assert.equal(fixture.store.get('cflag:20:307'), 1);
});

test('SELECTCOM==6（接吻）二回目顺从Lv2：推进到 3', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:307', 2);
    f.store.set('abl:20:10', 2);
  }, 6);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「好吧、体液交换这种程度的事情没有问题」',
  ]);
  assert.equal(fixture.store.get('cflag:20:307'), 3);
});

test('SELECTCOM==7（自己扒开）初回淫乱：推进到 1', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('talent:20:76', 1);
  }, 7);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「我的大受欢迎的地方、想被更多的看着呢♪」',
  ]);
  assert.equal(fixture.store.get('cflag:20:308'), 1);
});

test('SELECTCOM==7（自己扒开）二回目：四档条件与写入都是 CFLAG:308', async () => {
  const cases = [
    {
      seed: { 'talent:20:76': 1 },
      text: '「怎么样、我性器的开发情况……♪　想让阴核变的多大呢？」',
      expected: 5,
    },
    {
      seed: { 'talent:20:85': 1 },
      text: '「今天也做了记录呢。来展示一下我的性器发生了什么样的变化吧」',
      expected: 4,
    },
    {
      seed: { 'abl:20:17': 3 },
      text: '「唔……这可真是、羞耻心都被引出来了……呐」',
      expected: 3,
    },
    {
      seed: {},
      text: '「被迫作出这种屈辱的姿势……但我不得不屈服呢」',
      expected: 2,
    },
  ];
  for (const [index, item] of cases.entries()) {
    const fixture = await setup_k12((f) => {
      f.store.set('cflag:20:308', 1);
      f.store.set('cflag:20:306', 6); // 干扰项：胸爱抚计数与本支无关
      for (const [key, value] of Object.entries(item.seed)) {
        f.store.set(key, value);
      }
    }, 7);
    await speak_k12(fixture);
    assert.deepEqual(
      fixture.text_lines(),
      [item.text],
      `第 ${index + 1} 档台词`,
    );
    assert.equal(
      fixture.store.get('cflag:20:308'),
      item.expected,
      `第 ${index + 1} 档推进`,
    );
    assert.equal(
      fixture.store.get('cflag:20:306'),
      6,
      `第 ${index + 1} 档不动胸爱抚计数`,
    );
  }

  // FLAG:7==1 且 308 已推进到 2：条件读本支计数，不出声
  const silent = await setup_k12((f) => {
    f.store.set('cflag:20:308', 2);
    f.store.set('flag:7', 1);
  }, 7);
  await speak_k12(silent);
  assert.deepEqual(silent.text_lines(), []);
  assert.equal(silent.store.get('cflag:20:308'), 2);
});

test('SELECTCOM==8（插入手指）初回屈服刻印Lv3+爱：推进到 1', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('mark:20:2', 3);
    f.store.set('talent:20:85', 1);
  }, 8);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「想通过你的手、来做个彻底的放松呢」',
  ]);
  assert.equal(fixture.store.get('cflag:20:309'), 1);
});

test('SELECTCOM==10（振动宝石）二回目屈服刻印Lv3：推进到 3', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:311', 2);
    f.store.set('mark:20:2', 3);
  }, 10);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「道具的性能已经清楚了……但是、可以不把这个按在阴核上吗」',
  ]);
  assert.equal(fixture.store.get('cflag:20:311'), 3);
});

test('SELECTCOM==11（壶虫）装着初回非处女淫乱：推进到 1', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('tequip:20:11', 1);
    f.store.set('talent:20:0', 0);
    f.store.set('talent:20:76', 1);
  }, 11);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「原来如此、将寄生虫家畜化吗。有意思……真想快点放进阴道品尝一下滋味呢♪」',
  ]);
  assert.equal(fixture.store.get('cflag:20:312'), 1);
});

test('SELECTCOM==11（壶虫）脱着时淫乱：推进到 3', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('tequip:20:11', 0);
    f.store.set('cflag:20:312', 1);
    f.store.set('talent:20:76', 1);
  }, 11);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「实验已经结束了吗？　再多蹂躙一会儿也可以哦」',
  ]);
  assert.equal(fixture.store.get('cflag:20:372'), 3);
});

test('SELECTCOM==12（振动杖）二回目屈服刻印Lv3：推进到 3', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:313', 2);
    f.store.set('mark:20:2', 3);
  }, 12);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「咕～、机械的振动……一直传到腰骨上了……嗯」',
  ]);
  assert.equal(fixture.store.get('cflag:20:313'), 3);
});

test('SELECTCOM==13（肛门虫）装着初回爱慕：推进到 1', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('tequip:20:13', 1);
    f.store.set('talent:20:85', 1);
  }, 13);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「在肠内生活的寄生虫吗……有意思的生物」',
  ]);
  assert.equal(fixture.store.get('cflag:20:314'), 1);
});

test('SELECTCOM==13（肛门虫）脱着时淫乱：推进到 4', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('tequip:20:13', 0);
    f.store.set('cflag:20:314', 1);
    f.store.set('talent:20:76', 1);
  }, 13);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「肛门括约筋变的松弛下来了呢……♪　还想被继续开发呢」',
  ]);
  assert.equal(fixture.store.get('cflag:20:374'), 4);
});

test('SELECTCOM==19（肛珠）装着二回目淫乱+A感覚Lv3：推进到 7（人狼尾句）', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('tequip:20:19', 1);
    f.store.set('cflag:20:320', 6);
    f.store.set('talent:20:76', 1);
    f.store.set('abl:20:3', 3);
    f.era.set('talent:20:种族', 2);
  }, 19);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「嗯～……一个接一个的、放进去了呢……好期待拔出来的时候呢」',
    '智慧的屁股后面、另一条下流的尾巴摇动着。',
  ]);
  assert.equal(fixture.store.get('cflag:20:320'), 7);
});

test('SELECTCOM==20（正常位）初回处女淫乱：推进到 1', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('talent:20:0', 1);
    f.store.set('talent:20:76', 1);
  }, 20);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「这个我知道、是叫做深度授精式吧？　请让我头一次的受精吧」',
  ]);
  assert.equal(fixture.store.get('cflag:20:321'), 1);
});

test('SELECTCOM==21（背后位）妊娠淫乱 RAND=0：推进到 6（人狼尾句）', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:322', 1);
    f.store.set('talent:20:153', 1);
    f.store.set('talent:20:76', 1);
    f.era.set('talent:20:种族', 2);
  }, 21);
  await speak_k12(fixture, () => 0);
  assert.deepEqual(fixture.text_lines(), [
    '「原来还有会给怀孕的雌性授精的雄性呢……♪」',
    '智慧完全抛弃了狼人的的自尊心、沦为一头纯粹的母兽了。',
  ]);
  assert.equal(fixture.store.get('cflag:20:322'), 6);
});

test('SELECTCOM==27（背后位肛交）二回目淫乱：条件与写入都是 CFLAG:328', async () => {
  const cases = [
    {
      abl: 3,
      text: '「这、这样子好喜欢～！　野生的、非文明的、下流的姿势……像这样地、被操肛门！」',
      expected: 7,
    },
    {
      abl: 0,
      text: '「还、还不太习惯呢……有进一步开发的必要呢……」',
      expected: 6,
    },
  ];
  for (const [index, item] of cases.entries()) {
    const fixture = await setup_k12((f) => {
      f.store.set('cflag:20:328', 1);
      f.store.set('cflag:20:327', 7); // 干扰项：正常位肛交计数与本支无关
      f.store.set('talent:20:76', 1);
      f.store.set('flag:7', 0); // 关掉总开关旁路，让 CFLAG 门槛真正生效
      if (item.abl > 0) {
        f.store.set('abl:20:3', item.abl);
      }
    }, 27);
    await speak_k12(fixture, () => 0);
    assert.deepEqual(
      fixture.text_lines(),
      [item.text],
      `第 ${index + 1} 档台词`,
    );
    assert.equal(
      fixture.store.get('cflag:20:328'),
      item.expected,
      `第 ${index + 1} 档推进`,
    );
    assert.equal(
      fixture.store.get('cflag:20:327'),
      7,
      `第 ${index + 1} 档不动正常位肛交计数`,
    );
  }
});

test('SELECTCOM==30（手淫）爱+侍奉精神Lv5：player 鸡巴四档 RAND=0', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:331', 5);
    f.store.set('talent:20:85', 1);
    f.store.set('abl:20:16', 5);
    f.store.set('talent:0:318', 1); // 玩家鸡巴尺寸 1
  }, 30);
  await speak_k12(fixture, () => 0);
  assert.ok(
    fixture.text_lines().some((l) => l.includes('远超平均值的鸡巴')),
    fixture.text_lines().join('\n'),
  );
});

test('SELECTCOM==32（乳交）二回目淫乱：条件读 CFLAG:333', async () => {
  // 淫乱+奉仕Lv5 档：333=1 命中推进到 6（332 是干扰项，条件不读它）
  const hit = await setup_k12((f) => {
    f.store.set('cflag:20:333', 1);
    f.store.set('cflag:20:332', 6);
    f.store.set('talent:20:76', 1);
    f.store.set('abl:20:16', 5);
    f.store.set('flag:7', 1);
  }, 32);
  await speak_k12(hit, () => 0);
  assert.deepEqual(hit.text_lines(), ['「这样挤压着会舒服吗？」']);
  assert.equal(hit.store.get('cflag:20:333'), 6);
  assert.equal(hit.store.get('cflag:20:332'), 6, '口交计数器不动');

  // 淫乱无奉仕档：333=2 命中推进到 5
  const plain = await setup_k12((f) => {
    f.store.set('cflag:20:333', 2);
    f.store.set('cflag:20:332', 6);
    f.store.set('talent:20:76', 1);
    f.store.set('flag:7', 1);
  }, 32);
  await speak_k12(plain);
  assert.deepEqual(plain.text_lines(), ['「好难啊……你、真的会舒服吗？」']);
  assert.equal(plain.store.get('cflag:20:333'), 5);

  // FLAG:7==1 且 333 已推进到 5：条件读本支计数，不出声
  const silent = await setup_k12((f) => {
    f.store.set('cflag:20:333', 5);
    f.store.set('cflag:20:332', 1);
    f.store.set('talent:20:76', 1);
    f.store.set('flag:7', 1);
  }, 32);
  await speak_k12(silent);
  assert.deepEqual(silent.text_lines(), []);
  assert.equal(silent.store.get('cflag:20:333'), 5);
});

test('SELECTCOM==32（乳交）二回目非淫乱 ABL:16>=3：推进到 3', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('cflag:20:333', 2);
    f.store.set('abl:20:16', 3);
  }, 32);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), ['「你、真的有感觉吗？　那就好……」']);
  assert.equal(fixture.store.get('cflag:20:333'), 3);
});

test('SELECTCOM==34（骑乘位）初回淫乱：推进到 1', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('talent:20:76', 1);
  }, 34);
  await speak_k12(fixture);
  assert.equal(fixture.store.get('cflag:20:335'), 1);
});

test('SELECTCOM==37（肛门侍奉）初回 ABL:16>=3：推进到 1', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('abl:20:16', 3);
  }, 37);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「竟然要我舔这么脏的地方……你真是变态呢」',
  ]);
  assert.equal(fixture.store.get('cflag:20:338'), 1);
});

test('SELECTCOM==40（打屁股）初回：推进到 1', async () => {
  const fixture = await setup_k12(() => {}, 40);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「呀啊～、好痛、住手～、饶了我吧！」',
  ]);
  assert.equal(fixture.store.get('cflag:20:341'), 1);
});

test('SELECTCOM==41（鞭）初回淫乱：推进到 1', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('talent:20:76', 1);
  }, 41);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), ['「咿呀啊啊啊！　好有效～……」']);
  assert.equal(fixture.store.get('cflag:20:342'), 1);
});

test('SELECTCOM==43（乳头轻咬）装/脱初回：推进到 1', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('tequip:20:43', 1);
    f.store.set('talent:20:85', 1);
  }, 43);
  await speak_k12(fixture);
  assert.equal(fixture.store.get('cflag:20:344'), 1);
});

test('SELECTCOM==55（交谈）爱慕：推进', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('talent:20:85', 1);
  }, 55);
  await speak_k12(fixture);
  assert.ok(fixture.text_lines().length >= 1);
  assert.ok(fixture.store.get('cflag:20:356') > 0);
});

test('SELECTCOM==87（穿环）读 piercing_state.p（跨模块存活态）', async () => {
  const fixture = await setup_k12(async (f) => {
    const { piercing_state } = await f.load_module(
      'system/train/piercing-state',
    );
    piercing_state.p = 1;
    f.store.set('cflag:20:7', 1); // 穿环状态 & p 命中（装着中）
    f.store.set('talent:20:76', 1);
  }, 87);
  await speak_k12(fixture);
  assert.equal(fixture.store.get('cflag:20:348'), 1);
});

test('dog_kojo_12 SELECTCOM 0 二回目淫乱：推进到 6', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('tequip:20:89', 1);
    f.store.set('cflag:20:301', 1);
    f.store.set('talent:20:76', 1);
  }, 0);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), ['「涂上黄油会更好些吧」']);
  assert.equal(fixture.store.get('cflag:20:301'), 6);
});

test('dog_kojo_12 SELECTCOM 1（舔阴）初回处女', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('tequip:20:89', 1);
    f.store.set('talent:20:0', 1);
  }, 1);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), ['「呜呜……这么重要的地方被舔了」']);
  assert.equal(fixture.store.get('cflag:20:302'), 1);
});

test('dog_kojo_12 SELECTCOM 5 二回目牝犬（TALENT:136）：推进到 6', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('tequip:20:89', 1);
    f.store.set('cflag:20:306', 1);
    f.store.set('talent:20:136', 1);
  }, 5);
  await speak_k12(fixture);
  assert.equal(fixture.store.get('cflag:20:306'), 6);
});

test('self_kojo_k12 TFLAG:13==1（调教后自慰）q=1 百合妄想', async () => {
  const fixture = await setup_k12((f) => {
    const { game } = f.load_module('facade/game');
    game.train.初吻与自我口上 = 1;
  });
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  await mod.self_kojo_k12(undefined, 1);
  assert.deepEqual(fixture.text_lines(), [
    '「我……一想到女孩子的裸体……就自慰起来了呢……」',
  ]);
  assert.equal(fixture.store.get('tflag:13'), 0);
});

test('self_kojo_k12 TFLAG:13==11（妊娠发觉）爱慕+主人种', async () => {
  const fixture = await setup_k12((f) => {
    const { game } = f.load_module('facade/game');
    game.train.初吻与自我口上 = 11;
    f.store.set('talent:20:85', 1);
    f.store.set('cflag:20:102', 1);
  });
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  await mod.self_kojo_k12(undefined, 0);
  assert.deepEqual(fixture.text_lines(), [
    '「来摸一下肚子……这是和你的爱的结晶哦……♪」',
  ]);
  assert.equal(fixture.store.get('cflag:20:271'), 1);
});

test('dungeon_ryouzyoku_k12 处女×刚强系：认输台词 + RETURN', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('talent:20:0', 1);
    f.store.set('talent:20:11', 1);
  });
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  await mod.dungeon_ryouzyoku_k12();
  assert.deepEqual(fixture.text_lines(), [
    '「噫～、请你们、冷、冷静一点……」',
    '「怎、怎么能认输啊！　区区凌辱……我是绝对不会认输的！」',
  ]);
});

test('dungeon_ryouzyoku_after_k12 非处女 EXP:0>20：小穴感想', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('talent:20:0', 0);
    f.store.set('exp:20:0', 25);
  });
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  await mod.dungeon_ryouzyoku_after_k12();
  assert.ok(
    fixture.text_lines().some((l) => l.includes('小穴……再也变不回去了')),
    fixture.text_lines().join('\n'),
  );
});

test('dungeon_victory_k12 源 A（target）HP 低分支', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('base:20:0', 30);
    f.store.set('maxbase:20:0', 100);
    f.store.set('base:20:1', 30);
    f.store.set('maxbase:20:1', 100);
  });
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  await mod.dungeon_victory_k12(() => 0);
  assert.ok(
    fixture.text_lines().some((l) => l.includes('预料外的攻击')),
    fixture.text_lines().join('\n'),
  );
});

test('kojo_message_palamcng_12 首超润滑 Lv2（PALAM:3+UP:3 > PALAMLV:2）', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('palam:20:3', 300);
    f.store.set('delta:20:3', 300); // UP:3，合 600 > PALAMLV[2]=500
    f.store.set('talent:20:85', 1);
  });
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  await mod.kojo_message_palamcng_12();
  assert.deepEqual(fixture.text_lines(), [
    '「从我的阴道里……分泌出了粘液！？」',
  ]);
  assert.equal(fixture.store.get('cflag:20:221'), 1);
});

test('ntr_koujo_k12 P=1（处女献出）淫乱/爱慕：CFLAG:650 记位', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('talent:20:76', 1);
  });
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  await mod.ntr_koujo_k12(undefined, 1);
  assert.deepEqual(fixture.text_lines(), [
    '「看到了吗？　魔王大人……我、把处女献出去了哦」',
  ]);
  assert.equal(fixture.store.get('cflag:20:650'), 1);
  assert.equal(fixture.store.get('cflag:20:651'), 1);
});

test('ntr_koujo_k12 P=4（授精）无淫乱/爱慕', async () => {
  const fixture = await setup_k12(() => {});
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  await mod.ntr_koujo_k12(undefined, 4);
  assert.deepEqual(fixture.text_lines(), [
    '「我、要怀上……狂王大人的孩子了！」',
  ]);
  assert.equal(fixture.store.get('cflag:20:654'), 1);
});

test('benki_koujo_k12 FLAG:62==0（最下层奉仕）淫乱', async () => {
  const fixture = await setup_k12((f) => {
    const { game } = f.load_module('facade/game');
    game.train.肉便器行动 = 0;
    f.store.set('talent:20:76', 1);
  });
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  await mod.benki_koujo_k12();
  assert.deepEqual(fixture.text_lines(), [
    '「你们的龟头垢、一会儿能让我进行回收吗？　看起来能好好研究一下呢」',
  ]);
});

test('benki_koujo_k12 FLAG:62==0 常识改写（FLAG:63）合并 CALL 称呼', async () => {
  const fixture = await setup_k12((f) => {
    const { game } = f.load_module('facade/game');
    game.train.肉便器行动 = 0;
    game.dungeon.肉便器常识改写 = 1;
  });
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  await mod.benki_koujo_k12();
  assert.deepEqual(fixture.text_lines(), [
    '「感谢前来协助我的『研究』♪我也会更努力的、可以继续帮助我做更多『实验』吗？拜托咯…♪」',
  ]);
});

test('#599 benki_koujo_k12：行动 3/4/5/6 的首句在名字位置插 FLAG:64 的对象名', async () => {
  // 常识改写四支的首句：PRINTFORMW 「多亏（自带换行与等待）→ CALL
  // BENKI_PLAYER_NAME → PRINTFORMW 后续，名字与后续是**第二行**。K12 自
  // #243 起把两行并成一条输出（少一行、少一次等待），#599 拆回两条
  // 语句；名字由真身 benki_player_name() 返回，用 ${} 插值接上（按
  // CALL BENKI_PLAYER_NAME 记号核对）
  const cases = [
    [3, '{name}的帮助、使用肛门和性器的『交配实验』得以进行咯♪」'],
    [4, '{name}的帮助、几乎让性器松弛的『交配实验』得以进行咯♪」'],
    [5, '{name}的帮助、几乎让肛门松弛的『交配实验』得以进行咯♪」'],
    [6, '{name}的阴茎的帮助、几乎让下巴脱臼的『实验』得以进行咯♪」'],
  ];
  for (const [action, tpl] of cases) {
    const fixture = await setup_k12((f) => {
      const { game } = f.load_module('facade/game');
      game.train.肉便器行动 = action;
      game.dungeon.肉便器常识改写 = 1;
      f.store.set('flag:64', 2); // 大型犬
    });
    const mod = fixture.load_module('kojo/kojo-k12-intellectual');
    await mod.benki_koujo_k12();
    assert.deepEqual(
      fixture.text_lines().slice(0, 2),
      ['「多亏', tpl.replace('{name}', '大型犬')],
      `行动 ${action}：前缀行与「名字 + 后文」行分属两行，且名字是 FLAG:64 的对象名（#599）`,
    );
  }
});

test('#584 benki_koujo_k12：「勇者/冒险者」段与后续是同一行（行动 7/9/12 × 常识改写）', async () => {
  // 「勇者/冒险者」段三行同属一行（PRINTFORM 不换行），
  // ere 曾拆成多条 era.print（#584）。断言「前缀与主体落在同一行」，不是只查片段
  const cases = [
    [7, '毫无抵抗地被洗脑成牝犬家畜肉便器', 1, '冒险者'],
    [9, '被彻头彻尾地调教并洗脑', 1, '冒险者'],
    [12, '毫无抵抗的被开发了身体的每个角落', 1, '冒险者'],
    // TALENT:122 == 0 → 勇者档（IF/ELSEIF 的另一分支）
    [7, '毫无抵抗地被洗脑成牝犬家畜肉便器', 0, '勇者'],
  ];
  for (const [action, tail, male, word] of cases) {
    const fixture = await setup_k12((f) => {
      const { game } = f.load_module('facade/game');
      game.train.肉便器行动 = action;
      game.dungeon.肉便器常识改写 = 1;
      f.store.set('talent:20:122', male);
    });
    const mod = fixture.load_module('kojo/kojo-k12-intellectual');
    await mod.benki_koujo_k12();
    const merged = fixture.text_lines().find((l) => l.includes(tail));
    assert.ok(merged, `行动 ${action}：整行存在`);
    assert.ok(
      merged.includes(word),
      `行动 ${action}（男人=${male}）：${word} 段必须与后句同一行（#584）`,
    );
  }
});

test('#625 gohoubi_request_koujo_k12：兽名与前后文是同一行（CFLAG:504 三档）', async () => {
  // 兽名三档段（PRINTFORM + IF/ELSEIF 三档 + PRINTFORMW 收行）是一整行
  // ——无后缀 PRINTFORM/PRINT 连续不换行。
  // 曾拆成五条 era.print（#625）。断言整行文本（不是只查片段）
  const cases = [
    [1, '狗'],
    [2, '猪'],
    [3, '马'],
  ];
  for (const [req, beast] of cases) {
    const fixture = await setup_k12((f) => {
      f.store.set('cflag:20:504', req);
    });
    const { gohoubi_request_koujo_k12 } = fixture.load_module(
      'kojo/kojo-k12-intellectual',
    );
    await gohoubi_request_koujo_k12(() => 0);
    assert.deepEqual(
      fixture.text_lines(),
      [`智慧提出了与${beast}交尾的要求`, '「想要继续进行异种交配实验」'],
      `CFLAG:504==${req}：兽名与前后文落在同一行（#625）`,
    );
  }
});

test('kojo_message_markcng_12 苦痛刻印Lv3 取得（TFLAG:22==3）', async () => {
  const fixture = await setup_k12((f) => {
    const { game } = f.load_module('facade/game');
    game.system.苦痛刻印变动 = 3;
  });
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  await mod.kojo_message_markcng_12();
  assert.deepEqual(fixture.text_lines(), ['「啊嘎嘎、啊嘎啊～、痛～」']);
  assert.equal(fixture.store.get('cflag:20:297'), 1);
});

test('kojo_message_markcng_12 快乐刻印Lv3 取得（TFLAG:23==3）', async () => {
  const fixture = await setup_k12((f) => {
    const { game } = f.load_module('facade/game');
    game.system.快乐刻印变动 = 3;
  });
  const mod = fixture.load_module('kojo/kojo-k12-intellectual');
  await mod.kojo_message_markcng_12();
  assert.deepEqual(fixture.text_lines(), [
    '「不行、不行了、好、好有感觉啊～！」',
  ]);
  assert.equal(fixture.store.get('cflag:20:298'), 1);
});

// —— #688：SELECTCOM 30 手淫「侍奉精神Lv3以上」档不再要求爱慕 ——

test('SELECTCOM 30 手淫：侍奉精神Lv3以上档不再要求爱慕（#688），口上开关关闭时在 CFLAG:331=2 命中推进到 3', async () => {
  const fixture = await setup_k12((f) => {
    f.store.set('flag:7', 0); // 口上开关关闭，档推进上限生效
    f.store.set('cflag:20:331', 2);
    f.store.set('abl:20:16', 3);
  }, 30);
  await speak_k12(fixture);
  assert.deepEqual(fixture.text_lines(), [
    '「我知道了、用手来辅助自慰行为就行了是吧」',
  ]);
  assert.equal(fixture.store.get('cflag:20:331'), 3, 'CFLAG:331 推进到 3');
});

test('DOG_KOJO_12 SC30 手淫：侍奉精神Lv3以上档不再要求爱慕（#688），口上开关关闭时在 CFLAG:331=2 命中推进到 3', async () => {
  const fixture = await setup_k12((f, ef) => {
    f.store.set('flag:7', 0); // 口上开关关闭，档推进上限生效
    f.store.set('cflag:20:331', 2);
    f.store.set('abl:20:16', 3);
    ef.selectcom = 30;
  });
  const { dog_kojo_12 } = fixture.load_module('kojo/kojo-k12-intellectual');
  await dog_kojo_12();
  assert.deepEqual(fixture.text_lines(), ['']);
  assert.equal(fixture.store.get('cflag:20:331'), 3, 'CFLAG:331 推进到 3');
});

// —— #688：SELECTCOM 56 交谈无摄像分支首档回正为淫乱（TALENT:76），爱慕二档不再被遮蔽 ——

test('SELECTCOM 56 交谈无摄像分支：首档回正为淫乱（#688），淫乱与爱慕档在口上开关关闭时各命中推进', async () => {
  const lewd = await setup_k12((f) => {
    f.store.set('flag:7', 0); // 口上开关关闭，档推进上限生效
    f.store.set('cflag:20:357', 3);
    f.store.set('talent:20:76', 1);
  }, 56);
  await speak_k12(lewd);
  assert.deepEqual(lewd.text_lines(), ['']);
  assert.equal(lewd.store.get('cflag:20:357'), 4, '淫乱首档推进到 4');

  const love = await setup_k12((f) => {
    f.store.set('flag:7', 0); // 口上开关关闭，档推进上限生效
    f.store.set('cflag:20:357', 2);
    f.store.set('talent:20:85', 1);
  }, 56);
  await speak_k12(love);
  assert.deepEqual(love.text_lines(), ['']);
  assert.equal(love.store.get('cflag:20:357'), 3, '爱慕二档推进到 3');
});
