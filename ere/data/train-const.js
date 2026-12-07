/**
 * @file 训练域共用常量：PBAND（ITEM:4 假阳具）与 com_ejac 两族的指令位率表
 *     （issue #838）。
 *
 * PBAND 是旧引擎的内建非角色变量，落在 ITEM:4（假阳具）；EVENTFIRST 把它
 * 置为 4。三处训练模块各自抄了一份 `const PBAND = 4`。
 *
 * 三张率表被 com-analsex（肛交）与 com-vaginasex（性交）共用：两边都按
 * ABL:12（技巧）分档取基础值、按 ABL:10（顺从）/ ABL:13（侍奉技术）分档取
 * 乘率。两族里只有这三张相同，OBED_WEAK / SPIRIT_RATE / SKILL_BASE_SP 等
 * 各自不同的表仍留在调用模块。
 */

/** ITEM:4 假阳具（旧引擎内建 PBAND 变量；EVENTFIRST 置 4） */
const PBAND = 4;

/** com_ejac：技巧（ABL:12）分档的基础值（大半指令） */
const SKILL_BASE_HI = [1500, 1600, 1800, 2000, 2400, 3000];

/** com_ejac：顺从（ABL:10）分档的乘率（弱侧） */
const OBED_STRONG = [0.8, 0.9, 1.0, 1.1, 1.2, 1.3];

/** com_ejac：侍奉技术（ABL:13）分档的乘率 */
const SVC_RATE = [0.3, 0.7, 1.0, 1.2, 1.5, 1.8];

module.exports = { OBED_STRONG, PBAND, SKILL_BASE_HI, SVC_RATE };
