/**
 * @file 测试夹具：让游戏代码在不启动 Electron GUI 的情况下可测。
 *
 * 全项目只开一处缝（issue #16）：require('#/era-electron') 返回的真实 SDK 对象。
 * 夹具加载真实 SDK 文件，把引擎注入的那层换成可观测的记录实现，
 * 游戏代码本身零修改、不留任何测试钩子。
 *
 * 三条已实测的约束（直接采纳）：
 *   1. 纯 Node 不认 '#/' 前缀（package.json imports 会抛
 *      ERR_INVALID_MODULE_SPECIFIER），须像引擎一样替换 Module.prototype.require；
 *   2. SDK 尾部检查在 version.engine === undefined 时拒绝执行（era-electron.js），
 *      须先把它置为非 undefined；
 *   3. SDK 是普通可变对象、无 Object.freeze，可在 require 之后就地替换函数。
 *
 * 已知限制：未拦截 require.resolve('#/x')（游戏代码目前未用）。
 */

const Module = require('node:module');
const fs = require('node:fs');
const path = require('node:path');

const { compile_kojo, load_engine_bundle } = require('./engine-bundle');
const {
  yml_declared_ids,
  yml_extended_chara_tables,
  yml_extended_normal_tables,
  yml_name_table,
} = require('./static-names');

// '#/xxx' 一律映射到 <仓库>/ere/xxx，与引擎行为及 ere/jsconfig.json 的别名一致
const ERE_DIR = path.resolve(__dirname, '..', '..', 'ere');

/**
 * .kojo 请求的落点（#891）：引擎对 `#/x.kojo` 与相对路径的 .kojo 都走自己的
 * 篇目装载段（yamljs + parseKojo + proxyKojo），夹具经 engine-bundle 复刻同一条
 * 链路。返回 undefined 表示这条 require 不是 .kojo，交回 Node。
 */
function resolve_kojo_request(request, from_module) {
  if (!request.endsWith('.kojo')) {
    return undefined;
  }
  if (request.startsWith('#/')) {
    return path.join(ERE_DIR, request.slice(2));
  }
  if (path.isAbsolute(request)) {
    return request;
  }
  // 相对路径按 require 发起方所在目录解析（引擎侧是 `this.path`）
  const base =
    from_module && from_module.filename
      ? path.dirname(from_module.filename)
      : process.cwd();
  return path.resolve(base, request);
}

/**
 * 无引擎解析器时的惰性 .kojo 模块（#892 试点）。口上正文搬进 .kojo 后，游戏
 * 模块的顶层 require 会在「只加载/注册、并不执行口上」的测试里也碰到 .kojo；
 * 若装载期就要求引擎，这些测试在没有引擎的环境里会整片失败（#892 实测 46 例）。
 * 所以没有引擎时只登记路径，第一次取用篇目时才编译并抛「需要引擎」的错——
 * 引擎依赖收敛到真正执行口上的那一下，装载与注册路径不需要引擎。
 *
 * 有引擎时仍走 compile_kojo 的立即编译，#891 的装载期校验不变。
 */
function lazy_kojo_module(kojo_path, era) {
  let compiled;
  return new Proxy(
    {},
    {
      get(_target, name) {
        if (typeof name !== 'string') {
          return undefined;
        }
        if (compiled === undefined) {
          try {
            compiled = {
              exports: compile_kojo(fs.readFileSync(kojo_path, 'utf8'), {
                era,
                filename: kojo_path,
              }),
            };
          } catch (error) {
            compiled = { error };
          }
        }
        if (compiled.error) {
          throw compiled.error;
        }
        return compiled.exports[name];
      },
    },
  );
}

// 安装 '#/' 前缀解析：进程级、幂等。手法与引擎一致（替换 Module.prototype.require）
function install_hash_resolver() {
  if (Module.prototype.require._hash_resolver) {
    return;
  }
  const original_require = Module.prototype.require;
  const patched_require = function (request, ...rest) {
    if (typeof request === 'string') {
      const kojo_path = resolve_kojo_request(request, this);
      if (kojo_path !== undefined) {
        // 执行时绑定的是「当前这套夹具」的 SDK：create_era_fixture 先
        // purge_ere_cache 再 require SDK，缓存里那份就是最新一套——与游戏
        // 模块经 '#/' 拿到的是同一个对象
        const era = original_require.call(
          this,
          path.join(ERE_DIR, 'era-electron.js'),
        );
        if (!load_engine_bundle()) {
          return lazy_kojo_module(kojo_path, era);
        }
        return compile_kojo(fs.readFileSync(kojo_path, 'utf8'), {
          era,
          filename: kojo_path,
        });
      }
      if (request.startsWith('#/')) {
        return original_require.call(
          this,
          path.join(ERE_DIR, request.slice(2)),
          ...rest,
        );
      }
    }
    return original_require.call(this, request, ...rest);
  };
  patched_require._hash_resolver = true;
  Module.prototype.require = patched_require;
}

// 清掉 ere/ 下所有模块缓存，保证每个用例拿到全新的 SDK 与游戏模块
function purge_ere_cache() {
  const prefix = ERE_DIR + path.sep;
  Object.keys(require.cache)
    .filter((key) => key.startsWith(prefix))
    .forEach((key) => delete require.cache[key]);
}

// 把 TextContent（字符串或片段数组，见 SDK 的 @typedef）压平成纯文本，供断言
function normalize_content(content) {
  if (typeof content === 'string') {
    return content;
  }
  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (typeof item === 'string') {
          return item;
        }
        // isBr 片段的引擎语义是换行，压成 '\n' 保留信息；isBlank 等其余片段无文本
        if (item?.isBr !== undefined) {
          return '\n';
        }
        return String(item?.content ?? '');
      })
      .join('');
  }
  return String(content ?? '');
}

// 创建一套干净的夹具：真实 SDK + 记录层。每个测试用例各建一个，互不污染。
// Math.random 的替换是进程级的（见 override_math_random），原值在此捕获
const real_math_random = Math.random;

