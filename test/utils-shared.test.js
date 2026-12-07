/**
 * 共享工具模块的守护（#792、#839）。
 *
 * 三条性质：
 *
 *   1. MASTER 的取值——收敛前十几个文件各写一份 `const MASTER = 0`，取值本身
 *      没有出处，这里钉住它；
 *   2. 「同一取整语义全库只有一份定义」——这是 #792 的验收判据，原先只能靠
 *      grep 人工核对，这里做成结构扫描：收敛过的每个名字都只允许在共享模块里
 *      定义一次，后来者再抄一份当场红；
 *   3. #839 把 she / name_of / lose 这类重复小函数也收进 utils/，同一套扫描
 *      继续守唯一性；行为由下面的用例逐一钉住（含随机源注入）。
 *
 * 口上目录按 #792 的范围外保留局部定义（3 份 MASTER），扫描从豁免目录里跳过；
 * 豁免清单只列这一个目录，不为别处开口子。
 */

'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const { create_era_fixture } = require('./helpers/era-fixture');
const { MASTER } = require('../ere/utils/master');
const numeric = require('../ere/utils/numeric');

const ERE_DIR = path.resolve(__dirname, '..', 'ere');

// 口上目录不在 #792 的收敛范围（工单「范围外」）
const EXEMPT_DIRS = [path.join(ERE_DIR, 'kojo')];

/** 收敛过的取整一行式 */
const NUMERIC_NAMES = [
  'default_rand',
  'idiv',
  'idiv_trunc',
  'percent_floor',
  'percent_trunc',
  'times',
  'times_exact',
  'times_trunc',
];

/** 名字 → 唯一允许持有它的定义的文件（相对 ere/） */
const SINGLE_DEFINITION = {
  ...Object.fromEntries(
    NUMERIC_NAMES.map((name) => [name, 'utils/numeric.js']),
  ),
  MASTER: 'utils/master.js',
  // #839：重复小函数的唯一实现
  lose: 'utils/deltabase-utils.js',
  lose_base: 'utils/deltabase-utils.js',
  name_of: 'utils/name-of.js',
  she: 'utils/chara-utils.js',
  is_male: 'utils/chara-utils.js',
  is_futa: 'utils/chara-utils.js',
  is_virgin: 'utils/chara-utils.js',
};

function list_js(dir, skip_exempt = true) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (skip_exempt && EXEMPT_DIRS.includes(full)) continue;
      out.push(...list_js(full, skip_exempt));
    } else if (entry.name.endsWith('.js')) {
      out.push(full);
    }
  }
  return out;
}

/**
 * name 的定义形态。只认函数形态（`function name(`、`const name = (…) =>`）与
 * MASTER 的常量形态；同名的局部变量（`const times = era.get(…)`）不算——它们
 * 与共享工具无关。正则预先生成一次，扫描是每行 × 每名字的比较，重建成千上万次
 * 会白花几秒。
 */
function definition_patterns(name) {
  if (name === 'MASTER') {
    return [new RegExp(`^\\s*(?:const|let|var)\\s+${name}\\s*=`)];
  }
  return [
    new RegExp(`^\\s*(?:async\\s+)?function\\s+${name}\\s*\\(`),
    new RegExp(
      `^\\s*(?:const|let|var)\\s+${name}\\s*=\\s*(?:\\(|\\w+\\s*=>|async\\b|function\\b)`,
    ),
  ];
}

const DEFINITION_PATTERNS = Object.fromEntries(
  Object.keys(SINGLE_DEFINITION).map((name) => [
    name,
    definition_patterns(name),
  ]),
);

test('MASTER 是魔王的角色 ID 0', () => {
  assert.equal(MASTER, 0);
});

