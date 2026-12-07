/**
 * @file 陷阱商店：item_shop_trap 与 saleitem_check_trap。
 *
 * **列货与购买流程是两个商店共用的一套**，真身在 page/page-item-shop.js
 * （`print_shopitem` / `purchase`）；玩家点中的编号由商店循环
 * （page-shop-loop.js）的输入分派交给 purchase，三支购买的分派与账目也都
 * 在那边。
 *
 * **进店的路径**：道具店的 [998] 键（商店循环的切店分支，只翻一个局部量）。
 * #867 之前是「把购入品指针置成 200，下一轮商店轮改画这里」，那条路已随
 * 循环收进 page-shop-loop.js 而消失。
 *
 * 布局映射：
 *   - `CUSTOMDRAWLINE =` 的 `=` 线以 era.drawLine({isSolid: true})
 *     近似（page-select-target.js:271 / page-save-load.js:345 先例）；
 *   - 两个 `PRINTLC`（左对齐补位、**不换行**——正确语义与勘误见
 *     CONTEXT.md「输出 API 的排版与对齐」）以 setAlign('center') 包
 *     一次 era.print 近似排版，随后还原 'left'（page-main-menu.js:149-174
 *     的 ALIGNMENT 先例）；
 *   - SETCOLORBYNAME LightSalmon … RESETCOLOR 以片段自带
 *     color 承载（equip-print.js:32 先例，CSS 色名直通渲染层）；
 *   - 引擎每次 print 调用即一行：不换行的 PRINT/PRINTV/PRINTFORM 串
 *     一律合成一次 era.print（日期行、网格格子）。
 *
 * 出口（$INPUT_LOOP 之后的提示行）分属两处：本函数是「绘制半」，由商店
 * 循环每轮调用；购买本身的循环（$INPUT_LOOP 标签、PRINT_SHOPITEM 之后接
 * 购买）在 page/page-item-shop.js 的 purchase 与三支——两个商店共用一套。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');
const { print_shopitem } = require('#/page/page-item-shop');
const { change_screen } = require('#/utils/screen-change');
const { item_of } = require('#/utils/item-of');
const { pad_display } = require('#/utils/display-width'); // #577：对齐补位 NBSP 化

/** SETCOLORBYNAME LightSalmon 的 ere 等价物 */
const LIGHT_SALMON = 'LightSalmon';

/** 陷阱商品段（`FOR ICOUNT_A,60,92`——上界开区间，即 60..91） */
const TRAP_IDS = { start: 60, end: 92 };

/** 戒指商品段（`FOR ICOUNT_A,300,321`——即 300..320） */
const RING_IDS = { start: 300, end: 321 };

/** 每行几格（`IF ICOUNT_B % 5 == 0`） */
const COLUMNS = 5;

/** 每格的显示宽度（`%…,16,LEFT%`） */
const CELL_WIDTH = 16;

/**
 * 本屏页脚两键：回道具店（[997]）与离开商店（[999]）。
 * 两个编号由商店循环（page/page-shop-loop.js）分派，本文件只负责画。
 */
const TO_ITEM_KEY = 997;
const LEAVE_SHOP_KEY = 999;

/**
 * 基础在售段：无检查，逐行移植。
 * 淫魔知识（TALENT:0:327 == 1）二选一，
 * 魔虫知识（TALENT:MASTER:328 == 0）单独点亮 56，
 * `== 1` 时追加 65/79/80，戒指恒亮，
 * 陷阱等级（FLAG:85 < CFLAG:0:9）追加 55。
 */
const SALES_ALWAYS = [
  60, 61, 62, 63, 69, 72, 73, 74, 75, 76, 77, 78, 81, 82, 83, 84, 85, 87,
];
const SALES_EROTIC = [64, 65, 66, 67, 68, 70, 71, 79]; // えっちな陷阱
const SALES_SUCCUBUS_KNOWLEDGE = [54]; // 淫魔知识
const SALES_WORM_BASE = [56]; // SIF TALENT:MASTER:328 == 0
const SALES_WORM_EXTRA = [65, 79, 80]; // TALENT:MASTER:328 == 1
const SALES_RING = [91];
const SALES_LEVEL_TRAP = [55];

/** %ITEMNAME:id%（Item.yml 登记名） */
function item_name(id) {
  return era.get(`itemname:${id}`) ?? '';
}

/**
 * saleitem_check_trap：点亮本商店的在售位。只写 1——清零是商店轮
 * EVENTSHOP 事件的 REPEAT 100（page-shop.js:95-97）与 CLEAR_SHOP 的
 * 职责（后者 #399 起在 page/page-item-shop.js）。
 *
 * @returns {number} 恒 return 0
 */
function saleitem_check_trap() {
  for (const id of SALES_ALWAYS) {
    item_of(id).sales = 1;
  }

  if ((EraChara.get(0).talent.get(327) || 0) === 1) {
    // えっちな陷阱（魔王的淫魔知识）
    for (const id of SALES_EROTIC) {
      item_of(id).sales = 1;
    }
  } else {
    // 淫魔知识
    for (const id of SALES_SUCCUBUS_KNOWLEDGE) {
      item_of(id).sales = 1;
    }
  }

  // 魔虫知识**不在**时点亮 56（SIF，单一语句的 IF）
  if ((EraChara.get(0).talent.get(328) || 0) === 0) {
    for (const id of SALES_WORM_BASE) {
      item_of(id).sales = 1;
    }
  }

  // 魔蟲知識でも手に入る罠
  if ((EraChara.get(0).talent.get(328) || 0) === 1) {
    for (const id of SALES_WORM_EXTRA) {
      item_of(id).sales = 1;
    }
  }

  // 指輪
  for (const id of SALES_RING) {
    item_of(id).sales = 1;
  }

  // 陷阱Lv（严格小于：相等不点亮 55）
  if (era_flag.trap_level < (EraChara.get(0).cflag.get(9) || 0)) {
    for (const id of SALES_LEVEL_TRAP) {
      item_of(id).sales = 1;
    }
  }

  return 0; // 函数尾的 RETURN 0
}

