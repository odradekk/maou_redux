/**
 * @file 调教指令 50–59「特殊」族：com50-59 真身 + com_able_family 的 50-59 号
 * 可执行性判定 + equip_com53/54/57/58/59 持续效果 + TRAIN_MESSAGE_A/B 分支
 * （issue #224，阶段 4 轴 A J14）。
 *
 * == 本族边界 ==
 *
 * - COM50 的自动调教段属于工单 #218，本模块不重复实现。
 * - get_adv_com 没有 50-59 的升格规则，故不注册。
 * - COM55 只调用自身 PRINTL，**不**调用 train_message_b；它的反应是
 *   source-check 结算末尾的 TRAIN_MESSAGE_A 分支。其余 A 分支不存在，
 *   显式注册 no-op，不能误落公共分发器的占位输出。
 * - EQUIP 链由 com-family.js 按链序消费，本模块只注册 53/54/57/58/59；
 *   55/56 无持续函数。
 *
 * == 变量承载 ==
 *
 * SOURCE / LOSEBASE 对应 source / deltabase（后者存负值）；TEQUIP 属 train。
 * CFLAG:31 属 event，经 chara(cid).event.媚药残留度 跨域写；CFLAG:5/32/491/
 * 499 属 train，经本域门面。CFLAG:480-489 是录像槽的动态有限区间，按
 * SAVE_ID 间接寻址，保留为本模块受限 helper，不能泛化成裸动态寻址惯例。
 * EXP:50/57/73 属 dungeon，跨域写经门面；其余经验属 train。录像内容
 * TFLAG:32 属 kojo，经 game.kojo；录像开始状况 FLAG:22、TFLAG:30/200 和
 * 物品都已有 train 门面。EX_FLAG:4444 与 MONEY 的同步记账复用 era_exflag /
 * era_flag 的既有具名包装层。
 *
 * SUISEI_STR 由出售/展示侧消费，COM53 本体没有读写。
 * 本工单不预填或操作 yml/TStr.yml；录像内容文本建模留给 #5 的遗留项。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_exflag = require('#/era-utils/era-exflag');
const era_flag = require('#/era-utils/era-flag');
const era_item = require('#/era-utils/era-item');
const era_tflag = require('#/era-utils/era-tflag');
const {
  com_able_family,
  com_family,
  equip_com_family,
} = require('#/system/train/com-family');
const {
  train_message_a_family,
  train_message_b,
  train_message_b_family,
} = require('#/system/train/train-message');
const { clothtype_text } = require('#/utils/clothtype-utils');
const { chara_name, chara_nickname } = require('#/utils/callname-utils');
const { MASTER } = require('#/utils/master');
const { idiv, percent_floor } = require('#/utils/numeric');
const { EXPLV } = require('#/data/exp-level-const');
const { PALAMLV } = require('#/data/palam-level-const');
const { NOITEM } = require('#/data/noitem-const');
const { CLOTH_BIT } = require('#/data/chara-const');

/** 本文件没有未移植的调用；口上台词分发随轴 B 实现。 */

const target_id = () => era_flag.target;
const tq = (cid, index) => EraChara.get(cid).tequip.get(index);
const tal = (cid, index) => EraChara.get(cid).talent.get(index);
const abl = (cid, index) => Math.floor(EraChara.get(cid).abl.get(index));
const palam = (cid, index) => EraChara.get(cid).param.get(index);
const src = (cid, index) => EraChara.get(cid).source.get(index);
const set_src = (cid, index, value) =>
  EraChara.get(cid).source.set(index, value);
const add_src = (cid, index, value) =>
  EraChara.get(cid).source.add(index, value);
const add_lose = (cid, index, value) =>
  EraChara.get(cid).deltabase.add(index, -value);
const has_item = (index) =>
  (era.get(`item:${index}`) || 0) > 0 || NOITEM.value !== 0;
const target_name = () => chara_name(target_id());

/** 两个角色同为非男人 / 同为男人时的同性经验共通段。 */
function same_sex_exp(cid, player, gain) {
  if (!tal(cid, 122) && !tal(player, 122)) {
    era.print(`百合经验+${gain}`);
    EraChara.get(cid).exp.set(40, EraChara.get(cid).exp.get(40) + gain);
  } else if (tal(cid, 122) && tal(player, 122)) {
    era.print(`断背经验+${gain}`);
    EraChara.get(cid).exp.set(41, EraChara.get(cid).exp.get(41) + gain);
  }
}

/** PALAM:5（欲情）五档倍率（百分比），COM53/54/58 的同形段。 */
function lust_factor(cid) {
  if (palam(cid, 5) < PALAMLV[1]) return 80;
  if (palam(cid, 5) < PALAMLV[2]) return 90;
  if (palam(cid, 5) < PALAMLV[3]) return 100;
  if (palam(cid, 5) < PALAMLV[4]) return 110;
  return 120;
}

/** 六档数组按 ABL 等级取值；5 以上落 ELSE 档。 */
const tier = (values, level) => values[Math.min(level, values.length - 1)];

/**
 * COM54 的开启 / 持续公共数值段。
 * @param {number} cid 目标
 * @returns {{a: number, b: number}}
 */
