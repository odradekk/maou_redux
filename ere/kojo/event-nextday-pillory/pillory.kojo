# 次日示众事件（EVENT_NEXTDAY 的示众台 pillory）里纯展示分支的口上。
#
# 正文在 .kojo，状态写入与分支/循环控制全部留在
# ere/event/event-nextday-pillory.js：正字计数的累加、使用次数与经验/珠结算、
# 侵犯叙述（加权随机：先掷 RAND:3 再掷 RAND:2，不是均匀组）、解放与妊娠链
# 都在 JS；本文件只收「不写变量、条件只读」的显示段。
#
# 同步篇目（sync: true）对应迁移前的 era.print——不产生等待；等键仍在 JS 里。
#
# 随机文本的选择留在 JS：JS 照旧用注入的 rand 掷点（测试的定序随机源与
# 上界探针都不受影响），篇目按字典里的掷点分档选文本，分布与迁移前逐支相同。
#
# 字典键（JS 侧取值见 event-nextday-pillory.js）：
#   TARGET / CLOTH / SHE / JOB / RACE / FAMILY / FAMILY_SHORT / HOLE
#     文本替换（%KEY%）
#   status        头部状态标签：birth / late / pregnant / virgin / sealed / plain
#   belly         围观姿态：late / empty / few / red / dying / full
#   noble/haughty/roll      反抗叙述的三支与掷点
#   graffiti      late / pregnant / plain；g_roll 是该支的掷点（plain 掷到 5
#                 时只有非男人打印，male 为真则该项不输出）
#   标签组（各支独立判断）：t15 t21or22 t24or30or163 t42 t61 t70or73 t82 t100
#     t109or116 t110or114or119 t121 t122 t248 t140 t141 t142 t143 t153 male
#     掷点：r15 r24 r61 r82 r100 r109 r110 r122 r140 r141 r142 r143 r153
#   last_roll / c661        通用十四句的掷点与正字里程碑的 CFLAG:661

opening:
  sync: true
  lines:
  - divider: true
  - if: d.status === 'birth'
    content: 示众刑：%TARGET%（出产）
  - if: d.status === 'late'
    content: 示众刑：%TARGET%（临月）
  - if: d.status === 'pregnant'
    content: 示众刑：%TARGET%（怀孕中）
  - if: d.status === 'virgin'
    content: 示众刑：%TARGET%（处女）
  - if: d.status === 'sealed'
    content: 示众刑：%TARGET%（前穴封印）
  - if: d.status === 'plain'
    content: 示众刑：%TARGET%
  - divider: true
  - 被固定在示众台上。%CLOTH%姿态的%TARGET%被大群男性围观着。%TARGET%

belly:
  sync: true
  lines:
  - if: d.belly === 'late'
    content: 保护着自己的大肚子，
  - if: d.belly === 'empty'
    content: 不安地颤抖着，
  - if: d.belly === 'few'
    content: 被多次中出的不快感折磨着，
  - if: d.belly === 'red'
    content: 无法睡觉，眼睛通红着，
  - if: d.belly === 'dying'
    content: 在无穷无尽的凌辱中，奄奄一息地大口喘着气，
  - if: d.belly === 'full'
    content: 全身都被精液沾满了，

resisting:
  sync: true
  lines:
  - if: "d.noble && d.roll === 0"
    content: 咬紧牙关，拼命忍耐着……
  - if: "d.noble && d.roll === 1"
    content: 一言不发地忍耐着……
  - if: "d.noble && d.roll === 2"
    content: 强压下啜泣的声音，忍耐着……
  - if: "d.haughty && d.roll === 0"
    content: 不停地扭动着身体企图阻止侵犯……
  - if: "d.haughty && d.roll === 1"
    content: 用凶悍的眼神瞪着凌辱%SHE%的人……
  - if: "d.haughty && d.roll === 2"
    content: 发出了怨恨的声音……
  - if: "!d.noble && !d.haughty"
    content: 忍受着耻辱……

