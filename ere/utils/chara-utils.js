/**
 * @file 角色素质判定与称呼的共享实现。
 *
 * 男人 / 扶她 / 处女原先在十来个文件里各自定义（is_male、male、virgin、
 * is_futa…），判定都落在 Talent 表上，写法有 `!== 0`、raw 0/1、
 * `(get || 0) !== 0` 三种。这里按真值判断收口：素质缺省读成 undefined 时算
 * 「非」，与数值 0 一致，三种旧写法在 0/1 值域上结果相同。
 *
 * 只收口语义完全相同的判定；is_former_male（与 CFLAG:70 的组合）、
 * monster-play 的 `=== 1` 严格比较、ex-item 的「男或扶她」组合不在此列。
 */

const EraChara = require('#/era-utils/era-chara');

/**
 * TALENT:122 男人。
 * @param {number} cid 角色 ID
 * @returns {boolean}
 */
function is_male(cid) {
  return !!EraChara.get(cid).talent.get(122);
}

/**
 * TALENT:121 扶她。
 * @param {number} cid 角色 ID
 * @returns {boolean}
 */
function is_futa(cid) {
  return !!EraChara.get(cid).talent.get(121);
}

/**
 * TALENT:0 处女。
 * @param {number} cid 角色 ID
 * @returns {boolean}
 */
function is_virgin(cid) {
  return !!EraChara.get(cid).talent.get(0);
}

/**
 * 第三人称代词：男性取「他」，其余取「她」。
 * @param {number} cid 角色 ID
 * @returns {string}
 */
function she(cid) {
  return is_male(cid) ? '他' : '她';
}

module.exports = {
  is_futa,
  is_male,
  is_virgin,
  she,
};
