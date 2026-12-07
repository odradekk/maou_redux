/**
 * @file 处刑改写：批量处刑与自动处刑（issue #543，阶段 6 S2）。
 *
 * 两个玩家入口接在本文件：主菜单 [103]（page/page-shop.js 的 usershop，
 * 批量处刑入口）与 EVENTTURNEND 的
 * FLAG:5 位 3 开关（system/turnend-settle.js，设置页 [3] 勇者自动处刑）。
 * 处刑本体（BANISHMENT/PUBLIC_EXECUTION/GROTESQUE/MUSEUM 与公共结算）是
 * #348 落的真身，本文件只做入口、批量循环与三处内联分支（肉便器/士兵化/
 * 固定示众/释放），下游直接复用不重写。
 *
 * 同族异版：处刑入口另有一份逐人实现（ere/event/event-execution.js，
 * 旧 EXUCUTION 的保真移植）。两版的处分分支有意保留的行为差异——录像
 * 书架写入、释放分支的金钱与好感度、肉便器段的人称与 C 敏感文案——逐条
 * 列在 test/event-execution-variant-diff.test.js 里并两侧各自断言；差异是
 * 内容不是噪音，不要按「合并重复实现」处理。
 *
 * 移植说明（有意偏离，均注明依据）：
 *   - CLEARLINE 局部重绘与补行排版不镜像（ere 控制台是滚动视图，翻页走
 *     整屏重绘——page-select-target.js 的同款先例）；
 *     `CUSTOMDRAWLINE =` 只画一条线、随即被 `CLEARLINE LINECOUNT`
 *     清掉，同样不镜像；其余行是普通 `DRAWLINE`，用默认线型
 *     （`isSolid` 只对 `CUSTOMDRAWLINE` 那一类，本屏不出现）；
 *     `,N,LEFT/RIGHT` 列宽
 *     填充不复刻（按钮正文被引擎折叠连续空白，PR #30/#53 同款）；
 *   - 列表行渲染为按钮（纯文本 + INPUT 实机点不动——PR #53 通则），
 *     快捷键沿用既有编号 = 角色 ID；[SP]（青）与【处刑认可】（红）的
 *     SETCOLOR 不复刻——按钮无法只染标签本身，整按钮染色会曲解原意
 *     （page-select-target.js 沦陷标签的同款结论）；由此引擎只回传
 *     已打印编号，「键入未显示编号也能切换标签」的隐藏通道不可达；
 *   - 快捷键 = 角色 ID 的列表行与固定编号的 [121]/[1999]-[2001] 同屏：
 *     后代 ID 必须落在固定编号之上才不撞号（chara-pregnancy.js 的
 *     FIRST_CHILD_ID = 100000，issue #560 的结论；静态检查见
 *     test/child-id-collision.test.js）；
 *   - 列表显示条件读 EX_FLAG:9000 位 1，与 [101] 水晶球开关的
 *     位 2 不同位：被隐藏的是带 EX_TALENT:1 的角色
 *     （`!EX_TALENT:1 || (EX_TALENT:2 && 位 1)`），位 1 是 MOD_SWITCH 的
 *     打工开关，MOD 判死不移植后恒 0（#540 范围决定 2），所以带
 *     EX_TALENT:1 的角色一律不可见——按原样读写、不拆分（该位在无
 *     MOD 时同样恒 0）；
 *   - 删除角色后「COUNT = 1; TARGET = 0」的重扫依赖删除的序号
 *     重排（每删一人，当轮末位角色被跳过一次）；ere 是稳定角色 ID（#21
 *     扁平化），重扫等价为「从头再扫一遍剩余角色」——序号重排的跳位是
 *     那处旧缺陷的副作用，不扩散（event-execution-common.js 对双重删除
 *     的同款结论）。求饶/受限播报在重扫中重复出现，属既有行为；
 *   - 士兵化与固定示众不清处刑标签，下轮扫描以「已经士兵化
 *     了」播报跳过——按原样保留；
 *   - 博物馆入口的取消分支条件（`;ELSEIF RESULT == 100`）被注释：
 *     两行仍属上面那条 `ELSEIF RESULT >= 10 && RESULT != 100` 的分支
 *     体，而该体第一条就是 `GOTO INPUT_LOOP`，故取消体不可达；0-9 与隐藏的
 *     100 按「假条件落到 ENDIF 之后」执行，处理体可达
 *     ——ere 的 museum（#347）按处理体实现，与之一致，本文件直接复用（该
 *     取消分支的登记结论原先说反了，已订正）；
 *   - NO_PAGE 是函数静态变量：`JUMP 批量处刑` 只重执行开头三行，只显式
 *     重置 处刑中/可处刑，NO_PAGE 不在其中，故翻页位置跨重启与跨
 *     调用都保留（模块级 no_page）；可处刑的清零点在进入函数处，进入函数
 *     与 JUMP 都重置、`GOTO 处刑介面` 不清，故落在 restart 循环内的局部量；
 *   - `PRINTLC` 是「左对齐打印」，**不换行**（旧引擎
 *     PRINTC 系的例子：连续 `PRINTLC` 打在同一行，只在排满 PRINTCPERLINE
 *     列时自动换行；技能指南 print-system.md 那句「PRINTLC 还会换行」是错的
 *     ——勘误与正确语义见 CONTEXT.md「输出 API 的排版与对齐」，#562）。故
 *     下一行的 `PRINTL` 只收 [121] 那一行、再下一行才是一个空行；
 *     不显示 [121] 时那两个空行。ere 的 `printButton` 自成一行，
 *     等价于两行合并——于是显示 [121] 时按钮后只 `println` 一次；
 *   - 处刑会话的四个口上通道（处分方式 / 展品号 / 处分号）是显式实参，
 *     不再借 TFLAG:16/500/510/530。EraElectron 的 tflag 桶只在
 *     beginTrain/endTrain 之间存在，调教外二段寻址落「key error in
 *     getter/setter」——原实现为此在整段会话外面开调教窗口；现在编号
 *     直接进口上的实参，商店上下文没有调教窗口也能跑。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tstr = require('#/era-utils/era-tstr');
const era_videoarchive = require('#/era-utils/era-videoarchive');

/**
 * 批量处刑的固定键：停止 [100]（处刑介面）、选择处刑方式 [121]、
 * 名单页脚上一页 [2000] / 结束 [1999] / 下一页 [2001]。
 */
