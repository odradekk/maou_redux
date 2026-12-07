/**
 * @file 变量读写只走开发套件（#833）：扫 `ere/` 里对变量表的
 * `era.get / era.set / era.add` 调用，套件覆盖的表被直接寻址即红。
 *
 * 背景：ADR-0010 把变量访问统一到引擎【帮助】-【生成开发套件】产出的
 * `ere/era-utils/`。生成区之外再出现 `era.get('flag:5')` 一类写法，就会
 * 绕开具名访问器、绕开「新增变量只改 yml 再重新生成」的约定，迁移成果会
 * 慢慢退回去（#823–#829 的迁移之前，全库有 23,116 处数字地址）。
 *
 * 扫描面：`ere/` 下的全部 `.js`，排除两个不该被约束的地方——
 *   - `ere/era-utils/`：生成区的实现本身就是 `era.get/set/add`；
 *   - `ere/era-electron.js`：引擎 SDK，它的 JSDoc 例子不是游戏代码。
 *
 * 允许名单按「地址类别」逐类豁免，不按文件整份豁免——同一个文件里新加的
 * 直读仍会被抓。五类理由见下方 ALLOW_RULES；每类都有单元用例，真树扫描
 * 还核对每类至少命中一次，防止豁免清单随代码变化悄悄失效。
 *
 * 已知边界（扫描器能静态判定的范围）：
 *   - 地址完全由运行期拼出来的调用（`era.get(ref_address(ref, cid))`、
 *     `era.get(key)`、``era.get(`${table}:${id}`)``）归「通用寻址层」放行。
 *     这是本检查的盲区：把地址算进变量再直读可以绕过，只能靠代码审查。
 *   - 引擎 API 的别名调用（`era['get'](...)`）不在扫描面内；仓库当前没有
 *     这种写法，出现时应扩扫描器。
 *   - 只扫 `ere/`；`tools/`、`test/` 不受这条约束。
 */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const REPO_ROOT = path.resolve(__dirname, '..');
const ERE_DIR = path.join(REPO_ROOT, 'ere');
const GENERATED_DIR = path.join(ERE_DIR, 'era-utils');
const SDK_FILE = 'era-electron.js';

// 调教外语义载体：tflag 是调教期表，调教外读它只能走这里（见 ALLOW_RULES）
const SELF_KOJO_FILE = 'ere/utils/self-kojo-event.js';
const SELF_KOJO_ADDRESSES = new Set(['tflag:13', 'tflag:14']);

const NAME_TABLE_RE = /name$/;
const KEY_TABLE_RE = /keys$/;

// 引擎元数据 / 不带静态表的读取：套件只覆盖 yml 变量表与道具表。
//   gamebase、version：引擎元数据；
//   chara:<id>、static:<id>:<字段>：角色预设对象与预设字段（只读元数据）；
//   global:saves:<槽位>：引擎维护的存档备注（era_global 只读 global:<序号>）；
//   f:<n>：EraBasic 时代的外部变量，引擎没有对应静态表（K11 夜袭按 F 读）。
const META_TABLES = new Set(['gamebase', 'version', 'chara', 'static', 'f']);

// 道具族：生成器只给声明过的道具生成具名条目（count/price/sales），没有
// 「按序号取」的入口；引擎把 item:N 归一到 item:hold:N。
const ITEM_TABLES = new Set(['item', 'itemprice', 'itemsales']);

/**
 * 允许名单。每类 give a reason（写进 PR 与失败提示），allow 只看地址形态
 * 与文件名，不看「整个文件」。
 */
const ALLOW_RULES = [
  {
    id: 'name-table',
    reason:
      '名字表 / 键表的运行时查询：套件 names/ 只导出「名字 ↔ 编号」映射，没有运行时按编号取名字的访问器',
    allow: (hit) =>
      NAME_TABLE_RE.test(hit.table) || KEY_TABLE_RE.test(hit.table),
  },
  {
    id: 'metadata',
    reason:
      '引擎元数据与不带静态表的读取（gamebase / version / chara 预设 / static 预设字段 / global:saves 存档备注 / f 单字母全局），套件没有对应表',
    allow: (hit) =>
      META_TABLES.has(hit.table) ||
      (hit.table === 'global' && hit.address.startsWith('global:saves:')),
  },
  {
    id: 'item-slot',
    reason:
      '道具表按序号访问：套件只有具名条目，没有动态序号入口；地牢怪物库存、陷阱、稀疏序列（yml 未声明的序号）按运行期序号读写，item-of.js 是唯一封装点',
    allow: (hit) => ITEM_TABLES.has(hit.table),
  },
  {
    id: 'self-kojo',
    reason:
      '调教外语义载体：tflag 由 beginTrain 建表，调教外（据点出售、次日处女献上、怀孕生产）借 TFLAG:13/14 给 SELF_KOJO 传事件码，self-kojo-event.js 的闭包是唯一可用的读写点',
    allow: (hit) =>
      hit.file === SELF_KOJO_FILE && SELF_KOJO_ADDRESSES.has(hit.address),
  },
  {
    id: 'generic-address',
    reason:
      '通用寻址层：地址或表名在运行期才拼出来（ref_address(ref, cid)、key / name / address、`${table}:${id}`），套件按表生成、没有动态表名入口',
    allow: (hit) => hit.table === null,
  },
];

