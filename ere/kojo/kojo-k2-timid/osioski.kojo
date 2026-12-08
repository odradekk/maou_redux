# K2 胆小 osioski：osioski 时机的口上篇目（#895 从 kojo-k2-timid.js 迁出）。
#
# 篇目名 = <时机>-<序号>，序号按 JS 方法内出现顺序；正文里的 %KEY% 由 JS 侧
# 传入的字典替换（TARGET/SELF/SELF_FIRST/MASTER/PLAYER/ASSI 等）。只读条件随
# 文本一起搬进篇目（if 用字典里的 d.<键>）；带计数写入的分支条件与写入留在 JS。

osioski-1:
- 「谢谢……」

osioski-2:
- 「啊啊！不要停！再来！感觉快要疯掉了啊！」

osioski-3:
- 「不要！不要再电了！」

osioski-4:
- 「心情不错哟♡ 能被大家这么赤裸裸地盯着，感觉好高兴♡」

osioski-5:
- 「可、可恶…不要看…不要看我……」

osioski-6:
- 「啊啊…只有我这样的超级变态……才会在这个时候想要手淫吧…哼啊真是的♡」

osioski-7:
- 「再来！魔王大人请继续无情的鞭挞我吧！」

osioski-8:
- 「请原谅我！好痛啊！」

osioski-9:
- 「尿液…真是…好美味呢…?」

osioski-10:
- 「啊唔…呜呜…呜呜呜呜…」

osioski-11:
- if: 'd.choice === 6'
  lines:
  - 「事到如今清理便池已经…」
- if: '!(d.choice === 6)'
  lines:
  - if: 'd.choice === 7'
    lines:
    - 「肚子…饿了…」
  - if: '!(d.choice === 7)'
    lines:
    - if: 'd.choice === 8'
      lines:
      - 「魔王大人！做什么都可以！什么过分的事都可以承受！快来侵犯我！求求你快来侵犯我啊！」
    - if: '!(d.choice === 8)'
      lines:
      - if: 'd.choice === 9'
        lines:
        - 「但是，这次……」
