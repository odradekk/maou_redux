/**
 * @file 实行值明细的共用拼装（#880；写法照引擎手册 15-ero 的 add_*_check）。
 *
 * 一条明细由「分隔符 + 名称(贡献)」两段组成，同时累加累计值 a、置分隔标志
 * s。全库的手抄段与三个局部助手（com-order 的逐项 if、com-assistant 的
 * judge_tools、com-service / com-advanced 的 append_term）拼法一致：
 *
 *   s 已置 → 贡献正负决定打 ` + ` / ` - `；
 *   s 未置且贡献为负 → 打 ` - `（行首负项保留前导减号，历史行为）；
 *   s 未置且贡献为正 → 不打分隔（首项）；
 *
 * 因此这里只留一份实现，调用方传 parts 数组与 {a, s} 状态即可。分隔符与
 * 正文分成两段入数组而不是拼成整串：常规调用方最后 join('') 成一行，
 * COM24/25 的判定段历史上逐段 print（分隔符一行、正文一行），依赖这个粒度；
 * 见 com-sex.js 的 check_reverse_sex。
 *
 * ABL / MARK 的等级取整（Math.floor）沿用各指令点原有的读法；这两张表在
 * yml 里声明为 number，游戏内只写整数，取整不改变显示与累加。PALAM 的等级
 * 用明细段一贯的 0..5 阶梯（不采用 data/palam-level-const 的 0..9 版本：
 * 明细显示到 LV5 封顶）。
 *
 * 打印值与实扣值不同的历史段不由本模块决定语义：com6 兽奸 -15 打印 10、
 * com87 判 TALENT:88 却打印 TALENT:89，调用方仍用 add_label_check 传自己
 * 拼好的标签，保持与改动前逐字一致（本模块不「修正」它们）。
 */

const EraChara = require('#/era-utils/era-chara');
const { PALAMLV } = require('#/data/palam-level-const');
const { name_of } = require('#/utils/name-of');

/**
 * 明细段用的参数等级：值 → 0..5（与改动前各处内联阶梯同形，LV5 封顶）。
 * @param {number} value PALAM 值
 * @returns {number} 0..5
 */
function detail_palam_level(value) {
  if (value < PALAMLV[1]) return 0;
  if (value < PALAMLV[2]) return 1;
  if (value < PALAMLV[3]) return 2;
  if (value < PALAMLV[4]) return 3;
  if (value < PALAMLV[5]) return 4;
  return 5;
}

/**
 * 推入一条「名称(贡献)」明细。
 * @param {string[]} parts 明细段缓冲区
 * @param {{a: number, s: number}} state 累计值 A 与分隔标志 S
 * @param {string} label 明细名（素质名/道具名/字面量）
 * @param {number} amount 计入 A 的贡献（负数表示扣减）
 * @param {number} [shown_amount] 显示值；缺省与 amount 同号取绝对值
 * @returns {number} 计入的贡献
 */
function add_label_check(parts, state, label, amount, shown_amount = amount) {
  if (state.s) parts.push(amount >= 0 ? ' + ' : ' - ');
  else if (amount < 0) parts.push(' - ');
  parts.push(`${label}(${Math.abs(shown_amount)})`);
  state.a += amount;
  state.s = 1;
  return amount;
}

/**
 * 推入一条「名称LV等级(贡献)」明细；等级为 0 时不推。
 * @param {string[]} parts 明细段缓冲区
 * @param {{a: number, s: number}} state 累计值 A 与分隔标志 S
 * @param {string} label 明细名（素质名/刻印名/参数名）
 * @param {number} level 等级（LV）
 * @param {number} times 每级贡献
 * @returns {number} 计入的贡献（等级 0 时为 0）
 */
function add_level_label_check(parts, state, label, level, times) {
  if (!level) return 0;
  const amount = level * times;
  if (state.s) parts.push(amount >= 0 ? ' + ' : ' - ');
  else if (amount < 0) parts.push(' - ');
  parts.push(`${label}LV${level}(${Math.abs(amount)})`);
  state.a += amount;
  state.s = 1;
  return amount;
}

/**
 * 推入一条「名称LV等级(贡献)」明细；名字按名字表取。
 * @param {string[]} parts 明细段缓冲区
 * @param {{a: number, s: number}} state 累计值 A 与分隔标志 S
 * @param {string} name_table 名字表（ablname / markname / palamname）
 * @param {number} id 序号
 * @param {number} level 等级（LV）
 * @param {number} times 每级贡献
 * @returns {number} 计入的贡献（等级 0 时为 0）
 */
function add_level_check(parts, state, name_table, id, level, times) {
  return add_level_label_check(
    parts,
    state,
    name_of(name_table, id),
    level,
    times,
  );
}

