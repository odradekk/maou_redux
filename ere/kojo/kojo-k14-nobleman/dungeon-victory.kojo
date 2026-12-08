# K14 貴公子 DUNGEON_VICTORY：迷宫战斗胜利口上。
#
# 分档全部只读（無関心 / 反抗的 / 臆病 / それ以外 × 剩余血量）。开头的空行
# 与结尾的血量判定也在这个篇目里——原函数里两处 `return` 只是跳过后续输出，
# 这里用「后续块各自的条件」表达同样的可见顺序。
#
# 随机文本按引擎语法写成一串相邻的 `random: true` 条目（每个候选一条），
# 一条 random 里的多行是**同一个候选**的多行，不是多个候选。
#
# 字典分档键：
#   reserved       TALENT:21 或 22
#   resist         TALENT:11/12/15/30/34
#   timid          TALENT:10 或 26
#   base0/base1    BASE:0/1（体力）
#   maxbase0/1     MAXBASE:0/1
dungeon-victory:
- content: ''
- if: d.reserved
  content: 「……哈」
- if: '!d.reserved'
  lines:
  - if: d.resist
    lines:
    - random: true
      lines:
      - 「……真是污秽」
    - random: true
      lines:
      - 「魔力什么的，没有必要」
    - random: true
      lines:
      - 「消灭了吗」
  - if: '!d.resist'
    lines:
    - if: d.timid
      content: 「魔的力量、居然强大到了这种地步……」
    - if: '!d.timid'
      lines:
      - random: true
        lines:
        - 「这是光明的胜利！」
      - random: true
        lines:
        - 「光明不灭！」
      - random: true
        lines:
        - 「怎么可能输给不净之物……」
- if: '!d.reserved && !d.timid'
  lines:
  - if: 'd.base0 * 100 / d.maxbase0 < 50 || d.base1 * 100 / d.maxbase1 < 50'
    content: （果不其然，真是强大……）
  - if: '!(d.base0 * 100 / d.maxbase0 < 50 || d.base1 * 100 / d.maxbase1 < 50)'
    content: 「不净的力量，抹杀之」