/** 递归收集 ere/ 下的 .js，跳过开发套件生成区 */
function walk_js(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (full === GENERATED_DIR) {
        continue;
      }
      walk_js(full, out);
    } else if (entry.name.endsWith('.js')) {
      out.push(full);
    }
  }
  return out;
}

/** 去掉注释；块注释保留换行，报出的行号仍对得上源码 */
function strip_comments(body) {
  return body
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ''))
    .replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}

/**
 * 读一次调用的第一个实参：三种引号整段取出（含插值），其余表达式按括号
 * 配平取到顶层逗号/右括号为止。
 * @param {string} body 去注释后的源码
 * @param {number} start 实参起点（左括号之后）
 * @returns {string} 实参源码
 */
function read_first_arg(body, start) {
  let i = start;
  while (i < body.length && /\s/.test(body[i])) {
    i += 1;
  }
  const quote = body[i];
  if (quote === "'" || quote === '"' || quote === '`') {
    let j = i + 1;
    while (j < body.length) {
      if (body[j] === '\\') {
        j += 2;
        continue;
      }
      if (body[j] === quote) {
        return body.slice(i, j + 1);
      }
      j += 1;
    }
    return body.slice(i);
  }
  let depth = 0;
  let j = i;
  while (j < body.length) {
    const ch = body[j];
    if (ch === '(' || ch === '[' || ch === '{') {
      depth += 1;
    } else if (ch === ')' || ch === ']' || ch === '}') {
      if (depth === 0) {
        break;
      }
      depth -= 1;
    } else if (ch === ',' && depth === 0) {
      break;
    }
    j += 1;
  }
  return body.slice(i, j).trim();
}

/**
 * 地址形态 → 表名。表名在运行期才算出来的（非字面量实参、表名插值模板）
 * 返回 null，归「通用寻址层」；字面量里解析不出表名是坏地址，单独报。
 * @param {string} arg 实参源码
 * @returns {{ kind: string, table: string|null, address: string }}
 */