const BATCH_STOP_KEY = 100;
const BATCH_VIDEO_KEY = 101;
const BATCH_METHOD_KEY = 121;
const BATCH_PREV_KEY = 2000;
const BATCH_END_KEY = 1999;
const BATCH_NEXT_KEY = 2001;
const { exucution_koujo } = require('#/kojo/kojo-system');
const {
  video_maturo,
  video_maturo2,
} = require('#/system/stronghold/sell-video');
const { get_job_name } = require('#/page/page-select-target');
const { banishment } = require('#/event/event-banishment');
const {
  apply_prestige,
  archive_slot_of,
  dispose_character,
  release_equipment,
  she,
} = require('#/event/event-execution-common');
const { grotesque } = require('#/event/event-grotesque');
const { museum } = require('#/event/event-museum');
const { public_execution } = require('#/event/event-public-execution');
const { print_button_grid } = require('#/utils/button-grid');
const era_exflag = require('#/era-utils/era-exflag');
const era_flag = require('#/era-utils/era-flag');
const { search_family } = require('#/system/chara/chara-family');
const { chara_callname } = require('#/utils/callname-utils');
const { NBSP } = require('#/utils/display-width'); // #577：对齐补位 NBSP 化
const { default_rand } = require('#/utils/numeric');

// #DIM CONST NUM_PAGE = 25
const NUM_PAGE = 25;

/**
 * no_page（#DIM 静态变量语义）：函数静态变量跨 `JUMP 批量处刑` 与跨
 * 调用都保留——函数退出之后值不会被重置，需要重置的变量要在函数开头
 * 显式初始化；JUMP 段只显式重置 处刑中/可处刑，
 * NO_PAGE 不在其中。故翻页位置在重启（收藏剃除、0-3 号取消）与再次进入
 * 处刑时都保留（按原样保留，不是遗漏）。
 */
let no_page = 0;

/** 方法界面循环的出口信号（对应两个 GOTO 目标）。 */
const DONE = Symbol('done'); // 回列表（GOTO 处刑介面）
const RESTART = Symbol('restart'); // 整界面重启（JUMP 批量处刑）

/**
 * sp_chara：特殊角色判定。定义住在判死的立绘
 * 文件里，但本体是纯素质查询、批量处刑列表要用，照式移植。
 * @param {number} cid 角色 ID
 * @returns {boolean}
 */
function sp_chara(cid) {
  return (
    [165, 167, 168, 169, 170, 171].some((id) =>
      EraChara.get(cid).talent.get(id),
    ) ||
    [4, 101, 102, 103, 104].some((id) => EraChara.get(cid).ex_talent.get(id))
  );
}

/**
 * 列表显示条件：状态 0/7；带 EX_TALENT:1 的角色默认不列出，只有
 * 同时带 EX_TALENT:2 且 EX_FLAG:9000 位 1 置位时例外（见文件头「EX_FLAG 位」节）。
 * @param {number} cid
 * @returns {boolean}
 */
