/**
 * @file 指令实行值的共通明细段：com_order（issue #214）。
 *
 * == 用法（调用点全在各指令真身头部，随族工单接入） ==
 *
 * 指令真身在「実行できるかの判定」段先 A = 0 / S = 0，调用 com_order 打出
 * 全部指令共通的贡献明细（顺从/素质/刻印/参数/相性），再接着打自己指令
 * 特有的项，最后 `PRINT  = / PRINTV A / …/ 实行值 V / WAIT` 收行判定
 * （**收尾归调用方**，本函数不换行不等键）。已核实的 20+ 调用点全是此
 * 写法。
 *
 * == 接触面（#214 定死；#219 修订返回形状，12 张族工单照此写） ==
 *
 *   async com_order(a, s) → { a, s, parts }
 *
 * **#219 修订：本函数不再自行打印，明细段以 parts（字符串数组）返回。**
 * 判定段是**一行**（com_order 的贡献 + 指令自己的贡献 + 合计 +
 * 实行值收在同一个 PRINT 行里），ere 引擎
 * 每次 print 即一行——#214 的逐段 print 形状会把一行明细拆成十几行，由
 * 第一个消费者（#219 的 COM3/6/7）实现时翻出。调用方把 parts 与自己的
 * 贡献、` = A … 实行值 V` 收尾拼接后一次 era.print（收尾用 action-check 的
 * judge_tail，逐项贡献用同模块的 add_*_check；#880）。
 *
 * A/S 是单字母全局变量（跨函数共享、不进存档）。ere 侧不落表
 * （era_flag 的 flag 槽位是持久存档面，暂存计算值不进存档；全库无
 * 「调用前残留 A/S 被读」的写法——指令真身一律先清零），以参数显式传递
 * （era_flag 注释「函数间一律显式传参、不隐式读全局」的同款决定）。
 * T/L/R 只在本函数内写读（全库无外部消费者），落局部变量。
 *
 * == 打印写法（注意 PRINT/PRINTV 语法） ==
 *
 *   PRINTS ABLNAME:10                  → 名字（era.get('ablname:N')）
 *   PRINTV 'LV,ABL:10,'(,ABL:10 * 4,')' → `LV3(12)`（字面量与表达式
 *     以 ' 分隔拼接，数字无补位无空格）
 *   PRINT  +  / PRINT  -               → ` + ` / ` - `（PRINT 后第一个
 *     空格是语法分隔符，字面量含前后空格）；首项无分隔（S 标志），但
 *     负贡献段里「保守的/反抗心/刻印3」等**不查 S**（首项即负时行首带
 *     " - "），有意保留，不「修正」。
 *
 * 百合判定：TALENT:PLAYER:122 == 0 && TALENT:TARGET:122 == 0
 * （调教者与对象皆非「男人」）——122 为 0 视为女（零值语义）。
 * 刻印 T 系数：自尊心(15)→4 / 低姿态(17)→1 / 其他→2。
 * 参数阶梯（恭顺、恐怖两处）：< PALAMLV:1 → 0，逐级 +1，
 * ≥ PALAMLV:5 → 5（与 source-check 的 palam_level 同一阶梯形状，但此处
 * 只取 L 不换算，就地内联保持打印粒度）。
 * 相性：R = NO:PLAYER（ere 侧角色编号即 no，cid 直通），
 * RELATION:R 是 TARGET 对调教者的相性值，六档：<30 -10 / <70 -6 /
 * <100 -3 / <130 +3 / <170 +6 / ≥170 +10（> 0 与 ≥ 100 的前置条件保留，
 * 值域 0 时六档全不进）。
 */

const {
  add_abl_check,
  add_label_check,
  add_mark_check,
  add_palam_check,
  add_talent_check,
} = require('#/system/train/action-check');
const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');

/**
 * com_order：全部指令共通的实行值贡献明细。
 * 只打印与累加，不收行（收尾的「= A … 实行值 V / WAIT」归调用方）。
 *
 * @param {number} [a] 累加器 A 的初值（调用方先清 0）
 * @param {number} [s] 分隔标志 S 的初值（0 = 尚未打过任何项）
 * @returns {Promise<{a: number, s: number, parts: string[]}>} 累加后的
 *   A/S 与明细段（调用方继续累加、拼接后一次打印，见接触面注）
 */
