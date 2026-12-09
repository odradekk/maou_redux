/**
 * @file 引擎代码测试助手：从 app.asar 解包 background.js，把引擎自己的
 * 解析器、装载循环与 EraApi 方法直接交给测试用（issue #35）。
 *
 * 为什么需要它：test/helpers/era-fixture.js 的记录层只能证明「我们调了这个
 * API」，证不了「引擎接受了这次调用」——#21/#22 的「初始角色被加入」验收
 * 正是这样漏过实机的（yml/ 缺角色表时 addCharacter 整段短路，测试却全绿）。
 * 自写的解析镜像又会与引擎不一致。这里的做法是把 #17 实机验证的手法固化成测试：
 * 用引擎自己的代码当基准。
 *
 * 手法（均为 app.asar 的实测结构）：
 *   1. asar 头是一段 JSON 目录（前 16 字节是两个 UInt32 的 pickle 长度），
 *      按 offset/size 切出 background.js（webpack bundle）；
 *   2. 把入口调用 `r(r.s=302)` 替换成暴露 webpack require——入口模块是
 *      Electron 装配代码，不执行它，其余模块全部惰性、可按号取用；
 *   3. `new Function('require', …)` 求值（模块里的外部依赖走 Node 的
 *      require；只有 .kojo 用到的 eraStart 模块在求值期要 Electron，那里给
 *      最小替身，见 ELECTRON_STUB）。
 *
 * 除了静态表解析器、变量装载与 EraApi 方法（#35 起），#891 起还提供 .kojo 的
 * 编译链路（compile_kojo：引擎的 yamljs + parseKojo + proxyKojo）。
 *
 * 模块号是 ere-5.0.0 的实测值（见各字段注释），引擎升版后编号不一致会在这里
 * 抛错——那是重新核读新版的信号，不是本助手的缺陷。
 *
 * asar 定位顺序见 ASAR_CANDIDATES。全都没有时 load_engine_bundle() 返回
 * undefined，依赖它的用例以 test.skip 退场并留一行警告——引擎比对是加强项，
 * 不该让无引擎的裸克隆连 npm test 都跑不过。
 */

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..', '..');

/**
 * asar 候选位置（按顺序取第一个存在的）。**三处 locate_asar 必须同款**
 * （本文件、tools/mutation-check.mjs、tools/engine-contract-check.mjs），
 * 不一致由 test/asar-candidates.test.js 判红。
 *
 * 最后一条 `~/.era-engine/app.asar` 是为「worktree 里没有引擎」准备的：
 * `ere-5.0.0-win-x64/` 不进 git（.gitignore:15），所以 worktree 与
 * mutation-check 的并行副本都够不着仓库内那条，只剩它可回落。#113 验收踩过
 * 这个坑——几十个用例静默 skip 而测试仍报绿。它是跨机器的约定位置，asar 与
 * 平台无关，换机器只需把文件放到这个路径上。
 */
const ASAR_CANDIDATES = () =>
  [
    process.env.ERE_ENGINE_ASAR,
    path.join(REPO_ROOT, 'ere-5.0.0-win-x64', 'resources', 'app.asar'),
    path.join(os.homedir(), '.era-engine', 'app.asar'),
  ].filter(Boolean);

function locate_asar() {
  // ERE_ENGINE_ASAR=none 表示「视为无引擎」，与 mutation-check 的 --asar none
  // 同款语义。SOP 的跳过基线核对靠它制造无引擎环境：绝对路径回落进来之后，
  // 单靠 `env -u ERE_ENGINE_ASAR` 已经造不出无引擎了（照样命中回落）。
  if (process.env.ERE_ENGINE_ASAR === 'none') {
    return undefined;
  }
  return ASAR_CANDIDATES().find((candidate) => fs.existsSync(candidate));
}