function listable(cid) {
  const state = EraChara.get(cid).cflag.get(1);
  return (
    (state === 0 || state === 7) &&
    (!EraChara.get(cid).ex_talent.get(1) ||
      (EraChara.get(cid).ex_talent.get(2) &&
        (era_exflag.mod_switch_bits & 2) !== 0))
  );
}

/**
 * 一行角色：名前 / 职业 / 等级 + 标签。CFLAG:0 = 出售资格、
 * CFLAG:700 = 收藏、TALENT:254 = 魔之刻印（士兵化）、CFLAG:777 = 待处刑
 * 标签（见文件头）。
 * @param {number} cid
 * @returns {string}
 */
function roster_row(cid) {
  // LV 后的冒号照既有界面；page-select-target
  // 没有冒号是它自己的写法，不是先例
  let row = `${chara_callname(cid)} ${get_job_name(cid)} LV:${EraChara.get(cid).cflag.get(9)}`;
  if (EraChara.get(cid).cflag.get(0) > 0 && cid !== 0) row += ' [售]';
  if (EraChara.get(cid).cflag.get(700)) row += ' [☆]';
  if (EraChara.get(cid).talent.get(254)) row += ' [兵]';
  if (sp_chara(cid)) row += ' [SP]';
  if (EraChara.get(cid).cflag.get(777)) row += ' 【处刑认可】';
  return row;
}

/**
 * 角色列表：按位置开窗每页 25 行，快捷键 = 角色 ID。
 * @param {number[]} added 已加入角色（era.getAddedCharacters()）
 * @param {number} no_page 页码（0 起）
 */
function print_roster(added, no_page) {
  added.forEach((cid, position) => {
    // FOR COUNT, NO_PAGE*NUM_PAGE + 1, (NO_PAGE+1)*NUM_PAGE + 1：
    // 位置 0 是魔王（COUNT == MASTER），窗口从 1 号位起
    if (
      position < no_page * NUM_PAGE + 1 ||
      position > (no_page + 1) * NUM_PAGE
    ) {
      return;
    }
    if (cid === 0) return;
    // 已在示众台处刑剃除
    if (EraChara.get(cid).cflag.get(1) === 8) return;
    if (listable(cid)) era.printButton(roster_row(cid), cid);
  });
}

/**
 * $待处刑：找下一个带标签目标。士兵化的两类受限目标先播报
 * 后跳过（NO 17-40 = 【不受洗脑】的角色段，TALENT:254 = 已士兵化）。
 * @param {number} method 处分方式编号
 * @returns {Promise<number>} 目标角色 ID；无目标返回 -1
 */
async function next_tagged(method) {
  for (const cid of era.getAddedCharacters()) {
    // 已在示众台处刑剃除
    if (EraChara.get(cid).cflag.get(1) === 8) continue;
    if (method === 5 && EraChara.get(cid).cflag.get(777)) {
      const unbrainwashable = cid >= 17 && cid <= 40; // INRANGE(NO,17,40)
      const soldiered = EraChara.get(cid).talent.get(254) !== 0;
      if (unbrainwashable) {
        await era.printAndWait(
          `${chara_callname(cid)}拥有【不受洗脑】，无法进行士兵化洗脑。`,
        );
      }
      if (soldiered) {
        await era.printAndWait(`${chara_callname(cid)}已经士兵化了。`);
      }
      if (unbrainwashable || soldiered) continue;
    }
    if (EraChara.get(cid).cflag.get(777)) {
      era.println(); // PRINTL
      return cid;
    }
  }
  return -1;
}

/**
 * 进行处刑 的 4 号分支：做成肉便器。与旧 exucution 的同段
 * （event-execution.js 的 make_toilet）三处不同：本作改写版用 SHE(A) 代
 * 硬编码「她」、C 敏感段按扶她/男人分支阴茎文案、
 * SUISEI_STR:A 按书架槽位记标题（槽位 = 该角色在角色数组里的下标，
 * event-execution-common.js 的 archive_slot_of）。结尾接公共结算（装备
 * 回收 + 除名 + 经验），经验文案用本文件的写法。
 * @param {number} cid
 */
