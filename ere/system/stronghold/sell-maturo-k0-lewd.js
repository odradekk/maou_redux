/**
 * @file 黑市淫乱末路。
 *
 * 淫乱（TALENT:76）：按魔族（TALENT:314 == 9）、非魔族与售价分成 8 个末路族。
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
const k0_lewd_kojo = require('#/kojo/sell-maturo/k0-lewd.kojo');

/** lewd_matu_ge1m：淫乱 · 魔族 · 百万以上。 */
async function lewd_matu_ge1m(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔界的谍报机关';
    route = 3;
  } else if (
    EraChara.get(cid).talent.knight === 1 ||
    EraChara.get(cid).talent.ninja === 1
  ) {
    buyer = '魔界的高级妓院';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '堕落神的神官长';
    route = 1;
  } else {
    buyer = '魔界大富豪';
    route = 0;
  }
  await k0_lewd_kojo['lewd_matu_ge1m_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await lewd_matu_ge1m_spy_agency(ctx);
  else if (route === 2) ending = await lewd_matu_ge1m_high_brothel(ctx);
  else if (route === 1) ending = await lewd_matu_ge1m_high_priest(ctx);
  else if (route === 0) ending = await lewd_matu_ge1m_magnate(ctx);
  return ending;
}

/** lewd_matu_ge1m_spy_agency：魔界的谍报机关买下；结局 魔界的谍报员 / 谍报组织的提审官。 */
async function lewd_matu_ge1m_spy_agency({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).cflag.level >= 100) {
    await k0_lewd_kojo['lewd_matu_ge1m_spy_agency_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '魔界的谍报员';
  } else {
    await k0_lewd_kojo['lewd_matu_ge1m_spy_agency_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '谍报组织的提审官';
  }
  return ending;
}

/** lewd_matu_ge1m_high_brothel：魔界的高级妓院买下；结局 乳交娼妇 / 高级娼妇。 */
async function lewd_matu_ge1m_high_brothel({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_matu_ge1m_high_brothel_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '乳交娼妇';
  } else {
    await k0_lewd_kojo['lewd_matu_ge1m_high_brothel_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '高级娼妇';
  }
  return ending;
}

/** lewd_matu_ge1m_high_priest：堕落神的神官长买下；结局 堕落神的祭品 / 堕落神的巫女。 */
async function lewd_matu_ge1m_high_priest({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_matu_ge1m_high_priest_1']({
      TARGET: String(target_name),
    });
    ending = '堕落神的祭品';
  } else {
    await k0_lewd_kojo['lewd_matu_ge1m_high_priest_2']({
      TARGET: String(target_name),
    });
    ending = '堕落神的巫女';
  }
  return ending;
}

/** lewd_matu_ge1m_magnate：魔界大富豪买下；结局 妊娠便器 / 扩张奴隶。 */
async function lewd_matu_ge1m_magnate({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_lewd_kojo['lewd_matu_ge1m_magnate_1']({
      SHE: String(she(cid)),
      TARGET: String(target_name),
    });
    ending = '妊娠便器';
  } else {
    await k0_lewd_kojo['lewd_matu_ge1m_magnate_2']({
      SHE: String(she(cid)),
      TARGET: String(target_name),
    });
    ending = '扩张奴隶';
  }
  return ending;
}

/** lewd_matu_ge500k：淫乱 · 魔族 · 五十万以上。 */
async function lewd_matu_ge500k(ctx) {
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
    buyer = '魔界的高级酒吧';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '堕落神的神殿';
    route = 1;
  } else {
    buyer = '魔界的好事之徒';
    route = 0;
  }
  await k0_lewd_kojo['lewd_matu_ge500k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await lewd_matu_ge500k_high_officer(ctx);
  else if (route === 2) ending = await lewd_matu_ge500k_high_bar(ctx);
  else if (route === 1) ending = await lewd_matu_ge500k_temple(ctx);
  else if (route === 0) ending = await lewd_matu_ge500k_busybody(ctx);
  return ending;
}