// 从 asar 里切出单个文件的内容；头结构见文件头注释
function read_asar_file(asar_path, name) {
  const buf = fs.readFileSync(asar_path);
  const json_size = buf.readUInt32LE(12);
  const header = JSON.parse(buf.slice(16, 16 + json_size).toString('utf8'));
  // 头 JSON 补齐到 4 字节对齐，数据段从 8 + 头 pickle 长度（偏移 4）起。
  // 用 16 + JSON 长度只在 JSON 长度恰为 4 的倍数时成立：4.8.0 碰巧成立，
  // 5.0.0 差 2 字节，切出的文件整体错位
  const data_start = 8 + buf.readUInt32LE(4);
  const walk = (node) => {
    for (const [file_name, entry] of Object.entries(node.files || {})) {
      if (file_name === name && entry.offset !== undefined) {
        const start = data_start + Number(entry.offset);
        return buf.slice(start, start + entry.size).toString('utf8');
      }
      if (entry.files) {
        const found = walk(entry);
        if (found !== undefined) {
          return found;
        }
      }
    }
    return undefined;
  };
  return walk(header);
}

let cached_bundle;

/** .kojo 解析产物的进程内缓存（filename → { text, source }）；见 compile_kojo */
const kojo_source_cache = new Map();

/**
 * 加载引擎 bundle，返回引擎函数。找不到 asar 时返回 undefined（用例自行 skip）。
 * 进程内记忆化：44MB 的 asar 与 1MB 的 bundle 每个测试进程只读一次。
 */
