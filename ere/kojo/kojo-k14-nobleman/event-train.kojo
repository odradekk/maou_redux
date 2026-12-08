# K14 貴公子 EVENTTRAIN：调教开始时的口上（初调教 + 二回目以降）。
#
# 初调教四档与状态机写入（CFLAG:201/370/650）留在 JS：带写入的分支只把文本
# 搬进篇目，分支内**只读**的子分档（男 / 已性转 / 魔族开关 / 处女 / 菊穴开
# 发）随文本一起搬进来。二回目以降（repeat）全是只读分档，整条 else-if 链
# 在篇目里用嵌套表达。
#
# 字典分档键（JS 侧按开发套件取值，数字/布尔原样）：
#   male           TALENT:122
#   demon          TALENT:314 == 9
#   transformed    CFLAG:70 且非男（已性转）
#   demon_switch   CFLAG:370（1 = 調教前から魔族 / 2 = 調教後に魔族 / 0 = 陥落後）
#   virgin         TALENT:0（处女）
#   anal           TALENT:77（菊穴开发）
#   love           TALENT:85
#   lust           TALENT:76
#   mark3          反抗刻印（MARK:3）
#   mark2          屈服刻印（MARK:2）

# —— 初调教（CFLAG:201 == 0）四档 ——

first-male-demon:
- divider: true
- 经过多次改造后，%TARGET%转生成为魔族了。
- %MASTER%前来看看情况，就看到%TARGET%一脸焦虑地烦恼着发生在自己身上的事。
- （这种不可言喻的感觉…，啊！！这…这难道就是…暗之魔力…吗！！？）
- 「啊…魔、魔王大人…，嗯唔…！？魔…魔王…！！！不…！%SELF%是不会对你…！？啊…这…这绝对不可能…，我竟然会对你…！」
- 成为魔族了的%TARGET%，想要发泄对于转生成魔族的怨恨。
- 但对于魔族之王的你的忠诚已经深刻于心，从心底感觉到无法违抗………

first-transformed-demon:
- divider: true
- %TARGET%经过多次改造的过程中变成了女性，之后更是转生成为了魔族。
- %MASTER%前来看看情况，就看到%TARGET%一脸焦虑地烦恼着发生在自己身上的事。
- （像这样畅快的感觉…而且总感觉…，身体里面…好像有一种奇怪的冲动…♡）
- 「难道是受到了魔王植入的魔力所影响的么…？还是说…」
- 「啊…魔、魔王大人…，嗯唔…！？魔…魔王…！！！不…！%SELF%是不会对你…！？啊…这…这绝对不可能…，我竟然会对你…！」
- 成为魔族了的%TARGET%，想要发泄对于自己完全发生转变的怨恨。
- 但对于魔族之王的你的忠诚所带来的愉快感，更胜过想要抵抗的想法………

first-male:
- divider: true
- 「可…可恶啊！！！你这个肮脏的魔王！！我郑重告诉你！%SELF%是绝对不会屈服于你的…！！」
- 怒目圆睁的眼睛中，隐约可以窥见他内心的恐惧……

first-transformed:
- divider: true
- 在%MASTER%的戏弄下、%TARGET%被改造成了女性的肉体了。
- 「你这个可恶的魔王…！！赶快把%SELF%的身体变回原来的样子啊！」
- %MASTER%来到了房间，%TARGET%就瞪了过来并大声抗议了起来。
- 「%SELF%可是个男人啊！才不是一个女人啊！！喂…！！你这家伙有在听我说话吗！？」
- 这么呼喊着的%TARGET%，被%MASTER%按倒在了床上。
- 「啊…喂！！你…你这家伙…！想要对%SELF%做什么…！赶快放开你的手啊…！你这个肮脏的家伙…！」
- 他、不，她的身心将因被刻上迄今为止从未体会过的快感而顺从吧……

first-divider:
- divider: true

# —— 魔族化（1 回のみ）——

demonize-once:
- 经过多次改造后完全成为魔族的%TARGET%对自己的模样感到绝望…
- 注意到来到房间了的你，不知所措地看着你。
- 「可恶的…魔王…！！赶快把%SELF%的身体…，彻彻底底的变回去…！」
- 成为魔族的%SELF%，已经开始从本能上感觉到无法违抗身为魔族之王的你了………

# —— NTR 再捕获（CFLAG:650 仅在 JS 侧清除）——

ntr-recapture:
- divider: true
- if: 'd.love || d.lust'
  content: 「还…还真是抱歉呢…，因为%SELF%我…好像有点太容易就败给诱惑了呢…」
- if: '!d.love && !d.lust'
  content: 「嗛…怎么又是你啊…！」

# —— 屈服刻印 Lv1/Lv2/Lv3 ——

yield-lv1:
- divider: true
- 「可恶的…魔王…！%SELF%是绝对不会输给你的…也不会顺从你的！！」

yield-lv2:
- divider: true
- if: d.male
  content: 「呃…，今天也要继续做那种事情啊…！？」
