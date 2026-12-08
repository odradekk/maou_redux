# K14 貴公子 EVENTEND：调教结束时的口上。
#
# 分档全部只读（反抗刻印Lv3 / 屈服刻印Lv1以下/2/3 / 淫乱 / 愛 × 体力档 ×
# 魔族・男・已性转）。else-if 链用嵌套表达：`if: P` 放本支，`if: '!P'` 的
# `lines:` 里装剩余分支。
#
# 字典里分档用到的键（JS 侧按开发套件取值，数字原样）：
#   mark3       反抗刻印（MARK:3）
#   mark2       屈服刻印（MARK:2）
#   love        TALENT:85
#   lust        TALENT:76
#   base        体力 BASE:0
#   demon       TALENT:314（9 = 魔族）
#   male        TALENT:122
#   transformed CFLAG:70 且非男（已性转）
event-end:
- if: 'd.mark3 === 3 && !d.love'
  lines:
  - divider: true
  - 「嘁…！给我去死啊…！！！」
- if: '!(d.mark3 === 3 && !d.love)'
  lines:
  - if: 'd.mark2 <= 1 && !d.love'
    lines:
    - divider: true
    - 「哼…，总算是结束了呢…」
  - if: '!(d.mark2 <= 1 && !d.love)'
    lines:
    - if: 'd.mark2 === 2 && !d.love'
      lines:
      - divider: true
      - if: d.male
        content: 「哈啊…嗯…，结…结束了么…？」
      - if: '!d.male && d.transformed'
        content: 「哈…呀啊…，这…这种快乐…、总觉得…要上瘾了啊…，咿嗯…！？%SELF%…！到底在说什么呢…！！」
    - if: '!(d.mark2 === 2 && !d.love)'
      lines:
      - if: 'd.mark2 === 3 && !d.love'
        lines:
        - divider: true
        - if: d.male
          content: 「请…请放过我吧…！！」
        - if: '!d.male && d.transformed'
          content: 「呼啊…啊哈哈…，这种感觉…真的…，好棒呢…哈啊…」
      - if: '!(d.mark2 === 3 && !d.love)'
        lines:
        - if: 'd.lust && d.base >= 500'
          lines:
          - divider: true
          - 「哈…！？只是这样就结束了么…！？喂…，魔王大人啊，不带你这个样子的吧…？」
        - if: '!d.lust || d.base < 500'
          lines:
          - if: 'd.lust && d.base < 500'
            lines:
            - divider: true
            - 「啊呜…哈啊…嗯…，%SELF%…，感觉…真的是太满足了呢~」
          - if: '!(d.lust && d.base < 500)'
            lines:
            - if: 'd.love && d.base >= 500'
              lines:
              - divider: true
              - if: d.male
                content: 「已经结束了么…？啊…我明白了…」
              - if: '!d.male && d.demon === 9'
                content: 「已经结束了么…？明明还想要更多的再亲爱一会的说…」
              - if: '!d.male && d.demon !== 9'
                content: 「这就要结束了么…？可是…还想要被您更多的疼爱的说呢…」
            - if: '!(d.love && d.base >= 500)'
              lines:
              - if: 'd.love && d.base < 500'
                lines:
                - divider: true
                - if: d.male
                  content: 「啊…，今天真的是辛苦您了…，还真的是非常感谢呢~」
                - if: '!d.male && d.demon === 9'
                  content: 「啊…嗯哼~，像这个样子来疼爱我…还真的是感谢了呢~！那么…明天也要继续来才行哦…！♡」
                - if: '!d.male && d.demon !== 9'
                  content: 「啊…嗯…，今天还真的是十分感谢了啊…，可是我真的已经很累了哦…所以要休息一下了…，不过在我休息好之后，就继续的在一起相亲相爱吧~」
