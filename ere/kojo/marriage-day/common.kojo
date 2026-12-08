# marriage-day.js 的叙事篇目（#900 从 JS 迁出；输出逐字不变）。
#
# 篇目名 = 函数名 + 该函数内源码顺序序号；条件、循环与变量写入全留在 JS。
# %KEY% 由 JS 侧调用点传入的字典替换，取值与迁移前模板串里的插值同源。

marriage_day_1:
- "*%TARGET%和%SPOUSE_NAME%的结婚生活*"

marriage_day_2:
- 夫妇俩人期待着孩子的出生。

marriage_day_3:
- 夫妇俩人期待着孩子的长大。

marriage_day_4:
- 【处女丧失】

marriage_day_lovers_1:
  sync: true
  lines:
  - "%TARGET%和%LOVER_NAME%一起生活着。"
