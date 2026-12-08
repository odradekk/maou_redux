/**
 * @file 黑市反抗刻印末路（issue #338/#797）。
 *
 * 反抗刻印（MARK:3 == 3）：按魔族（TALENT:314 == 9）、非魔族与售价分成 4 个末路族。
 * 每个末路族先定买家与末路编号，再交给该末路的函数输出正文；文案与随机
 * 消费顺序逐字沿用拆分前的黑市末路，末路编号由 sell-maturo-k0 的 k0_route 给出。
 *
 * 变量语义：ABL 下标 2/3/15 = 私处/肛门感觉/话术；CFLAG 下标 9 = 等级；
 * TALENT 下标 75-77/85 = 性爱狂/淫乱/尻穴狂/爱慕，110/114/119 = 巨乳/
 * 爆乳/超乳，122 = 男人，200-207 = 八类职业，204 = 肉便器，314 = 种族。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const { she } = require('#/utils/chara-utils');
const k0_rebel_kojo = require('#/kojo/sell-maturo/k0-rebel.kojo');

/** rebel_matu_ge100k：反抗刻印 · 魔族 · 十万以上。 */
async function rebel_matu_ge100k(ctx) {
  const { rand_n, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (rand_n(2) == 0) {
    buyer = '魔界中央奴隶市场';
    route = 1;
  } else {
    buyer = '魔界中央奴隶市场';
    route = 0;
  }
  await k0_rebel_kojo['rebel_matu_ge100k_1']({
    TARGET: String(target_name),
    BUYER: String(buyer),
  });

  if (route === 1) ending = await rebel_matu_ge100k_arena(ctx);
  else if (route === 0) ending = await rebel_matu_ge100k_captive(ctx);
  return ending;
}

/** rebel_matu_ge100k_arena：魔界中央奴隶市场买下；结局 角斗士 / 鲨鱼的食物。 */
async function rebel_matu_ge100k_arena({ cid, target_name }) {
  let ending = '';
  if (EraChara.get(cid).cflag.level >= 50) {
    await k0_rebel_kojo['rebel_matu_ge100k_arena_1']({
      TARGET: String(target_name),
    });
    ending = '角斗士';
  } else {
    await k0_rebel_kojo['rebel_matu_ge100k_arena_2']({
      TARGET: String(target_name),
    });
    ending = '鲨鱼的食物';
  }
  return ending;
}

/** rebel_matu_ge100k_captive：魔界中央奴隶市场买下；结局 神殿的人柱 / 苦力奴隶。 */
async function rebel_matu_ge100k_captive({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.priest == 1 ||
    EraChara.get(cid).talent.shrine_maiden == 1
  ) {
    await k0_rebel_kojo['rebel_matu_ge100k_captive_1']({
      TARGET: String(target_name),
    });
    ending = '神殿的人柱';
  } else {
    await k0_rebel_kojo['rebel_matu_ge100k_captive_2']({
      TARGET: String(target_name),
    });
    ending = '苦力奴隶';
  }
  return ending;
}

/** rebel_matu_lt100k：反抗刻印 · 魔族 · 十万以下。 */
async function rebel_matu_lt100k(ctx) {
  const { rand_n, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (rand_n(2) == 0) {
    buyer = '魔界地方奴隶市场';
    route = 1;
  } else {
    buyer = '魔界地方奴隶市场';
    route = 0;
  }
  await k0_rebel_kojo['rebel_matu_lt100k_1']({
    TARGET: String(target_name),
    BUYER: String(buyer),
  });
  if (route === 1) ending = await rebel_matu_lt100k_runaway(ctx);
  else if (route === 0) ending = await rebel_matu_lt100k_butcher(ctx);
  return ending;
}

/** rebel_matu_lt100k_runaway：魔界地方奴隶市场买下；结局 瞎子奴隶 / 瘸子奴隶。 */
async function rebel_matu_lt100k_runaway({ rand_n, target_name }) {
  let ending = '';
  if (rand_n(2) == 0) {
    await k0_rebel_kojo['rebel_matu_lt100k_runaway_1']({
      TARGET: String(target_name),
    });
    era.setColor('#990000');
    await k0_rebel_kojo['rebel_matu_lt100k_runaway_2']({});
    era.setColor();
    ending = '瞎子奴隶';
  } else {
    era.setColor('#990000');
    await k0_rebel_kojo['rebel_matu_lt100k_runaway_3']({});
    era.setColor();
    await k0_rebel_kojo['rebel_matu_lt100k_runaway_4']({
      TARGET: String(target_name),
    });
    era.setColor('#990000');
    await k0_rebel_kojo['rebel_matu_lt100k_runaway_5']({});
    era.setColor();
    ending = '瘸子奴隶';
  }
  return ending;
}

/** rebel_matu_lt100k_butcher：魔界地方奴隶市场买下；结局 肉品 / 生物标本。 */
async function rebel_matu_lt100k_butcher({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts == 1 ||
    EraChara.get(cid).talent.huge_breasts == 1 ||
    EraChara.get(cid).talent.massive_breasts == 1
  ) {
    await k0_rebel_kojo['rebel_matu_lt100k_butcher_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    await era.printAndWait('');
    await k0_rebel_kojo['rebel_matu_lt100k_butcher_2']({
      TARGET: String(target_name),
    });
    ending = '肉品';
  } else {
    era.setColor('#990000');
    await k0_rebel_kojo['rebel_matu_lt100k_butcher_3']({});
    era.setColor();
    await k0_rebel_kojo['rebel_matu_lt100k_butcher_4']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '生物标本';
  }
  return ending;
}

/** rebel_other_ge100k：反抗刻印 · 非魔族 · 十万以上。 */
async function rebel_other_ge100k(ctx) {
  const { cid, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (EraChara.get(cid).talent.race == 5) {
    buyer = '魔界中央奴隶市场';
    route = 2;
  } else if (
    EraChara.get(cid).talent.warrior == 1 ||
    EraChara.get(cid).talent.thief == 1
  ) {
    buyer = '魔界中央奴隶市场';
    route = 1;
  } else {
    buyer = '魔界中央奴隶市场';
    route = 0;
  }
  await k0_rebel_kojo['rebel_other_ge100k_1']({
    TARGET: String(target_name),
    BUYER: String(buyer),
  });

  if (route === 2) ending = await rebel_other_ge100k_taxidermy(ctx);
  else if (route === 1) ending = await rebel_other_ge100k_arena(ctx);
  else if (route === 0) ending = await rebel_other_ge100k_captive(ctx);
  return ending;
}

/** rebel_other_ge100k_taxidermy：魔界中央奴隶市场买下；结局 标本。 */
async function rebel_other_ge100k_taxidermy({ target_name }) {
  let ending = '';
  era.setColor('#990000');
  await k0_rebel_kojo['rebel_other_ge100k_taxidermy_1']({});
  era.setColor();
  await k0_rebel_kojo['rebel_other_ge100k_taxidermy_2']({
    TARGET: String(target_name),
  });
  era.setColor('#990000');
  await k0_rebel_kojo['rebel_other_ge100k_taxidermy_3']({});
  era.setColor();
  ending = '标本';
  return ending;
}

/** rebel_other_ge100k_arena：魔界中央奴隶市场买下；结局 角斗士。 */
async function rebel_other_ge100k_arena({ cid, target_name }) {
  let ending = '';
  await k0_rebel_kojo['rebel_other_ge100k_arena_1']({
    TARGET: String(target_name),
  });

  if (EraChara.get(cid).cflag.level >= 100) {
    await k0_rebel_kojo['rebel_other_ge100k_arena_2']({
      TARGET: String(target_name),
    });
  } else {
    await k0_rebel_kojo['rebel_other_ge100k_arena_3']({
      TARGET: String(target_name),
    });
  }
  ending = '角斗士';
  return ending;
}

/** rebel_other_ge100k_captive：魔界中央奴隶市场买下；结局 神殿的人柱 / 划桨奴隶。 */
async function rebel_other_ge100k_captive({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.priest == 1 ||
    EraChara.get(cid).talent.shrine_maiden == 1
  ) {
    await k0_rebel_kojo['rebel_other_ge100k_captive_1']({
      TARGET: String(target_name),
    });
    ending = '神殿的人柱';
  } else {
    await k0_rebel_kojo['rebel_other_ge100k_captive_2']({
      TARGET: String(target_name),
    });
    ending = '划桨奴隶';
  }
  return ending;
}

/** rebel_other_lt100k：反抗刻印 · 非魔族 · 十万以下。 */
async function rebel_other_lt100k(ctx) {
  const { rand_n, target_name } = ctx;
  let buyer = '';
  let route = 0;
  let ending = '';
  if (rand_n(2) == 0) {
    buyer = '魔界地方奴隶市场';
    route = 1;
  } else {
    buyer = '魔界地方奴隶市场';
    route = 0;
  }
  await k0_rebel_kojo['rebel_other_lt100k_1']({
    TARGET: String(target_name),
    BUYER: String(buyer),
  });
  if (route === 1) ending = await rebel_other_lt100k_furniture(ctx);
  else if (route === 0) ending = await rebel_other_lt100k_butcher(ctx);
  return ending;
}

/** rebel_other_lt100k_furniture：魔界地方奴隶市场买下；结局 活着的桌子 / 活着的椅子。 */
async function rebel_other_lt100k_furniture({ cid, rand_n, target_name }) {
  let ending = '';
  if (rand_n(2) == 0) {
    era.setColor('#990000');
    await k0_rebel_kojo['rebel_other_lt100k_furniture_1']({});
    era.setColor();
    await k0_rebel_kojo['rebel_other_lt100k_furniture_2']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    era.setColor('#990000');
    await k0_rebel_kojo['rebel_other_lt100k_furniture_3']({});
    era.setColor();
    ending = '活着的桌子';
  } else {
    era.setColor('#990000');
    await k0_rebel_kojo['rebel_other_lt100k_furniture_4']({});
    era.setColor();
    await k0_rebel_kojo['rebel_other_lt100k_furniture_5']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    era.setColor('#990000');
    await k0_rebel_kojo['rebel_other_lt100k_furniture_6']({});
    era.setColor();
    ending = '活着的椅子';
  }
  return ending;
}

/** rebel_other_lt100k_butcher：魔界地方奴隶市场买下；结局 肉品 / 生物标本。 */
async function rebel_other_lt100k_butcher({ cid, target_name }) {
  let ending = '';
  if (
    EraChara.get(cid).talent.large_breasts == 1 ||
    EraChara.get(cid).talent.huge_breasts == 1 ||
    EraChara.get(cid).talent.massive_breasts == 1
  ) {
    await k0_rebel_kojo['rebel_other_lt100k_butcher_1']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    await era.printAndWait('');
    await k0_rebel_kojo['rebel_other_lt100k_butcher_2']({
      TARGET: String(target_name),
    });
    ending = '肉品';
  } else {
    era.setColor('#990000');
    await k0_rebel_kojo['rebel_other_lt100k_butcher_3']({});
    era.setColor();
    await k0_rebel_kojo['rebel_other_lt100k_butcher_4']({
      TARGET: String(target_name),
      SHE: String(she(cid)),
    });
    ending = '生物标本';
  }
  return ending;
}

/** 末路族表：k0_route 给出的编号 → 该族的买家选择与末路分派函数。 */
const ROUTES = {
  rebel_matu_ge100k,
  rebel_matu_lt100k,
  rebel_other_ge100k,
  rebel_other_lt100k,
};

/** 正文表：末路编号 → 输出该末路正文并返回结局名的函数。 */
const ENDINGS = {
  rebel_matu_ge100k_arena,
  rebel_matu_ge100k_captive,
  rebel_matu_lt100k_runaway,
  rebel_matu_lt100k_butcher,
  rebel_other_ge100k_taxidermy,
  rebel_other_ge100k_arena,
  rebel_other_ge100k_captive,
  rebel_other_lt100k_furniture,
  rebel_other_lt100k_butcher,
};

module.exports = { ROUTES, ENDINGS };
