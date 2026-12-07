/**
 * @file 列表的一行式工具。
 *
 * `pick(list, rand)`（随机取一项）原先在事件、迷宫与婚姻日各写一份，写法都是
 * `list[rand(list.length)]`。随机源仍按 `rand` 形参注入，缺省走共享的
 * `default_rand`；测试传定序序列即可逐字断言取到的候选。
 */

const { default_rand } = require('#/utils/numeric');

/**
 * 从列表里随机取一项（空表会取到 undefined，与原先各份写法一致）。
 * @template T
 * @param {T[]} list 候选列表
 * @param {(n: number) => number} [rand] 随机源（返回 [0, n) 的整数）
 * @returns {T}
 */
function pick(list, rand = default_rand) {
  return list[rand(list.length)];
}

module.exports = {
  pick,
};
