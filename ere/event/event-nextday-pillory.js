/**
 * @file 示众台 pillory（issue #400 / N16）。
 *
 * 调用点 event-nextday.js 的角色事件段（每角色每日）——
 * `ere/event/event-nextday.js` 的 run_event_nextday 逐角色调用本函数。
 * 单独成文件是因为行里绝大部分是**文本表**（涂鸦、素质台词、叙述），
 * 与主文件的判定逻辑不同类。
 *
 * 移植说明：
 *   - 状态门：`CFLAG:1 != 8`（示众台状态以外）即早退；
 *   - 使用次数（COUNT_F/A/B/V/S/Z）是 #DIM 局部量，按 JS 局部处理；
 *     `RAND:N` 一律经形参注入（缺省 Math.random，测试注入定值序）；
 *   - 涂鸦与台词的 SELECTCASE 一律按表驱动（同一维度一条表），表序即 CASE 序；
 *   - `LOCALS`（局部字符串）跨「职业十连」与尾部 SELECTCASE 使用（靠
 *     LOCAL/LOCALS 这两个内建局部量传递），此处落一个 JS 局部变量；
 *   - `%SHE()%` 是招式函数（男人→他 / 其余→她；文本校正的
 *     纯函数，随这张工单内联）；
 *   - 跨边：`CALL CAMPAIGN_EXP_PILLORY` 未实现（无对应真身，不产生输出）；
 *     `CALL IN_VAGINA_SYOKU_TO_T` / `CONCEPTION_CHECK_SYOKU_TO_T`
 *     在 ere/system/pregnancy.js 已有真身 → 直接调用（#400 接入）。
 *
 * 正文已搬进 `.kojo`（#899）：只收「不写变量、条件只读」的显示段（开篇、
 * 围观姿态、反抗叙述、涂鸦、素质标签、通用十四句、正字里程碑）；状态写入、
 * 循环、加权随机（先掷 RAND:3 再掷 RAND:2 一类）与经验/珠结算仍在 JS。
 * 随机选择也留在 JS——JS 照旧用注入的 rand 掷点，篇目按掷点选文本，测试的
 * 定序随机源与上界探针不受影响。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { clothtype_main2_text } = require('#/utils/clothtype-utils');
const { she } = require('#/utils/chara-utils');
const {
  conception_check_syoku_to_t,
  in_vagina_syoku_to_t,
} = require('#/system/pregnancy');
const pillory_kojo = require('#/kojo/event-nextday-pillory/pillory.kojo');

/** %TALENTNAME:n% 的读数源 */
function talent_name(n) {
  return era.get(`talentname:${n}`) ?? '';
}

/** %PALAMNAME:n% 的读数源 */
function palam_name(n) {
  return era.get(`palamname:${n}`) ?? '';
}

/** 高姿态分支的「<种族>之耻」：TALENT:314 的十二支 */
const RACE_NAMES = [
  '人类',
  '精灵',
  '狼人',
  '吸血鬼',
  '无头骑士',
  '龙族',
  '天使',
  '暗精灵',
  '堕天使',
  '魔族',
  '霍比特人',
  '矮人',
];

/** 职业（TALENT:200..209）的十连台词（性器不可用 / 可用两支） */
const JOB_BANNED = [
  '『{n}是肛门特别有感觉的变态{t}』',
  '『{t}勇者{n}，是各位专用的变态肛交妻』',
  '『前穴是魔王大人的专用通道！』',
];
const JOB_NORMAL = [
  '『用肉穴向大家道歉』',
  '『{t}勇者{n}，除了中出，做什么都可以』',
  '『免清洗的阴茎入口』',
];

/** 使用次数掷里的兽奸三句（CASE 序） */
const BEAST_TAGS = ['『谁的鸡鸡都OK！』', '『最爱兽奸！』', '『兽奸死忠』'];

/** 使用次数掷里的其余四句 */
const PLAIN_TAGS = [
  '『什么都可以放进去』',
  '『精液的垃圾箱』',
  '『淫乱』',
  '『中出记录更新中』',
];

