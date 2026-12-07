/**
 * @file 角色称呼的共享实现。
 *
 * `she()` 原先在十几个文件里各写一份，判定都落在「TALENT:122（男人）」上，
 * 只有真值判断与 `!== 0` 两种写法。这里按多数写法取真值判断：素质缺省读成
 * undefined 时算女性，与 `talent.male` 为 0 时的结果一致。
 */

const EraChara = require('#/era-utils/era-chara');

/**
 * 第三人称代词：男性取「他」，其余取「她」。
 * @param {number} cid 角色 ID
 * @returns {string}
 */
function she(cid) {
  return EraChara.get(cid).talent.male ? '他' : '她';
}

module.exports = {
  she,
};
