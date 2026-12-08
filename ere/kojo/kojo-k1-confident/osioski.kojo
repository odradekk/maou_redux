# K1 自信家 osioski：osioski 时机的口上篇目（#895 从 kojo-k1-confident.js 迁出）。
#
# 篇目名 = <时机>-<序号>，序号按 JS 方法内出现顺序；正文里的 %KEY% 由 JS 侧
# 传入的字典替换（TARGET/SELF/SELF_FIRST/MASTER/PLAYER/ASSI 等）。只读条件随
# 文本一起搬进篇目（if 用字典里的 d.<键>）；带计数写入的分支条件与写入留在 JS。

osioski-1:
- 「得、得救了………」

osioski-2:
- 「啊啊啊！电气惩罚最高呦！」

osioski-3:
- 「不! 不!！再次原谅我吧！咿啊呜！」

osioski-4:
- 「你看、魔王大人的东西%SELF_A%大庭广众的自慰、就是这样礼貌的好好观看吧」

osioski-5:
- 「啊啊啊…%SELF_A%为什么有这样的感觉…看、看到了！看到了啊！」

osioski-6:
- 「这样一边大便一边手淫♡」

osioski-7:
- 「嗯嗯…为什么会这样…讨厌、讨厌啊…！」

osioski-8:
- 「啊啊啊嗯！更多！还要更多！最喜欢主人的鞭打了！」

osioski-9:
- 「对不起啊！下次一定会成功的！」

osioski-10:
- 「认真瞄准%SELF_A%的脸…呜咕噗…嗯哈…小便真美味♡」

osioski-11:
- 「不要再来了………」

osioski-12:
- if: 'd.choice === 6'
  lines:
  - 「………」
- if: '!(d.choice === 6)'
  lines:
  - if: 'd.choice === 7'
    lines:
    - 「肚子饿了………」
  - if: '!(d.choice === 7)'
    lines:
    - if: 'd.choice === 8'
      lines:
      - 「已经受不了！再不和主人性交真的要疯了！求你了求你了啊！强奸了%SELF_A%吧！」
    - if: '!(d.choice === 8)'
      lines:
      - if: 'd.choice === 9'
        lines:
        - 「咕噜咕噜！」