function load_engine_bundle() {
  if (cached_bundle !== undefined) {
    return cached_bundle;
  }
  const asar_path = locate_asar();
  if (!asar_path) {
    console.warn(
      '[engine-bundle] 未找到 ere-5.0.0 的 app.asar（可设 ERE_ENGINE_ASAR 指路），引擎比对用例将跳过',
    );
    cached_bundle = null;
    return cached_bundle;
  }
  const bundle_src = read_asar_file(asar_path, 'background.js');
  if (!bundle_src || !bundle_src.includes('r(r.s=302)')) {
    throw new Error(
      `app.asar 的 background.js 不是已知形状（入口 r(r.s=302) 缺失）：${asar_path}`,
    );
  }
  const patched = bundle_src.replace(
    'r(r.s=302)}',
    'globalThis.__ere_wp = r;}',
  );
  const bootstrap = new Function(
    'require',
    `${patched}; return globalThis.__ere_wp;`,
  );
  // 模块 638（eraStart 所在模块）求值时就 require('electron')。本助手只用它的
  // addProxyFunc，不跑 Electron 装配，所以给一份最小替身；以后别的模块要用
  // Electron 的其它能力，在这里按需补，不要整体替掉 Node 的 require。
  const ELECTRON_STUB = { app: { getVersion: () => '5.0.0' } };
  const wp = bootstrap((name) =>
    name === 'electron' ? ELECTRON_STUB : require(name),
  );

  // 模块号一致性检查（#91）：5.0.0 实测 EraApi 是模块 176——引擎升版后编号
  // 变了时 wp(176) 会取到别的模块，下游在 undefined 上炸出不知所云的
  // TypeError。这里就地抛「引擎变了」，与「引擎缺失 → 返回 undefined 让
  // 用例 skip」区分开：asar 在场而模块对不上 = 镜像要重核的时刻，直接判失败。
  const era_api = wp(176);
  const ERA_API_METHODS = [
    'addTotalLines',
    'setTotalLines',
    'waitAnyKey',
    'getLineCount',
    'clear',
    'print',
    'input',
    'playMusic',
    'printProgress',
    'addCharacter',
  ];
  if (
    !ERA_API_METHODS.every(
      (method) => typeof era_api?.prototype?.[method] === 'function',
    )
  ) {
    throw new Error(
      '引擎变了：app.asar 的模块 176 不再是 EraApi（原型方法缺失）——重新核读 test/helpers/engine-bundle.js 的模块号映射，并核对 docs/adr/0005 的三层可达性判定是否仍成立',
    );
  }

  // 静态表文件分类（模块 80）：eraStart 拿 `staticFormatRegex[priority.indexOf(档)]`
  // 判定一个文件是不是逐角色数据——文件名以 chara 开头、后跟任意非斜杠字符即
  // 命中（不要求后面是数字 id），命中的文件只走逐角色分支、普通表分支不走。
  // #388 建的 CharaNameList.yml 正是栽在这条上（#435），守护用例见
  // test/chara-name-list.test.js 的「文件分类层」。数组与 priority 同序，
  // 取用一律经 indexOf——别写死下标。
  const { staticFormatPriority, staticFormatRegex } = wp(80);
  if (
    !Array.isArray(staticFormatPriority) ||
    !Array.isArray(staticFormatRegex) ||
    staticFormatRegex.length !== staticFormatPriority.length ||
    !staticFormatRegex.every((regex) => regex instanceof RegExp)
  ) {
    throw new Error(
      '引擎变了：app.asar 的模块 80 不再是 staticFormatPriority/staticFormatRegex 的形状——重新核读 test/helpers/engine-bundle.js 的模块号映射',
    );
  }

  // .kojo 链路（#891）：引擎在 require('#/x.kojo') 时用到的三件东西。模块号与
  // 上面同款——对不上就抛「引擎变了」，不当成夹具的缺陷。
  const parse_kojo = wp(669);
  const parse_yaml = wp(295)?.parse;
  const add_proxy_func = wp(638)?.addProxyFunc;
  if (
    typeof parse_kojo !== 'function' ||
    typeof parse_yaml !== 'function' ||
    typeof add_proxy_func !== 'function'
  ) {
    throw new Error(
      '引擎变了：app.asar 的 .kojo 链路形状对不上（模块 669 的 parseKojo / 295 的 yamljs.parse / 638 的 addProxyFunc）——重新核读 test/helpers/engine-bundle.js 的模块号映射',
    );
  }

  cached_bundle = {
    /** 引擎静态表解析器（模块 667）：parseDataFile(文本, 'csv'|'yml', 表名) → 行数组 */
    parse_data_file: wp(667),
    /** 引擎键名映射（模块 666）：{ _replace, chara, gamebase } */
    name_mapping: wp(666),
    /** 引擎工具（模块 64）：getNumber / toLowerCase / safeUndefinedCheck 等 */
    engine_utils: wp(64),
    /** EraApi 类（模块 176，已过形状检查）：addCharacter 是未绑定方法，须以假 this 调用 */
    era_api,
    /** 引擎变量寻址（模块 637）：setVar.call(this, varName, val, isAdd)，get 同路 */
    set_var: wp(637),
    /** 静态数据格式优先级（模块 80）：['yml','json','csv']，与下一条同序 */
    static_format_priority: staticFormatPriority,
    /** 静态数据分类正则（模块 80，已过形状检查）：eraStart 用它分逐角色/普通表 */
    static_format_regex: staticFormatRegex,
    /** 引擎的 .kojo 编译器（模块 669）：解析后的 YAML 对象 → 篇目函数源码 */
    parse_kojo,
    /** 引擎自带的 yamljs（模块 295）的 parse：.kojo 与静态表用同一份解析器 */
    parse_yaml,
    /** 引擎把 proxyKojo / dispatchButton 挂到 SDK 上的那段（模块 638，已过形状检查） */
    add_proxy_func,
  };
  return cached_bundle;
}

