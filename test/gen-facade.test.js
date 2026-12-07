/**
 * @file tools/gen-facade.js 的契约测试（issue #71）。
 *
 * 门面按域分组、一维二维形状对称。这张票只落两块：一维按域重切 + 二维口上域。
 * 既有 era_flag / era_global 不动。生成区/手写区标记按域文件工作。
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const { create_era_fixture } = require('./helpers/era-fixture');
const { NAMES } = require('../tools/facade-names');
const {
  FACADES,
  REPO_ROOT,
  SKIPPED,
  entries_for,
  extract_generated_section,
  generate,
  list_owned_indexes,
  parse_ownership,
  render_generated_section,
  render_wrapper,
} = require('../tools/gen-facade');

async function with_temp_dir(run) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ere-gen-facade-'));
  try {
    return await run(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('所有权解析：区间键展开为逐下标属主', () => {
  const yaml = [
    '"7":',
    '  owner: kojo',
    '  writes: 24',
    '"100-102":',
    '  owner: kojo',
    '  writes: 6',
    '"36":',
    '  owner: stronghold',
    '  writes: 4',
    '',
  ].join('\n');
  const owned = parse_ownership(yaml);
  assert.equal(owned.get(7), 'kojo');
  assert.equal(owned.get(100), 'kojo');
  assert.equal(owned.get(102), 'kojo');
  assert.equal(owned.get(36), 'stronghold');
  assert.equal(owned.has(101), true);
  assert.equal(owned.has(8), false);
});

test('口上域切片：cflag 属主 kojo 的下标恰好是命名表的 110 条', () => {
  const indexes = list_owned_indexes('cflag', 'kojo');
  assert.equal(indexes.length, 110);
  assert.ok(indexes.includes(301));
  assert.ok(indexes.includes(201));
  assert.ok(!indexes.includes(1));
  // #90 起 cflag 在 kojo 之外按补名逐个进门面：NAMES.cflag = kojo 切片 +
  // 已补名的他域下标。#114（回合结算）一次补了 10 个：1/506/507（invasion）、
  // 4/666（train）、13/14（chara）、503/534（dungeon）、570（system）、2（#90）；
  // #115（日程推进）补 3 个：109（stronghold 排卵诱发剂）、451/452（chara
  // 年龄/种族年龄）；#170（角色生成管线）补 11 个：11/12/501/508（dungeon）、
  // 15/16/41/45/46（train）、120（patch）、502（event）；#174（装备）再补 3 个：
  // 550（chara 武装枠）、551/552（event 装饰枠）——11/12 两票共有，已合并；
  // #171（勇者来袭）补 3 个：6/151（chara 随机名/善恶值）、580（dungeon 所持金）；
  // #176（迷宫陷阱）补 1 个：582（patch 借款）
  // #182（迷宫凌辱）补 2 个：130/131（dungeon 凌辱畏怖记忆/计数）
  // #181（2D 地下城）补 2 个：510/511（event X/Y 坐标）
  // #179（H10 升级）补 1 个：9（chara 等级——能力升级判定的写点跨域走门面）
  // #177（迷宫房间）补 1 个：500（stronghold 迷宫内行动——迷宫房间扩张
  // 指令的写方）
  // #215（J5 服装）补 1 个：42（chara 特别服装类型——事后服装处理的
  // train 跨域写走门面）
  // #216（J6 跨族共用）补 1 个：102（event 妊娠相手——肛交指令的
  // 怀孕对象判定写点）
  // #228（J18 着装脱衣）补 1 个：44（stronghold 胸罩状态——撕胸罩指令的
  // CFLAG:44 = -3 跨域写走门面）；#221（J11）补 101/103/104（system）
  // 与 106/107（dungeon）的射精结算计数；#333 补 105（dungeon 客）与
  // 108（system 狂王）；#343 补 3（train 公开自慰经验指令的
  // 跨域写点）。
  // #232（J22 K1）补 3 个：7（train 穿环位域）、504（stronghold 要求奖赏）、
  // 602（chara 结婚爱情）
  // #245（J35 K14）补 1 个：70（stronghold 已性转，K14 的性転換済み分支读它）
  // #336 补 493/495/496/498（录像价值、浏览、粉丝信与属性）；#339 补 0
  //（出售与助手资格）；#346 补 112/113；#350 补 190（通信勇者唯一标记）；
  // #391 补 700（chara 收藏——角色信息页收藏切换跨域写）、777（patch 待
  // 处刑标签——拘束台解放跨域清位）。
  // #397（N13 据点列表与裁缝）补 5 个：43/47/48（train 内裤状态 / 特别服装
  // 状态 / 内裤穿着期间）与 49（stronghold 贞操带钥匙已丢弃）、505（dungeon
  // 勇者击破数）——裁缝与据点商店界面的这些写点是跨域写，门面此前
  // 没有访问器，这张工单按 #71 结论三补名。
  // #390（N6 角色信息显示链）补 1 个：820（chara 影の寿命——献祭完成分支
  // 的 CFLAG:shadow:820 = 666666 是 page 域的跨域写）。
  // #398（N14 秘密实验室）补 4 个：71（stronghold 处女膜已再生——再生处理的
  // CFLAG:T:71 += 1）、420（chara 命名检查——召唤落位）、
  // 454/455（chara 体重/胸围——胸围重算的返回值回写）
  // ——秘密实验室的这三处写都是 page 域的跨域写，门面按 #71 具名。
  // #399（N15 三个商店）补 1 个：999（stronghold 异界召唤标记——
  // 异界召唤成交分支的成交写是 page 域的跨域写，同款补名）。
  // #469（Q12 战役）补 1 个：520（dungeon 目标阶层——战役派遣菜单
  // 的归零写点，page 域跨域写走门面）。
  // #470（Q13 侵略残余）补 1 个：571（dungeon 弹药——对人决斗
  // 开局补 15 发的写点在 invasion 域，跨域写走门面）。
  // #906 补 1 个：668（train 调教后欲情——调教结束时写、次日评分读的槽）
  // #982 补 41 个：剩下 43 个无名位里除 77 / 621（无写点 / 只写不读，
  // 不登记）之外的全体。其中 24 / 25 / 515 没有属主区间、不进任何域切片，
  // 只在命名表与 yml 里；其余 38 个按属主落进 chara / dungeon / event /
  // train 四个域的门面尾部。
  // #983 补 3 个：152/450（chara 信仰值、一人称档位）与 800（system 特殊
  // 角色标记）——yml 早有名字、门面缺条目，跨域读写只能裸寻址。
  const NON_KOJO_NAMED = [
    0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 22, 24, 25, 31, 32,
    40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 61, 62, 70, 71, 74, 81, 82, 90,
    99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113,
    120, 130, 131, 151, 152, 190, 420, 450, 451, 452, 453, 454, 455, 456, 457,
    458, 459, 491, 493, 494, 495, 496, 497, 498, 499, 500, 501, 502, 503, 504,
    505, 506, 507, 508, 509, 510, 511, 512, 513, 514, 515, 520, 521, 530, 531,
    532, 533, 534, 535, 536, 537, 538, 539, 540, 550, 551, 552, 570, 571, 580,
    581, 582, 600, 601, 602, 603, 604, 605, 606, 607, 608, 609, 610, 661, 662,
    663, 664, 665, 666, 667, 668, 680, 681, 682, 700, 777, 800, 820, 999,
  ];
  const manual_keys = Object.keys(NAMES.cflag)
    .map(Number)
    .sort((a, b) => a - b);
  const slice = indexes.slice().sort((a, b) => a - b);
  assert.deepEqual(
    manual_keys.filter((i) => !NON_KOJO_NAMED.includes(i)),
    slice,
  );
  assert.deepEqual(
    manual_keys.filter((i) => NON_KOJO_NAMED.includes(i)),
    NON_KOJO_NAMED,
  );
});

test('一维按域重切：flag 下标分属七域，不是整表毯子', () => {
  const by_domain = {};
  for (const domain of [
    'kojo',
    'train',
    'chara',
    'stronghold',
    'dungeon',
    'invasion',
    'event',
    'system',
    'patch',
  ]) {
    const indexes = list_owned_indexes('flag', domain);
    if (indexes.length > 0) {
      by_domain[domain] = indexes.length;
    }
  }
  assert.equal(
    Object.values(by_domain).reduce((a, b) => a + b, 0),
    82,
  );
  assert.ok(Object.keys(by_domain).length >= 7);
  assert.ok(list_owned_indexes('flag', 'kojo').includes(7));
  assert.ok(list_owned_indexes('tflag', 'kojo').includes(32));
});

test('二维模板带角色参数：getter/setter 走 cflag:cid:id，未初始化读 0', () => {
  const section = render_generated_section({
    kind: 'chara',
    domain: 'kojo',
    table: 'cflag',
    entries: [{ index: 301, name: '爱抚', note: 'CFLAG:301 = 爱抚' }],
  });
  assert.ok(section.includes('class KojoFacade'));
  assert.ok(section.includes('this.cid'));
  assert.ok(section.includes('return era.get(`cflag:${this.cid}:301`) || 0;'));
  assert.ok(section.includes('era.set(`cflag:${this.cid}:301`, v);'));
  assert.ok(section.includes('爱抚'));
  assert.ok(section.includes('CFLAG:301 = 爱抚'));
  assert.ok(!section.includes('↔'), '不再写旧引擎侧寻址');
  assert.ok(!section.includes('源:'), '不再写出处标注');
  assert.ok(!section.includes('Proxy'));
});

test('一维模板：game.domain.field 形状，无角色参数', () => {
  const section = render_generated_section({
    kind: 'game',
    domain: 'kojo',
    table: 'flag',
    entries: [{ index: 7, name: '口上开关', note: 'FLAG:7' }],
  });
  assert.ok(section.includes("return era.get('flag:7') || 0;"));
  assert.ok(section.includes("era.set('flag:7', v);"));
  assert.ok(section.includes('口上开关'));
  assert.ok(section.includes('FLAG:7'));
});

test('字段只出现在属主域：跨域读走属主门面，不复制到读者域', () => {
  assert.ok(list_owned_indexes('flag', 'kojo').includes(7));
  assert.ok(!list_owned_indexes('flag', 'kojo').includes(36));
  const section = render_generated_section({
    kind: 'game',
    domain: 'kojo',
    table: 'flag',
    entries: [{ index: 7, name: '口上开关', note: 'FLAG:7' }],
  });
  assert.ok(!section.includes('显示模式'));
  assert.ok(!section.includes('flag:36'));
});

test('新文件骨架可编译、含标记、按角色 ID 缓存单例', () => {
  const first = render_wrapper({
    kind: 'chara',
    domain: 'kojo',
    table: 'cflag',
    entries: [{ index: 301, name: '爱抚', note: 'CFLAG:301 = 爱抚' }],
  });
  const second = render_wrapper({
    kind: 'chara',
    domain: 'kojo',
    table: 'cflag',
    entries: [{ index: 301, name: '爱抚', note: 'CFLAG:301 = 爱抚' }],
  });
  assert.equal(first, second);
  assert.ok(!first.includes('\r'));
  assert.ok(first.includes("require('#/era-electron')"));
  assert.ok(first.includes('class KojoFacade'));
  assert.ok(first.includes('module.exports'));
  new vm.Script(first);

  const { render_chara_root } = require('../tools/gen-facade');
  const root = render_chara_root([{ domain: 'kojo', file: 'chara-kojo.js' }]);
  assert.ok(root.includes('function chara(cid)'));
  assert.ok(root.includes('cache'));
  assert.ok(root.includes('this.kojo = new KojoFacade(cid)'));
});

test('产物边界：已存在时默认跳过；--force 只替换生成区', async () => {
  await with_temp_dir((dir) => {
    const out_dir = path.join(dir, 'ere', 'facade');
    const report = generate({
      ownership_dir: path.join(REPO_ROOT, 'ownership'),
      out_dir,
    });
    const target = path.join(out_dir, 'chara-kojo.js');
    assert.ok(fs.existsSync(target));
    assert.ok(report.results.some((r) => r.status === 'written'));

    const with_hand = `${fs.readFileSync(target, 'utf8')}// HAND MARK\n`;
    fs.writeFileSync(target, with_hand, 'utf8');

    const skipped = generate({
      ownership_dir: path.join(REPO_ROOT, 'ownership'),
      out_dir,
    });
    assert.ok(skipped.results.every((r) => r.status === 'skipped'));
    assert.ok(fs.readFileSync(target, 'utf8').includes('HAND MARK'));

    const forced = generate({
      ownership_dir: path.join(REPO_ROOT, 'ownership'),
      out_dir,
      force: true,
    });
    assert.ok(forced.results.some((r) => r.status === 'updated'));
    const text = fs.readFileSync(target, 'utf8');
    assert.ok(text.includes('HAND MARK'));
    assert.ok(text.includes('get 爱抚()'));
  });
});

test('同步守护：仓库产物生成区与现渲染结果一致', () => {
  const {
    render_chara_root,
    render_game_root,
  } = require('../tools/gen-facade');
  for (const spec of FACADES) {
    const product = fs.readFileSync(
      path.join(REPO_ROOT, 'ere', 'facade', spec.file),
      'utf8',
    );
    assert.equal(
      extract_generated_section(product),
      render_generated_section(spec),
      spec.file,
    );
  }
  assert.equal(
    extract_generated_section(
      fs.readFileSync(
        path.join(REPO_ROOT, 'ere', 'facade', 'chara.js'),
        'utf8',
      ),
    ),
    extract_generated_section(
      render_chara_root(FACADES.filter((s) => s.kind === 'chara')),
    ),
  );
  assert.equal(
    extract_generated_section(
      fs.readFileSync(path.join(REPO_ROOT, 'ere', 'facade', 'game.js'), 'utf8'),
    ),
    extract_generated_section(
      render_game_root(FACADES.filter((s) => s.kind === 'game')),
    ),
  );
});

test('口上域切片缺名时生成器报错，不静默用数字当名字', () => {
  const names = require('../tools/facade-names');
  assert.equal(names.get_name('cflag', 9999), undefined);
  const lookup = (table, index) =>
    table === 'cflag' && index === 301
      ? undefined
      : names.get_name(table, index);
  assert.throws(
    () => entries_for('cflag', 'kojo', undefined, lookup),
    /口上域切片缺名：cflag:301/,
  );
});

test('尾部条目分区（named_tail，#170）：同表既有条目之后发射、两侧各自升序', () => {
  // #170 的 11 个补名条目全部带 tail 标志（tools/facade-names.js 的
  // named_tail），落点是四个域的 cflag 组尾部——与 #174（EQUIP）并行
  // 补名时的合并隔离手段，机制见 gen-facade.js entries_for 的稳定分区
  const expected_tails = {
    // #171 起 dungeon 尾追加 580（所持金）、chara 域新增 6/151（#170/#174
    // 未曾给 chara 补过 cflag 尾，这张工单起有）；#172（H3 迷宫主循环）追加
    // chara 601（结婚对象）、event 50（贞操带钥匙）、invasion 521（存档点）；
    // #176（H7 陷阱）追加 patch 582（借款——诈骗陷阱的借条债）；
    // #181（2D 地下城）追加 event 510/511（X/Y 坐标，unit_move 落笔）；
    // #215（J5 服装）追加 chara 42（特别服装类型——事后服装处理的
    // train 跨域写走门面）；#391 追加 chara 700（收藏——角色信息页收藏
    // 切换跨域写）、patch 777（待处刑标签——拘束台解放跨域清位）；
    // #397（N13）追加 train 43/47/48（内裤状态 / 特别服装状态 / 内裤穿着
    // 期间）、dungeon 505（勇者击破数），并首次给 stronghold 补 cflag 尾
    // 49（贞操带钥匙已丢弃）——三处都是商店界面的跨域写点；
    // #390 追加 chara 820（影の寿命——献祭完成分支的跨域写走门面）；
    // #398 追加 chara 420/454/455（秘密实验室的召唤命名检查与胸围重算回写）
    // #470 追加 453/456/457（身高/腰围/臀围——占卜结算的 RESULT 回写）
    // #982 追加 chara 458/459/604/605/609（胸围差与下胸围、血缘与结婚对象的
    //   名字编号与压缩数据——同一批补名里其余没有属主下标，不进门面）
    // #983 追加 chara 152/450（信仰值、一人称档位——yml 早有名字、门面缺条目，
    //   跨域读写只能裸寻址）
    chara: [
      6, 42, 151, 152, 420, 450, 453, 454, 455, 456, 457, 458, 459, 601, 602,
      604, 605, 609, 700, 820,
    ],
    // #982 追加 dungeon 509/512-514/530-540/581/603/680-682（迷失状态、陷阱
    //   回避补正与上次陷阱编号、阶层滞留、队伍四格、任务六格、战利品换金、
    //   结婚对象状态、三项战斗弱化）
    dungeon: [
      11, 12, 105, 106, 107, 112, 501, 505, 508, 509, 512, 513, 514, 530, 531,
      532, 533, 535, 536, 537, 538, 539, 540, 571, 580, 581, 603, 606, 607, 608,
      610, 680, 681, 682,
    ],
    // #982 追加 event 62/100/661-665（处女献上已拒绝、贞操让步已认定、示众台
    //   的五个正字槽）
    event: [
      31, 50, 62, 100, 110, 111, 502, 510, 511, 661, 662, 663, 664, 665, 667,
    ],
    // #470（Q13）追加 dungeon 571（弹药——对人决斗的 invasion 跨域写）
    invasion: [521],
    patch: [120, 582, 777],
    // stronghold 域此前不在本表（#397 顺带补上：它的 cflag 尾块一直存在，
    // 只是没人核过——49 是这张工单新增）
    // #398 追加 stronghold 71（秘密实验室的处女膜已再生）
    stronghold: [44, 49, 70, 71, 493, 495, 496, 498, 500, 504],
    // #982 追加 train 22/74/600（调教者的经验、颜射体位、强制精饮计数）
    train: [
      3, 5, 7, 15, 16, 22, 32, 40, 41, 43, 45, 46, 47, 48, 61, 74, 81, 82, 113,
      491, 499, 600, 666,
      // #906 追加 668（调教后欲情——调教结束时写、次日评分在日循环里读）
      668,
    ],
    // #983 追加 system 800（特殊角色标记——狂王判定的跨域读）
    system: [101, 103, 104, 108, 800],
  };
  for (const [domain, tails] of Object.entries(expected_tails)) {
    const { entries } = entries_for('cflag', domain);
    const indexes = entries.map((entry) => entry.index);
    assert.deepEqual(
      indexes.slice(indexes.length - tails.length),
      tails,
      `${domain} 域 cflag 组应以尾部条目（升序）收尾`,
    );
    // tail 标志与位置一致：前段全无、尾段全有
    const flags = entries.map((entry) => Boolean(entry.tail));
    const head_len = indexes.length - tails.length;
    assert.ok(
      flags.slice(0, head_len).every((flag) => !flag),
      `${domain} 域前段不得混入尾部标志`,
    );
    assert.ok(
      flags.slice(head_len).every(Boolean),
      `${domain} 域尾段必须全部带尾部标志`,
    );
    // 前段自身仍升序（既有条目零重排——稳定分区的另一半语义）
    const head = indexes.slice(0, head_len);
    assert.deepEqual(
      [...head].sort((a, b) => a - b),
      head,
      `${domain} 域既有条目应保持升序`,
    );
  }
  // 产物侧：chara-dungeon 的 cflag 组以「再起点」收尾（其后即 base 组）
  const dungeon = fs.readFileSync(
    path.join(REPO_ROOT, 'ere', 'facade', 'chara-dungeon.js'),
    'utf8',
  );
  const cflag_section = dungeon
    .split('  // —— cflag ——')[1]
    .split('  // —— base ——')[0];
  assert.ok(
    /set 所持金\(v\)/.test(cflag_section) &&
      cflag_section.trimEnd().endsWith('}'),
    'chara-dungeon.js 的 cflag 组应以「所持金」收尾（#171 的 580 尾追）',
  );
});

test('一维未命名属主下标跳过并报告，不进产物', () => {
  assert.ok(SKIPPED.length > 0, 'ownership 里确有未命名下标要跳过');
  assert.ok(
    SKIPPED.some((item) => item.table === 'tflag' && item.index === 33),
    'tflag:33 无语义，应跳过',
  );
  assert.ok(
    !SKIPPED.some((item) => item.table === 'tflag' && item.index === 204),
    'TFLAG:204 有 COM_REGISTER 注释，应收录',
  );
  const event_tflag = path.join(REPO_ROOT, 'ere', 'facade', 'game-event.js');
  const text = fs.readFileSync(event_tflag, 'utf8');
  assert.ok(!text.includes('get tflag_'));
  assert.ok(!text.includes('tflag:33'));
  const { entries, skipped } = entries_for('tflag', 'event');
  assert.ok(skipped.length > 0);
  assert.ok(entries.every((entry) => !/^tflag_\d+$/.test(entry.name)));
});

test('tequip 不进一维门面：JS 侧是三段寻址，按一维切会写错地址', () => {
  const text = fs.readFileSync(
    path.join(REPO_ROOT, 'ere', 'facade', 'game-train.js'),
    'utf8',
  );
  assert.ok(!text.includes("era.get('tequip:"));
});

// kojo-k904-fia.js 不在名单里：#858 起它只是 KojoK19 的子类（三处差异），
// 台词与状态机都在 kojo-k19-fia.js，本检查对它已无可检查的内容。
//
// K3/K5（#827）、K12–K15/K19/K903（#829）、K6/K9/K10/K11（#828）迁到开发套件：
// 本检查改认访问器形态（角色表动态、flag 具名、tflag 动态），门面调用只剩
// game.train 的初吻与自我口上/近亲与自我口上——它们不是变量门面，是
// 调教外用调用链内的事件码（见 ere/facade/game-train.js 手写区）。
test('口上样本里已有门面的读写不再拼 era.get/set 字符串', () => {
  const MIGRATED = new Set([
    'kojo-k3-noble.js',
    'kojo-k5-mao.js',
    'kojo-k6-wicked.js',
    'kojo-k9-diamond.js',
    'kojo-k10-club.js',
    'kojo-k11-lily.js',
    'kojo-k12-intellectual.js',
    'kojo-k13-protector.js',
    'kojo-k14-nobleman.js',
    'kojo-k15-clever.js',
    'kojo-k903-garde.js',
    'kojo-k19-fia.js',
  ]);
  for (const file of [
    'kojo-k3-noble.js',
    'kojo-k5-mao.js',
    'kojo-k6-wicked.js',
    'kojo-k9-diamond.js',
    'kojo-k10-club.js',
    'kojo-k11-lily.js',
    'kojo-k13-protector.js',
    'kojo-k14-nobleman.js',
    'kojo-k15-clever.js',
    'kojo-k12-intellectual.js',
    'kojo-k903-garde.js',
    'kojo-k19-fia.js',
  ]) {
    const text = fs.readFileSync(
      path.join(REPO_ROOT, 'ere', 'kojo', file),
      'utf8',
    );
    if (MIGRATED.has(file)) {
      assert.ok(text.includes('EraChara.get('), file);
      assert.ok(text.includes('.cflag.get('), file);
      assert.ok(text.includes('era_flag.kojo_switch'), file);
      assert.ok(text.includes('era_tflag.get('), file);
      // 单字母全局 f 没有对应的开发套件静态表，是唯一保留的直接读
      // （K11 夜袭按 F 选择蜜穴或肛门，见文件内注释）。
      assert.ok(
        !/era\.(get|set|add)\(/.test(
          text.replaceAll("era.get('f:0') || 0", ''),
        ),
        file,
      );
      assert.ok(!text.includes('chara(target).kojo'), file);
      assert.ok(!text.includes('game.kojo.口上开关'), file);
      assert.ok(
        !/(?<![\w$.])game\.(?!train\.(初吻|近亲)与自我口上)/.test(text),
        file,
      );
      continue;
    }
    assert.ok(text.includes('chara(target).kojo'));
    assert.ok(text.includes('kojo.爱抚'));
    assert.ok(text.includes('game.kojo.口上开关'));
    assert.ok(text.includes('game.train.失神'));
    assert.ok(!/`cflag:\$\{/.test(text), file);
    assert.ok(!/era\.(get|set)\('flag:/.test(text), file);
    assert.ok(!/era\.(get|set)\('tflag:/.test(text), file);
  }
});

test('生成的角色视图按 ID 缓存、只持 ID、读写落到正确寻址', () => {
  const fixture = create_era_fixture();
  const { chara } = fixture.load_module('facade/chara');
  const a = chara(31);
  const b = chara(31);
  const c = chara(17);
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.equal(a.cid, 31);
  assert.equal(a.kojo.cid, 31);
  assert.equal(a.kojo.爱抚, 0);
  a.kojo.爱抚 = 201;
  assert.equal(a.kojo.爱抚, 201);
  assert.equal(fixture.store.get('cflag:31:301'), 201);
  assert.deepEqual(fixture.var_writes, [{ name: 'cflag:31:301', value: 201 }]);
});

test('一维门面读写落到属主表，不经扁平包装层', () => {
  const fixture = create_era_fixture();
  const { game } = fixture.load_module('facade/game');
  assert.equal(game.kojo.口上开关, 0);
  game.kojo.口上开关 = 2;
  assert.equal(fixture.store.get('flag:7'), 2);
  game.kojo.口上存在_3 = 1;
  assert.equal(fixture.store.get('flag:103'), 1);
  fixture.era.beginTrain();
  assert.equal(game.train.失神, 0);
  game.train.失神 = 1;
  assert.equal(fixture.store.get('tflag:899'), 1);
});

test('无 Proxy：访问器是类原型上的属性描述符', () => {
  const fixture = create_era_fixture();
  const { chara } = fixture.load_module('facade/chara');
  const view = chara(31);
  assert.equal(typeof view, 'object');
  assert.ok(
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(view.kojo), '爱抚'),
  );
  assert.equal(view.kojo.不存在的字段, undefined);
});

// —— #90：二维按属主域推广 + 两源合流 ——

test('两源合流：yml 列名进二维门面，跳过的缺口不进产物', () => {
  const read = (file) =>
    fs.readFileSync(path.join(REPO_ROOT, 'ere', 'facade', file), 'utf8');
  // yml 列名直进（system 域：abl/mark/exp/talent 各表切片同文件分组）
  const system_text = read('chara-system.js');
  assert.ok(system_text.includes('get 顺从()'));
  assert.ok(system_text.includes('era.get(`abl:${this.cid}:10`)'));
  assert.ok(system_text.includes('get 苦痛刻印()'));
  assert.ok(system_text.includes('era.set(`mark:${this.cid}:0`, v);'));
  assert.ok(system_text.includes(' * 苦痛刻印（mark:cid:0）'));
  assert.ok(!system_text.includes('yml/Mark.yml id'), 'yml 来源不写出处注释');
  // talent 的妊娠切片随 #133 文件级归属从 system 挪进 chara 域
  //（妊娠判定改归 chara，talent 妊娠素质区段属主随之）
  assert.ok(read('chara-chara.js').includes('get 妊娠()'));
  assert.ok(!system_text.includes('get 妊娠()'));
  // 手补缺口：mark:4 yml 无列名，语义来自刻印取得检查
  assert.ok(system_text.includes('get 反抗刻印履历()'));
  assert.ok(system_text.includes('era.set(`mark:${this.cid}:4`, v);'));
  assert.ok(system_text.includes('MARK:4'));
  // dungeon 域：exp 切片（yml 列名）
  const dungeon_text = read('chara-dungeon.js');
  assert.ok(dungeon_text.includes('get 绝顶经验()'));
  assert.ok(dungeon_text.includes('era.get(`exp:${this.cid}:2`) || 0;'));
  assert.ok(dungeon_text.includes('get 施虐快乐经验()'));
  // train 域：source/palam 走 yml 列名，delta/deltabase 走手写名
  const train_text = read('chara-train.js');
  assert.ok(train_text.includes('get 阴核快感()'));
  assert.ok(train_text.includes('era.get(`source:${this.cid}:0`) || 0;'));
  assert.ok(train_text.includes('get 润滑()'));
  assert.ok(train_text.includes('get 阴核增量()'));
  assert.ok(train_text.includes('era.set(`delta:${this.cid}:0`, v);'));
  assert.ok(train_text.includes('get 体力损耗()'));
  // cflag 的 kojo 外切片：按补名逐个进入（当前仅好感度）
  const chara_text = read('chara-chara.js');
  assert.ok(chara_text.includes('get 好感度()'));
  assert.ok(chara_text.includes('era.set(`cflag:${this.cid}:2`, v);'));
  // 跳过并报告：yml 缺名（train/abl:5）、无测量名（event/talent:19）、
  // 列名不可作标识符（talent:281「常识改变【战斗】」属 chara 域）
  assert.ok(
    SKIPPED.some(
      (item) =>
        item.table === 'abl' && item.index === 5 && item.domain === 'train',
    ),
  );
  assert.ok(
    SKIPPED.some(
      (item) =>
        item.table === 'talent' && item.index === 19 && item.domain === 'event',
    ),
  );
  assert.ok(
    SKIPPED.some(
      (item) =>
        item.table === 'talent' &&
        item.index === 281 &&
        item.domain === 'chara',
    ),
    'yml 列名不是合法标识符 → 跳过（#71 结论三同款）',
  );
  assert.ok(!chara_text.includes('常识改变'));
  assert.ok(!chara_text.includes('村娘'), '全角字母列名同款跳过');
  assert.ok(!train_text.includes('abl:5'), '缺名下标不进产物');
});

test('两源合流：同一下标两源名字不一致即报错；一致时手写注释保留', () => {
  const gen = require('../tools/gen-facade');
  const names = require('../tools/facade-names');
  // 注入冲突：abl:10 的 yml 列名是「顺从」
  names.NAMES.abl = { 10: { name: '服从', note: '测试注入' } };
  assert.throws(() => gen.merged_name('abl', 10), /两源名字不一致 abl:10/);
  // 名字一致：手写注释保留
  names.NAMES.abl = { 10: { name: '顺从', note: '测试注入的手写注释' } };
  const merged = gen.merged_name('abl', 10);
  assert.equal(merged.name, '顺从');
  assert.equal(merged.note, '测试注入的手写注释');
  delete names.NAMES.abl;
  // 纯 yml 来源：无手写注释
  const yml_only = gen.merged_name('mark', 0);
  assert.equal(yml_only.name, '苦痛刻印');
  assert.equal(yml_only.note, undefined);
});

test('移植自建表门面：delta/deltabase 归 train，读写落对寻址', () => {
  const fixture = create_era_fixture();
  const { chara } = fixture.load_module('facade/chara');
  fixture.era.beginTrain(31); // 调教域表在 beginTrain 前不可寻址（引擎检查）
  assert.equal(chara(31).train.阴核增量, 0);
  chara(31).train.阴核增量 = 12;
  assert.equal(fixture.store.get('delta:31:0'), 12);
  assert.equal(chara(31).train.阴核增量, 12);
  chara(31).train.体力损耗 = -20;
  assert.equal(fixture.store.get('deltabase:31:0'), -20);
  // 属主结论的可观测面：delta 只出现在 train 域切片
  const system_text = fs.readFileSync(
    path.join(REPO_ROOT, 'ere', 'facade', 'chara-system.js'),
    'utf8',
  );
  assert.ok(!system_text.includes('delta:'));
});

test('cflag 跨 kojo 域切片：好感度走 chara(cid).chara', () => {
  const fixture = create_era_fixture();
  const { chara } = fixture.load_module('facade/chara');
  chara(31).chara.好感度 = 3;
  assert.equal(fixture.store.get('cflag:31:2'), 3);
  assert.equal(chara(31).chara.好感度, 3);
});