graffiti:
  sync: true
  lines:
  - if: "d.graffiti === 'late' && d.g_roll === 0"
    content: 『淫乱的大肚便器，小%TARGET%～』
  - if: "d.graffiti === 'late' && d.g_roll === 1"
    content: 『快临盘了，但是还是不能忘掉鸡鸡的味道～』
  - if: "d.graffiti === 'late' && d.g_roll === 2"
    content: 『咦……这样淫乱的妈妈好讨厌～』
  - if: "d.graffiti === 'pregnant' && d.g_roll === 0"
    content: 『祝贺怀孕！』
  - if: "d.graffiti === 'pregnant' && d.g_roll === 1"
    content: 『随便怀孕不知廉耻的小%TARGET%～』
  - if: "d.graffiti === 'pregnant' && d.g_roll === 2"
    content: 『怀着不知道父亲是谁的孩子！』
  - if: "d.graffiti === 'plain' && d.g_roll === 0"
    content: 『精液便器，小%TARGET%哦～』
  - if: "d.graffiti === 'plain' && d.g_roll === 1"
    content: 『请惩罚%TARGET%吧！』
  - if: "d.graffiti === 'plain' && d.g_roll === 2"
    content: 『请随意使用。』
  - if: "d.graffiti === 'plain' && d.g_roll === 3"
    content: 『性处理用便器』
  - if: "d.graffiti === 'plain' && d.g_roll === 4"
    content: 『男厕所』
  - if: "d.graffiti === 'plain' && d.g_roll === 5 && !d.male"
    content: 『最爱鸡鸡的婊子便器女』

tags:
  sync: true
  lines:
  - if: d.t15 && d.r15 === 0
    content: 『自尊心很高的便器哦！』
  - if: d.t15 && d.r15 === 1
    content: 『%RACE%之耻』
  - if: d.t15 && d.r15 === 2
    content: 『死脑筋』
  - if: d.t21or22
    content: 『性冷淡』
  - if: d.t24or30or163 && d.r24 === 0
    content: 『%FAMILY%』
  - if: d.t24or30or163 && d.r24 === 1
    content: 『享受名门世家的%HOLE%吧』
  - if: d.t24or30or163 && d.r24 === 2
    content: 『我很幼稚，请大家用肉棒来教育我吧！』
  - if: d.t24or30or163 && d.r24 === 3
    content: 『%FAMILY_SHORT%』
  - if: d.t42
    content: 『马上就湿的荡妇』
  - if: d.t61 && d.r61 === 0
    content: 『喜欢脏东西』
  - if: d.t61 && d.r61 === 1
    content: 『请让我舔大家的屁股』
  - if: d.t61 && d.r61 === 2
    content: 『肮脏的小鸡鸡优先』
  - if: d.t61 && d.r61 === 3
    content: 『热烈欢迎脏东西』
  - if: d.t61 && d.r61 === 4
    content: 『做完之后记得尿我身上哦！』
  - if: d.t70or73
    content: 『BITCH』
  - if: d.t82 && d.r82 === 0 && !d.male
    content: 『变态百合女』
  - if: d.t82 && d.r82 === 1
    content: 『我想跟女孩子做爱』
  - if: d.t82 && d.r82 === 2
    content: 『谢绝男人的小鸡鸡』
  - if: d.t100 && d.r100 === 0
    content: 『%TARGET%，八岁』
  - if: d.t100 && d.r100 === 1
    content: 『←死小孩』
  - if: d.t100 && d.r100 === 2
    content: 『小孩肉穴』
  - if: d.t109or116 && d.r109 === 0
    content: 『砧板一样的，真对不起！』
  - if: d.t109or116 && d.r109 === 1
    content: 『大家来帮我揉大吧！』
  - if: d.t109or116 && d.r109 === 2 && !d.male
    content: 『前后一致的女人』
  - if: d.t110or114or119 && d.r110 === 0
    content: 『大胸部』
  - if: d.t110or114or119 && d.r110 === 1
    content: 『笨蛋乳』
  - if: d.t110or114or119 && d.r110 === 2
    content: 『胸大无脑』
  - if: d.t121 && d.STATE === 1
    content: 『肉棒耶～』
  - if: d.t121 && d.STATE === 2
    content: 『短小包茎的小鸡鸡漏出精液了哦～』
  - if: d.t121 && d.STATE === 3
    content: 『这鸡鸡啊……』
  - if: d.t121 && d.STATE === 4
    content: 『改造的马鞭！』
  - if: "d.t121 && !(d.STATE >= 1 && d.STATE <= 4)"
    content: 『肉棒勃起ing』
  - if: "!d.t121 && d.t122 && d.r122 === 0"
    content: 『人妖小子』
  - if: "!d.t121 && d.t122 && d.r122 === 1"
    content: 『男娼』
  - if: "!d.t121 && d.t122 && d.r122 === 2"
    content: 『喜欢被操的男人』
  - if: d.t248
    content: 『大猩猩』
  - if: d.t140 && d.r140 === 0
    content: 『妈妈快来看～』
  - if: d.t140 && d.r140 === 1
    content: 『妈妈救救我～』
  - if: d.t140 && d.r140 === 2
    content: 『比妈妈更淫乱』
  - if: d.t141 && d.r141 === 0
    content: 『爸爸快来看～』
  - if: d.t141 && d.r141 === 1
    content: 『想要爸爸的小鸡鸡～』
  - if: d.t141 && d.r141 === 2
    content: 『爸爸的鸡鸡最棒！』
  - if: d.t142 && d.r142 === 0
    content: 『萝莉猪』
  - if: d.t142 && d.r142 === 1
    content: 『因为萝莉的小穴而兴奋』
  - if: d.t142 && d.r142 === 2
    content: 『淫乱萝莉控』
  - if: d.t143 && d.r143 === 0
    content: 『正太专用便器』
  - if: d.t143 && d.r143 === 1
    content: 『正太小鸡鸡爱好者』
  - if: d.t143 && d.r143 === 2 && !d.male
    content: 『对不起，我是痴女』
  - if: d.t153 && d.r153 === 0
    content: 『恭喜怀孕！』
  - if: d.t153 && d.r153 === 1
    content: 『十分感谢大家让我怀孕』
  - if: d.t153 && d.r153 === 2
    content: 『长枪体内过，腹中婴儿来』

