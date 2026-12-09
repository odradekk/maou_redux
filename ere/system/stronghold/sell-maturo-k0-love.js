/**
 * @file 黑市爱慕末路。
 *
 * 爱慕（TALENT:85）：按魔族（TALENT:314 == 9）、非魔族与售价分成 8 个末路族。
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
const k0_love_kojo = require('#/kojo/sell-maturo/k0-love.kojo');

/** love_matu_ge1m：爱慕 · 魔族 · 百万以上。 */
async function love_matu_ge1m(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔王军将军';
    route = 3;
  } else if (
    EraChara.get(cid).talent.knight === 1 ||
    EraChara.get(cid).talent.ninja === 1
  ) {
    buyer = '魔界贵族';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '堕落神的神官长';
    route = 1;
  } else {
    buyer = '魔界土豪';
    route = 0;
  }
  await k0_love_kojo['love_matu_ge1m_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await love_matu_ge1m_general(ctx);
  else if (route === 2) ending = await love_matu_ge1m_noble(ctx);
  else if (route === 1) ending = await love_matu_ge1m_high_priest(ctx);
  else if (route === 0) ending = await love_matu_ge1m_tycoon(ctx);
  return ending;
}

/** love_matu_ge1m_general：魔王军将军买下；结局 性奴隶。 */
async function love_matu_ge1m_general({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.sex_maniac === 1) {
    await k0_love_kojo['love_matu_ge1m_general_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_love_kojo['love_matu_ge1m_general_2']({
      TARGET: String(target_name),
    });
  }
  ending = '性奴隶';
  return ending;
}