/**
 * 用引擎自己的 .kojo 链路编译并执行一份篇目（issue #891）。
 *
 * 与引擎 eraStart 的装载段同构：yamljs 解析（模块 295）→ parseKojo 生成源码
 * （模块 669）→ SDK 上挂 proxyKojo / dispatchButton（模块 638 的 addProxyFunc）→
 * 用 `(function(exports,require,module,__filename,__dirname){const era=require(…);…})`
 * 求值。差异只剩 `require` 那一步：引擎按 SDK 的模块 id 取回它注入的 SDK，
 * 夹具直接给出调用方传进来的 SDK 对象，**parseKojo 产出的源码一字不改**。
 *
 * 缓存的是解析产物（yamljs + parseKojo 生成的源码），不是求值结果：夹具每个
 * 用例一套、SDK 对象随用例换，但同一份 .kojo 的解析与 SDK 无关。口上正文迁进
 * .kojo 后，一个大测试文件的数百个用例会各自装载同一批文件（K11 13 个文件
 * 512 个用例，实测不缓存时单文件装载约 85 秒，缓存后降到数秒），这一步是纯
 * 解析开销，与用例无关，按文件名+全文缓存不影响隔离。求值仍每次都做，保证
 * 篇目闭包拿到的 `era` 是本用例的。
 *
 * @param {string} text .kojo 文件全文（UTF-8）
 * @param {{ era: object, filename: string }} options era = 注入记录层的 SDK；
 *   filename 只进 __filename / __dirname，用于报错定位
 * @returns {object} 生成的 module.exports：proxyKojo 包过的篇目对象
 */
function compile_kojo(text, { era, filename }) {
  const engine = load_engine_bundle();
  if (!engine) {
    throw new Error(
      '测试夹具：装载 .kojo 需要引擎的解析器，但没找到 ere-5.0.0 的 app.asar（可设 ERE_ENGINE_ASAR 指路）',
    );
  }
  engine.add_proxy_func(era);
  const cached = kojo_source_cache.get(filename);
  const source =
    cached && cached.text === text
      ? cached.source
      : (() => {
          const parsed = engine.parse_kojo(engine.parse_yaml(text));
          kojo_source_cache.set(filename, { text, source: parsed });
          return parsed;
        })();
  const module = { exports: {} };
  const factory = new Function(
    'exports',
    'require',
    'module',
    '__filename',
    '__dirname',
    `const era = require('era-electron');${source}`,
  );
  factory.call(
    module.exports,
    module.exports,
    () => era,
    module,
    filename,
    path.dirname(filename),
  );
  return module.exports;
}

/**
 * 新建一份「角色预设装载状态」，并给出与 eraStart 同构的装载入口。
 *
 * 装载循环是 app.asar background.js eraStart 段的逐句转写（this.* 换成局部
 * state、this.error 换成 errors.push；callname 三列行落入 relation 分支的
 * switch fallthrough 是引擎原样，勿“修复”）。static_data 只含 chara/
 * relationship/gamebase——变量表（Base/Talent/Item 等）由调用方按需挂载
 * （test/helpers/static-tables.js，#38）：表不在时缺表行两侧同样落 errors，
 * 表在场时预设经 name→id 翻译真正落进 preset。
 *
 * #67 起 extended_tables 可传二维扩展表登记（引擎侧是
 * `this.extendedTables`，eraStart 由 config 的 extendedCharaTables 填成
 * `表名 → EraApi.tableType.chara`）。装载循环的检查
 * `extended_tables[mapped] !== tableType.normal` 用它区分：已登记（chara）
 * 与内置表一样进 switch，预设行可落；未登记的自定义表是 normal，预设行
 * 整行跳过（一维表没有按角色预设）。
 *
 * @param {{ extended_tables?: Object<string, number> }} [options]
 *   extended_tables：表名 → EraApi.tableType.chara（2）的登记表
 * @returns {{ static_data: object, errors: string[], load_rows: (rows: Array) => void }}
 */
