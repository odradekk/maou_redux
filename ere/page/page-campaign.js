/**
 * @file 战役画面：campaign_menu + select_campaign（#469 起真身）。
 *
 * 调用点：ere/page/page-invasion.js 的 post_conquest_menu [9]（#468 起接通）。
 *
 * 派发说明（#7 决议，DispatchFamily）：
 *   - CAMPAIGN_NAME 键是 FLAG:400（当前进行中的战役号）：只有
 *     campaign_set_1 存在，FLAG:400 在可达状态下只能是 0 或 1（各调用点
 *     先 `SIF FLAG:400 < 1 RETURN ...` 挡掉 0），declaredIds 声明 {1} 即可；
 *   - CAMPAIGN_EXIST / CAMPAIGN_SET 键是「战役槽位号」本身
 *     （select_campaign 的 `FOR LOCAL,1,21` 循环 / 玩家 INPUT 的原始输入
 *     RESULT），declaredIds 必须声明 {1..20}——若只声明 {1}，循环到
 *     2-20 会因「编号在空间外」被 DispatchFamily 当拼写错误抛出，而未
 *     实现的槽位要静默跳过（调用处 whenMissing: 0）。CAMPAIGN_SET 的键
 *     额外来自玩家自由输入（select_campaign 没有用 printButton 白名单
 *     ——见下），即使声明了 {1..20} 空间，调用前仍需按范围显式挡
 *     （DispatchFamily 把「空间外」当拼写错误处理，不是给自由输入
 *     准备的缺省处理）。
 *
 * 移植说明（有意偏离，均注明依据）：
 *   - **select_campaign 的战役列表按钮化**（PR #53 通则，page-select-target.js
 *     / page-intercept.js 同款）：campaign_exist_1 原本是 `PRINT [1] ` 的
 *     纯文本，本移植改 `era.printButton`，槽位号经 DispatchFamily 的 args
 *     传给实现（编号原本硬编码在每个 `CAMPAIGN_EXIST_{n}` 的字面量里，
 *     ere 侧没有「拼函数名读自己编号」的等价物，只能显式传）。按钮正文
 *     不含手写 `[n]` 前缀（AGENTS.md：showAcc 会自动加，重复会显示
 *     `[1] [1] ……`）；FONTBOLD 的战役名加粗在按钮场景丢失（printButton
 *     的 content 只接受纯字符串，不支持 print 的分段 config），仅在
 *     CAMPAIGN_MENU 头部展示与 CAMPAIGN_ENDING_1 沿用 page-title.js 式的
 *     分段 config 保留加粗；
 *   - **顶层菜单与派遣列表的导航按钮化**（同一通则）：[0]/[1]/[2]/[999]
 *     与派遣子菜单的 [999]/[1000]/[1001] 均改 `era.printButton`，input
 *     因此天然被白名单约束，越界重问分支在 ere 侧不可达——分支结构保留
 *     作防御（引擎只回传已打印按钮的编号）；
 *     主菜单的两处同款检查则**省略不写**：一处在 RESULT==0 且
 *     FLAG:400!=0 时打 `*无法在行动进行时进行变更*`（要求 [0] 在战役
 *     进行中被渲染），另一处打 `*请选择行动*`（要求未渲染的编号被
 *     回传），按钮化后都不可达，且它们是 ELSEIF 链上的重问分支、
 *     没有可保留的结构；
 *   - **派遣列表沿用 page-intercept.js 的按命中序号开窗**（page-life-list.js
 *     文件头第 7 条同款修正）：`life_list_item` 逐条渲染，不用整页级的
 *     `life_list()`——`CLEARLINE LINECOUNT-L_LCOUNT` 局部重绘在 ere
 *     侧无对应 API，翻页改整页重绘（page-intercept.js 先例，视觉等效）。
 *     代价是窗口按 `getAddedCharacters()` 开（含魔王 0 号），而列表原本
 *     除表头行外只列 1..CHARANUM-1：魔王多出一行可点按钮（点选后与
 *     输入 0 一样被 TALENT 校验拒绝，无状态影响）、页内内容整体后移
 *     一位。判断条件（`candidate_ids.includes`）保留含 0 的集合，与
 *     `RESULT < 0 || RESULT >= CHARANUM` 的范围语义一致；
 *   - **赤森奴隶经 rand_chara_make() 的 campaign_slave 形参注入**
 *     （chara-make.js #469）：替代全局开关的置位/复位，
 *     招募分支显式传 `true`；
 *   - **异国勇者判定经 char_make_inport 注入**（#494）：
 *     `CALL RAND_CHARA_MAKE` 无参，但 char_make_inport
 *     在 rand_chara_make 体内、主体 IF 之前，开局初始奴隶与战役招募
 *     两条路径都会跑；它由转发层
 *     `#/system/chara/char-make` 持有，真身反向 require 转发层会成环，故由调用点
 *     显式传（同款注入见 chara-make.js 的 JSDoc）。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');
const { DispatchFamily } = require('#/system/dispatch/dispatch-family');
const { char_make_inport } = require('#/system/chara/char-make');
const { rand_chara_make } = require('#/system/chara/chara-make');
const { life_list_item } = require('#/page/page-life-list');
const { change_screen } = require('#/utils/screen-change');
const { chara_name } = require('#/utils/callname-utils');
const { print_button_grid } = require('#/utils/button-grid');
const { default_rand } = require('#/utils/numeric');

/** 战役槽位号空间：SELECT_CAMPAIGN 的 `FOR LOCAL,1,21`（1-20） */
const CAMPAIGN_SLOT_IDS = Array.from({ length: 20 }, (_, i) => i + 1);