/** love_matu_ge1m_noble：魔界贵族买下；结局 魔界贵族的情人。 */
async function love_matu_ge1m_noble({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_love_kojo['love_matu_ge1m_noble_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  } else {
    await k0_love_kojo['love_matu_ge1m_noble_2']({
      TARGET: String(target_name),
    });
  }
  ending = '魔界贵族的情人';
  return ending;
}

/** love_matu_ge1m_high_priest：堕落神的神官长买下；结局 菊奴女神官 / 性奴女神官。 */
async function love_matu_ge1m_high_priest({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.anal_maniac === 1) {
    await k0_love_kojo['love_matu_ge1m_high_priest_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '菊奴女神官';
  } else {
    await k0_love_kojo['love_matu_ge1m_high_priest_2']({
      TARGET: String(target_name),
    });
    ending = '性奴女神官';
  }
  return ending;
}

/** love_matu_ge1m_tycoon：魔界土豪买下；结局 生意助手 / 土豪的情人。 */
async function love_matu_ge1m_tycoon({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).abl.talk_skill >= 5) {
    await k0_love_kojo['love_matu_ge1m_tycoon_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '生意助手';
  } else {
    await k0_love_kojo['love_matu_ge1m_tycoon_2']({
      TARGET: String(target_name),
    });
    ending = '土豪的情人';
  }
  return ending;
}

/** love_matu_ge500k：爱慕 · 魔族 · 五十万以上。 */
async function love_matu_ge500k(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '黑帮首领';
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
  await k0_love_kojo['love_matu_ge500k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await love_matu_ge500k_gang_boss(ctx);
  else if (route === 2) ending = await love_matu_ge500k_lord(ctx);
  else if (route === 1) ending = await love_matu_ge500k_temple(ctx);
  else if (route === 0) ending = await love_matu_ge500k_merchant(ctx);
  return ending;
}

/** love_matu_ge500k_gang_boss：黑帮首领买下；结局 黑老大的情人。 */
async function love_matu_ge500k_gang_boss({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.thief === 1) {
    await k0_love_kojo['love_matu_ge500k_gang_boss_1']({
      TARGET: String(target_name),
    });
    ending = '黑老大的情人';
  } else {
    await k0_love_kojo['love_matu_ge500k_gang_boss_2']({
      TARGET: String(target_name),
    });
    ending = '黑老大的情人';
  }
  return ending;
}

/** love_matu_ge500k_lord：魔界地方领主买下；结局 领主的女仆 / 领主的玩物。 */
async function love_matu_ge500k_lord({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_love_kojo['love_matu_ge500k_lord_1']({
      TARGET: String(target_name),
    });
    ending = '领主的女仆';
  } else {
    await k0_love_kojo['love_matu_ge500k_lord_2']({
      TARGET: String(target_name),
    });
    ending = '领主的玩物';
  }
  return ending;
}

/** love_matu_ge500k_temple：堕落神的神殿买下；结局 邪神殿的菊奴 / 邪神殿的性奴。 */
async function love_matu_ge500k_temple({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.anal_maniac === 1) {
    await k0_love_kojo['love_matu_ge500k_temple_1']({
      TARGET: String(target_name),
    });
    ending = '邪神殿的菊奴';
  } else {
    await k0_love_kojo['love_matu_ge500k_temple_2']({
      TARGET: String(target_name),
    });
    ending = '邪神殿的性奴';
  }
  return ending;
}

/** love_matu_ge500k_merchant：魔界的大商人买下；结局 肉便器 / 商人的情人。 */
async function love_matu_ge500k_merchant({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_love_kojo['love_matu_ge500k_merchant_1']({
      TARGET: String(target_name),
    });
    ending = '肉便器';
  } else {
    await k0_love_kojo['love_matu_ge500k_merchant_2']({
      TARGET: String(target_name),
    });
    ending = '商人的情人';
  }
  return ending;
}

/** love_matu_ge100k：爱慕 · 魔族 · 十万以上。 */
async function love_matu_ge100k(ctx) {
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
    EraChara.get(cid).talent.mage === 1
  ) {
    buyer = '魔界学院';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '魔界大农场';
    route = 1;
  } else {
    buyer = '魔界商人';
    route = 0;
  }
  await k0_love_kojo['love_matu_ge100k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await love_matu_ge100k_officer(ctx);
  else if (route === 2) ending = await love_matu_ge100k_academy(ctx);
  else if (route === 1) ending = await love_matu_ge100k_farm(ctx);
  else if (route === 0) ending = await love_matu_ge100k_dealer(ctx);
  return ending;
}

/** love_matu_ge100k_officer：魔王军的士官买下；结局 士官的性奴。 */
async function love_matu_ge100k_officer({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.sex_maniac === 1) {
    await k0_love_kojo['love_matu_ge100k_officer_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_love_kojo['love_matu_ge100k_officer_2']({
      TARGET: String(target_name),
    });
  }
  ending = '士官的性奴';
  return ending;
}

/** love_matu_ge100k_academy：魔界学院买下；结局 人形奶牛 / 异种交配实验体。 */
async function love_matu_ge100k_academy({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_love_kojo['love_matu_ge100k_academy_1']({
      TARGET: String(target_name),
    });
    ending = '人形奶牛';
  } else {
    await k0_love_kojo['love_matu_ge100k_academy_2']({
      TARGET: String(target_name),
    });
    ending = '异种交配实验体';
  }
  return ending;
}

/** love_matu_ge100k_farm：魔界大农场买下；结局 大农场主的性奴隶。 */
async function love_matu_ge100k_farm({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.anal_maniac === 1) {
    await k0_love_kojo['love_matu_ge100k_farm_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  } else {
    await k0_love_kojo['love_matu_ge100k_farm_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '大农场主的性奴隶';
  return ending;
}

/** love_matu_ge100k_dealer：魔界商人买下；结局 肉便器 / 魔改肉块。 */
async function love_matu_ge100k_dealer({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_love_kojo['love_matu_ge100k_dealer_1']({
      TARGET: String(target_name),
    });
    ending = '肉便器';
  } else {
    await k0_love_kojo['love_matu_ge100k_dealer_2']({
      TARGET: String(target_name),
    });
    ending = '魔改肉块';
  }
  return ending;
}

/** love_matu_lt100k：爱慕 · 魔族 · 十万以下。 */
async function love_matu_lt100k(ctx) {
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
    buyer = '魔界的农场';
    route = 1;
  } else {
    buyer = '街角的公厕';
    route = 0;
  }
  await k0_love_kojo['love_matu_lt100k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await love_matu_lt100k_mine_owner(ctx);
  else if (route === 2) ending = await love_matu_lt100k_bar(ctx);
  else if (route === 1) ending = await love_matu_lt100k_farm(ctx);
  else if (route === 0) ending = await love_matu_lt100k_toilet(ctx);
  return ending;
}

/** love_matu_lt100k_mine_owner：魔界的矿山主买下；结局 矿山性奴。 */
async function love_matu_lt100k_mine_owner({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.sex_maniac === 1) {
    await k0_love_kojo['love_matu_lt100k_mine_owner_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_love_kojo['love_matu_lt100k_mine_owner_2']({
      TARGET: String(target_name),
    });
  }
  ending = '矿山性奴';
  return ending;
}

/** love_matu_lt100k_bar：魔界的酒吧买下；结局 酒馆女侍应。 */
async function love_matu_lt100k_bar({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_love_kojo['love_matu_lt100k_bar_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '酒馆女侍应';
  } else {
    await k0_love_kojo['love_matu_lt100k_bar_2']({
      TARGET: String(target_name),
    });
    ending = '酒馆女侍应';
  }
  return ending;
}

/** love_matu_lt100k_farm：魔界的农场买下；结局 农场主的性奴 / 农奴的共妻。 */
async function love_matu_lt100k_farm({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.anal_maniac === 1) {
    await k0_love_kojo['love_matu_lt100k_farm_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '农场主的性奴';
  } else {
    await k0_love_kojo['love_matu_lt100k_farm_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '农奴的共妻';
  }
  return ending;
}

/** love_matu_lt100k_toilet：街角的公厕买下；结局 肉便器。 */
async function love_matu_lt100k_toilet({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_love_kojo['love_matu_lt100k_toilet_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_love_kojo['love_matu_lt100k_toilet_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '肉便器';
  return ending;
}

/** love_other_ge1m：爱慕 · 非魔族 · 百万以上。 */
async function love_other_ge1m(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔王军的将军';
    route = 3;
  } else if (
    EraChara.get(cid).talent.knight === 1 ||
    EraChara.get(cid).talent.ninja === 1
  ) {
    buyer = '魔界贵族';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '堕落神的神官长';
    route = 1;
  } else {
    buyer = '魔界土豪';
    route = 0;
  }
  await k0_love_kojo['love_other_ge1m_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await love_other_ge1m_general(ctx);
  else if (route === 2) ending = await love_other_ge1m_noble(ctx);
  else if (route === 1) ending = await love_other_ge1m_high_priest(ctx);
  else if (route === 0) ending = await love_other_ge1m_tycoon(ctx);
  return ending;
}

/** love_other_ge1m_general：魔王军的将军买下；结局 魔界将军的性奴。 */
async function love_other_ge1m_general({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.sex_maniac === 1) {
    await k0_love_kojo['love_other_ge1m_general_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  } else {
    await k0_love_kojo['love_other_ge1m_general_2']({
      TARGET: String(target_name),
    });
  }
  ending = '魔界将军的性奴';
  return ending;
}

/** love_other_ge1m_noble：魔界贵族买下；结局 人体家具 / 贵族的宠物。 */
async function love_other_ge1m_noble({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_love_kojo['love_other_ge1m_noble_1']({
      TARGET: String(target_name),
    });
    ending = '人体家具';
  } else {
    await k0_love_kojo['love_other_ge1m_noble_2']({
      TARGET: String(target_name),
    });
    ending = '贵族的宠物';
  }
  return ending;
}

/** love_other_ge1m_high_priest：堕落神的神官长买下；结局 菊奴女神官 / 性奴女神官。 */
async function love_other_ge1m_high_priest({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.anal_maniac === 1) {
    await k0_love_kojo['love_other_ge1m_high_priest_1']({
      TARGET: String(target_name),
    });
    ending = '菊奴女神官';
  } else {
    await k0_love_kojo['love_other_ge1m_high_priest_2']({
      TARGET: String(target_name),
    });
    ending = '性奴女神官';
  }
  return ending;
}

/** love_other_ge1m_tycoon：魔界土豪买下；结局 宴客性奴 / 土豪的宠物。 */
async function love_other_ge1m_tycoon({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).abl.talk_skill >= 5) {
    await k0_love_kojo['love_other_ge1m_tycoon_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '宴客性奴';
  } else {
    await k0_love_kojo['love_other_ge1m_tycoon_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '土豪的宠物';
  }
  return ending;
}

/** love_other_ge500k：爱慕 · 非魔族 · 五十万以上。 */
async function love_other_ge500k(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '黑帮首领';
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
  await k0_love_kojo['love_other_ge500k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await love_other_ge500k_gang_boss(ctx);
  else if (route === 2) ending = await love_other_ge500k_lord(ctx);
  else if (route === 1) ending = await love_other_ge500k_temple(ctx);
  else if (route === 0) ending = await love_other_ge500k_merchant(ctx);
  return ending;
}

/** love_other_ge500k_gang_boss：黑帮首领买下；结局 驯化的宠物。 */
async function love_other_ge500k_gang_boss({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.thief === 1) {
    await k0_love_kojo['love_other_ge500k_gang_boss_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  } else {
    await k0_love_kojo['love_other_ge500k_gang_boss_2']({
      TARGET: String(target_name),
    });
  }
  ending = '驯化的宠物';
  return ending;
}

/** love_other_ge500k_lord：魔界地方领主买下；结局 人形奶牛 / 宴客肉被子。 */
async function love_other_ge500k_lord({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_love_kojo['love_other_ge500k_lord_1']({
      TARGET: String(target_name),
    });
    ending = '人形奶牛';
  } else {
    await k0_love_kojo['love_other_ge500k_lord_2']({
      TARGET: String(target_name),
    });
    ending = '宴客肉被子';
  }
  return ending;
}

/** love_other_ge500k_temple：堕落神的神殿买下；结局 神殿的菊奴 / 神殿的性奴。 */
async function love_other_ge500k_temple({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.anal_maniac === 1) {
    await k0_love_kojo['love_other_ge500k_temple_1']({
      TARGET: String(target_name),
    });
    ending = '神殿的菊奴';
  } else {
    await k0_love_kojo['love_other_ge500k_temple_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '神殿的性奴';
  }
  return ending;
}

/** love_other_ge500k_merchant：魔界的大商人买下；结局 肉便器 / 大商人的宠物。 */
async function love_other_ge500k_merchant({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_love_kojo['love_other_ge500k_merchant_1']({
      TARGET: String(target_name),
    });
    ending = '肉便器';
  } else {
    await k0_love_kojo['love_other_ge500k_merchant_2']({
      TARGET: String(target_name),
    });
    ending = '大商人的宠物';
  }
  return ending;
}

/** love_other_ge100k：爱慕 · 非魔族 · 十万以上。 */
async function love_other_ge100k(ctx) {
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
    EraChara.get(cid).talent.mage === 1
  ) {
    buyer = '魔界学院';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '魔界大农场';
    route = 1;
  } else {
    buyer = '魔界商人';
    route = 0;
  }
  await k0_love_kojo['love_other_ge100k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await love_other_ge100k_officer(ctx);
  else if (route === 2) ending = await love_other_ge100k_academy(ctx);
  else if (route === 1) ending = await love_other_ge100k_farm(ctx);
  else if (route === 0) ending = await love_other_ge100k_dealer(ctx);
  return ending;
}

/** love_other_ge100k_officer：魔王军的士官买下；结局 士官的性奴。 */
async function love_other_ge100k_officer({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.sex_maniac === 1) {
    await k0_love_kojo['love_other_ge100k_officer_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  } else {
    await k0_love_kojo['love_other_ge100k_officer_2']({
      TARGET: String(target_name),
    });
  }
  ending = '士官的性奴';
  return ending;
}

/** love_other_ge100k_academy：魔界学院买下；结局 淫虫的苗床 / 学生的玩具。 */
async function love_other_ge100k_academy({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_love_kojo['love_other_ge100k_academy_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '淫虫的苗床';
  } else {
    await k0_love_kojo['love_other_ge100k_academy_2']({
      TARGET: String(target_name),
    });
    ending = '学生的玩具';
  }
  return ending;
}

/** love_other_ge100k_farm：魔界大农场买下；结局 农场主的菊奴 / 农场主的性奴。 */
async function love_other_ge100k_farm({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.anal_maniac === 1) {
    await k0_love_kojo['love_other_ge100k_farm_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '农场主的菊奴';
  } else {
    await k0_love_kojo['love_other_ge100k_farm_2']({
      TARGET: String(target_name),
    });
    ending = '农场主的性奴';
  }
  return ending;
}

/** love_other_ge100k_dealer：魔界商人买下；结局 肉便器。 */
async function love_other_ge100k_dealer({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_love_kojo['love_other_ge100k_dealer_1']({});
  } else {
    await k0_love_kojo['love_other_ge100k_dealer_2']({
      TARGET: String(target_name),
    });
  }
  ending = '肉便器';
  return ending;
}

/** love_other_lt100k：爱慕 · 非魔族 · 十万以下。 */
async function love_other_lt100k(ctx) {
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
    buyer = '魔界的农场';
    route = 1;
  } else {
    buyer = '街角的公厕';
    route = 0;
  }
  await k0_love_kojo['love_other_lt100k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await love_other_lt100k_mine_owner(ctx);
  else if (route === 2) ending = await love_other_lt100k_bar(ctx);
  else if (route === 1) ending = await love_other_lt100k_farm(ctx);
  else if (route === 0) ending = await love_other_lt100k_toilet(ctx);
  // 这一档的结局一律是下面这个：原文的赋值在所有末路之后，覆盖各末路的返回值。
  ending = '肉便器';
  return ending;
}

/** love_other_lt100k_mine_owner：魔界的矿山主买下；结局 矿山性奴。 */
async function love_other_lt100k_mine_owner({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.sex_maniac === 1) {
    await k0_love_kojo['love_other_lt100k_mine_owner_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_love_kojo['love_other_lt100k_mine_owner_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '矿山性奴';
  return ending;
}

/** love_other_lt100k_bar：魔界的酒吧买下；结局 酒馆女侍应。 */
async function love_other_lt100k_bar({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_love_kojo['love_other_lt100k_bar_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  } else {
    await k0_love_kojo['love_other_lt100k_bar_2']({
      SHE: String(she(cid)),
      TARGET: String(target_name),
    });
  }
  ending = '酒馆女侍应';
  return ending;
}

/** love_other_lt100k_farm：魔界的农场买下；结局 乳牛奴隶 / 异种交配家畜。 */
async function love_other_lt100k_farm({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_love_kojo['love_other_lt100k_farm_1']({
      TARGET: String(target_name),
    });
    ending = '乳牛奴隶';
  } else {
    await k0_love_kojo['love_other_lt100k_farm_2']({
      TARGET: String(target_name),
    });
    ending = '异种交配家畜';
  }
  return ending;
}

/** love_other_lt100k_toilet：街角的公厕买下；结局 沿用族末行赋值。 */
async function love_other_lt100k_toilet({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_love_kojo['love_other_lt100k_toilet_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_love_kojo['love_other_lt100k_toilet_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  return ending;
}

/** 末路族表：k0_route 给出的编号 → 该族的买家选择与末路分派函数。 */
const ROUTES = {
  love_matu_ge1m,
  love_matu_ge500k,
  love_matu_ge100k,
  love_matu_lt100k,
  love_other_ge1m,
  love_other_ge500k,
  love_other_ge100k,
  love_other_lt100k,
};

/** 正文表：末路编号 → 输出该末路正文并返回结局名的函数。 */
const ENDINGS = {
  love_matu_ge1m_general,
  love_matu_ge1m_noble,
  love_matu_ge1m_high_priest,
  love_matu_ge1m_tycoon,
  love_matu_ge500k_gang_boss,
  love_matu_ge500k_lord,
  love_matu_ge500k_temple,
  love_matu_ge500k_merchant,
  love_matu_ge100k_officer,
  love_matu_ge100k_academy,
  love_matu_ge100k_farm,
  love_matu_ge100k_dealer,
  love_matu_lt100k_mine_owner,
  love_matu_lt100k_bar,
  love_matu_lt100k_farm,
  love_matu_lt100k_toilet,
  love_other_ge1m_general,
  love_other_ge1m_noble,
  love_other_ge1m_high_priest,
  love_other_ge1m_tycoon,
  love_other_ge500k_gang_boss,
  love_other_ge500k_lord,
  love_other_ge500k_temple,
  love_other_ge500k_merchant,
  love_other_ge100k_officer,
  love_other_ge100k_academy,
  love_other_ge100k_farm,
  love_other_ge100k_dealer,
  love_other_lt100k_mine_owner,
  love_other_lt100k_bar,
  love_other_lt100k_farm,
  love_other_lt100k_toilet,
};

module.exports = { ROUTES, ENDINGS };