- if: '!d.male && d.transformed'
  content: 「啊…，这种快乐而且微妙的感觉…真的是好棒啊…，但…但是…」

yield-lv3:
- divider: true
- if: d.male
  content: 「抱歉了…大家…，因为%SELF%已经…已经快要…」
- if: '!d.male && d.transformed'
  content: 「像这种舒适的快感…，%SELF%感觉到…好像已经、已经完全的要沦陷成为真正的女人了啊…」

# —— 淫乱（男/已性转同一句）——

lust:
- divider: true
- if: 'd.male || d.transformed'
  content: 「啊~，魔王大人~，%SELF%啊…，一直都在这里等待着您的到来呢~」

# —— 愛（男 / 已性转；四档都不命中时只画分割线，与迁移前同）——

love:
- divider: true
- if: d.male
  lines:
  - 「魔…魔王大人…，%SELF%…，已经绝对不会再反抗您了。所…所以…」
  - 「%SELF%、想要尽可能的帮上魔王大人的忙…想要在呆我所尊敬的魔王大人身边、支持着您…可以吗…！？」
  - 你听了%TARGET%的愿望之后、向他传达了既然如此今后就好好侍奉的意思…
  - 「好的…，那么就如魔王大人所愿。。。」
  - 套弄抚摸着%TARGET%已经勃起了的阴茎、你脸上浮现了扭曲的笑容…
- if: '!d.male && d.transformed'
  lines:
  - 「魔…魔王大人…，%SELF%…，已经绝对不会再反抗您了。所…所以…」
  - 「%SELF%、想要尽自己全部的能力帮助魔王大人…，所以…我为了尊敬的魔王大人、不管是什么事情我都愿意去做！」
  - 「就连这副身体…也请随便使用吧…、啊…！但是…像%SELF%这样原来是男人的女人…真的能接受么…？」
  - 你听了%TARGET%的愿望之后、向他传达了既然如此今后就好好侍奉的意思…
  - 「好的…如魔王大人所愿♡」
  - if: d.virgin
    content: 「%TARGET%的『第一次』、因为想被魔王大人夺走…所以有在好好的为您保存着呢哦…♡」
  - 爱抚着满心欢喜的%TARGET%的雌性身体、你脸上浮现了扭曲的笑容…

# —— 愛+魔族化（CFLAG:201 = 8 的写入在 JS 侧）——

love-demon:
- divider: true
- if: d.male
  lines:
  - if: 'd.demon_switch === 1'
    lines:
    - 「啊啊…魔王大人…，之所以把%SELF%转化成了魔族的原因、其实就是为了这个对吧…」
    - 你进入房间的时候、%TARGET%正带着温柔的表情跪在地上迎接你的到来。
    - 「伟大的魔王大人啊…，%SELF%我…，已经完全的接受了身为魔族的一切了哦…，并且…会永远…与您相伴到最后的…」
    - 「所以说不管是什么样的命令…%TARGET%全部都会、按照魔王大人所愿去做的…」
    - if: d.anal
      content: 「%TARGET%已经开发完全的菊穴、也请魔王大人毫不客气的使用吧…♡」
    - 不久前还叫嚣着要讨灭你的男冒险者、现在完全转生成了誓死效忠你的魔族了。
    - 你抱紧了%TARGET%的身体、脸上浮现扭曲的笑容…
  - if: 'd.demon_switch === 2'
    lines:
    - 「嗯…？啊…！魔…魔王大人…！！%SELF_FIRST%、%SELF%…」
    - 你进入房间的时候、%TARGET%虽然还有点迷茫、但还是跪在地上迎接你的到来。
    - 「嗯…，伟大的魔王大人啊…%SELF%从现在开始再也不会迷茫了…因为我已经完全的接受了身为魔族的一切了、所以我愿时刻陪伴在您左右」
    - 「所以…就对%SELF_FIRST%、对%SELF%…，更加的…更加多的来疼爱我吧…！」
    - if: d.anal
      content: 「所以也请魔王大人来更多的使用、%TARGET%那已经开发完全的菊穴…！」
    - 你、轻轻地抱住了几乎要哭出来的%TARGET%。
    - 从调教的结果来看、%TARGET%似乎对你产生了爱慕之情…
  - if: 'd.demon_switch !== 1 && d.demon_switch !== 2'
    lines:
    - 「哦…魔王大人…，能将%SELF%彻底改造成了魔族、这还真的是万分感激呢…」
    - 你进入房间的时候、%TARGET%正带着温柔的表情跪在地上迎接你的到来。
    - 「那么这样一来…，%SELF%也就和您一样都是魔族了啊…♪」
    - %TARGET%端详了自己已经成为魔族的身体、再次跪了下来。
    - 「那么…，从今往后…！%TARGET%！！将会作为您身边的奴仆来随时听从着魔王大人号令！！」
    - if: d.anal
      content: 「%TARGET%开发完全的菊穴、也请魔王大人随意使用吧♡」
