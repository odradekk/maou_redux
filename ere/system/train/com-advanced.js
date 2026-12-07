/**
 * @file 调教指令 120–135「追加与高级」族：com、com_able、train_message_a/b
 * 分支，以及 get_adv_com 的 135 号规则（自助舔舐 → 口交时自慰）升格。
 *
 * J19（issue #229）。122 与 135 是指令常量里的可直选指令；其余 14 条是高级 COM，
 * 只能经 get_adv_com 升格抵达，但进 DECLARED_COM_IDS 分发空间（#213）。
 *
 * **COM135 头部 `LOCAL = 21`**，与 COM21 同形——执行时走 21 号规则
 * （背后位升格），不是 135 号规则。135 号规则只挂在可直选号
 * 135 上，供指令菜单界面的标签升格（口交时自慰）使用。
 *
 * 高级 COM（120/121/123-134）均显式回填 selectcom 为自己的号；
 * 122/135 是可直选指令，没有这条赋值。
 *
 * TRAIN_MESSAGE A/B 随各指令真身登记。COM135 无 A 分支，A 登记空操作以免
 * 被分发骨架当成缺失分支。口上（kojo_message_com_<n>）随轴 B，本工单不写台词。
 * COM135 经 21 号规则可能跳到 COM64（三人，J15 真身已交付）。
 */
const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');
const era_tflag = require('#/era-utils/era-tflag');
const { settle_ejaculation_gauge } = require('#/system/train/calc-ejaculation');
const { adv_com_family, get_adv_com } = require('#/system/train/com-adv');
const { confirm_condom } = require('#/system/train/com-condom');
const { com_able_family, com_family } = require('#/system/train/com-family');
const { com_order } = require('#/system/train/com-order');
const {
  com_after_vagina_sex,
  com_ejac_player_milk,
  com_ejac_player_sex,
  confirm_lost_virgin,
} = require('#/system/train/com-vaginasex');
const {
  train_message_a_family,
  train_message_b,
  train_message_b_family,
} = require('#/system/train/train-message');
const { read_train_name } = require('#/system/train/train-name');
const { chara_name, chara_nickname } = require('#/utils/callname-utils');
const { times } = require('#/utils/numeric');
const { EXPLV } = require('#/data/exp-level-const');
const { PALAMLV } = require('#/data/palam-level-const');
const { NOITEM } = require('#/data/noitem-const');
const { CLOTH_BIT, CLOTH_MASK } = require('#/data/chara-const');

const tal = (id, i) => EraChara.get(id).talent.get(i);
const abl = (id, i) => Math.floor(EraChara.get(id).abl.get(i));
const tequip = (id, i) => EraChara.get(id).tequip.get(i);
const palam = (id, i) => EraChara.get(id).param.get(i);
const exp = (id, i) => EraChara.get(id).exp.get(i);
const stain = (id, i) => EraChara.get(id).stain.get(i);
const src = (id, i) => EraChara.get(id).source.get(i);
const set_src = (id, i, v) => EraChara.get(id).source.set(i, v);
const add_src = (id, i, v) => EraChara.get(id).source.add(i, v);
const add_lose = (id, i, v) => EraChara.get(id).deltabase.add(i, -v);
const worn = (id) => EraChara.get(id).cflag.get(40);
const special = (id) => EraChara.get(id).cflag.get(42);
const clothes_on = () => era_flag.clothing_system !== 0;
const target_name = () => chara_name(era_flag.target);
const player_name = () => chara_name(era_flag.player);
const player_nickname = () => chara_nickname(era_flag.player);
const name_of = (table, id) => era.get(`${table}:${id}`) ?? '';
const has_pband = () => (era.get('item:4') || 0) !== 0;
const has_mat = () => (era.get('item:13') || 0) !== 0 || NOITEM.value !== 0;

const clothing_guard = (cid) =>
  (worn(cid) & CLOTH_MASK.PANTY_OR_TROUSERS) !== 0 && clothes_on();
// A 120-135 的射精文本都属 train_message_a 的公共段（#402 合并到
// train-message.js：绝顶行/性交射精两个分支/绝顶余韵/股间与口交支），本族不再
// 另留一份拷贝——两份同时跑会把同一行打两遍。A 文也没有 120-135 的
// 专属分支（尾链止于 42 / 72 / 150），故本组全部显式无操作。
async function no_message_a() {
  return 0;
}
const bra_guard = (cid) =>
  (worn(cid) & CLOTH_MASK.BRA_OR_UPPER) !== 0 && clothes_on();
const diaper_guard = (cid) =>
  special(cid) === 69 && (worn(cid) & CLOTH_BIT.SPECIAL) !== 0 && clothes_on();
const belt_guard = (cid) =>
  special(cid) === 79 && (worn(cid) & CLOTH_BIT.SPECIAL) !== 0 && clothes_on();
const zuko_guard = (cid) =>
  special(cid) === 11 && (worn(cid) & CLOTH_BIT.SPECIAL) !== 0 && clothes_on();

function assi_virgin_guard(cid) {
  return (
    exp(cid, 0) === 0 &&
    era_flag.assiplay &&
    (abl(era_flag.assi, 10) <= 4 || abl(era_flag.assi, 22) <= 4) &&
    !tal(era_flag.assi, 83)
  );
}

function assi_lube_guard(cid) {
  return (
    palam(cid, 3) < PALAMLV[2] &&
    era_flag.assiplay &&
    (abl(era_flag.assi, 10) <= 3 || abl(era_flag.assi, 22) <= 3) &&
    !tal(era_flag.assi, 83)
  );
}

function filthy_player() {
  const s = stain(era_flag.player, 2);
  return (
    ((s & 1) !== 0 || (s & 4) !== 0 || (s & 8) !== 0 || (s & 32) !== 0) &&
    abl(era_flag.target, 10) <= 3 &&
    tal(era_flag.target, 62) &&
    !tal(era_flag.target, 64)
  );
}

function same_trainer() {
  return era_flag.assiplay ? era_tflag.get(50) !== 0 : era_tflag.get(50) === 0;
}

/**
 * JUMPFORM 语义：升格目标已全部注册进 com_family（#565 起名单清空，
 * 升格表能返回的每个号都有真身），直调目标号并透传其返回值；
 * whenMissing 1 即「目标缺失时返回 1」（本不该发生，防御语义）。
 * @param {number} id 升格后的 COM 号
 * @returns {Promise<number>}
 */
async function jump_to_advanced(com_context, id) {
  return com_family.call(id, { whenMissing: 1, args: [com_context] });
}

/**
 * 插入系高级 COM 的共形检查。
 * @param {{ skill?: boolean, duel?: boolean, beast?: boolean }} [opts]
 */
function insert_able(opts = {}) {
  const { skill = false, duel = true, beast = true } = opts;
  const target = era_flag.target;
  const player = era_flag.player;
  if (era_flag.free_train_jump === 1) return 0; // 追加指令未许可
  if (skill) return 0;
  if (tequip(target, 11)) return 0; // 震动器
  if (tal(target, 122)) return 0; // 男人
  if (tal(target, 135) && !tal(player, 83)) return 0; // 未熟且非施虐狂
  if (!tal(player, 121) && !tal(player, 122) && !has_pband()) return 0;
  if (assi_virgin_guard(target)) return 0;
  if (assi_lube_guard(target)) return 0;
  if (tequip(target, 90)) return 0; // 触手
  if (beast && tequip(target, 89)) return 0; // 兽奸
  if (tequip(target, 88)) return 0; // 使役
  if (duel && tequip(target, 55)) return 0; // 决斗
  if (tequip(target, 58) && !has_mat()) return 0; // 浴室无地垫
  if (clothing_guard(target)) return 0;
  if (diaper_guard(target)) return 0;
  if (belt_guard(target)) return 0;
  if (tal(target, 273)) return 0; // 贞操封印
  if (zuko_guard(target)) return 0;
  return 1;
}

function able120() {
  return insert_able();
}

function able121() {
  return insert_able();
}

function able122() {
  const target = era_flag.target;
  const player = era_flag.player;
  if (era_flag.free_train_jump === 1) return 0;
  if (!tal(target, 121) && !tal(target, 122)) return 0; // 对象需男人/扶她
  if (!tal(player, 121) && !tal(player, 122) && !has_pband()) return 0;
  if (tequip(target, 90)) return 0;
  if (tequip(target, 89)) return 0;
  if (tequip(target, 88)) return 0;
  if (tequip(target, 55)) return 0;
  if (clothing_guard(target)) return 0;
  if (diaper_guard(target)) return 0;
  if (belt_guard(target)) return 0;
  if (zuko_guard(target)) return 0;
  return 1;
}

function oral_common(opts = {}) {
  const {
    skill_and,
    extra = () => false,
    pants = false,
    diaper = false,
    rope_mouth = true,
  } = opts;
  const target = era_flag.target;
  const player = era_flag.player;
  if (era_flag.free_train_jump === 1) return 0;
  if (era_tflag.get(899) > 0) return 0; // 失神
  if (skill_and) return 0;
  if (extra()) return 0;
  if (!tal(player, 121) && !tal(player, 122)) return 0;
  if (tal(target, 151)) return 0; // 绝不侍奉
  if (filthy_player()) return 0;
  if (rope_mouth && tequip(target, 45)) return 0; // 口塞
  if (rope_mouth && tequip(target, 44)) return 0; // 绳子
  if (tequip(target, 90)) return 0;
  if (tequip(target, 89)) return 0;
  if (tequip(target, 88)) return 0;
  if (tequip(target, 55)) return 0;
  if (pants && clothing_guard(target)) return 0;
  if (diaper && diaper_guard(target)) return 0;
  if (zuko_guard(target)) return 0;
  return 1;
}

function able123() {
  const target = era_flag.target;
  return oral_common({
    skill_and:
      abl(target, 10) < 3 && abl(target, 12) < 3 && abl(target, 13) < 3,
    extra: () => {
      if (tal(target, 122)) return true; // 男人
      if (tal(target, 116)) return true; // 绝壁
      if (
        !tal(target, 114) &&
        !tal(target, 110) &&
        !tal(target, 119) &&
        abl(target, 12) < 3
      )
        return true;
      if (tal(target, 109) && abl(target, 12) < 4) return true; // 贫乳需技巧 4+
      return bra_guard(target);
    },
  });
}

function able124() {
  const target = era_flag.target;
  return oral_common({
    skill_and:
      abl(target, 10) < 3 && abl(target, 12) < 3 && abl(target, 16) < 3,
  });
}

function able125() {
  const target = era_flag.target;
  return oral_common({
    skill_and:
      abl(target, 10) < 3 && abl(target, 12) < 3 && abl(target, 13) < 3,
    extra: () => {
      if (
        era_flag.assiplay &&
        (abl(era_flag.assi, 10) <= 3 || abl(era_flag.assi, 22) <= 3) &&
        !tal(era_flag.assi, 87)
      )
        return true;
      return tal(target, 150) !== 0; // 从不自慰
    },
    pants: true,
    diaper: true,
  });
}

function able126() {
  const target = era_flag.target;
  return oral_common({
    skill_and:
      abl(target, 10) < 3 && abl(target, 12) < 3 && abl(target, 16) < 3,
  });
}

function able127() {
  const target = era_flag.target;
  return oral_common({
    skill_and:
      abl(target, 10) < 3 && abl(target, 12) < 3 && abl(target, 16) < 3,
  });
}

function able128() {
  const target = era_flag.target;
  const player = era_flag.player;
  return insert_able({
    skill: abl(player, 12) < 3 && abl(target, 14) < 2,
    duel: false,
    beast: true,
  });
}

function able129() {
  const target = era_flag.target;
  const player = era_flag.player;
  return insert_able({
    skill: abl(player, 12) < 3 && abl(target, 14) < 2,
  });
}

function able130() {
  const target = era_flag.target;
  const player = era_flag.player;
  return insert_able({
    skill: abl(player, 12) < 5 && abl(target, 14) < 3,
  });
}

function able131() {
  const target = era_flag.target;
  const player = era_flag.player;
  return insert_able({
    skill: abl(player, 12) < 3 && abl(target, 14) < 2,
    beast: false,
  });
}

function able132() {
  const target = era_flag.target;
  const player = era_flag.player;
  return insert_able({
    skill: abl(player, 12) < 3 && abl(target, 14) < 2,
    beast: false,
  });
}

function able133() {
  const target = era_flag.target;
  const player = era_flag.player;
  return insert_able({
    skill: abl(player, 12) < 4 && abl(target, 14) < 3,
    beast: false,
  });
}

function able134() {
  const target = era_flag.target;
  const player = era_flag.player;
  return insert_able({
    skill: abl(player, 12) < 5 && abl(target, 14) < 3,
    beast: false,
  });
}

function able135() {
  const target = era_flag.target;
  if (tal(target, 314) !== 4) return 0; // 无头骑士
  if (tal(target, 122)) return 0; // 男人
  if (tequip(target, 90)) return 0;
  if (tequip(target, 88)) return 0;
  if (tequip(target, 55)) return 0;
  if (clothing_guard(target)) return 0;
  if (diaper_guard(target)) return 0;
  if (zuko_guard(target)) return 0;
  if (
    ((stain(target, 2) & 4) !== 0 ||
      (stain(target, 2) & 8) !== 0 ||
      (stain(target, 2) & 32) !== 0) &&
    era_flag.assiplay &&
    abl(era_flag.assi, 0) <= 3 &&
    tal(era_flag.assi, 62) &&
    !tal(era_flag.assi, 64)
  )
    return 0;
  return 1;
}
function times_src(cid, index, multiplier) {
  set_src(cid, index, times(src(cid, index), multiplier));
}

/** com120 的 SOURCE 计算。分档读 PALAM:13（抑郁）。 */
function source120(com_context) {
  const { target: cid, player } = com_context;
  const prev = era_flag.prevcom;

  if (prev === 34) {
    add_lose(cid, 0, 60);
    add_lose(cid, 1, 150);
    set_src(cid, 12, 1300);
  } else {
    add_lose(cid, 0, 50);
    add_lose(cid, 1, 100);
    set_src(cid, 12, 900);
  }

  const v_feel = [
    [150, 100],
    [200, 180],
    [600, 250],
    [2000, 380],
    [2600, 500],
    [3400, 800],
  ][Math.min(abl(cid, 2), 5)];
  set_src(cid, 1, v_feel[0]);
  set_src(cid, 3, v_feel[1]);

  const e0 = exp(cid, 0);
  if (e0 < EXPLV[1]) {
    times_src(cid, 1, 0.2);
    set_src(cid, 6, 300);
  } else if (e0 < EXPLV[2]) {
    times_src(cid, 1, 0.6);
    set_src(cid, 6, 100);
  } else if (e0 < EXPLV[3]) {
    times_src(cid, 1, 1);
    set_src(cid, 6, 10);
  } else if (e0 < EXPLV[4]) {
    times_src(cid, 1, 1.2);
    set_src(cid, 6, 0);
  } else if (e0 < EXPLV[5]) {
    times_src(cid, 1, 1.3);
    set_src(cid, 6, 0);
  } else {
    times_src(cid, 1, 1.8);
    set_src(cid, 6, 0);
  }

  if (palam(cid, 3) < PALAMLV[1]) {
    times_src(cid, 1, 0.1);
    add_src(cid, 6, 1000);
    times_src(cid, 6, 3);
  } else if (palam(cid, 3) < PALAMLV[2]) {
    times_src(cid, 1, 0.4);
    add_src(cid, 6, 300);
    times_src(cid, 6, 1);
  } else if (palam(cid, 3) < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 6, 0.5);
  } else if (palam(cid, 3) < PALAMLV[4]) {
    times_src(cid, 1, 1.4);
    times_src(cid, 6, 0.2);
  } else {
    times_src(cid, 1, 1.8);
    times_src(cid, 6, 0.1);
  }

  if (prev === 22) {
    times_src(cid, 1, 0.7);
    times_src(cid, 3, 0.9);
  } else if (prev === 23) {
    times_src(cid, 1, 1.3);
    times_src(cid, 3, 1.1);
  }

  if (tal(player, 122)) times_src(cid, 1, 2.5);
  if (tal(cid, 100)) times_src(cid, 6, 2);

  if (tal(cid, 30)) {
    if (tal(cid, 0) === 1) {
      times_src(cid, 3, 0.6);
      times_src(cid, 14, 5);
      set_src(cid, 15, 2000);
    } else {
      times_src(cid, 3, 0.6);
      set_src(cid, 15, 1000);
    }
  } else if (tal(cid, 31)) {
    if (tal(cid, 0) === 1) {
      times_src(cid, 3, 0.6);
      set_src(cid, 15, 300);
    }
  } else if (tal(cid, 0) === 1) {
    set_src(cid, 15, 3000);
  }

  // 本条按抑郁（PALAM:13）分档；同族另一条指令的同名分档按欲情（PALAM:5）——
  // 两处判断条件不同是既有行为，不统一
  if (palam(cid, 13) < PALAMLV[1]) {
    times_src(cid, 1, 0.6);
    times_src(cid, 3, 0.3);
  } else if (palam(cid, 13) < PALAMLV[2]) {
    times_src(cid, 1, 0.8);
    times_src(cid, 3, 0.6);
  } else if (palam(cid, 13) < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 3, 1);
  } else if (palam(cid, 13) < PALAMLV[4]) {
    times_src(cid, 1, 1.2);
    times_src(cid, 3, 1.5);
  } else {
    times_src(cid, 1, 1.5);
    times_src(cid, 3, 1.8);
  }

  const obey = [
    [0.5, 0.6, 2],
    [0.8, 0.8, 1.5],
    [1, 1, 1],
    [1.3, 1.2, 0.8],
    [1.6, 1.4, 0.6],
    [2, 1.6, 0.3],
  ][Math.min(abl(cid, 10), 5)];
  times_src(cid, 1, obey[0]);
  times_src(cid, 3, obey[1]);
  times_src(cid, 15, obey[2]);

  if (prev === 34) {
    const spirit = [
      [200, 50, 300],
      [250, 200, 100],
      [350, 550, 30],
      [450, 900, 0],
      [600, 1500, 0],
      [750, 2200, 0],
    ][Math.min(abl(cid, 13), 5)];
    set_src(cid, 4, spirit[0]);
    set_src(cid, 5, spirit[1]);
    set_src(cid, 14, spirit[2]);
    const skill = [
      [0.3, 0.3],
      [0.6, 0.6],
      [1, 1],
      [1.1, 1.1],
      [1.3, 1.2],
      [1.5, 1.4],
    ][Math.min(abl(cid, 12), 5)];
    times_src(cid, 1, skill[0]);
    times_src(cid, 3, skill[1]);
  }

  if (prev === 612) {
    const breast = [
      [50, 50, 50],
      [200, 200, 200],
      [500, 500, 400],
      [1000, 600, 600],
      [1600, 1000, 1000],
    ];
    if (abl(cid, 1) <= 4) {
      const row = breast[abl(cid, 1)];
      set_src(cid, 17, row[0]);
      add_src(cid, 3, row[1]);
      add_src(cid, 4, row[2]);
    } else {
      set_src(cid, 3, 2100); // ELSE 支写 SOURCE:3 = 2100，不是 SOURCE:17
      add_src(cid, 3, 1400);
      add_src(cid, 4, 1400);
    }
    const clit = [
      [40, 50],
      [160, 200],
      [700, 400],
      [1500, 600],
      [2400, 1000],
      [3600, 1400],
    ][Math.min(abl(cid, 0), 5)];
    add_src(cid, 0, clit[0]);
    add_src(cid, 4, clit[1]);
    const skill_rows = [
      [100, 100, 50, 100, 50, 0, 0, 0],
      [200, 200, 150, 150, 100, 50, 100, 0],
      [300, 300, 250, 200, 200, 100, 200, 50],
      [500, 400, 500, 300, 300, 150, 300, 100],
      [800, 500, 800, 500, 400, 250, 400, 300],
      [1200, 600, 1200, 800, 600, 400, 500, 500],
    ][Math.min(abl(player, 12), 5)];
    add_src(cid, 0, skill_rows[0]);
    add_src(cid, 1, skill_rows[1]);
    add_src(cid, 17, skill_rows[2]);
    add_src(cid, 3, skill_rows[3]);
    add_src(cid, 4, skill_rows[4]);
    add_src(cid, 10, skill_rows[5]);
    add_src(cid, 11, skill_rows[6]);
    let extra = skill_rows[7];
    const expose = [0.6, 1, 1.5, 2.4, 3.6, 5.8][Math.min(abl(cid, 17), 5)];
    const expose_add = [100, 200, 400, 700, 1200, 2000][
      Math.min(abl(cid, 17), 5)
    ];
    add_src(cid, 7, expose_add);
    add_src(cid, 10, expose_add);
    extra = times(extra, expose);
    add_src(cid, 0, extra);
    add_src(cid, 1, extra);
    add_src(cid, 3, extra);
    if (e0 >= EXPLV[3]) add_src(cid, 1, extra);
    if (tal(cid, 85)) times_src(cid, 3, 2);
  }
}

