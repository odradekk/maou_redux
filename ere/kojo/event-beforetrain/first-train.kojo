# 调教前事件（EVENT_BEFORETRAIN）初调教叙述的口上。
#
# 只收「纯展示分支」的台词：调教回数累加、省略设定早退、助手分档的写入与
# 分支判断全部留在 ere/event/event-beforetrain.js。同步篇目（sync: true）
# 对应迁移前的 era.print——不产生等待，等键仍是 JS 里那一次 WAIT。
#
# 字典键（JS 侧取值，见 event-beforetrain.js 的 kojo_dict）：
#   TARGET / MASTER / CLOTH / SHE / ASSI  文本替换（%KEY%）
#   branch  素质分档（pritrain_message_noclothes / _clothed 的 else-if 命中支）
#   sadistic / sincere / rebuff  助手分档开关（布尔）
#
# 素质分档的 branch 值域（两个函数共用同一套优先级，JS 里的 else-if 顺序即
# 本文件的命中顺序）：
#   cold / childish-immature / strong / rebel / proud / childish / composed /
#   timid / humble / pessimistic / frank / honest / arrogant / plain

noclothes:
  sync: true
  lines:
  - if: d.branch === 'cold'
    lines:
    - '%TARGET%依%MASTER%的命令脱掉了衣服，'
    - 没有展露出任何情绪，或是很好地掩饰住了情绪。然后就这样呆立不动。
  - if: d.branch === 'childish-immature'
    content: '%TARGET%没有等%MASTER%把命令说完就开始了脱衣服，一下子脱得精光。'
  - if: d.branch === 'strong'
    lines:
    - 赤裸的%TARGET%把双手遮在胸前，
    - 露出绝不屈服的坚决态度。
  - if: d.branch === 'rebel'
    lines:
    - '%MASTER%伸手粗暴地将%TARGET%剥光。'
    - '%TARGET%一边拼命抓住衣服，一边用手遮住裸露出来的皮肤，'
    - 同时用可怕的眼神狠狠地盯着%MASTER%。
  - if: d.branch === 'proud'
    lines:
    - 听到%MASTER%的命令，%TARGET%耸了耸肩，把衣服脱了。
    - 无论怎样都无所谓，只是请稍微迅速一点。
    - 就是这种态度。
  - if: d.branch === 'childish'
    lines:
    - 被剥光的%TARGET%非常地害怕。
    - 再怎么伪装也还是个孩子罢了。
  - if: d.branch === 'composed'
    lines:
    - 被剥光的%TARGET%用手遮住自己的身体，
    - 表面上仍装作很平静。
  - if: d.branch === 'timid'
    lines:
    - 被剥光的%TARGET%肩膀颤抖着。
    - 想象到了自己今后的命运，不禁牙齿打颤。
  - if: d.branch === 'humble'
    lines:
    - '%TARGET%想到全裸的耻辱和今后作为奴隶的屈辱，'
    - 拼命地克制住自己颤抖着的牙齿和肩膀。
  - if: d.branch === 'pessimistic'
    lines:
    - 被剥光的%TARGET%提心吊胆地观察着%MASTER%的表情。
    - 心里想着言听计从的话也许可以减少痛苦。
  - if: d.branch === 'frank'
    lines:
    - 被剥光的%TARGET%对自己现在的处境难以接受。
    - 人不能对他人做这么过分的事，难道不是这样的吗？
  - if: d.branch === 'honest'
    lines:
    - 意识到抵抗是无用的，%TARGET%乖乖地把自己的衣服脱光了。
    - 至少，躲过了被强行剥光的屈辱不是吗？
  - if: d.branch === 'arrogant'
    lines:
    - '%TARGET%在害怕的同时对%MASTER%投以挑衅的目光。'
    - 这种事是不会让我屈服的，好像有这种自信的样子。
  - if: d.branch === 'plain'
    content: '%TARGET%被剥光了。'

clothed:
  sync: true
  lines:
  - if: d.branch === 'cold'
    content: '%CLOTH%的%TARGET%毫无表情地呆立不动。'
  - if: d.branch === 'childish-immature'
    content: '%CLOTH%的%TARGET%不理解要发生什么了。'
  - if: d.branch === 'strong'
    content: '%CLOTH%的%TARGET%展示出了坚决的态度。不会被抓到把柄，有这样的觉悟。'
  - if: d.branch === 'rebel'
    content: '%CLOTH%的%TARGET%用可怕的眼神狠狠地盯着%MASTER%。'
  - if: d.branch === 'proud'
    content: '%CLOTH%的%TARGET%耸耸肩。无论怎样都无所谓，只是请稍微迅速一点。就是这种态度。'
  - if: d.branch === 'childish'
    content: '%CLOTH%的%TARGET%非常地害怕。再怎么伪装也还是个孩子罢了。'
  - if: d.branch === 'composed'
    content: '%CLOTH%的%TARGET%表面上仍装作很平静。'
  - if: d.branch === 'timid'
    content: '%CLOTH%的%TARGET%肩膀在颤抖着。想象到了自己今后的命运，不禁牙齿打颤。'
  - if: d.branch === 'humble'
    content: '%CLOTH%的%TARGET%想到今后作为奴隶的屈辱，拼命地克制住自己颤抖着的牙齿和肩膀。'
  - if: d.branch === 'pessimistic'
    content: '%CLOTH%的%TARGET%提心吊胆地观察着%MASTER%的神色。心里想着言听计从的话也许可以减少痛苦。'
  - if: d.branch === 'frank'
    content: '%CLOTH%的%TARGET%对自己现在的处境难以接受。人不能对他人做这么过分的事，难道不是这样的吗？'
  - if: d.branch === 'honest'
    content: 意识到抵抗是无用的，%CLOTH%的%TARGET%老老实实的。
  - if: d.branch === 'arrogant'
    content: '%CLOTH%的%TARGET%害怕的同时对%MASTER%投以挑衅的目光。这种事是不会让我屈服的，好像有这种自信的样子。'
  - if: d.branch === 'plain'
    content: '%CLOTH%的%TARGET%被带到调教室了。'

opening:
  sync: true
  lines:
  - '%TARGET%的第一次调教开始了，把%SHE%变成棒棒哒性奴隶吧！'

curiosity:
  sync: true
  lines:
  - 然而在%TARGET%的眼神最深处却好像流淌着期待的光芒。

assi:
  sync: true
  lines:
  - if: d.sadistic
    lines:
    - content: ''
    - 助手%ASSI%心想着如何才能尽情享受凌辱%TARGET%的乐趣。
    - 那猎人看向猎物的眼神已经将她的心思完全暴露了出来。
  - if: '!d.sadistic && d.sincere'
    lines:
    - content: ''
    - 助手%ASSI%看到%TARGET%的这个样子，
    - 在得到%MASTER%的许可后，轻轻把手放到了%TARGET%的肩上。
    - if: d.rebuff
      content: 而%TARGET%却无情地把手甩开了。