async function make_toilet(cid) {
  era_flag.meat_toilet_count += 1; // FLAG:83
  apply_prestige(cid); // EX_FLAG:99
  // ：FAMILY = CFLAG:A:605 → FAMILY:1 = % 10 → CALL SEARCH_FAMILY, A
  // → FAMILY:2 = RESULT。末句 `M = FAMILY:2` 省略：M 在本文件里
  // 只有这一处写、全库无读（该函数内也没再引用），赋不赋都一样
  const family_id = search_family(cid); // FAMILY:2（search_family 内部做 % 10）
  const name = chara_callname(cid);
  const prelude = EraChara.get(cid).talent.get(85)
    ? `深爱着你的${name}不知道自己为什么要被做成肉便器，不停地高叫着你的名字，请求饶恕。`
    : '';
  // PRINTFORM 与其后 PRINTFORML 是同一条显示行（PRINTFORM 不换行），
  // 其后的 PRINTFORML/PRINTL 也不等待——只有 PRINTW 等待
  era.print(
    `${prelude}但${chara_callname(0)}依然给${name}烙上了封锁所有力量的封印，`,
  );
  era.print(`被吸收了全部力量的${she(cid)}，身体变成淫靡的肉块了。`);
  era.print('作为地下城里怪物的慰问品被使用着，');
  await era.printAndWait('今后别说重新当勇者，就连看一眼阳光也不可能了吧。');

  if (EraChara.get(cid).talent.get('原种族') === 1) {
    await era.printAndWait(`精灵族的${name}在丑陋的兽人中广受好评。`);
  }
  if (
    EraChara.get(cid).abl.get(32) > 0 ||
    EraChara.get(cid).talent.get('擅用舌头')
  ) {
    await era.printAndWait(
      `${name}作为精液便器，每天都心怀欢喜地把精液喝光了。`,
    );
  }
  if (EraChara.get(cid).abl.get(33) > 0 || EraChara.get(cid).abl.get(22) > 2) {
    await era.printAndWait(
      `作为女子便器的${name}获得了很高的评价。阴部、肛门有污垢也毫不在意，老老实实地把她们舔高潮了。`,
    );
  }
  if (EraChara.get(cid).abl.get(21) > 0) {
    await era.printAndWait(
      `沐浴在骂声中的${name}腿间开始湿润，脸上浮现起恍惚的笑容。`,
    );
  }
  if (EraChara.get(cid).abl.get(17) > 0) {
    await era.printAndWait(
      `${name}在地下城的大街上展露痴态。不管是不是怪物，对所有路过的客人，均热情献媚。`,
    );
  }
  if (EraChara.get(cid).abl.get(16) > 0) {
    await era.printAndWait(
      `完全崩坏了的${name}连自我都失去了，只有在侍奉肉棒时能感觉到喜悦。`,
    );
  }
  if (EraChara.get(cid).abl.get(2) > 3) {
    await era.printAndWait(
      `被数之不尽的阴茎抽插，${name}的私处完全扩张，失去弹性了。最近的对象，全是巨魔和马这样有巨根的。`,
    );
  }
  if (EraChara.get(cid).abl.get(3) > 3) {
    await era.printAndWait(
      `已经算不上是性器官，${name}的肛门，被极限扩张，关都关不上了。可是哪怕这样，只要有肉棒在直肠射精，${she(cid)}还是兴奋得快疯了似得。`,
    );
  }
  if (EraChara.get(cid).talent.get(85)) {
    await era.printAndWait(`${name}把所有的阴茎都幻想成深爱的你的阴茎的模样。`);
  }
  if (EraChara.get(cid).talent.get(104) || EraChara.get(cid).talent.get(232)) {
    await era.printAndWait(
      `${name}对被什么东西插入并不在意，用卑微的话语哀求着打种。`,
    );
  }
  if (EraChara.get(cid).talent.get(106) || EraChara.get(cid).talent.get(233)) {
    await era.printAndWait(
      `${name}的肛门特别有感觉，恶魔们特意把${she(cid)}的肛门改造成能怀孕的样子。`,
    );
  }
  if (EraChara.get(cid).talent.get(102) || EraChara.get(cid).talent.get(230)) {
    if (
      EraChara.get(cid).talent.get(121) ||
      EraChara.get(cid).talent.get(122)
    ) {
      await era.printAndWait(
        `${name}的阴茎膨胀了起来，一鞭子下去，${she(cid)}就精液四射，口水横流地绝顶了。`,
      );
    } else {
      await era.printAndWait(
        `${name}的阴蒂又大又肿，一鞭子下去，${she(cid)}就爱液四射，口水横流地绝顶了。`,
      );
    }
  }
  if (EraChara.get(cid).talent.get(108) || EraChara.get(cid).talent.get(231)) {
    await era.printAndWait(
      `${name}的乳头被恶魔们改造过，现在可以插入乳头里性交了。`,
    );
  }
  if (EraChara.get(cid).talent.get(241) || EraChara.get(cid).talent.get(250)) {
    await era.printAndWait(
      `有魔力的${name}，头部完全被头罩包裹，强制地被削弱了魔力。`,
    );
  }
  if (EraChara.get(cid).talent.get(242)) {
    await era.printAndWait(
      `有神圣之力的${name}，被恶魔们强制肛交了无数次，完全堕落为恶魔的力量了。`,
    );
  }
  if (EraChara.get(cid).talent.get(121) && era_flag.meat_toilet_count >= 2) {
    const penis = EraChara.get(cid).talent.get(318);
    if (penis === 1) {
      era.print(`扶她巨根的${name}被改造成更大的阴茎，`);
      await era.printAndWait('奉命去侵犯其它的肉便器了。');
    } else if (penis === 2) {
      era.print(`扶她短小包茎的${name}为了发泄性欲压在其它肉便器身上。`);
      await era.printAndWait('但即使激烈地摆动腰身，也无法令对方满足。');
    } else if (penis === 3) {
      era.print(`扶她包茎的${name}哪怕洗澡，也不剥开包皮清洗里面的污垢。`);
      await era.printAndWait('而是让其它肉便器用口服侍清洁。');
    } else {
      era.print(`扶她的${name}积极地侵犯着其它肉便器，`);
      await era.printAndWait('巨大的阴囊生产了大量的精液，射到周围都是。');
    }
  }
  const charm_lines = {
    12: '作为魅力点的美乳，现在变成一堆丑陋膨胀的肉块了。',
    14: '作为魅力点的臀部曲线，现在变成一团下流膨胀的肉块了。',
    21: '作为魅力点的性器，现在正变成奇怪的肉块。',
    22: '作为魅力点的光泽的头发，现在完全褪色了。',
    23: '作为魅力点的大屁股，现在变成了充满下流气息的成熟桃子。',
  };
  const charm_line = charm_lines[EraChara.get(cid).talent.get(312)];
  if (charm_line) await era.printAndWait(charm_line);
  // 的后半截 `TALENT:317 == 11` 没写角色下标、读的是 TARGET；此处写
  // ${cid} —— 进入本分支前 TARGET 已设为该角色、之后到本行没有任何 TARGET 写入点（该分支
  // 全段无 TARGET），两者等价
  if (
    EraChara.get(cid).talent.get(317) === 4 ||
    EraChara.get(cid).talent.get(317) === 11
  ) {
    await era.printAndWait(
      `${name}双眼空虚，在重复着谁的名字。也许正在妄想和爱人拥抱吧。`,
    );
  }
  await era.printAndWait(`现在的肉便器数量：${era_flag.meat_toilet_count}`); // PRINTFORMW
  const title = `肉便器${name}`;
  if (family_id >= 0) EraChara.get(family_id).cstr.set(5, title);
  era_tstr.set(30, title);
  era_videoarchive.set(archive_slot_of(cid), title); // SUISEI_STR:A
  video_maturo(cid);
  return dispose_character(cid, {
    experience_message: (experience) =>
      `《封印吸收了力量，使你获得了${experience}的经验值！》`,
  });
}