async function message_b120() {
  const cid = era_flag.target;
  const prev = era_flag.prevcom;
  const fainted = era_tflag.get(899) !== 0;
  const e0 = exp(cid, 0);
  if (prev === 34 && !fainted) {
    era.print(
      `${target_name()}上半身夸张地痉挛着、私处内最敏感的那一点、被阴茎好好地疼爱了…`,
    );
    if (e0 <= 30) {
      era.print(`${target_name()}露出略感困惑的神情、但这个行动还在持续着…`);
    } else if (e0 <= 50) {
      era.print(`${target_name()}追逐着快感、积极地扭动着腰肢…`);
    } else if (e0 <= 80) {
      era.print(
        `${target_name()}屁股用力收缩、腰部轻微地颤抖着、发出了娇媚的呻吟…`,
      );
    } else if (e0 <= 120) {
      era.print(`${target_name()}身子后仰、双手后撑、激烈地扭腰追逐着快感…`);
      era.print('被紧紧夹着的阴茎、不断摩擦着Ｇ点…');
    } else {
      era.print(
        `${target_name()}的要害被进攻了、腰身一边不停痉挛着、一边积极扭动着追逐着快感…`,
      );
      era.print(
        '每一下的抽插、私处内都发出了啧啧的水声、从喉咙深处发出了带着鼻音的淫靡呻吟…',
      );
    }
    return;
  }
  if (prev === 20 || prev === 128 || prev === 129 || prev === 130) {
    era.print(
      `从下往上地挺动着腰、${target_name()}私处内最敏感的那一点、被仔细摩擦着…`,
    );
  } else if (
    prev === 21 ||
    prev === 131 ||
    prev === 132 ||
    prev === 133 ||
    prev === 134
  ) {
    era.print(`上身趴下、${target_name()}私处内最敏感的那一点、被不停突进着…`);
  } else if (prev === 22) {
    era.print(
      `放开上身、压着${target_name()}的小腹、仔细摩擦着私处内最敏感的那一点…`,
    );
  } else if (prev === 23) {
    era.print(
      `抓住${target_name()}的腰把她整个人上下套弄着、顽强地刺激私处内的那一点…`,
    );
  }
  if (fainted) return;
  if (e0 <= 30) {
    era.print(`${target_name()}艰难地晃动着腰…`);
  } else if (e0 <= 50) {
    era.print(`${target_name()}紧闭嘴唇、忍受着不熟悉的快感…`);
  } else if (e0 <= 80) {
    era.print(`${target_name()}的要害被进攻了、深远的快感让她眼睛都亮了起来…`);
  } else if (e0 <= 120) {
    era.print(`${player_name()}奋力地扭动着腰、私处内的肉壁剧烈收缩、颤抖着…`);
    era.print(`${target_name()}最敏感的地方被侵犯了、喷出了炽热的气息…`);
  } else {
    era.print(
      `${target_name()}的喉咙差点被自己的口水呛到、手指脚趾紧紧地收合着、不停摇头、似乎感到苦闷…`,
    );
    era.print('连呼吸都变得困难了、张大嘴巴却发不出声音、只能娇媚地喘着大气…');
  }
}

// message_a120：无 A 支——射精文本由公共段出（见上）

/** com120：插入Ｇ点蹂躏。高级 COM。 */
async function com120(com_context) {
  const { target: cid } = com_context;
  const select = era_flag.selectcom;
  era_tflag.set(42, 0);
  if (select === 34 || (select >= 20 && select <= 23)) {
    era.print(`${read_train_name(select)}Ｇ点蹂躏`);
  } else {
    era.print('插入Ｇ点蹂躏');
  }
  era_flag.selectcom = 120; // 升格抵达时回填号位
  await train_message_b();
  era_tflag.set(19, 1);
  if (tal(cid, 85) && !era_flag.assiplay && exp(cid, 0) === 0) {
    era_tflag.set(20, 1);
  }
  await com_ejac_player_sex();
  source120(com_context);
  await com_after_vagina_sex();
  return 1;
}

/** com121 的 SOURCE 计算。润滑低档乘 SOURCE:0 是既有写法（SOURCE:0 常为 0）。 */
function source121(com_context) {
  const { target: cid, player } = com_context;
  const prev = era_flag.prevcom;

  if (prev === 34) {
    add_lose(cid, 0, 60);
    add_lose(cid, 1, 150);
    set_src(cid, 12, 900);
  } else {
    add_lose(cid, 0, 50);
    add_lose(cid, 1, 100);
    set_src(cid, 12, 400);
  }

  set_src(cid, 0, 0);
  if (prev === 20 || prev === 22 || prev === 34) {
    set_src(cid, 0, [20, 100, 400, 900, 1400, 2100][Math.min(abl(cid, 0), 5)]);
  }

  const v_feel = [
    [10, 100],
    [30, 180],
    [400, 250],
    [800, 380],
    [2700, 500],
    [3800, 800],
  ][Math.min(abl(cid, 2), 5)];
  set_src(cid, 1, v_feel[0]);
  set_src(cid, 3, v_feel[1]);

  const e0 = exp(cid, 0);
  if (e0 < EXPLV[1]) {
    times_src(cid, 1, 0.2);
    set_src(cid, 6, 300);
  } else if (e0 < EXPLV[2]) {
    times_src(cid, 1, 0.6);
    set_src(cid, 6, 100);
  } else if (e0 < EXPLV[3]) {
    times_src(cid, 1, 1);
    set_src(cid, 6, 10);
  } else if (e0 < EXPLV[4]) {
    times_src(cid, 1, 1.2);
    set_src(cid, 6, 0);
  } else if (e0 < EXPLV[5]) {
    times_src(cid, 1, 1.3);
    set_src(cid, 6, 0);
  } else {
    times_src(cid, 1, 1.8);
    set_src(cid, 6, 0);
  }

  if (palam(cid, 3) < PALAMLV[1]) {
    times_src(cid, 0, 0.5);
    times_src(cid, 6, 0.1);
    add_src(cid, 6, 1000);
    times_src(cid, 6, 3);
  } else if (palam(cid, 3) < PALAMLV[2]) {
    times_src(cid, 0, 0.6);
    times_src(cid, 6, 0.4);
    add_src(cid, 6, 300);
    times_src(cid, 6, 1);
  } else if (palam(cid, 3) < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 6, 0.5);
  } else if (palam(cid, 3) < PALAMLV[4]) {
    times_src(cid, 1, 1.4);
    times_src(cid, 6, 0.2);
  } else {
    times_src(cid, 1, 1.8);
    times_src(cid, 6, 0.1);
  }

  if (prev === 22) {
    times_src(cid, 1, 1.3);
    times_src(cid, 3, 1.1);
  } else if (prev === 23) {
    times_src(cid, 1, 0.7);
    times_src(cid, 3, 0.9);
  }

  if (tal(player, 122)) times_src(cid, 1, 2.5);
  if (tal(cid, 100)) times_src(cid, 6, 2);

  if (tal(cid, 30)) {
    if (tal(cid, 0) === 1) {
      times_src(cid, 3, 0.6);
      times_src(cid, 14, 5);
      set_src(cid, 15, 2000);
    } else {
      times_src(cid, 3, 0.6);
      set_src(cid, 15, 1000);
    }
  } else if (tal(cid, 31)) {
    if (tal(cid, 0) === 1) {
      times_src(cid, 3, 0.6);
      set_src(cid, 15, 300);
    }
  } else if (tal(cid, 0) === 1) {
    set_src(cid, 15, 3000);
  }

  if (palam(cid, 5) < PALAMLV[1]) {
    times_src(cid, 0, 0.6);
    times_src(cid, 1, 0.6);
    times_src(cid, 3, 0.3);
  } else if (palam(cid, 5) < PALAMLV[2]) {
    times_src(cid, 0, 0.8);
    times_src(cid, 1, 0.8);
    times_src(cid, 3, 0.6);
  } else if (palam(cid, 5) < PALAMLV[3]) {
    times_src(cid, 0, 1);
    times_src(cid, 1, 1);
    times_src(cid, 3, 1);
  } else if (palam(cid, 5) < PALAMLV[4]) {
    times_src(cid, 0, 1.2);
    times_src(cid, 1, 1.2);
    times_src(cid, 3, 1.5);
  } else {
    times_src(cid, 0, 1.5);
    times_src(cid, 1, 1.5);
    times_src(cid, 3, 1.8);
  }

  const obey = [
    [0.5, 0.5, 0.6, 2],
    [0.8, 0.8, 0.8, 1.5],
    [1, 1, 1, 1],
    [1.2, 1.3, 1.2, 0.8],
    [1.4, 1.6, 1.4, 0.6],
    [1.6, 2, 1.6, 0.3],
  ][Math.min(abl(cid, 10), 5)];
  times_src(cid, 0, obey[0]);
  times_src(cid, 1, obey[1]);
  times_src(cid, 3, obey[2]);
  times_src(cid, 15, obey[3]);

  if (prev === 34) {
    const spirit = [
      [200, 50, 300],
      [250, 200, 100],
      [350, 550, 30],
      [450, 900, 0],
      [600, 1500, 0],
      [750, 2200, 0],
    ][Math.min(abl(cid, 13), 5)];
    set_src(cid, 4, spirit[0]);
    set_src(cid, 5, spirit[1]);
    set_src(cid, 14, spirit[2]);
    const skill = [
      [0.3, 0.3],
      [0.6, 0.6],
      [1, 1],
      [1.1, 1.1],
      [1.3, 1.2],
      [1.5, 1.4],
    ][Math.min(abl(cid, 12), 5)];
    times_src(cid, 1, skill[0]);
    times_src(cid, 3, skill[1]);
  }

  if (prev === 612) {
    const breast = [
      [50, 50, 50],
      [200, 200, 200],
      [500, 500, 400],
      [1000, 600, 600],
      [1600, 1000, 1000],
      [2100, 1400, 1400],
    ][Math.min(abl(cid, 1), 5)];
    set_src(cid, 17, breast[0]);
    add_src(cid, 3, breast[1]);
    add_src(cid, 4, breast[2]);
    const clit = [
      [40, 50],
      [160, 200],
      [700, 400],
      [1500, 600],
      [2400, 1000],
      [3600, 1400],
    ][Math.min(abl(cid, 0), 5)];
    add_src(cid, 0, clit[0]);
    add_src(cid, 4, clit[1]);
    const skill_rows = [
      [100, 100, 50, 100, 50, 0, 0, 0],
      [200, 200, 150, 150, 100, 50, 100, 0],
      [300, 300, 250, 200, 200, 100, 200, 50],
      [500, 400, 500, 300, 300, 150, 300, 100],
      [800, 500, 800, 500, 400, 250, 400, 300],
      [1200, 600, 1200, 800, 600, 400, 500, 500],
    ][Math.min(abl(player, 12), 5)];
    add_src(cid, 0, skill_rows[0]);
    add_src(cid, 1, skill_rows[1]);
    add_src(cid, 17, skill_rows[2]);
    add_src(cid, 3, skill_rows[3]);
    add_src(cid, 4, skill_rows[4]);
    add_src(cid, 10, skill_rows[5]);
    add_src(cid, 11, skill_rows[6]);
    let extra = skill_rows[7];
    const expose = [0.6, 1, 1.5, 2.4, 3.6, 5.8][Math.min(abl(cid, 17), 5)];
    const expose_add = [100, 200, 400, 700, 1200, 2000][
      Math.min(abl(cid, 17), 5)
    ];
    add_src(cid, 7, expose_add);
    add_src(cid, 10, expose_add);
    extra = times(extra, expose);
    add_src(cid, 0, extra);
    add_src(cid, 1, extra);
    add_src(cid, 3, extra);
    if (e0 >= EXPLV[3]) add_src(cid, 1, extra);
    if (tal(cid, 85)) times_src(cid, 3, 2);
  }
}

async function message_b121() {
  const cid = era_flag.target;
  const prev = era_flag.prevcom;
  const fainted = era_tflag.get(899) !== 0;
  const e0 = exp(cid, 0);
  if (prev === 34 && !fainted) {
    era.print(
      `${target_name()}用手扶在${player_name()}的胸部上、私处把整根阴茎都吞入了…`,
    );
    if (e0 <= 30) {
      era.print(`${target_name()}就这样前后摇晃着腰…`);
    } else if (e0 <= 50 && tal(cid, 121)) {
      era.print(`${target_name()}用阴茎压着${player_name()}的腹部…`);
    } else if (e0 <= 50) {
      era.print(`${target_name()}利用${player_name()}的阴毛刺激着阴蒂…`);
    } else if (e0 <= 80) {
      era.print(`${target_name()}扭动着腰、因被插入的愉悦感而喷出炽热的气息…`);
    } else if (e0 <= 120) {
      era.print(`${target_name()}沉腰下探、陶醉在被插到最深的欢愉之中…`);
      era.print('脆弱而敏感的子宫口绽放着、心神皆醉地做好了受孕的准备…');
    } else {
      era.print(
        `${target_name()}纵情地扭动着、腰身有节奏地不停颤抖、露出了牝奴的痴迷表情、口水流出来了…`,
      );
      era.print(
        '被播种的快感将理性彻底淹没了、成为了恳求种子不顾一切的牝奴的肉体…',
      );
    }
    return;
  }
  if (prev === 20 || prev === 128 || prev === 129 || prev === 130) {
    era.print(
      `抓住${target_name()}的腰、往最深处突进、子宫被敲击着发出咚咚咚的声音…`,
    );
  }
  if (
    prev === 21 ||
    prev === 131 ||
    prev === 132 ||
    prev === 133 ||
    prev === 134
  ) {
    era.print(
      `抓住${target_name()}的屁股、往最深处突进、子宫被敲击着发出咚咚咚的声音…`,
    );
  }
  if (prev === 22) {
    era.print(
      `紧紧地抱住${target_name()}的腰、把腰围都收细了、阴茎在子宫口不停打转…`,
    );
  }
  if (prev === 23) {
    era.print(`压着${target_name()}的腰往下拉、突进到最深处了…`);
  }
  if (prev === 612) {
    era.print(
      `${player_name()}在镜子前一步、逼着${target_name()}看着自己的痴态、`,
    );
    era.print(`压着${target_name()}的腰往下拉、突进到最深处了…`);
  }
  if (e0 <= 30 || (e0 >= 31 && e0 <= 50 && (prev === 21 || prev === 612))) {
    era.print(`${target_name()}觉得异物感太强了、很痛苦的样子…`);
  } else if (e0 <= 50 && tal(cid, 121)) {
    era.print(`${target_name()}在阴毛和肚脐之间摩擦着阴茎、漏出了呻吟声…`);
  } else if (e0 <= 50) {
    era.print(`${target_name()}用阴毛摩擦着阴蒂、漏出了呻吟声…`);
  } else if (e0 <= 80) {
    era.print(`${target_name()}发出了长长的甘甜吐息、因强烈的插入感咬紧牙关…`);
  } else if (e0 <= 120) {
    era.print(
      '子宫做好了接种的准备、扭动着纤细的腰、引导阴茎去到最深处那窟窿里…',
    );
    era.print(`${target_name()}子宫被重重地叩击着、嘴巴大张、身体剧烈地颤抖…`);
  } else {
    era.print(`突入到${target_name()}的子宫、狠狠地摇晃着她的身体、`);
    era.print(`${target_name()}发了疯似的、沉醉在牝奴能得到的最高快乐之中…`);
  }
}