/** lewd_matu_ge500k_high_officer：魔王军的高级将校买下；结局 高级将校的保镖 / 高级将校的情人。 */
async function lewd_matu_ge500k_high_officer({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).cflag.level >= 50) {
    await k0_lewd_kojo['lewd_matu_ge500k_high_officer_1']({
      TARGET: String(target_name),
    });
    ending = '高级将校的保镖';
  } else {
    await k0_lewd_kojo['lewd_matu_ge500k_high_officer_2']({
      TARGET: String(target_name),
    });
    ending = '高级将校的情人';
  }
  return ending;
}

/** lewd_matu_ge500k_high_bar：魔界的高级酒吧买下；结局 高级酒馆的女侍应 / 高级酒馆的表演者。 */
async function lewd_matu_ge500k_high_bar({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_matu_ge500k_high_bar_1']({
      TARGET: String(target_name),
    });
    ending = '高级酒馆的女侍应';
  } else {
    await k0_lewd_kojo['lewd_matu_ge500k_high_bar_2']({
      TARGET: String(target_name),
    });
    ending = '高级酒馆的表演者';
  }
  return ending;
}

/** lewd_matu_ge500k_temple：堕落神的神殿买下；结局 堕落神的信徒 / 堕落神的性奴。 */
async function lewd_matu_ge500k_temple({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_matu_ge500k_temple_1']({
      TARGET: String(target_name),
    });
    ending = '堕落神的信徒';
  } else {
    await k0_lewd_kojo['lewd_matu_ge500k_temple_2']({
      TARGET: String(target_name),
    });
    ending = '堕落神的性奴';
  }
  return ending;
}

/** lewd_matu_ge500k_busybody：魔界的好事之徒买下；结局 肉便器 / 好事者的抱枕。 */
async function lewd_matu_ge500k_busybody({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_lewd_kojo['lewd_matu_ge500k_busybody_1']({
      TARGET: String(target_name),
    });
    ending = '肉便器';
  } else {
    await k0_lewd_kojo['lewd_matu_ge500k_busybody_2']({
      TARGET: String(target_name),
    });
    ending = '好事者的抱枕';
  }
  return ending;
}

/** lewd_matu_ge100k：淫乱 · 魔族 · 十万以上。 */
async function lewd_matu_ge100k(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔界的黑帮';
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
    buyer = '魔界的黑酒吧';
    route = 1;
  } else {
    buyer = '魔界的赌场';
    route = 0;
  }
  await k0_lewd_kojo['lewd_matu_ge100k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await lewd_matu_ge100k_gang(ctx);
  else if (route === 2) ending = await lewd_matu_ge100k_brothel(ctx);
  else if (route === 1) ending = await lewd_matu_ge100k_shady_bar(ctx);
  else if (route === 0) ending = await lewd_matu_ge100k_casino(ctx);
  return ending;
}