/**
 * 能力（ABL）明细：等级 × 倍率。
 * @param {string[]} parts 明细段缓冲区
 * @param {{a: number, s: number}} state 累计值 A 与分隔标志 S
 * @param {number} target 调教对象
 * @param {number} id ABL 序号
 * @param {number} times 每级贡献（可为负）
 * @returns {number} 计入的贡献
 */
function add_abl_check(parts, state, target, id, times) {
  const level = Math.floor(EraChara.get(target).abl.get(id));
  return add_level_check(parts, state, 'ablname', id, level, times);
}

/**
 * 刻印（MARK）明细：等级 × 倍率。
 * @param {string[]} parts 明细段缓冲区
 * @param {{a: number, s: number}} state 累计值 A 与分隔标志 S
 * @param {number} target 调教对象
 * @param {number} id MARK 序号
 * @param {number} times 每级贡献（可为负）
 * @returns {number} 计入的贡献
 */
function add_mark_check(parts, state, target, id, times) {
  const level = Math.floor(EraChara.get(target).mark.get(id));
  return add_level_check(parts, state, 'markname', id, level, times);
}

/**
 * 参数（PALAM）明细：等级 × 倍率。
 * @param {string[]} parts 明细段缓冲区
 * @param {{a: number, s: number}} state 累计值 A 与分隔标志 S
 * @param {number} target 调教对象
 * @param {number} id PALAM 序号
 * @param {number} times 每级贡献（可为负）
 * @returns {number} 计入的贡献
 */
function add_palam_check(parts, state, target, id, times) {
  const level = detail_palam_level(EraChara.get(target).param.get(id));
  return add_level_check(parts, state, 'palamname', id, level, times);
}

/**
 * 素质（TALENT）明细：有该素质才推，贡献按传入值（负数表示扣减）。
 * @param {string[]} parts 明细段缓冲区
 * @param {{a: number, s: number}} state 累计值 A 与分隔标志 S
 * @param {number} target 调教对象
 * @param {number} id TALENT 序号
 * @param {number} amount 计入 A 的贡献
 * @param {number} [shown_amount] 显示值；缺省同 amount 的绝对值
 * @returns {number} 计入的贡献（没有该素质时为 0）
 */
function add_talent_check(parts, state, target, id, amount, shown_amount) {
  if (!EraChara.get(target).talent.get(id)) return 0;
  return add_label_check(
    parts,
    state,
    name_of('talentname', id),
    amount,
    shown_amount,
  );
}

/**
 * 道具名明细（调教装备的显示名读 ITEMNAME）。
 * @param {string[]} parts 明细段缓冲区
 * @param {{a: number, s: number}} state 累计值 A 与分隔标志 S
 * @param {number} id ITEM 序号
 * @param {number} amount 计入 A 的贡献
 * @param {number} [shown_amount] 显示值；缺省同 amount 的绝对值
 * @returns {number} 计入的贡献
 */
function add_item_check(parts, state, id, amount, shown_amount) {
  return add_label_check(
    parts,
    state,
    name_of('itemname', id),
    amount,
    shown_amount,
  );
}

/**
 * 污垢明细（Y 为扣减量）：标签按对象的不怕污臭/反感污臭素质选。
 * @param {string[]} parts 明细段缓冲区
 * @param {{a: number, s: number}} state 累计值 A 与分隔标志 S
 * @param {number} target 调教对象
 * @param {number} y 污垢扣减（正数）
 * @returns {number} 计入的贡献（-y）
 */
function add_dirty_check(parts, state, target, y) {
  if (!y) return 0;
  const label = EraChara.get(target).talent.get(61)
    ? `脏、${name_of('talentname', 61)}`
    : EraChara.get(target).talent.get(62)
      ? `脏、${name_of('talentname', 62)}`
      : '脏';
  return add_label_check(parts, state, label, -y, y);
}

/**
 * 判定行收尾：` = A` + 三段比较符 + `实行值V`，仍按分段参数推入。
 * @param {string[]} parts 明细段缓冲区
 * @param {number} a 累计值 A
 * @param {number} threshold 实行值 V
 */
function judge_tail(parts, a, threshold) {
  parts.push(` = ${a}`);
  parts.push(a < threshold ? ' < ' : a === threshold ? ' = ' : ' > ');
  parts.push(`实行值${threshold}`);
}

module.exports = {
  add_abl_check,
  add_dirty_check,
  add_item_check,
  add_label_check,
  add_level_check,
  add_level_label_check,
  add_mark_check,
  add_palam_check,
  add_talent_check,
  detail_palam_level,
  judge_tail,
};
