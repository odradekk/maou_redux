/**
 * @file 界面共用常量：引擎 24 列栅格、按钮配色与全角空格（issue #838）。
 *
 * 这些值原先在多个界面/系统模块里各写一份局部常量，改一处不会连带另一处。
 * 颜色只收「同一语义、同一取值」的：`LIGHT_SALMON` 在五个文件里出现过两种
 * 写法（命名色与 `#ffa07a`），是同一个颜色；`GRAY` 的 `#808080`（
 * `SETCOLORBYNAME GRAY`）与换装页不可点项的 `#505050` 是两个用途，后者
 * 单独命名。
 *
 * 引擎的按钮渲染在 hover 态会把非法颜色拼坏（menu-button.js 文件头第 2 条），
 * 所以这里只放十六进制串或引擎认得的命名色，不放 CSS 变量。
 */

/** 栅格满行宽度（引擎 24 列） */
const GRID_COLUMNS = 24;

/** `SETCOLORBYNAME LightSalmon`（#ffa07a）的 ere 等价物 */
const LIGHT_SALMON = 'LightSalmon';

/** `SETCOLORBYNAME GRAY`（#808080）的 ere 等价物 */
const GRAY = '#808080';

/** 换装页不可点项的文字色 */
const DISABLED_GRAY = '#505050';

/** 全角空格（U+3000） */
const FULL_WIDTH_SPACE = '\u3000';

module.exports = {
  DISABLED_GRAY,
  FULL_WIDTH_SPACE,
  GRID_COLUMNS,
  GRAY,
  LIGHT_SALMON,
};