function outdoor_sources(cid) {
  let a = 500;
  let b = 500;
  a = percent_floor(a, lust_factor(cid));

  const exposure = abl(cid, 17);
  const [extra, factor] = tier(
    [
      [0, 100],
      [50, 120],
      [150, 140],
      [400, 160],
      [750, 200],
      [1300, 300],
    ],
    exposure,
  );
  add_src(cid, 7, extra);
  add_src(cid, 10, extra);
  a = percent_floor(a, factor);
  a = percent_floor(a, tier([80, 100, 130, 160, 200, 300], abl(cid, 21)));

  if (tal(cid, 28)) a = percent_floor(a, 150);
  if (tal(cid, 33)) a = percent_floor(a, 150);
  if (tal(cid, 10)) b = percent_floor(b, 200);
  if (tal(cid, 35)) b = percent_floor(b, 200);
  if (tal(cid, 89)) {
    a = percent_floor(a, 200);
    b = percent_floor(b, 50);
  }

  add_src(cid, 12, a);
  add_src(cid, 14, b);
  add_src(cid, 16, idiv(a, 2));
  return { a, b };
}

/** COM57 开启/持续的公共数值段；露出/抖M倍率由调用点给出。 */
function shame_sources(cid, exposure_factors, maso_factors) {
  let a = 500;
  let b = 500;
  a = percent_floor(a, tier([100, 110, 120, 130, 140], palam_level5(cid)));

  const exposure = abl(cid, 17);
  const source_by_exposure = [
    [0, 0, 600, 1000, 1000],
    [150, 150, 500, 0, 0],
    [300, 300, 400, 0, 0],
    [600, 600, 300, 0, 0],
    [1000, 1000, 200, 0, 0],
    [1800, 1800, 100, 0, 0],
  ];
  const [s7, s10, s13, s14, s15] = tier(source_by_exposure, exposure);
  add_src(cid, 7, s7);
  add_src(cid, 10, s10);
  add_src(cid, 13, s13);
  add_src(cid, 14, s14);
  add_src(cid, 15, s15);
  a = percent_floor(a, tier(exposure_factors, exposure));
  a = percent_floor(a, tier(maso_factors, abl(cid, 21)));

  if (tal(cid, 21)) a = percent_floor(a, 80);
  if (tal(cid, 22)) a = percent_floor(a, 80);
  if (tal(cid, 23)) a = percent_floor(a, 250);
  if (tal(cid, 33)) a = percent_floor(a, 150);
  if (tal(cid, 10)) b = percent_floor(b, 150);
  if (tal(cid, 35)) b = percent_floor(b, 300);
  if (tal(cid, 80)) a = percent_floor(a, 150);
  b = percent_floor(b, 120);
  if (tal(cid, 113)) add_src(cid, 3, 500);
  add_src(cid, 16, 500);
  a = percent_floor(a, 150);
  b = percent_floor(b, 120);

  add_src(cid, 12, a);
  add_src(cid, 14, b);
  add_src(cid, 16, idiv(a, 2));
  return { a, b };
}

/** COM58 开启/持续的公共数值段。 */
function bath_sources(cid, base_a) {
  let a = base_a;
  let b = 50;
  a = percent_floor(a, lust_factor(cid));

  const exposure = abl(cid, 17);
  const [extra, factor] = tier(
    [
      [0, 100],
      [50, 110],
      [80, 120],
      [100, 130],
      [200, 140],
      [300, 150],
    ],
    exposure,
  );
  add_src(cid, 7, extra);
  add_src(cid, 10, extra);
  a = percent_floor(a, factor);
  a = percent_floor(a, tier([100, 110, 120, 130, 140, 150], abl(cid, 21)));

  if (tal(cid, 28)) a = percent_floor(a, 150);
  if (tal(cid, 33)) a = percent_floor(a, 150);
  if (tal(cid, 10)) b = percent_floor(b, 110);
  if (tal(cid, 35)) b = percent_floor(b, 120);

  add_src(cid, 12, a);
  add_src(cid, 14, b);
  add_src(cid, 16, idiv(a, 2));
  return { a, b };
}

/** COM59 开启/持续的公共数值段。 */
function newlywed_sources(cid) {
  let a = 500;
  let b = 100;
  a = percent_floor(a, tier([100, 110, 120, 130, 140], palam_level5(cid)));

  const exposure = abl(cid, 17);
  const [s11, s10, s12, s14, s15, factor] = tier(
    [
      [0, 0, 100, 100, 100, 60],
      [50, 150, 500, 300, 0, 100],
      [100, 300, 100, 50, 0, 160],
      [150, 600, 50, 0, 0, 200],
      [200, 1000, 0, 0, 0, 260],
      [300, 2000, 0, 0, 0, 380],
    ],
    exposure,
  );
  add_src(cid, 11, s11);
  add_src(cid, 10, s10);
  add_src(cid, 12, s12);
  add_src(cid, 14, s14);
  add_src(cid, 15, s15);
  a = percent_floor(a, factor);
  a = percent_floor(a, tier([100, 120, 140, 160, 180, 200], abl(cid, 10)));
  a = percent_floor(a, tier([100, 120, 140, 160, 180, 200], abl(cid, 16)));

  if (tal(cid, 21)) a = percent_floor(a, 80);
  if (tal(cid, 22)) a = percent_floor(a, 80);
  if (tal(cid, 23)) a = percent_floor(a, 150);
  if (tal(cid, 63)) a = percent_floor(a, 150);
  if (tal(cid, 10)) b = percent_floor(b, 150);
  if (tal(cid, 35)) b = percent_floor(b, 120);
  if (tal(cid, 33)) a = percent_floor(a, 50);
  if (tal(cid, 15)) b = percent_floor(b, 200);
  if (tal(cid, 85)) a = percent_floor(a, 250);
  if (tal(cid, 76)) a = percent_floor(a, 180);

  add_src(cid, 3, a);
  add_src(cid, 14, b);
  add_src(cid, 16, a);
  return { a, b };
}