// message_a121：无 A 支——射精文本由公共段出（见上）

/** com121：插入子宫口蹂躏。高级 COM。 */
async function com121(com_context) {
  const { target: cid } = com_context;
  const select = era_flag.selectcom;
  era_tflag.set(42, 0);
  if (select === 34 || (select >= 20 && select <= 23)) {
    era.print(`${read_train_name(select)}子宫口蹂躏`);
  } else {
    era.print('插入子宫口蹂躏');
  }
  era_flag.selectcom = 121; // 升格抵达时回填号位
  await train_message_b();
  era_tflag.set(19, 1);
  if (tal(cid, 85) && !era_flag.assiplay && exp(cid, 0) === 0) {
    era_tflag.set(20, 1);
  }
  await com_ejac_player_sex();
  source121(com_context);
  await com_after_vagina_sex();
  return 1;
}

function palam_ladder(value) {
  if (value < PALAMLV[1]) return 0;
  if (value < PALAMLV[2]) return 1;
  if (value < PALAMLV[3]) return 2;
  if (value < PALAMLV[4]) return 3;
  if (value < PALAMLV[5]) return 4;
  return 5;
}

function append_term(parts, state, label, amount) {
  if (state.s) parts.push(amount >= 0 ? ' + ' : ' - ');
  else if (amount < 0) parts.push(' - ');
  parts.push(`${label}(${Math.abs(amount)})`);
  state.a += amount;
  state.s = 1;
}

function dirty_penalty_122(com_context) {
  const { target: cid, player } = com_context;
  let y = 0;
  if (stain(player, 2) & 1) y += 1;
  if (stain(player, 2) & 4) y += 3;
  if (stain(player, 2) & 8) y += 7;
  if (stain(player, 2) & 16) y += 1;
  if (stain(player, 4) & 32) y += 3;
  if (tal(cid, 61)) y = Math.floor(y / 3);
  if (tal(cid, 62)) y *= 2;
  return Math.floor(y / 3);
}

async function order122(com_context) {
  const { target: cid, player } = com_context;
  const { a, s, parts } = await com_order(0, 0);
  const state = { a, s };
  if (abl(cid, 11)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 11)}LV${abl(cid, 11)}`,
      abl(cid, 11) * 2,
    );
  }
  if (abl(cid, 16)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 16)}LV${abl(cid, 16)}`,
      abl(cid, 16) * 4,
    );
  }
  if (abl(cid, 32)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 32)}LV${abl(cid, 32)}`,
      abl(cid, 32),
    );
  }
  const mark1 = Math.floor(EraChara.get(cid).mark.get(1));
  if (mark1) {
    append_term(parts, state, `${name_of('markname', 1)}LV${mark1}`, mark1 * 2);
  }
  const lust = palam_ladder(palam(cid, 5));
  if (lust) {
    append_term(parts, state, `${name_of('palamname', 5)}LV${lust}`, lust * 3);
  }
  if (tal(cid, 35)) append_term(parts, state, name_of('talentname', 35), -1);
  if (tal(cid, 71)) append_term(parts, state, name_of('talentname', 71), -3);
  if (tal(cid, 82) && tal(player, 122)) {
    append_term(parts, state, name_of('talentname', 82), -7);
  }
  if (tal(cid, 85) && !era_flag.assiplay) {
    append_term(parts, state, name_of('talentname', 85), 3);
    state.s = 3; // 置符号旗标（数值沿用 3）
  }
  if (tal(player, 121)) {
    append_term(parts, state, name_of('talentname', 121), 8);
  }
  if (tequip(cid, 21)) {
    append_term(parts, state, name_of('itemname', 26), 6);
  }
  const y = dirty_penalty_122(com_context);
  if (y) {
    const dirty_label = tal(cid, 61)
      ? `脏、${name_of('talentname', 61)}`
      : tal(cid, 62)
        ? `脏、${name_of('talentname', 62)}`
        : '脏';
    append_term(parts, state, dirty_label, -y);
  }
  parts.push(` = ${state.a}`);
  parts.push(state.a < 20 ? ' < ' : state.a === 20 ? ' = ' : ' > ');
  parts.push('实行值20');
  era.print(parts.join(''));
  await era.waitAnyKey();
  return state.a >= 20;
}

function source122(com_context) {
  const { target: cid, player } = com_context;
  add_lose(cid, 0, 30);
  add_lose(cid, 1, 90);
  set_src(cid, 12, 250);
  set_src(cid, 13, 400);
  set_src(cid, 14, 300);
  set_src(cid, 11, [200, 120, 60, 20, 0, 0][Math.min(abl(cid, 10), 5)]);
  const clit = [
    [20, 0, 0, 20, 0.8],
    [80, 10, 50, 20, 0.9],
    [350, 50, 100, 20, 1],
    [750, 100, 300, 20, 1.1],
    [1200, 700, 600, 20, 1.2],
    [1750, 2000, 1000, 20, 1.3],
  ][Math.min(abl(cid, 0), 5)];
  set_src(cid, 0, clit[0]);
  set_src(cid, 4, clit[1]);
  set_src(cid, 5, clit[2]);
  set_src(cid, 13, clit[3]);
  times_src(cid, 12, clit[4]);
  const skill = [0.5, 0.8, 1, 1.1, 1.3, 1.5][Math.min(abl(cid, 12), 5)];
  times_src(cid, 4, skill);
  times_src(cid, 5, skill);
  times_src(cid, 13, skill);
  const player_clit = [
    [0.8, 0.5],
    [0.9, 0.7],
    [1, 1],
    [1.1, 1.2],
    [1.2, 1.4],
    [1.3, 1.7],
  ][Math.min(abl(player, 0), 5)];
  times_src(cid, 4, player_clit[0]);
  times_src(cid, 5, player_clit[1]);
  const lube = palam_ladder(palam(cid, 3));
  times_src(cid, 0, [0.5, 0.75, 1, 1.5, 2, 2.5][lube]);
  times_src(cid, 5, [0.6, 0.8, 1, 1.2, 1.4, 1.6][lube]);
}

function ejac122(com_context) {
  const { target: cid, player } = com_context;
  let b = [1500, 2100, 2900, 4000, 5000, 6000][Math.min(abl(cid, 12), 5)];
  b = times(b, [0.8, 0.9, 1, 1.1, 1.2, 1.3][Math.min(abl(cid, 10), 5)]);
  b = times(b, [0.5, 0.8, 1.2, 1.5, 1.8, 2.4][palam_ladder(palam(cid, 3))]);
  b = times(b, [1, 1.5, 2, 2.5, 3.5, 5][Math.min(abl(player, 0), 5)]);
  const e = settle_ejaculation_gauge(
    player,
    tal(player, 121) || tal(player, 122) ? b : 0,
  );
  if (e) {
    times_src(cid, 4, 3);
    const poison = [
      [0, 2, 6],
      [500, 3, 4.5],
      [1200, 4, 3.5],
      [3000, 6, 3],
      [6000, 9, 2],
      [12000, 15, 1.5],
    ][Math.min(abl(cid, 32), 5)];
    set_src(cid, 7, poison[0]);
    times_src(cid, 5, poison[1]);
    times_src(cid, 13, poison[2]);
  }
  if (e === 2) {
    times_src(cid, 7, 2);
    times_src(cid, 5, 1.5);
    EraChara.get(player).exp.add(3, 2);
    EraChara.get(cid).exp.set(20, EraChara.get(cid).exp.get(20) + 9);
    era.print('大量射精');
    era.print('精液经验＋９');
    EraChara.get(player).stain.set(2, stain(player, 2) | 4);
    era_tflag.set(9, 2);
  } else if (e === 1) {
    EraChara.get(player).exp.add(3, 1);
    EraChara.get(cid).exp.set(20, EraChara.get(cid).exp.get(20) + 3);
    era.print('射精');
    era.print('精液经验＋３');
    EraChara.get(player).stain.set(2, stain(player, 2) | 4);
    era_tflag.set(9, 1);
  }
  const merged = stain(cid, 2) | stain(player, 2);
  EraChara.get(cid).stain.set(2, merged);
  EraChara.get(player).stain.set(2, merged);
  if (tal(cid, 122) === 1 && tal(player, 122) === 1) {
    era.print(`${name_of('expname', 41)}+8`);
    EraChara.get(cid).exp.add(41, 8);
  }
  if (!era_flag.assiplay && abl(cid, 0) >= 3) {
    era_tflag.set(30, era_tflag.get(30) + 1);
  }
  era_tflag.set(100, 1);
}

async function message_b122() {
  if (palam(era_flag.target, 3) > PALAMLV[3]) {
    era.print(
      `${player_nickname()}用${target_name()}已经湿掉的阴茎摩擦着自己的阴茎……`,
    );
  } else {
    era.print(`${player_nickname()}和${target_name()}用勃起的阴茎相互摩擦着……`);
  }
}

// message_a122：无 A 支——射精文本由公共段出（见上）

/** com122：阴茎互捅。可直选。 */
async function com122(com_context) {
  era.print('阴茎互捅');
  if (!(await order122(com_context))) return 0;
  await train_message_b();
  source122(com_context);
  ejac122(com_context);
  return 1;
}

function dirty_penalty_123(com_context) {
  const { target: cid, player } = com_context;
  let y = 0;
  if (stain(player, 2) & 1) y += 1;
  if (stain(player, 2) & 4) y += 3;
  if (stain(player, 2) & 8) y += 7;
  if (stain(player, 2) & 16) y += 1;
  if (stain(player, 4) & 32) y += 3;
  if (tal(cid, 61)) y = Math.floor(y / 3);
  if (tal(cid, 62)) y *= 2;
  return y;
}

async function order123(com_context, y) {
  const { target: cid, player } = com_context;
  const { a, s, parts } = await com_order(0, 0);
  const state = { a, s };
  if (abl(cid, 11)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 11)}LV${abl(cid, 11)}`,
      abl(cid, 11),
    );
  }
  if (abl(cid, 16)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 16)}LV${abl(cid, 16)}`,
      abl(cid, 16) * 4,
    );
  }
  if (abl(cid, 32)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 32)}LV${abl(cid, 32)}`,
      abl(cid, 32) * 3,
    );
  }
  const mark1 = Math.floor(EraChara.get(cid).mark.get(1));
  if (mark1) {
    append_term(parts, state, `${name_of('markname', 1)}LV${mark1}`, mark1);
  }
  const lust = palam_ladder(palam(cid, 5));
  if (lust) {
    append_term(parts, state, `${name_of('palamname', 5)}LV${lust}`, lust);
  }
  if (tal(cid, 35)) append_term(parts, state, name_of('talentname', 35), -3);
  if (tal(cid, 61)) append_term(parts, state, name_of('talentname', 61), 1);
  if (tal(cid, 62)) append_term(parts, state, name_of('talentname', 62), -3);
  if (tal(cid, 63)) append_term(parts, state, name_of('talentname', 63), 6);
  if (tal(cid, 71)) append_term(parts, state, name_of('talentname', 71), -3);
  if (tal(cid, 82) && tal(player, 122)) {
    append_term(parts, state, name_of('talentname', 82), -12);
  }
  if (tal(cid, 85) && !era_flag.assiplay) {
    append_term(parts, state, name_of('talentname', 85), 5);
  }
  if (tal(player, 121)) {
    append_term(parts, state, name_of('talentname', 121), 8);
  }
  if (y) {
    const dirty_label = tal(cid, 61)
      ? `脏、${name_of('talentname', 61)}`
      : tal(cid, 62)
        ? `脏、${name_of('talentname', 62)}`
        : '脏';
    append_term(parts, state, dirty_label, -y);
  }
  parts.push(` = ${state.a}`);
  parts.push(state.a < 36 ? ' < ' : state.a === 36 ? ' = ' : ' > ');
  parts.push('实行值36');
  era.print(parts.join(''));
  await era.waitAnyKey();
  return state.a >= 36;
}

function source123(com_context, y) {
  const { target: cid } = com_context;
  if (tal(cid, 47)) {
    add_lose(cid, 0, 20);
    add_lose(cid, 1, 80);
  } else {
    add_lose(cid, 0, 30);
    add_lose(cid, 1, 160);
  }
  set_src(cid, 13, 2200);
  set_src(cid, 14, 900);
  set_src(cid, 8, y * 40 + 100);
  const service = [
    [620, 150, 4],
    [700, 300, 2.5],
    [820, 600, 1.5],
    [940, 900, 1],
    [1100, 1500, 0.5],
    [1260, 2200, 0.1],
  ][Math.min(abl(cid, 16), 5)];
  set_src(cid, 4, service[0]);
  set_src(cid, 5, service[1]);
  times_src(cid, 8, service[2]);
  let breast = [100, 200, 400, 800, 1200, 1500][Math.min(abl(cid, 1), 5)];
  if (tal(cid, 110)) breast = times(breast, 1.2);
  else if (tal(cid, 119)) breast = times(breast, 1.3);
  if (tal(cid, 108)) breast = times(breast, 1.2);
  else if (tal(cid, 107)) breast = times(breast, 0.7);
  add_src(cid, 17, breast);
  const skill = [0.8, 1, 1.2, 1.5, 2, 2.5][Math.min(abl(cid, 12), 5)];
  times_src(cid, 4, skill);
  times_src(cid, 5, skill);
}

function gauge123(com_context) {
  const { target: cid, player } = com_context;
  let b = [1200, 1700, 2300, 3000, 3600, 4200][Math.min(abl(cid, 12), 5)];
  b = times(b, [0.8, 0.9, 1, 1.1, 1.2, 1.3][Math.min(abl(cid, 10), 5)]);
  b = times(b, [0.5, 0.8, 1.2, 1.5, 1.8, 2.4][Math.min(abl(cid, 13), 5)]);
  b = times(b, [1, 1.2, 1.3, 1.5, 1.7, 2][Math.min(abl(cid, 32), 5)]);
  if (tal(cid, 52)) b = times(b, 2);
  b = times(b, [1, 1.5, 2, 2.5, 3.5, 5][Math.min(abl(player, 0), 5)]);
  if (tal(cid, 119)) b = times(b, 1.3);
  else if (tal(cid, 114)) b = times(b, 1.2);
  else if (tal(cid, 110)) b = times(b, 1.1);
  // ELSEIF TALENT:110 贫乳 ×0.90 与上一支巨乳同一条件，死代码
  const e = settle_ejaculation_gauge(
    player,
    tal(player, 119) || tal(player, 122) || tal(player, 121) ? b : 0,
  );
  return { b, e };
}

function ejac123(com_context, e) {
  const { target: cid, player } = com_context;
  if (e) {
    times_src(cid, 4, 3);
    const poison = [
      [0, 2, 6],
      [500, 3, 4.5],
      [1200, 4, 3.5],
      [3000, 6, 3],
      [6000, 9, 2],
      [12000, 15, 1.5],
    ][Math.min(abl(cid, 32), 5)];
    set_src(cid, 7, poison[0]);
    times_src(cid, 5, poison[1]);
    times_src(cid, 13, poison[2]);
  }
  if (e === 2) {
    times_src(cid, 7, 2);
    times_src(cid, 5, 1.5);
    EraChara.get(player).exp.add(3, 2);
    EraChara.get(cid).exp.set(20, EraChara.get(cid).exp.get(20) + 9);
    era.print('大量射精');
    era.print('精液经验＋９');
    EraChara.get(player).stain.set(2, stain(player, 2) | 4);
    era_tflag.set(0, 2);
    if (Math.floor(Math.random() * 5) === 0 && tal(cid, 340)) {
      EraChara.get(cid).cflag.set(113, 4);
    }
  } else if (e === 1) {
    EraChara.get(player).exp.add(3, 1);
    EraChara.get(cid).exp.set(20, EraChara.get(cid).exp.get(20) + 3);
    era.print('射精');
    era.print('精液经验＋３');
    EraChara.get(player).stain.set(2, stain(player, 2) | 4);
    era_tflag.set(0, 1);
    if (Math.floor(Math.random() * 10) === 0 && tal(cid, 340)) {
      EraChara.get(cid).cflag.set(113, 4);
    }
  }
  return e;
}

function after123(com_context, e) {
  const { target: cid, player } = com_context;
  const merged = stain(cid, 0) | stain(player, 2);
  EraChara.get(cid).stain.set(0, merged);
  EraChara.get(player).stain.set(2, merged);
  if (abl(cid, 16) >= 2 && abl(cid, 12) >= 2) {
    EraChara.get(player).stain.set(2, 2);
    if (e >= 1) era_tflag.set(8, 1);
  }
  if (tal(cid, 122) === 0 && tal(player, 122) === 0) {
    era.print(`${name_of('expname', 40)}+7`);
    EraChara.get(cid).exp.add(40, 7);
  } else if (tal(cid, 122) === 1 && tal(player, 122) === 1) {
    era.print(`${name_of('expname', 41)}+7`);
    EraChara.get(cid).exp.add(41, 7);
  }
  if (!era_flag.assiplay && exp(cid, 0) >= EXPLV[3]) {
    era_tflag.set(30, era_tflag.get(30) + 1);
  }
  if (EraChara.get(cid).cflag.get(16) === -1) {
    EraChara.get(cid).cflag.set(16, player + 201);
    EraChara.get(cid).cstr.set(4, chara_name(player));
    era_tflag.set(13, 1);
  }
  const love = tal(cid, 122) ? 2 : 1;
  if (EraChara.get(cid).cflag.get(2) >= 1000 && !era_flag.assiplay) {
    era.print(`${name_of('expname', 23)}+${love}`);
    EraChara.get(cid).exp.add(23, love);
  }
  if (tal(player, 121)) set_src(cid, 13, Math.floor(src(cid, 13) / 2));
  era_tflag.set(100, 1);
  era_tflag.set(200, 3);
}