/** CAMPAIGN_NAME_{FLAG:400} 族：菜单头部的当前战役名展示 */
const campaign_name_family = new DispatchFamily('CAMPAIGN_NAME', [1]);
/** CAMPAIGN_EXIST_{槽位号} 族：战役选择菜单的存在性展示（这张工单只建族，实现随 #469） */
const campaign_exist_family = new DispatchFamily(
  'CAMPAIGN_EXIST',
  CAMPAIGN_SLOT_IDS,
);
/** CAMPAIGN_SET_{槽位号} 族：选中战役后的初始设置 */
const campaign_set_family = new DispatchFamily(
  'CAMPAIGN_SET',
  CAMPAIGN_SLOT_IDS,
);

/** 每页行数（campaign_menu 顶部的 #DIM NUM_PAGE = 24，两处共用） */
const NUM_PAGE = 24;

/**
 * 本模块两屏（战役选择 / 派遣列表）共用的返回键 [999]，
 * 派遣列表另有上一页 [1000] / 下一页 [1001]。
 */
const BACK_KEY = 999;
const PAGE_PREV_KEY = 1000;
const PAGE_NEXT_KEY = 1001;

/**
 * select_campaign：战役选择菜单。
 * @returns {Promise<number>} RETURN 0（恒 return 0，调用点不消费）
 */
async function select_campaign() {
  era.drawLine();
  for (const slot of CAMPAIGN_SLOT_IDS) {
    // CAMPAIGN_EXIST_{LOCAL}：返回值不被消费（打印副作用，
    // 未实现的槽位静默不渲染，即键不存在时按缺省处理跳过）
    await campaign_exist_family.call(slot, { whenMissing: 0, args: [slot] });
  }
  era.drawLine();
  era.printButton('返回', BACK_KEY);

  const result = await era.input();
  if (result === BACK_KEY) {
    return 0;
  }
  // CAMPAIGN_SET_{RESULT}：RESULT 来自按钮白名单，恒落在
  // 已渲染的槽位号内（1-20），但 DispatchFamily 的空间外判定是给「拼写
  // 错误」用的，不能替代这层范围保护——显式挡一次
  if (result >= 1 && result <= 20) {
    await campaign_set_family.call(result, { whenMissing: 0, args: [] });
  }
  era_flag.campaign_story_progress = 0; // FLAG:401 = 0 深度重置
  return 0;
}

/**
 * 派遣子菜单一页：渲染列表 + 翻页/返回按钮。
 * @param {number} no_page 页码（0 起）
 * @param {number[]} candidate_ids 可派遣角色 ID（按命中序号排列）
 */