function create_era_fixture() {
  install_hash_resolver();
  purge_ere_cache();

  // 故意经 '#/' 加载真实 SDK 文件（与游戏代码同一路径）
  const era = require('#/era-electron');

  // 绕过 SDK 尾部的「未注入」检查
  era.version.engine = era.version.sdk;

  // —— 记录层状态（每个夹具独立） ——
  const lines = []; // 输出行记录：print 系列（逐格；一次多列调用的格子共享 row）
  // 全量行史（被动记录，只增不删）：clear/replace 从 lines 删掉的条目仍留
  // 在这里——#73 起主菜单就地重绘，终态只留最后一轮，「哪轮画过什么」的
  // 取证看这份（与 var_reads 同类的观测记录，不影响 lines 的比对语义）
  const lines_history = [];
  const calls = []; // 无专门实现的 API 的缺省调用记录
  const var_reads = []; // 变量读记录
  const var_writes = []; // 变量写记录
  const logs = []; // logger 记录
  const inputs_consumed = []; // 已消费的输入
  const input_queue = []; // 预置输入队列，等待输入的 API 依次消费
  // 本轮合法输入集（#130）：= 引擎渲染层 inputParam.rule 的数组形式——
  // 已打印按钮的快捷键去重累积。任何一次成功回传（input / waitAnyKey 的
  // any 键 / printAndWait 的内部等待）都把它清空；clear 不碰它（app.vue
  // 的 clear 处理只删行，returnFromButton 才重置 rule）。era.input 消费
  // 预置值时按它校验，见「输入」段
  const input_rules = [];
  const store = new Map(); // 变量存储（item 的槽统一写 item:hold:N，见 normalize_address）

  // —— Row 记账（#68）：一次输出调用 = 一个 Row，与引擎标准一致 ——
  //
  // 引擎侧证据（app.asar 两处实测，非手册推断）：
  //   主进程 EraApi（模块 176）：print / printAndWait(经 print) / println /
  //     printButton / printMultiColumns / printInColRows / printProgress /
  //     drawLine / printImage / printWholeImage / printLineChart / setToBottom
  //     每次调用结尾恰好调一次 addTotalLines()（++totalLines）；空内容
  //     print 落到 println 分支，同样 +1。print('\n' 多行) 与片段数组的
  //     {isBr} 是显示级换行，编程上仍是一个 Row。
  //   渲染层 app.vue：printMultiCols / printInColRows 各自把整次调用装进
  //     **一个**行对象（multiCol / inColRows 类型）——printInColRows 的多个
  //     ColumnObject 不拆成多个 Row，与 printMultiColumns 同一标准。
  //   不增行：replaceText / replaceInColRows 返回 totalLines 原值（渲染层
  //     handleChange 把最后一个行对象整个换掉）；notify 无行。
  //   input 回显（已镜像，见「输入」段）：普通 input() 计 +1 Row；三段
  //     短路（system.hideUserInput / hideInput / any）任一命中则不增，
  //     只调计数器不推条目。waitAnyKey 不占行的机制同源：引擎内部走
  //     input({any:true})，e.any 命中回显短路。
  // 以下已查实但本夹具暂不实现（游戏代码未用，随用随补）：printLineChart /
  //   setToBottom（各 +1 Row）、notify（无行）。printWholeImage 自 #69 起随
  //   媒体资源实现（+1 Row，见「媒体资源」段）。
  let total_rows = 0; // 引擎 totalLines 的等价物：计数器，非从 lines 派生

  // —— allowWait 镜像（app.asar 逐字，#73 发回返工）——
  // 引擎（EraApi 主进程侧）：
  //   addTotalLines(){return this.allowWait=!0,++this.totalLines}
  //     —— 任何输出（addTotalLines 收尾的 print 系）都置位
  //   async waitAnyKey(e){(this.allowWait||e)&&(this.allowWait=!1,
  //     await this.input({any:!0,fromClear:e,useRule:!1}))}
  //     —— 有输出（或强制 e）才等键，等待即消费清零
  //   async clear(e){…disableClear 短路…:(0!==e&&this.isContinue&&
  //     await this.waitAnyKey(!0), await this.clearScreen(e))}
  //     —— isContinue（右键快进）时，非 0 的 clear 在清屏前强制等键
  //   clearScreen 监听器末尾 setTotalLines(r)：totalLines!==r 时**再置位**
  //   input 的回显 this.print(i) 同样经 addTotalLines 置位
  // 已查实、有意不镜像的分歧（#91 起逐条冻结在 tools/engine-contract-ledger.mjs，
  // 检查器两项检查守「只能变短、不许过期失效」；disableClear 短路 #91 起已镜像，
  // 见 clear 处）：setBack/setOverlay 的独立
  //   置位（游戏代码未用这两个 API）；fromClear/useRule（渲染层簿记参数）。
  let allow_wait = false;
  // —— 全局默认文字色的镜像（#843）——
  // 渲染层 app.vue：`U.register('setColor', e => defaultSetting.value.color = e)`，
  // 文本格/文本行取色是 `safeUndefinedCheck(data.config.color, defaultSetting.color)`
  // ——**只有 undefined 才回落到全局默认色**，'' 是有效值（CSS 视为不设色，
  // 与未设色的显示一致）。这里照抄这条回退规则，让「输出实际会显示成什么颜色」
  // 成为可断言的观察面；按钮格与进度条不消费全局色（app.vue 的按钮映射直接
  // 取 data.config.color），故两者不查它。
  let default_color;
  // 引擎 isContinue 由渲染层 input 回包的 continue 字段维护（右键快进态）；
  // 夹具的 take_input 只回纯值，以本旋钮代位（默认 false = 非快进）
  let is_continue = false;
  // 全部等待的观测记录：{waited, rows_at_wait, forced}（含未等待的）。
  // 显式 waitAnyKey 与 printAndWait 的内部等待记录形状一致（#842：两者在
  // 引擎里是同一个 waitAnyKey，测试不区分来源）。rows_at_wait = 调用瞬间的
  // 行数——「等待发生时屏幕上最新的是哪一行」的直接证据（#73：分发期输出
  // 必须在重绘前被玩家看到）
  const waits = [];
  // —— 未读输出检查（#721）——
  // 换屏规则（ADR-0009）配套的检查：整屏清空不许抹掉玩家还没按键确认过的
  // 输出。夹具用「确认边界」表达「已经被按键确认到第几行」：任何一次等待类
  // API 真正消费按键（input 回传、waitAnyKey 真等、printAndWait 的内部
  // 等待——引擎里它 = print + waitAnyKey，print 刚置位 allowWait 所以内部
  // 等待必然真等）之后，把边界推到当时的行数。边界之后推入的条目就是
  // 「上一次输入之后打印、且不是输入回显」的行——条目层不回显输入（回显
  // 只计行，见「输入」段），所以条目序列与确认边界直接可比，无需为回显
  // 单独设排除逻辑。
  let confirmed_row_count = 0;
  // 每次整屏清空抹掉的未读行 [{row, type, text}]；端到端测试断言为空，
  // 漏补等键的路径在此报出
  const unread_output_clears = [];

  // —— 等待重叠检测（#557）——
  // 引擎里 input()/waitAnyKey()/printAndWait(=print+waitAnyKey) 的等待是对
  // 渲染层的 IPC 往返：上一次等待没回来又发下一次，画面上就是两处同时等
  // 同一个输入（先重绘、提示后到，AGENTS.md「极难排查」的时序错乱）。夹具
  // 的等待原本立即 resolve，调用方漏写 await 时后续代码照样顺序拿到预置
  // 输入，重叠不可观察——#544/#545/#542 三处漏 await 的变异曾全部逃过测试。
  // 这里给每个真的等待留一个窗口：进入时置标记，清除推迟到宏任务边界
  //（setImmediate）；标记还在时新的等待开始即抛错。窗口跨整个微任务链：
  // 漏写 await 的代码路径（含外层函数漏 await 内层等待、自身立即 resolve 的
  // 包装形式）只要在宏任务边界前发起下一次等待，都会撞上；正常 await 的
  // 调用方要等 settle 的 promise resolve 才恢复，而 resolve 在清除之后，
  // 顺序等待不误伤。已 await 调用的记录面（waits / inputs_consumed / 行数 /
  // allowWait）仍在同步段完成（#91 契约测试逐步比对的轨迹不动）。
  // clear 不另开窗口：它内部的强制等键走 waitAnyKey 自己的窗口（自己套
  // 自己不算重叠），非快进态的 clear 本就不等待任何输入。
  let pending_wait = null; // 当前未完成的等待的 API 名（重叠报错指认用）
  const begin_wait = (api) => {
    if (pending_wait) {
      throw new Error(
        `测试夹具：${api}() 在上一次等待（${pending_wait}()）完成前开始——两处同时等待同一个输入，疑似漏写 await`,
      );
    }
    pending_wait = api;
  };
  const settle_wait = () =>
    new Promise((resolve) => {
      setImmediate(() => {
        pending_wait = null;
        resolve();
      });
    });
  // 一次输出调用的全部条目共用当前 Row 号，调用尾计数 +1。
  // 返回值 = 引擎 addTotalLines() 的结果：输出后的行数。
  // addTotalLines 的副作用 allowWait=!0 一并镜像（任何输出都置位——引擎
  // waitAnyKey 据此判定「有输出才等键」，见 allowWait 镜像注释）
  const push_row = (entries) => {
    const row = total_rows;
    entries.forEach((entry) => {
      entry.row = row;
      lines.push(entry);
      lines_history.push(entry);
    });
    total_rows += 1;
    allow_wait = true;
    return total_rows;
  };

  // 替换系（replaceText / replaceInColRows）：换掉最后一个 Row 的全部条目，
  // 计数不动（引擎返回 totalLines 原值）。最后一行是多列 Row 时整行消失。
  // total_rows === 0 时引擎主/渲染两层分歧（渲染层会凭空插入一行、计数仍
  // 0），此处按主进程标准：条目记到 row 0、计数不动
  const replace_row = (entries) => {
    const row = total_rows - 1;
    if (row >= 0) {
      for (let i = lines.length - 1; i >= 0; i -= 1) {
        if (lines[i].row === row) {
          lines.splice(i, 1);
        }
      }
    }
    entries.forEach((entry) => {
      entry.row = Math.max(0, row);
      lines.push(entry);
      lines_history.push(entry);
    });
    return total_rows;
  };

  // 文本行的有效颜色（#843）：显式 config.color 优先，undefined 才回落到
  // 全局默认色。'' 与 undefined 在渲染上都等于「不设色」，但记录层按引擎的
  // 实际取值保留（'' 是有效值，不归一成 undefined）。
  const text_color = (config) =>
    config?.color !== undefined ? config.color : default_color;

  const make_text_entry = (content, config) => {
    const entry = {
      type: 'text',
      text: normalize_content(content),
      content,
    };
    const color = text_color(config);
    if (color !== undefined) {
      entry.color = color;
    }
    return entry;
  };

  // 字典替换（#891，.kojo 的 %KEY%）：引擎 print / printAndWait / printButton 的
  // config.dict 是 [[RegExp, 替换串], …]（era.proxyKojo 把调用方的字典对象翻成
  // 这个形状），逐条对正文 replace。片段数组只替换 span 的 content 字段、字符串
  // 元素整串替换——与引擎 app.asar 的 print 分支逐字同构。夹具此前不认 dict，
  // .kojo 篇目里带 %NAME% 的输出会原样留下占位符，断言就不再是玩家看到的文本。
  const apply_dict = (content, dict) => {
    if (!Array.isArray(dict)) {
      return content;
    }
    dict.forEach(([pattern, replacement]) => {
      if (!Array.isArray(content)) {
        content = content.replace(pattern, replacement);
        return;
      }
      content = content.map((span) => {
        if (typeof span !== 'object') {
          return span.replace(pattern, replacement);
        }
        if (typeof span.content === 'string') {
          span.content = span.content.replace(pattern, replacement);
        }
        return span;
      });
    });
    return content;
  };

  // printButton 与多列按钮对象共用：按钮条目的引擎渲染公式（app.asar）
  const make_button_entry = (content, accelerator, config) => {
    // 入合法输入集（引擎 app.vue 的按钮行构造 P 逐字）：disabled 按钮
    // 整体短路不入集；快捷键去重（重复时引擎只 console.log 一条
    // 「duplicate accelerator」告警，此处不记录——不影响校验语义）
    if (!config?.disabled && !input_rules.includes(accelerator)) {
      input_rules.push(accelerator);
    }
    const text = normalize_content(content);
    return {
      type: 'button',
      text,
      accelerator,
      // 引擎实际显示的文本。showAcc 默认为 true（判定是 !== false），引擎会
      // 自动拼上 `[快捷键] `，并把文本里的连续空白折叠成一个空格；showAcc 为
      // false 时显示 `[按钮文本]`。公式抄自引擎 app.asar 的按钮渲染层。
      // 断言按钮外观必须看这个字段：只看 text 会漏掉手写前缀与引擎前缀撞车
      // （实机曾渲染出「[0] [0] 旧的奴隶」）。
      rendered: (config?.showAcc !== false
        ? `[${accelerator}] ${text}`
        : `[${text}]`
      ).replace(/\s+/g, ' '),
      // config.color 直通 el-button 的 --el-button-text-color（app.asar 实证，
      // 按钮明暗一类断言看这里；未给 color 时为 undefined）
      color: config?.color,
      // 禁用态（#393 补记录）：引擎 app.vue 的 getButtonObject 里 `disabled`
      // 只做两件事——不进合法输入集（上方已镜像）、原样带进行对象；**渲染
      // 公式不看它**，所以禁用按钮照常显示 `[编号] 正文`，只是点不动、
      // 编号也不被 input() 回传（`[666]` 灰字项正是这个语义）。
      disabled: config?.disabled === true,
    };
  };

  // printProgress 与多列进度条对象共用：inContent/outContent 都留字段。
  // barWidth 镜像（#74 发回返工，app.vue 渲染层原始源码副本逐字）：
  //   <el-col :span="line.barWidth"><el-progress>条内文字</el-progress></el-col>
  //   <el-col v-if="line.outContent" :span="24 - line.barWidth">条后文字</el-col>
  //   barWidth: data.config.barWidth ?? 24        ← 引擎缺省 24
  // barWidth=24 时第二列 span=0（el-col-0 = display:none）——**条后数值整列
  // 不渲染，而 24 正是缺省值**：不传 config 就吞掉数值（AGENTS.md「输出类
  // API 会二次加工参数」的又一例）。故夹具把默认物化进记录（bar_width 恒为
  // 数字、不留 undefined——留 undefined 等于没镜像），并派生 out_visible＝
  // 「条后文字真的会渲染出来」的可断言依据：span>0（barWidth<24）且引擎的
  // v-if="line.outContent" 命中（out 非空）。
  const make_progress_entry = (percentage, in_content, out_content, config) => {
    const out = normalize_content(out_content ?? '');
    const bar_width = config?.barWidth ?? 24;
    return {
      type: 'progress',
      percentage,
      text: normalize_content(in_content ?? ''),
      out,
      bar_width,
      out_visible: bar_width < 24 && out !== '',
    };
  };

  // —— 输出 ——
  // setColor 改的是渲染层的全局默认文字色（只影响之后的文本行/文本格，
  // 见 default_color）。夹具镜像这份状态，#843 之后游戏代码不再调它；
  // 调用本身仍进 calls，历史测试与回归取证都看得到。
  era.setColor = (color) => {
    calls.push({ api: 'setColor', args: [color] });
    default_color = color;
  };
  era.print = (content, config) =>
    push_row([make_text_entry(apply_dict(content, config?.dict), config)]);
  // 引擎 printAndWait = print + await waitAnyKey()（app.asar 逐字），print
  // 刚置位 allowWait → 必等键 → 任何一次回传都清空合法输入集（#130）。
  // 内部等待自 #557 起占重叠窗口（同引擎的 IPC 往返）。观测面与显式
  // print + await waitAnyKey **逐项相同**（#842）：waits / inputs_consumed
  // 各记一条、allowWait 消费清零、确认边界推进——这样两种写法在测试里
  // 不可区分，批量替换才不改变任何断言。waits 里的 via 保留「这一等是
  // 哪来的」：要断言「末尾有一次显式等待」时仍能区分（#842 收尾）。
  era.printAndWait = async (content, config) => {
    begin_wait('printAndWait');
    const returned = push_row([
      make_text_entry(apply_dict(content, config?.dict), config),
    ]);
    input_rules.length = 0;
    // 内部等待在引擎里必然真等（print 刚置位 allowWait）并消费一次按键
    allow_wait = false;
    waits.push({
      waited: true,
      rows_at_wait: total_rows,
      forced: false,
      via: 'printAndWait',
    });
    inputs_consumed.push({ api: 'waitAnyKey' });
    confirmed_row_count = total_rows;
    await settle_wait();
    return returned;
  };
  era.println = () => push_row([{ type: 'br', text: '' }]);
  era.drawLine = (config) =>
    push_row([
      {
        type: 'divider',
        text: normalize_content(config?.content ?? ''),
        // 引擎渲染层（app.asar）：content 是分隔线中央的标签文字而非线型字符，
        // isSolid 决定 el-divider 的 border-style（solid/dashed）。
        // DRAWLINEFORM 的双线 ═ / 单线 ─ 以 solid/dashed 近似，断言线型看这里。
        border: config?.isSolid ? 'solid' : 'dashed',
      },
    ]);
  era.printButton = (content, accelerator, config) =>
    push_row([
      make_button_entry(apply_dict(content, config?.dict), accelerator, config),
    ]);
  era.replaceText = (content, config) =>
    replace_row([make_text_entry(content, config)]);
  // —— 多列输出族（#48 比对录制 + #68 Row 归并）：printMultiColumns /
  //    printInColRows 的 GridObject 逐格压平成既有条目类型（button/text/
  //    divider/image/progress），printImage 压 image 条目——比对关心的是
  //    「输出了什么」，这里不做列布局；同时整次调用共用一个 Row 号（引擎
  //    渲染层把整次调用装进一个行对象，见 Row 记账注释），getLineCount /
  //    clear / replace 系按 Row 计——画面组件要知道自己占几行，看的是这层。
  //    替换系（replaceInColRows）与顶层 printProgress 虽暂无游戏代码调用，
  //    仍先实现：它们是 Row 语义（整行替换 / +1 Row）的直接断言目标，
  //    #68 命中「替换系、进度条」查明即录。
  const make_grid_entry = (obj) => {
    if (obj?.type === 'button') {
      const entry = make_button_entry(obj.content, obj.accelerator, obj.config);
      // 与下面的文本格同款：按钮格的 config.width 也是渲染结构的一部分
      // （引擎 getButtonObject 收尾 `width: getValidWidth(data.config.width)`，
      // 值域 1-24、缺省取设置里的 colWidth）——不记它，「每格多宽」就没有
      // 观测通道（#392 二轮验收实测：GRID_COLUMNS 改坏无人能发现）
      entry.grid_width = obj.config?.width ?? 24;
      // 格的 config.align 与文本格同义：getButtonObject 也把它落成
      // `textAlign: safeUndefinedCheck(data.config.align, 默认对齐)`
      entry.grid_align = obj.config?.align;
      return entry;
    }
    if (obj?.type === 'text') {
      const entry = make_text_entry(obj.content);
      // 引擎网格为 24 列；GridObject 未给 width 时独占 24 列。保留实际宽度，
      // 让三列布局等渲染行为可断言，而不只记录扁平文本。
      entry.grid_width = obj.config?.width ?? 24;
      // 文本格的 config.align 落到渲染层的 CSS text-align（getTextObject 的
      // `textAlign: safeUndefinedCheck(data.config.align, 默认对齐)`）——表格的
      // 数值列靠它右对齐、不再补空格；不记它，「数值列真的右对齐了吗」就没有
      // 观测通道
      entry.grid_align = obj.config?.align;
      // 文本格的 config.color 直通渲染层（getTextObject 的
      // safeUndefinedCheck(data.config.color, …)）——按钮格有 color 记录，
      // 不记它，占位格的灰色就无从断言。未显式给 color 时按引擎规则回落到
      // 全局默认色（#843，text_color 同款）
      entry.color = text_color(obj.config);
      return entry;
    }
    if (obj?.type === 'divider') {
      return {
        type: 'divider',
        text: normalize_content(obj.config?.content ?? ''),
        border: obj.config?.isSolid ? 'solid' : 'dashed',
      };
    }
    if (obj?.type === 'image' || obj?.type === 'image.whole') {
      return { type: 'image', names: obj.names };
    }
    if (obj?.type === 'progress') {
      return make_progress_entry(
        obj.percentage,
        obj.inContent,
        obj.outContent,
        obj.config,
      );
    }
    return { type: 'text', text: normalize_content(obj?.content) };
  };
  // printInColRows / replaceInColRows 的实参：ColumnObject({columns}) 或裸
  // GridObject[]，与 SDK 的 @param {...ColumnObject|GridObject[]} 一致
  const collect_col_rows_cells = (columnObjects) => {
    const cells = [];
    columnObjects.forEach((arg) => {
      if (Array.isArray(arg)) {
        arg.forEach((obj) => cells.push(make_grid_entry(obj)));
      } else {
        (arg?.columns ?? []).forEach((obj) => cells.push(make_grid_entry(obj)));
      }
    });
    return cells;
  };
  era.printMultiColumns = (columnObjects) =>
    push_row((columnObjects ?? []).map(make_grid_entry));
  era.printInColRows = (...columnObjects) =>
    push_row(collect_col_rows_cells(columnObjects));
  era.replaceInColRows = (...columnObjects) =>
    replace_row(collect_col_rows_cells(columnObjects));
  // SDK 签名 printProgress(percentage, inContent, outContent, config?)——
  // 第四参数是 ProgressConfig（barWidth 等），#74 发回：此前夹具丢掉整个
  // config，barWidth 从不进记录
  era.printProgress = (percentage, in_content, out_content, config) =>
    push_row([
      make_progress_entry(percentage, in_content, out_content, config),
    ]);

  // —— 媒体资源（issue #69）：注册表 + 引擎查名/解析/计行语义的镜像 ——
  //
  // 以下语义全部抄自 app.asar（EraApi 模块 176 与 eraStart 资源装载段）：
  //   - 注册名装载时统一小写落表（eraStart：`const s = toLowerCase(t[0])`），
  //     查名同样先小写——HEART 注册进引擎就是 'heart'，checkImage('HEART')
  //     能否命中取决于小写后的键；
  //   - playMusic(names, config)：config 非对象一律重置为 {loop: false}——
  //     引擎的「缺省不循环」，与旧引擎 PLAYBGM 默认循环相反，想循环必须
  //     显式 {loop: true}；names 收 String 或 String[]，逐个小写后取第一个
  //     注册为音频的条目播放，命中返回 true，全落空返回 false（不报错）；
  //   - 计行（#68 的 Row 的计法，app.asar 逐字实测）：playMusic / stopMusic /
  //     resumeMusic 只 connect、不调 addTotalLines——**不占 Row**，只进
  //     music[] 事件记录；printImage / printWholeImage 结尾各调一次
  //     addTotalLines——各 +1 Row，走 push_row；
  //   - checkImage(...names)：零参返回 false；单参返回布尔、多参返回布尔
  //     数组；判定是「已注册 **且类型为 image**」——dev-guides/16 宣称它可
  //     查音乐存在性，与引擎代码冲突（代码只放行 image 类型），以代码为
  //     准；要探音频是否已注册，用 playMusic 的返回值；
  //   - printImage/printWholeImage 的 names 每层（数组元素或整串）按 '\t'
  //     切开取第一个已注册的 image 条目（引擎 getImageObject/getWholeImage
  //     的容错链），整层全落空则该层被引擎丢弃、不输出——resolved 字段
  //     （仅非空时挂上）记录每层实际解析出的注册名（小写）。空 resolved
  //     不挂是刻意的：#68 的逐条 deepEqual 用例钉了 image 条目的裸形状；
  //     make_grid_entry 的多列 image 格同样暂不带 resolved（游戏代码未用，
  //     随用随补）。
  const res_registry = new Map(); // 小写注册名 → 'image' | 'audio'
  const music = []; // 音乐事件记录：{api:'play'|'stop'|'resume', ...}

  /** 引擎 getImageObject/getWholeImage 的逐层解析：返回命中的小写注册名或 null */
  function resolve_image_layer(layer) {
    const spec = typeof layer === 'string' ? { names: layer } : (layer ?? {});
    const candidates = String(spec.names ?? '').split('\t');
    for (const name of candidates) {
      const key = name.toLowerCase();
      if (res_registry.get(key) === 'image') {
        return key;
      }
    }
    return null;
  }

  era.checkImage = (...names) => {
    if (names.length === 0) {
      return false;
    }
    const results = names.map(
      (name) => res_registry.get(String(name).toLowerCase()) === 'image',
    );
    return names.length === 1 ? results[0] : results;
  };
  era.playMusic = (names, config) => {
    const cfg = typeof config === 'object' ? config : { loop: false }; // 引擎：非对象重置
    const list = (Array.isArray(names) ? names : [names]).map((name) =>
      String(name).toLowerCase(),
    );
    const played =
      list.find((name) => res_registry.get(name) === 'audio') ?? null;
    music.push({ api: 'play', names: list, config: cfg, played });
    return played !== null;
  };
  era.stopMusic = () => {
    music.push({ api: 'stop' });
  };
  era.resumeMusic = () => {
    music.push({ api: 'resume' });
  };
  era.printImage = (...names) => {
    const resolved = names.map(resolve_image_layer).filter(Boolean);
    const entry =
      resolved.length > 0
        ? { type: 'image', names, resolved }
        : { type: 'image', names };
    return push_row([entry]);
  };
  era.printWholeImage = (names, config) => {
    const resolved = (Array.isArray(names) ? names : [names])
      .map(resolve_image_layer)
      .filter(Boolean);
    // 引擎：falsy config 重置为 {}
    const base = { type: 'image.whole', names, config: config || {} };
    return push_row([resolved.length > 0 ? { ...base, resolved } : base]);
  };
  era.getLineCount = () => total_rows;
  era.clear = async (line_count) => {
    // 引擎 clear 的第一段短路（app.asar 逐字）：system.disableClear 配置开着
    // 时整体无操作、返回当前行数——不清、不等、不置位。#68 时结论「已查实
    // 不镜像」，#91 起进注入点（契约测试逐步比对检查链，缺它第一层对不齐），
    // 旋钮在 system_config.disableClear（默认 false，与引擎默认一致）
    if (system_config.disableClear) {
      return total_rows;
    }
    // 引擎 clear 的 isContinue 短路（app.asar 逐字）：0!==e && isContinue →
    // 清屏前强制等键（waitAnyKey(!0)——右键快进在清屏前的打断点，ADR-0003
    // 「快进遇 era.clear 会停下」的机制本体）。e 是原始实参（clear(0) 不等，
    // clear(undefined)/clear(n) 在快进态等），判断不用 Number 归一。
    if (line_count !== 0 && is_continue) {
      await era.waitAnyKey(true);
    }
    // 渲染层公式（app.vue 的 clear）：Number(lineCount) 为 NaN（含无参）或
    // 大于现有行数 → 整屏清空；0 → 无操作；否则删最近 n 个 Row。返回清屏
    // 后的行数（主进程 setTotalLines(渲染层回传值)，getLineCount 读同一
    // 计数）。条目删除按 row >= 剩余行数切尾——不带 row 的条目（比对回放
    // 注入的输入标记）不是 Row，只在整屏清空时随之消失。
    const before = total_rows;
    const n = Number(line_count);
    if (Number.isNaN(n) || n > total_rows) {
      // 未读输出检查（#721）：整屏清空要抹掉的是全部现存条目，其中确认
      // 边界（confirmed_row_count）之后推入的就是未读行，逐条记录行号与
      // 文本。快进态的强制等键发生在上方 isContinue 短路里，真等过的清屏
      // 自然查不到未读。行号随整屏清空归零，确认边界同步归零——之后的
      // 新输出从 row 0 起重新接受检查
      for (const entry of lines) {
        if (entry.row !== undefined && entry.row >= confirmed_row_count) {
          unread_output_clears.push({
            row: entry.row,
            type: entry.type,
            text: entry.text,
          });
        }
      }
      confirmed_row_count = 0;
      total_rows = 0;
    } else if (n > 0) {
      total_rows -= n;
      // 局部清除从尾部删行，剩余行数可能落到确认边界之下：行号基准变了，
      // 边界不压回的话，之后新打印的行号会小于边界，整屏清空时漏报
      //（输入后 clear(1) 清回显、再打印结果的路径，#721 返工）
      confirmed_row_count = Math.min(confirmed_row_count, total_rows);
    }
    const cut = lines.findIndex(
      (l) => l.row !== undefined && l.row >= total_rows,
    );
    if (cut >= 0) {
      lines.splice(cut);
    }
    // 引擎 setTotalLines(r)：行数有变时再置位 allowWait（clearScreen 监听器
    // 末尾的收尾动作——清屏本身算一次「屏幕有新内容」）
    if (total_rows !== before) {
      allow_wait = true;
    }
    return total_rows;
  };

  // —— 变量 ——
  // 调教域表的引擎检查镜像（app.asar 寻址层 648 的实测语义，issue #44）：
  //   - tflag/tequip/tcvar/palam/param/delta/gotjuel/deltabase/ex/nowex/stain
  //     在 beginTrain 前不存在：二段寻址（tflag:0）落到缺省分支，引擎报
  //     「key error in getter/setter」——夹具同款抛错；
  //   - 三段寻址（palam:0:3）在角色未入调教时静默丢弃写入（引擎
  //     `if(!this.data[a]||!this.data[a][c])return;`），source 表虽随 resetData
  //     预建、角色子表仍只有 addCharacterForTrain 才建——同一检查；
  //   - juel/flag/base 等常驻表不受限。
  // 「我们调了 era.set」证明不了「引擎接受了」——#21/#22 的教训，此处镜像
  // 引擎侧检查，让 beginTrain 的时序错误在夹具里同样炸出来。
  const TRAIN_ONLY_TABLES = new Set([
    'tflag',
    'tequip',
    'tcvar',
    'palam',
    'param',
    'delta',
    'gotjuel',
    'gotjewel',
    'deltabase',
    'ex',
    'nowex',
    'stain',
  ]);
  const TRAIN_CHAR_GUARD_TABLES = new Set([...TRAIN_ONLY_TABLES, 'source']);
  let train_open = false;
  // source 表在引擎里的生命周期与其余调教表不同：resetData 预建、beginTrain
  // 重建、**endTrain 删**（`delete this.data.source`）。夹具的平表没有「表在
  // 不在」这一层，raw() 的视图要按这个状态决定 source 存不存在
  let source_present = true;
  const chars_in_train = new Set();

  // 引擎的表名归一：param→palam、*jewel→*juel（寻址层 648 原文同款）
  function normalize_table_name(var_name) {
    let table = String(var_name).split(':')[0].toLowerCase();
    if (table === 'param') {
      table = 'palam';
    }
    if (table.endsWith('jewel')) {
      table = `${table.slice(0, -5)}juel`;
    }
    return table;
  }

  // 按引擎检查逻辑核一次寻址：越界抛错 / 静默丢弃返回 false，正常放行 true
  function train_table_allows(var_name) {
    const table = normalize_table_name(var_name);
    if (!TRAIN_CHAR_GUARD_TABLES.has(table)) {
      return true;
    }
    const segments = String(var_name).split(':');
    if (!train_open) {
      // 二段 tflag:0 → 引擎缺省分支报错；三段 palam:0:3 → data.palam 整表
      // 缺失，同样走 `if(!this.data[a]||...)return;` 静默丢弃
      if (segments.length <= 2) {
        throw new Error(`key error in getter/setter! key (${var_name})`);
      }
      return false;
    }
    if (segments.length >= 3) {
      // 三段寻址要求角色已 addCharacterForTrain：子表不在即静默丢弃
      return chars_in_train.has(Number(segments[1]));
    }
    return true;
  }

  // 名字按 yml 翻成序号；表没有名字表（yml 里只有注释）或名字未登记时原样
  // 返回传入段——引擎 `i(this.staticData[表][名], 名)` 的缺省就是原串
  function translate_name(table, segment) {
    const names = yml_name_table(table);
    return names === undefined
      ? segment
      : (names.name_to_id.get(segment) ?? segment);
  }

  // 引擎寻址层（app.asar 模块 637）的地址归一，逐字：
  //   1. 地址按 `:` 切开、各段 toLocaleLowerCase——表名与名字都小写；
  //   2. 表名 param→palam、后缀 jewel→juel；
  //   3. 数据地址的键段用该表的名字表把名字翻成序号，未登记的名字原样当键。
  // callname / relation / global / love / chara 与 static 前缀的三段寻址不翻
  // 名字（引擎在这几处把键直接当字符串用），`<表>name:<序号>` 也不翻——键
  // 本来就是序号，名字从 yml 反查。
  // 夹具的平表按归一后的地址落键：同一个变量按名字写、按序号读必须同槽，
  // 否则代码改成按名字寻址后测试读写的是两个槽，断言全绿而行为是空的。
  function normalize_address(var_name) {
    const segments = String(var_name)
      .split(':')
      .map((segment) => segment.toLowerCase());
    const table = normalize_table_name(segments[0]);
    segments[0] = table;
    if (segments.length === 3) {
      if (
        table === 'item' &&
        ['hold', 'price', 'sales'].includes(segments[1])
      ) {
        // 引擎的 data.item 只有 hold / price / sales 三个子表，地址层把它们
        // 拼成 item:hold:N / itemprice:N / itemsales:N 两种写法（`raw()` 用
        // 前者、`era.get('itemsales:N')` 用后者），落同一个槽。
        const field =
          segments[1] === 'hold'
            ? 'item:hold'
            : segments[1] === 'price'
              ? 'itemprice'
              : 'itemsales';
        return `${field}:${translate_name('item', segments[2])}`;
      }
      if (table === 'base' || table === 'deltabase' || table === 'maxbase') {
        // deltabase/maxbase 与 base 共用 Base.yml 的名字表
        segments[2] = translate_name('base', segments[2]);
      } else if (
        table === 'palam' ||
        table === 'gotjuel' ||
        table === 'delta'
      ) {
        segments[2] = translate_name('palam', segments[2]);
      } else if (table === 'nowex') {
        segments[2] = translate_name('ex', segments[2]);
      } else if (
        table !== 'callname' &&
        table !== 'relation' &&
        table !== 'global' &&
        !table.startsWith('static')
      ) {
        segments[2] = translate_name(table, segments[2]);
      }
    } else if (
      segments.length === 2 &&
      table === 'item' &&
      segments[1] !== 'bought'
    ) {
      // 引擎把 `item:<N>` 别名到 hold[N]：寻址层的 `switch (a.substring(4))` 对
      // 两段式取到空串，落 default 支 `a = "hold"`，与 `item:hold:<N>` 是同一个
      // 槽（实测：写完 item:90 后 data.item.hold[90] 是 5，data.item 没有 '90'
      // 子键）。不归一的话夹具会多出引擎没有的 item[N] 子键，era_item 的具名访问
      // 器永远读不到值，与写 item:N 的代码各看各的。
      return `item:hold:${translate_name('item', segments[1])}`;
    } else if (
      segments.length === 2 &&
      !table.endsWith('name') &&
      table !== 'callname' &&
      table !== 'chara' &&
      table !== 'love' &&
      table !== 'relation'
    ) {
      // item 族的二段键走 Item.yml 的双映射（引擎 `a.startsWith("item")`）
      segments[1] = translate_name(
        table.startsWith('item') ? 'item' : table,
        segments[1],
      );
    }
    return segments.join(':');
  }

  // 调教域表的整表删除/重建镜像（#152/D6）：引擎 endTrain 删 11 张表、
  // beginTrain 在 tequip 不存在时整表换新、resetData 整份重建 data——夹具
  // 平表 store 的等价物是删该族全部键。param/gotjewel 是归一别名（era.set
  // 按原始名落键），删键同样按归一名匹配。不经 era.set：引擎内部动作不进
  // 游戏代码的写清单（var_writes，与 addCharacter 的 callname 直写同款纪律）。
  const delete_train_table_keys = () => {
    for (const key of [...store.keys()]) {
      if (TRAIN_CHAR_GUARD_TABLES.has(normalize_table_name(key))) {
        store.delete(key);
      }
    }
  };

  // 引擎的「登记即预置」：beginTrain / addCharacterForTrain / addCharacter /
  // fillData 都按**静态声明集**给数据层补缺省值（原文见各调用点）。声明集
  // 就是 yml 里解析出的序号；判据是「解析出至少一条条目」而不是「文件存在」
  // ——只有注释的空表在引擎眼里同样没有 staticData[表]，一格都不补（#970 的
  // 分界；本项目 tcvar 连 TCvar.yml 都没有）。返回 undefined 表示没有声明集。
  const declared_ids = (table) => {
    const ids = yml_declared_ids(table);
    return ids === undefined || ids.size === 0 ? undefined : [...ids];
  };

  // 引擎 fillData 的 flag 段（resetData 与 loadData 共用）：
  //   `Object.values(this.staticData.flag||{}).forEach(e => this.data.flag[e] ??= 0)`
  // ——声明序号缺值补 0，写过的值不动。夹具此前一格都不补：真机上
  // `era.get('flag:80')` 是 0、测试里是 undefined，#830 把 flag 的声明集从
  // 89 条补到 166 条之后这个偏差开始骗人（#977）。
  // 引擎 fillData 对**扩展普通表**（不在 embeddedTableNames 里、type=normal 的
  // 静态表）做同一件事：`data[e] ||= {}`，再把声明序号逐个 `??= 0`（app.asar
  // 逐字：`Object.entries(this.era.extendedTables).forEach(([e,t]) => {
  // data[e] ||= {}; t===normal && Object.values(staticData[e]).forEach(id =>
  // data[e][id] ??= 0) })`）。本项目这类表由 yml/ 现算（audio / exflag /
  // modsave 之外还有 da / db / dc / tstr / videoarchive 这五张零条目的空表，
  // 引擎同样建桶）——它们的具名访问器读 `era.raw().data.<表>[序号]`，桶和
  // 缺省值不在就是 TypeError（#903 换开发套件后暴露）。
  const EXTENDED_NORMAL_TABLES = yml_extended_normal_tables();
  const fill_data = () => {
    for (const table of ['flag', ...EXTENDED_NORMAL_TABLES]) {
      for (const id of declared_ids(table) ?? []) {
        if (!store.has(`${table}:${id}`)) {
          store.set(`${table}:${id}`, 0);
        }
      }
    }
  };
  // 引擎在游戏代码跑起来**之前**必然先 resetData + fillData（启动链路），所以
  // 真机上 `data.<表>` 与声明序号的 0 缺省一直存在。夹具此前只在 resetData /
  // loadData 里补，直接调游戏函数的用例拿到的是空数据层——#903 换成引擎生成的
  // 开发套件后，具名访问器读 `era.raw().data.<表>[序号]` 直接 TypeError
  // （`Cannot read properties of undefined (reading '0')`）。这里在建夹具时
  // 先跑一遍，让「代码跑起来时的数据层」与真机一致。
  fill_data();

  // 引擎读 `<表>name:<序号>` 直接取 fieldNames[表][序号].n：yml 里有这张表
  // 而序号未声明时抛 TypeError，不返回 undefined（#739）。用例显式播种的
  // 名字键算作已声明，用于测试 yml 里没有的条目；绕开已知缺陷的播种要在
  // 用例里注明工单号。
  // 表名允许下划线（ex_talent、c_relation_sub 这类扩展表，#834）：引擎按
  // 「地址以 name / keys 结尾」切表名，不看字符集。
  const is_undeclared_name = (var_name) => {
    const match = /^([a-z0-9_]+)name:(\d+)$/.exec(var_name);
    if (match === null || store.has(var_name)) {
      return false;
    }
    const ids = yml_declared_ids(match[1]);
    return ids !== undefined && !ids.has(Number(match[2]));
  };

  // yml 现算的两类地址（#821）：`<表>name:<序号>` 读名字、`<表>keys` 读声明
  // 序号集。store 命中优先（用例播种的键与假名字仍然有效），播种的名字键
  // 也算作声明——引擎里两者同源于同一张名字表，夹具的播种是它的代身。
  /**
   * 引擎的「声明即预置」：已加入角色的登记列在读面上有值（数字表 0、cstr
   * 空串、角色预设里写了的取预设值）。见 #825。
   *
   * 为什么只做在读面（era.get / raw()）而不落进 store：真机上数据层只有一份，
   * 夹具里却有两层——`store` 是**「这一步写了什么」的记账面**（全库 182 处
   * `store.get(...) === undefined` 靠它观测「未写」），`era.get` 与 `raw()`
   * 是**引擎数据层的读面**。把预置塞进 store 会把「未写」与「写了 0」压成
   * 同一格，记账面就没了；所以预置只出现在读路径上。
   *
   * 边界与真机一致：未加入的角色没有行（读法另有处理：era.get 得 undefined、
   * 具名访问器抛 TypeError）；未登记序号不预置（引擎 fillData 只遍历名字表）。
   * @param {string} address 归一后的地址
   * @returns {number|string|undefined} 预置值；不适用时 undefined
   */
  // 引擎按声明集预置的逐角色表：initCharaTable 的七张 + fillData 的 base/maxbase
  // + 登记过的扩展角色表 + 按角色预填空串的 cstr
  const DECLARED_DEFAULT_TABLES = [
    'abl',
    'talent',
    'cflag',
    'equip',
    'mark',
    'exp',
    'juel',
    'base',
    'maxbase',
    'portcflag',
    'ex_talent',
    'cstr',
  ];

  function declared_default_value(address) {
    const match = /^([a-z0-9_]+):(\d+):(-?\d+)$/.exec(address);
    if (match === null) {
      return undefined;
    }
    const table = match[1];
    const cid = Number(match[2]);
    const id = Number(match[3]);
    // 引擎 initCharaTable 的七张表 + fillData 的 base/maxbase 分支 +
    // 登记过的扩展角色表（portcflag / ex_talent）与按角色预填空串的 cstr
    if (!DECLARED_DEFAULT_TABLES.includes(table)) {
      return undefined;
    }
    if (!chara_no.includes(cid)) {
      return undefined; // 行不存在：引擎里也一样没有这一格
    }
    const ids = yml_declared_ids(table);
    if (ids === undefined || !ids.has(id)) {
      return undefined; // 未登记序号：fillData 不碰
    }
    const preset = chara_preset_of.get(cid) ?? {};
    const value = preset[table]?.[id] ?? preset[table]?.[match[3]];
    return value ?? (table === 'cstr' ? '' : 0);
  }

  function yml_derived_value(var_name) {
    const name_match = /^([a-z0-9_]+)name:(\d+)$/.exec(var_name);
    if (name_match !== null) {
      return yml_name_table(name_match[1])?.id_to_name.get(
        Number(name_match[2]),
      );
    }
    const keys_match = /^([a-z0-9_]+)keys$/.exec(var_name);
    if (keys_match === null) {
      return undefined;
    }
    const ids = yml_declared_ids(keys_match[1]);
    if (ids === undefined) {
      return undefined;
    }
    const names = new RegExp(`^${keys_match[1]}name:(\\d+)$`);
    const seeded_ids = [...store.keys()]
      .map((key) => names.exec(key))
      .filter(Boolean)
      .map((match) => Number(match[1]));
    return [...new Set([...ids, ...seeded_ids])];
  }

  // resetGlobal 里引擎直接赋的两枚常量（`{code:…, version:…}`）：它们是
  // saveGlobal 的盖章字段，不是可分派变量，夹具不落进 store（saveGlobal 与
  // loadGlobal 会整份改写 global，落库会与那两步打架）。era.get 与 raw()
  // 共用这一份缺省，两边读到同一个数
  function global_constant(field) {
    if (field === 'code') {
      return save_gate.game_code;
    }
    if (field === 'version') {
      return save_gate.current_version;
    }
    return undefined;
  }

  era.get = (var_name) => {
    // 引擎寻址层先把地址归一（各段小写、param→palam、名字→序号）：守卫与
    // 存取都用归一后的地址。var_reads 记的是调用方写的**原串**——那是「游戏
    // 读了什么」的观测面，不是数据层（同引擎报错与日志用原串）
    const address = normalize_address(var_name);
    if (is_undeclared_name(address)) {
      throw new TypeError("Cannot read properties of undefined (reading 'n')");
    }
    if (address !== 'gamebase' && !train_table_allows(address)) {
      var_reads.push({ name: var_name, value: undefined });
      return undefined;
    }
    // 引擎的 `no:<n>` 返回 data.no 的第 n 位，即已加入序号为 n 的角色，
    // 不是角色 ID n
    const no_match = /^no:(\d+)$/.exec(address);
    if (no_match !== null) {
      const value = chara_no[Number(no_match[1])];
      var_reads.push({ name: var_name, value });
      return value;
    }
    let value = store.get(address);
    if (value === undefined && address.startsWith('global:')) {
      value = global_constant(address.slice('global:'.length));
    }
    if (value === undefined) {
      value = yml_derived_value(address) ?? declared_default_value(address);
    }
    var_reads.push({ name: var_name, value });
    return value;
  };
  const clamp_base_value = (address, value) => {
    const match = /^base:(\d+):(\d+)$/.exec(String(address));
    if (match === null) {
      return value;
    }
    const max = store.get(`maxbase:${match[1]}:${match[2]}`);
    return max > 0 ? Math.min(max, Math.max(0, value)) : value;
  };
  // data.no 是引擎的活数组（raw().data.no 与 era.get('no:<n>') 读的是同一只
  // 数组），写路径同样落到数组第 n 位，不另开一只槽——否则视图与 era.get
  // 会在 `no:` 上分叉
  const NO_ADDRESS = /^no:(\d+)$/;
  const write_no = (address, value) => {
    const match = NO_ADDRESS.exec(address);
    if (match === null) {
      return false;
    }
    chara_no[Number(match[1])] = value;
    return true;
  };
  era.set = (var_name, value) => {
    const address = normalize_address(var_name);
    if (address !== 'gamebase' && !train_table_allows(address)) {
      return undefined; // 引擎静默丢弃：不落盘、不留写记录
    }
    const next = clamp_base_value(address, value);
    if (write_no(address, next)) {
      var_writes.push({ name: address, value: next });
      return next;
    }
    store.set(address, next);
    var_writes.push({ name: address, value: next });
    return next;
  };
  era.add = (var_name, value) => {
    // 真 EraApi.add 对假值增量直接转为 get，不调用写入路径。
    if (!value) {
      return era.get(var_name);
    }
    const address = normalize_address(var_name);
    if (address !== 'gamebase' && !train_table_allows(address)) {
      return undefined;
    }
    // 引擎语义：累加后落盘并返回新值；无现值时按 0 起算（no:<n> 的现值
    // 在活数组里，不在平表上）
    const no_index = NO_ADDRESS.exec(address);
    const current =
      no_index === null
        ? (store.get(address) ?? 0)
        : (chara_no[Number(no_index[1])] ?? 0);
    const next = clamp_base_value(address, current + value);
    if (write_no(address, next)) {
      var_writes.push({ name: address, value: next });
      return next;
    }
    store.set(address, next);
    var_writes.push({ name: address, value: next });
    return next;
  };

  // —— 存档 API（#137）：saveData / loadData / rmData 的数据层语义 ——
  //
  // 此前是「不设防的桩」：走兜层只记录、返回 undefined——loadData 的成功
  // 路径要靠用例就地替换，版本闸门与「数据被整体替换」从来没有被夹具
  // 表达过（#136 实机验收在同一张票上撞出的三个缺陷有两个同此根因，
  // #137 评论移交）。此处镜像引擎 loadData 的两道语义（app.asar 逐字）：
  //   1. 版本闸门：`if (r.version && !(r.version < allowVersion))` ——
  //      存档的 version 为 falsy（0/undefined）或低于最低支持版本即拒读
  //      （返回 false，不替换数据）。#138 的版本轴起点 0.0.1 正是为躲开
  //      `r.version` 的 truthy 短路；
  //   2. 整体替换：`this.era.data = r` + fillData()——读档成功后变量表
  //      整个换成存档时的快照。
  // 快照范围：global:* 键与 gamebase（静态表）不随档走（global 存
  // global.sav、gamebase 是静态数据），快照与灌回都跳过；其余平表全量。
  // 备注（global:saves:n）由 saveData 落、rmData 删，与引擎一致（11-saves）。
  //
  // 旋钮 save_gate：{current_version, allow_version, game_code}，对应
  // GameBase.yml 的【版本】/【最低支持版本】/【游戏标识】，默认 1/1/931060
  // （版本非 0——0 会撞 loadData 的 truthy 短路，与 #138 的版本轴决定一致；
  // game_code 冻结值见 GameBase.yml 头注）。用例造「旧版本存档」的姿势：
  // 先降 current_version 再 saveData，或直接造 save_files（不推荐）。
  const save_files = new Map(); // slot -> {version, snapshot: Map 副本}
  const save_gate = {
    current_version: 1,
    allow_version: 1,
    game_code: 931060,
  };
  const snapshot_store = () =>
    new Map(
      [...store.entries()].filter(
        ([key]) => !key.startsWith('global:') && key !== 'gamebase',
      ),
    );
  const restore_store = (snapshot) => {
    // 只清「随档走」的键：global:*/gamebase 保持现值（引擎不重置它们）
    for (const key of [...store.keys()]) {
      if (!key.startsWith('global:') && key !== 'gamebase') {
        store.delete(key);
      }
    }
    for (const [key, value] of snapshot) {
      store.set(key, value);
    }
  };
  era.saveData = async (slot, comment) => {
    calls.push({ api: 'saveData', args: [slot, comment] });
    save_files.set(slot, {
      version: save_gate.current_version,
      snapshot: snapshot_store(),
    });
    // 引擎：备注落 global:saves 并自动 saveGlobal（11-saves.md，逐字
    // `this.global.saves[e]=t,await this.saveGlobal()`）。夹具走内部
    // persist_global 落 global.sav 代身、不另记 calls——calls 里的
    // saveGlobal 条目只属于显式调用（page-title 的精确计数断言依赖它）
    store.set(`global:saves:${slot}`, comment);
    await persist_global();
    return true;
  };
  era.loadData = async (slot) => {
    calls.push({ api: 'loadData', args: [slot] });
    const record = save_files.get(slot);
    if (record === undefined) {
      return false; // 无此档（引擎读文件失败同 false）
    }
    // 引擎版本闸门逐字（含 truthy 短路）：拒读 = false，数据不动
    if (record.version && !(record.version < save_gate.allow_version)) {
      restore_store(record.snapshot);
      // 引擎 `this.era.data = r, this.fillData()`：读进来的档缺登记序号时
      // 由 fillData 补缺省，老档因此也能读到 0 而不是 undefined
      fill_data();
      return true;
    }
    return false;
  };
  era.rmData = async (slot) => {
    calls.push({ api: 'rmData', args: [slot] });
    save_files.delete(slot);
    store.delete(`global:saves:${slot}`);
    // 引擎逐字：`delete this.global.saves[e],await this.saveGlobal()`——
    // 与 saveData 同款自动持久化（不另记 calls，理由见上）
    await persist_global();
    return true;
  };

  // —— global 系存档 API（#147）：saveGlobal / loadGlobal / resetGlobal ——
  // 普查报告 G1（docs/research/fixture-engine-gap.md）与工单 #147 实现，
  // 引擎（app.asar 模块 176，逐字，压缩名已还原）：
  //   async saveGlobal(){const e=l(this.era.path,"./sav");s(e)||o(e);try{
  //     this.global.version=this.staticData.gamebase.version,
  //     this.global.code=this.staticData.gamebase.gameCode,
  //     u(l(e,"./global.sav"),JSON.stringify(this.global))}
  //     catch(e){return this.era.error(e.message,e.stack),!1}return!0}
  //   async loadGlobal(){let e=!1;const t=l(this.era.path,"./sav/global.sav");
  //     if(s(t)){let r=!1;try{const n=JSON.parse(a(t,"utf-8"));
  //       void 0!==n.code&&n.code!==this.staticData.gamebase.gameCode
  //         ?(r=!0,this.era.error(`global.sav 所属游戏ID（${n.code}）与GameBase
  //           （${…gameCode}）不匹配！请检查sav文件夹！`))
  //         :void 0===n.version||n.version<this.staticData.gamebase.allowVersion
  //           ?(this.era.error(`global.sav版本过低（${n.version}）！已重新生成`),e=!0)
  //           :(this.era.global=n,Object.values(this.staticData.global).forEach(
  //             e=>this.global[e]||(this.global[e]=0)))}
  //     catch(t){e=!0}if(r)throw new Error}else e=!0;
  //     return e?await this.resetGlobal():(await this.listSaveFiles(),
  //       await this.saveGlobal())}
  //   async resetGlobal(){return this.era.global={code:…,saves:{},version:…},
  //     Object.values(this.staticData.global||{}).forEach(e=>this.global[e]=0),
  //     await this.listSaveFiles(),await this.saveGlobal()}
  //   async listSaveFiles(){const e=a(this.config,"system.saveFiles")||10;
  //     for(let t=0;t<=e;++t){const e=<save${t}.sav 是否存在>;
  //       e?this.global.saves[t]?this.global.saves[t].startsWith("(FILE LOST) ")&&
  //         (this.global.saves[t]=this.global.saves[t].substring(12))
  //        :this.global.saves[t]="UNNAMED SAVE FILE"
  //       :!this.global.saves[t]||…startsWith("(FILE LOST) ")||
  //         (this.global.saves[t]="(FILE LOST) "+this.global.saves[t])}}
  // 手册对应：dev-guides/11-saves.md「era.loadGlobal」词条（含 `(FILE LOST) `
  // 对账三规则的文字版）。
  //
  // 镜像要点（与引擎的已知偏差逐条登记）：
  //   - global.sav 的内存代身 global_sav（闭包私有，不进 store）：saveGlobal
  //     盖 version/code 戳后整体写入；「文件在不在」= 它是否已写过。写失败
  //     分支（盘满等 IO 错 → era.error + false）在内存镜像下不可达，恒 true。
  //   - loadGlobal 的 gameCode 不匹配分支是 throw 型：引擎先 this.era.error
  //     （SDK error → logger.error）再**裸抛 new Error**（无 message），装载
  //     循环按非 'quit' 报错、拒绝启动（11-saves.md 与 AGENTS.md 已记）。
  //     夹具同构（#148 quit 的先例）：先经 logger.error 留报错记录，再抛。
  //   - 版本闸门逐字用 **undefined 判空**（`void 0===n.version||n.version<
  //     allowVersion`），与上面 loadData 的 truthy 判空是两套写法：version 0
  //     且下限 0 时 loadData 拒（0 falsy 短路）、loadGlobal 收（0 是合法版本）；
  //     version 0 且下限 1 时两者都拒但机制相反（比较命中 vs 短路漏过会放行）。
  //     两条用例在 test/fixture.test.js 各自钉住，不许共用断言（验收清单明写）。
  //   - 静态 global 键：引擎按 yml/Global.yml 声明表补 0 / 清 0——loadGlobal
  //     读成文件时对声明序号做 `||(…=0)`，resetGlobal 则一律置 0。夹具两头
  //     都镜像：建夹具时预置（见下方 resetGlobal 段）、灌回文件后对文件里
  //     缺的声明序号补 0；store 里不在文件中的旧键直接删（引擎整份替换
  //     `this.era.global=n`，未声明键同样消失）。这层预置不能省：开发套件的
  //     具名访问器裸读 `raw().global[序号]`，没有 `|| 0`（#903）。
  //   - 槽位对账 list_save_files（引擎内部 listSaveFiles，不在 SDK 面上，
  //     ere/era-electron.js 无此方法）：文件在 = save_files 有该槽。文件在＋
  //     备注缺 → 'UNNAMED SAVE FILE'；文件在＋备注带前缀 → 剥前缀（引擎
  //     substring(12) = '(FILE LOST) '.length）；文件缺＋备注在且未带前缀 →
  //     加前缀。扫描 0..saveFiles 闭区间（含 99 自动档；saveFiles=99 由
  //     yml/_fixed.json 钉死，#135/ADR-0006——引擎裸默认 10，本项目永不以
  //     10 运行，故夹具默认直接取项目生效值）。
  let global_sav; // global.sav 代身：undefined = 文件不存在
  const serialize_global = () => {
    const out = { saves: {} };
    for (const [key, value] of store.entries()) {
      if (!key.startsWith('global:')) {
        continue;
      }
      const rest = key.slice('global:'.length);
      if (rest.startsWith('saves:')) {
        out.saves[rest.slice('saves:'.length)] = value;
      } else {
        out[rest] = value;
      }
    }
    return out;
  };
  const restore_global = (file) => {
    // 整份替换：先清空 store 的 global:* 键（引擎 this.era.global=n），
    // 再灌回文件内容；code/version 是引擎盖章字段、不是可寻址变量，跳过
    for (const key of [...store.keys()]) {
      if (key.startsWith('global:')) {
        store.delete(key);
      }
    }
    for (const [field, value] of Object.entries(file)) {
      if (field === 'saves') {
        for (const [slot, comment] of Object.entries(value ?? {})) {
          store.set(`global:saves:${slot}`, comment);
        }
      } else if (field !== 'code' && field !== 'version') {
        store.set(`global:${field}`, value);
      }
    }
    // 引擎 loadGlobal 收尾：`Object.values(staticData.global).forEach(e =>
    // this.global[e] || (this.global[e] = 0))`——文件里缺的声明序号补 0
    for (const id of declared_ids('global') ?? []) {
      if (!store.get(`global:${id}`)) {
        store.set(`global:${id}`, 0);
      }
    }
  };
  const persist_global = () => {
    global_sav = serialize_global();
    global_sav.version = save_gate.current_version;
    global_sav.code = save_gate.game_code;
    return true;
  };
  const list_save_files = async () => {
    for (let slot = 0; slot <= system_config.saveFiles; slot += 1) {
      const key = `global:saves:${slot}`;
      const comment = store.get(key);
      if (save_files.has(slot)) {
        if (comment) {
          // 文件回来了：剥掉误标的丢失前缀（引擎 substring(12)）
          if (comment.startsWith('(FILE LOST) ')) {
            store.set(key, comment.substring(12));
          }
        } else {
          store.set(key, 'UNNAMED SAVE FILE');
        }
      } else if (comment && !comment.startsWith('(FILE LOST) ')) {
        store.set(key, `(FILE LOST) ${comment}`);
      }
    }
  };
  era.saveGlobal = async () => {
    calls.push({ api: 'saveGlobal', args: [] });
    return persist_global();
  };
  era.loadGlobal = async () => {
    calls.push({ api: 'loadGlobal', args: [] });
    let rebuilt = false;
    if (global_sav === undefined) {
      rebuilt = true; // 文件不存在（引擎 else e=!0 分支）
    } else {
      let mismatch = false;
      // 闸门顺序逐字：先 gameCode（n.code 非 undefined 且不匹配才拦），
      // 后版本。JSON 解不开 → 重建的分支在内存代身下不可达（对象由
      // persist_global 造出，恒可读）
      if (
        global_sav.code !== undefined &&
        global_sav.code !== save_gate.game_code
      ) {
        mismatch = true;
        era.logger.error(
          `global.sav 所属游戏ID（${global_sav.code}）与GameBase（${save_gate.game_code}）不匹配！请检查sav文件夹！`,
        );
      } else if (
        // undefined 判空逐字——与 loadData 的 truthy 判空是两套写法，
        // version 0 在两处的去向相反（见段首「镜像要点」）
        global_sav.version === undefined ||
        global_sav.version < save_gate.allow_version
      ) {
        era.logger.error(
          `global.sav版本过低（${global_sav.version}）！已重新生成`,
        );
        rebuilt = true;
      } else {
        restore_global(global_sav);
        // Global.yml 的声明槽补 0（引擎 forEach）不镜像：global 域的读者
        // 一律 `|| 0`，缺键与 0 可观察等价（见段首「镜像要点」）
      }
      if (mismatch) {
        // 引擎逐字 `throw new Error`——裸抛无 message，装载循环按报错
        // 拒绝启动；夹具同型（先留观测记录再抛，#148 quit 先例）
        throw new Error();
      }
    }
    return rebuilt
      ? await era.resetGlobal()
      : (await list_save_files(), await era.saveGlobal());
  };
  era.resetGlobal = async () => {
    calls.push({ api: 'resetGlobal', args: [] });
    // 引擎：this.global = {code, saves:{}, version} 整份重建，
    // `Object.values(staticData.global||{}).forEach(e=>this.global[e]=0)`。
    // 夹具近似：saves 键全删（saves:{}），其余现存 global:* 变量键置 0，
    // 再把声明序号补成 0（重建后声明键一个不少）
    for (const key of [...store.keys()]) {
      if (key.startsWith('global:saves:')) {
        store.delete(key);
      } else if (key.startsWith('global:')) {
        store.set(key, 0);
      }
    }
    for (const id of declared_ids('global') ?? []) {
      store.set(`global:${id}`, 0);
    }
    await list_save_files();
    return await era.saveGlobal();
  };

  // —— 输入 ——
  // 只取值、不落 inputs_consumed：era.input 校验通过后才记录——被白名单
  // 拒收的值引擎不会回传给游戏，记进去会把「玩家试过」误当「游戏收到」
  const take_input = () => {
    if (input_queue.length === 0) {
      throw new Error(
        '测试夹具：era.input() 等待输入，但预置输入已耗尽（先用 set_inputs 预置）',
      );
    }
    return input_queue.shift();
  };
  // 引擎 system 配置（ere.config.json / yml/_fixed.json 的键，游戏代码不能
  // 改）的镜像：hideUserInput 默认 false＝回显计行、disableClear 默认 false＝
  // clear 正常清——测试翻转以覆盖 input 回显三段短路的第三段（#91 契约测试
  // 的探针旋钮）；saveFiles 默认 99＝本项目 _fixed.json 钉死的槽位数
  // （ADR-0006/#135，引擎裸默认 10）——listSaveFiles 对账的扫描上界（含 99）
  const system_config = {
    hideUserInput: false,
    disableClear: false,
    saveFiles: 99,
  };
  // 引擎 input() 回显计行的三段短路，逐字镜像（app.asar 主进程 input）：
  //   v(this.config,"system.hideUserInput") || e.hideInput || e.any
  //     || this.print(i)
  // 即普通 input() 对回显值 print → addTotalLines → +1 Row；任一短路命中
  // 则不 print。夹具只调计数器、不推条目——条目层不回显输入，再推条目
  // 会把输入边界
  // 翻倍（回显行与标记各产生一次 input 事件）。waitAnyKey 不占行的机制
  // 也在这条短路上：引擎 waitAnyKey 内部走 input({any:true})，e.any 命中
  // 第三段、回显 print 不发生——不是另一套独立实现（夹具的 waitAnyKey
  // 仍是不取输入的记录桩，见下，机制同源）。
  const input_echo_adds_row = (config) =>
    !system_config.hideUserInput && !config?.hideInput && !config?.any;
  // 引擎 input() 回传前的数值归一（#151/G6），模块 64 逐字：
  //   getNumber(e){const t=Number(e);return isNaN(t)?e:t}
  // —— Number(val) 可解析则转数值，NaN 则原样返回。模块 176 的回传路径
  // `const i=y(n.val)`：归一发生在 resolve 之前，引擎还会把归一后的值
  // print 出去（回显行，golden 样本里光秃秃的 199/99 行）。渲染层回包的
  // val 恒字符串，普通 input() 回给游戏的几乎总是数值。Number 语义边界
  // （test/fixture.test.js 逐条钉住）：空串与 null 都归一成 0（最反直觉
  // 的一条）、非数字串原样、前后空白照样解析、部分数字的串不截断。
  // 归一只在白名单校验之后发生——引擎渲染层 returnFromButton 校验的就是
  // 原始 val（#130 段）。回显的条目层仍不推（设计结论）：print 的归一后值
  // 在夹具只计行（上方回显计数），条目层不回显输入，勿在此补。
  const get_number = (val) => {
    const num = Number(val);
    return isNaN(num) ? val : num;
  };
  era.input = async (config) => {
    // 重叠检测的窗口先行（#557）：上一次等待没完成就到这，是漏写 await 的
    // 形式，当场抛；窗口未清前不消费预置输入
    begin_wait('input');
    let result;
    try {
      const value = take_input();
      // —— 按钮白名单校验（#130）：镜像引擎渲染层 returnFromButton 的拒收 ——
      // 引擎（app.vue，两处逐字）：useRule 默认开（safeUndefinedCheck 缺省
      // true）；config.rule（字符串）先把合法集合换成 RegExp（showInput），
      // 判断 !rule.test(val.toString())，文案「输入不合法！输入规范：…」；
      // 数组分支（按钮快捷键）非空才设限，判断 rule.indexOf(Number(val))
      // === -1，文案「输入不合法！请输入以下值之一：a, b, c」——拒收即弹
      // 错且**不回传**，游戏逻辑拿不到该值。夹具同款抛错：喂进引擎永远不会
      // 送达的输入（如 #129 的 [109]、PR #53 的 [100]）当场红，不再靠人开
      // 引擎发现。集合为空（本轮没打印过按钮）＝自由输入不设限——引擎对
      // 取名等场景的原生出口（dev-guides/05-interaction.md），不是豁免通道
      if (config?.useRule !== false) {
        if (config?.rule) {
          if (!new RegExp(`^${config.rule}$`).test(String(value))) {
            throw new Error(
              `测试夹具：输入不合法！输入规范：${config.rule}（era.input() 的 config.rule 校验，引擎同款）`,
            );
          }
        } else if (
          input_rules.length > 0 &&
          !input_rules.includes(Number(value))
        ) {
          throw new Error(
            `测试夹具：输入不合法！请输入以下值之一：${input_rules.join(', ')}（era.input() 只接受本轮已打印按钮的快捷键；本轮＝上一次输入之后，引擎同款校验）`,
          );
        }
      }
      // 引擎：任何一次成功回传都把 rule 清空（returnFromButton 成功路径的
      // rule=[]）——上一轮按钮对下一次 input 不再有约束力。inputs_consumed
      // 也在此刻记录：校验通过＝游戏真的收到了这个值
      input_rules.length = 0;
      // 归一后的值才是游戏真收到的（引擎 resolve 的是 i＝getNumber(val)）：
      // 记录与回传都用它
      result = get_number(value);
      inputs_consumed.push({ api: 'input', value: result });
      if (input_echo_adds_row(config)) {
        total_rows += 1; // this.print(回显值)：+1 Row
        allow_wait = true; // 回显经 print → addTotalLines：同样置位（逐字）
      }
      // 玩家按下了键：回显行（若计行）及其之前全部已确认。取值在回显计数
      // 之后——回显本身不算未读，未读从下一次新输出开始
      confirmed_row_count = total_rows;
    } catch (err) {
      // 校验/耗尽抛错是给调用方的真实错误，不能把重叠窗口留在那，让后续
      // 等待看到连锁的「重叠」报错（#557）
      pending_wait = null;
      throw err;
    }
    await settle_wait();
    return result;
  };
  // 引擎 waitAnyKey(e) 的逐字镜像：((allowWait || e) && (allowWait = !1,
  // await input({any:true})))——有输出（或强制 e）才等键、等待即消费清零。
  // 「等待」在本桩里的可观测面：waited=true 时记 inputs_consumed 一条
  // {api:'waitAnyKey'}（与既有取证兼容），全部调用（含跳过的）进 waits
  // 观测记录。不取输入队列（既定桩策略）；不占 Row（input({any:true}) 的
  // e.any 命中回显短路，见上方注释）。真等的重叠窗口自 #557 起：引擎条件式
  // 短路（没等）不占窗口，等了才占——clear 的内部强制等键走的就是这里的
  // 窗口，外层 clear 不另设标记，自己套自己不算重叠。
  era.waitAnyKey = async (force) => {
    const waited = allow_wait || Boolean(force);
    allow_wait = false;
    waits.push({
      waited,
      rows_at_wait: total_rows,
      forced: Boolean(force),
      via: 'explicit',
    });
    if (!waited) {
      return undefined; // 引擎条件式短路：没等，没有等待就没有窗口
    }
    begin_wait('waitAnyKey');
    // 引擎：等待＝input({any:true,useRule:false}) 真回传一次，returnFromButton
    // 成功路径同样清空 rule——waitAnyKey 之前打印的按钮不再约束后续 input
    input_rules.length = 0;
    inputs_consumed.push({ api: 'waitAnyKey' });
    // 真等＝玩家按下了一次键：等待瞬间的全部输出视为已读（未读输出检查的
    // 边界，与 rows_at_wait 同一时刻取值）
    confirmed_row_count = total_rows;
    await settle_wait();
  };

  // —— raw()：开发套件具名访问器直接读写的数据层（#902）——
  //
  // 引擎 raw()（模块 176 逐字）：`raw(){return{data:this.data,global:this.global}}`
  // ——返回的是数据层本身、不是拷贝，所以 #820 那批「改用开发套件」的具名
  // 访问器（`EraChara.get(id).cflag.level`、`era_item.x.count`）拿到的每个
  // 属性都是一次直接的属性读写，不经 era.get / era.set。夹具的数据层是平表
  // store，这里给出两个同构的活视图：`data.<表>[角色][序号]` ↔ store 的
  // `表:角色:序号`，`global[序号]` ↔ `global:序号`。视图不持副本，读写都落
  // store，因此与 era.get / era.set 看到的是同一份数据（#902 第一条验收）；
  // 地址归一在 store 那一层已经做完，按名字写、按序号从视图读得到同一个槽。
  //
  // 结构按 resetData / resetGlobal / addCharacter / beginTrain 的原文骨架
  // （引擎逐字，test/fixture-raw.test.js 驱动真 resetData 比对）：
  //   - 顶层恒有 resetData 字面量的 19 张表，外加 yml/_fixed.json 登记的扩展
  //     角色表与 yml/ 现算的扩展普通表（引擎 fillData 为每张登记表建顶层桶，
  //     前提是名字表在场；本项目登记的四张都有 yml 文件，扩展普通表连零条目
  //     的空表也建桶）。code / version 是数字，item 是四个子表（bought 初值
  //     -1，引擎字面量）；
  //   - 调教表只有 beginTrain 之后存在；source 例外，它由 resetData 预建、
  //     beginTrain 重建、endTrain 删；
  //   - 逐角色行只对 addCharacter 过的角色存在（调教表对 addCharacterForTrain
  //     过的角色），所以读没加入的角色的具名属性是 `undefined[序号]`，与引擎
  //     一样抛 TypeError（#902 第三条验收）。**视图不自动建行**：行在不在是
  //     语义，不是便利。
  //   - 值缺省只镜像 flag、扩展普通表与调教域：引擎在 resetData / loadData 之后
  //     由 fillData 把 flag 与扩展普通表的声明序号填成 0、在建表/加角色时把调教
  //     域表的声明序号填成 0，夹具按同一份声明集补（fill_data / join_train_chara
  //     / beginTrain，#977）；其余表的逐角色预设（cflag / abl / talent / base
  //     一类）仍是平表的稀疏语义——没写过就是 undefined，与 era.get 一致，
  //     游戏代码按 `|| 0` 读。比对用例因此只比结构（表与行的存在性）和写过
  //     的值，不比那些表的缺省值。
  const DATA_TABLES = [
    'abl',
    'base',
    'callname',
    'cflag',
    'code',
    'cstr',
    'equip',
    'exp',
    'flag',
    'item',
    'juel',
    'love',
    'mark',
    'maxbase',
    'no',
    'relation',
    'source',
    'talent',
    'version',
    ...yml_extended_chara_tables(),
    ...EXTENDED_NORMAL_TABLES,
  ];
  // addCharacter 逐角色建的行（方法体里的那 12 条 `this.data[表][n]={}`，外加
  // 扩展角色表的同款建桶）
  const CHARA_TABLES = [
    'abl',
    'base',
    'callname',
    'cflag',
    'cstr',
    'equip',
    'exp',
    'juel',
    'mark',
    'maxbase',
    'relation',
    'talent',
    ...yml_extended_chara_tables(),
  ];
  // beginTrain 建的表；其中带逐角色行的列在 TRAIN_CHARA_TABLES（tflag 是一维表）
  const TRAIN_TABLES = [
    'delta',
    'deltabase',
    'ex',
    'gotjuel',
    'nowex',
    'palam',
    'source',
    'stain',
    'tcvar',
    'tequip',
    'tflag',
  ];
  const TRAIN_CHARA_TABLES = [
    'delta',
    'deltabase',
    'ex',
    'gotjuel',
    'nowex',
    'palam',
    'source',
    'stain',
    'tcvar',
    'tequip',
  ];
  // item 的四个子表（resetData 字面量）；bought 是数字，其余按序号建槽
  const ITEM_TABLES = ['bought', 'hold', 'price', 'sales'];
  // resetGlobal 的顶层键：两枚盖章常量 + 存档备注表
  const GLOBAL_KEYS = ['code', 'saves', 'version'];
  // 平表里不属于 data 的命名空间：global 走 raw().global；gamebase / chara /
  // res 是引擎的静态数据（staticData）；`<表>name:<序号>` 与 `<表>keys` 是名字
  // 表（fieldNames）。callname 是数据表，虽以 name 结尾但不在其列
  const NOT_DATA_TABLES = new Set([
    'chara',
    'gamebase',
    'global',
    'res',
    'static',
  ]);

  const is_data_table = (table) =>
    table === 'callname' ||
    (!NOT_DATA_TABLES.has(table) &&
      !table.endsWith('keys') &&
      !table.endsWith('name'));

  // 平表里某个前缀下的直接子段（`abl:31:3` 在 `abl:31` 下的子段是 `3`）；
  // 根前缀只看带冒号的键——`code` 这类顶层标量由 DATA_TABLES 骨架给出
  const child_segments = (prefix) => {
    const head = prefix === '' ? '' : `${prefix}:`;
    const children = new Set();
    for (const key of store.keys()) {
      if (!key.startsWith(head)) {
        continue;
      }
      const rest = key.slice(head.length);
      const cut = rest.indexOf(':');
      if (cut >= 0) {
        children.add(rest.slice(0, cut));
      } else if (head !== '') {
        children.add(rest);
      }
    }
    return children;
  };

  // 一张表当前有哪些行：引擎的行由 addCharacter / addCharacterForTrain 建，
  // 不是「写过才有」——已加入的角色一个值都没写，行对象也在
  const table_rows = (table) => {
    if (CHARA_TABLES.includes(table)) {
      return chara_no.map(String);
    }
    if (train_open && TRAIN_CHARA_TABLES.includes(table)) {
      return [...chars_in_train].map(String);
    }
    return [];
  };

  // 一个键路径在视图里是容器（对象）还是叶子。容器性只由引擎的结构决定，
  // 不看 store 里有没有值——这正是「没加入的角色没有行」的实现处
  const is_container = (key) => {
    const segments = key.split(':');
    const [table, second] = segments;
    if (segments.length === 1) {
      // no 是数组、code / version 是数字，由调用方各自处理
      if (table === 'no' || table === 'code' || table === 'version') {
        return false;
      }
      if (table === 'source') {
        return source_present;
      }
      if (DATA_TABLES.includes(table)) {
        return true;
      }
      if (train_open && TRAIN_TABLES.includes(table)) {
        return true;
      }
      return is_data_table(table) && child_segments(table).size > 0;
    }
    if (segments.length === 2) {
      if (table === 'item') {
        return ITEM_TABLES.includes(second) && second !== 'bought';
      }
      if (table === 'global') {
        return second === 'saves'; // 引擎 global.saves 恒是对象
      }
      if (table_rows(table).includes(second)) {
        return true;
      }
    }
    return child_segments(key).size > 0;
  };

  // raw 视图的键到平表槽位的翻译：引擎的 data.item.sales / price 就是
  // itemsales / itemprice 两张表，具名访问器走 raw()、游戏侧地址走
  // era.get('itemsales:N')，不翻译会各看各的槽。
  const raw_store_key = (key) => {
    const match = /^item:(sales|price):(\d+)$/.exec(key);
    return match === null
      ? key
      : `${match[1] === 'sales' ? 'itemsales' : 'itemprice'}:${match[2]}`;
  };

  // 叶子值：store 里有什么就是什么；global 的两枚盖章常量取自 save_gate
  const raw_leaf_value = (key) =>
    store.get(raw_store_key(key)) ??
    declared_default_value(key) ??
    (key.startsWith('global:')
      ? global_constant(key.slice('global:'.length))
      : undefined);

  // create_era_fixture 返回之前不能有视图访问：make_view 的处理器引用
  // chara_no / chars_in_train / save_gate，它们在文件后半段才初始化（TDZ）
  const make_view = (prefix) => {
    const key_of = (prop) => (prefix === '' ? prop : `${prefix}:${prop}`);
    const resolve = (key) => {
      if (key === 'no') {
        return chara_no; // 引擎 data.no 是活数组（插入序，removeCharacter 同步）
      }
      const value = raw_leaf_value(key);
      return value !== undefined
        ? value
        : is_container(key)
          ? make_view(key)
          : undefined;
    };
    return new Proxy(Object.create(null), {
      get(_target, prop) {
        return typeof prop === 'symbol' ? undefined : resolve(key_of(prop));
      },
      set(_target, prop, value) {
        if (typeof prop === 'symbol') {
          return false;
        }
        const key = key_of(prop);
        if (key === 'no') {
          // 整份替换 data.no（引擎里它就是数组赋值）：就地改活数组，避免
          // 视图与 chara_no 分叉
          chara_no.length = 0;
          chara_no.push(...(Array.isArray(value) ? value : []));
          return true;
        }
        const store_key = raw_store_key(key);
        store.set(store_key, value);
        // 开发套件的具名访问器写的是数据层本身（`era_flag.money = 800` →
        // `raw().data.flag[10000] = 800`），引擎侧不经 setVar，但**那是游戏
        // 代码的写**。var_writes 是「本次调用写了哪些变量」的观测面（#903 前
        // 每条写都过 era.set，换开发套件后全走这里），不记就等于把观测面丢了。
        var_writes.push({ name: store_key, value });
        return true;
      },
      has(_target, prop) {
        return typeof prop !== 'symbol' && resolve(key_of(prop)) !== undefined;
      },
      deleteProperty(_target, prop) {
        if (typeof prop === 'symbol') {
          return false;
        }
        store.delete(raw_store_key(key_of(prop)));
        return true;
      },
      ownKeys() {
        const keys = new Set();
        if (prefix === '') {
          DATA_TABLES.forEach((table) => keys.add(table));
          if (train_open) {
            TRAIN_TABLES.forEach((table) => keys.add(table));
          }
          if (!source_present) {
            keys.delete('source');
          }
        } else if (prefix === 'item') {
          ITEM_TABLES.forEach((table) => keys.add(table));
        } else if (prefix === 'global') {
          GLOBAL_KEYS.forEach((table) => keys.add(table));
        } else if (prefix.split(':').length === 1) {
          table_rows(prefix).forEach((id) => keys.add(id));
        }
        child_segments(prefix).forEach((child) => {
          if (prefix !== '' || is_data_table(child)) {
            keys.add(child);
          }
        });
        return [...keys];
      },
      getOwnPropertyDescriptor(_target, prop) {
        if (typeof prop === 'symbol') {
          return undefined;
        }
        const value = resolve(key_of(prop));
        return value === undefined
          ? undefined
          : { value, writable: true, enumerable: true, configurable: true };
      },
    });
  };

  // resetData 里引擎直接写的三枚常量（`code` / `version` 取 GameBase、
  // `item.bought` 初值 -1）：预置进 store，视图与 era.get 由构造上看到同一份
  // 值。用例改 save_gate 不回溯这三枚——它们是 resetData 时刻的快照，引擎
  // 侧同样只在 resetData / 读档时被改写
  store.set('code', save_gate.game_code);
  store.set('version', save_gate.current_version);
  store.set('item:bought', -1);

  // resetGlobal 的声明集预置（引擎逐字 `Object.values(this.staticData.global
  // ||{}).forEach(e=>this.global[e]=0)`；loadGlobal 读成文件时是同一件事的
  // `||(…=0)` 版本）。启动链路里引擎在游戏代码跑起来之前必然走其中一条，
  // 所以 Global.yml 的声明序号在真机上一直是数字 0。夹具此前不镜像这一层，
  // 靠「五个读者都走 `|| 0`」兜着；#903 换开发套件后具名访问器改成裸读
  // `raw().global[序号]`，这层兜底没有了——不预置就读到 undefined（0 号槽
  // 语义、冒险者性别的分派都指着它）。
  for (const id of declared_ids('global') ?? []) {
    store.set(`global:${id}`, 0);
  }

  const data_view = make_view('');
  const global_view = make_view('global');
  era.raw = () => ({ data: data_view, global: global_view });

  // —— 角色：addCharacter 有专门实现，不再是只记录的空壳（issue #35）——
  //
  // 引擎语义（app.asar 的 EraApi.addCharacter）：第一步就是
  // `!!staticData.chara[源编号]` 的短路——无预设数据时返回 false、一个字段
  // 都不写、不报错。#21/#22 的验收正是被空壳夹具放过：断言只证「调了」，
  // 证不了「引擎接受了」。夹具镜像这条检查与加入动作；预设数据由用例经
  // seed_chara 提供（夹具不读 yml/——静态表正确性由 test/chara-yml.test.js
  // 直接驱动引擎代码比对，两层不重复）。
  const chara_presets = new Map(); // 源编号 → 预设对象（对应引擎 staticData.chara）
  // 角色号 → 加入时用的预设对象（双号写法下与源编号不同）：读面补预置要用它
  const chara_preset_of = new Map();
  const chara_no = []; // 已加入角色（对应引擎 data.no：先滤同号再入列）
  // 加入动作本体：两条入口共用（游戏代码的 era.addCharacter 与 resetData 的
  // 自动创建，#848）。记不记 calls 由调用方决定——引擎 resetData 内部也调
  // addCharacter，但那是引擎自己的动作，不是游戏代码的调用。
  const join_characters = (chara_ids) => {
    const results = chara_ids.map((arg) => {
      // 双参数写法 [目标号, 源数据号]；单参数两者同号
      const [target, source] = Array.isArray(arg) ? arg : [arg, arg];
      if (!chara_presets.has(source)) {
        return false; // 引擎短路：无预设数据不加
      }
      const index = chara_no.indexOf(target);
      if (index >= 0) {
        chara_no.splice(index, 1);
      }
      chara_no.push(target);
      // 引擎 addCharacter 方法体的两条赋值（app.asar，test/chara-yml.test.js
      // 用引擎真方法比对锁定）：callname[id][-1] = 预设 name、
      // [id][-2] = 预设 callname ?? name。游戏代码读 callname:${id}:-1/-2
      // 由此取值（#5 决议：SAVESTR/CSTR 的名字承载）。直接写 store 不经
      // era.set：引擎侧这是数据层赋值、不经 setVar，var_writes 只收录游戏
      // 代码经 era.set 的写入（全量断言的写清单不被引擎内部动作混入）。
      const preset = chara_presets.get(source);
      chara_preset_of.set(target, preset);
      store.set(`callname:${target}:-1`, preset.name);
      store.set(`callname:${target}:-2`, preset.callname ?? preset.name);
      // cstr 是字符串表：引擎给 CStr.yml 的每个声明序号取预设值，
      // **缺省是空串不是 0**（`data.cstr[n][e] = …preset ?? ""`）。夹具此前
      // 一格都不写，`era.get('cstr:x:60')` 读到的 undefined 与真机的 ""
      // 在 `|| 缺省` 的读者面前同义、在 `!== undefined` 一类判断面前不同
      // （#977）。30 号在源码里读写、CStr.yml 没有登记，不预置。
      for (const field of declared_ids('cstr') ?? []) {
        store.set(`cstr:${target}:${field}`, preset.cstr?.[field] ?? '');
      }
      // 扩展表的预设同样抄到目标角色（#884 的 portcflag、#834 的 ex_talent）：
      // 引擎的 addCharacter 对登记过的扩展表逐字段赋值，双号写法抄的是源预设
      // 的值——游戏侧读「预设模板」时靠它区分角色号与预设号，角色专属的
      // EX 素质则整批由它落库（加入点不再手工写）。引擎还会给登记过、没有
      // 预设的序号填 0，夹具不造那些键（见 seed_chara 的说明）。写 store 不经
      // era.set，理由同上面两条 callname。
      for (const table of ['portcflag', 'ex_talent']) {
        for (const [field, value] of Object.entries(preset[table] ?? {})) {
          // 平表按归一后的地址落键（名字翻成序号），与 era.get/era.set 同一个
          // 口径——种子里的「预设模板」要按 portcflag:角色:2 落下才读得到
          store.set(normalize_address(`${table}:${target}:${field}`), value);
        }
      }
      return true;
    });
    return chara_ids.length === 1 ? results[0] : results;
  };
  era.addCharacter = (...chara_ids) => {
    calls.push({ api: 'addCharacter', args: chara_ids });
    return join_characters(chara_ids);
  };

  // —— 角色列表的顺序语义（#150/G4）：引擎三个 get 是键升序，容器是插入序 ——
  //
  // 引擎侧两套顺序并存，别混为一谈（app.asar 模块 176，逐字）：
  //   getAllCharacters()     = Object.keys(this.staticData.chara).map(Number)
  //   getAddedCharacters()   = Object.keys(this.data.base).map(Number)
  //   getCharactersInTrain() = Object.keys(this.data.tequip || {}).map(Number)
  // JS 对整数键的 Object.keys 恒按数值升序迭代，与插入先后无关——即非升序
  // 加入（先 31 后 0）时三个 get 都返回 [0, 31]。而 addCharacter 同时
  // `data.no.push(n)`（数组，插入序——removeCharacter 的过滤与重加入的
  // 「先滤同号再入列」都依赖它）。三个 get 读的都不是 data.no，是各自表的
  // 键：chara_no ↔ data.no、chars_in_train ↔ data.tequip 的键集合、
  // chara_presets ↔ staticData.chara 的键集合。集合恒等由对侧操作同步维护
  // （add/remove/resetData 两侧同动），夹具按「读键」镜像即排序副本；容器
  // 本体保持插入序不动。
  const by_id_ascending = (a, b) => a - b;

  // CHARANUM 的等价物：主菜单的指针钳制读它（page-main-menu.js）。
  // 返回副本，调用方改不动夹具内部状态。
  era.getAddedCharacters = () => [...chara_no].sort(by_id_ascending);

  // 引擎读静态预设表（staticData.chara）的键，与是否已加入无关——含
  // seed 过但从未 addCharacter 的源编号。此前夹具无实现，走缺省记录层
  // 恒 undefined（#150 一并补上：同一缺口的同一补法）。
  era.getAllCharacters = () => [...chara_presets.keys()].sort(by_id_ascending);

  // —— 调教 API：镜像引擎 beginTrain/endTrain 一族的数据层语义（#44）——
  // 表的生命周期逐字镜像（#152/D6，app.asar 模块 176；简报四段实现）：
  //   beginTrain(...e){this.data.tequip||(this.data.deltabase={},this.data.tequip={},
  //     this.data.tflag={},this.data.tcvar={},this.data.palam={},this.data.delta={},
  //     this.data.gotjuel={},this.data.source={},this.data.stain={},this.data.ex={},
  //     this.data.nowex={},void 0!==this.staticData.tflag&&
  //       Object.values(this.staticData.tflag).forEach(e=>this.data.tflag[e]=0)),
  //     this.addCharacterForTrain(...e)}
  //   endTrain(){this.getCharactersInTrain().forEach(e=>Object.entries(
  //     this.data.gotjuel[e]).forEach(([t,r])=>this.data.juel[e][t]+=r)),
  //     delete this.data.deltabase,delete this.data.tequip,delete this.data.tflag,
  //     delete this.data.tcvar,delete this.data.palam,delete this.data.gotjuel,
  //     delete this.data.stain,delete this.data.ex,delete this.data.nowex,
  //     delete this.data.source,delete this.data.delta}
  // 三个转换点（重建/删表/随 resetData 消失）由 delete_train_table_keys 承载，
  // train_open 与引擎「tequip 表在不在」同步：beginTrain 开、endTrain 与
  // resetData 关。结算的数值语义只镜像游戏侧不再当场做的那几步
  // （nextTurnInTrain 的 delta→palam、nowex→ex、deltabase→base 与
  // endTrain 的 gotjuel→juel，#874/#875）；per-chara 子表结构不存在——那层
  // 比对归引擎 bundle 用例（test/train-loop.test.js 的寻址锁、
  // test/juel-check.test.js 的 endTrain 结算锁）。其余部分只镜像「何时可寻址」
  // 与调用记录，让时序错误
  // （beginTrain 之前写 tflag）当场暴露、跨场残留不再掩盖「忘清 tflag」类
  // 真缺陷（夹具读旧值、引擎读 0——#152 的逃逸形式）。
  // 预置口径与引擎同源：tflag / tequip / source / stain / ex / nowex 各自按
  // yml 的声明集补缺省值（declared_ids / join_train_chara），所以「登记了
  // 一个序号」在测试里同样意味着那一格从 0 起算、而不只是真机上如此。
  //
  // join_train_chara 是引擎 addCharacterForTrain 的尾巴，逐角色补：
  //   ["tequip","tcvar","source","stain"].forEach(t => staticData[t] 在 &&
  //     Object.values(staticData[t]).forEach(r => data[t][e][r] = 0))
  //   staticData.ex 在 → ex 与 nowex 成对置 0
  // tequip 是「已入训」的判据（引擎 `e.filter(e => !this.data.tequip[e])`），
  // 已在训的角色不再重建行——重复 beginTrain / addCharacterForTrain 不冲掉
  // 装备状态。palam / delta / gotjuel / deltabase 的缺省由 nextTurnInTrain
  // 的结算段按声明集补（#874/#875/#923 在那里还原引擎的 `undefined + n`），
  // 这里不另开一路，免得同一格有两处来源。
  const join_train_chara = (id) => {
    if (chars_in_train.has(id)) {
      return;
    }
    chars_in_train.add(id);
    for (const table of ['tequip', 'tcvar', 'source', 'stain']) {
      for (const field of declared_ids(table) ?? []) {
        store.set(`${table}:${id}:${field}`, 0);
      }
    }
    // nowex 没有自己的名字表，引擎与 ex 共用 Ex.yml
    for (const field of declared_ids('ex') ?? []) {
      store.set(`ex:${id}:${field}`, 0);
      store.set(`nowex:${id}:${field}`, 0);
    }
  };

  era.beginTrain = (...chara_ids) => {
    calls.push({ api: 'beginTrain', args: chara_ids });
    if (!train_open) {
      // 引擎检查逐字：只在 tequip 表不存在时重建——同场重复 beginTrain
      // 不清 tflag（train-loop 的 beginTrain 幂等语义依赖它）
      delete_train_table_keys();
      // 重建时随表把 TFlag.yml 的声明序号补 0（上方 beginTrain 原文的
      // `staticData.tflag && …forEach(e => data.tflag[e] = 0)`）。不补的话
      // 夹具读 undefined、真机读 0，`era.get('tflag:30')` 这类 `=== 0` /
      // `!== undefined` 判据在测试里永远走另一支（#977）
      for (const field of declared_ids('tflag') ?? []) {
        store.set(`tflag:${field}`, 0);
      }
    }
    train_open = true;
    source_present = true; // beginTrain 逐字重建 source（`this.data.source={}`）
    chara_ids.forEach(join_train_chara); // 引擎末尾的 this.addCharacterForTrain(...e)
    return undefined;
  };
  era.addCharacterForTrain = (...chara_ids) => {
    calls.push({ api: 'addCharacterForTrain', args: chara_ids });
    chara_ids.forEach(join_train_chara);
    return undefined;
  };
  // beginTrain 入列序＝参数序（Set 插入序），但 get 的返回序是键升序（见
  // 上方「角色列表的顺序语义」段）；tequip 缺失时引擎 `|| {}` 缺省空表，
  // Set 空集天然同构。
  era.getCharactersInTrain = () => [...chars_in_train].sort(by_id_ascending);
  era.nextTurnInTrain = () => {
    calls.push({ api: 'nextTurnInTrain', args: [] });
    // 回合结算把 SOURCE 逐键置 0。**依据是引擎代码本身**，不是手册：
    // test/fixture.test.js 的 engine_test「引擎 nextTurnInTrain」驱动真方法，
    // 已断言 `data.source[31][7] === 0` 且键仍在（置 0 不删表）——夹具此前
    // 少了这一件，是与引擎的实打实偏离（#219 在与引擎的比对中撞出来）。
    // 游戏代码依赖它：COMF 头部的零化只覆盖各自用到的位（COMF6 等不写
    // SOURCE:0），上回合残留若不清会被下回合的共用闸再乘再转一遍。
    // 同一 engine_test 的末两条断言「只结算在训角色」——所以这里也只清
    // chars_in_train 里的（引擎侧的闸是 data.tequip，夹具的同构物是它）。
    //
    // delta → palam 也在这里结算（#874）：游戏侧不再当场写 palam、也不清
    // delta，引擎的 `palam[t] += delta[t]; delta[t] = 0` 成了唯一结算点，
    // 夹具不镜像它，所有「回合末的 palam」断言读到的就都是没结算的值。
    // 遍历按 store 里实际存在的 delta 键（引擎遍历 `Object.keys(data.delta[cid])`
    // = 声明集 + 写入时新建的键）；声明序号在引擎里由 addCharacterForTrain
    // 预置 0，未声明序号没有这一格，`undefined + n` 得 NaN——夹具按声明集
    // 还原同一个分歧，好让「ORDER 与写入点必须落在 Palam.yml 声明集内」这条
    // 约束有测试可守（#923）。
    const palam_ids = yml_declared_ids('palam') ?? new Set();
    const base_ids = yml_declared_ids('base') ?? new Set();
    for (const cid of chars_in_train) {
      const prefix = `source:${cid}:`;
      for (const key of [...store.keys()]) {
        if (key.startsWith(prefix)) {
          store.set(key, 0);
        }
      }
      const delta_prefix = `delta:${cid}:`;
      for (const key of [...store.keys()]) {
        if (!key.startsWith(delta_prefix)) {
          continue;
        }
        const palam_key = `palam:${cid}:${key.slice(delta_prefix.length)}`;
        const index = Number(key.slice(delta_prefix.length));
        const settled = store.get(palam_key);
        store.set(
          palam_key,
          (settled === undefined && palam_ids.has(index) ? 0 : settled) +
            store.get(key),
        );
        store.set(key, 0);
      }
      // deltabase → base 也在这里结算（#875）：游戏侧不再当场写 base、也不清
      // deltabase，引擎的「base += deltabase → maxbase > 0 时钳到
      // [0, maxbase] → deltabase = 0」是唯一结算点，遍历范围同样是
      // `Object.keys(data.deltabase[cid])`（声明序号由 addCharacter 预置 0，
      // 未声明序号 `undefined + n` 得 NaN——与 delta→palam 同款分歧）。
      const deltabase_prefix = `deltabase:${cid}:`;
      for (const key of [...store.keys()]) {
        if (!key.startsWith(deltabase_prefix)) {
          continue;
        }
        const index = Number(key.slice(deltabase_prefix.length));
        const base_key = `base:${cid}:${index}`;
        const before = store.get(base_key);
        let next =
          (before === undefined && base_ids.has(index) ? 0 : before) +
          store.get(key);
        const max = store.get(`maxbase:${cid}:${index}`);
        if (max > 0) {
          next = Math.max(Math.min(next, max), 0);
        }
        store.set(base_key, next);
        store.set(key, 0);
      }
    }
    return undefined;
  };
  era.endTrain = () => {
    calls.push({ api: 'endTrain', args: [] });
    // 引擎在删调教域表之前逐键把 gotjuel 加进 juel（#875）：
    // juel_check_main 只写 gotjuel（收益为正，抵消与能力提升的消费为负），
    // 这里的加算是唯一结算点。夹具不镜像它，所有「调教结束后的珠」断言读到的
    // 就都是没结算的值；清零 gotjuel 也不再由游戏侧做，双重加算无从发生。
    for (const cid of chars_in_train) {
      const prefix = `gotjuel:${cid}:`;
      for (const key of [...store.keys()]) {
        if (!key.startsWith(prefix)) {
          continue;
        }
        const juel_key = `juel:${cid}:${key.slice(prefix.length)}`;
        store.set(juel_key, (store.get(juel_key) || 0) + store.get(key));
      }
    }
    train_open = false;
    // 引擎 endTrain 的 delete 段把 source 一起删掉——它不会自动回来，下一次
    // beginTrain 或 resetData 才重建（#902 的结构比对钉住这一条）
    source_present = false;
    chars_in_train.clear();
    // 引擎删 11 张表（见上逐字）——结算数值语义不动（自陈简化），删表镜像
    delete_train_table_keys();
    return undefined;
  };

  // 引擎 resetData 整份重建 data：tequip/tflag 等调教表全部消失，
  // getCharactersInTrain 从此恒 []（D4 #150 登记的分歧在此闭合）、调教域
  // 寻址检查关闭；末尾再按 GameBase【初始角色编号】建初始角色（#848）。
  // 夹具同清 train 态与调教域键；store 里静态预置与存档
  // 数据的全面分离是 G2 锐边（docs/research/fixture-engine-gap.md），
  // 不属本工单——已加入列表之外的数据键维持既定简化。
  era.resetData = () => {
    // 与 addCharacter 同样记录：有专门实现的 API 不走缺省记录层，不显式
    // push 的话 fixture.calls 里就看不见它（用例断言「先清档」要读这里）
    calls.push({ api: 'resetData', args: [] });
    chara_no.length = 0;
    train_open = false;
    source_present = true; // resetData 字面量里 source 重新出现
    chars_in_train.clear();
    delete_train_table_keys();
    // 引擎 resetData 的第二步是 this.fillData()：声明过的 flag 补 0。
    fill_data();
    // 引擎 resetData 末尾（app.asar 逐字）：`void 0 !==
    // this.staticData.gamebase.defaultChara && this.addCharacter(...)`——
    // GameBase 声明了【初始角色编号】就按它的预设建角色，未声明一个都不建。
    // 这个建角色不经 era.addCharacter：它是引擎的方法体内部动作，不是游戏
    // 代码的调用，记进 calls 会让「标题页不得手工添加初始角色」的断言失效。
    const default_chara = store.get('gamebase')?.defaultChara;
    if (default_chara !== undefined) {
      join_characters([default_chara]);
    }
    return undefined;
  };
  // removeCharacter（DELCHARA 的引擎等价物，#44 的 EVENTEND 死亡分支用）。
  // 引擎（app.asar 模块 176，逐字）分两段清理：
  //   - filter 的幸存者分支：对每个幸存者 × 每个参数，delete
  //     relation[幸存者][参数] 与 callname[幸存者][参数]（三段键）；
  //   - 删除循环：被删者自己的整行表（maxbase/base/abl/…/callname/
  //     relation 与扩展表）。
  // 夹具平表 store 只镜像第一段：三段键的主段是幸存者、不随除名失效，
  // 残留可读而引擎下是 undefined（#149/G3），必须真删。第二段的行表键
  // （主段＝被删者，如 base:31:0）在平表下同样残留可读，但主段带着已
  // 除名的 ID、游戏代码只沿 getAddedCharacters 迭代，读不到它们；引擎侧
  // 的整行删除由 test/fixture.test.js 的引擎比对用例独立背书，不逐键清扫。
  // 方法体没有 return 语句，恒返回 undefined——#149 拆掉旧夹具发明的
  // 布尔返回值（单参返回 !includes(id)，真机上无对应物；唯一调用点
  // event-end.js 的死亡分支不取返回值）。
  era.removeCharacter = (...chara_ids) => {
    calls.push({ api: 'removeCharacter', args: chara_ids });
    const kept = chara_no.filter((id) => {
      if (chara_ids.includes(id)) {
        return false;
      }
      // 引擎幸存者分支逐字：按**参数**删（参数里出现即删，无论该 ID
      // 是否真被移出列表——与删除循环按实际移出者删是两套标准）
      for (const target of chara_ids) {
        store.delete(`relation:${id}:${target}`);
        store.delete(`callname:${id}:${target}`);
      }
      return true;
    });
    chara_no.length = 0;
    chara_no.push(...kept);
    return undefined;
  };

  // —— quit：throw 型控制流的逐字镜像（issue #148，普查报告 G5）——
  //
  // 引擎（app.asar 模块 176，逐字）：quit(){throw this.era.quit(),new Error("quit")}
  // ——逗号表达式：先发关窗 IPC，然后抛 Error("quit")。装载循环显式识别并
  // 静默放行（'quit' !== e.message && this.error(...)），即游戏脚本的整个
  // Promise 链被炸穿、QUIT 之后的所有语句（含各层调用方的后续）不可达。
  // 夹具同构：先记录调用（关窗 IPC 的观测面），再抛同 message 的 Error——
  // era.quit() 的调用点从此在测试里拿到与真机一致的控制流；拆掉 throw 就
  // 是把它降格回「恒值成功」的无害桩（普查报告第四节纪律 2 所禁的形式）。
  era.quit = () => {
    calls.push({ api: 'quit', args: [] });
    throw new Error('quit');
  };

  // —— logger：必须整对象替换。
  // 只置 version.engine 不够：SDK 自带的 logger 在 engine 非空时会自调用
  // （era-electron.js），形成无限递归
  era.logger = {
    debug: (msg) => logs.push({ level: 'debug', msg }),
    info: (msg) => logs.push({ level: 'info', msg }),
    warn: (msg, stack) => logs.push({ level: 'warn', msg, stack }),
    error: (msg, stack) => logs.push({ level: 'error', msg, stack }),
    assert: (check_val, aim_val) =>
      logs.push({ level: 'assert', msg: { check_val, aim_val } }),
  };

  // —— 其余 API 缺省处理：只记录、不抛错，保证未覆盖的调用可见且无害 ——
  const implemented = new Set([
    'print',
    'printAndWait',
    'println',
    'drawLine',
    'printButton',
    'replaceText',
    'printMultiColumns',
    'printInColRows',
    'replaceInColRows',
    'printProgress',
    'printImage',
    'printWholeImage',
    'checkImage',
    'playMusic',
    'stopMusic',
    'resumeMusic',
    'getLineCount',
    'clear',
    'get',
    'set',
    'add',
    'saveData',
    'loadData',
    'rmData',
    'saveGlobal',
    'loadGlobal',
    'resetGlobal',
    'input',
    'waitAnyKey',
    'addCharacter',
    'getAddedCharacters',
    'getAllCharacters',
    'resetData',
    'beginTrain',
    'addCharacterForTrain',
    'getCharactersInTrain',
    'nextTurnInTrain',
    'endTrain',
    'removeCharacter',
    'quit',
    // setColor 有专门实现（#843 镜像全局默认色，见输出段）
    'setColor',
    // raw() 返回数据层的活视图（#902）：夹具自己实现，不走记录层
    'raw',
  ]);
  Object.keys(era).forEach((key) => {
    if (
      typeof era[key] === 'function' &&
      // delay 自带真实实现（带 _s 标记、不经检查包装），保留不动
      key !== 'delay' &&
      !implemented.has(key)
    ) {
      era[key] = (...args) => {
        calls.push({ api: key, args });
        return undefined;
      };
    }
  });

  return {
    /** 注入了记录层的真实 SDK 对象 */
    era,
    /** 输出行记录 [{type, text, row, ...}]，含 text/br/divider/button；
     * 一次多列输出的全部格子共享同一 row 号（#68，比对看格、组件看 Row） */
    lines,
    /** 仅取文本行（type === 'text'）的纯文本，最常用的断言入口 */
    text_lines() {
      return lines.filter((line) => line.type === 'text').map((l) => l.text);
    },
    /** 全量行史（含已被 clear/replace 删掉的条目；#73 起就地重绘的取证层）。
     *  条目形状与 lines 相同；比对归一化器只读 lines，不看这里 */
    lines_history,
    /** 缺省调用记录 [{api, args}] */
    calls,
    /** 变量读记录 [{name, value}] */
    var_reads,
    /** 变量写记录 [{name, value}] */
    var_writes,
    /** 变量存储 Map，可预置状态、可直接断言（item 的槽是 `item:hold:N`） */
    store,
    /** logger 记录 [{level, msg}] */
    logs,
    /** 音乐事件记录 [{api: 'play'|'stop'|'resume', ...}]（issue #69） */
    music,
    /** 全部等待记录 [{waited, rows_at_wait, forced}]（含跳过的；显式
     *  waitAnyKey 与 printAndWait 的内部等待形状一致，#842）。rows_at_wait =
     *  调用瞬间的行数，#73 分发期可见性的直接证据 */
    waits,
    /** 每次整屏清空抹掉的未读行 [{row, type, text}]（#721）：「上一次输入
     *  之后打印、且不是输入回显」的行被整屏清空时逐条记录；换屏规则
     *（ADR-0009）下端到端测试断言为空，漏补等键的路径在此报出 */
    unread_output_clears,
    /** 引擎 allowWait 的只读观测面（#91 契约测试逐步比对用）：每一步比对
     *  {行数, allowWait}，行为本体仍在 push_row / waitAnyKey / input / clear
     *  的镜像里——这里只开观测，不开写口 */
    get allow_wait() {
      return allow_wait;
    },
    /** 引擎 isContinue（右键快进态）的代位旋钮：置 true 后非 0 的 clear
     *  在清屏前强制等键（引擎语义见 clear 处注释；默认 false = 非快进） */
    set is_continue(value) {
      is_continue = Boolean(value);
    },
    get is_continue() {
      return is_continue;
    },
    /** 已消费的输入 [{api, value?}] */
    inputs_consumed,
    /**
     * 预置一串输入，等待输入的 API 依次消费
     */
    set_inputs(...values) {
      input_queue.push(...values);
    },
    /**
     * 清空输入队列后重新预置（#120 端到端）：驱动方逐轮供输入时，上一轮
     * 未消费的条目（如仅触发轮才消费的结局询问 [0]）会残留在队头，普通
     * set_inputs 只会追加到其后、造成错位——先清再供，让每轮的输入序列
     * 恒从队头开始。返回清掉的条目数，供驱动方核对消费量
     */
    reset_inputs(...values) {
      const dropped = input_queue.length;
      input_queue.length = 0;
      input_queue.push(...values);
      return dropped;
    },
    /**
     * 替换全局 Math.random 为给定函数（#120）：ere 侧 RAND:N 的等价物
     * 散布在 turnend-settle / event-nextday / chara-init / kojo / juel-check
     * 的**事件处理器体内**，外部无参数通道（chara-init 的函数参数注入先例
     * 只适用于被显式调用的函数）；在 ere/ 开随机源缝会破坏「游戏代码零
     * 修改、不留任何测试钩子」的注入点原则（本文件头）。Math.random 是
     * JS 可变全局，在夹具层替换它是唯一不动游戏代码的随机源注入点——
     * 与 set_inputs 同属「驱动方对世界的预设」。
     *
     * 进程级副作用：必须成对调 restore_math_random()（同文件后续用例才
     * 不被污染；node --test 的文件间进程隔离管不到同文件）
     */
    override_math_random(fn) {
      Math.random = fn;
    },
    /** 恢复 override_math_random 替换前的 Math.random（幂等） */
    restore_math_random() {
      Math.random = real_math_random;
    },
    /**
     * 关闭勇者来袭（#171 / #168 结论 4，端到端的隔离开关）：把
     * #/event/enter-enemy 的 enter_enemy 导出就地替换为无操作（返回
     * 早退值 0）。阶段 1 的 ENDING_1 路径与阶段 3 的 ENDING_2 路径在同一
     * 条日循环上竞速——ENTER_ENEMY 是每日调用，勇者一旦真的生成，通关
     * 天数就从确定值变成概率问题，两条 e2e 各自隔离才能保留回归断言。
     *
     * 不用游戏内置位的理由（#168 结论 4）：FLAG:5 位 32 是调试位，
     * 至少 4 处 IF FLAG:5 & 32 是渲染检查，开了它整个迷宫的
     * 输出都变；把角色数顶到 61（触发人数上限早退）要凭空造 61 个
     * 角色，还会改变一堆按 CHARANUM 循环的结算。
     *
     * 生效前提（游戏侧零修改）：event-turnend 经**模块对象**调用
     * enter_enemy（不解构——解构会把函数固化进闭包），属性查找发生在
     * 调用时，替换导出即短路。与「SDK 是普通可变对象、可在 require 之后
     * 就地替换函数」（本文件头）同一手法；与 override_math_random 同属
     * 「驱动方对世界的预设」。替换整链短路（K_11_LILY / K_34_crazylord
     * 只被 enter_enemy 调用）。
     */
    disable_enter_enemy() {
      require('#/event/enter-enemy').enter_enemy = async () => 0;
    },
    /**
     * 预置已注册的媒体资源（对应引擎 res 注册表，注册名自动小写——与
     * eraStart 的装载行为一致）。type 取 'image'（默认）或 'audio'。
     */
    seed_res(name, type = 'image') {
      res_registry.set(String(name).toLowerCase(), type);
    },
    /**
     * 预置一条固定名（对应 `ere/data/chara-name-const.js` 的常量表）。
     *
     * 固定名表不进存档、也不再是静态表：它没有变量地址可播 store，用例只能
     * 改表本身。写入立刻对 get_fixed_chara_name 生效（查表在调用时读表）；
     * 每个夹具都重新装载 ere/ 模块（purge_ere_cache），改动不跨用例。
     */
    seed_fixed_name(id, name) {
      require('#/data/chara-name-const').LIST_CHARA_NAME[id] = name;
    },
    /**
     * 拨动道具无视模式（对应 `ere/data/noitem-const.js` 的 `NOITEM.value`）。
     *
     * 游戏里没有写点、值恒 0；用例靠它覆盖「非 0 时持有检查全部放行」那一支。
     * 与 seed_fixed_name 同理：常量表没有变量地址可播 store，只能改表本身。
     */
    seed_noitem(value) {
      require('#/data/noitem-const').NOITEM.value = value;
    },
    /** 引擎 system 配置的镜像（hideUserInput / disableClear，默认与引擎
     *  一致为 false）：置 true 后 input 回显不计 Row / clear 整体无操作，
     *  覆盖两条引擎短路的对应段，见「输入」段与 clear 处注释 */
    system_config,
    /** 存档闸门旋钮（#137/#147）：current_version = saveData/saveGlobal 盖章
     *  的版本、allow_version = 【最低支持版本】（loadData/loadGlobal 的拒读
     *  下限，两处判空写法不同——loadData truthy、loadGlobal undefined，见
     *  global 系存档段注释）、game_code = 【游戏标识】（loadGlobal 的不匹配
     *  即 throw）。默认 1/1/931060（GameBase.yml 当前值）。造「旧版本存档」：
     *  先降 current_version 再 saveData，或 saveData 后改 record（不推荐）；
     *  造「异游戏 global.sav」：saveGlobal 后改 game_code 再 loadGlobal */
    save_gate,
    /**
     * 预置角色预设数据（对应引擎 staticData.chara[id]），addCharacter 检查放行。
     *
     * 预设里缺 portcflag 段时补一条「预设模板 = 该预设号」（#884）：真实角色
     * 文件每张预设都带这一行，夹具的种子是它们的简化替身，缺了它加入的角色
     * 就读不到自己的预设号。用例要种子预设与角色号不一致时显式给
     * `portcflag: { 预设模板: N }`（双号加入的后代就是这么来的）。
     *
     * `ex_talent` 段（#834）按引擎的 addCharacter 抄进目标角色：角色专属的
     * EX 素质由它落库，加入点不再写。引擎另会把登记过、没有预设的序号填 0，
     * 夹具不造那些键——游戏侧一律真值判断，0 与未落键同结论。
     */
    seed_chara(chara_id, preset) {
      chara_presets.set(chara_id, {
        ...preset,
        portcflag: { 预设模板: chara_id, ...preset.portcflag },
      });
    },
    /** 已加入的角色（对应引擎 data.no）；无预设的 addCharacter 不会进这里 */
    chara_no,
    /** 经 '#/' 加载游戏模块，与引擎的加载路径一致 */
    load_module(name) {
      return require(`#/${name}`);
    },
    /**
     * 战斗状态的一列（#883：`ere/system/dungeon/battle-state.js`）。
     *
     * 它是模块级普通对象，不经引擎变量表、不进存档，所以没有 store 地址可
     * 播种——用例按字段名直接写：`fixture.battle('DEFENSE_1').count = 7`。
     * 列名取 `BATTLE_COLUMN` 的键（也接受列号），写错的列名当场报错，免得
     * 悄悄读到越界列的全 0 对象上。新建夹具会重新装载 ere/ 模块
     * （`purge_ere_cache`），六列都是全 0，相当于新进程。
     */
    battle(column) {
      const {
        BATTLE_COLUMN,
        battle_column,
      } = require('#/system/dungeon/battle-state');
      if (typeof column !== 'string') {
        return battle_column(column);
      }
      const index = BATTLE_COLUMN[column];
      if (index === undefined) {
        throw new Error(`战斗状态没有列名 ${column}`);
      }
      return battle_column(index);
    },
  };
}

module.exports = { create_era_fixture };
