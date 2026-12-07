/**
 * @file DELTABASE（调教积算值）的唯一读写入口。
 *
 * deltabase 存的是负值通道：增加损耗写负数、读损耗再取反。收敛前「写负数」
 * 在调教系各写一份 `lose`/`add_lose`，「读损耗」在死斗场与源修正里各写一份
 * 闭包；两种语义方向相反，名字却都叫 `lose`，这里分开命名：
 *
 *   - `lose(cid, idx, amount)`：增加量的损耗（内部写 -amount）；
 *   - `lose_base(cid, idx)`：读损耗的正数值（内部取反）。
 */

const EraChara = require('#/era-utils/era-chara');

/**
 * 给角色的一项 DELTABASE 增加损耗。
 * @param {number} cid 角色 ID
 * @param {number} idx DELTABASE 序号
 * @param {number} amount 损耗量（正数）
 * @returns {void}
 */
function lose(cid, idx, amount) {
  return EraChara.get(cid).deltabase.add(idx, -amount);
}

/**
 * 读角色一项 DELTABASE 的损耗正数值。
 * @param {number} cid 角色 ID
 * @param {number} idx DELTABASE 序号
 * @returns {number}
 */
function lose_base(cid, idx) {
  return -1 * EraChara.get(cid).deltabase.get(idx);
}

module.exports = {
  lose,
  lose_base,
};
