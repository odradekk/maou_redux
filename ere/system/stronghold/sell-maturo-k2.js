/**
 * @file 成熟奴隶出售后的宠物市场末路（issue #337/#797）。
 *
 * 末路文案合为一张表，按末路编号交给 sell_maturo_k2_branch 分发；售价由
 * 调用方传入，独立调用时用 estimate_chara 重算。CSTR 的家族角色下标 5 保存
 * 末路，TSTR 下标 30 是 VIDEO_MATURO 消费的录像标题暂存。
 *
 * 变量语义：MARK 下标 3 = 反抗刻印；CFLAG 下标 9 = 等级；ABL 下标
 * 2/3/15 = 私处/肛门感觉/话术；TALENT 下标 61/62/75-77/85 = 不怕污臭/
 * 反感污臭/性爱狂/淫乱/尻穴狂/爱慕；110/114/119/121/124 = 巨乳/爆乳/
 * 超乳/扶她/动物耳朵；136 = 牝犬；200-207 = 八类职业；314/315 = 种族/
 * 成为勇者前的生活。CFLAG 下标 605 = 压缩家族关系；CSTR 下标 5 =
 * 家人的末路记录。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tstr = require('#/era-utils/era-tstr');
const { estimate_chara } = require('#/system/stronghold/sale');
const { video_maturo } = require('#/system/stronghold/sell-video');
const era_flag = require('#/era-utils/era-flag');
const { search_family } = require('#/system/chara/chara-family');
const { chara_name } = require('#/utils/callname-utils');
const k2_kojo = require('#/kojo/sell-maturo/k2.kojo');

/** sell_maturo_k2_branch：按末路编号分发 .kojo 里的牝犬末路篇目。 */
async function sell_maturo_k2_branch(branch, cid = era_flag.target) {
  await k2_kojo[`sell_maturo_k2_branch_${branch}`]({
    NAME: String(chara_name(cid)),
  });
  return 0;
}

function k2_route(price, sex_maniac, speech_level) {
  if (price >= 1_000_000) {
    if (sex_maniac) return ['魔界牝犬饲养员', 101, '最高级牝犬饲养员'];
    if (speech_level >= 5) return ['魔界牝犬训练员', 102, '最高级牝犬训练员'];
    return ['魔界土豪', 103, '最高级牝犬奴隶'];
  }
  if (price >= 500_000) {
    if (sex_maniac) return ['魔界牝犬饲养员', 51, '高级母种犬'];
    if (speech_level >= 5) return ['魔界圆形剧场', 52, '高级牝犬女优'];
    return ['魔界女富豪', 53, '高级牝犬奴隶'];
  }
  if (price >= 100_000) {
    if (sex_maniac) return ['魔界个体饲养员', 11, '牝犬饲养员'];
    if (speech_level >= 5) return ['魔界个体经营训练员', 12, '牝犬训练员'];
    return ['魔界女兽奸狂', 13, '牝犬奴隶'];
  }
  if (sex_maniac) return ['魔犬', 1, '魔犬新娘'];
  if (speech_level >= 5) return ['魔界小剧场', 2, '牝犬女优'];
  return ['魔界变态', 3, '牝犬'];
}

/** sell_maturo_k2：宠物市场的牝犬末路。 */
async function sell_maturo_k2(cid = era_flag.target, { price } = {}) {
  price ??= estimate_chara(cid).price;
  const name = chara_name(cid);
  let buyer;
  let branch;
  let ending;

  if (EraChara.get(cid).talent.bitch) {
    price += 50_000;
    await k2_kojo['sell_maturo_k2_1']({ NAME: String(name) });
    [buyer, branch, ending] = k2_route(
      price,
      EraChara.get(cid).talent.sex_maniac === 1,
      EraChara.get(cid).abl.talk_skill || 0,
    );
  } else if (EraChara.get(cid).talent.lewd) {
    if (price >= 1_000_000)
      [buyer, branch, ending] = ['魔界土豪', 104, '高级牝犬'];
    else if (price >= 500_000)
      [buyer, branch, ending] = ['魔界牝犬饲养员', 51, '母种犬'];
    else [buyer, branch, ending] = ['魔犬', 1, '淫乱母犬'];
  } else if (price >= 1_000_000) {
    [buyer, branch, ending] = ['魔界土豪', 104, '高级牝犬'];
  } else if (price >= 500_000) {
    [buyer, branch, ending] = ['魔界牝犬训练员', 54, '滥交牝犬'];
  } else {
    [buyer, branch, ending] = ['魔界变态', 3, '牝犬'];
  }

  await k2_kojo['sell_maturo_k2_2']({
    BUYER: String(buyer),
    NAME: String(name),
  });
  await sell_maturo_k2_branch(branch, cid);

  const family_id = search_family(cid);
  if (family_id >= 0)
    EraChara.get(family_id).cstr.family_fate = `${ending}${name}`;
  era_tstr.set(30, `${ending}${name}`);
  await era.print('');
  await k2_kojo['sell_maturo_k2_3']({
    MASTER: String(chara_name(0)),
    NAME: String(name),
  });
  await era.print('');
  video_maturo(cid);
  return 0;
}

module.exports = { sell_maturo_k2, sell_maturo_k2_branch };