- if: '!d.male && d.transformed'
  lines:
  - if: 'd.demon_switch === 1'
    lines:
    - 「啊啊…魔王大人…，之所以把%SELF%转化成了魔族的原因、其实就是为了这个对吧…」
    - 你进入房间的时候、%TARGET%正带着温柔的表情跪在地上迎接你的到来。
    - 「伟大的魔王大人啊…，%SELF%我…，已经完全的接受了身为魔族的一切了哦…，并且…会永远…与您相伴到最后的…」
    - 「按照魔王大人所愿去做的…」
    - if: d.virgin
      content: 「%TARGET%的『第一次』、可是为了献给魔王大人…才一直留到现在的哦…♡」
    - 没有人会想到，眼前这位带着恍惚表情跪下的女性，直到不久前还是那个举刀想要讨伐你的男性勇者吧。
    - 你抱紧了%TARGET%的身体、脸上浮现扭曲的笑容…
  - if: 'd.demon_switch === 2'
    lines:
    - 「嗯…？啊…！魔…魔王大人…！！%SELF_FIRST%、%SELF%…」
    - 你进入房间的时候、%TARGET%虽然还有点迷茫、但还是跪在地上迎接你的到来。
    - 「嗯…，伟大的魔王大人啊…%SELF%从现在开始再也不会迷茫了…因为我已经完全的接受了身为魔族的一切了、所以我愿时刻陪伴在您左右」
    - 「所以…就对%SELF_FIRST%、对%SELF%…，更加的…更加多的来疼爱我吧…！」
    - if: d.virgin
      content: 「%TARGET%的『第一次』、如果不是魔王大人的话…那可是绝对不允许的哦…！！」
    - 你、轻轻地抱住了几乎要哭出来的%TARGET%。
    - 从调教的结果来看、%TARGET%似乎对你产生了爱慕之情…
  - if: 'd.demon_switch !== 1 && d.demon_switch !== 2'
    lines:
    - 「哦…魔王大人…，能将%SELF%彻底改造成了魔族、这还真的是万分感激呢…」
    - 你进入房间的时候、%TARGET%正带着温柔的表情跪在地上迎接你的到来。
    - 「那么这样一来…，%SELF%也就和您一样都是魔族了啊…♪」
    - %TARGET%端详了自己已经成为魔族的身体、再次跪了下来。
    - 「那么…，从今往后…！%TARGET%！！将会作为您身边的奴仆来随时听从着魔王大人号令！！」
    - if: d.virgin
      content: 「%TARGET%的『第一次』、留了那么久，就是为了让魔王大人来取走的啊…♡」

# —— 二回目以降（K14_KOJO2，全是只读分档）——

repeat:
- if: 'd.mark3 === 3'
  lines:
  - divider: true
  - 「去死一死吧！！你这个又脏又可恶的魔王！！」
- if: 'd.mark3 !== 3'
  lines:
  - if: 'd.mark2 === 0'
    lines:
    - divider: true
    - 「不…不要在过来了！！快住手啊！！！」
  - if: 'd.mark2 !== 0'
    lines:
    - if: 'd.mark2 === 1'
      lines:
      - divider: true
      - 「可恶的…魔王…！%SELF%是绝对不会输给你的…也不会顺从你的！！」
    - if: 'd.mark2 !== 1'
      lines:
      - if: 'd.mark2 === 2'
        lines:
        - divider: true
        - if: d.male
          content: 「呃…，今天也要继续做那种事情啊…！？」
        - if: '!d.male && d.transformed'
          content: 「咕呜…！我…我是不可能就这么轻易的输给快感的…！但…但是…」
      - if: 'd.mark2 !== 2'
        lines:
        - if: 'd.mark2 === 3 && !d.love && !d.lust'
          lines:
          - divider: true
          - if: d.male
            content: 「我明白了…，那么你想干什么就随你喜欢好了…」
          - if: '!d.male && d.transformed'
            content: 「既然…我已经没有办法再次变回男人的话…，那么…！魔…魔王大人…！就请您再给%SELF%、传授更多的快乐吧…」
        - if: '!(d.mark2 === 3 && !d.love && !d.lust)'
          lines:
          - if: d.lust
            lines:
            - divider: true
            - random: true
              lines:
              - 「啊~，魔王大人~，%SELF%啊…，一直都在这里等待着您的到来呢~」
            - random: true
              lines:
              - 「那么…魔王大人？今天的话…您打算对我做什么事情呢~？」
            - random: true
              lines:
              - 「嗯…，我已经等您好久了呢~♪」
          - if: '!d.lust'
            lines:
            - if: d.love
              lines:
              - divider: true
              - random: true
                lines:
                - 「啊…！魔…魔王大人…！！您来了啊！！好开心呢…」
              - random: true
                lines:
                - 「就按照魔王大人想做的…，来进行调教吧…」
              - random: true
                lines:
                - 「如果是魔王大人的话…，不管是对我做什么都是可以的哦…」