/** lewd_matu_ge100k_gang：魔界的黑帮买下；结局 黑帮成员 / 黑社会的情妇。 */
async function lewd_matu_ge100k_gang({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).cflag.level >= 30) {
    await k0_lewd_kojo['lewd_matu_ge100k_gang_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '黑帮成员';
  } else {
    await k0_lewd_kojo['lewd_matu_ge100k_gang_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '黑社会的情妇';
  }
  return ending;
}

/** lewd_matu_ge100k_brothel：魔界的妓院买下；结局 刺青娼妇。 */
async function lewd_matu_ge100k_brothel({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_matu_ge100k_brothel_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '刺青娼妇';
  } else {
    await k0_lewd_kojo['lewd_matu_ge100k_brothel_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '刺青娼妇';
  }
  return ending;
}

/** lewd_matu_ge100k_shady_bar：魔界的黑酒吧买下；结局 黑酒吧的乳奴隶 / 黑酒吧的女侍应。 */
async function lewd_matu_ge100k_shady_bar({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_matu_ge100k_shady_bar_1']({
      TARGET: String(target_name),
    });
    ending = '黑酒吧的乳奴隶';
  } else {
    await k0_lewd_kojo['lewd_matu_ge100k_shady_bar_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '黑酒吧的女侍应';
  }
  return ending;
}

/** lewd_matu_ge100k_casino：魔界的赌场买下；结局 赌场的肉便器 / 赌场的赠品。 */
async function lewd_matu_ge100k_casino({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_lewd_kojo['lewd_matu_ge100k_casino_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '赌场的肉便器';
  } else {
    await k0_lewd_kojo['lewd_matu_ge100k_casino_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '赌场的赠品';
  }
  return ending;
}

/** lewd_matu_lt100k：淫乱 · 魔族 · 十万以下。 */
async function lewd_matu_lt100k(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔界的酒吧';
    route = 3;
  } else if (
    EraChara.get(cid).talent.knight === 1 ||
    EraChara.get(cid).talent.ninja === 1
  ) {
    buyer = '乞丐';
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
  await k0_lewd_kojo['lewd_matu_lt100k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await lewd_matu_lt100k_bar(ctx);
  else if (route === 2) ending = await lewd_matu_lt100k_beggar(ctx);
  else if (route === 1) ending = await lewd_matu_lt100k_tentacle_hut(ctx);
  else if (route === 0) ending = await lewd_matu_lt100k_toilet(ctx);
  return ending;
}

/** lewd_matu_lt100k_bar：魔界的酒吧买下；结局 酒吧的赠品。 */
async function lewd_matu_lt100k_bar({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).cflag.level >= 20) {
    await k0_lewd_kojo['lewd_matu_lt100k_bar_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '酒吧的赠品';
  } else {
    await k0_lewd_kojo['lewd_matu_lt100k_bar_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '酒吧的赠品';
  }
  return ending;
}

/** lewd_matu_lt100k_beggar：乞丐买下；结局 乞丐的妻子。 */
async function lewd_matu_lt100k_beggar({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_matu_lt100k_beggar_1']({
      TARGET: String(target_name),
    });
    ending = '乞丐的妻子';
  } else {
    await k0_lewd_kojo['lewd_matu_lt100k_beggar_2']({
      TARGET: String(target_name),
    });
    ending = '乞丐的妻子';
  }
  return ending;
}

/** lewd_matu_lt100k_tentacle_hut：触手小屋买下；结局 触手的苗床。 */
async function lewd_matu_lt100k_tentacle_hut({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_matu_lt100k_tentacle_hut_1']({
      TARGET: String(target_name),
    });
    ending = '触手的苗床';
  } else {
    await k0_lewd_kojo['lewd_matu_lt100k_tentacle_hut_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '触手的苗床';
  }
  return ending;
}

/** lewd_matu_lt100k_toilet：公厕买下；结局 公众便所 / 公众肉便器。 */
async function lewd_matu_lt100k_toilet({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_lewd_kojo['lewd_matu_lt100k_toilet_1']({
      TARGET: String(target_name),
    });
    ending = '公众便所';
  } else {
    await k0_lewd_kojo['lewd_matu_lt100k_toilet_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '公众肉便器';
  }
  return ending;
}

/** lewd_other_ge1m：淫乱 · 非魔族 · 百万以上。 */
async function lewd_other_ge1m(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔界的间谍培训机构';
    route = 3;
  } else if (
    EraChara.get(cid).talent.knight === 1 ||
    EraChara.get(cid).talent.ninja === 1
  ) {
    buyer = '魔界的高级妓院';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '堕落神的神官长';
    route = 1;
  } else {
    buyer = '魔界大富豪';
    route = 0;
  }
  await k0_lewd_kojo['lewd_other_ge1m_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await lewd_other_ge1m_spy_school(ctx);
  else if (route === 2) ending = await lewd_other_ge1m_high_brothel(ctx);
  else if (route === 1) ending = await lewd_other_ge1m_high_priest(ctx);
  else if (route === 0) ending = await lewd_other_ge1m_magnate(ctx);
  return ending;
}

/** lewd_other_ge1m_spy_school：魔界的间谍培训机构买下；结局 魔界的间谍 / 间谍教材。 */
async function lewd_other_ge1m_spy_school({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).cflag.level >= 100) {
    await k0_lewd_kojo['lewd_other_ge1m_spy_school_1']({
      TARGET: String(target_name),
    });
    ending = '魔界的间谍';
  } else {
    await k0_lewd_kojo['lewd_other_ge1m_spy_school_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '间谍教材';
  }
  return ending;
}

/** lewd_other_ge1m_high_brothel：魔界的高级妓院买下；结局 高级娼妇。 */
async function lewd_other_ge1m_high_brothel({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_other_ge1m_high_brothel_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '高级娼妇';
  } else {
    await k0_lewd_kojo['lewd_other_ge1m_high_brothel_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '高级娼妇';
  }
  return ending;
}

/** lewd_other_ge1m_high_priest：堕落神的神官长买下；结局 堕落神的信徒 / 堕落神的巫女。 */
async function lewd_other_ge1m_high_priest({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_other_ge1m_high_priest_1']({
      TARGET: String(target_name),
    });
    ending = '堕落神的信徒';
  } else {
    await k0_lewd_kojo['lewd_other_ge1m_high_priest_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '堕落神的巫女';
  }
  return ending;
}

/** lewd_other_ge1m_magnate：魔界大富豪买下；结局 肉便器 / 大富豪的收藏品。 */
async function lewd_other_ge1m_magnate({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_lewd_kojo['lewd_other_ge1m_magnate_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '肉便器';
  } else {
    await k0_lewd_kojo['lewd_other_ge1m_magnate_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '大富豪的收藏品';
  }
  return ending;
}

/** lewd_other_ge500k：淫乱 · 非魔族 · 五十万以上。 */
async function lewd_other_ge500k(ctx) {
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
    buyer = '魔界的高级酒吧';
    route = 2;
  } else if (
    EraChara.get(cid).talent.priest === 1 ||
    EraChara.get(cid).talent.shrine_maiden === 1
  ) {
    buyer = '堕落神的神殿';
    route = 1;
  } else {
    buyer = '魔界的好事之徒';
    route = 0;
  }
  await k0_lewd_kojo['lewd_other_ge500k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await lewd_other_ge500k_high_officer(ctx);
  else if (route === 2) ending = await lewd_other_ge500k_high_bar(ctx);
  else if (route === 1) ending = await lewd_other_ge500k_temple(ctx);
  else if (route === 0) ending = await lewd_other_ge500k_busybody(ctx);
  return ending;
}

/** lewd_other_ge500k_high_officer：魔王军的高级将校买下；结局 魔界的士官 / 高级将校的奴隶。 */
async function lewd_other_ge500k_high_officer({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).cflag.level >= 50) {
    await k0_lewd_kojo['lewd_other_ge500k_high_officer_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '魔界的士官';
  } else {
    await k0_lewd_kojo['lewd_other_ge500k_high_officer_2']({
      TARGET: String(target_name),
    });
    ending = '高级将校的奴隶';
  }
  return ending;
}

/** lewd_other_ge500k_high_bar：魔界的高级酒吧买下；结局 高级酒馆的女侍应。 */
async function lewd_other_ge500k_high_bar({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_other_ge500k_high_bar_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '高级酒馆的女侍应';
  } else {
    await k0_lewd_kojo['lewd_other_ge500k_high_bar_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '高级酒馆的女侍应';
  }
  return ending;
}

/** lewd_other_ge500k_temple：堕落神的神殿买下；结局 神殿的性奴 / 堕落神的巫女。 */
async function lewd_other_ge500k_temple({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_other_ge500k_temple_1']({
      TARGET: String(target_name),
    });
    ending = '神殿的性奴';
  } else {
    await k0_lewd_kojo['lewd_other_ge500k_temple_2']({
      TARGET: String(target_name),
    });
    ending = '堕落神的巫女';
  }
  return ending;
}

/** lewd_other_ge500k_busybody：魔界的好事之徒买下；结局 马厩的肉便器 / 好事者的抱枕。 */
async function lewd_other_ge500k_busybody({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_lewd_kojo['lewd_other_ge500k_busybody_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '马厩的肉便器';
  } else {
    await k0_lewd_kojo['lewd_other_ge500k_busybody_2']({
      SHE: String(she(cid)),
    });
    ending = '好事者的抱枕';
  }
  return ending;
}

/** lewd_other_ge100k：淫乱 · 非魔族 · 十万以上。 */
async function lewd_other_ge100k(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔界的黑帮';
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
    buyer = '魔界的黑酒吧';
    route = 1;
  } else {
    buyer = '魔界的赌场';
    route = 0;
  }
  await k0_lewd_kojo['lewd_other_ge100k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await lewd_other_ge100k_gang(ctx);
  else if (route === 2) ending = await lewd_other_ge100k_brothel(ctx);
  else if (route === 1) ending = await lewd_other_ge100k_shady_bar(ctx);
  else if (route === 0) ending = await lewd_other_ge100k_casino(ctx);
  return ending;
}

/** lewd_other_ge100k_gang：魔界的黑帮买下；结局 黑社会的情妇。 */
async function lewd_other_ge100k_gang({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).abl.vagina_feeling >= 5) {
    await k0_lewd_kojo['lewd_other_ge100k_gang_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '黑社会的情妇';
  } else {
    await k0_lewd_kojo['lewd_other_ge100k_gang_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '黑社会的情妇';
  }
  return ending;
}

/** lewd_other_ge100k_brothel：魔界的妓院买下；结局 橱窗娼妇。 */
async function lewd_other_ge100k_brothel({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_other_ge100k_brothel_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '橱窗娼妇';
  } else {
    await k0_lewd_kojo['lewd_other_ge100k_brothel_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '橱窗娼妇';
  }
  return ending;
}

/** lewd_other_ge100k_shady_bar：魔界的黑酒吧买下；结局 黑酒馆的瘾君子。 */
async function lewd_other_ge100k_shady_bar({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_other_ge100k_shady_bar_1']({
      TARGET: String(target_name),
    });
    ending = '黑酒馆的瘾君子';
  } else {
    await k0_lewd_kojo['lewd_other_ge100k_shady_bar_2']({
      TARGET: String(target_name),
    });
    ending = '黑酒馆的瘾君子';
  }
  return ending;
}

/** lewd_other_ge100k_casino：魔界的赌场买下；结局 赌场的肉便器 / 赌场的赠品。 */
async function lewd_other_ge100k_casino({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_lewd_kojo['lewd_other_ge100k_casino_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '赌场的肉便器';
  } else {
    await k0_lewd_kojo['lewd_other_ge100k_casino_2']({
      TARGET: String(target_name),
    });
    ending = '赌场的赠品';
  }
  return ending;
}

/** lewd_other_lt100k：淫乱 · 非魔族 · 十万以下。 */
async function lewd_other_lt100k(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (
    EraChara.get(cid).talent.warrior === 1 ||
    EraChara.get(cid).talent.thief === 1
  ) {
    buyer = '魔界的酒吧';
    route = 3;
  } else if (
    EraChara.get(cid).talent.knight === 1 ||
    EraChara.get(cid).talent.ninja === 1
  ) {
    buyer = '乞丐';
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
  await k0_lewd_kojo['lewd_other_lt100k_1']({
    BUYER: String(buyer),
    TARGET: String(target_name),
  });

  if (route === 3) ending = await lewd_other_lt100k_bar(ctx);
  else if (route === 2) ending = await lewd_other_lt100k_beggar(ctx);
  else if (route === 1) ending = await lewd_other_lt100k_tentacle_hut(ctx);
  else if (route === 0) ending = await lewd_other_lt100k_toilet(ctx);
  return ending;
}

/** lewd_other_lt100k_bar：魔界的酒吧买下；结局 酒吧的赠品。 */
async function lewd_other_lt100k_bar({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).abl.vagina_feeling >= 5) {
    await k0_lewd_kojo['lewd_other_lt100k_bar_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  } else {
    await k0_lewd_kojo['lewd_other_lt100k_bar_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '酒吧的赠品';
  return ending;
}

/** lewd_other_lt100k_beggar：乞丐买下；结局 乞丐的妻子。 */
async function lewd_other_lt100k_beggar({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_other_lt100k_beggar_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_lewd_kojo['lewd_other_lt100k_beggar_2']({
      TARGET: String(target_name),
    });
  }
  ending = '乞丐的妻子';
  return ending;
}

/** lewd_other_lt100k_tentacle_hut：触手小屋买下；结局 触手的苗床。 */
async function lewd_other_lt100k_tentacle_hut({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts === 1 ||
    EraChara.get(cid).talent.huge_breasts === 1 ||
    EraChara.get(cid).talent.massive_breasts === 1
  ) {
    await k0_lewd_kojo['lewd_other_lt100k_tentacle_hut_1']({
      TARGET: String(target_name),
    });
  } else {
    await k0_lewd_kojo['lewd_other_lt100k_tentacle_hut_2']({
      TARGET: String(target_name),
    });
  }
  ending = '触手的苗床';
  return ending;
}

/** lewd_other_lt100k_toilet：公厕买下；结局 公众肉便器。 */
async function lewd_other_lt100k_toilet({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).talent.cum_dump === 1) {
    await k0_lewd_kojo['lewd_other_lt100k_toilet_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  } else {
    await k0_lewd_kojo['lewd_other_lt100k_toilet_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
  }
  ending = '公众肉便器';
  return ending;
}

/** 末路族表：k0_route 给出的编号 → 该族的买家选择与末路分派函数。 */
const ROUTES = {
  lewd_matu_ge1m,
  lewd_matu_ge500k,
  lewd_matu_ge100k,
  lewd_matu_lt100k,
  lewd_other_ge1m,
  lewd_other_ge500k,
  lewd_other_ge100k,
  lewd_other_lt100k,
};

/** 正文表：末路编号 → 输出该末路正文并返回结局名的函数。 */
const ENDINGS = {
  lewd_matu_ge1m_spy_agency,
  lewd_matu_ge1m_high_brothel,
  lewd_matu_ge1m_high_priest,
  lewd_matu_ge1m_magnate,
  lewd_matu_ge500k_high_officer,
  lewd_matu_ge500k_high_bar,
  lewd_matu_ge500k_temple,
  lewd_matu_ge500k_busybody,
  lewd_matu_ge100k_gang,
  lewd_matu_ge100k_brothel,
  lewd_matu_ge100k_shady_bar,
  lewd_matu_ge100k_casino,
  lewd_matu_lt100k_bar,
  lewd_matu_lt100k_beggar,
  lewd_matu_lt100k_tentacle_hut,
  lewd_matu_lt100k_toilet,
  lewd_other_ge1m_spy_school,
  lewd_other_ge1m_high_brothel,
  lewd_other_ge1m_high_priest,
  lewd_other_ge1m_magnate,
  lewd_other_ge500k_high_officer,
  lewd_other_ge500k_high_bar,
  lewd_other_ge500k_temple,
  lewd_other_ge500k_busybody,
  lewd_other_ge100k_gang,
  lewd_other_ge100k_brothel,
  lewd_other_ge100k_shady_bar,
  lewd_other_ge100k_casino,
  lewd_other_lt100k_bar,
  lewd_other_lt100k_beggar,
  lewd_other_lt100k_tentacle_hut,
  lewd_other_lt100k_toilet,
};

module.exports = { ROUTES, ENDINGS };