function parse_address(arg) {
  const quote = arg[0];
  if (quote !== "'" && quote !== '"' && quote !== '`') {
    return { kind: 'expression', table: null, address: arg };
  }
  const address = arg.slice(1, -1);
  if (quote === '`' && /^\s*\$\{/.test(address)) {
    return { kind: 'dynamic-table', table: null, address };
  }
  const head = /^([A-Za-z_][A-Za-z0-9_]*)(?=:|$)/.exec(address);
  if (head === null) {
    return { kind: 'unparsable', table: null, address };
  }
  return { kind: 'literal', table: head[1].toLowerCase(), address };
}

/**
 * 从一份源码里扫出全部 era.get / set / add 调用。
 * @param {string} source 源码全文
 * @param {string} file_name 报告与允许名单用的相对路径
 * @returns {{ file: string, line: number, method: string, arg: string,
 *   table: string|null, address: string, kind: string }[]}
 */
function scan_source(source, file_name) {
  const body = strip_comments(source);
  const hits = [];
  let line = 1;
  let counted = 0;
  for (const match of body.matchAll(/\bera\.(get|set|add)\(/g)) {
    const arg = read_first_arg(body, match.index + match[0].length);
    line += body.slice(counted, match.index).split('\n').length - 1;
    counted = match.index;
    hits.push({
      file: file_name,
      line,
      method: match[1],
      arg,
      ...parse_address(arg),
    });
  }
  return hits;
}

/**
 * 命中是否被允许；允许时返回规则，否则返回 undefined。
 * @param {{ file: string, table: string|null, address: string }} hit
 * @returns {{ id: string, reason: string }|undefined}
 */
function allow_rule_of(hit) {
  return ALLOW_RULES.find((rule) => rule.allow(hit));
}

/**
 * 扫出全部违规。坏地址（表名解析不出）也算违规——它同样是「手写的地址」。
 * @param {ReturnType<typeof scan_source>} hits
 * @returns {{ hit: object, why: string }[]}
 */
function collect_violations(hits) {
  const violations = [];
  for (const hit of hits) {
    if (hit.kind === 'unparsable') {
      violations.push({
        hit,
        why: '地址表名无法解析（地址应由开发套件访问器表达）',
      });
      continue;
    }
    const rule = allow_rule_of(hit);
    if (rule === undefined) {
      violations.push({ hit, why: `「${hit.table}」表由开发套件覆盖` });
    }
  }
  return violations;
}

/** 扫描真树，返回 { hits, violations } */
function scan_tree() {
  const hits = [];
  for (const file of walk_js(ERE_DIR)) {
    const rel = path.relative(REPO_ROOT, file).replace(/\\/g, '/');
    if (path.basename(file) === SDK_FILE) {
      continue;
    }
    hits.push(...scan_source(fs.readFileSync(file, 'utf8'), rel));
  }
  return { hits, violations: collect_violations(hits) };
}

const HIT_LINES = (violations) =>
  violations.map(
    ({ hit, why }) => `${hit.file}:${hit.line} ${why}：${hit.arg}`,
  );

test('扫描器：三种引号都扫、注释跳过、行号对得上', () => {
  const source = [
    "era.get('flag:0');",
    'era.set("money", 1);',
    "era.add(`cflag:${cid}:2`, 1); // era.set('a:0', 1)",
    "/* era.get('ex_flag:1') */",
    'era.get(`${table}:0`);',
  ].join('\n');
  assert.deepEqual(
    scan_source(source, 'x.js').map((hit) => `${hit.line} ${hit.arg}`),
    ["1 'flag:0'", '2 "money"', '3 `cflag:${cid}:2`', '5 `${table}:0`'],
  );
});

test('自证：直接变量地址（字面量 / 模板插值）都报错', () => {
  const source = [
    "era.get('flag:5');",
    'era.set(`cflag:${cid}:515`, 0);',
    "era.add('money', 100);",
    "era.get('不认识的表:1');",
  ].join('\n');
  assert.deepEqual(
    collect_violations(scan_source(source, 'bad.js')).map(
      ({ hit, why }) => `${hit.line} ${hit.table} ${why}`,
    ),
    [
      '1 flag 「flag」表由开发套件覆盖',
      '2 cflag 「cflag」表由开发套件覆盖',
      '3 money 「money」表由开发套件覆盖',
      '4 null 地址表名无法解析（地址应由开发套件访问器表达）',
    ],
  );
});

test('允许名单：名字表 / 元数据 / 道具序号 / 通用寻址层不报错', () => {
  const source = [
    "era.get('palamname:5');",
    "era.get('itemkeys');",
    "era.get('gamebase');",
    'era.get(`chara:${no}`);',
    'era.get(`global:saves:${slot}`);',
    "era.get('f:0');",
    'era.get(`item:${mon_id}`);',
    "era.get('item:4');",
    'era.get(ref_address(ref, cid));',
    'era.get(key);',
    'era.get(`${table}:${id}`);',
  ].join('\n');
  assert.deepEqual(collect_violations(scan_source(source, 'ok.js')), []);
});

test('允许名单：调教外语义载体的 TFLAG:13/14 只在该文件放行', () => {
  // 载体文件里的两个事件码放行
  const carrier = ["era.get('tflag:13');", "era.set('tflag:14', 0);"].join(
    '\n',
  );
  assert.deepEqual(
    collect_violations(scan_source(carrier, SELF_KOJO_FILE)),
    [],
  );
  // 别的文件里直读同一个地址仍然算违规
  const elsewhere = collect_violations(
    scan_source("era.get('tflag:13');", 'ere/event/event-first.js'),
  );
  assert.equal(elsewhere.length, 1, 'tflag 是调教期表，别处直读必须报错');
});

test('真树：ere/ 里没有开发套件覆盖表的直读直写', () => {
  const { violations } = scan_tree();
  assert.deepEqual(
    violations.map(({ hit }) => `${hit.file}:${hit.line}`),
    [],
    `这些位置仍在直接读写变量表（改用 ere/era-utils 的访问器；允许名单按地址类别见文件头）：\n  ${HIT_LINES(violations).join('\n  ')}`,
  );
});

test('真树：扫描面有产出，允许名单每类都有真实命中', () => {
  const { hits } = scan_tree();
  // 扫描失效（正则坏了、目录走错）时下面的断言会退化成空转，先钉住产出
  assert.ok(
    hits.length >= 500,
    `只扫到 ${hits.length} 处调用，扫描面八成失效了`,
  );
  const rule_hits = new Map(ALLOW_RULES.map((rule) => [rule.id, 0]));
  for (const hit of hits) {
    const rule = allow_rule_of(hit);
    if (rule !== undefined) {
      rule_hits.set(rule.id, rule_hits.get(rule.id) + 1);
    }
  }
  const dead = [...rule_hits]
    .filter(([, count]) => count === 0)
    .map(([id]) => id);
  assert.deepEqual(
    dead,
    [],
    `允许名单里有类目没有任何真实命中，规则已过期：${dead.join(', ')}`,
  );
});