test('重复小函数与取整一行式在 ere/ 下各只剩一份定义（口上目录按 #792 范围外保留）', () => {
  const found = new Map(
    Object.keys(SINGLE_DEFINITION).map((name) => [name, []]),
  );
  for (const file of list_js(ERE_DIR)) {
    const relative = path.relative(ERE_DIR, file).split(path.sep).join('/');
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    for (const name of Object.keys(SINGLE_DEFINITION)) {
      const patterns = DEFINITION_PATTERNS[name];
      if (patterns.some((re) => lines.some((line) => re.test(line)))) {
        found.get(name).push(relative);
      }
    }
  }
  for (const [name, owner] of Object.entries(SINGLE_DEFINITION)) {
    assert.deepEqual(
      found.get(name),
      [owner],
      `${name} 的定义应为唯一一份（${owner}）`,
    );
  }
});

test('numeric.js 导出的名字都在唯一性表里（表不许悄悄缩水）', () => {
  assert.deepEqual(Object.keys(numeric).sort(), [...NUMERIC_NAMES].sort());
});

/** 建夹具并加载共享工具模块 */
function load(file) {
  const fixture = create_era_fixture();
  return { fixture, utils: fixture.load_module(file) };
}

test('she：TALENT:122 为真取「他」，否则取「她」', () => {
  const { fixture, utils } = load('utils/chara-utils');
  fixture.era.set('talent:1:122', 1);
  fixture.era.set('talent:2:122', 0);
  assert.equal(utils.she(1), '他');
  assert.equal(utils.she(2), '她');
});

test('素质判定：is_male / is_futa / is_virgin 读 Talent 表，缺省算「非」', () => {
  const { fixture, utils } = load('utils/chara-utils');
  fixture.era.set('talent:1:122', 1); // 男人
  fixture.era.set('talent:1:121', 1); // 扶她
  fixture.era.set('talent:1:0', 1); // 处女
  assert.equal(utils.is_male(1), true);
  assert.equal(utils.is_futa(1), true);
  assert.equal(utils.is_virgin(1), true);
  // 未设置的素质读成 undefined，判定为「非」
  assert.equal(utils.is_male(2), false);
  assert.equal(utils.is_futa(2), false);
  assert.equal(utils.is_virgin(2), false);
});

test('name_of：按序号读名字表，读不到时取空串', () => {
  const { utils } = load('utils/name-of');
  assert.equal(utils.name_of('ablname', 11), '欲望');
  assert.equal(
    utils.name_of('zzzz', 1),
    '',
    '不是名字表时 era.get 返回 undefined',
  );
});

test('lose / lose_base：deltabase 写负值、读回来取反', () => {
  const { fixture, utils } = load('utils/deltabase-utils');
  const EraChara = fixture.load_module('era-utils/era-chara');
  fixture.era.beginTrain(1);
  utils.lose(1, 0, 10);
  assert.equal(EraChara.get(1).deltabase.get(0), -10, '写入的是负值');
  assert.equal(utils.lose_base(1, 0), 10, '读回来是正数损耗');
  utils.lose(1, 1, 5);
  assert.equal(utils.lose_base(1, 1), 5);
});

test('pick：随机源按上界取值，缺省走 default_rand', () => {
  const { utils } = load('utils/list-utils');
  let upper;
  const rand = (n) => {
    upper = n;
    return n - 1;
  };
  assert.equal(utils.pick(['a', 'b', 'c'], rand), 'c');
  assert.equal(upper, 3, '随机上界是列表长度');
  const real_random = Math.random;
  try {
    Math.random = () => 0;
    assert.equal(
      utils.pick(['a', 'b', 'c']),
      'a',
      '缺省随机源读全局 Math.random',
    );
  } finally {
    Math.random = real_random;
  }
});

/** 去掉注释后再找随机源：共享模块的文件头会提到 Math.random 这个词 */
function strip_comments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}

test('随机数入口唯一：Math.random 只出现在 utils/numeric.js', () => {
  const owners = [];
  for (const file of list_js(ERE_DIR, false)) {
    const code = strip_comments(fs.readFileSync(file, 'utf8'));
    if (code.includes('Math.random')) {
      owners.push(path.relative(ERE_DIR, file).split(path.sep).join('/'));
    }
  }
  assert.deepEqual(owners, ['utils/numeric.js'], '随机数入口应只剩一份');
});