/** PALAM:5 为 0..4 五档（COM57/59 的低档从 ×1 开始）。 */
function palam_level5(cid) {
  if (palam(cid, 5) < PALAMLV[1]) return 0;
  if (palam(cid, 5) < PALAMLV[2]) return 1;
  if (palam(cid, 5) < PALAMLV[3]) return 2;
  if (palam(cid, 5) < PALAMLV[4]) return 3;
  return 4;
}

/** COM59 两处共用的主人经验累积段。 */
function newlywed_master_exp(cid) {
  if (era_flag.assiplay !== 0) return;
  if (abl(cid, 10) >= 3) era_tflag.set(30, era_tflag.get(30) + 10);
  if (tal(cid, 85)) era_tflag.set(30, era_tflag.get(30) + 20);
  if (tal(cid, 76)) era_tflag.set(30, era_tflag.get(30) + 5);
  if (tal(cid, 88)) era_tflag.set(30, era_tflag.get(30) + 30);
}

/**
 * COM53 启动时清理的录像帧区：480..489。
 *
 * 启动循环就是这十格；实际记录槽另由 set_video_record 限制在 460..489。
 */
function clear_video_records(cid) {
  for (let index = 480; index <= 489; index += 1) {
    EraChara.get(cid).cflag.set(index, 0);
  }
}

/** COM53 的动态录像帧槽：SAVE_ID = CFLAG:491 + 459（460..489）。 */
function set_video_record(cid, frame, value) {
  const index = frame + 459;
  if (index < 460 || index > 489) {
    throw new RangeError(`录像帧槽越界：${index}`);
  }
  EraChara.get(cid).cflag.set(index, value);
}

/** com50：润滑液。 */
async function com50({ target, player }) {
  const cid = target;
  era.print('润滑液');
  await train_message_b();
  set_src(cid, 10, 10000);
  set_src(cid, 12, 300);
  era_item.lubricant.count -= 1;
  same_sex_exp(cid, player, 1);
  return 1;
}

/** com51：媚药。 */
async function com51({ target, player, assi }) {
  const cid = target;
  era.print('媚药');
  await train_message_b();

  let lose0 = 300;
  let lose1 = 300;
  if (tal(MASTER, 55)) {
    lose0 -= 150;
    lose1 -= 150;
  } else if (assi >= 0 && tal(assi, 55)) {
    lose0 -= 150;
    lose1 -= 150;
  }
  const drug_exp = EraChara.get(cid).exp.get(57);
  lose0 += tier([300, 50, 0, -50, -100], drug_exp_level(drug_exp));

  set_src(cid, 14, 2000);
  if (tal(cid, 46)) {
    lose0 -= 100;
    set_src(cid, 7, 500);
    set_src(cid, 14, 1000);
    set_src(cid, 11, 10000);
  } else {
    set_src(cid, 11, 5000);
  }
  add_lose(cid, 0, Math.max(lose0, 0)); // 体力损耗不低于 0
  add_lose(cid, 1, lose1);

  same_sex_exp(cid, player, 1);
  era.print('药物经验+1');
  EraChara.get(cid).exp.set(57, EraChara.get(cid).exp.get(57) + 1);
  EraChara.get(cid).tequip.set(21, 1);
  if (!tq(cid, 90)) era_item.aphrodisiac.count -= 1;
  EraChara.get(cid).cflag.set(31, EraChara.get(cid).cflag.get(31) + 1);
  if (tal(cid, 46)) EraChara.get(cid).cflag.set(32, 1);
  return 1;
}

/** com52：利尿剂。 */
async function com52({ target, player, assi }) {
  const cid = target;
  era.print('利尿剂');
  await train_message_b();

  let lose0 = 120;
  let lose1 = 120;
  if (tal(MASTER, 55)) {
    lose0 += 50;
    lose1 += 50;
  } else if (assi >= 0 && tal(assi, 55)) {
    lose0 += 50;
    lose1 += 50;
  }
  lose0 += tier(
    [120, 30, 0, -30, -40],
    drug_exp_level(EraChara.get(cid).exp.get(57)),
  );
  add_lose(cid, 0, lose0);
  add_lose(cid, 1, lose1);
  set_src(cid, 14, 2000);
  set_src(cid, 15, 150);

  same_sex_exp(cid, player, 1);
  era.print('药物经验+1');
  EraChara.get(cid).exp.set(57, EraChara.get(cid).exp.get(57) + 1);
  EraChara.get(cid).tequip.set(22, 1);
  if (!tq(cid, 90)) era_item.diuretic.count -= 1;
  return 1;
}

