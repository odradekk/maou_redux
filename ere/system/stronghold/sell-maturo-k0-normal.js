/**
 * @file 黑市常态末路。
 *
 * 常态（三项素质都不满足）：按魔族（TALENT:314 == 9）、非魔族与售价分成 6 个末路族。
 * 每个末路族先定买家与末路编号，再交给该末路的函数输出正文；文案与随机
 * 消费顺序逐字沿用拆分前的黑市末路，末路编号由 sell-maturo-k0 的 k0_route 给出。
 *
 * 变量语义：ABL 下标 2/3/15 = 私处/肛门感觉/话术；CFLAG 下标 9 = 等级；
 * TALENT 下标 75-77/85 = 性爱狂/淫乱/尻穴狂/爱慕，110/114/119 = 巨乳/
 * 爆乳/超乳，122 = 男人，200-207 = 八类职业，204 = 肉便器，314 = 种族。
 */

'use strict';

const EraChara = require('#/era-utils/era-chara');
const { she } = require('#/utils/chara-utils');
const k0_normal_kojo = require('#/kojo/sell-maturo/k0-normal.kojo');

/** normal_matu_ge500k：常态 · 魔族 · 五十万以上。 */
async function normal_matu_ge500k(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔王军的高级将校';
    route = 3;
  } else if (
    EraChara.get(cid).talent.knight === 1 ||
    EraChara.get(cid).talent.ninja === 1
  ) {
    buyer = '魔界地方领主';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '堕落神的神殿';
    route = 1;
  } else {
    buyer = '魔界的大商人';
    route = 0;
  }
  await k0_normal_kojo['normal_matu_ge500k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await normal_matu_ge500k_high_officer(ctx);
  else if (route === 2) ending = await normal_matu_ge500k_lord(ctx);
  else if (route === 1) ending = await normal_matu_ge500k_temple(ctx);
  else if (route === 0) ending = await normal_matu_ge500k_merchant(ctx);
  return ending;
}