function render_dispatch_page(no_page, candidate_ids) {
  era.drawLine();
  era.print('选择要派往敌地的奴隶');
  era.print('要派遣谁呢？');
  era.drawLine();
  const window_ids = candidate_ids.slice(
    no_page * NUM_PAGE,
    (no_page + 1) * NUM_PAGE,
  );
  for (const cid of window_ids) {
    life_list_item(cid); // CALL LIFE_LIST 的列表段（按命中序号开窗）
  }
  print_button_grid(
    [
      [PAGE_PREV_KEY, '- 上一页'],
      [BACK_KEY, '返  回'],
      [PAGE_NEXT_KEY, '- 下一页'],
    ],
    3,
  );
}

/**
 * 招募分支：奴隷選別。
 * @param {(n: number) => number} [rand] RAND:N 的随机源，透传给
 *   rand_chara_make 与异国勇者判定（缺省均匀随机，
 * @param {{character: number, haircolor: number}} [appearance] 形象确认
 *   状态（上一次选定的性格/发色），由 campaign_menu 持有并在本会话内
 *   回传——同一次招募会话的下一次招募沿用上一次的选择
 * @returns {Promise<void>}
 */
async function recruit_campaign_slave(rand, appearance) {
  // 前置校验
  if (EraChara.get(0).base.get(1) < 100) {
    era.print('*气力不足！*');
    await era.waitAnyKey();
    return;
  }
  if (era.getAddedCharacters().length > 80) {
    era.print('*奴隶数已达上限，请处决几个*');
    await era.waitAnyKey();
    return;
  }
  // 赤森奴隶=1 CALL RAND_CHARA_MAKE 赤森奴隶=0 —— campaign_slave
  // 形参注入替代全局开关的置位/复位（chara-make.js #469）
  //
  // 第二个实参是 char_make_inport：它在
  // rand_chara_make 体内、主体 IF 之前，开局初始奴隶与
  // 战役招募**两条路径都会跑**（#494）。它由转发层 `#/system/chara/char-make` 持有，
  // 而转发层 require 了本函数用到的 `#/system/chara/chara-make`——真身再反向 require
  // 转发层即成环，所以只能由调用点作形参注入（chara-make.js 的 JSDoc 同款
  // 说明）；`rand_n` 一路传下去，两条路径共用一条 RAND 序列
  // （enter-enemy.js 的两处调用点同款）。
  const rand_n = rand ?? default_rand;
  const recruited = await rand_chara_make(
    rand_n,
    () => char_make_inport(1, rand_n),
    true,
    appearance,
  );
  if (recruited === 0) {
    return;
  }
  // 招募成功：扣气力、点亮本战役对应的招募素质位
  era.print('消耗了100点气力……');
  EraChara.get(0).base.set(1, EraChara.get(0).base.get(1) - 100);
  const talent_slot = era_flag.hero_campaign_active + 360; // LOCAL = FLAG:400 + 360
  EraChara.get(recruited).talent.set(talent_slot, 1);
  // 招募播报在回战役菜单换屏前经按键确认（ADR-0009）
  await era.waitAnyKey();
}

/**
 * 派遣分支：奴隷派遣，含分页与多重校验的子循环。
 * @param {number} no_page 进入时的页码——NO_PAGE 是 campaign_menu 顶部的
 *   `#DIM NO_PAGE = 0`，同一菜单会话内反复进出派遣子菜单保留页码，
 *   因此这里由调用方持有、随入参进出一趟。
 * @returns {Promise<number>} 退出（[999] 或 RESULT==999 的同义出口）时的页码
 */