function create_chara_loader({ extended_tables = {} } = {}) {
  const engine = load_engine_bundle();
  if (!engine) {
    return undefined;
  }
  const { toLowerCase, safeUndefinedCheck } = engine.engine_utils;
  const { chara: chara_mapping } = engine.name_mapping;
  const { tableType } = engine.era_api;

  const static_data = {
    chara: {},
    relationship: { callname: {}, relation: {} },
    gamebase: { defaultChara: 0 },
  };
  const errors = [];

  return {
    static_data,
    errors,
    load_rows(rows) {
      const preset = {};
      let mapped, second, value;
      rows.forEach((row) => {
        row[0] = toLowerCase(row[0]);
        mapped = safeUndefinedCheck(chara_mapping[row[0]], row[0]);
        if (
          'item' !== mapped &&
          'flag' !== mapped &&
          'global' !== mapped &&
          extended_tables[mapped] !== tableType.normal
        ) {
          switch (mapped) {
            case 'id':
            case 'name':
            case 'title':
              preset[mapped] = row[1];
              break;
            case 'callname':
              if (!row[2]) {
                preset[mapped] = row[1];
                break;
              }
            /* falls through */
            case 'relation':
              static_data.relationship[mapped][`${preset.id}|${row[1]}`] =
                row[2];
              break;
            default:
              second = toLowerCase(row[1]);
              value = row[2];
              // 放宽比较是引擎原文：空单元格在 YAML/CSV 解析里可能落成 null
              // 也可能落成 undefined，这里要同时命中两者（=== null 会漏掉
              // undefined，兜底就不生效了）。余下是引擎语句的逐句转写。
              // eslint-disable-next-line eqeqeq
              null != value || (value = 'cstr' === mapped ? '' : 1);
              if (static_data[mapped]) {
                second = safeUndefinedCheck(
                  static_data[mapped][second],
                  second,
                );
                (preset[mapped] || (preset[mapped] = {}))[second] = value;
              } else {
                errors.push(`角色数据表不存在: ${mapped}!`);
              }
          }
        }
      });
      if (void 0 !== preset.id) {
        if (static_data.chara[preset.id]) {
          const existing = static_data.chara[preset.id];
          Object.keys(preset).forEach((key) => {
            if (typeof preset[key] === 'object' && existing[key]) {
              Object.keys(preset[key]).forEach((sub) => {
                existing[key][sub] = preset[key][sub];
              });
            } else {
              existing[key] = preset[key];
            }
          });
        } else {
          static_data.chara[preset.id] = preset;
        }
      }
    },
  };
}

/**
 * 新建一份「变量表装载状态」，并给出与 eraStart 同构的装载入口。
 *
 * 装载循环是 app.asar background.js eraStart 变量表分支的逐句转写
 * （this.staticData/this.fieldNames 换成局部 state、this.log 的序号去重
 * 告警换进 warnings；s() 序号去重函数与 item 特例分支均取引擎原语义）。
 * 与 create_chara_loader 配合即可复现「变量表 + 角色预设」的完整装载：
 * 先 load_rows 变量表、再把 static_data 挂到角色装载器的 state 上。
 *
 * #43 增补两处转写（此前用不到、故未写）：进入内层 switch 前引擎统一把
 * 名称列小写（o.map(e=>(e[1]=toLowerCase(e[1]),e))）；param/palam 两个
 * 表名落到同一分支、装进 staticData.juel 一张名字表（juel/jewel/delta 等
 * 文件名受保护不可用，旧引擎里 JUEL 与 PALAM 共用名字表在引擎侧同样成立，
 * 缺省开发套件键 k 的前缀是 param 而非表名）。
 *
 * @returns {{ static_data: object, field_names: object, warnings: string[],
 *            load_rows: (rows: Array, table: string) => void }}
 */