async function com_order(a = 0, s = 0) {
  const target = era_flag.target;
  const player = era_flag.player;
  const parts = [];
  const state = { a, s };
  const talent = (i) => EraChara.get(target).talent.get(i);
  const p_talent = (i) => EraChara.get(player).talent.get(i);

  // —— 调教对象的能力 ——
  add_abl_check(parts, state, target, 10, 4); // 顺从
  add_abl_check(parts, state, target, 21, 2); // 抖M气质

  // —— 百合调教：调教者与对象皆非男人（TALENT:122 男人）——
  if (p_talent(122) === 0 && talent(122) === 0) {
    add_abl_check(parts, state, target, 22, 3); // 百合气质
    add_abl_check(parts, state, target, 33, 3); // 百合中毒
    add_talent_check(parts, state, target, 81, 10); // 双性恋
    add_talent_check(parts, state, target, 23, 7); // 好奇心
    add_talent_check(parts, state, target, 24, -13); // 保守的（负项，行首也打 " - "）
  } else {
    add_talent_check(parts, state, target, 23, 5); // 好奇心
    add_talent_check(parts, state, target, 24, -10); // 保守的（负项）
  }

  // —— 刻印（刻印表序号 0=苦痛 1=快乐 2=屈服 3=反抗，判定行逐项对得上）——
  add_mark_check(parts, state, target, 0, 5); // 苦痛刻印
  // 刻印 T 系数：高姿态(15)→4 / 低姿态(17)→1 / 其他→2（旧称「自尊心」，
  // 素质表 15 号名是「高姿态」——打印读表，此处从表）
  const t = talent(15) ? 4 : talent(17) ? 1 : 2;
  add_mark_check(parts, state, target, 2, 3 * t); // 屈服刻印
  add_mark_check(parts, state, target, 3, -2 * t); // 反抗刻印（负项）

  // —— 参数 ——
  add_palam_check(parts, state, target, 4, 3); // 恭顺
  add_palam_check(parts, state, target, 10, 3); // 恐怖

  // —— 调教对象的素质（负项一律不查 S——行首 " - "，保留）——
  // [素质号, 贡献]：反抗心-5 刚强-5 坦率+5 高姿态-15 低姿态+5 爱表现+2
  // 压抑-10 抵抗-10 把柄+12 容易陷落+10 淫乱+5 盲从+8
  const TARGET_TALENTS = [
    [11, -5],
    [12, -5],
    [13, 5],
    [15, -15],
    [17, 5],
    [28, 2],
    [32, -10],
    [34, -10],
    [37, 12],
    [73, 10],
    [76, 5],
    [86, 8],
  ];
  for (const [id, contrib] of TARGET_TALENTS) {
    add_talent_check(parts, state, target, id, contrib);
  }

  // —— 调教者的素质（全为正、全查 S）——
  // [素质号, 贡献]：魅惑+6 谜之魅力+6 威圧感+6 施虐狂+3 鼓舞+1
  const PLAYER_TALENTS = [
    [91, 6],
    [92, 6],
    [93, 6],
    [83, 3],
    [118, 1],
  ];
  for (const [id, contrib] of PLAYER_TALENTS) {
    add_talent_check(parts, state, player, id, contrib);
  }

  // —— 相性：R = NO:PLAYER，RELATION:R 六档（负档不查 S）——
  const relation = EraChara.get(target).relation_to(player) || 0;
  if (relation > 0 && relation < 30) {
    add_label_check(parts, state, '相性最差', -10);
  } else if (relation > 0 && relation < 70) {
    add_label_check(parts, state, '相性较差', -6);
  } else if (relation > 0 && relation < 100) {
    add_label_check(parts, state, '相性不怎么样', -3);
  } else if (relation >= 100 && relation < 130) {
    add_label_check(parts, state, '相性还行', 3);
  } else if (relation >= 100 && relation < 170) {
    add_label_check(parts, state, '相性较好', 6);
  } else if (relation >= 100 && relation >= 170) {
    add_label_check(parts, state, '相性最好', 10);
  }

  return { a: state.a, s: state.s, parts };
}

module.exports = { com_order };
