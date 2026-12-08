# K0 慈爱 osioski：osioski 时机的口上篇目（#895 从 kojo-k0-tender.js 迁出）。
#
# 篇目名 = <时机>-<序号>，序号按 JS 方法内出现顺序；正文里的 %KEY% 由 JS 侧
# 传入的字典替换（TARGET/SELF/SELF_FIRST/MASTER/PLAYER/ASSI 等）。只读条件随
# 文本一起搬进篇目（if 用字典里的 d.<键>）；带计数写入的分支条件与写入留在 JS。

osioski-1:
- 「感、感谢您的宽大处理」

osioski-2:
- 「哈咿～～！哔哩哔哩～哔哩哔哩的好爽啊～！」

osioski-3:
- 「啊～咿～！饶命啊～！请饶了我吧咿咿咿～！」

osioski-4:
- 「啊啊～…大家请看♡ 请好好看%SELF%自慰并即将高潮的地方吧～♡」

osioski-5:
- 「不、不行…请、请不要看…%SELF%的那个地方…不要看…啊啊～！」

osioski-6:
- 「啊啊啊～♪一边被看着这么羞人的样子一边自慰…为什么会这么爽呢～♡」

osioski-7:
- 「呜呜～…被看到了…被看到了～…不要看…不要看啊………」

osioski-8:
- 「啊～～！啊～！啊啊～♡ 请更多～…更多的惩罚我吧～！」

osioski-9:
- 「咿～～～！不要～不要啊～！好痛～不要～！呜咕～咕呜唔～！」

osioski-10:
- 「啊哈啊～～…再多把小便淋到我身上吧♡ 对～、好好瞄准%SELF%的脸…嗯～嗯咕噗～嗯咕～嗯呜唔～」

osioski-11:
- 「对不起对不起对不起………」

osioski-12:
- if: 'd.choice === 6'
  lines:
  - 「为什么%SELF%得做这种事…」
- if: '!(d.choice === 6)'
  lines:
  - if: 'd.choice === 7'
    lines:
    - 「好、好狠心………」
  - if: '!(d.choice === 7)'
    lines:
    - if: 'd.choice === 8'
      lines:
      - 「不要啊～！我快不行了魔王大人～！小穴好想要～！好想要啊～！求您了～！侵犯%SELF%吧～！侵犯我吧～！」
    - if: '!(d.choice === 8)'
      lines:
      - if: 'd.choice === 9'
        lines:
        - 「～～♪」