/** EXP:57 的 COM51/52 五档（EXPLV:1/2/3/5；档号直接保留断点）。 */
function drug_exp_level(value) {
  if (value < EXPLV[1]) return 0;
  if (value < EXPLV[2]) return 1;
  if (value < EXPLV[3]) return 2;
  if (value < EXPLV[5]) return 3;
  return 4;
}

/** com53：水晶球录像开关。 */
async function com53({ target }) {
  const cid = target;
  await train_message_b(); // ：切换前消息看旧 TEQUIP
  if (EraChara.get(cid).tequip.get(53)) {
    EraChara.get(cid).tequip.set(53, 0);
    era_item.crystal_ball_mana.count -= 1;
    return 1;
  }

  EraChara.get(cid).tequip.set(53, 1);
  EraChara.get(cid).cflag.set(491, 0);
  clear_video_records(cid);
  let snapshot = 0;
  for (const [index, bit] of [
    [54, 1],
    [58, 2],
    [59, 4],
    [44, 8],
    [11, 16],
    [13, 32],
    [46, 64],
    [89, 128],
    [90, 256],
    [18, 512],
  ]) {
    if (tq(cid, index)) snapshot |= bit;
  }
  era_flag.video_start_state = snapshot;
  return 1;
}

/** equip_com53。 */
async function equip_com53() {
  const cid = target_id();
  let video_max = 10 + 4 * EraChara.get(cid).cflag.get(499);
  const frame = EraChara.get(cid).cflag.get(491);

  if (frame === 0) {
    EraChara.get(cid).cflag.set(491, EraChara.get(cid).cflag.get(491) + 1); // 首 tick 不记入录像
  } else if (frame <= video_max) {
    let record = era_flag.selectcom;
    if (era_flag.assiplay && !tal(era_flag.assi, 122)) record += 1000;
    if (era_flag.assiplay && tal(era_flag.assi, 122)) record += 2000;
    set_video_record(cid, frame, record);
    era.print(`＜视频拍摄中${frame}/${video_max}＞`);
    EraChara.get(cid).cflag.set(491, EraChara.get(cid).cflag.get(491) + 1);
    add_lose(cid, 1, 50);

    let a = 370;
    let b = 1750;
    let c = 700;
    a = percent_floor(a, lust_factor(cid));
    a = percent_floor(a, tier([40, 60, 80, 100, 110, 120], abl(cid, 10)));
    const exposure = abl(cid, 17);
    a = percent_floor(a, tier([80, 100, 130, 160, 200, 300], exposure));
    c = percent_floor(c, tier([200, 170, 140, 100, 80, 60], exposure));
    if (tal(cid, 80)) a = percent_floor(a, 200);
    if (tal(cid, 28)) a = percent_floor(a, 150);
    if (tal(cid, 10)) c = percent_floor(c, 170);
    if (tal(cid, 89)) {
      a = percent_floor(a, 200);
      b = percent_floor(b, 120);
      c = percent_floor(c, 50);
    }
    add_src(cid, 10, a);
    add_src(cid, 12, b);
    add_src(cid, 14, c);
  }

  if (abl(cid, 17) >= 2 && EraChara.get(cid).cflag.get(491) > 1) {
    era.print('拍摄经验＋１');
    EraChara.get(cid).exp.set(70, EraChara.get(cid).exp.get(70) + 1);
  }

  if (EraChara.get(cid).cflag.get(491) > video_max) {
    era.print('＜魔力耗尽了，录像拍摄将要结束＞');
    era.print('要给水晶球充能吗？');
    // PRINTFORM + PRINTL 合成同一行；按钮化是为了与
    // era.input() 的本轮快捷键白名单对接。
    era.print(`已充能${EraChara.get(cid).cflag.get(499)}次。充能费用为500G。`);
    era.printButton('充能', 1);
    // 裸 PRINTL 落在 [1] 行之后 → 真空行（#595）
    era.println();
    era.printButton('不了', 2);
    const result = await era.input();
    if (result === 2) {
      EraChara.get(cid).tequip.set(53, 0);
      era_item.crystal_ball_mana.count -= 1;
      EraChara.get(cid).cflag.set(499, 0);
      era.print('＜魔力耗尽了，录像拍摄结束＞');
    } else if (result === 1) {
      EraChara.get(cid).cflag.set(499, EraChara.get(cid).cflag.get(499) + 1);
      if (EraChara.get(cid).cflag.get(499) <= 5) {
        era_flag.money -= 500;
        era_exflag.legit_money -= 500;
        video_max = 10 + 4 * EraChara.get(cid).cflag.get(499);
        era.print(`水晶球容量扩充为${video_max}次。`);
      } else {
        EraChara.get(cid).tequip.set(53, 0);
        era_item.crystal_ball_mana.count -= 1;
        EraChara.get(cid).cflag.set(499, 0);
        era.print('＜已经无法再充能了＞');
        era.print('＜魔力耗尽了，录像拍摄结束＞');
      }
    }
  }

  if (era_flag.assiplay === 0 && abl(cid, 7) >= 3) {
    era_tflag.set(30, era_tflag.get(30) + 1);
  }
  return 1;
}