function create_variable_loader() {
  const engine = load_engine_bundle();
  if (!engine) {
    return undefined;
  }
  const { toLowerCase } = engine.engine_utils;

  const static_data = {};
  const field_names = {};
  const warnings = [];

  // eraStart 的 s()：序号被占用则自增到第一个空位，告警原文同构。
  // names_key 是占用表在 field_names 里的键（param/palam 分支是 juel），
  // label 是告警文本里的表名（引擎用文件表名 i）。
  const dedup_id = (names_key, label, id, name) => {
    let next = id;
    while (field_names[names_key][next]) {
      next += 1;
    }
    if (next !== id) {
      warnings.push(
        `${label}.yml 出现重复变量序号! 变量 ${name} 的序号 ${id} 已被分配给 ` +
          `${field_names[names_key][id].n}! 序号重置为 ${next}`,
      );
    }
    return next;
  };

  return {
    static_data,
    field_names,
    warnings,
    load_rows(rows, table) {
      // 引擎在进入内层 switch 前统一把名称列小写（逐句转写，原地改写）
      rows.forEach((row) => {
        row[1] = toLowerCase(row[1]);
      });
      if (table === 'param' || table === 'palam') {
        // param/palam 分支（引擎原文同构）：共用名字表 juel，k 缺省前缀 param
        static_data.juel = {};
        field_names.juel = {};
        rows.forEach((row) => {
          const id = dedup_id('juel', table, row[0], row[1]);
          static_data.juel[row[1]] = id;
          field_names.juel[id] = {
            n: row[1],
            k: row[3] ?? `param${id}`,
            t: row[4] ?? 'number',
          };
        });
      } else if (table === 'item') {
        // item 特例分支：name/price 双映射（引擎原文同构）
        static_data.item = { name: {}, price: {} };
        field_names[table] = {};
        rows.forEach((row) => {
          const raw_id = row[0];
          const name = row[1];
          const id = dedup_id(table, table, raw_id, name);
          static_data.item.name[name] = id;
          static_data.item.price[id] = row[2];
          field_names[table][id] = {
            n: name,
            k: row[3] ?? `item${id}`,
            t: 'number',
          };
        });
      } else {
        // default 分支：名称 → 序号映射 + fieldNames 的 k/t 缺省（引擎原文）
        static_data[table] = {};
        field_names[table] = {};
        rows.forEach((row) => {
          const raw_id = row[0];
          const name = row[1];
          const id = dedup_id(table, table, raw_id, name);
          static_data[table][name] = id;
          field_names[table][id] = {
            n: name,
            k: row[3] ?? `${table}${id}`,
            t: row[4] ?? (table === 'cstr' ? 'string' : 'number'),
          };
        });
      }
    },
  };
}

/**
 * 以「假 this + 真方法」驱动引擎的 addCharacter / removeCharacter
 * （模块 176 的原型方法）。
 *
 * 方法体只依赖 this.staticData / this.data / this.era.extendedTables 与模块
 * 闭包里的工具函数——闭包是真的，this 是按字段清单最小构造的。返回的
 * data.no / data.callname 即引擎内部数据层本身，不是替身。
 *
 * #67 起 options.extended_tables 可传二维扩展表登记（表名 →
 * EraApi.tableType.chara）：引擎的 fillData 会给登记表建顶层桶
 * （`data[表] ||= {}`，eraStart 实证），addCharacter 的扩展表段在顶层桶
 * 上按角色建桶并预填——两处都在这里镜像，未登记时不建（引擎同款）。
 *
 * @param {object} static_data 预设数据（create_chara_loader().static_data）
 * @param {{ extended_tables?: Object<string, number> }} [options]
 * @returns {{ data: object, add: (id: number) => boolean,
 *            remove: (...ids: number[]) => undefined }}
 */