/**
 * 5 号分支：士兵化。与旧 exucution 的差异：意识残存句改写、
 * 战力变化带具体数值、可迎击播报、SUISEI_STR 按槽位记标题。不除名（GOTO
 * LABEL_EXIT，公共结算被跳过）。
 * @param {number} cid
 */
async function keep_as_soldier(cid) {
  const name = chara_callname(cid);
  EraChara.get(cid).talent.set(254, 1); // TALENT:254
  era.print(`在${name}的身体上刻上了服从的刻印，`);
  await era.printAndWait(
    '只残留一点点的意识和记忆，随时可以下命令去把勇者杀光。',
  );
  EraChara.get(cid).cflag.set(
    13,
    Math.trunc(EraChara.get(cid).cflag.get(13) / 2),
  );
  EraChara.get(cid).cflag.set(
    14,
    Math.trunc(EraChara.get(cid).cflag.get(14) / 2),
  );
  era.print(
    `法术的副作用导致其战斗力下降了！攻击变成${EraChara.get(cid).cflag.get(13)}，防御变成${EraChara.get(cid).cflag.get(14)}`,
  );
  era.print(`${name}可以于迎击名单中派遣出场了！`);
  const title = `魔王傀儡${name}`;
  EraChara.get(cid).cstr.set(30, title); // CSTR:30（无下标 = TARGET）
  era_tstr.set(30, title);
  era_videoarchive.set(archive_slot_of(cid), title); // SUISEI_STR:A
  video_maturo2(cid);
}

/**
 * 6 号分支：固定示众。CFLAG:1 = 8，之后不再列入任何扫描。
 * @param {number} cid
 */