async function message_b123() {
  const cid = era_flag.target;
  let line = target_name();
  if (tal(cid, 85)) line += '一边时不时带着可爱又温顺的表情偷看着你、一边';
  if (tal(cid, 109)) {
    line += '挤着小小的胸部摩擦着阴茎、用舌头侍奉着龟头…';
  } else if (tal(cid, 110)) {
    line += '用波涛汹涌的巨乳包裹着阴茎、伸头舔舐着阴茎…';
  } else if (tal(cid, 114)) {
    line +=
      '双峰合拢、用令人目眩魂摇的沟壑将阴茎淹没其中、低头把脸埋入自己深深的乳沟之间、仔细地舔舐着阴茎…';
  } else {
    line += '用胸部夹着阴茎、舔舐刺激着…';
  }
  era.print(line);
}

// message_a123：无 A 支——射精文本由公共段出（见上）

/** com123：乳夹口交。高级 COM。 */
async function com123(com_context) {
  const { target } = com_context;
  era_flag.selectcom = 123; // 升格抵达时回填号位
  era.print('乳夹口交');
  const y = dirty_penalty_123(com_context);
  if (!(await order123(com_context, y))) return 0;
  await train_message_b();
  era.print(`${name_of('expname', 22)}＋１`);
  EraChara.get(target).exp.set(22, EraChara.get(target).exp.get(22) + 1);
  source123(com_context, y);
  const { b, e } = gauge123(com_context);
  ejac123(com_context, e);
  await com_ejac_player_milk(b);
  after123(com_context, e);
  return 1;
}

function dirty_penalty_124(com_context) {
  const { player } = com_context;
  let y = 0;
  if (stain(player, 2) & 1) y += 1;
  if (stain(player, 2) & 4) y += 3;
  if (stain(player, 2) & 8) y += 7;
  if (stain(player, 2) & 16) y += 1;
  if (stain(player, 4) & 32) y += 3;
  return y;
}

async function order124(com_context, y) {
  const { target: cid, player } = com_context;
  const { a, s, parts } = await com_order(0, 0);
  const state = { a, s };
  if (abl(cid, 11)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 11)}LV${abl(cid, 11)}`,
      abl(cid, 11),
    );
  }
  if (abl(cid, 16)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 16)}LV${abl(cid, 16)}`,
      abl(cid, 16) * 4,
    );
  }
  if (abl(cid, 32)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 32)}LV${abl(cid, 32)}`,
      abl(cid, 32) * 3,
    );
  }
  const mark1 = Math.floor(EraChara.get(cid).mark.get(1));
  if (mark1) {
    append_term(parts, state, `${name_of('markname', 1)}LV${mark1}`, mark1);
  }
  const lust = palam_ladder(palam(cid, 5));
  if (lust) {
    append_term(parts, state, `${name_of('palamname', 5)}LV${lust}`, lust);
  }
  if (tal(cid, 35)) append_term(parts, state, name_of('talentname', 35), -1);
  if (tal(cid, 61)) append_term(parts, state, name_of('talentname', 61), 1);
  if (tal(cid, 62)) append_term(parts, state, name_of('talentname', 62), -3);
  if (tal(cid, 63)) append_term(parts, state, name_of('talentname', 63), 6);
  if (tal(cid, 71)) append_term(parts, state, name_of('talentname', 71), -1);
  if (tal(cid, 82) && tal(player, 122)) {
    append_term(parts, state, name_of('talentname', 82), -12);
  }
  if (tal(cid, 85) && !era_flag.assiplay) {
    append_term(parts, state, name_of('talentname', 85), 5);
  }
  if (tal(player, 121)) {
    append_term(parts, state, name_of('talentname', 121), 8);
  }
  if (tequip(cid, 89) && tal(cid, 136) === 0) {
    append_term(parts, state, name_of('itemname', 22), -15);
  }
  if (y) {
    const dirty_label = tal(cid, 61)
      ? `脏、${name_of('talentname', 61)}`
      : tal(cid, 62)
        ? `脏、${name_of('talentname', 62)}`
        : '脏';
    append_term(parts, state, dirty_label, -y);
  }
  parts.push(` = ${state.a}`);
  parts.push(state.a < 40 ? ' < ' : state.a === 40 ? ' = ' : ' > ');
  parts.push('实行值40');
  era.print(parts.join(''));
  await era.waitAnyKey();
  return state.a >= 40;
}

function source124(com_context, y) {
  const { target: cid } = com_context;
  if (tal(cid, 47)) {
    add_lose(cid, 0, 20);
    add_lose(cid, 1, 90);
  } else {
    add_lose(cid, 0, 50);
    add_lose(cid, 1, 150);
  }
  set_src(cid, 6, 200);
  set_src(cid, 13, 1800);
  set_src(cid, 14, 600);
  set_src(cid, 8, y * 40 + 100);
  const service = [
    [620, 150, 4],
    [700, 300, 2.5],
    [820, 600, 1.5],
    [940, 900, 1],
    [1100, 1500, 0.5],
    [1260, 2200, 0.1],
  ][Math.min(abl(cid, 16), 5)];
  set_src(cid, 4, service[0]);
  set_src(cid, 5, service[1]);
  times_src(cid, 8, service[2]);
  const skill = [0.5, 0.8, 1, 1.2, 1.5, 2][Math.min(abl(cid, 12), 5)];
  times_src(cid, 4, skill);
  times_src(cid, 5, skill);
}

function gauge124(com_context) {
  const { target: cid, player } = com_context;
  let b = [1500, 2000, 2600, 3200, 4000, 4800][Math.min(abl(cid, 12), 5)];
  b = times(b, [0.5, 0.8, 1, 1.2, 1.5, 2][Math.min(abl(cid, 10), 5)]);
  b = times(b, [0.5, 0.8, 1.2, 1.5, 1.8, 2.4][Math.min(abl(cid, 13), 5)]);
  b = times(b, [1, 1.2, 1.3, 1.5, 1.7, 2][Math.min(abl(cid, 32), 5)]);
  if (tal(cid, 52)) b = times(b, 2);
  b = times(b, [1, 1.5, 2, 2.5, 3.5, 5][Math.min(abl(player, 0), 5)]);
  const e = settle_ejaculation_gauge(
    player,
    tal(player, 119) || tal(player, 122) || tal(player, 121) ? b : 0,
  );
  return { b, e };
}

function ejac124(com_context, e) {
  const { target: cid, player } = com_context;
  if (e) {
    times_src(cid, 4, 3);
    const poison = [
      [0, 2, 4],
      [500, 3, 3],
      [1200, 4, 2.5],
      [3000, 6, 2],
      [6000, 9, 1.5],
      [12000, 15, 1],
    ][Math.min(abl(cid, 32), 5)];
    set_src(cid, 7, poison[0]);
    times_src(cid, 5, poison[1]);
    times_src(cid, 13, poison[2]);
  }
  if (e === 2) {
    times_src(cid, 7, 2);
    times_src(cid, 5, 1.5);
    EraChara.get(player).exp.add(3, 2);
    EraChara.get(cid).exp.set(20, EraChara.get(cid).exp.get(20) + 9);
    era.print('大量射精');
    era.print('精液经验＋９');
    EraChara.get(player).stain.set(2, stain(player, 2) | 4);
    era_tflag.set(0, 2);
    if (Math.floor(Math.random() * 5) === 0 && tal(cid, 340)) {
      EraChara.get(cid).cflag.set(113, 4);
    }
  } else if (e === 1) {
    EraChara.get(player).exp.add(3, 1);
    EraChara.get(cid).exp.set(20, EraChara.get(cid).exp.get(20) + 3);
    era.print('射精');
    era.print('精液经验＋３');
    EraChara.get(player).stain.set(2, stain(player, 2) | 4);
    era_tflag.set(0, 1);
    if (Math.floor(Math.random() * 10) === 0 && tal(cid, 340)) {
      EraChara.get(cid).cflag.set(113, 4);
    }
  }
  return e;
}

function after124(com_context, e) {
  const { target: cid, player } = com_context;
  const merged = stain(cid, 0) | stain(player, 2);
  EraChara.get(cid).stain.set(0, merged);
  EraChara.get(player).stain.set(2, merged);
  if (abl(cid, 16) >= 2 && abl(cid, 12) >= 2) {
    EraChara.get(player).stain.set(2, 2);
    if (e >= 1) era_tflag.set(8, 1);
  }
  if (tal(cid, 122) === 0 && tal(player, 122) === 0) {
    era.print(`${name_of('expname', 40)}+7`);
    EraChara.get(cid).exp.add(40, 7);
  } else if (tal(cid, 122) === 1 && tal(player, 122) === 1) {
    era.print(`${name_of('expname', 41)}+7`);
    EraChara.get(cid).exp.add(41, 7);
  }
  if (!era_flag.assiplay && exp(cid, 0) >= EXPLV[3]) {
    era_tflag.set(30, era_tflag.get(30) + 1);
  }
  if (EraChara.get(cid).cflag.get(16) === -1) {
    EraChara.get(cid).cflag.set(16, 201);
    EraChara.get(cid).cstr.set(4, chara_name(player));
    era_tflag.set(13, 1);
  }
  const love = tal(cid, 122) ? 2 : 1;
  if (EraChara.get(cid).cflag.get(2) >= 1000 && !era_flag.assiplay) {
    era.print(`${name_of('expname', 23)}+${love}`);
    EraChara.get(cid).exp.add(23, love);
  }
  if (tal(player, 121)) set_src(cid, 13, Math.floor(src(cid, 13) / 2));
  era_tflag.set(100, 1);
  era_tflag.set(200, 2);
}

async function message_b124() {
  const cid = era_flag.target;
  let line = target_name();
  if (tal(cid, 85)) line += '一边带着对你朝思暮想的神情看着你、一边';
  if (tal(cid, 52)) line += '用舌头灵活地缠绕着棒身、';
  line += '用喉咙最深处对阴茎又吸又夹';
  line += tal(cid, 16) >= 3 ? '、被淫秽的声音深深地刺激着…' : '…';
  era.print(line);
}

// message_a124：无 A 支——射精文本由公共段出（见上）

/** com124：深喉。高级 COM。 */
async function com124(com_context) {
  const { target } = com_context;
  era_flag.selectcom = 124; // 升格抵达时回填号位
  era.print('深喉');
  const y = dirty_penalty_124(com_context);
  if (!(await order124(com_context, y))) return 0;
  await train_message_b();
  era.print(`${name_of('expname', 22)}＋１`);
  EraChara.get(target).exp.set(22, EraChara.get(target).exp.get(22) + 1);
  source124(com_context, y);
  const { b, e } = gauge124(com_context);
  ejac124(com_context, e);
  await com_ejac_player_milk(b);
  after124(com_context, e);
  return 1;
}

function dirty_penalty_125(com_context) {
  const { target: cid, player } = com_context;
  let y = 0;
  if (stain(player, 2) & 1) y += 1;
  if (stain(player, 2) & 4) y += 3;
  if (stain(player, 2) & 8) y += 7;
  if (stain(player, 2) & 16) y += 1;
  if (stain(player, 4) & 32) y += 3;
  if (tequip(cid, 89)) y = 7;
  if (tal(cid, 61)) y = Math.floor(y / 3);
  if (tal(cid, 62)) y *= 2;
  return y;
}

async function order125(com_context, y) {
  const { target: cid, player } = com_context;
  const { a, s, parts } = await com_order(0, 0);
  const state = { a, s };
  if (abl(cid, 11)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 11)}LV${abl(cid, 11)}`,
      abl(cid, 11),
    );
  }
  if (abl(cid, 16)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 16)}LV${abl(cid, 16)}`,
      abl(cid, 16) * 4,
    );
  }
  if (abl(cid, 32)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 32)}LV${abl(cid, 32)}`,
      abl(cid, 32) * 3,
    );
  }
  if (abl(cid, 17)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 17)}LV${abl(cid, 17)}`,
      abl(cid, 17) * 4,
    );
  }
  if (abl(cid, 31)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 31)}LV${abl(cid, 31)}`,
      abl(cid, 31) * 3,
    );
  }
  const mark1 = Math.floor(EraChara.get(cid).mark.get(1));
  if (mark1) {
    append_term(parts, state, `${name_of('markname', 1)}LV${mark1}`, mark1);
  }
  const lust = palam_ladder(palam(cid, 5));
  if (lust) {
    append_term(parts, state, `${name_of('palamname', 5)}LV${lust}`, lust);
  }
  if (tal(cid, 20)) append_term(parts, state, name_of('talentname', 20), -5);
  if (tal(cid, 35)) append_term(parts, state, name_of('talentname', 35), -1);
  if (tal(cid, 61)) append_term(parts, state, name_of('talentname', 61), 1);
  if (tal(cid, 62)) append_term(parts, state, name_of('talentname', 62), -3);
  if (tal(cid, 63)) append_term(parts, state, name_of('talentname', 63), 6);
  if (tal(cid, 71)) append_term(parts, state, name_of('talentname', 71), -1);
  if (tal(cid, 82) && tal(player, 122)) {
    append_term(parts, state, name_of('talentname', 82), -12);
  }
  if (tal(cid, 85) && !era_flag.assiplay) {
    append_term(parts, state, name_of('talentname', 85), 5);
  }
  if (tal(player, 121)) {
    append_term(parts, state, name_of('talentname', 121), 8);
  }
  if (tequip(cid, 89) && tal(cid, 136) === 0) {
    append_term(parts, state, name_of('itemname', 22), -15);
  }
  if (y) {
    const dirty_label = tal(cid, 61)
      ? `脏、${name_of('talentname', 61)}`
      : tal(cid, 62)
        ? `脏、${name_of('talentname', 62)}`
        : '脏';
    append_term(parts, state, dirty_label, -y);
  }
  let v = 50;
  if (tequip(cid, 53)) v += 10;
  if (tequip(cid, 18)) v += 3;
  if (tequip(cid, 11)) v += 5;
  if (tequip(cid, 13)) v += 5;
  parts.push(` = ${state.a}`);
  parts.push(state.a < v ? ' < ' : state.a === v ? ' = ' : ' > ');
  parts.push(`实行值${v}`);
  era.print(parts.join(''));
  await era.waitAnyKey();
  return state.a >= v;
}

function apply_lube_lust_obey(va, vb, vc, cid) {
  const lube = palam(cid, 3);
  if (lube < PALAMLV[1]) {
    va = times(va, 0.4);
    vb = times(vb, 0.4);
    vc += 800;
  } else if (lube < PALAMLV[2]) {
    va = times(va, 0.8);
    vb = times(vb, 0.8);
    vc += 500;
  } else if (lube < PALAMLV[3]) {
    vc += 300;
  } else if (lube < PALAMLV[4]) {
    va = times(va, 1.4);
    vb = times(vb, 1.4);
    vc += 120;
  } else {
    va = times(va, 1.8);
    vb = times(vb, 1.8);
    vc += 100;
  }
  const lust_m = palam_ladder(palam(cid, 5));
  const lust = [0.8, 0.9, 1, 1.1, 1.2, 1.2][lust_m];
  va = times(va, lust);
  vb = times(vb, lust);
  const obey = [0.8, 0.9, 1, 1.1, 1.2, 1.3][Math.min(abl(cid, 10), 5)];
  va = times(va, obey);
  vb = times(vb, obey);
  return { va, vb, vc };
}