function create_add_character(static_data, { extended_tables = {} } = {}) {
  const engine = load_engine_bundle();
  if (!engine) {
    return undefined;
  }
  // data 的表清单抄自 addCharacter 方法体首段的逐表赋值
  const data = {
    no: [],
    maxbase: {},
    base: {},
    abl: {},
    talent: {},
    cflag: {},
    cstr: {},
    equip: {},
    mark: {},
    exp: {},
    juel: {},
    callname: {},
    relation: {},
    love: {},
  };
  // fillData 的扩展表分支镜像：登记为 chara 且名字表在场的表建顶层桶
  // （`data[表] ||= {}`）；normal（一维）不建角色桶，跳过
  for (const [name, type] of Object.entries(extended_tables)) {
    if (type === engine.era_api.tableType.chara && static_data[name]) {
      data[name] = {};
    }
  }
  const fake_this = {
    staticData: static_data,
    data,
    era: { extendedTables: extended_tables },
  };
  return {
    data,
    add: (chara_id) =>
      engine.era_api.prototype.addCharacter.call(fake_this, chara_id),
    // 引擎真 removeCharacter（#149）：与 add 共用同一份 data 与假 this——
    // 引擎里两个方法操作同一数据层。方法体只依赖 this.data 与
    // this.era.extendedTables（被删者循环的扩展表段在空登记表上空转），
    // 且没有 return 语句，恒返回 undefined（夹具镜像同款，勿加返回值）。
    remove: (...chara_ids) =>
      engine.era_api.prototype.removeCharacter.call(fake_this, ...chara_ids),
    // 引擎真角色列表 get（#150）：三个方法体各读一张表的键
    // （staticData.chara / data.base / data.tequip||{}），只依赖假 this 上
    // 已有的字段。get_in_train 要看非升序时，直接往 data.tequip 按参数序
    // 建桶（beginTrain→addCharacterForTrain 的建桶时序），键序交给 JS 引擎。
    get_added: () =>
      engine.era_api.prototype.getAddedCharacters.call(fake_this),
    get_all: () => engine.era_api.prototype.getAllCharacters.call(fake_this),
    get_in_train: () =>
      engine.era_api.prototype.getCharactersInTrain.call(fake_this),
  };
}

/**
 * 以「假 this + 真方法」驱动引擎的 nextTurnInTrain（模块 176 的原型方法，
 * #163）。
 *
 * 方法体只依赖 this.getCharactersInTrain() 与 this.data 的调教结算桶
 * （deltabase/base/maxbase/source/delta/palam/nowex/ex）——get 挂真原型
 * 方法（读 this.data.tequip 的键，beginTrain→addCharacterForTrain 的建桶
 * 时序），八个桶由调用方种入并原样暴露：跑的是引擎自己的数据层，断言
 * 直接读返回的 data（结算落 palam 而非 param、maxbase>0 钳制、逐键置 0
 * 而非删表——手册三处误述的引擎侧证据）。
 *
 * @returns {{ data: object, run: () => undefined } | undefined}
 */
function create_next_turn_in_train() {
  const engine = load_engine_bundle();
  if (!engine) {
    return undefined;
  }
  const data = {};
  const fake_this = {
    data,
    getCharactersInTrain: engine.era_api.prototype.getCharactersInTrain,
  };
  return {
    data,
    // 方法体无 return 语句，恒 undefined（与 removeCharacter 同款，勿加返回值）
    run: () => engine.era_api.prototype.nextTurnInTrain.call(fake_this),
  };
}