/** normal_matu_ge500k_high_officer：魔王军的高级将校买下；结局 高级将校的性奴 / 高级将校的宠物。 */
async function normal_matu_ge500k_high_officer({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.sex_maniac === 1) {
    await k0_normal_kojo['normal_matu_ge500k_high_officer_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '高级将校的性奴';
  } else {
    await k0_normal_kojo['normal_matu_ge500k_high_officer_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '高级将校的宠物';
  }
  return ending;
}

/** normal_matu_ge500k_lord：魔界地方领主买下；结局 人形奶牛 / 领主孩子的玩具。 */
async function normal_matu_ge500k_lord({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_normal_kojo['normal_matu_ge500k_lord_1']({
      TARGET: String(target_name),
    });
    ending = '人形奶牛';
  } else {
    await k0_normal_kojo['normal_matu_ge500k_lord_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '领主孩子的玩具';
  }
  return ending;
}

/** normal_matu_ge500k_temple：堕落神的神殿买下；结局 神殿的奴隶 / 堕落神的信徒。 */
async function normal_matu_ge500k_temple({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_normal_kojo['normal_matu_ge500k_temple_1']({
      TARGET: String(target_name),
    });
    ending = '神殿的奴隶';
  } else {
    await k0_normal_kojo['normal_matu_ge500k_temple_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '堕落神的信徒';
  }
  return ending;
}

/** normal_matu_ge500k_merchant：魔界的大商人买下；结局 肉便器 / 性奴隶。 */
async function normal_matu_ge500k_merchant({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_normal_kojo['normal_matu_ge500k_merchant_1']({
      TARGET: String(target_name),
    });
    ending = '肉便器';
  } else {
    await k0_normal_kojo['normal_matu_ge500k_merchant_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '性奴隶';
  }
  return ending;
}

/** normal_matu_ge100k：常态 · 魔族 · 十万以上。 */
async function normal_matu_ge100k(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔王军的士官';
    route = 3;
  } else if (
    EraChara.get(cid).talent.knight === 1 ||
    EraChara.get(cid).talent.ninja === 1
  ) {
    buyer = '魔界的妓院';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '魔界大农场';
    route = 1;
  } else {
    buyer = '魔界的赌场';
    route = 0;
  }
  await k0_normal_kojo['normal_matu_ge100k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await normal_matu_ge100k_officer(ctx);
  else if (route === 2) ending = await normal_matu_ge100k_brothel(ctx);
  else if (route === 1) ending = await normal_matu_ge100k_farm(ctx);
  else if (route === 0) ending = await normal_matu_ge100k_casino(ctx);
  return ending;
}

/** normal_matu_ge100k_officer：魔王军的士官买下；结局 士官的性奴。 */
async function normal_matu_ge100k_officer({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.sex_maniac === 1) {
    await k0_normal_kojo['normal_matu_ge100k_officer_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  } else {
    await k0_normal_kojo['normal_matu_ge100k_officer_2']({
      TARGET: String(target_name),
    });
  }
  ending = '士官的性奴';
  return ending;
}

/** normal_matu_ge100k_brothel：魔界的妓院买下；结局 橱窗娼妇。 */
async function normal_matu_ge100k_brothel({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_normal_kojo['normal_matu_ge100k_brothel_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  } else {
    await k0_normal_kojo['normal_matu_ge100k_brothel_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '橱窗娼妇';
  return ending;
}

/** normal_matu_ge100k_farm：魔界大农场买下；结局 大农场里的玩具。 */
async function normal_matu_ge100k_farm({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.anal_maniac === 1) {
    await k0_normal_kojo['normal_matu_ge100k_farm_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_normal_kojo['normal_matu_ge100k_farm_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '大农场里的玩具';
  return ending;
}

/** normal_matu_ge100k_casino：魔界的赌场买下；结局 赌场肉便器 / 赌场赠品。 */
async function normal_matu_ge100k_casino({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_normal_kojo['normal_matu_ge100k_casino_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '赌场肉便器';
  } else {
    await k0_normal_kojo['normal_matu_ge100k_casino_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '赌场赠品';
  }
  return ending;
}

/** normal_matu_lt100k：常态 · 魔族 · 十万以下。 */
async function normal_matu_lt100k(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔界的矿山主';
    route = 3;
  } else if (
    EraChara.get(cid).talent.knight === 1 ||
    EraChara.get(cid).talent.ninja === 1
  ) {
    buyer = '魔界的酒吧';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '触手小屋';
    route = 1;
  } else {
    buyer = '公厕';
    route = 0;
  }
  await k0_normal_kojo['normal_matu_lt100k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await normal_matu_lt100k_mine_owner(ctx);
  else if (route === 2) ending = await normal_matu_lt100k_bar(ctx);
  else if (route === 1) ending = await normal_matu_lt100k_tentacle_hut(ctx);
  else if (route === 0) ending = await normal_matu_lt100k_toilet(ctx);
  return ending;
}

/** normal_matu_lt100k_mine_owner：魔界的矿山主买下；结局 矿山性奴。 */
async function normal_matu_lt100k_mine_owner({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).abl.vagina_feeling >= 5) {
    await k0_normal_kojo['normal_matu_lt100k_mine_owner_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_normal_kojo['normal_matu_lt100k_mine_owner_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '矿山性奴';
  return ending;
}

/** normal_matu_lt100k_bar：魔界的酒吧买下；结局 酒吧的玩具。 */
async function normal_matu_lt100k_bar({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_normal_kojo['normal_matu_lt100k_bar_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  } else {
    await k0_normal_kojo['normal_matu_lt100k_bar_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '酒吧的玩具';
  return ending;
}

/** normal_matu_lt100k_tentacle_hut：触手小屋买下；结局 触手的苗床。 */
async function normal_matu_lt100k_tentacle_hut({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_normal_kojo['normal_matu_lt100k_tentacle_hut_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_normal_kojo['normal_matu_lt100k_tentacle_hut_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '触手的苗床';
  return ending;
}

/** normal_matu_lt100k_toilet：公厕买下；结局 公众肉便器。 */
async function normal_matu_lt100k_toilet({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_normal_kojo['normal_matu_lt100k_toilet_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_normal_kojo['normal_matu_lt100k_toilet_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '公众肉便器';
  return ending;
}

/** normal_other_ge500k：常态 · 非魔族 · 五十万以上。 */
async function normal_other_ge500k(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔王军的高级将校';
    route = 3;
  } else if (
    EraChara.get(cid).talent.knight === 1 ||
    EraChara.get(cid).talent.ninja === 1
  ) {
    buyer = '魔界地方领主';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '堕落神的神殿';
    route = 1;
  } else {
    buyer = '魔界的大商人';
    route = 0;
  }
  await k0_normal_kojo['normal_other_ge500k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await normal_other_ge500k_high_officer(ctx);
  else if (route === 2) ending = await normal_other_ge500k_lord(ctx);
  else if (route === 1) ending = await normal_other_ge500k_temple(ctx);
  else if (route === 0) ending = await normal_other_ge500k_merchant(ctx);
  return ending;
}

/** normal_other_ge500k_high_officer：魔王军的高级将校买下；结局 高级将校的性奴 / 高级将校的宠物。 */
async function normal_other_ge500k_high_officer({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.sex_maniac === 1) {
    await k0_normal_kojo['normal_other_ge500k_high_officer_1']({
      SHE: String(she(cid)),
      TARGET: String(target_name),
    });
    ending = '高级将校的性奴';
  } else {
    await k0_normal_kojo['normal_other_ge500k_high_officer_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '高级将校的宠物';
  }
  return ending;
}

/** normal_other_ge500k_lord：魔界地方领主买下；结局 人形奶牛 / 领主孩子的玩具。 */
async function normal_other_ge500k_lord({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_normal_kojo['normal_other_ge500k_lord_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '人形奶牛';
  } else {
    await k0_normal_kojo['normal_other_ge500k_lord_2']({
      TARGET: String(target_name),
    });
    ending = '领主孩子的玩具';
  }
  return ending;
}

/** normal_other_ge500k_temple：堕落神的神殿买下；结局 堕落神的性奴 / 堕落神的信徒。 */
async function normal_other_ge500k_temple({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_normal_kojo['normal_other_ge500k_temple_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '堕落神的性奴';
  } else {
    await k0_normal_kojo['normal_other_ge500k_temple_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '堕落神的信徒';
  }
  return ending;
}

/** normal_other_ge500k_merchant：魔界的大商人买下；结局 肉便器 / 大商人的宠物。 */
async function normal_other_ge500k_merchant({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_normal_kojo['normal_other_ge500k_merchant_1']({
      TARGET: String(target_name),
    });
    ending = '肉便器';
  } else {
    await k0_normal_kojo['normal_other_ge500k_merchant_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '大商人的宠物';
  }
  return ending;
}

/** normal_other_ge100k：常态 · 非魔族 · 十万以上。 */
async function normal_other_ge100k(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔王军的士官';
    route = 3;
  } else if (
    EraChara.get(cid).talent.knight === 1 ||
    EraChara.get(cid).talent.ninja === 1
  ) {
    buyer = '魔界的妓院';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '魔界大农场';
    route = 1;
  } else {
    buyer = '魔界的赌场';
    route = 0;
  }
  await k0_normal_kojo['normal_other_ge100k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await normal_other_ge100k_officer(ctx);
  else if (route === 2) ending = await normal_other_ge100k_brothel(ctx);
  else if (route === 1) ending = await normal_other_ge100k_farm(ctx);
  else if (route === 0) ending = await normal_other_ge100k_casino(ctx);
  return ending;
}

/** normal_other_ge100k_officer：魔王军的士官买下；结局 士官的性奴。 */
async function normal_other_ge100k_officer({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).abl.vagina_feeling >= 5) {
    await k0_normal_kojo['normal_other_ge100k_officer_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_normal_kojo['normal_other_ge100k_officer_2']({
      TARGET: String(target_name),
    });
  }
  ending = '士官的性奴';
  return ending;
}

/** normal_other_ge100k_brothel：魔界的妓院买下；结局 异种专用娼妇。 */
async function normal_other_ge100k_brothel({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_normal_kojo['normal_other_ge100k_brothel_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  } else {
    await k0_normal_kojo['normal_other_ge100k_brothel_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '异种专用娼妇';
  return ending;
}

/** normal_other_ge100k_farm：魔界大农场买下；结局 乳牛奴隶 / 家畜奴隶。 */
async function normal_other_ge100k_farm({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_normal_kojo['normal_other_ge100k_farm_1']({
      TARGET: String(target_name),
    });
    ending = '乳牛奴隶';
  } else {
    await k0_normal_kojo['normal_other_ge100k_farm_2']({
      TARGET: String(target_name),
    });
    ending = '家畜奴隶';
  }
  return ending;
}

/** normal_other_ge100k_casino：魔界的赌场买下；结局 赌场的肉便器 / 赌场的狗。 */
async function normal_other_ge100k_casino({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_normal_kojo['normal_other_ge100k_casino_1']({
      TARGET: String(target_name),
    });
    ending = '赌场的肉便器';
  } else {
    await k0_normal_kojo['normal_other_ge100k_casino_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '赌场的狗';
  }
  return ending;
}

/** normal_other_lt100k：常态 · 非魔族 · 十万以下。 */
async function normal_other_lt100k(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔界的矿山主';
    route = 3;
  } else if (
    EraChara.get(cid).talent.knight === 1 ||
    EraChara.get(cid).talent.ninja === 1
  ) {
    buyer = '魔界的酒吧';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '触手小屋';
    route = 1;
  } else {
    buyer = '公厕';
    route = 0;
  }
  await k0_normal_kojo['normal_other_lt100k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await normal_other_lt100k_mine_owner(ctx);
  else if (route === 2) ending = await normal_other_lt100k_bar(ctx);
  else if (route === 1) ending = await normal_other_lt100k_tentacle_hut(ctx);
  else if (route === 0) ending = await normal_other_lt100k_toilet(ctx);
  return ending;
}

/** normal_other_lt100k_mine_owner：魔界的矿山主买下；结局 矿山性奴。 */
async function normal_other_lt100k_mine_owner({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).abl.vagina_feeling >= 5) {
    await k0_normal_kojo['normal_other_lt100k_mine_owner_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_normal_kojo['normal_other_lt100k_mine_owner_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '矿山性奴';
  return ending;
}

/** normal_other_lt100k_bar：魔界的酒吧买下；结局 酒吧的玩具。 */
async function normal_other_lt100k_bar({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_normal_kojo['normal_other_lt100k_bar_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  } else {
    await k0_normal_kojo['normal_other_lt100k_bar_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '酒吧的玩具';
  return ending;
}

/** normal_other_lt100k_tentacle_hut：触手小屋买下；结局 触手的苗床。 */
async function normal_other_lt100k_tentacle_hut({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_normal_kojo['normal_other_lt100k_tentacle_hut_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_normal_kojo['normal_other_lt100k_tentacle_hut_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '触手的苗床';
  return ending;
}

/** normal_other_lt100k_toilet：公厕买下；结局 公众肉便器。 */
async function normal_other_lt100k_toilet({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_normal_kojo['normal_other_lt100k_toilet_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_normal_kojo['normal_other_lt100k_toilet_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '公众肉便器';
  return ending;
}

/** 末路族表：k0_route 给出的编号 → 该族的买家选择与末路分派函数。 */
const ROUTES = {
  normal_matu_ge500k,
  normal_matu_ge100k,
  normal_matu_lt100k,
  normal_other_ge500k,
  normal_other_ge100k,
  normal_other_lt100k,
};

/** 正文表：末路编号 → 输出该末路正文并返回结局名的函数。 */
const ENDINGS = {
  normal_matu_ge500k_high_officer,
  normal_matu_ge500k_lord,
  normal_matu_ge500k_temple,
  normal_matu_ge500k_merchant,
  normal_matu_ge100k_officer,
  normal_matu_ge100k_brothel,
  normal_matu_ge100k_farm,
  normal_matu_ge100k_casino,
  normal_matu_lt100k_mine_owner,
  normal_matu_lt100k_bar,
  normal_matu_lt100k_tentacle_hut,
  normal_matu_lt100k_toilet,
  normal_other_ge500k_high_officer,
  normal_other_ge500k_lord,
  normal_other_ge500k_temple,
  normal_other_ge500k_merchant,
  normal_other_ge100k_officer,
  normal_other_ge100k_brothel,
  normal_other_ge100k_farm,
  normal_other_ge100k_casino,
  normal_other_lt100k_mine_owner,
  normal_other_lt100k_bar,
  normal_other_lt100k_tentacle_hut,
  normal_other_lt100k_toilet,
};

module.exports = { ROUTES, ENDINGS };
