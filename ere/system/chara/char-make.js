/**
 * @file 角色生成的转发层：页面/事件侧的调用点走本层的名字，真身在
 * ere/system/chara/chara-make.js 与 chara-make-inport.js。
 *
 * 转发不折叠：调用点的名字稳定在转发层上，真身可随后的替换。本层同时
 * 隔开 chara-make.js 与 page/page-chara-info-show.js 的互引——真身生成中途
 * 要弹该页的确认屏，页面侧只需要 name_reset，两边顶层互引会成环，所以页面
 * 侧只经本层取（登记见 test/layer-boundary.test.js）。
 */

const { chara_make } = require('#/system/chara/chara-make');
const { chara_make_inport } = require('#/system/chara/chara-make-inport');
const { cn_rebuild } = require('#/system/chara/chara-name');
const { default_rand } = require('#/utils/numeric');

/**
 * char_make：角色生成入口。
 *
 * arg0 是性格设定（如 enter_enemy 传 998 = 无指定）、arg1 是种族设定。
 *
 * @param {number} cid 角色 ID
 * @param {number} [arg0] 性格设定（转发不改写，缺省 0）
 * @param {number} [arg1] 种族设定（缺省 0）
 * @param {(n: number) => number} [rand] RAND:N 随机源（透传）
 * @returns {Promise<number>} 角色号
 */
async function char_make(cid, arg0 = 0, arg1 = 0, rand) {
  return chara_make(cid, arg0, arg1, rand);
}

/**
 * name_reset：把全体角色的存档字串按称呼重建。
 * @returns {void}
 */
function name_reset() {
  // cn_rebuild（真身）
  cn_rebuild();
}

/**
 * char_make_inport：异国勇者判定——rand(arg0) != 0 时返回 0（非异国），
 * 否则交给真身 chara_make_inport（ere/system/chara/chara-make-inport.js）。
 *
 * @param {number} [arg0] 判定分母（缺省 1：rand(1) 恒为 0，判定恒通过）
 * @param {(n: number) => number} [rand] RAND:N 随机源（透传，判定式与真身共用）
 * @returns {Promise<number>} 0 = 非异国勇者；> 0 = 新建的异国勇者角色号
 */
async function char_make_inport(arg0 = 1, rand) {
  const rand_n = rand ?? default_rand;
  if (rand_n(arg0) !== 0) {
    return 0;
  }
  return chara_make_inport(rand_n);
}

module.exports = {
  char_make,
  name_reset,
  char_make_inport,
};