function source125(com_context, y) {
  const { target: cid } = com_context;
  if (tal(cid, 47)) {
    add_lose(cid, 0, 20);
    add_lose(cid, 1, 70);
  } else {
    add_lose(cid, 0, 30);
    add_lose(cid, 1, 150);
  }
  set_src(cid, 13, 1500);
  set_src(cid, 14, 500);
  set_src(cid, 8, y * 40 + 100);

  let va = 0;
  let vb = 0;
  let vc = 0;
  let vd = 0;
  const va_tiers = [
    [40, 150],
    [120, 400],
    [300, 700],
    [500, 900],
    [650, 1000],
    [850, 1200],
  ];
  const clit = [
    [15, 2000, 500],
    [50, 2300, 800],
    [300, 2600, 1200],
    [700, 2900, 1900],
    [1100, 3200, 2500],
    [1600, 3500, 3000],
  ][Math.min(abl(cid, 0), 5)];
  set_src(cid, 0, clit[0]);
  set_src(cid, 12, clit[1]);
  set_src(cid, 13, clit[2]);
  set_src(cid, 17, [15, 50, 300, 700, 1100, 1600][Math.min(abl(cid, 1), 5)]);

  if (tequip(cid, 11)) {
    const row = va_tiers[Math.min(abl(cid, 2), 5)];
    va += row[0];
    vd += row[1];
    const e0 = exp(cid, 0);
    if (e0 < EXPLV[2]) {
      va = times(va, 0.6);
      vc += 150;
    } else if (e0 < EXPLV[3]) {
      va = times(va, 1);
      vc += 20;
    } else if (e0 < EXPLV[4]) {
      va = times(va, 1.2);
    } else if (e0 < EXPLV[5]) {
      va = times(va, 1.4);
    } else {
      va = times(va, 1.6);
    }
    if (tal(cid, 103)) {
      vc = times(vc, 1.5);
      vd = times(vd, 1.5);
    } else if (tal(cid, 104)) {
      vc = times(vc, 0.6);
      vd = times(vd, 0.6);
    }
    add_src(cid, 13, vd);
  }

  if (tequip(cid, 13)) {
    add_lose(cid, 0, 30);
    add_lose(cid, 1, 80);
    const row = va_tiers[Math.min(abl(cid, 3), 5)];
    vb += row[0];
    vd += row[1];
    const e1 = exp(cid, 1);
    if (e1 < EXPLV[1]) {
      vb = times(vb, 0.5);
      vc += 1000;
    } else if (e1 < EXPLV[2]) {
      vb = times(vb, 1);
      vc += 150;
    } else if (e1 < EXPLV[3]) {
      vb = times(vb, 1.1);
      vc += 20;
    } else if (e1 < EXPLV[4]) {
      vb = times(vb, 1.2);
    } else if (e1 < EXPLV[5]) {
      vb = times(vb, 1.4);
    } else {
      vb = times(vb, 1.6);
    }
    if (tal(cid, 105)) {
      vc = times(vc, 1.5);
      vd = times(vd, 1.5);
    } else if (tal(cid, 106)) {
      vc = times(vc, 0.6);
      vd = times(vd, 0.6);
    }
    add_src(cid, 13, vd);
  }

  if (tequip(cid, 18)) {
    const shower_c = [
      [150, 1000, 50],
      [400, 1300, 80],
      [800, 1600, 120],
      [1200, 1900, 190],
      [1500, 2200, 250],
      [1800, 2500, 300],
    ][Math.min(abl(cid, 0), 5)];
    set_src(cid, 0, shower_c[0]);
    set_src(cid, 12, shower_c[1]);
    set_src(cid, 13, shower_c[2]);
    const shower_v = [
      [0, 0],
      [100, 300],
      [200, 400],
      [300, 500],
      [400, 600],
      [500, 700],
    ][Math.min(abl(cid, 2), 5)];
    set_src(cid, 1, shower_v[0]);
    vd = shower_v[1];
    const shower_a = va_tiers[Math.min(abl(cid, 3), 5)];
    vb = shower_a[0];
    vd += shower_a[1];
    if (tal(cid, 103)) {
      times_src(cid, 6, 1.5);
      vd = times(vd, 1.5);
    } else if (tal(cid, 104)) {
      times_src(cid, 6, 0.6);
      vd = times(vd, 0.6);
    }
    if (tal(cid, 105)) {
      times_src(cid, 6, 1.5);
      vd = times(vd, 1.5);
    } else if (tal(cid, 106)) {
      times_src(cid, 6, 0.6);
      vd = times(vd, 0.6);
    }
    add_src(cid, 13, vd);
  } else {
    vb = 0;
    set_src(cid, 2, 0);
    va = 0;
    set_src(cid, 1, 0);
  }

  if (tequip(cid, 11) || tequip(cid, 13)) {
    const e = abl(cid, 2) + abl(cid, 3);
    const decay =
      e <= 1
        ? 1
        : e <= 3
          ? 0.9
          : e <= 5
            ? 0.8
            : e <= 7
              ? 0.7
              : e <= 9
                ? 0.6
                : 0.5;
    times_src(cid, 0, decay);
    times_src(cid, 17, decay);
    ({ va, vb, vc } = apply_lube_lust_obey(va, vb, vc, cid));
    if (tal(cid, 99)) vc = times(vc, 0.8);
    if (tal(cid, 100)) vc = times(vc, 2);
    if (tal(cid, 30)) vc = times(vc, 3);
    set_src(cid, 1, va);
    set_src(cid, 2, vb);
    set_src(cid, 6, vc);
  }

  if (tequip(cid, 18)) {
    ({ va, vb, vc } = apply_lube_lust_obey(va, vb, vc, cid));
    add_src(cid, 1, va);
    add_src(cid, 2, vb);
  }

  const service = [
    [620, 150, 4],
    [700, 300, 2.5],
    [820, 600, 1.5],
    [940, 900, 1],
    [1100, 1500, 0.5],
    [1260, 2200, 0.1],
  ][Math.min(abl(cid, 16), 5)];
  set_src(cid, 4, service[0]);
  set_src(cid, 5, service[1]);
  times_src(cid, 8, service[2]);

  const skill = Math.min(abl(cid, 12), 5);
  set_src(cid, 4, [100, 160, 220, 280, 340, 400][skill]);
  const skill_body = [0.3, 0.7, 1, 1.2, 1.4, 1.6][skill];
  times_src(cid, 0, skill_body);
  times_src(cid, 17, skill_body);
  times_src(cid, 1, skill_body);
  times_src(cid, 2, skill_body);
  times_src(cid, 4, [0.5, 0.8, 1, 1.2, 1.5, 2][skill]);
  times_src(cid, 5, skill_body);

  const addict = Math.min(abl(cid, 31), 5);
  set_src(cid, 7, [0, 100, 300, 800, 1500, 2500][addict]);
  const addict_m = [1, 1.1, 1.2, 1.3, 1.5, 1.7][addict];
  const addict_va = addict === 5 ? 1.5 : addict_m;
  times_src(cid, 0, addict_m);
  times_src(cid, 17, addict_m);
  times_src(cid, 1, addict_va);
  times_src(cid, 2, addict_va);

  if (tequip(cid, 53) || tequip(cid, 54)) {
    const expo = Math.min(abl(cid, 17), 5);
    add_src(cid, 7, [0, 100, 300, 800, 1500, 2500][expo]);
    const expo_m = [1, 1.1, 1.2, 1.3, 1.5, 1.7][expo];
    times_src(cid, 0, expo_m);
    times_src(cid, 17, expo_m);
    times_src(cid, 1, expo_m);
    times_src(cid, 2, expo_m);
    times_src(cid, 12, [1, 1.2, 1.4, 1.6, 2, 3][expo]);
    if (tal(cid, 89)) {
      add_src(cid, 7, 500);
      times_src(cid, 0, 1.2);
      times_src(cid, 17, 1.2);
      times_src(cid, 1, 1.2);
      times_src(cid, 2, 1.2);
      times_src(cid, 12, 1.5);
    }
  }

  if (!tal(cid, 125) && tal(cid, 310) <= 20) times_src(cid, 12, 2);
}

function after125(com_context, e) {
  const { target: cid, player } = com_context;
  const mouth = stain(cid, 0) | stain(player, 2);
  EraChara.get(cid).stain.set(0, mouth);
  EraChara.get(player).stain.set(2, mouth);
  const finger_b = stain(cid, 1) | stain(cid, 5);
  EraChara.get(cid).stain.set(1, finger_b);
  EraChara.get(cid).stain.set(5, finger_b);
  const finger_v = stain(cid, 1) | stain(cid, 3);
  EraChara.get(cid).stain.set(1, finger_v);
  EraChara.get(cid).stain.set(3, finger_v);
  if (tequip(cid, 18) === 1) {
    EraChara.get(cid).stain.set(1, 0);
    EraChara.get(cid).stain.set(2, 2);
    EraChara.get(cid).stain.set(3, 1);
    EraChara.get(cid).stain.set(4, 8);
    EraChara.get(cid).param.set(3, Math.floor(palam(cid, 3) / 2));
  }
  if (abl(cid, 16) >= 2 && abl(cid, 12) >= 2) {
    EraChara.get(player).stain.set(2, 2);
    if (e >= 1) era_tflag.set(8, 1);
  }
  if (tal(cid, 122) === 0 && tal(player, 122) === 0) {
    era.print(`${name_of('expname', 40)}+7`);
    EraChara.get(cid).exp.add(40, 7);
  } else if (tal(cid, 122) === 1 && tal(player, 122) === 1) {
    era.print(`${name_of('expname', 41)}+7`);
    EraChara.get(cid).exp.add(41, 7);
  }
  if (!era_flag.assiplay && exp(cid, 0) >= EXPLV[3]) {
    era_tflag.set(30, era_tflag.get(30) + 1);
  }
  if (EraChara.get(cid).cflag.get(16) === -1) {
    EraChara.get(cid).cflag.set(16, 201);
    EraChara.get(cid).cstr.set(4, chara_name(player));
    era_tflag.set(13, 1);
  }
  const love = tal(cid, 122) ? 2 : 1;
  if (EraChara.get(cid).cflag.get(2) >= 1000 && !era_flag.assiplay) {
    era.print(`${name_of('expname', 23)}+${love}`);
    EraChara.get(cid).exp.add(23, love);
  }
  if (tal(player, 121)) set_src(cid, 13, Math.floor(src(cid, 13) / 2));
  era_tflag.set(100, 1);
  era_tflag.set(200, 3);
}

async function message_b125() {
  const cid = era_flag.target;
  let line = target_name();
  if (tal(cid, 85)) line += '带着发烧似的表情、';
  if (tal(cid, 76)) line += '带着淫媚的表情、';
  if (tal(cid, 52)) line += '用舌头灵活地缠绕着棒身、';
  line += '一边吸啜着阴茎、一边';
  if (tequip(cid, 11) && tequip(cid, 13)) {
    line += '抽动着私处和肛门里的虫子…';
  } else if (tequip(cid, 11)) {
    line += '抽动着私处里的虫子…';
  } else if (tequip(cid, 13)) {
    line += '抽动着肛门里的虫子…';
  } else if (tal(cid, 122)) {
    line += '玩弄着自己的阴茎…';
  } else {
    line += '玩弄着自己的阴唇…';
  }
  era.print(line);
}

// message_a125：无 A 支——射精文本由公共段出（见上）

/** com125：口交时自慰。高级 COM。 */
async function com125(com_context) {
  const { target } = com_context;
  era_flag.selectcom = 125; // 升格抵达时回填号位
  era.print('口交时自慰');
  const y = dirty_penalty_125(com_context);
  if (!(await order125(com_context, y))) return 0;
  await train_message_b();
  era.print(`${name_of('expname', 22)}＋１`);
  EraChara.get(target).exp.set(22, EraChara.get(target).exp.get(22) + 1);
  era.print(`${name_of('expname', 10)}＋１`);
  EraChara.get(target).exp.set(10, EraChara.get(target).exp.get(10) + 1);
  source125(com_context, y);
  const { b, e } = gauge124(com_context);
  ejac124(com_context, e);
  await com_ejac_player_milk(b);
  after125(com_context, e);
  return 1;
}

function source126(com_context, y) {
  const { target: cid } = com_context;
  if (tal(cid, 47)) {
    add_lose(cid, 0, 10);
    add_lose(cid, 1, 90);
  } else {
    add_lose(cid, 0, 20);
    add_lose(cid, 1, 150);
  }
  set_src(cid, 13, 1500);
  set_src(cid, 14, 500);
  set_src(cid, 8, y * 40 + 100);
  const service = [
    [500, 150, 4],
    [600, 300, 2.5],
    [700, 600, 1.5],
    [800, 900, 1],
    [900, 1500, 0.5],
    [1000, 2200, 0.1],
  ][Math.min(abl(cid, 16), 5)];
  set_src(cid, 4, service[0]);
  set_src(cid, 5, service[1]);
  times_src(cid, 8, service[2]);
  const skill = Math.min(abl(cid, 12), 5);
  times_src(cid, 4, [0.8, 1, 1.2, 1.5, 1.8, 2.4][skill]);
  times_src(cid, 5, [0.5, 0.8, 1, 1.2, 1.5, 2][skill]);
}

function gauge126(com_context) {
  const { target: cid, player } = com_context;
  let b = [1200, 1700, 2300, 3000, 3600, 4200][Math.min(abl(cid, 12), 5)];
  b = times(b, [0.8, 0.9, 1, 1.1, 1.2, 1.3][Math.min(abl(cid, 10), 5)]);
  b = times(b, [0.5, 0.8, 1.2, 1.5, 1.8, 2.4][Math.min(abl(cid, 13), 5)]);
  b = times(b, [1, 1.2, 1.3, 1.5, 1.7, 2][Math.min(abl(cid, 32), 5)]);
  if (tal(cid, 52)) b = times(b, 2);
  b = times(b, [1, 1.5, 2, 2.5, 3.5, 5][Math.min(abl(player, 0), 5)]);
  const e = settle_ejaculation_gauge(
    player,
    tal(player, 119) || tal(player, 122) || tal(player, 121) ? b : 0,
  );
  return { b, e };
}

function after126(com_context, e) {
  const { target: cid, player } = com_context;
  const finger = stain(cid, 1) | stain(player, 2);
  EraChara.get(cid).stain.set(1, finger);
  EraChara.get(player).stain.set(2, finger);
  const mouth = stain(cid, 0) | stain(player, 2);
  EraChara.get(cid).stain.set(0, mouth);
  EraChara.get(player).stain.set(2, mouth);
  if (abl(cid, 16) >= 2 && abl(cid, 12) >= 2) {
    EraChara.get(player).stain.set(2, 2);
    if (e >= 1) era_tflag.set(8, 1);
  }
  if (tal(cid, 122) === 0 && tal(player, 122) === 0) {
    era.print(`${name_of('expname', 40)}+7`);
    EraChara.get(cid).exp.add(40, 7);
  } else if (tal(cid, 122) === 1 && tal(player, 122) === 1) {
    era.print(`${name_of('expname', 41)}+7`);
    EraChara.get(cid).exp.add(41, 7);
  }
  if (!era_flag.assiplay && exp(cid, 0) >= EXPLV[3]) {
    era_tflag.set(30, era_tflag.get(30) + 1);
  }
  if (EraChara.get(cid).cflag.get(16) === -1) {
    EraChara.get(cid).cflag.set(16, 201);
    EraChara.get(cid).cstr.set(4, chara_name(player));
    era_tflag.set(13, 1);
  }
  const love = tal(cid, 122) ? 2 : 1;
  if (EraChara.get(cid).cflag.get(2) >= 1000 && !era_flag.assiplay) {
    era.print(`${name_of('expname', 23)}+${love}`);
    EraChara.get(cid).exp.add(23, love);
  }
  if (tal(player, 121)) set_src(cid, 13, Math.floor(src(cid, 13) / 2));
  era_tflag.set(100, 1);
  era_tflag.set(200, 2);
}

async function message_b126() {
  const cid = era_flag.target;
  let line = target_name();
  if (tal(cid, 85)) line += '带着对你拳拳在念的表情、';
  if (tal(cid, 52)) line += '用舌头灵活地缠绕着棒身、';
  line += tal(era_flag.player, 122)
    ? '吸啜着阴茎、一只手按摩着阴囊、另一只手按摩着阴茎的根部。'
    : '吸啜着阴茎、按摩着阴茎的根部。';
  era.print(line);
}

// message_a126：无 A 支——射精文本由公共段出（见上）

/** com126：手搓口交。高级 COM。 */
async function com126(com_context) {
  const { target } = com_context;
  era_flag.selectcom = 126; // 升格抵达时回填号位
  era.print('手搓口交');
  const y = dirty_penalty_125(com_context);
  if (!(await order124(com_context, y))) return 0;
  await train_message_b();
  era.print(`${name_of('expname', 22)}＋１`);
  EraChara.get(target).exp.set(22, EraChara.get(target).exp.get(22) + 1);
  source126(com_context, y);
  const { b, e } = gauge126(com_context);
  ejac124(com_context, e);
  await com_ejac_player_milk(b);
  after126(com_context, e);
  return 1;
}

async function message_b127() {
  const cid = era_flag.target;
  let line = `${target_name()}将${player_name()}的龟头、用舌头`;
  line += tal(cid, 52) ? '来回打转着、' : '舔舐着、';
  line += '脸颊凹陷、发出淫秽的声音、';
  if (abl(cid, 12) >= 4 && abl(cid, 13) >= 3) line += '让人腰都酥软了、';
  line += '强烈地吮吸着…';
  era.print(line);
}

// message_a127：无 A 支——射精文本由公共段出（见上）

/** com127：真空口交。高级 COM。 */
async function com127(com_context) {
  const { target } = com_context;
  era_flag.selectcom = 127; // 升格抵达时回填号位
  era.print('真空口交');
  const y = dirty_penalty_124(com_context);
  if (!(await order124(com_context, y))) return 0;
  await train_message_b();
  era.print(`${name_of('expname', 22)}＋１`);
  EraChara.get(target).exp.set(22, EraChara.get(target).exp.get(22) + 1);
  source124(com_context, y);
  const { b, e } = gauge124(com_context);
  ejac124(com_context, e);
  await com_ejac_player_milk(b);
  after124(com_context, e);
  return 1;
}

function source128(com_context) {
  const { target: cid, assi } = com_context;
  add_lose(cid, 0, 60);
  add_lose(cid, 1, 120);
  set_src(cid, 12, 400);
  const service = [
    [50, 10],
    [150, 50],
    [200, 100],
    [250, 180],
    [300, 300],
    [350, 500],
  ][Math.min(abl(cid, 16), 5)];
  set_src(cid, 4, service[0]);
  set_src(cid, 5, service[1]);
  const skill = [0.5, 0.8, 1, 1.5, 2.5, 4][Math.min(abl(cid, 12), 5)];
  times_src(cid, 4, skill);
  times_src(cid, 5, skill);
  const v_feel = [
    [40, 150],
    [150, 250],
    [400, 350],
    [1000, 500],
    [1700, 700],
    [2200, 1000],
  ][Math.min(abl(cid, 2), 5)];
  set_src(cid, 1, v_feel[0]);
  set_src(cid, 3, v_feel[1]);
  const e0 = exp(cid, 0);
  if (e0 < EXPLV[1]) {
    times_src(cid, 1, 0.2);
    set_src(cid, 6, 5500);
  } else if (e0 < EXPLV[2]) {
    times_src(cid, 1, 0.6);
    set_src(cid, 6, 300);
  } else if (e0 < EXPLV[3]) {
    times_src(cid, 1, 1);
    set_src(cid, 6, 50);
  } else if (e0 < EXPLV[4]) {
    times_src(cid, 1, 1.2);
    set_src(cid, 6, 10);
  } else if (e0 < EXPLV[5]) {
    times_src(cid, 1, 1.3);
    set_src(cid, 6, 0);
  } else {
    times_src(cid, 1, 1.8);
    set_src(cid, 6, 0);
  }
  const lube = palam(cid, 3);
  if (lube < PALAMLV[1]) {
    times_src(cid, 1, 0.1);
    add_src(cid, 6, 1000);
    times_src(cid, 6, 3);
  } else if (lube < PALAMLV[2]) {
    times_src(cid, 1, 0.4);
    add_src(cid, 6, 300);
    times_src(cid, 6, 1);
  } else if (lube < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 6, 0.5);
  } else if (lube < PALAMLV[4]) {
    times_src(cid, 1, 1.4);
    times_src(cid, 6, 0.2);
  } else {
    times_src(cid, 1, 1.8);
    times_src(cid, 6, 0.1);
  }
  if (era_flag.assiplay && tal(assi, 121)) times_src(cid, 1, 2.5);
  if (tal(cid, 99)) times_src(cid, 6, 0.8);
  if (tal(cid, 100)) times_src(cid, 6, 2);
  if (tal(cid, 135)) times_src(cid, 6, 4);
  if (tal(cid, 30)) {
    times_src(cid, 3, 0.6);
    set_src(cid, 15, e0 === 0 ? 10000 : 1000);
  } else if (tal(cid, 31)) {
    if (e0 === 0) {
      times_src(cid, 3, 0.6);
      set_src(cid, 15, 300);
    }
  } else if (e0 === 0) {
    set_src(cid, 15, 3000);
  }
  const lust = palam(cid, 5);
  if (lust < PALAMLV[1]) {
    times_src(cid, 1, 0.6);
    times_src(cid, 3, 0.3);
  } else if (lust < PALAMLV[2]) {
    times_src(cid, 1, 0.8);
    times_src(cid, 3, 0.6);
  } else if (lust < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 3, 1);
  } else if (lust < PALAMLV[4]) {
    times_src(cid, 1, 1.2);
    times_src(cid, 3, 1.5);
  } else {
    times_src(cid, 1, 1.5);
    times_src(cid, 3, 1.8);
  }
  const obey = [
    [0.5, 0.6, 2],
    [0.8, 0.8, 1.5],
    [1, 1, 1],
    [1.3, 1.2, 0.8],
    [1.6, 1.4, 0.6],
    [2, 1.6, 0.3],
  ][Math.min(abl(cid, 10), 5)];
  times_src(cid, 1, obey[0]);
  times_src(cid, 3, obey[1]);
  times_src(cid, 15, obey[2]);
  if (tal(cid, 85)) times_src(cid, 1, 1.5);
  times_src(cid, 3, 2); // 恒乘，不在任何条件分支内
}