/** com54：野外PLAY。 */
async function com54({ target }) {
  const cid = target;
  era.print('野外ＰＬＡＹ');
  await train_message_b();
  if (EraChara.get(cid).tequip.get(54)) {
    EraChara.get(cid).tequip.set(54, 0);
    return 1;
  }
  add_lose(cid, 1, 150);
  outdoor_sources(cid);
  EraChara.get(cid).tequip.set(54, 1);
  if (!EraChara.get(cid).cflag.get(5)) {
    era.print('异常经验＋１');
    EraChara.get(cid).exp.set(50, EraChara.get(cid).exp.get(50) + 1);
    EraChara.get(cid).cflag.set(5, 1);
  }
  return 1;
}

/** equip_com54。 */
async function equip_com54() {
  const cid = target_id();
  era.print('＜野外ＰＬＡＹ中＞');
  add_lose(cid, 0, 50);
  add_lose(cid, 1, 100);
  outdoor_sources(cid);
  same_sex_exp(cid, era_flag.player, 1);
  if (era_flag.assiplay === 0 && abl(cid, 17) >= 3) {
    era_tflag.set(30, era_tflag.get(30) + 1);
  }
  return 1;
}

/** com55：放置PLAY。消息在 A 阶段，见 register。 */
async function com55({ target }) {
  const cid = target;
  era.print('什么都不做');
  add_lose(cid, 1, 10);
  set_src(cid, 14, 50);
  set_src(cid, 12, tier([10, 30, 60, 100, 150], palam_level5(cid)));
  set_src(cid, 3, tier([0, 20, 40, 70, 110, 150], abl(cid, 16)));
  const maso = abl(cid, 21);
  set_src(
    cid,
    3,
    percent_floor(src(cid, 3), tier([80, 100, 130, 140, 170, 200], maso)),
  );
  set_src(
    cid,
    12,
    percent_floor(src(cid, 12), tier([80, 100, 120, 140, 150, 170], maso)),
  );
  const [s10, s11] = tier(
    [
      [0, 0],
      [20, 30],
      [40, 70],
      [70, 120],
      [110, 180],
      [150, 250],
    ],
    maso,
  );
  set_src(cid, 10, s10);
  set_src(cid, 11, s11);
  if (palam(cid, 5) >= PALAMLV[3]) era_tflag.set(200, 1);
  return 1;
}

/** com56：交谈。 */
async function com56({ target, player }) {
  const cid = target;
  era.print(tq(cid, 53) ? '介绍自己' : '交谈');
  await train_message_b();

  if (tal(cid, 85) && abl(cid, 10) >= 5) {
    add_lose(cid, 1, 10);
  } else if (tal(cid, 85)) {
    add_lose(cid, 0, 10);
    add_lose(cid, 1, 10);
  } else if (abl(cid, 10) >= 3) {
    add_lose(cid, 0, 10);
    add_lose(cid, 1, 30);
  } else {
    add_lose(cid, 0, 20);
    add_lose(cid, 1, 50);
  }

  if (tal(cid, 85)) {
    set_src(cid, 16, 60);
  } else if (abl(cid, 10) >= 5) {
    set_src(cid, 15, 10);
    set_src(cid, 16, 50);
  } else if (abl(cid, 10) >= 4) {
    set_src(cid, 15, 20);
    set_src(cid, 16, 40);
  } else if (abl(cid, 10) >= 3) {
    set_src(cid, 15, 30);
    set_src(cid, 16, 30);
  } else if (abl(cid, 10) >= 2) {
    set_src(cid, 15, 40);
    set_src(cid, 16, 20);
  } else {
    set_src(cid, 15, 50);
    set_src(cid, 16, 10);
  }
  add_src(cid, 16, tier([10, 30, 60, 100, 150], palam_level4(cid, 4)));
  add_src(cid, 16, tier([0, 20, 40, 70, 110, 150], abl(cid, 16)));
  set_src(
    cid,
    16,
    percent_floor(
      src(cid, 16),
      tier([90, 100, 110, 120, 130, 140], abl(cid, 15)),
    ),
  );

  if (tq(cid, 53)) {
    set_src(cid, 12, 1000);
    const exposure = abl(cid, 17);
    set_src(cid, 4, tier([0, 10, 50, 100, 200, 400], exposure));
    if (exposure >= 4) add_src(cid, 10, exposure === 4 ? 50 : 100);
    if (tal(cid, 28)) {
      set_src(cid, 4, percent_floor(src(cid, 4), 120));
      set_src(cid, 12, percent_floor(src(cid, 12), 120));
    }
    if (tal(cid, 89)) {
      set_src(cid, 4, percent_floor(src(cid, 4), 160));
      set_src(cid, 12, percent_floor(src(cid, 12), 160));
      set_src(cid, 10, percent_floor(src(cid, 10), 160));
    }
    if (
      tal(cid, 89) ||
      tal(cid, 85) ||
      abl(cid, 10) >= 3 ||
      abl(cid, 11) >= 4 ||
      exposure >= 2
    ) {
      era_tflag.set(32, era_tflag.get(32) | 2);
    }
  }

  let gain = tier([1, 1, 2, 2, 3], palam_level4(cid, 4));
  if (tal(cid, 85) && era_flag.assiplay === 0) gain *= 2;
  gain += tier([0, 1, 1, 2, 2, 3], abl(player, 15));
  era.print(`调教会话经验＋${gain}`);
  EraChara.get(cid).exp.set(73, EraChara.get(cid).exp.get(73) + gain);
  if (abl(cid, 71) > 1 && gain > 2) {
    era.print(`歌唱经验+${gain + abl(cid, 71) - 2}`);
    EraChara.get(cid).exp.set(
      71,
      EraChara.get(cid).exp.get(71) + (gain + abl(cid, 71) - 2),
    );
  }
  if (abl(cid, 72) > 1 && tq(cid, 54) && gain > 2) {
    era.print(`舞蹈经验+${gain + abl(cid, 72) - 2}`);
    EraChara.get(cid).exp.set(
      72,
      EraChara.get(cid).exp.get(72) + (gain + abl(cid, 72) - 2),
    );
  }
  if (EraChara.get(cid).cflag.get(2) >= 1000 && era_flag.assiplay === 0) {
    era.print(`爱情经验+${gain}`);
    EraChara.get(cid).exp.set(23, EraChara.get(cid).exp.get(23) + gain);
  }
  return 1;
}