async function keep_on_display(cid) {
  const name = chara_callname(cid);
  EraChara.get(cid).cflag.set(1, 8);
  era.print(`把${name}的屁股抬高，扣在固定的枷锁上，`);
  await era.printAndWait('任由怪物们发泄性欲，');
  if (EraChara.get(cid).talent.get(9) === 1) {
    await era.printAndWait('被玩坏了的奴隶，什么都意识不到，在痴笑着。');
  } else if (EraChara.get(cid).talent.get(76) === 1) {
    await era.printAndWait('淫乱的奴隶，不如说，正在享受现在的样子。');
  } else {
    await era.printAndWait('悲哀的奴隶，对今后将发生的制裁害怕极了。');
  }
  const title = `魔族公厕${name}`;
  EraChara.get(cid).cstr.set(30, title);
  era_tstr.set(30, title);
  era_videoarchive.set(archive_slot_of(cid), title); // SUISEI_STR:A
  video_maturo2(cid);
}

/**
 * 7 号分支：消除记忆后释放。没收所持金、复位冒险状态、夹持
 * 善恶/好感、清处刑标签；不除名。
 * @param {number} cid
 */
async function release_without_memory(cid) {
  const name = chara_callname(cid);
  const money = EraChara.get(cid).cflag.get(580); // CFLAG:580
  await era.printAndWait(
    `将${name}身上${money}的金钱掏空之后，并清除所有地下城的记忆丢出去了。`,
  );
  await era.printAndWait(`昏昏沉沉的${name}醒来之后，再次开始了冒险……`);
  era_flag.money += money; // MONEY
  era_exflag.legit_money += money; // EX_FLAG:4444
  EraChara.get(cid).cflag.set(580, 0);
  // 侵入阶层・侵攻度・侵攻中・再起点
  EraChara.get(cid).cflag.set(501, 1);
  EraChara.get(cid).cflag.set(502, 0);
  EraChara.get(cid).cflag.set(1, 2);
  EraChara.get(cid).cflag.set(508, 3);
  if (EraChara.get(cid).cflag.get(151) < -50)
    EraChara.get(cid).cflag.set(151, -50);
  if (EraChara.get(cid).cflag.get(2) > 20) EraChara.get(cid).cflag.set(2, 20);
  EraChara.get(cid).cflag.set(777, 0); // 去除处刑标签
}

/**
 * 进行处刑：对单个目标执行当前处分。口上先于分发，处分方式编号作为实参
 * 传入；0-3 号的下游各自完成除名，取消（输入 100）时下游返回 -1 并跳回
 * 批量处刑——本函数以 restart 信号回传。
 * @param {number} cid 目标
 * @param {number} method 处分方式编号
 * @param {Function} rand_n 随机源
 * @returns {Promise<boolean>} true = 取消，整界面重启
 */
async function execute_one(cid, method, rand_n) {
  // TARGET = A
  era_flag.target = cid;
  await exucution_koujo(cid, method); // TRYCALLFORM EXUCUTION_KOUJO_K{N}

  const name = chara_callname(cid);
  if (method === 0) {
    era.print(`${chara_callname(0)}把${name}从地下城里永久驱逐了。`);
    return (await banishment(cid, rand_n)) === -1;
  }
  if (method === 1) {
    era.print(`${chara_callname(0)}把${name}公开处刑了。`);
    return (await public_execution(cid, rand_n)) === -1;
  }
  if (method === 2) {
    await era.printAndWait(`${name}被带到了工作室……`);
    await museum(cid, rand_n);
    return false;
  }
  if (method === 3) {
    era.print(`${chara_callname(0)}决定让${name}品尝真正的痛苦…`);
    await era.printAndWait('　　　　　　　　　　< ※ 注 意 ！ ※ >');
    await era.printAndWait('（之后将发生非常黄暴的事！！）');
    return (await grotesque(cid)) === -1;
  }
  if (method === 4) {
    await make_toilet(cid);
  } else if (method === 5) {
    await keep_as_soldier(cid);
  } else if (method === 6) {
    await keep_on_display(cid);
  } else if (method === 7) {
    await release_without_memory(cid);
  }
  return false;
}

/**
 * $处刑介面2：选择处分方式并批量执行带标签目标。
 * @param {Function} rand_n 随机源
 * @returns {Promise<symbol>} DONE 回列表 / RESTART 整界面重启
 */