async function dispatch_campaign_slave(no_page) {
  const talent_slot = era_flag.hero_campaign_active + 360; // LOCAL = FLAG:400 + 360
  for (;;) {
    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    const candidate_ids = era.getAddedCharacters();
    const max_page = Math.max(
      0,
      Math.ceil(candidate_ids.length / NUM_PAGE) - 1,
    );
    render_dispatch_page(no_page, candidate_ids);
    const result = await era.input();
    if (result === BACK_KEY) {
      return no_page;
    }
    if (result === PAGE_PREV_KEY) {
      if (no_page > 0) {
        no_page -= 1;
      }
      continue;
    }
    if (result === PAGE_NEXT_KEY) {
      if (no_page < max_page) {
        no_page += 1;
      }
      continue;
    }
    // 校验链。life_list_item 的按钮 accelerator 是角色真实 ID
    // （page-life-list.js print_row，非序号），按 CHARANUM 做的上界比较在
    // ere 侧对应「是否在本页候选集内」；候选列表每轮重画、每颗按钮都来自
    // candidate_ids，因此这座检查没有受理面，已随 #953 删除
    if (EraChara.get(result).base.get(0) < 1) {
      continue; // 临死中的角色排除
    }
    if ((EraChara.get(result).talent.get(talent_slot) || 0) === 0) {
      const slot_name = era.get(`talentname:${talent_slot}`) || '';
      era.print(`无法派遣没有【${slot_name}】的奴隶`);
      await era.waitAnyKey();
      continue;
    }
    if (EraChara.get(result).talent.get(292)) {
      era.print(`由于${chara_name(result)}是魔王之影而无法派遣`);
      await era.waitAnyKey();
      continue;
    }
    if (EraChara.get(result).cflag.get(1) === 12) {
      era.print(`${chara_name(result)}已经被派遣了`);
      await era.waitAnyKey();
      continue;
    }
    if (EraChara.get(result).cflag.get(1) !== 0) {
      era.print(`${chara_name(result)}当前无法被派遣`);
      await era.waitAnyKey();
      continue;
    }
    // 派遣：状态位 + 楼层/进度四个 CFLAG 重置
    EraChara.get(result).cflag.set(1, 12);
    EraChara.get(result).cflag.set(501, 1);
    EraChara.get(result).cflag.set(507, 0);
    EraChara.get(result).cflag.set(520, 0);
    EraChara.get(result).cflag.set(521, 1);
    era.print(`派遣了${chara_name(result)}`);
    await era.waitAnyKey();
  }
}

/**
 * campaign_menu（无参）：战役主菜单。
 * @param {(n: number) => number} [rand] RAND:N 的随机源，透传给招募
 * @returns {Promise<number>} RETURN 0（恒 return 0；[999] 直接返回，末尾回到循环顶部）
 */
async function campaign_menu(rand) {
  // #DIM NO_PAGE = 0——函数级，跨派遣子菜单的反复进出保留页码
  let dispatch_page = 0;
  // 形象确认的上一次选择（#881：原为 chara-make 的模块级静态量）；
  // 招募会话内跨多次招募保留，离开战役菜单即结束（每次进入从 0 起算）
  const appearance = { character: 0, haircolor: 0 };
  for (;;) {
    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    era.drawLine();
    const active = era_flag.hero_campaign_active;
    if (active > 0) {
      // TRYCALLFORM CAMPAIGN_NAME_{FLAG:400}：打印副作用，返回值不消费。
      // CAMPAIGN_NAME_{FLAG:400}：打印副作用，返回值不消费。
      // （dev-guides/06-output.md，两行布局等效）
      era.print('当前选择的行动');
      await campaign_name_family.call(active, { whenMissing: 0, args: [] });
    } else {
      era.print('当前选择的行动 无');
    }
    era.drawLine();
    if (active === 0) {
      era.printButton('行动选择', 0);
    } else {
      era.printButton('奴隶选招（气力-100）', 1);
      era.printButton('派遣奴隶', 2);
    }
    era.drawLine(); // 行动按钮与 [999] 之间的第二条分隔线
    era.printButton('返回', BACK_KEY);

    const result = await era.input();
    if (result === BACK_KEY) {
      return 0;
    }
    if (result === 0) {
      await select_campaign();
      continue;
    }
    if (result === 1) {
      await recruit_campaign_slave(rand, appearance);
    } else if (result === 2) {
      dispatch_page = await dispatch_campaign_slave(dispatch_page);
    }
  }
}

module.exports = {
  campaign_menu,
  select_campaign,
  campaign_name_family,
  campaign_exist_family,
  campaign_set_family,
};