last-tags:
  sync: true
  lines:
  - if: d.last_roll === 0
    content: 『浑身的精液臭味真对不起！』
  - if: d.last_roll === 1
    content: 『勇者之耻』
  - if: d.last_roll === 2
    content: 『热烈欢迎不负责任的中出』
  - if: d.last_roll === 3
    content: 『记住%TARGET%这个名字哦！』
  - if: d.last_roll === 4
    content: 『喜欢一边被殴打，一边被侵犯』
  - if: d.last_roll === 5
    content: 『弱小的』
  - if: d.last_roll === 6 && !d.male
    content: 『我们的目标是——黑木耳』
  - if: d.last_roll === 7
    content: 『里面请用精液来好好关爱』
  - if: d.last_roll === 8
    content: 『ＷＣ』
  - if: d.last_roll === 9 && !d.male
    content: 『请侵犯来自遥远农村的私处』
  - if: d.last_roll === 10
    content: 『请卜滋卜滋干个爽吧』
  - if: d.last_roll === 11
    content: 『想要你的阴茎』
  - if: d.last_roll === 12
    content: 『好色的%JOB%』
  - if: d.last_roll === 13
    content: 『肉穴%JOB%』

tally-milestones:
  sync: true
  lines:
  - if: d.c661 > 9
    content: 『真的一个打十个！』
  - if: d.c661 > 29
    content: 『突破三十！！』
  - if: d.c661 > 49
    content: 『祝贺！达成了五十！！！』
  - if: d.c661 > 99
    content: 『正字写太多了，有点恶心』
  - '%TARGET%被各种侮辱的涂鸦写在身上了……'