async function method_screen(rand_n) {
  for (;;) {
    era.drawLine(); // 段的 DRAWLINE（默认线型）
    era.print([
      { content: '注意：以下0～4项的处刑' },
      { content: '会让人物永远从列表中消失', color: '#ffff33' },
      { content: '（但可获得勋章或经验）' },
    ]);
    era.print(`${NBSP.repeat(6)}开启水晶球的话，则可记录0～6项的处刑影像`);
    era.drawLine(); // 段的 DRAWLINE（默认线型）
    [
      '流放出地下城',
      '公开处刑',
      '博物馆展品',
      '施行猎奇向处刑',
      '做成肉便器',
      '士兵化：让不可迎击的奴隶变成可迎击',
      '固定示众：将奴隶绑在示众台上，任怪物凌辱',
      '消除记忆后释放：此项可没收此奴隶身上所有的现金',
    ].forEach((label, index) => {
      era.printButton(label, index);
    });
    era.println(); // PRINTL
    era.printButton('停止', BATCH_STOP_KEY);
    era.printButton(
      `水晶球记录：${(era_exflag.mod_switch_bits & 4) !== 0 ? '开' : '关'}`,
      BATCH_VIDEO_KEY,
      {
        color: (era_exflag.mod_switch_bits & 4) !== 0 ? '#ffffff' : '#646464',
      },
    );

    const choice = await era.input(); // INPUT
    if (choice >= 0 && choice <= 7) {
      // CASE 0 TO 7：处刑中 = 1；处分方式 = RESULT
      const method = choice;
      for (;;) {
        const cid = await next_tagged(method); // $待处刑
        if (cid < 0) break;
        if (await execute_one(cid, method, rand_n)) return RESTART;
      }
      return DONE; // 处刑中 = 0；GOTO 处刑介面
    }
    if (choice === BATCH_STOP_KEY) return DONE; // CASE 100 → GOTO 处刑介面
    if (choice === BATCH_VIDEO_KEY) {
      era_exflag.mod_switch_bits ^= 4; // INVERTBIT EX_FLAG:9000,2
      continue; // GOTO 处刑介面2
    }
    return DONE; // CASEELSE → GOTO 处刑介面
  }
}

/**
 * @批量处刑：复选处刑对象的主菜单入口。处分方式编号作为实参传给口上，
 * 不再借调教窗口提供 tflag。
 * @param {Function} [rand_n] 随机源（透传给 0-4 号下游）
 * @returns {Promise<number>} 0（[1999] 結束处刑 = BEGIN SHOP 的等价物）
 */
async function batch_execution(rand_n = default_rand) {
  restart: for (;;) {
    // 可处刑：清零点在进入函数与 `JUMP 批量处刑`
    // （重执行）时都会跑到这里重置；`GOTO 处刑介面`（翻页、切换
    // 标签、[101] 重绘）不重跑，所以本次调用中一旦有非收藏目标带过标签，
    // [121] 就一直显示到整界面重启为止。与跨调用保留的 NO_PAGE（
    // 见模块顶部）不同，它每次进入函数都回到 0，故按函数局部量处理。
    let executable = false; // 可处刑 = 0
    screen: for (;;) {
      // $处刑介面
      const added = era.getAddedCharacters();
      const charanum = added.length; // CHARANUM
      // CUSTOMDRAWLINE 画的那条线立刻被 CLEARLINE 清掉，不镜像
      if (
        era_flag.exhibit_count < 20 && // FLAG:84
        era_flag.day_count < 60 && // DAY
        !EraChara.get(0).talent.get(329) // TALENT:MASTER:329【造型王】
      ) {
        era.print(
          `<${60 - era_flag.day_count}天以内再展出${20 - era_flag.exhibit_count}名勇者到博物馆将解锁实绩！>`,
        );
      }
      era.println(); // PRINTL
      era.drawLine(); // 段的 DRAWLINE（默认线型）
      era.print('请选出处刑对象(可复选)');
      era.print(
        '标签：[售]可卖出\u00A0\u00A0[☆]收藏中\u00A0\u00A0[兵]已士兵化\u00A0\u00A0[SP]特殊角色',
      );
      era.drawLine(); // 段的 DRAWLINE（默认线型）
      print_roster(added, no_page);
      era.drawLine();

      // 收藏目标带标签 → 播报 + 剃除 + JUMP 批量处刑
      for (const cid of added) {
        if (EraChara.get(cid).cflag.get(1) === 8) continue;
        if (
          EraChara.get(cid).cflag.get(777) &&
          EraChara.get(cid).cflag.get(700)
        ) {
          await era.printAndWait(
            '有 [☆]收藏 的目标被选中，自动剃除处刑标签，若要处刑请先取消收藏',
          );
          EraChara.get(cid).cflag.set(777, 0);
          continue restart;
        }
        if (EraChara.get(cid).cflag.get(777)) executable = true;
      }
      // 首个 PRINTLC 不换行（左对齐打印），其后的 PRINTL 只收它
      // 那一行、再后一行才是一个空行；`printButton` 自成一行（等价前两
      // 行合并），故显示 [121] 时按钮后只补一个空行；不显示时
      // 两个 PRINTL 都落成空行，随后是三个页导航按钮
      if (executable) {
        era.printButton('选择处刑方式', BATCH_METHOD_KEY); // 有可处刑目标时才显示
        era.println(); // PRINTL
      } else {
        era.println(); // PRINTL
        era.println(); // PRINTL
      }
      print_button_grid(
        [
          [BATCH_PREV_KEY, '上一页'],
          [BATCH_END_KEY, '结束处刑'], // 原文「結束处刑」
          [BATCH_NEXT_KEY, '下一页'],
        ],
        3,
      );

      const result = await era.input(); // INPUT
      if (result === BATCH_PREV_KEY) {
        // 上一页：页首不再退
        if (no_page > 0) no_page -= 1;
        continue screen;
      }
      if (result === BATCH_NEXT_KEY) {
        // 下一页：(NO_PAGE+1)*NUM_PAGE <= CHARANUM 才进
        if ((no_page + 1) * NUM_PAGE <= charanum) no_page += 1;
        continue screen;
      }
      if (result === BATCH_END_KEY) return 0; // BEGIN SHOP
      if (result === BATCH_METHOD_KEY) {
        const outcome = await method_screen(rand_n);
        if (outcome === RESTART) continue restart;
        continue screen;
      }
      // CASEELSE：切换处刑标签
      if (result > 0 && added.includes(result)) {
        EraChara.get(result).cflag.set(
          777,
          EraChara.get(result).cflag.get(777) ? 0 : 1,
        );
      }
    }
  }
}

