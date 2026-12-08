# K14 貴公子 ENTER_ENEMY：勇者来袭时的迎击口上。
#
# 分档按 TALENT 性格四档（無関心 / 反抗的 / 臆病 / それ以外）。条件全部只读，
# 整条 else-if 链搬进篇目：用嵌套表达「否则」——`if: !P` 的那一支装剩余分支，
# 避免在 YAML 里堆长否定式。
#
# 字典（JS 侧按 devkit 取值后用 Boolean 化）：
#   reserved  TALENT:21 或 22（無関心系）
#   resist    TALENT:11/12/15/30/34（反抗的系）
#   timid     TALENT:10 或 26（臆病系）
enterenemy:
- if: d.reserved
  content: 「魔王……」
- if: '!d.reserved'
  lines:
  - if: d.resist
    content: 「魔王！　不可原谅！」
  - if: '!d.resist'
    lines:
    - if: d.timid
      content: 「不可原谅啊，魔王……」
    - if: '!d.timid'
      content: 「打个魔王来看看！」