/** 涂鸦「正字」计数表名（CFLAG:661..665） */
const TALLY_SLOTS = [
  ['肉穴使用次数：', '中出次数：', '性经验急速上升中：', '小穴：', '被播种：'],
  ['肛门使用次数：', '菊穴使用次数：', '菊穴：', '屁股：'],
  ['嘴巴：', '污垢处理：', '口爆：'],
  ['胸部：', '乳房：'],
  ['『'],
];

/** 兽奸叙述的侵犯者名（PILLORY_USER 1..4，缺省 5 复用 4） */
const BEAST_USERS = [null, '魔兽', '猪', '小马', '狗'];
/** A&V / A 单支叙述的侵犯者名 */
const HUMAN_USERS = [null, '魔族男人', '暗精灵的少年', '下等恶魔', '兽人'];

/**
 * pillory：示众台的每日凌辱结算。
 *
 * @param {(n: number) => number} [rand] 随机源
 * @returns {Promise<number>} 恒 0
 */
async function pillory(rand = default_rand) {
  const cid = era_flag.target; // 隐式指向 TARGET
  if ((EraChara.get(cid).cflag.get(1) || 0) !== 8) {
    return 0; // 晒し台状態以外は除外
  }

  const name = chara_name(cid); // %SAVESTR:TARGET%
  const talent = (n) => EraChara.get(cid).talent.get(n) || 0;
  const cflag = (n) => EraChara.get(cid).cflag.get(n) || 0;

  // 各种使用次数 + 侵犯者代表
  let count_f = 0;
  let count_a = 0;
  let count_b = 0;
  let count_v = 0;
  let count_s = 0;
  let count_z = 0;
  let user = rand(5) + 1; // PILLORY_USER = RAND:5（叙述里用 1..5）

  const dict = {
    TARGET: name,
    CLOTH: clothtype_main2_text(cid),
    SHE: she(cid),
  };

  // 示众刑标题的头部状态标签：五种 ELSEIF 链留在 JS，篇目按 slug 选文本
  const due = cflag(110) - 2 <= era_flag.day_count && talent(153);
  const status =
    cflag(110) === era_flag.day_count
      ? 'birth'
      : due
        ? 'late'
        : talent(153)
          ? 'pregnant'
          : talent(0)
            ? 'virgin'
            : talent(273)
              ? 'sealed'
              : 'plain';
  const belly = due
    ? 'late'
    : cflag(661) + cflag(662) === 0
      ? 'empty'
      : cflag(661) + cflag(662) < 20
        ? 'few'
        : cflag(661) + cflag(662) < 50
          ? 'red'
          : cflag(661) + cflag(662) < 100
            ? 'dying'
            : 'full';
  pillory_kojo.opening({ ...dict, status });
  pillory_kojo.belly({ ...dict, belly });

  // 反抗叙述三支：分支判断留 JS，篇目按 noble / haughty / 掷点选文本
  const noble = Boolean(talent(163));
  const haughty = !noble && Boolean(talent(15) || talent(24) || talent(30));
  pillory_kojo.resisting({
    ...dict,
    noble,
    haughty,
    roll: noble || haughty ? rand(3) : -1,
  });
  era.print(''); // （非高贵/非保守时的 PRINTL + 空行）

  // 落書き（%SAVESTR% 只在偶数 CASE 出现，n 即目标名）；随机选择留在 JS：
  // 临月/怀孕支掷 RAND:3、普通支掷 RAND:6，掷点经字典交给篇目分档。普通支的
  // 第 5 号是「非男人限定」，篇目按 male 排除男人。
  const graffiti = due ? 'late' : talent(153) ? 'pregnant' : 'plain';
  pillory_kojo.graffiti({
    ...dict,
    graffiti,
    male: Boolean(talent(122)),
    g_roll: rand(graffiti === 'plain' ? 6 : 3),
  });

  // 职业十连（TALENT:200..209）：有该项才掷、掷即打印，LOCALS 留到最后
  let locals = '';
  for (let i = 0; i < 10; i += 1) {
    const slot = i + 200;
    if (talent(slot) > 0) {
      const job = talent_name(slot);
      locals = job;
      const table = talent(0) || talent(273) ? JOB_BANNED : JOB_NORMAL;
      era.print(
        table[rand(3)]
          .replaceAll('{t}', job)
          .replaceAll('{n}', name)
          .replaceAll('{j}', job),
      );
    }
  }

  // 使用次数掷（处女 / 菊花专用 / 兽奸 / 贞操带 / 其余）
  const belt =
    (cflag(42) || 0) === 79 &&
    ((cflag(40) || 0) & 64) !== 0 &&
    era_flag.clothing_system;
  if (talent(0)) {
    era.print('『处女』');
    count_a += rand(20) + 1;
    count_f += rand(10) + 1;
    count_s += count_a + count_f + rand(10);
  } else if (talent(273)) {
    era.print('『菊花专用』');
    count_a += rand(20) + 1;
    count_f += rand(10) + 1;
    count_s += count_a + count_f + rand(10);
  } else if ((EraChara.get(cid).abl.get(39) || 0) >= 1 && rand(2) === 0) {
    era.print(BEAST_TAGS[rand(3)]);
    count_f += rand(10) + 1;
    count_v += rand(10) + 1;
    if (belt) count_v = 0; // 貞操帯
    count_a += rand(10) + 1;
    count_s += count_f + count_a + count_v + rand(10);
    count_z += count_s;
  } else if (belt) {
    era.print('『私处禁入！』');
    count_a += rand(20) + 1;
    count_f += rand(10) + 1;
    count_s += count_a + count_f + rand(10);
  } else {
    era.print(PLAIN_TAGS[rand(4)]);
    count_f += rand(10) + 1;
    count_v += rand(10) + 1;
    count_a += rand(10) + 1;
    count_s += count_f + count_a + count_v + rand(10);
  }

  // 高姿态
  // 涂鸦标签：每支独立判断，迁移前 CASE 里的男人/处女/妊娠过滤随条件一起
  // 留在同一份字典里。随机选择留在 JS——各支只在分支成立时掷（与迁移前的
  // 消费顺序一致），掷点经字典交给篇目分档选文本。
  const tag = {
    t15: Boolean(talent(15)),
    t21or22: Boolean(talent(22) || talent(21)),
    t24or30or163: Boolean(talent(24) || talent(30) || talent(163)),
    t42: Boolean(talent(42)),
    t61: Boolean(talent(61)),
    t70or73: Boolean(talent(70) || talent(73)),
    t82: Boolean(talent(82)),
    t100: Boolean(talent(100)),
    t109or116: Boolean(talent(109) || talent(116)),
    t110or114or119: Boolean(talent(110) || talent(114) || talent(119)),
    t121: Boolean(talent(121)),
    t122: Boolean(talent(122)),
    t248: Boolean(talent(248)),
    t140: Boolean(talent(140)),
    t141: Boolean(talent(141)),
    t142: Boolean(talent(142)),
    t143: Boolean(talent(143)),
    t153: Boolean(talent(153)),
    male: Boolean(talent(122)),
    RACE: RACE_NAMES[talent(314)] ?? '',
    FAMILY: talent(122) ? '某家的大少爷' : '某家的大小姐',
    FAMILY_SHORT: talent(122) ? '大少爷' : '大小姐',
    HOLE: talent(0) || talent(273) || talent(122) ? '肛门' : '小穴',
    STATE: talent(318),
    r15: -1,
    r24: -1,
    r61: -1,
    r82: -1,
    r100: -1,
    r109: -1,
    r110: -1,
    r122: -1,
    r140: -1,
    r141: -1,
    r142: -1,
    r143: -1,
    r153: -1,
  };
  if (tag.t15) tag.r15 = rand(3);
  if (tag.t24or30or163) tag.r24 = rand(5);
  if (tag.t61) tag.r61 = rand(5);
  if (tag.t82) tag.r82 = rand(3);
  if (tag.t100) tag.r100 = rand(3);
  if (tag.t109or116) tag.r109 = rand(3);
  if (tag.t110or114or119) tag.r110 = rand(3);
  if (!tag.t121 && tag.t122) tag.r122 = rand(3);
  if (tag.t140) tag.r140 = rand(3);
  if (tag.t141) tag.r141 = rand(3);
  if (tag.t142) tag.r142 = rand(3);
  if (tag.t143) tag.r143 = rand(3);
  if (tag.t153) tag.r153 = rand(3);
  pillory_kojo.tags({ ...dict, ...tag });

  // 通用十四句（%SAVESTR% 与 %LOCALS% 两种占位）；非男人限定的 CASE 6/9
  // 在篇目条件里排除男人，与迁移前的 male_only_missing 同义
  pillory_kojo['last-tags']({
    ...dict,
    male: Boolean(talent(122)),
    JOB: locals,
    last_roll: rand(14),
  });

  // CFLAG:661 ≥ 30 时的追加涂鸦（按 COUNT_V 与妊娠三支）
  if (cflag(661) >= 30) {
    if (count_v > 0) {
      if (cflag(110) - 2 <= era_flag.day_count && talent(153)) {
        era.print(
          [
            `『小${name}在怀孕期间也性欲旺盛着』`,
            '『怀孕中，母乳畅饮』',
            '『怀上了不知父亲是谁的孩子』',
            `『${name}的宝宝也请多多指教呢～』`,
            '『一起期待次时代的勇者吧！』',
            '『孕妇』',
            '『肚子大了』',
            '『给小宝宝精液吧！』',
            '『怀孕以后屄里的肉褶越来越多了哦』',
            '『啊～大肚子真碍事～』',
          ][rand(10)],
        );
      } else if (talent(153)) {
        const rolled = rand(10);
        // CASE 7 是「非男人限定」（PRINT 『月经已停』）——条件不成立时该轮什么都不打印
        const line = [
          `『小${name}稍微胖了吗？』`,
          '『这家伙受精了吗？』',
          '『受精了』',
          `『${name}的宝宝也请多多指教呢～』`,
          '『一起期待次时代的勇者吧！』',
          '『战败纪念受精』',
          '『托各位的福，胸变大了←怀孕了而已吧』',
          '『月经已停』',
          '『乳头变得黑起来了』',
          '『让这家伙的肚子越来越大真的没问题吗？』',
        ][rolled];
        if (!(rolled === 7 && talent(122))) era.print(line);
      } else {
        const rolled = rand(12);
        // CASE 9 是「非男人限定」（PRINT 『小穴变一层层了』）
        const line = [
          '『现在肉穴松弛了』',
          '『被干怀孕了谢谢大家』',
          '『不管什么都好，想要怀孕啊～』',
          `『来领养${name}的宝宝吧』`,
          '『过于风流』',
          '『确认怀孕』',
          '『感谢精液』',
          '『渴望受精！』',
          '『这家伙的肉穴太厉害了』',
          '『小穴变一层层了』',
          '『←摇啊摇』',
          '『↓插啊插』',
        ][rolled];
        if (!(rolled === 9 && talent(122))) era.print(line);
      }
    } else {
      era.print(
        [
          '『用的太多，尻穴开始松弛了』',
          '『粪穴太松了』',
          '『屁股真漂亮』',
          '『太臭了』',
          // CASE 4 是「非男人且处女限定」——条件不成立时该轮什么都不打印
          !talent(122) && talent(0) ? '『明明是处女，肛门却很淫荡』' : null,
          '『请让我的肛门喝很多精液吧』',
          '『啊啊……括约肌断了。』',
          '『这家伙的粪穴真臭』',
          '『肛交便器』',
          '『用肛门向大家道歉』',
        ].filter((line, i) => line !== null || i !== 4)[rand(10)] ?? '',
      );
    }
  }

  // 正字计数累加
  EraChara.get(cid).cflag.add(661, count_v);
  EraChara.get(cid).cflag.add(662, count_a);
  EraChara.get(cid).cflag.add(663, count_f);
  EraChara.get(cid).cflag.add(664, count_b);
  EraChara.get(cid).cflag.add(
    665,
    count_s - count_v - count_a - count_f - count_b,
  );

  // 正字显示（五个槽，各自 RAND 选表头 + 五进制笔画）
  for (let slot = 0; slot < 5; slot += 1) {
    const value = cflag(661 + slot);
    if (value <= 0) continue;
    const heads = TALLY_SLOTS[slot];
    const head = slot === 4 ? heads[0] : heads[rand(heads.length)];
    let line = `『${head}`;
    if (slot !== 4) {
      if (value >= 5) line += '正 '.repeat(Math.floor(value / 5));
      line += ['', '一', '丅', '下', '㠪'][value % 5];
    }
    era.print(`${line}』`);
  }
  // 正字里程碑与总结句。迁移前的 PRINTL 只结束上面那一串 `PRINT 『…』`
  // 拼起来的一行（PRINT 不换行），**不是空行**（#597）；ere 侧每段涂鸦
  // 各自一次 print，「同一条涂鸦行被拆成多行」是既有写法差异（不在这张
  // 工单范围）
  pillory_kojo['tally-milestones']({ ...dict, c661: cflag(661) });
  await era.waitAnyKey(); // WAIT
  era.print(''); // 空行

  // 侵犯叙述（兽奸 / A&V / A / 其余四支）
  const user_name = BEAST_USERS[user] ?? BEAST_USERS[4];
  const human_name = HUMAN_USERS[user] ?? HUMAN_USERS[4];
  if (count_z > 0) {
    era.print(`被拘束着的${name}，抬起了屁股，被${user_name}侵犯着。`);
    if (rand(3) === 0) {
      // eslint-disable-next-line no-irregular-whitespace -- 原文全角空格
      era.print(`『这个大变态！　${user_name}的小鸡鸡就这么舒服么』`);
    } else if (rand(2) === 0) {
      era.print('『讨厌，像野兽一样……』');
    } else {
      era.print('『感觉如何！？大声说交配很舒服！』');
    }
  } else if (count_a > 0 && count_v > 0) {
    era.print(`被拘束着的${name}，抬起了屁股，被${human_name}侵犯着。`);
    // 高姿态之类时换成「猪」的名字表（按 TALENT:143 → USER = 2）
    const ranked = talent(143) ? 2 : user;
    const partner = HUMAN_USERS[ranked] ?? HUMAN_USERS[4];
    if (ranked === 1) {
      if (rand(3) === 0) era.print('『做吧！真正的免费小穴！』');
      else if (rand(2) === 0) {
        era.print('魔族男人舒畅地射精了。');
        era.print('『不准漏出来，你敢漏出来就给你塞嘴里』');
      } else era.print('『要…流出来了！』『喂！太快了吧！我再给你塞上……』');
    } else if (ranked === 2) {
      if (rand(3) === 0) {
        era.print(
          talent(122)
            ? '『大哥哥……我已经忍不住了！』'
            : '『大姐姐……我已经忍不住了！』',
        );
      } else if (rand(2) === 0) era.print('『啊啊啊……全部出来了！』');
      else {
        era.print('少年拼命地挺动着腰');
        if (!talent(122)) era.print('『大姐姐！～大姐姐！』');
      }
    } else if (ranked === 3) {
      if (rand(3) === 0) era.print('『这个下等便器！』');
      else if (rand(2) === 0) era.print('『听说是免费的…又臭又脏呢』');
      else era.print('『好好来侍奉！』');
    } else {
      if (rand(3) === 0)
        era.print('『啊哈！！肛门也很舒服！来，怀上我的孩子吧！』');
      else if (rand(2) === 0) era.print('『呵呵～魔王大人！太感谢您了……』');
      else era.print('『哇哈哈！这个程度还不足以谢罪啊！』');
    }
    void partner;
  } else if (count_a > 0) {
    era.print(`被拘束着的${name}，抬起了屁股，被${human_name}侵犯着。`);
    const ranked = talent(143) ? 2 : user;
    if (ranked === 1) {
      if (rand(3) === 0) era.print('『走后门的时候，前面的穴居然在潮吹哦！』');
      else if (rand(2) === 0) era.print('『真是淫乱的肛门啊……』');
      else era.print('『后庭已经变得这么柔软了啊？』');
    } else if (ranked === 2) {
      if (rand(3) === 0) {
        era.print(
          talent(122)
            ? '『大哥哥的肛穴……好舒服啊…………』'
            : '『大姐姐的肛穴……好舒服啊…………』',
        );
      } else if (rand(2) === 0) era.print('『啊啊啊……肛穴发出啪啪啪的声音！』');
      else {
        era.print('少年拼命地挺动着腰');
        era.print(
          talent(122)
            ? '『摆脱处男了……用大哥哥的菊花摆脱处男了……』'
            : '『摆脱处男了……用大姐姐的菊花摆脱处男了……』',
        );
      }
    } else if (ranked === 3) {
      if (rand(3) === 0) era.print('『这个下等便器！』');
      else if (rand(2) === 0) era.print('『听说是免费的…又臭又脏呢』');
      else era.print('『好好来侍奉！』');
    } else {
      if (rand(3) === 0)
        era.print('『哈哈！！　后庭最棒啦！　用我的精液来给你灌肠！』');
      else if (rand(2) === 0) era.print('『呵呵～魔王大人！太感谢您了……』');
      else era.print('『哇哈哈！这个程度还不足以谢罪啊！』');
    }
  } else {
    if (rand(3) === 0) {
      era.print(`兽人巨汉，粗鲁地拿${she(cid)}来处理精液。`);
      era.print('『哇哈哈！只有屄穴还算有点用处！』');
    } else if (rand(2) === 0) {
      era.print(`妖精们排着队来侵犯${she(cid)}的屁股。`);
      era.print('『嘻嘻嘻嘻～真舒服…』');
    } else {
      era.print('肥胖的兽人正侵犯着肛门。');
      era.print('『啊哈哈！接受我的种子吧！！』');
    }
  }

  // 经验与珠结算
  if (count_a > 0) {
    era.print(`${era.get('expname:1') ?? ''}+${count_a}`);
    EraChara.get(cid).exp.set(1, EraChara.get(cid).exp.get(1) + count_a);
  }
  if (count_v > 0 && !talent(122)) {
    era.print(`${era.get('expname:0') ?? ''}+${count_v}`);
    EraChara.get(cid).exp.set(0, EraChara.get(cid).exp.get(0) + count_v);
  }
  if (count_a + count_v > 0) {
    era.print(`${era.get('expname:5') ?? ''}+${count_a + count_v}`);
    EraChara.get(cid).exp.set(
      5,
      EraChara.get(cid).exp.get(5) + (count_a + count_v),
    );
  }
  if (count_s > 0) {
    era.print(`${era.get('expname:20') ?? ''}+${count_s}`);
    EraChara.get(cid).exp.set(20, EraChara.get(cid).exp.get(20) + count_s);
  }
  if (count_f > 0) {
    era.print(`${era.get('expname:22') ?? ''}+${count_f}`);
    EraChara.get(cid).exp.set(22, EraChara.get(cid).exp.get(22) + count_f);
  }
  if (count_z > 0) {
    era.print(`${era.get('expname:56') ?? ''}+${count_z}`);
    EraChara.get(cid).exp.set(56, EraChara.get(cid).exp.get(56) + count_z);
  }
  if (count_a > 0) {
    era.print(`${palam_name(2)}点数+${count_a}`);
    EraChara.get(cid).jewel.add(2, count_a);
  }
  if (count_v > 0 && !talent(122)) {
    era.print(`${palam_name(1)}点数+${count_v}`);
    EraChara.get(cid).jewel.add(1, count_v);
  }

  const grader = talent(0) + talent(15) + talent(24) + talent(30) + talent(163);
  const local0 = Math.floor(
    ((count_a + count_v + count_s + count_z) * (10 + grader)) / 2,
  );
  if (local0 > 0) {
    if (cflag(661) > 50) {
      const bonus = Math.floor((local0 * cflag(661)) / 50);
      era.print(`${palam_name(6)}点数+${bonus}`);
      EraChara.get(cid).jewel.add(6, bonus);
    } else {
      era.print(`${palam_name(6)}点数+${local0}`);
      EraChara.get(cid).jewel.add(6, local0);
    }
    era.print(`${palam_name(8)}点数+${local0}`);
    EraChara.get(cid).jewel.add(8, local0);
  }
  if (count_a + count_v + count_s + count_z > 0) {
    era.print(
      `${palam_name(100)}点数+${count_a + count_v + count_s + count_z}`,
    );
    EraChara.get(cid).jewel.add(100, count_a + count_v + count_s + count_z);
  }
  era.print(
    `${name}的身体，被弄了${cflag(661) + cflag(662) + cflag(663) + cflag(664) + cflag(665)}次，精液流得到处都是……`,
  );

  // 战役经验结算（#469 起真身）：全体
  // 派遣中（CFLAG:1 == 12）的角色按本次示众台平均凌辱次数获得战斗经验
  if (era_flag.hero_campaign_active >= 1) {
    const exp_gain =
      Math.floor(
        (cflag(661) + cflag(662) + cflag(663) + cflag(664) + cflag(665)) / 5,
      ) + 1;
    for (const dispatched of era.getAddedCharacters()) {
      if (EraChara.get(dispatched).cflag.get(1) === 12) {
        EraChara.get(dispatched).exp.set(
          80,
          EraChara.get(dispatched).exp.get(80) + exp_gain,
        );
      }
    }
    era.print(`通过榨取攻略中的奴隶的能量获得了${exp_gain}点经验值`);
    // 上一行自带等待，调用点另有一个等待——
    // 两次等键都要还原，少一次玩家就少一次确认
    await era.waitAnyKey();
  }
  await era.waitAnyKey(); // WAIT

  // 精神达到极限则解放（第二支条件被第一支吞掉，不可达，照写）
  if ((EraChara.get(cid).jewel.get(100) || 0) > 120 + cflag(9) * 40) {
    era.print(`${name}的精神达到极限了……`);
    await era.printAndWait('*从示众台解放*');
    for (const slot of [661, 662, 663, 664, 665]) {
      EraChara.get(cid).cflag.set(slot, 0);
    }
    EraChara.get(cid).cflag.set(1, 0); // CFLAG:1 = 0
    EraChara.get(cid).cflag.set(777, 0); // CFLAG:777 = 0
  } else if ((EraChara.get(cid).jewel.get(100) || 0) > 120 + 150 * 40) {
    era.print(`${name}的精神达到极限了……`);
    await era.printAndWait('*从示众台解放*');
    for (const slot of [661, 662, 663, 664, 665]) {
      EraChara.get(cid).cflag.set(slot, 0);
    }
    EraChara.get(cid).cflag.set(1, 0);
    EraChara.get(cid).cflag.set(777, 0);
  }

  if (count_v > 0) {
    // 妊娠チェック（被调方是 #401 交付的真身，这张工单接入）
    EraChara.get(cid).cflag.set(
      107,
      EraChara.get(cid).cflag.get(107) + count_v,
    ); // CFLAG:107 += COUNT_V
    in_vagina_syoku_to_t(rand);
    conception_check_syoku_to_t(rand);
  }

  return 0; // （妊娠チェック + RETURN 0）
}

module.exports = { pillory };