function after128(com_context) {
  const { target: cid, player } = com_context;
  const mouth = stain(cid, 0) | stain(player, 0);
  EraChara.get(cid).stain.set(0, mouth);
  EraChara.get(player).stain.set(0, mouth);
}

async function message_b128() {
  era.print(
    `${target_name()}被贯穿的身体迎接着压下来的分量、嘴唇与${player_name()}重重地吻着、舌头缠绕在一起…`,
  );
}

// message_a128：无 A 支——射精文本由公共段出（见上）

/** com128：正常位・接吻。高级 COM。 */
async function com128(com_context) {
  const { target: cid } = com_context;
  era_flag.selectcom = 128; // 升格抵达时回填号位
  if ((await confirm_lost_virgin()) === 0) return 0;
  if (!(await confirm_condom())) return 0;
  era.print('正常位・接吻');
  await train_message_b();
  era_tflag.set(19, 1);
  if (tal(cid, 85) && !era_flag.assiplay && exp(cid, 0) === 0) {
    era_tflag.set(20, 1);
  }
  await com_ejac_player_sex();
  source128(com_context);
  after128(com_context);
  await com_after_vagina_sex();
  return 1;
}

function source129(com_context) {
  const { target: cid, assi } = com_context;
  add_lose(cid, 0, 60);
  add_lose(cid, 1, 120);
  set_src(cid, 12, 400);
  const v_feel = [
    [40, 150],
    [150, 250],
    [400, 350],
    [1000, 500],
    [1700, 700],
    [2200, 1000],
  ][Math.min(abl(cid, 2), 5)];
  set_src(cid, 1, v_feel[0]);
  set_src(cid, 3, v_feel[1]);
  const e0 = exp(cid, 0);
  if (e0 < EXPLV[1]) {
    times_src(cid, 1, 0.2);
    set_src(cid, 6, 5500);
  } else if (e0 < EXPLV[2]) {
    times_src(cid, 1, 0.6);
    set_src(cid, 6, 300);
  } else if (e0 < EXPLV[3]) {
    times_src(cid, 1, 1);
    set_src(cid, 6, 50);
  } else if (e0 < EXPLV[4]) {
    times_src(cid, 1, 1.2);
    set_src(cid, 6, 10);
  } else if (e0 < EXPLV[5]) {
    times_src(cid, 1, 1.3);
    set_src(cid, 6, 0);
  } else {
    times_src(cid, 1, 1.8);
    set_src(cid, 6, 0);
  }
  const breast = [
    [50, 50],
    [200, 100],
    [500, 200],
    [800, 300],
    [1300, 500],
    [1800, 700],
  ][Math.min(abl(cid, 1), 5)];
  set_src(cid, 17, breast[0]);
  add_src(cid, 3, breast[1]);
  const lube = palam(cid, 3);
  if (lube < PALAMLV[1]) {
    times_src(cid, 1, 0.1);
    add_src(cid, 6, 1000);
    times_src(cid, 6, 3);
  } else if (lube < PALAMLV[2]) {
    times_src(cid, 1, 0.4);
    add_src(cid, 6, 300);
    times_src(cid, 6, 1);
  } else if (lube < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 6, 0.5);
  } else if (lube < PALAMLV[4]) {
    times_src(cid, 1, 1.4);
    times_src(cid, 6, 0.2);
  } else {
    times_src(cid, 1, 1.8);
    times_src(cid, 6, 0.1);
  }
  if (era_flag.assiplay && tal(assi, 121)) times_src(cid, 1, 2.5);
  if (tal(cid, 99)) times_src(cid, 6, 0.8);
  if (tal(cid, 100)) times_src(cid, 6, 2);
  if (tal(cid, 135)) times_src(cid, 6, 4);
  if (tal(cid, 30)) {
    times_src(cid, 3, 0.6);
    set_src(cid, 15, e0 === 0 ? 10000 : 1000);
  } else if (tal(cid, 31)) {
    if (e0 === 0) {
      times_src(cid, 3, 0.6);
      set_src(cid, 15, 300);
    }
  } else if (e0 === 0) {
    set_src(cid, 15, 3000);
  }
  const lust = palam(cid, 5);
  if (lust < PALAMLV[1]) {
    times_src(cid, 1, 0.6);
    times_src(cid, 3, 0.3);
  } else if (lust < PALAMLV[2]) {
    times_src(cid, 1, 0.8);
    times_src(cid, 3, 0.6);
  } else if (lust < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 3, 1);
  } else if (lust < PALAMLV[4]) {
    times_src(cid, 1, 1.2);
    times_src(cid, 3, 1.5);
  } else {
    times_src(cid, 1, 1.5);
    times_src(cid, 3, 1.8);
  }
  const obey = [
    [0.5, 0.6, 2],
    [0.8, 0.8, 1.5],
    [1, 1, 1],
    [1.3, 1.2, 0.8],
    [1.6, 1.4, 0.6],
    [2, 1.6, 0.3],
  ][Math.min(abl(cid, 10), 5)];
  times_src(cid, 1, obey[0]);
  times_src(cid, 3, obey[1]);
  times_src(cid, 15, obey[2]);
}

async function message_b129() {
  const cid = era_flag.target;
  let line = `${target_name()}被贯穿的身体上、`;
  if (tal(cid, 110) || tal(cid, 114)) {
    line += `那对摇晃不已的豪乳被${player_name()}又揉又抓`;
  } else if (tal(cid, 109)) {
    line += `小小的胸部被${player_name()}按摩`;
  } else {
    line += `晃动的胸部被${player_name()}揉搓`;
  }
  line += '着…';
  era.print(line);
}

// message_a129：无 A 支——射精文本由公共段出（见上）

/** com129：正常位・胸爱抚。高级 COM。 */
async function com129(com_context) {
  const { target: cid } = com_context;
  era_flag.selectcom = 129; // 升格抵达时回填号位
  if ((await confirm_lost_virgin()) === 0) return 0;
  if (!(await confirm_condom())) return 0;
  era.print('正常位・胸爱抚');
  await train_message_b();
  era_tflag.set(19, 1);
  if (tal(cid, 85) && !era_flag.assiplay && exp(cid, 0) === 0) {
    era_tflag.set(20, 1);
  }
  await com_ejac_player_sex();
  source129(com_context);
  await com_after_vagina_sex();
  return 1;
}

function source130(com_context) {
  const { target: cid, assi } = com_context;
  add_lose(cid, 0, 70);
  add_lose(cid, 1, 130);
  set_src(cid, 12, 400);
  const service = [
    [50, 10],
    [150, 50],
    [200, 100],
    [250, 180],
    [300, 300],
    [350, 500],
  ][Math.min(abl(cid, 16), 5)];
  set_src(cid, 4, service[0]);
  set_src(cid, 5, service[1]);
  const skill = [0.5, 0.8, 1, 1.5, 2.5, 4][Math.min(abl(cid, 12), 5)];
  times_src(cid, 4, skill);
  times_src(cid, 5, skill);
  set_src(cid, 0, [20, 100, 500, 1200, 2000, 2800][Math.min(abl(cid, 0), 5)]);
  const v_feel = [
    [10, 250],
    [50, 500],
    [450, 550],
    [1000, 800],
    [2800, 1200],
    [4000, 1800],
  ][Math.min(abl(cid, 2), 5)];
  set_src(cid, 1, v_feel[0]);
  set_src(cid, 3, v_feel[1]);
  const e0 = exp(cid, 0);
  if (e0 < EXPLV[1]) {
    times_src(cid, 1, 0.2);
    set_src(cid, 6, 5500);
  } else if (e0 < EXPLV[2]) {
    times_src(cid, 1, 0.6);
    set_src(cid, 6, 300);
  } else if (e0 < EXPLV[3]) {
    times_src(cid, 1, 1);
    set_src(cid, 6, 50);
  } else if (e0 < EXPLV[4]) {
    times_src(cid, 1, 1.2);
    set_src(cid, 6, 10);
  } else if (e0 < EXPLV[5]) {
    times_src(cid, 1, 1.3);
    set_src(cid, 6, 0);
  } else {
    times_src(cid, 1, 1.8);
    set_src(cid, 6, 0);
  }
  const lube = palam(cid, 3);
  if (lube < PALAMLV[1]) {
    times_src(cid, 1, 0.1);
    add_src(cid, 6, 1000);
    times_src(cid, 6, 3);
  } else if (lube < PALAMLV[2]) {
    times_src(cid, 1, 0.4);
    add_src(cid, 6, 300);
    times_src(cid, 6, 1);
  } else if (lube < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 6, 0.5);
  } else if (lube < PALAMLV[4]) {
    times_src(cid, 1, 1.4);
    times_src(cid, 6, 0.2);
  } else {
    times_src(cid, 1, 1.8);
    times_src(cid, 6, 0.1);
  }
  if (era_flag.assiplay && tal(assi, 121)) times_src(cid, 1, 2.5);
  if (tal(cid, 99)) times_src(cid, 6, 0.8);
  if (tal(cid, 100)) times_src(cid, 6, 2);
  if (tal(cid, 135)) times_src(cid, 6, 4);
  if (tal(cid, 30)) {
    times_src(cid, 3, 0.6);
    set_src(cid, 15, e0 === 0 ? 10000 : 1000);
  } else if (tal(cid, 31)) {
    if (e0 === 0) {
      times_src(cid, 3, 0.6);
      set_src(cid, 15, 300);
    }
  } else if (e0 === 0) {
    set_src(cid, 15, 3000);
  }
  const breast = [
    [20, 50],
    [100, 100],
    [500, 160],
    [1200, 200],
    [2000, 230],
    [2800, 250],
  ][Math.min(abl(cid, 1), 5)];
  set_src(cid, 17, breast[0]);
  set_src(cid, 3, breast[1]); // 覆写情爱，不是加算
  const lust = palam(cid, 5);
  if (lust < PALAMLV[1]) {
    times_src(cid, 1, 0.6);
    times_src(cid, 3, 0.3);
  } else if (lust < PALAMLV[2]) {
    times_src(cid, 1, 0.8);
    times_src(cid, 3, 0.6);
  } else if (lust < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 3, 1);
  } else if (lust < PALAMLV[4]) {
    times_src(cid, 1, 1.2);
    times_src(cid, 3, 1.5);
  } else {
    times_src(cid, 1, 1.5);
    times_src(cid, 3, 1.8);
  }
  const obey = [
    [0.5, 0.6, 2],
    [0.8, 0.8, 1.5],
    [1, 1, 1],
    [1.3, 1.2, 0.8],
    [1.6, 1.4, 0.6],
    [2, 1.6, 0.3],
  ][Math.min(abl(cid, 10), 5)];
  times_src(cid, 1, obey[0]);
  times_src(cid, 3, obey[1]);
  times_src(cid, 15, obey[2]);
  if (tal(cid, 85)) {
    times_src(cid, 0, 1.5);
    times_src(cid, 1, 1.5);
    times_src(cid, 3, 2);
    times_src(cid, 17, 1.5);
  }
}

function after130(com_context) {
  const { target: cid, player } = com_context;
  const mouth = stain(cid, 0) | stain(player, 0);
  EraChara.get(cid).stain.set(0, mouth);
  EraChara.get(player).stain.set(0, mouth);
  const breast_stain = stain(cid, 5) | stain(player, 1);
  EraChara.get(cid).stain.set(5, breast_stain);
  EraChara.get(player).stain.set(1, breast_stain);
}

async function message_b130() {
  const cid = era_flag.target;
  era.print(
    `${target_name()}用被贯穿的身体迎接着压下来的分量、嘴唇与${player_name()}重重地吻着、舌头缠绕在一起…`,
  );
  if (tal(cid, 110) || tal(cid, 114)) {
    era.print(
      `正在翻腾起波涛乳浪的双峰被与${player_name()}抓住、充满弹性的乳肉、被揉的时候好像要跳起来一样。`,
    );
  } else if (tal(cid, 109)) {
    era.print(`小小的胸部被${player_name()}按摩着。`);
  } else {
    era.print(`晃动的胸部被${player_name()}揉搓着。`);
  }
  if (tal(cid, 85)) era.print('接着两人双手十指紧扣、');
  era.print('在肉体与灵魂交汇中挺动着腰、不停地捅着子宫…');
  if (era_tflag.get(899) !== 0) return;
  const e0 = exp(cid, 0);
  if (e0 <= 30 || (e0 >= 31 && e0 <= 50)) {
    era.print(`${target_name()}觉得异物感太强了、很痛苦的样子…`);
  } else if (e0 <= 50 && tal(cid, 121)) {
    era.print(`${target_name()}在阴毛和肚脐之间摩擦着阴茎、漏出了呻吟声…`);
  } else if (e0 <= 50) {
    era.print(`${target_name()}用阴毛摩擦着阴蒂、漏出了呻吟声…`);
  } else if (e0 <= 80) {
    era.print(`${target_name()}发出了长长的甘甜吐息、因强烈的插入感咬紧牙关…`);
  } else if (e0 <= 120) {
    era.print(
      '子宫做好了接种的准备、扭动着纤细的腰、引导阴茎去到最深处那窟窿里…',
    );
    era.print(`${target_name()}子宫被重重地叩击着、嘴巴大张、身体剧烈地颤抖…`);
  } else {
    era.print(`突入到${target_name()}的子宫、狠狠地摇晃着她的身体、`);
    let line = target_name();
    if (tal(cid, 85)) line += '眼里泛起幸福的泪水、';
    if (palam(cid, 5) > PALAMLV[4]) line += '口水流出来了、';
    if (palam(cid, 3) > PALAMLV[4]) line += '私处湿得一塌糊涂、';
    line += '样子发了疯似的、沉醉在牝奴能得到的最高快乐之中…';
    era.print(line);
  }
}

// message_a130：无 A 支——射精文本由公共段出（见上）

/** com130：正常位ＳＰ。高级 COM。 */
async function com130(com_context) {
  const { target: cid } = com_context;
  era_flag.selectcom = 130; // 升格抵达时回填号位
  if ((await confirm_lost_virgin()) === 0) return 0;
  if (!(await confirm_condom())) return 0;
  era.print('正常位ＳＰ');
  await train_message_b();
  era_tflag.set(19, 1);
  if (tal(cid, 85) && !era_flag.assiplay && exp(cid, 0) === 0) {
    era_tflag.set(20, 1);
  }
  await com_ejac_player_sex();
  source130(com_context);
  after130(com_context);
  await com_after_vagina_sex();
  return 1;
}

