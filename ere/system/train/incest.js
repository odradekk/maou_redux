/**
 * @file 亲族关系判定共用子程序。
 *
 * TFLAG:14 = 从当前 TARGET 看 PLAYER 的亲族关系：0 无、1 父母、2 子女、
 * 3 兄姐、4 弟妹、5 表姐、6 表弟。ere/system/train/source-check.js 与性交事后
 * 处理都会调用，因此不能各自复制或打桩。
 *
 * CFLAG:25 命中时却以 CFLAG:24 / 100 赋值；这是错误但可观察的行为，
 * 有意逐字面保留，不能改为 CFLAG:25。
 */

const EraChara = require('#/era-utils/era-chara');
const kojo_event = require('#/utils/self-kojo-event');
const { MASTER } = require('#/utils/master');

/**
 * 判定亲族关系，写回并返回 TFLAG:14。
 * @param {number} target 当前调教对象（TARGET）
 * @param {number} player 当前调教者（PLAYER）
 * @returns {number} 亲族关系编码（TFLAG:14）
 */
function incest(target, player) {
  kojo_event.relation_event = 0;

  // 按 21 → 25 顺序覆盖（后号覆盖前号）；数组只是把同构的逐号判断收进循环。
  for (const index of [21, 22, 23, 24]) {
    const relation = EraChara.get(target).cflag.get(index);
    if (relation !== 0 && relation % 100 === player) {
      kojo_event.relation_event = Math.floor(relation / 100) + 1;
    }
  }

  const relation25 = EraChara.get(target).cflag.get(25);
  if (relation25 !== 0 && relation25 % 100 === player) {
    // 此处字面读取 CFLAG:24，不是 CFLAG:25。
    kojo_event.relation_event =
      Math.floor(EraChara.get(target).cflag.get(24) / 100) + 1;
  }

  if (
    player === MASTER &&
    [21, 22, 23, 24, 25].some(
      (index) => EraChara.get(target).cflag.get(index) === -1,
    )
  ) {
    kojo_event.relation_event = 1;
  }

  return kojo_event.relation_event;
}

module.exports = { incest };