/** PALAM 某项相对 PALAMLV:1..4 的五档序号。 */
function palam_level4(cid, index) {
  if (palam(cid, index) < PALAMLV[1]) return 0;
  if (palam(cid, index) < PALAMLV[2]) return 1;
  if (palam(cid, index) < PALAMLV[3]) return 2;
  if (palam(cid, index) < PALAMLV[4]) return 3;
  return 4;
}

/** com57：羞耻PLAY。 */
async function com57({ target }) {
  const cid = target;
  era.print('羞耻ＰＬＡＹ');
  await train_message_b();
  if (EraChara.get(cid).tequip.get(57)) {
    EraChara.get(cid).tequip.set(57, 0);
    return 1;
  }
  add_lose(cid, 1, 200);
  shame_sources(
    cid,
    [60, 100, 160, 200, 260, 380],
    [100, 120, 140, 160, 180, 200],
  );
  EraChara.get(cid).tequip.set(57, 1);
  if (
    EraChara.get(cid).cflag.get(2) >= 1000 &&
    abl(cid, 17) >= 3 &&
    era_flag.assiplay === 0
  ) {
    era.print('爱情经验+1');
    EraChara.get(cid).exp.set(23, EraChara.get(cid).exp.get(23) + 1);
  }
  return 1;
}

/** equip_com57。 */
async function equip_com57() {
  const cid = target_id();
  era.print('＜羞耻ＰＬＡＹ中＞');
  add_lose(cid, 0, 10);
  add_lose(cid, 1, 100);
  shame_sources(
    cid,
    [30, 100, 200, 360, 460, 580],
    [110, 120, 130, 140, 160, 180],
  );
  same_sex_exp(cid, era_flag.player, 1);
  if (era_flag.assiplay === 0 && abl(cid, 17) >= 3)
    era_tflag.set(30, era_tflag.get(30) + 1);
  return 1;
}

/** com58：浴室PLAY。 */
async function com58({ target }) {
  const cid = target;
  era.print('浴室ＰＬＡＹ');
  await train_message_b();
  if (EraChara.get(cid).tequip.get(58)) {
    if (EraChara.get(cid).tequip.get(18)) EraChara.get(cid).tequip.set(18, 0); // 必须先清淋浴
    EraChara.get(cid).tequip.set(58, 0);
    return 1;
  }
  add_lose(cid, 1, 30);
  bath_sources(cid, 100);
  EraChara.get(cid).tequip.set(58, 1);
  return 1;
}

/** equip_com58。 */
async function equip_com58() {
  const cid = target_id();
  era.print('＜浴室ＰＬＡＹ中＞');
  add_lose(cid, 0, 20);
  add_lose(cid, 1, 50);
  bath_sources(cid, 70);
  same_sex_exp(cid, era_flag.player, 1);
  if (era_flag.assiplay === 0 && abl(cid, 10) >= 1)
    era_tflag.set(30, era_tflag.get(30) + 1);
  if (era_flag.assiplay === 0 && abl(cid, 16) >= 3)
    era_tflag.set(30, era_tflag.get(30) + 1);
  return 1;
}

/** com59：新妻PLAY。 */
async function com59({ target }) {
  const cid = target;
  era.print('新妻ＰＬＡＹ');
  await train_message_b();
  if (EraChara.get(cid).tequip.get(59)) {
    EraChara.get(cid).tequip.set(59, 0);
    return 1;
  }
  add_lose(cid, 1, 30);
  newlywed_sources(cid);
  EraChara.get(cid).tequip.set(59, 1);
  newlywed_master_exp(cid);
  if (EraChara.get(cid).cflag.get(2) >= 1000 && era_flag.assiplay === 0) {
    era.print('爱情经验+2');
    EraChara.get(cid).exp.set(23, EraChara.get(cid).exp.get(23) + 2);
  }
  return 1;
}

