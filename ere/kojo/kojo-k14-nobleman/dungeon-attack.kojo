# K14 貴公子 DUNGEON_ATTACK：迷宫战斗攻击口上。
#
# 分档全部只读：侵攻中（CFLAG:1 == 2）与否 × 無関心 / 反抗的 / 臆病 /
# それ以外，各档随机三选一。原函数的两个 return 只跳过后续输出，这里用
# 各支自己的条件表达。
#
# 随机文本按引擎语法写成一串相邻的 `random: true` 条目（每个候选一条）。
#
# 字典分档键：
#   invasion  CFLAG:1（2 = 侵攻中）
#   reserved  TALENT:21 或 22
#   resist    TALENT:11/12/15/30/34
#   timid     TALENT:10 或 26
dungeon-attack:
- if: 'd.invasion === 2'
  lines:
  - if: d.reserved
    content: 「……准备咯」
  - if: '!d.reserved'
    lines:
    - if: d.resist
      lines:
      - random: true
        lines:
        - 「怪物！」
      - random: true
        lines:
        - 「不净之物！」
      - random: true
        lines:
        - 「……消失吧！」
    - if: '!d.resist'
      lines:
      - if: d.timid
        content: 「切，不净之物……」
      - if: '!d.timid'
        lines:
        - random: true
          lines:
          - 「毁灭吧！」
        - random: true
          lines:
          - 「可不能输！」
        - random: true
          lines:
          - 「光明啊！」
- if: 'd.invasion !== 2'
  lines:
  - if: d.reserved
    content: 「……准备咯♪」
  - if: '!d.reserved'
    lines:
    - if: d.resist
      lines:
      - random: true
        lines:
        - 「这就是魔力吗！」
      - random: true
        lines:
        - 「真是美妙的力量……」
      - random: true
        lines:
        - 「好强……竟可以强成这样，魔力真是……」
    - if: '!d.resist'
      lines:
      - if: d.timid
        content: 「切，魔力开始侵蚀了吗……」
      - if: '!d.timid'
        lines:
        - random: true
          lines:
          - 「消失吧！」
        - random: true
          lines:
          - 「黑暗啊！」
        - random: true
          lines:
          - 「堕入黑暗吧……」