/**
 * 引擎侧的数据层：以「假 this + 真方法」驱动 resetData / resetGlobal /
 * addCharacter / beginTrain / raw / setVar（#902）。
 *
 * 为什么需要它：夹具的 `raw()` 是镜像（平表 store 上的活视图），而开发套件
 * 的具名访问器直接按 `data.<表>[角色][序号]` 取属性——**结构的形状本身**就是
 * 被测对象（ADR-0005 第一层：能执行的逐步比对）。这里不重写结构：resetData
 * 的顶层字面量、fillData 的缺省、addCharacter 逐角色建的行、beginTrain 建的
 * 表全部由引擎自己的方法体产生，用例拿它的 `raw()` 与夹具的逐键对照。
 *
 * 假 this 的全部内容就是 `this.era` 上那几个字段：EraApi 的 data / global /
 * staticData / fieldNames / extendedTables 都是基类上的 getter
 * （`get data(){return this.era.data}`），原型链带过来即可，不必自己定义。
 * `resetGlobal` 尾巴的两次落盘（listSaveFiles / saveGlobal，真方法读写
 * sav/global.sav）在内存镜像里没有意义、还会在工作区造文件，就地短路；数据
 * 层那两行照跑。
 *
 * static_data 缺省是最小集：gamebase 两枚公章、空 base 表与空的 relationship。
 * 变量表全缺时 fillData 的 flag / item / 逐角色预填分支都空转，两侧的列集合
 * 都是「空而存在」，正好比对结构的**存在性**（行有没有、表在不在）。要比对
 * 预填内容时自行传 static_data（load_repo_variable_tables 的产物），比对口径
 * 不变。
 *
 * @param {{ static_data?: object, extended_tables?: Object<string, number> }} [options]
 * @returns {{
 *   static_data: object,
 *   data: object,
 *   global: object,
 *   raw: () => { data: object, global: object },
 *   reset_data: () => undefined,
 *   reset_global: () => Promise<undefined>,
 *   add: (...ids: any[]) => any,
 *   begin_train: (...ids: number[]) => undefined,
 *   end_train: () => undefined,
 *   set_var: (address: string, value?: any, is_add?: boolean) => any,
 * } | undefined}
 */
function create_engine_data({ static_data, extended_tables = {} } = {}) {
  const engine = load_engine_bundle();
  if (!engine) {
    return undefined;
  }
  const proto = engine.era_api.prototype;
  const fake_this = Object.create(proto);
  // 引擎实例上 staticData / fieldNames / extendedTables / data / global 都是
  // 基类 getter（`get staticData(){return this.era.staticData}` 等），值挂在
  // this.era 上；往实例本身赋值会被 getter 拦掉（无声失败），别那样写
  fake_this.era = {
    staticData: static_data ?? {
      chara: {},
      // beginTrain 的 addCharacterForTrain 会无条件遍历 staticData.base
      // （逐键给 deltabase 置 0），缺这张表时它连 build 都跑不起来
      base: {},
      relationship: { callname: {}, relation: {} },
      gamebase: { gameCode: 931060, version: 1000 },
    },
    fieldNames: {},
    extendedTables: extended_tables,
    data: undefined,
    global: undefined,
    // 引擎的报错口（setVar 的 key error 分支经 this.era.error 留痕后返回
    // undefined）；比对用例只要返回值，报错文本不进断言
    error: () => {},
  };
  fake_this.listSaveFiles = async () => {};
  fake_this.saveGlobal = async () => true;
  return {
    static_data: fake_this.era.staticData,
    // data / global 被 resetData / resetGlobal 整份替换，取值一律经 getter：
    // 持有旧对象会读到替换前的残骸
    get data() {
      return fake_this.era.data;
    },
    get global() {
      return fake_this.era.global;
    },
    raw: () => proto.raw.call(fake_this),
    reset_data: () => proto.resetData.call(fake_this),
    reset_global: () => proto.resetGlobal.call(fake_this),
    add: (...chara_ids) => proto.addCharacter.call(fake_this, ...chara_ids),
    begin_train: (...chara_ids) =>
      proto.beginTrain.call(fake_this, ...chara_ids),
    end_train: () => proto.endTrain.call(fake_this),
    // 寻址层（模块 637）：地址 → 引擎数据层的同一处嵌套属性。有值即写、
    // 无值即读，is_add 走累加支路——与夹具有个共同的观测口径
    set_var: (address, value, is_add = false) =>
      engine.set_var.call(fake_this, address, value, is_add),
  };
}

module.exports = {
  compile_kojo,
  create_add_character,
  create_chara_loader,
  create_engine_data,
  create_next_turn_in_train,
  create_variable_loader,
  load_engine_bundle,
  locate_asar,
};