function source131(com_context) {
  const { target: cid, player, assi } = com_context;
  add_lose(cid, 0, 60);
  add_lose(cid, 1, 120);
  set_src(cid, 12, 800);
  const v_feel = [
    [40, 50],
    [150, 150],
    [400, 250],
    [1000, 350],
    [1700, 600],
    [2200, 850],
  ][Math.min(abl(cid, 2), 5)];
  set_src(cid, 1, v_feel[0]);
  set_src(cid, 3, v_feel[1]);
  const e0 = exp(cid, 0);
  if (e0 < EXPLV[1]) {
    times_src(cid, 1, 0.2);
    set_src(cid, 6, 5000);
    if (era_flag.assiplay && tal(player, 122) === 0) {
      era.print(`${name_of('expname', 50)}＋１`);
      EraChara.get(cid).exp.set(50, EraChara.get(cid).exp.get(50) + 1);
    }
  } else if (e0 < EXPLV[2]) {
    times_src(cid, 1, 0.6);
    set_src(cid, 6, 220);
  } else if (e0 < EXPLV[3]) {
    times_src(cid, 1, 1);
    set_src(cid, 6, 30);
  } else if (e0 < EXPLV[4]) {
    times_src(cid, 1, 1.2);
    set_src(cid, 6, 5);
  } else if (e0 < EXPLV[5]) {
    times_src(cid, 1, 1.3);
    set_src(cid, 6, 0);
  } else {
    times_src(cid, 1, 1.8);
    set_src(cid, 6, 0);
  }
  const breast = [
    [20, 50],
    [100, 100],
    [500, 160],
    [1200, 200],
    [2000, 230],
    [2800, 250],
  ][Math.min(abl(cid, 1), 5)];
  set_src(cid, 17, breast[0]);
  add_src(cid, 3, breast[1]);
  const lube = palam(cid, 3);
  if (lube < PALAMLV[1]) {
    times_src(cid, 1, 0.1);
    add_src(cid, 6, 900);
    times_src(cid, 6, 3);
  } else if (lube < PALAMLV[2]) {
    times_src(cid, 1, 0.4);
    add_src(cid, 6, 250);
    times_src(cid, 6, 1);
  } else if (lube < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 6, 0.5);
  } else if (lube < PALAMLV[4]) {
    times_src(cid, 1, 1.4);
    times_src(cid, 6, 0.2);
  } else {
    times_src(cid, 1, 1.8);
    times_src(cid, 6, 0.1);
  }
  if (era_flag.assiplay && tal(assi, 121)) times_src(cid, 1, 2.5);
  if (tal(cid, 99)) times_src(cid, 6, 1.8);
  if (tal(cid, 100)) times_src(cid, 6, 2);
  if (tal(cid, 30)) {
    times_src(cid, 3, 0.6);
    set_src(cid, 15, e0 === 0 ? 10000 : 1000);
  } else if (tal(cid, 31)) {
    if (e0 === 0) {
      times_src(cid, 3, 0.6);
      set_src(cid, 15, 300);
    }
  } else if (e0 === 0) {
    set_src(cid, 15, 3000);
  }
  const lust = palam(cid, 5);
  if (lust < PALAMLV[1]) {
    times_src(cid, 1, 0.6);
    times_src(cid, 3, 0.3);
  } else if (lust < PALAMLV[2]) {
    times_src(cid, 1, 0.8);
    times_src(cid, 3, 0.6);
  } else if (lust < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 3, 1);
  } else if (lust < PALAMLV[4]) {
    times_src(cid, 1, 1.2);
    times_src(cid, 3, 1.5);
  } else {
    times_src(cid, 1, 1.5);
    times_src(cid, 3, 1.8);
  }
  const obey = [
    [0.5, 0.6, 2],
    [0.8, 0.8, 1.5],
    [1, 1, 1],
    [1.3, 1.2, 0.8],
    [1.6, 1.4, 0.6],
    [2, 1.6, 0.3],
  ][Math.min(abl(cid, 10), 5)];
  times_src(cid, 1, obey[0]);
  times_src(cid, 3, obey[1]);
  times_src(cid, 15, obey[2]);
}

async function message_b131() {
  const cid = era_flag.target;
  let line = target_name();
  if (tal(cid, 110) || tal(cid, 114)) {
    line += '一对摇晃不已的豪乳、被从后又揉又抓着、';
  } else if (tal(cid, 109)) {
    line += '小小的胸部被从后按摩、';
  } else {
    line += '正在摇晃的胸部被从后抓住、不停揉搓着、';
  }
  line += '腰都僵硬了…';
  era.print(line);
}

// message_a131：无 A 支——射精文本由公共段出（见上）

/** com131：背后位・胸爱抚。高级 COM。 */
async function com131(com_context) {
  const { target: cid } = com_context;
  era_flag.selectcom = 131; // 升格抵达时回填号位
  if ((await confirm_lost_virgin()) === 0) return 0;
  if (!(await confirm_condom())) return 0;
  era.print('背后位・胸爱抚');
  await train_message_b();
  era_tflag.set(19, 1);
  if (
    tal(cid, 85) &&
    !era_flag.assiplay &&
    exp(cid, 0) === 0 &&
    !tequip(cid, 89)
  ) {
    era_tflag.set(20, 1);
  }
  await com_ejac_player_sex();
  source131(com_context);
  await com_after_vagina_sex();
  return 1;
}

function source132(com_context) {
  const { target: cid, player, assi } = com_context;
  add_lose(cid, 0, 100);
  add_lose(cid, 1, 120);
  set_src(cid, 10, 800);
  set_src(cid, 12, 800);
  set_src(cid, 13, 800);
  set_src(cid, 14, 500);
  const v_feel = [
    [40, 50],
    [150, 150],
    [400, 250],
    [1000, 350],
    [1700, 600],
    [2200, 850],
  ][Math.min(abl(cid, 2), 5)];
  set_src(cid, 1, v_feel[0]);
  set_src(cid, 3, v_feel[1]);
  const e0 = exp(cid, 0);
  if (e0 < EXPLV[1]) {
    times_src(cid, 1, 0.2);
    set_src(cid, 6, 5000);
    if (era_flag.assiplay && tal(player, 122) === 0) {
      era.print(`${name_of('expname', 50)}＋１`);
      EraChara.get(cid).exp.set(50, EraChara.get(cid).exp.get(50) + 1);
    }
  } else if (e0 < EXPLV[2]) {
    times_src(cid, 1, 0.6);
    set_src(cid, 6, 220);
  } else if (e0 < EXPLV[3]) {
    times_src(cid, 1, 1);
    set_src(cid, 6, 30);
  } else if (e0 < EXPLV[4]) {
    times_src(cid, 1, 1.2);
    set_src(cid, 6, 5);
  } else if (e0 < EXPLV[5]) {
    times_src(cid, 1, 1.3);
    set_src(cid, 6, 0);
  } else {
    times_src(cid, 1, 1.8);
    set_src(cid, 6, 0);
  }
  const lube = palam(cid, 3);
  if (lube < PALAMLV[1]) {
    times_src(cid, 1, 0.1);
    add_src(cid, 6, 900);
    times_src(cid, 6, 3);
  } else if (lube < PALAMLV[2]) {
    times_src(cid, 1, 0.4);
    add_src(cid, 6, 250);
    times_src(cid, 6, 1);
  } else if (lube < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 6, 0.5);
  } else if (lube < PALAMLV[4]) {
    times_src(cid, 1, 1.4);
    times_src(cid, 6, 0.2);
  } else {
    times_src(cid, 1, 1.8);
    times_src(cid, 6, 0.1);
  }
  if (era_flag.assiplay && tal(assi, 121)) times_src(cid, 1, 2.5);
  if (tal(cid, 99)) times_src(cid, 6, 1.8);
  if (tal(cid, 100)) times_src(cid, 6, 2);
  if (tal(cid, 30)) {
    times_src(cid, 3, 0.6);
    set_src(cid, 15, e0 === 0 ? 10000 : 1000);
  } else if (tal(cid, 31)) {
    if (e0 === 0) {
      times_src(cid, 3, 0.6);
      set_src(cid, 15, 300);
    }
  } else if (e0 === 0) {
    set_src(cid, 15, 3000);
  }
  const lust = palam(cid, 5);
  if (lust < PALAMLV[1]) {
    times_src(cid, 1, 0.6);
    times_src(cid, 3, 0.3);
  } else if (lust < PALAMLV[2]) {
    times_src(cid, 1, 0.8);
    times_src(cid, 3, 0.6);
  } else if (lust < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 3, 1);
  } else if (lust < PALAMLV[4]) {
    times_src(cid, 1, 1.2);
    times_src(cid, 3, 1.5);
  } else {
    times_src(cid, 1, 1.5);
    times_src(cid, 3, 1.8);
  }
  const obey = [
    [0.5, 0.6, 2],
    [0.8, 0.8, 1.5],
    [1, 1, 1],
    [1.3, 1.2, 0.8],
    [1.6, 1.4, 0.6],
    [2, 1.6, 0.3],
  ][Math.min(abl(cid, 10), 5)];
  times_src(cid, 1, obey[0]);
  times_src(cid, 3, obey[1]);
  times_src(cid, 15, obey[2]);
  const pain = palam(cid, 9);
  if (pain < PALAMLV[1]) set_src(cid, 6, 300);
  else if (pain < PALAMLV[2]) set_src(cid, 6, 500);
  else if (pain < PALAMLV[3]) set_src(cid, 6, 800);
  else if (pain < PALAMLV[4]) set_src(cid, 6, 1200);
  else set_src(cid, 6, 1800);
  const masochist = [
    [0.6, 0.8, 0.8],
    [0.8, 1, 1],
    [1, 1.2, 1.5],
    [1.1, 1.4, 3],
    [1.2, 2, 5],
    [1.3, 3, 8],
  ][Math.min(abl(cid, 21), 5)];
  times_src(cid, 1, masochist[0]);
  times_src(cid, 10, masochist[1]);
  times_src(cid, 13, masochist[2]);
}

async function message_b132() {
  const cid = era_flag.target;
  era.print(`${target_name()}被从后侵犯着、颤抖着的屁股被打着…`);
  if (era_tflag.get(899) !== 0) return;
  const masochist = abl(cid, 21);
  if (masochist < 3) {
    era.print(
      `${target_name()}一边被贯穿着、一边承受着屁股上的痛苦、面容扭曲、脸都歪了…`,
    );
  } else if (masochist < 5) {
    era.print(
      `${target_name()}每被打一下屁股、私处就更湿一分、主动扭动腰肢、抬起屁股、沉醉在被欺凌的快感之中…`,
    );
  } else {
    era.print(
      `屁股被打得通红、${target_name()}已经分不清痛苦和快感的区别、私处兴奋至极、肉壁不自觉地蠕动着、发出混合着悲鸣与快乐的高亢呻吟、快要疯掉了…`,
    );
  }
}

// message_a132：无 A 支——射精文本由公共段出（见上）

/** com132：背后位・打屁股。高级 COM。 */
async function com132(com_context) {
  const { target: cid } = com_context;
  era_flag.selectcom = 132; // 升格抵达时回填号位
  if ((await confirm_lost_virgin()) === 0) return 0;
  if (!(await confirm_condom())) return 0;
  era.print('背后位・打屁股');
  await train_message_b();
  era_tflag.set(19, 1);
  if (
    tal(cid, 85) &&
    !era_flag.assiplay &&
    exp(cid, 0) === 0 &&
    !tequip(cid, 89)
  ) {
    era_tflag.set(20, 1);
  }
  await com_ejac_player_sex();
  source132(com_context);
  await com_after_vagina_sex();
  return 1;
}

function source133(com_context) {
  const { target: cid, player, assi } = com_context;
  add_lose(cid, 0, 60);
  add_lose(cid, 1, 120);
  set_src(cid, 12, 800);
  const service = [
    [50, 10],
    [150, 50],
    [200, 100],
    [250, 180],
    [300, 300],
    [350, 500],
  ][Math.min(abl(cid, 16), 5)];
  set_src(cid, 4, service[0]);
  set_src(cid, 5, service[1]);
  const skill = [0.5, 0.8, 1, 1.5, 2.5, 4][Math.min(abl(cid, 12), 5)];
  times_src(cid, 4, skill);
  times_src(cid, 5, skill);
  const v_feel = [
    [40, 50],
    [150, 150],
    [400, 250],
    [1000, 350],
    [1700, 600],
    [2200, 850],
  ][Math.min(abl(cid, 2), 5)];
  set_src(cid, 1, v_feel[0]);
  set_src(cid, 3, v_feel[1]);
  const e0 = exp(cid, 0);
  if (e0 < EXPLV[1]) {
    times_src(cid, 1, 0.2);
    set_src(cid, 6, 5000);
    if (era_flag.assiplay && tal(player, 122) === 0) {
      era.print(`${name_of('expname', 50)}＋１`);
      EraChara.get(cid).exp.set(50, EraChara.get(cid).exp.get(50) + 1);
    }
  } else if (e0 < EXPLV[2]) {
    times_src(cid, 1, 0.6);
    set_src(cid, 6, 220);
  } else if (e0 < EXPLV[3]) {
    times_src(cid, 1, 1);
    set_src(cid, 6, 30);
  } else if (e0 < EXPLV[4]) {
    times_src(cid, 1, 1.2);
    set_src(cid, 6, 5);
  } else if (e0 < EXPLV[5]) {
    times_src(cid, 1, 1.3);
    set_src(cid, 6, 0);
  } else {
    times_src(cid, 1, 1.8);
    set_src(cid, 6, 0);
  }
  const breast = [
    [50, 50],
    [200, 100],
    [500, 200],
    [800, 300],
    [1300, 500],
    [1800, 700],
  ][Math.min(abl(cid, 1), 5)];
  set_src(cid, 17, breast[0]);
  add_src(cid, 3, breast[1]);
  const lube = palam(cid, 3);
  if (lube < PALAMLV[1]) {
    times_src(cid, 1, 0.1);
    add_src(cid, 6, 900);
    times_src(cid, 6, 3);
  } else if (lube < PALAMLV[2]) {
    times_src(cid, 1, 0.4);
    add_src(cid, 6, 250);
    times_src(cid, 6, 1);
  } else if (lube < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 6, 0.5);
  } else if (lube < PALAMLV[4]) {
    times_src(cid, 1, 1.4);
    times_src(cid, 6, 0.2);
  } else {
    times_src(cid, 1, 1.8);
    times_src(cid, 6, 0.1);
  }
  if (era_flag.assiplay && tal(assi, 121)) times_src(cid, 1, 2.5);
  if (tal(cid, 99)) times_src(cid, 6, 1.8);
  if (tal(cid, 100)) times_src(cid, 6, 2);
  if (tal(cid, 30)) {
    times_src(cid, 3, 0.6);
    set_src(cid, 15, e0 === 0 ? 10000 : 1000);
  } else if (tal(cid, 31)) {
    if (e0 === 0) {
      times_src(cid, 3, 0.6);
      set_src(cid, 15, 300);
    }
  } else if (e0 === 0) {
    set_src(cid, 15, 3000);
  }
  const lust = palam(cid, 5);
  if (lust < PALAMLV[1]) {
    times_src(cid, 1, 0.6);
    times_src(cid, 3, 0.3);
  } else if (lust < PALAMLV[2]) {
    times_src(cid, 1, 0.8);
    times_src(cid, 3, 0.6);
  } else if (lust < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 3, 1);
  } else if (lust < PALAMLV[4]) {
    times_src(cid, 1, 1.2);
    times_src(cid, 3, 1.5);
  } else {
    times_src(cid, 1, 1.5);
    times_src(cid, 3, 1.8);
  }
  const obey = [
    [0.5, 0.6, 2],
    [0.8, 0.8, 1.5],
    [1, 1, 1],
    [1.3, 1.2, 0.8],
    [1.6, 1.4, 0.6],
    [2, 1.6, 0.3],
  ][Math.min(abl(cid, 10), 5)];
  times_src(cid, 1, obey[0]);
  times_src(cid, 3, obey[1]);
  times_src(cid, 15, obey[2]);
  if (tal(cid, 85)) times_src(cid, 1, 1.2);
  times_src(cid, 3, 1.5); // 恒乘，不在任何条件分支内
}

function after133(com_context) {
  const { target: cid, player } = com_context;
  const mouth = stain(cid, 0) | stain(player, 0);
  EraChara.get(cid).stain.set(0, mouth);
  EraChara.get(player).stain.set(0, mouth);
  const breast_stain = stain(cid, 5) | stain(player, 1);
  EraChara.get(cid).stain.set(5, breast_stain);
  EraChara.get(player).stain.set(1, breast_stain);
}

async function message_b133() {
  const cid = era_flag.target;
  let first = `被贯穿的${target_name()}上身上抬、向后仰起、`;
  if (tal(cid, 110) || tal(cid, 114)) {
    first += '波涛汹涌的双峰被从后抓住了、被又揉又捏着、';
  } else if (tal(cid, 109)) {
    first += '小小的胸部被从后按摩、';
  } else {
    first += '晃动的胸部被揉着、';
  }
  era.print(first);
  let second = '下巴被你抓住、扭头向后、';
  second += tal(cid, 85)
    ? '舌头积极地相互交缠、浓情地深吻着、'
    : '舌头交缠、口腔被蹂躏着、';
  second += '把腰顶起来了…';
  era.print(second);
}

// message_a133：无 A 支——射精文本由公共段出（见上）

