/**
 * @file 开局设置 first_setting（issue #463 起全量实现，除丽塔/卡拉隐藏分支）。
 *
 * 旧引擎里这是一个可反复重选的总菜单：玩家可任意顺序
 * 多次修改各问答案，最后点 [100] 决定退出；未点开的问维持零值
 * 默认。ask_initial_slave/ask_dungeon_mode（#50/#181）已确立「强制逐问作答、
 * 不做总菜单」的偏离并经审查实现——这张工单新增的三问延续同一形式，不追加
 * 总菜单：各问单独用一个重问循环强制作答，first_setting() 按固定顺序问完
 * 全部五问。
 *
 * CFLAG:0:16 = -1（初吻对象）在四个魔王性别分支与函数入口写的
 * 都是同一个值——挪到 first_setting() 只写一次，语义不变（不引入新行为）。
 *
 * que2mk 恒 RETURN 0（这张工单一并实现）：
 * `IF !RESULT`恒真，其后以 `ELSEIF RESULT` 开头的假支路
 * （$INPUT_LOOP2）不可达，不移植。
 *
 * [7] 丽塔/卡拉隐藏开关（菜单文字都被注释掉）不移植：
 * 丽塔启动！/卡拉启动！是 MOD SAVEDATA 变量，本项目无 ere 存储（「开局设置」
 * 的既有结论）。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');

/**
 * que2mk：恒定函数，非占位——真实翻译源码。
 */
function que2mk() {
  return 0;
}

/**
 * 「魔王性别」一问：first_setting 的 RESULT == 0 子问的移植。
 *
 * 无重试豁免——旧引擎本身无效输入即落回总菜单重绘、不作答；本切片强制作答
 * （同 ask_initial_slave 的既有偏离），故循环至有效值。
 *
 * @returns {Promise<number>} 玩家的选择（0 男性/1 女性/2 扶她/3 少年）
 */
async function ask_maou_sex() {
  for (;;) {
    era.print('魔王性别：');
    era.printButton('男性', 0);
    era.printButton('女性 [推荐]', 1);
    era.printButton('扶她 [推荐]', 2);
    era.printButton('少年', 3);
    const result = await era.input();
    if (result === 0) {
      EraChara.get(0).talent.set(1, 1);
      EraChara.get(0).talent.set(122, 1);
      EraChara.get(0).talent.set(121, 0);
      EraChara.get(0).talent.set(100, 0);
    } else if (result === 1) {
      EraChara.get(0).talent.set(1, 0);
      EraChara.get(0).talent.set(122, 0);
      EraChara.get(0).talent.set(121, 0);
      EraChara.get(0).talent.set(100, 0);
    } else if (result === 2) {
      EraChara.get(0).talent.set(1, 1);
      EraChara.get(0).talent.set(122, 0);
      EraChara.get(0).talent.set(121, 1);
      EraChara.get(0).talent.set(100, 0);
    } else if (result === 3) {
      EraChara.get(0).talent.set(1, 1);
      EraChara.get(0).talent.set(122, 1);
      EraChara.get(0).talent.set(121, 0);
      EraChara.get(0).talent.set(100, 1);
      EraChara.get(0).talent.set(135, 1);
    } else {
      continue;
    }
    return result;
  }
}

/**
 * 「肉棒尺寸」一问：first_setting 的 RESULT == 1 子问的移植。
 * 仅当魔王性别 ≠ 女性时由 first_setting() 调用（IF MAOUSEX != 1）。
 *
 * @returns {Promise<number>} 玩家的选择，已写入
 *   chara(0).chara.阴茎的状态（TALENT:0:318，与配置页的
 *   config_penis_you_setting 共用门面）
 */
async function ask_penis_size() {
  for (;;) {
    era.print('肉棒尺寸：');
    era.printButton('普通阴茎', 0);
    era.printButton('巨根', 1);
    era.printButton('短小包茎', 2);
    era.printButton('包茎', 3);
    era.printButton('马阴茎', 4);
    const result = await era.input();
    if (result >= 0 && result <= 4) {
      EraChara.get(0).talent.set(318, result);
      return result;
    }
  }
}

/**
 * 「狂王性别」一问：first_setting 的 RESULT == 2 子问的移植。
 *
 * game.system.狂王性别（FLAG:500）属主 system，写经具名访问器（#71）；
 * event-first.js:15 的既有裸写不追加。
 *
 * @returns {Promise<number>} 玩家的选择（0 男性/1 女性/2 扶她）
 */