/**
 * auto_execution：回合结算尾部对新人标签（CFLAG:506）的勇者执行
 * 简易处刑。调教过（顺从 ABL:10 ≥ 2）或收藏中的目标免死；处刑后
 * 「COUNT = 1; TARGET = 0」重扫，稳定 ID 语义见文件头。重扫从 0 号位重来
 * （旧引擎从 1 号位续扫），只有魔王本人同时满足新人 ×
 * 顺从 < 2 × 无收藏时才分得出——CFLAG:506 的写入点都在侵攻中/戒指陷落支
 * （turnend-settle.js:363-380），魔王不走那些支。
 * @returns {Promise<number>} 0
 */
async function auto_execution() {
  for (;;) {
    let executed = false;
    for (const cid of era.getAddedCharacters()) {
      // 三个无下标变量（CFLAG:506/ABL:10/CFLAG:700）都按 TARGET 解读
      if (
        EraChara.get(cid).cflag.get(506) === 1 &&
        EraChara.get(cid).abl.get(10) < 2 &&
        !EraChara.get(cid).cflag.get(700)
      ) {
        await auto_execution_one(cid);
        executed = true;
        break; // 重扫剩余角色
      }
      // 收藏豁免：求饶播报（PRINTFORMW 两条）
      if (
        EraChara.get(cid).cflag.get(506) === 1 &&
        EraChara.get(cid).cflag.get(700)
      ) {
        const name = chara_callname(cid);
        await era.printAndWait(`${name}拼命地求饶，向魔王宣誓效忠`);
        await era.printAndWait(`摇尾乞怜的${name}，暂且被免除处刑了`);
      }
    }
    if (!executed) return 0;
  }
}

/**
 * auto_execution_one：简易处刑单体。与 execution_mini（event-
 * execution.js）的差异：调用 NAME_RESET、经验播报文案不同、
 * 无首尾分隔线。威望结算在装备回收与除名之间，party_char_del
 * 无输出，观感等价。
 * @param {number} cid 目标（ARG 被覆写为 TARGET——调用点实参即它）
 * @returns {Promise<number>} 0
 */
async function auto_execution_one(cid) {
  era_flag.target = cid; // ARG = TARGET
  release_equipment(cid); // 武装/装饰回收
  era.print(`给${chara_callname(cid)}刻下了封印所有力量的烙印。`);
  await era.printAndWait('继续处刑');
  apply_prestige(cid); // 威望结算
  return dispose_character(cid, {
    equipment: false,
    experience_message: (experience) =>
      `《封印吸收了力量，使你获得了${experience}的经验值！》`,
    medal: true, // 勋章三行播报 + EXP:0:81
    reset_names: true, // CALL NAME_RESET
  });
}

module.exports = { auto_execution, auto_execution_one, batch_execution };