/** com133：站立背后位。高级 COM。 */
async function com133(com_context) {
  const { target: cid } = com_context;
  era_flag.selectcom = 133; // 升格抵达时回填号位
  if ((await confirm_lost_virgin()) === 0) return 0;
  if (!(await confirm_condom())) return 0;
  era.print('站立背后位');
  await train_message_b();
  era_tflag.set(19, 1);
  if (
    tal(cid, 85) &&
    !era_flag.assiplay &&
    exp(cid, 0) === 0 &&
    !tequip(cid, 89)
  ) {
    era_tflag.set(20, 1);
  }
  await com_ejac_player_sex();
  source133(com_context);
  after133(com_context);
  await com_after_vagina_sex();
  return 1;
}
function source134(com_context) {
  const { target: cid, player, assi } = com_context;
  add_lose(cid, 0, 60);
  add_lose(cid, 1, 120);
  set_src(cid, 12, 800);
  const service = [
    [50, 10],
    [150, 50],
    [200, 100],
    [250, 180],
    [300, 300],
    [350, 500],
  ][Math.min(abl(cid, 16), 5)];
  set_src(cid, 4, service[0]);
  set_src(cid, 5, service[1]);
  const skill = [0.5, 0.8, 1, 1.5, 2.5, 4][Math.min(abl(cid, 12), 5)];
  times_src(cid, 4, skill);
  times_src(cid, 5, skill);
  const v_feel = [
    [10, 250],
    [50, 500],
    [450, 550],
    [1000, 800],
    [2800, 1200],
    [4000, 1800],
  ][Math.min(abl(cid, 2), 5)];
  set_src(cid, 1, v_feel[0]);
  set_src(cid, 3, v_feel[1]);
  const e0 = exp(cid, 0);
  if (e0 < EXPLV[1]) {
    times_src(cid, 1, 0.2);
    set_src(cid, 6, 5000);
    if (era_flag.assiplay && tal(player, 122) === 0) {
      era.print(`${name_of('expname', 50)}＋１`);
      EraChara.get(cid).exp.set(50, EraChara.get(cid).exp.get(50) + 1);
    }
  } else if (e0 < EXPLV[2]) {
    times_src(cid, 1, 0.6);
    set_src(cid, 6, 220);
  } else if (e0 < EXPLV[3]) {
    times_src(cid, 1, 1);
    set_src(cid, 6, 30);
  } else if (e0 < EXPLV[4]) {
    times_src(cid, 1, 1.2);
    set_src(cid, 6, 5);
  } else if (e0 < EXPLV[5]) {
    times_src(cid, 1, 1.3);
    set_src(cid, 6, 0);
  } else {
    times_src(cid, 1, 1.8);
    set_src(cid, 6, 0);
  }
  const breast = [
    [20, 50],
    [100, 100],
    [600, 200],
    [1400, 300],
    [2200, 600],
    [3200, 1000],
  ][Math.min(abl(cid, 1), 5)];
  set_src(cid, 17, breast[0]);
  add_src(cid, 3, breast[1]);
  const lube = palam(cid, 3);
  if (lube < PALAMLV[1]) {
    times_src(cid, 1, 0.1);
    add_src(cid, 6, 900);
    times_src(cid, 6, 3);
  } else if (lube < PALAMLV[2]) {
    times_src(cid, 1, 0.4);
    add_src(cid, 6, 250);
    times_src(cid, 6, 1);
  } else if (lube < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 6, 0.5);
  } else if (lube < PALAMLV[4]) {
    times_src(cid, 1, 1.4);
    times_src(cid, 6, 0.2);
  } else {
    times_src(cid, 1, 1.8);
    times_src(cid, 6, 0.1);
  }
  if (era_flag.assiplay && tal(assi, 121)) times_src(cid, 1, 2.5);
  if (tal(cid, 99)) times_src(cid, 6, 1.8);
  if (tal(cid, 100)) times_src(cid, 6, 2);
  if (tal(cid, 30)) {
    times_src(cid, 3, 0.6);
    set_src(cid, 15, e0 === 0 ? 10000 : 1000);
  } else if (tal(cid, 31)) {
    if (e0 === 0) {
      times_src(cid, 3, 0.6);
      set_src(cid, 15, 300);
    }
  } else if (e0 === 0) {
    set_src(cid, 15, 3000);
  }
  const lust = palam(cid, 5);
  if (lust < PALAMLV[1]) {
    times_src(cid, 1, 0.6);
    times_src(cid, 3, 0.3);
  } else if (lust < PALAMLV[2]) {
    times_src(cid, 1, 0.8);
    times_src(cid, 3, 0.6);
  } else if (lust < PALAMLV[3]) {
    times_src(cid, 1, 1);
    times_src(cid, 3, 1);
  } else if (lust < PALAMLV[4]) {
    times_src(cid, 1, 1.2);
    times_src(cid, 3, 1.5);
  } else {
    times_src(cid, 1, 1.5);
    times_src(cid, 3, 1.8);
  }
  const obey = [
    [0.5, 0.6, 2],
    [0.8, 0.8, 1.5],
    [1, 1, 1],
    [1.3, 1.2, 0.8],
    [1.6, 1.4, 0.6],
    [2, 1.6, 0.3],
  ][Math.min(abl(cid, 10), 5)];
  times_src(cid, 1, obey[0]);
  times_src(cid, 3, obey[1]);
  times_src(cid, 15, obey[2]);
  if (tal(cid, 85)) {
    times_src(cid, 1, 1.5);
    times_src(cid, 3, 2);
    times_src(cid, 17, 1.5);
  }
  if (era_tflag.get(59) === 132 || era_flag.prevcom === 132) {
    const masochist = [
      [0.6, 0.8, 0.8],
      [0.8, 1, 1],
      [1, 1.2, 1.5],
      [1.1, 1.4, 3],
      [1.2, 2, 5],
      [1.3, 3, 8],
    ][Math.min(abl(cid, 21), 5)];
    times_src(cid, 1, masochist[0]);
    times_src(cid, 10, masochist[1]);
    times_src(cid, 13, masochist[2]);
  }
}

function after134(com_context) {
  after133(com_context);
}

async function message_b134() {
  const cid = era_flag.target;
  let first = target_name();
  if (tal(cid, 110) || tal(cid, 114)) {
    first +=
      '那翻腾着波涛的双乳被从后抓住了、充满弹性的乳肉被揉的时候好像要跳起来一样、';
  } else if (tal(cid, 109)) {
    first += '小小的胸部被从后按摩、';
  } else {
    first += '晃动的胸部被揉着、';
  }
  era.print(first);
  let kiss = `下巴被${player_name()}抓住、扭头向后、`;
  kiss += tal(cid, 85)
    ? '舌头积极地相互交缠、浓情地深吻着、'
    : '舌头交缠着、口腔被蹂躏着、';
  era.print(kiss);
  era.print(
    `${target_name()}的手腕被抓住拉到腰的两旁、保持这样的姿态、阴茎不断突进、蹂躏着子宫口…`,
  );
  if (era_tflag.get(899) !== 0) return;
  const e0 = exp(cid, 0);
  if (e0 <= 30 || (e0 >= 31 && e0 <= 50)) {
    era.print(`${target_name()}觉得异物感太强了、很痛苦的样子…`);
  } else if (e0 <= 50 && tal(cid, 121)) {
    era.print(`${target_name()}阴茎在空中兴奋地晃荡着、漏出了呻吟声…`);
  } else if (e0 <= 50) {
    era.print(`${target_name()}用阴毛摩擦着阴蒂、漏出了呻吟声…`);
  } else if (e0 <= 80) {
    era.print(`${target_name()}发出了长长的甘甜吐息、因强烈的插入感咬紧牙关…`);
  } else if (e0 <= 120) {
    era.print(
      `${target_name()}做好了接种的准备、扭动着纤细的腰、引导着阴茎前往那最深处的洞穴…`,
    );
    era.print(
      `${target_name()}子宫被重重地叩击着、大张着嘴巴、身体剧烈地颤抖…`,
    );
  } else {
    era.print(`突入到${target_name()}的子宫、狠狠地摇晃着她的身体、`);
    let line = target_name();
    if (tal(cid, 85)) line += '眼里泛起幸福的泪水、';
    if (palam(cid, 5) > PALAMLV[4]) line += '嘴角流出了口水、';
    if (palam(cid, 3) > PALAMLV[4]) line += '私处湿得一塌糊涂、';
    line += '像是发了疯似的、沉醉在牝奴能得到的最高快乐之中…';
    era.print(line);
  }
}

// message_a134：无 A 支——射精文本由公共段出（见上）

/** com134：背后位ＳＰ。高级 COM。 */
async function com134(com_context) {
  const { target: cid } = com_context;
  era_flag.selectcom = 134; // 升格抵达时回填号位
  if ((await confirm_lost_virgin()) === 0) return 0;
  if (!(await confirm_condom())) return 0;
  era.print('背后位ＳＰ');
  await train_message_b();
  era_tflag.set(19, 1);
  if (
    tal(cid, 85) &&
    !era_flag.assiplay &&
    exp(cid, 0) === 0 &&
    !tequip(cid, 89)
  ) {
    era_tflag.set(20, 1);
  }
  await com_ejac_player_sex();
  source134(com_context);
  after134(com_context);
  await com_after_vagina_sex();
  return 1;
}

async function order135(com_context) {
  const { target: cid } = com_context;
  const { a, s, parts } = await com_order(0, 0);
  const state = { a, s };
  if (abl(cid, 11)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 11)}LV${abl(cid, 11)}`,
      abl(cid, 11) * 3,
    );
  }
  if (abl(cid, 17)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 17)}LV${abl(cid, 17)}`,
      abl(cid, 17) * 4,
    );
  }
  if (abl(cid, 31)) {
    append_term(
      parts,
      state,
      `${name_of('ablname', 31)}LV${abl(cid, 31)}`,
      abl(cid, 31) * 3,
    );
  }
  const mark1 = Math.floor(EraChara.get(cid).mark.get(1));
  if (mark1) {
    append_term(parts, state, `${name_of('markname', 1)}LV${mark1}`, mark1 * 3);
  }
  const lust = palam_ladder(palam(cid, 5));
  if (lust) {
    append_term(parts, state, `${name_of('palamname', 5)}LV${lust}`, lust * 3);
  }
  if (tal(cid, 20)) append_term(parts, state, name_of('talentname', 20), -5);
  if (tal(cid, 35)) append_term(parts, state, name_of('talentname', 35), -5);
  if (tal(cid, 36)) append_term(parts, state, name_of('talentname', 36), 2);
  if (tal(cid, 60)) append_term(parts, state, name_of('talentname', 60), 5);
  if (tal(cid, 70)) append_term(parts, state, name_of('talentname', 70), 5);
  if (tal(cid, 71)) append_term(parts, state, name_of('talentname', 71), -5);
  if (tal(cid, 89)) append_term(parts, state, name_of('talentname', 89), 10);
  if (tequip(cid, 21)) {
    append_term(parts, state, name_of('itemname', 26), 8);
  }
  let v = 33;
  if (tequip(cid, 53)) v += 10;
  parts.push(` = ${state.a}`);
  parts.push(state.a < v ? ' < ' : state.a === v ? ' = ' : ' > ');
  parts.push(`实行值${v}`);
  era.print(parts.join(''));
  await era.waitAnyKey();
  return state.a >= v;
}

function source135(com_context) {
  const { target: cid } = com_context;
  add_lose(cid, 0, 5);
  add_lose(cid, 1, 50);
  set_src(cid, 14, 400);
  if (tequip(cid, 53)) {
    set_src(cid, 10, 50);
    set_src(cid, 11, 100);
  }
  const clit = [
    [15, 2000, 500],
    [50, 2300, 800],
    [300, 2600, 1200],
    [700, 2900, 1900],
    [1100, 3200, 2500],
    [1600, 3500, 3000],
  ][Math.min(abl(cid, 0), 5)];
  set_src(cid, 0, clit[0]);
  set_src(cid, 12, clit[1]);
  set_src(cid, 13, clit[2]);
  set_src(cid, 17, [15, 50, 300, 700, 1100, 1600][Math.min(abl(cid, 1), 5)]);
  const skill = Math.min(abl(cid, 12), 5);
  set_src(cid, 4, [100, 160, 220, 280, 340, 400][skill]);
  const skill_body = [0.3, 0.7, 1, 1.2, 1.4, 1.6][skill];
  times_src(cid, 0, skill_body);
  times_src(cid, 17, skill_body);
  times_src(cid, 1, skill_body);
  times_src(cid, 2, skill_body);
  const addict = Math.min(abl(cid, 31), 5);
  set_src(cid, 7, [0, 100, 300, 800, 1500, 2500][addict]);
  const addict_m = [1, 1.1, 1.2, 1.3, 1.5, 1.7][addict];
  const addict_va = addict === 5 ? 1.5 : addict_m;
  times_src(cid, 0, addict_m);
  times_src(cid, 17, addict_m);
  times_src(cid, 1, addict_va);
  times_src(cid, 2, addict_va);
  if (tequip(cid, 53) || tequip(cid, 54)) {
    const expo = Math.min(abl(cid, 17), 5);
    add_src(cid, 7, [0, 100, 300, 800, 1500, 2500][expo]);
    const expo_m = [1, 1.1, 1.2, 1.3, 1.5, 1.7][expo];
    times_src(cid, 0, expo_m);
    times_src(cid, 17, expo_m);
    times_src(cid, 1, expo_m);
    times_src(cid, 2, expo_m);
    times_src(cid, 12, [1, 1.2, 1.4, 1.6, 2, 3][expo]);
    if (tal(cid, 89)) {
      add_src(cid, 7, 500);
      times_src(cid, 0, 1.2);
      times_src(cid, 17, 1.2);
      times_src(cid, 1, 1.2);
      times_src(cid, 2, 1.2);
      times_src(cid, 12, 1.5);
    }
  }
  if (!tal(cid, 125) && tal(cid, 310) <= 20) {
    times_src(cid, 12, 2); // 未剃毛且毛量 ≤ 20 时加倍
  }
}

function after135(com_context) {
  const { target: cid, player } = com_context;
  const finger_b = stain(cid, 1) | stain(cid, 5);
  EraChara.get(cid).stain.set(1, finger_b);
  EraChara.get(cid).stain.set(5, finger_b);
  const finger_v = stain(cid, 1) | stain(cid, 3);
  EraChara.get(cid).stain.set(1, finger_v);
  EraChara.get(cid).stain.set(3, finger_v);
  if (tequip(cid, 53) || tequip(cid, 54)) {
    EraChara.get(cid).exp.set(10, EraChara.get(cid).exp.get(10) + 2);
    era.print('自慰经验＋２');
    EraChara.get(cid).exp.set(11, EraChara.get(cid).exp.get(11) + 2);
    era.print('调教自慰经验＋２');
  } else {
    EraChara.get(cid).exp.set(10, EraChara.get(cid).exp.get(10) + 1);
    era.print('自慰经验＋１');
    EraChara.get(cid).exp.set(11, EraChara.get(cid).exp.get(11) + 1);
    era.print('调教自慰经验＋１');
  }
  if (
    (tequip(cid, 53) || tequip(cid, 54)) &&
    EraChara.get(cid).cflag.get(3) === 0
  ) {
    EraChara.get(cid).exp.set(50, EraChara.get(cid).exp.get(50) + 1);
    era.print('异常经验＋１');
    EraChara.get(cid).cflag.set(3, 1);
  }
  if (tal(cid, 122) === 0 && tal(player, 122) === 0) {
    era.print(`${name_of('expname', 40)}+3`);
    EraChara.get(cid).exp.add(40, 3);
  } else if (tal(cid, 122) === 1 && tal(player, 122) === 1) {
    era.print(`${name_of('expname', 41)}+3`);
    EraChara.get(cid).exp.add(41, 3);
  }
  era_tflag.set(200, 2);
}

async function message_b135() {
  const cid = era_flag.target;
  let line = `${target_name()}拿下自己的头、放到阴部处舔舐了起来`;
  if (tal(cid, 121) && palam(cid, 5) >= PALAMLV[3]) {
    line += '、然后叼着勃起的阴茎、';
    if (abl(cid, 11) > 3) {
      line += '像用飞机杯似得用自己的头套弄着、眼睛不住转动、追逐着快感';
    }
  } else if (tal(cid, 121)) {
    line += '阴茎的根部、也仔细地舔舐着';
  } else if (palam(cid, 5) >= PALAMLV[3]) {
    line += '用嘴唇的前端、爱抚着阴蒂';
  }
  line += '了…';
  era.print(line);
}

/**
 * com135：自助舔阴。可直选。
 * 头部 LOCAL = 21：先取 get_adv_com(21)，命中则直跳升格目标。
 */
async function com135(com_context) {
  const { target } = com_context;
  const upgraded = await get_adv_com(21);
  if (upgraded !== 21) return jump_to_advanced(com_context, upgraded);
  let prefix = '';
  if (tequip(target, 53)) prefix += '公开';
  if (tequip(target, 54)) prefix += '野外';
  era.print(prefix + (tal(target, 121) === 1 ? '自我口交' : '自助舔阴'));
  if (!(await order135(com_context))) return 0;
  await train_message_b();
  source135(com_context);
  after135(com_context);
  return 1;
}

// —— get_adv_com 的 135 号升格规则 ——
adv_com_family.register(135, async () => {
  if (
    same_trainer() &&
    [31, 123, 124, 126, 127].includes(era_flag.prevcom) &&
    (await com_able_family.call(125, { whenMissing: 0 })) === 1
  )
    return 125;
  return 135;
});

train_message_b_family.register(120, message_b120);
train_message_a_family.register(120, no_message_a);
train_message_b_family.register(121, message_b121);
train_message_a_family.register(121, no_message_a);
train_message_b_family.register(122, message_b122);
train_message_a_family.register(122, no_message_a);
train_message_b_family.register(123, message_b123);
train_message_a_family.register(123, no_message_a);
train_message_b_family.register(124, message_b124);
train_message_a_family.register(124, no_message_a);
train_message_b_family.register(125, message_b125);
train_message_a_family.register(125, no_message_a);
train_message_b_family.register(126, message_b126);
train_message_a_family.register(126, no_message_a);
train_message_b_family.register(127, message_b127);
train_message_a_family.register(127, no_message_a);
train_message_b_family.register(128, message_b128);
train_message_a_family.register(128, no_message_a);
train_message_b_family.register(129, message_b129);
train_message_a_family.register(129, no_message_a);
train_message_b_family.register(130, message_b130);
train_message_a_family.register(130, no_message_a);
train_message_b_family.register(131, message_b131);
train_message_a_family.register(131, no_message_a);
train_message_b_family.register(132, message_b132);
train_message_a_family.register(132, no_message_a);
train_message_b_family.register(133, message_b133);
train_message_a_family.register(133, no_message_a);
train_message_b_family.register(134, message_b134);
train_message_a_family.register(134, no_message_a);
train_message_b_family.register(135, message_b135);
train_message_a_family.register(135, no_message_a);

com_able_family.register(120, able120);
com_able_family.register(121, able121);
com_able_family.register(122, able122);
com_able_family.register(123, able123);
com_able_family.register(124, able124);
com_able_family.register(125, able125);
com_able_family.register(126, able126);
com_able_family.register(127, able127);
com_able_family.register(128, able128);
com_able_family.register(129, able129);
com_able_family.register(130, able130);
com_able_family.register(131, able131);
com_able_family.register(132, able132);
com_able_family.register(133, able133);
com_able_family.register(134, able134);
com_able_family.register(135, able135);

com_family.register(120, com120);
com_family.register(121, com121);
com_family.register(122, com122);
com_family.register(123, com123);
com_family.register(124, com124);
com_family.register(125, com125);
com_family.register(126, com126);
com_family.register(127, com127);
com_family.register(128, com128);
com_family.register(129, com129);
com_family.register(130, com130);
com_family.register(131, com131);
com_family.register(132, com132);
com_family.register(133, com133);
com_family.register(134, com134);
com_family.register(135, com135);

module.exports = {
  able120,
  able121,
  able122,
  able123,
  able124,
  able125,
  able126,
  able127,
  able128,
  able129,
  able130,
  able131,
  able132,
  able133,
  able134,
  able135,
  com120,
  com121,
  com122,
  com123,
  com124,
  com125,
  com126,
  com127,
  com128,
  com129,
  com130,
  com131,
  com132,
  com133,
  com134,
  com135,
};