async function ask_kuangwang_sex() {
  // 是两条 PRINTL（两行两 Row）；一次 print 一条，不用内部 \n 并成
  // 一行——那样显示行数虽同、引擎行计数只有 1（CONTEXT.md 的 Row 定义，#615）
  era.print('狂王是支配这个地区的领主');
  era.print('继承了曾经封印你的勇者的血统，打算把你再次封印');
  for (;;) {
    era.printButton('男性', 0);
    era.printButton('女性', 1);
    era.printButton('扶她 [默认]', 2);
    const result = await era.input();
    if (result >= 0 && result <= 2) {
      era_flag.crazylord_gender = result;
      return result;
    }
  }
}

/**
 * 「初期奴隶」一问：first_setting 的 RESULT == 3 子问的移植。
 *
 * 这一问在总菜单里是一个子分支：无效输入不落笔、
 * 控制流回总菜单重绘。本切片没有总菜单，等价改写为「重问本题」的循环；
 * 差异（可经 [100] 决定跳过此问、留下 FLAG:501 未置）已记录：跳过时
 * 零值与显式 0 同义，本切片强制作答，两值仍都可达。
 *
 * 选项渲染遵循按钮约定（PR #30）：正文不写 [编号] 前缀，引擎 showAcc 会
 * 自动拼 `[快捷键] 正文`；accelerator 沿用既有编号 0/1。
 *
 * @returns {Promise<number>} 玩家的选择（0 随机 / 1 村娘），已写入 flag:501
 */
async function ask_initial_slave() {
  // PRINTL [0] 随机  [1] 村娘 —— 纯文本 + INPUT 改按钮（先例：
  // page-title.js 的 [0]/[1]）；ere 按钮独占一行，同行排版归 #9。旧引擎里无效
  // 输入经 GOTO INPUT_LOOP 回总菜单重绘，本切片等价为重渲染本题再问。
  for (;;) {
    era.print('初期奴隶：');
    era.printButton('随机', 0);
    era.printButton('村娘', 1);
    const result = await era.input();
    if (result === 0 || result === 1) {
      era_flag.initial_slave_type = result;
      return result;
    }
  }
}

/**
 * 「地下城模式」一问：first_setting 的 RESULT == 4 子问的移植
 * （#181 H12 加进，#168 结论 5）。
 *
 * 与 ask_initial_slave 同形式（总菜单未移植 → 重问循环；[100] 跳过
 * 与显式 0 同义——FLAG:502 的零值就是「普通」模式）。菜单行
 * 带开发中标记（该选项带「锐意制作中」标注），问句保持原文语义。
 *
 * @returns {Promise<number>} 玩家的选择（0 普通 / 1 2D），已写入 flag:502
 *   （dungeon 属主，走 game 门面）
 */
async function ask_dungeon_mode() {
  // PRINTL [0] 普通  [1] 2D —— 按钮化同 ask_initial_slave
  for (;;) {
    era.print('地下城模式：');
    era.printButton('普通', 0);
    era.printButton('2D', 1);
    const result = await era.input();
    if (result === 0 || result === 1) {
      era_flag.map_2d_mode = result; // FLAG:502 = RESULT
      return result;
    }
  }
}

/**
 * first_setting：整问答的顺序编排。旧引擎里是可反复重选的总
 * 菜单，本切片按固定顺序强制逐问作答一次（偏离依据见文件头）。
 */
async function first_setting() {
  EraChara.get(0).cflag.set(16, -1); // ，四个魔王性别分支写的都是同一个值
  que2mk(); // CALL QUE2MK，恒 0——IF !RESULT 恒真，其后的 ELSEIF 支不可达
  const maou_sex = await ask_maou_sex();
  if (maou_sex !== 1) {
    // IF MAOUSEX != 1 —— 女性跳过肉棒尺寸一问
    await ask_penis_size();
  }
  await ask_kuangwang_sex();
  await ask_initial_slave();
  await ask_dungeon_mode();
}

module.exports = {
  que2mk,
  ask_maou_sex,
  ask_penis_size,
  ask_kuangwang_sex,
  ask_initial_slave,
  ask_dungeon_mode,
  first_setting,
};