/**
 * 一段持有商品网格（陷阱 / 戒指，两段同构）。
 *
 * 排布：`SIF ITEM:ICOUNT_A == 0 → CONTINUE`（持有 0 个不占格），
 * 否则打 `[%ITEMNAME:ICOUNT_A + @"(x{ITEM:ICOUNT_A})",16,LEFT%]`——每格
 * 由字面方括号包住一个补到 16 显示宽度的「名字(xN)」，每满 5 格换一行；
 * 段尾若未满整行再补一次换行（`SIF ICOUNT_B % 5 > 0 → PRINTL`），
 * 一段一个格子都没有时不补（0 % 5 == 0）。
 *
 * @param {{ start: number, end: number }} range 商品 id 段（上界开区间）
 * @returns {string[]} 逐行文本（引擎每次 print 即一行的等价物）
 */
function item_grid_rows({ start, end }) {
  const rows = [];
  let row = '';
  let column = 0;
  for (let id = start; id < end; id += 1) {
    const count = item_of(id).count || 0;
    if (count === 0) {
      continue;
    }
    row += `[${pad_display(`${item_name(id)}(x${count})`, CELL_WIDTH)}]`;
    column += 1;
    if (column % COLUMNS === 0) {
      rows.push(row);
      row = '';
    }
  }
  if (column % COLUMNS > 0) {
    rows.push(row);
  }
  return rows;
}

/**
 * item_shop_trap：陷阱商店的绘制半。
 *
 * 由商店循环（page-shop-loop.js）每轮调用，整个接管这一屏；购买与退出都
 * 由该循环分派。
 *
 * @returns {Promise<number>} 落进 saleitem_check_trap 之后无 RETURN，
 *   隐式返回 0（函数体在末尾的 PRINTL 之后结束）
 */
async function item_shop_trap() {
  // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
  await change_screen();
  // 标题（CUSTOMDRAWLINE 与 DRAWLINE 一并见文件头布局映射）
  era.print('《可以购买在地下城里布置的陷阱》');
  era.drawLine({ isSolid: true });
  // PRINTV DAY+1 / PRINT 日 / PRINTL  午前|午后（PRINT 后的第一个
  // 空格是语法分隔符，字面量余一个前导空格——同 DRAW_MAINMENU:64-71）
  era.print(
    `${era_flag.day_count + 1}日${era_flag.time === 0 ? ' 午前' : ' 午后'}`,
  );
  era.print(`[所持金:${era_flag.money}点]`);

  // SETCOLORBYNAME LightSalmon → RESETCOLOR
  era.print([
    { content: `[陷阱Lv:${era_flag.trap_level}]`, color: LIGHT_SALMON },
  ]);
  era.print([{ content: '[陷阱]', color: LIGHT_SALMON }]);
  for (const row of item_grid_rows(TRAP_IDS)) {
    era.print(row);
  }

  // SETCOLORBYNAME LightSalmon → RESETCOLOR
  era.print([{ content: '[戒指]', color: LIGHT_SALMON }]);
  for (const row of item_grid_rows(RING_IDS)) {
    era.print(row);
  }

  era.drawLine({ isSolid: true }); // DRAWLINE + CALL SALEITEM_CHECK_TRAP
  saleitem_check_trap(); // CALL SALEITEM_CHECK_TRAP

  // $INPUT_LOOP：购买循环的重新进入点，循环本体是 PRINT_SHOPITEM +
  // 引擎侧购买。ere 侧的重绘由商店循环（page-shop-loop.js）承担，购买
  // 本身由该循环的分派交给 page-item-shop.js 的 purchase，故此处不设标签。

  // PRINT_SHOPITEM（#399 起真身，两个商店共用）
  print_shopitem();

  // 提示行（两个键印成按钮：本屏已有商品按钮，rule 会收紧到那批
  // 编号，纯文本的 997/999 就再也键入不进了——#130 的输入通道语义）
  era.print('《请输入要购买陷阱的编号》');
  era.drawLine({ isSolid: true }); // 段的 DRAWLINE
  // 两个 PRINTLC 打在同一行，紧随的 PRINTL 只结束那一行——PRINTLC
  // 左对齐补位、**不换行**，故不产生空行。ere 的 printButton 自成一行
  // （＝ PRINTLC + 收尾的 PRINTL），不再补空行（语义与勘误见 CONTEXT.md
  // 「输出 API 的排版与对齐」）。
  era.setAlign('center'); // PRINTLC（排版近似：见 CONTEXT.md）
  era.printButton('- 普通物品', TO_ITEM_KEY);
  era.printButton('- 返回', LEAVE_SHOP_KEY);
  era.setAlign('left');

  return 0;
}

module.exports = { item_shop_trap, saleitem_check_trap };