/** equip_com59。 */
async function equip_com59() {
  const cid = target_id();
  era.print('＜新妻ＰＬＡＹ中＞');
  newlywed_sources(cid);
  same_sex_exp(cid, era_flag.player, 1);
  newlywed_master_exp(cid);
  if (EraChara.get(cid).cflag.get(2) >= 1000 && era_flag.assiplay === 0) {
    era.print('爱情经验+1');
    EraChara.get(cid).exp.set(23, EraChara.get(cid).exp.get(23) + 1);
  }
  return 1;
}

// —— com_able_family 的 50–59 号可用性检查 ——

com_able_family.register(50, async () => {
  const cid = target_id();
  if (
    era_flag.order_filter & 2 ||
    !has_item(25) ||
    tq(cid, 90) ||
    tq(cid, 55) ||
    tq(cid, 18)
  )
    return 0;
  return 1;
});

com_able_family.register(51, async () => {
  const cid = target_id();
  if (era_flag.order_filter & 2) return 0;
  if (!has_item(26) && !tq(cid, 90)) return 0;
  if (tal(cid, 56) || tq(cid, 55)) return 0;
  return 1;
});

com_able_family.register(52, async () => {
  const cid = target_id();
  if (era_flag.order_filter & 2) return 0;
  if (!has_item(27) && !tq(cid, 90)) return 0;
  if (tal(cid, 56) && !tq(cid, 90)) return 0;
  if (EraChara.get(cid).tequip.get(22) || tq(cid, 59) || tq(cid, 55)) return 0;
  return 1;
});

com_able_family.register(53, async () => {
  const cid = target_id();
  if (EraChara.get(cid).tequip.get(53)) return 1;
  if (era_tflag.get(224) === 555) return 0;
  return has_item(6) && has_item(28) ? 1 : 0;
});

com_able_family.register(54, async () => {
  const cid = target_id();
  if (EraChara.get(cid).tequip.get(54)) return 1;
  if (!has_item(18) || (abl(cid, 10) <= 2 && abl(cid, 21) <= 2)) return 0;
  if (tq(cid, 90) || tq(cid, 55) || tq(cid, 58) || tq(cid, 59)) return 0;
  return 1;
});

com_able_family.register(55, async () => (tq(target_id(), 55) ? 0 : 1));

com_able_family.register(56, async () => {
  const cid = target_id();
  return era_tflag.get(899) || tq(cid, 45) || tq(cid, 90) || tq(cid, 88)
    ? 0
    : 1;
});

com_able_family.register(57, async () => {
  const cid = target_id();
  if (EraChara.get(cid).tequip.get(57)) return 1;
  if (!has_item(16) || abl(cid, 10) <= 1) return 0;
  if (
    tq(cid, 54) ||
    tq(cid, 58) ||
    tq(cid, 90) ||
    tq(cid, 89) ||
    tq(cid, 88) ||
    tq(cid, 55) ||
    tq(cid, 59)
  )
    return 0;
  return 1;
});

com_able_family.register(58, async () => {
  const cid = target_id();
  if (EraChara.get(cid).tequip.get(58)) return 1;
  if (abl(cid, 10) <= 1) return 0;
  if (tal(cid, 124) && abl(cid, 10) <= 2) return 0;
  if (
    era_flag.assi > 0 &&
    tal(era_flag.assi, 124) &&
    abl(era_flag.assi, 10) <= 2
  )
    return 0;
  if (
    tq(cid, 54) ||
    tq(cid, 57) ||
    tq(cid, 90) ||
    tq(cid, 89) ||
    tq(cid, 88) ||
    tq(cid, 55) ||
    tq(cid, 59)
  )
    return 0;
  const worn = EraChara.get(cid).cflag.get(40);
  if (
    worn &&
    era_flag.clothing_system &&
    (worn !== CLOTH_BIT.SPECIAL || EraChara.get(cid).cflag.get(42) <= 70)
  )
    return 0;
  return 1;
});

com_able_family.register(59, async () => {
  const cid = target_id();
  if (EraChara.get(cid).tequip.get(59)) return 1;
  if (!has_item(19) || era_flag.assiplay || abl(cid, 0) <= 2) return 0;
  if (
    tq(cid, 54) ||
    tq(cid, 57) ||
    tq(cid, 58) ||
    tq(cid, 90) ||
    tq(cid, 89) ||
    tq(cid, 88) ||
    tq(cid, 55)
  )
    return 0;
  return EraChara.get(cid).cflag.get(40) && era_flag.clothing_system ? 0 : 1;
});

// —— TRAIN_MESSAGE_B：50–59 的 B 文 ——

train_message_b_family.register(50, async () => {
  era.print(`${clothtype_text(target_id())}的${target_name()}被涂满了润滑液…`);
});

train_message_b_family.register(51, async () => {
  const cid = target_id();
  if (tq(cid, 90)) {
    era.print('伸出了带有催淫液体的触手、');
  } else if (tq(cid, 55)) {
    era.print('媚药的成分、开始渗透到体内了、');
  } else {
    let line = `${chara_name(era_flag.player)}抱着${target_name()}`;
    if (abl(era_flag.player, 12) >= 3) line += '嘴对嘴';
    if (abl(cid, 10) <= 2) line += '强行';
    era.print(`${line}灌入媚药。`);
  }
  era.print(`${target_name()}呼吸紊乱、面颊发红、全身开始滚烫起来了…`);
});

train_message_b_family.register(52, async () => {
  const cid = target_id();
  if (tq(cid, 90)) {
    era.print('伸出了极细的触手、把利尿剂直接射到尿道里了…');
  } else {
    let line = `${chara_name(era_flag.player)}抱着${target_name()}`;
    if (abl(era_flag.player, 12) >= 3) line += '嘴对嘴';
    if (abl(cid, 10) <= 2) line += '强行';
    era.print(`${line}灌入利尿剂。`);
  }
  if (era_tflag.get(899) === 0) {
    era.print(
      `${target_name()}呼吸紊乱、${!tal(cid, 45) && !tal(cid, 310) ? '梨花带雨地' : ''}忍耐着尿意…`,
    );
  }
});

train_message_b_family.register(53, async () => {
  era.print(
    EraChara.get(target_id()).tequip.get(53)
      ? '★★★录像摄影结束★★★'
      : '★★★录像摄影开始★★★',
  );
});

train_message_b_family.register(54, async () => {
  const cid = target_id();
  if (EraChara.get(cid).tequip.get(54)) {
    era.print('回到了房间……');
    return;
  }
  let line = `${clothtype_text(cid)}的${target_name()}`;
  if (era_flag.assi > 0) {
    const assi = era_flag.assi;
    const same_cloth = [40, 41, 42].every(
      (index) =>
        EraChara.get(cid).cflag.get(index) ===
        EraChara.get(assi).cflag.get(index),
    );
    line += same_cloth
      ? `和${chara_name(assi)}`
      : `和${clothtype_text(assi)}的${chara_name(assi)}`;
  }
  line +=
    EraChara.get(cid).cflag.get(40) & CLOTH_BIT.SPECIAL &&
    EraChara.get(cid).cflag.get(42) === 71
      ? `被绳子拴着、跟${chara_nickname(MASTER)}出去了…`
      : `戴着颈圈、跟着${chara_nickname(MASTER)}出去了…`;
  era.print(line);
});

train_message_b_family.register(56, async () => {
  era.print(`${chara_name(era_flag.player)}对${target_name()}说话了…`);
});

train_message_b_family.register(57, async () => {
  const cid = target_id();
  era.print(
    EraChara.get(cid).tequip.get(57)
      ? `${target_name()}离开了镜子…`
      : `${clothtype_text(cid)}的${target_name()}被推到镜子前…`,
  );
});

train_message_b_family.register(58, async () => {
  era.print(
    EraChara.get(target_id()).tequip.get(58)
      ? `${chara_name(era_flag.player)}带${target_name()}回了房间…`
      : `${chara_name(era_flag.player)}带${target_name()}去了浴室…`,
  );
});

train_message_b_family.register(59, async () => {
  const cid = target_id();
  if (EraChara.get(cid).tequip.get(59)) {
    era.print(`${target_name()}的围裙脱了下来…`);
    return;
  }
  const skin = tal(cid, 244)
    ? '蓝色的'
    : tal(cid, 253)
      ? '褐色的'
      : tal(cid, 255)
        ? '白皙的'
        : '';
  era.print(`${target_name()}${skin}肌肤被围裙包裹着…`);
});

// —— TRAIN_MESSAGE_A：仅 COM55 有分支；其余显式 no-op。 ——
//
// A55 分支的实现**不在这里**：#402 把放置 PLAY 的正文挪进了
// train-message.js 的公共射精链末支（TFLAG:0/1/18 那条
// IF/ELSEIF 链的最后一支，排在绝顶段之前；族分发在绝顶段之后跑，
// 同回合既落「放置 PLAY」又落绝顶时两处行序会颠倒）。注册保留为空实现，
// 让「缺失 = 族工单未完成 → 占位行」的语义对 55 保持精确。

train_message_a_family.register(55, async () => {});

for (const id of [50, 51, 52, 53, 54, 56, 57, 58, 59]) {
  train_message_a_family.register(id, async () => {});
}

// —— 分发族注册 ——

com_family.register(50, com50);
com_family.register(51, com51);
com_family.register(52, com52);
com_family.register(53, com53);
com_family.register(54, com54);
com_family.register(55, com55);
com_family.register(56, com56);
com_family.register(57, com57);
com_family.register(58, com58);
com_family.register(59, com59);

equip_com_family.register(53, equip_com53);
equip_com_family.register(54, equip_com54);
equip_com_family.register(57, equip_com57);
equip_com_family.register(58, equip_com58);
equip_com_family.register(59, equip_com59);

module.exports = {
  bath_sources,
  clear_video_records,
  com50,
  com51,
  com52,
  com53,
  com54,
  com55,
  com56,
  com57,
  com58,
  com59,
  equip_com53,
  equip_com54,
  equip_com57,
  equip_com58,
  equip_com59,
  newlywed_sources,
  outdoor_sources,
  shame_sources,
};
