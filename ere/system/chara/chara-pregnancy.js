/**
 * @file 妊娠、生产与育儿（issue #346，阶段 5a L15）。
 *
 * 移植说明：
 *   - 主角恒为角色 ID 0；姓名读 callname:id:-1。
 *   - 随机数经 rand 参数逐层透传；测试可注入确定性序列。
 *   - 生产的复制角色用 addCharacter([新 ID, 预设 ID])。动态 ID 从 100000
 *     起（见 FIRST_CHILD_ID 的注释）按预设编号各保留 100 位；这既避免覆盖
 *     预设角色，也让同一预设连续生子和多代生育保留模板身份。#884 起
 *     **预设号由 portcflag 的「预设模板」字段承载**（引擎把源预设的这行抄进
 *     新角色，见 template_no_of），ID 区间只是 ID 空间的划分，不再被反过来
 *     当预设号解读。
 *   - 自称口上的事件码在调教期外也走 game.train 的调用链临时值
 *     （with_self_kojo_event），不伪造调教期。
 *   - 三处尾调用都不返回：gb_define_name 与 child_care_begin 直接返回被调
 *     函数结果；summon_monster 侧的自跳见对应模块。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const {
  family_birth_to_dad,
  family_birth_to_mom,
  nid,
  nid_r,
} = require('#/system/chara/chara-family');
const {
  nid_get_type,
  chara_name_random_define,
} = require('#/system/chara/chara-name');
const kojo_event = require('#/utils/self-kojo-event');
const { self_kojo } = require('#/kojo/kojo-system');
const { ntr_child_birth } = require('#/system/ntr');
const era_flag = require('#/era-utils/era-flag');
const { char_size_generate } = require('#/system/chara/chara-body');
const { chara_ex } = require('#/system/chara/chara-ex');
const { chara_info_callback } = require('#/system/chara/chara-info-actions');
const { chara_make } = require('#/system/chara/chara-make');
const { chara_make_inherit } = require('#/system/chara/chara-make-inherit');
const { st_up } = require('#/system/dungeon/dungeon-lvup');
const { item_name } = require('#/system/dungeon/monster-data');
const summon_mod = require('#/system/dungeon/monster-summon');
const { default_rand } = require('#/utils/numeric');
const { MAX_CHARANUM } = require('#/data/chara-const');
const { SETTING_BIT } = require('#/data/setting-const');
const { chara_name } = require('#/utils/callname-utils');

/**
 * 后代 ID 区间的起点：必须在**全部页面固定按钮编号之上**（issue #560）。
 *
 * 列表页把角色 ID 直接当按钮快捷键（#530/#535 的名册、#543 的批量处刑页、
 * #395 的目标选择页），同屏还有固定编号的功能按钮；后代 ID 落进那些区间就
 * 会撞号——点角色行触发的是功能按钮，这个角色反而选不中。
 *
 * 固定编号的字面量上限是 4001——名册表头 1200-1500、[1600] 一并积极性（它的
 * 页内另有 [2002]/[2003]）、[1700] 换号（页内另有 [1999]-[2001]/
 * [3000]-[3002]/[4000]-[4001]）、批量处刑 [1999]-[2001]、com-register
 * [998]-[1000]、目标选择 [1000]-[1002]……；**计算型**的另有「常量 + 角色 ID」
 * （家族行按钮 15_000 + 角色 ID）与 `idx * 100 + i` 一类，前者按「角色 ID 的
 * 可达集合（预设 ≤ 777 ∪ 后代 [100000, 121099]）」算过不会落进固定编号区间，
 * 但静态检查只扫纯数字字面量，这两类靠人工普查（见 #560 的完成评论）。
 * 两者之间留出余量后起点取 100000。test/child-id-collision.test.js 的静态检查
 * 保证「固定编号 < FIRST_CHILD_ID」，改小即红。撞号清单与选点依据见 #560。
 */
const FIRST_CHILD_ID = 100000;
const CHILD_ID_BLOCK_SIZE = 100;

function talent_name(id) {
  return era.get(`talentname:${id}`) ?? '';
}

function setting_bit(bit) {
  return ((era_flag.game_settings >> bit) & 1) !== 0;
}

function int_div(value, divisor) {
  return Math.trunc(value / divisor);
}

function allocate_child_id(source) {
  const added = new Set(era.getAddedCharacters());
  // 每个预设保留一个 100 位区间，令新建的后代不与任何预设号或同族后代撞号
  // （#560 把起点抬到全部页面固定按钮编号之上）；角色总数上限为 90，因此
  // 单一预设不可能耗尽一个区间。预设号本身由「预设模板」字段承载，不靠这段
  // 区间反推——区间只是 ID 空间的划分。
  let cid = FIRST_CHILD_ID + (source - 1) * CHILD_ID_BLOCK_SIZE;
  while (added.has(cid)) cid += 1;
  return cid;
}

/**
 * template_no_of：角色由哪个预设生成（PORTCFLAG:角色:预设模板）。
 *
 * 角色号是身份、预设号只决定初始数据，两者自 #884 起分开：这个值由引擎在
 * addCharacter 时从**源预设**抄进目标角色（yml/Chara*.yml 每张预设都带一行
 * 「预设模板 = 番号」，`addCharacter([目标号, 预设号])` 因此对后代同样成立），
 * 代码不再从角色号反推。
 *
 * 0 只属于魔王（0 号预设）；非 0 号角色读到 0 表示「还没写到」，由读档钩子的
 * backfill_chara_templates 补齐，读侧不自己换算。
 *
 * @param {number} cid 角色 ID
 * @returns {number} 预设号（未写到时为 0）
 */
function template_no_of(cid) {
  return EraChara.get(cid).portcflag.get(2) || 0;
}

/**
 * template_no_from_id：旧编码的预设号换算，只给读档补填用。
 *
 * #884 之前没有「预设模板」字段：普通角色的预设号就是角色号，后代按
 * 「每个来源预设各保留 CHILD_ID_BLOCK_SIZE 位」编码在 ID 里，再由这里反推。
 * 0.1.0 起的旧存档里这个字段是空的，读档时用本函数补一次；新档的字段由
 * 源预设带入，这个换算不再参与任何读取。
 *
 * @param {number} cid 角色 ID
 * @returns {number} 按旧编码反推出的预设号（0 号位是 0）
 */
function template_no_from_id(cid) {
  if (cid < FIRST_CHILD_ID) return cid;
  return Math.trunc((cid - FIRST_CHILD_ID) / CHILD_ID_BLOCK_SIZE) + 1;
}

/**
 * backfill_chara_templates：读档后补填旧存档缺的「预设模板」（#884）。
 *
 * 读档钩子 EVENTLOAD 逐角色调用一次（ere/event/event-load.js）。两种旧档
 * 形态都落在同一个判据上：
 *
 *   - 有预设的角色：引擎的 fillData 已经按它自己的预设补成预设号，值非 0，
 *     这里跳过；
 *   - 没有预设的后代：fillData 只能补 0，这里按旧编码换算写入。
 *
 * 0 号位（魔王）的预设号本来就是 0，不写——补填只负责「0 等于未知」的那些。
 * 幂等：已补过的角色值非 0，再调用不动它。
 *
 * @returns {number} 实际补填的角色数（调用方不读，测试用它确认跑过）
 */
function backfill_chara_templates() {
  let filled = 0;
  for (const cid of era.getAddedCharacters()) {
    if (template_no_of(cid) !== 0) continue;
    const legacy = template_no_from_id(cid);
    if (legacy === 0) continue;
    EraChara.get(cid).portcflag.set(2, legacy);
    filled += 1;
  }
  return filled;
}

function child_source_init(child, source) {
  if (!era.addCharacter([child, source])) {
    // 后代模板必须取自已声明的预设编号（普通 1-16、近卫 201-211）；
    // 编号落空时明确报错，不生成半成品角色。
    throw new Error(`后代预设角色 ${source} 不存在`);
  }
  if (source >= 17 || source === 0) {
    return chara_ex.call(source, { whenMissing: 0, args: [child] });
  }
  return 0;
}

function resolve_father(mother) {
  const stored = EraChara.get(mother).cflag.get(111) || 0;
  if (stored === 0) return 0;
  return stored > 0 ? nid_r(stored - 1) : stored;
}

/** n_flag_clear：清除受孕来源、日期与父亲记录。 */
function n_flag_clear(cid) {
  if ((EraChara.get(cid).cflag.get(1) || 0) === 10)
    EraChara.get(cid).cflag.set(1, 0);
  EraChara.get(cid).cflag.set(101, 0);
  EraChara.get(cid).cflag.set(102, 0);
  EraChara.get(cid).cflag.set(103, 0);
  EraChara.get(cid).cflag.set(104, 0);
  EraChara.get(cid).cflag.set(105, 0);
  EraChara.get(cid).cflag.set(106, 0);
  EraChara.get(cid).cflag.set(107, 0);
  EraChara.get(cid).cflag.set(108, 0);
  EraChara.get(cid).cflag.set(110, 0);
  EraChara.get(cid).cflag.set(111, 0);
  EraChara.get(cid).cstr.set(2, '');
  return 0;
}

/** preg_talent_get：取得妊娠与异常妊娠素质。 */
async function preg_talent_get(cid) {
  const kind = EraChara.get(cid).cflag.get(113) || 0;
  const place = {
    1: '于乳房怀孕了',
    2: '于精巢怀孕了',
    3: '因被肛交中出而导致怀孕了',
    4: '因吞精而而导致口腔怀孕了',
    '-1': '于子宫怀孕了',
  }[kind];
  if (place) era.print(place);
  era.print('');
  era.print(`${chara_name(cid)}获得了【${talent_name(153)}】`);
  const special = { 1: 341, 2: 342, 3: 343, 4: 344 }[kind];
  if (special) {
    era.print(`${chara_name(cid)}获得了【${talent_name(special)}】`);
    EraChara.get(cid).talent.set(special, 1);
  }
  await era.waitAnyKey();
  EraChara.get(cid).talent.set(153, 1);
  EraChara.get(cid).cflag.set(113, 0);
  return 1;
}

/** n_breast_grow：胸部尺寸上升一档。 */
function n_breast_grow(cid, rand = default_rand) {
  const view = EraChara.get(cid);
  if (view.talent.get(116)) {
    era.print(
      `${chara_name(cid)}的胸部从【${talent_name(116)}】膨胀为【${talent_name(109)}】了。`,
    );
    view.talent.set(116, 0);
    view.talent.set(109, 1);
  } else if (view.talent.get(109)) {
    era.print(
      `${chara_name(cid)}的胸部从【${talent_name(109)}】膨胀为普通大小了。`,
    );
    view.talent.set(109, 0);
  } else if (view.talent.get(110)) {
    era.print(
      `${chara_name(cid)}的胸部从【${talent_name(110)}】膨胀为【${talent_name(114)}】了。`,
    );
    view.talent.set(110, 0);
    view.talent.set(114, 1);
  } else if (view.talent.get(114)) {
    era.print(
      `${chara_name(cid)}的胸部从【${talent_name(114)}】膨胀为【${talent_name(119)}】了。`,
    );
    view.talent.set(114, 0);
    view.talent.set(119, 1);
  } else if (!view.talent.get(119)) {
    era.print(
      `${chara_name(cid)}的胸部从普通大小膨胀为【${talent_name(110)}】了。`,
    );
    view.talent.set(110, 1);
  }
  if (
    cid !== 0 &&
    (setting_bit(SETTING_BIT.SHOW_AGE) || setting_bit(SETTING_BIT.SHOW_SIZE))
  ) {
    const result = char_size_generate(
      cid,
      EraChara.get(cid).cflag.get(451) || 0,
      1,
      rand,
    );
    EraChara.get(cid).cflag.set(454, result[3]); // CFLAG:454 体重
    EraChara.get(cid).cflag.set(455, result[4]); // CFLAG:455 胸围
  }
  return 0;
}

/** n_breast_reverse：胸部尺寸下降一档。 */
function n_breast_reverse(cid, rand = default_rand) {
  const view = EraChara.get(cid);
  if (view.talent.get(119)) {
    view.talent.set(119, 0);
    view.talent.set(114, 1);
  } else if (view.talent.get(114)) {
    view.talent.set(114, 0);
    view.talent.set(110, 1);
  } else if (view.talent.get(110)) {
    view.talent.set(110, 0);
  } else if (!view.talent.get(109) && !view.talent.get(116)) {
    view.talent.set(109, 1);
  } else {
    return 0;
  }
  if (
    cid !== 0 &&
    (setting_bit(SETTING_BIT.SHOW_AGE) || setting_bit(SETTING_BIT.SHOW_SIZE))
  ) {
    const result = char_size_generate(
      cid,
      EraChara.get(cid).cflag.get(451) || 0,
      1,
      rand,
    );
    EraChara.get(cid).cflag.set(454, result[3]); // CFLAG:454 体重
    EraChara.get(cid).cflag.set(455, result[4]); // CFLAG:455 胸围
  }
  return 0;
}

/** n_reset_status：妊娠/育儿结束后的恢复。 */
function n_reset_status(cid, rand = default_rand) {
  const view = EraChara.get(cid);
  if (view.talent.get(119)) {
    era.print(`${chara_name(cid)}超乳仍然淫乱地胀大着缩不回去了。`);
  } else {
    n_breast_reverse(cid, rand);
    era.print(`由于不再给孩子哺乳，${chara_name(cid)}的胸部而变小了。`);
  }
  if (view.talent.get(130) === 1) {
    view.talent.set(130, 0);
    era.print(`${chara_name(cid)}不再泌乳了。`);
  }
  view.talent.set(153, 0);
  view.talent.set(154, 0);
  EraChara.get(cid).maxbase.set(0, EraChara.get(cid).maxbase.get(0) + 500);
  n_flag_clear(cid);
  return 0;
}

/** child_birth_place_text：输出异常生产部位。 */
function child_birth_place_text(cid) {
  if (EraChara.get(cid).talent.get(341) || 0) return '从巨大的乳房中';
  if (EraChara.get(cid).talent.get(342) || 0) return '从巨大的阴囊，通过阴茎';
  if (EraChara.get(cid).talent.get(343) || 0) return '从巨大的腹中，通过肛门';
  if (EraChara.get(cid).talent.get(344) || 0) return '从巨大的腹中，通过口腔';
  return '';
}

function child_birth_place(cid) {
  const text = child_birth_place_text(cid);
  if (text) era.print(text);
  return 0;
}

/** 妊娠压力公式；独立入口用于精确验证各项增减。 */
function n_change_stress(cid) {
  const source = EraChara.get(cid).cflag.get(102) || 0;
  const father = resolve_father(cid);
  const love = EraChara.get(cid).talent.get(85) || 0;
  const lewd = EraChara.get(cid).talent.get(76) || 0;
  let stress = 0;
  if (!love && lewd && source === 1) stress += 30;
  if ((source === 2 || source === 3) && (love || lewd)) {
    const relation = EraChara.get(cid).relation_to(father) || 0;
    stress += relation
      ? 10 * int_div(200 - relation, 100) + (love ? 10 : 0)
      : love
        ? 20
        : 10;
  }
  if (source === 4) stress += love ? 80 : lewd ? 50 : 0;
  if (source === 5) {
    stress += love ? 100 : lewd ? 80 : 40;
    if (EraChara.get(cid).talent.get(136)) stress -= 40; // 牝犬
    if ((EraChara.get(cid).cflag.get(601) || 0) === 900) stress -= 40; // 野狗配偶
  }
  if (source === 6) {
    stress += love ? 100 : lewd ? 80 : 40;
    if ((EraChara.get(cid).talent.get(314) || 0) === 9) stress -= 40; // 魔族
    const spouse = EraChara.get(cid).cflag.get(601) || 0; // CFLAG:601 结婚对象
    if (spouse >= 1 && spouse <= 12) stress -= 40;
  }
  if (source === 7) stress += love ? 80 : lewd ? 30 : 0;
  if (!love && !lewd) stress += 50;
  if ((EraChara.get(cid).exp.get(60) || 0) > 0 && !love && !lewd) {
    stress += (EraChara.get(cid).exp.get(60) || 0) * 5;
  }
  if (EraChara.get(cid).talent.get(12)) stress -= 20; // 刚强
  if (EraChara.get(cid).talent.get(155) || 0) stress -= 40;
  if (EraChara.get(cid).talent.get(134)) stress += 20; // 软弱
  if (EraChara.get(cid).exp.get(60) || 0) stress -= 20;
  return stress;
}

/** n_change_status：妊娠发觉时的身体与精神变化。 */
async function n_change_status(cid, rand = default_rand) {
  EraChara.get(cid).maxbase.set(
    0,
    Math.max(1, EraChara.get(cid).maxbase.get(0) - 500),
  );
  EraChara.get(cid).base.set(
    0,
    Math.min(
      EraChara.get(cid).maxbase.get(0),
      EraChara.get(cid).base.get(0) || 0,
    ),
  );
  n_breast_grow(cid, rand);
  era.print(`由于怀孕，${chara_name(cid)}的胸部而变大了。`);
  if (!(EraChara.get(cid).talent.get(130) || 0)) {
    era.print(`${chara_name(cid)}开始分泌母乳了。`);
    await era.waitAnyKey();
    EraChara.get(cid).talent.set(130, 1);
  }

  const stress = n_change_stress(cid);
  const love = EraChara.get(cid).talent.get(85) || 0;
  const lewd = EraChara.get(cid).talent.get(76) || 0;

  if (stress < 100 || cid === 0) {
    era.print(`${chara_name(cid)}高兴地爱抚着自己的肚子………`);
  } else if (!(EraChara.get(cid).talent.get(9) || 0)) {
    era.print(`${chara_name(cid)}呆如木鸡，`);
    era.print(`${chara_name(cid)}的心中，有什么东西坏掉了……`);
    era.print(`${chara_name(cid)}的精神【${talent_name(9)}】了。`);
    await era.waitAnyKey();
    if (love) {
      era.print(`${chara_name(cid)}失去了【${talent_name(85)}】。`);
      EraChara.get(cid).talent.set(85, 0);
    }
    if (lewd) {
      era.print(`${chara_name(cid)}失去了【${talent_name(76)}】。`);
      EraChara.get(cid).talent.set(76, 0);
    }
    EraChara.get(cid).talent.set(9, 1);
    await era.waitAnyKey();
  }
  era_flag.target = cid;
  await kojo_event.with_self_kojo_event(11, () =>
    self_kojo(rand, undefined, true),
  );
  era.drawLine();
  return 0;
}

/** ninsin_aware：检查受孕条件并进入妊娠状态。 */
async function ninsin_aware(cid, rand = default_rand) {
  const cv = EraChara.get(cid);
  if (
    cv.talent.get(153) ||
    cv.talent.get(154) ||
    cv.talent.get(341) ||
    cv.talent.get(342) ||
    cv.talent.get(343) ||
    cv.talent.get(344)
  )
    return 0;
  if (!setting_bit(SETTING_BIT.PREGNANCY)) return 0;
  const abnormal = EraChara.get(cid).talent.get(340) || 0;
  if (
    (cv.talent.get(0) || cv.talent.get(273) || cv.talent.get(122)) &&
    !abnormal
  )
    return 0;
  if (cv.cflag.get(451) <= 9) {
    n_flag_clear(cid);
    return 0;
  }
  const kind = EraChara.get(cid).cflag.get(113) || 0;
  if ([1, 2, 3, 4].includes(kind) && !abnormal) return 0;
  if (kind === 2 && !EraChara.get(cid).talent.get(121) && !cv.talent.get(122))
    return 0;
  if (cv.cflag.get(451) <= 14 && rand(5) > 1) {
    n_flag_clear(cid);
    return 0;
  }
  const chance = EraChara.get(cid).cflag.get(109) || 0 ? 11 : 5;
  if (rand(chance) <= 2) {
    n_flag_clear(cid);
    return 0;
  }

  const source = EraChara.get(cid).cflag.get(102) || 0;
  const due = EraChara.get(cid).cflag.get(110) || 0;
  const long_term = source >= 1 && source <= 4;
  if (
    !(source >= 1 && source <= 7) ||
    due > era_flag.day_count + (long_term ? 54 : 24)
  )
    return 0;

  era.print(`${chara_name(cid)}的样子有点奇怪……`);
  if (source === 1)
    era.print(`${chara_name(cid)}好像有了${chara_name(0)}的孩子，`);
  else if (source === 2 || source === 3)
    era.print(
      `${chara_name(cid)}好像有了${EraChara.get(cid).cstr.get(2) || ''}的孩子，`,
    );
  else if (source === 4)
    era.print(`${chara_name(cid)}好像有了连名字都不知道的男人的孩子，`);
  else if (source === 5) era.print(`${chara_name(cid)}好像有了野狗的孩子。`);
  else if (source === 6) {
    let monster = '怪物';
    if ((EraChara.get(cid).cflag.get(112) || 0) > 0 && rand(3) === 0) {
      monster = item_name(EraChara.get(cid).cflag.get(112) || 0);
    } else {
      EraChara.get(cid).cflag.set(112, 0);
    }
    era.print(`${chara_name(cid)}好像有了${monster}的孩子。`);
  } else era.print(`${chara_name(cid)}好像有了狂王的孩子，`);
  if (source !== 6) era.print('');
  await preg_talent_get(cid);
  if (source === 5 || source === 6) {
    era.print('异种妊娠经验+1');
    EraChara.get(cid).exp.set(62, EraChara.get(cid).exp.get(62) + 1);
    await era.waitAnyKey();
    cv.talent.set(153, 1);
  }
  await n_change_status(cid, rand);
  return 1;
}

/** ninsin_reach_term：临产前移动与迎击召回。 */
async function ninsin_reach_term(cid, rand = default_rand) {
  era.print(`${chara_name(cid)}快要临盘了……`);
  if ((EraChara.get(cid).cflag.get(1) || 0) === 9) {
    era.print(`为了准备生产，${chara_name(cid)}被移动到了狂王的育儿室。`);
    await era.waitAnyKey();
    era.drawLine();
    return 0;
  }
  let state = EraChara.get(cid).cflag.get(1) || 0;
  if (![3, 7, 8].includes(state)) {
    await era.printAndWait(
      `为了准备生产，${chara_name(cid)}被移动到了育儿室。`,
    );
    EraChara.get(cid).cflag.set(1, 10);
  }
  if (setting_bit(SETTING_BIT.PREGNANCY_INTERCEPT)) {
    if (era_flag.last_train_target === cid) era_flag.last_train_target = -1;
    if (era_flag.last_assistant === cid) era_flag.last_assistant = -1;
  } else {
    if (state === 3) {
      await era.printAndWait(
        `为了准备生产，迎击中的${chara_name(cid)}开始了返回。`,
      );
      EraChara.get(cid).cflag.set(507, 0);
    }
    if (state === 0 || state === 3) EraChara.get(cid).cflag.set(1, 10);
    if (era_flag.last_train_target === cid) era_flag.last_train_target = -1;
    if (era_flag.last_assistant === cid) era_flag.last_assistant = -1;
  }
  state = EraChara.get(cid).cflag.get(1) || 0;
  if (state === 3) {
    await era.printAndWait(
      `为了准备生产，迎击中的${chara_name(cid)}开始了返回。`,
    );
    if (rand(9) > 0) {
      await era.printAndWait(`${chara_name(cid)}希望被传送召回`);
      await chara_info_callback(cid);
    } else {
      EraChara.get(cid).cflag.set(507, 0);
    }
  }
  era.drawLine();
  return 0;
}

/** gb_define_name：按父母名字类型尾调用随机命名。 */
function gb_define_name(child, mother, father, rand = default_rand) {
  const type =
    father > 0
      ? nid_get_type(nid(father))
      : mother > 0
        ? nid_get_type(nid(mother))
        : -1;
  return chara_name_random_define(child, type, rand);
}

async function finish_child(child, source, mother, father, race, levels, rand) {
  gb_define_name(child, mother, father, rand);
  family_birth_to_mom(child, mother, rand);
  family_birth_to_dad(child, father, rand);
  await chara_make(child, 0, race === 0 ? -1 : race, rand, source);
  chara_make_inherit(child, mother, father);
  for (let i = 0; i < levels; i += 1) st_up(child, rand);
  EraChara.get(child).cflag.set(1, 0);
  return child;
}

/** gb_add_guard：生成近卫后代。 */
async function gb_add_guard(mother = 0, father = 0, rand = default_rand) {
  const other = mother === 0 ? father : mother;
  const other_template = other > 0 ? template_no_of(other) : other;
  let source;
  // 野狗/怪物双亲：从 11 个近卫预设（201-211）中随机抽模板
  if (other_template === -2 || other_template === -3) source = 201 + rand(11);
  else if (other_template < 0) source = 1 + rand(16);
  else if (
    (other_template >= 1 && other_template <= 16) ||
    (other_template >= 201 && other_template <= 211)
  )
    source = other_template;
  else source = 1 + rand(16);
  const child = allocate_child_id(source);
  await child_source_init(child, source);
  EraChara.get(child).ex_talent.set(1, 1); // EX_TALENT:1 近卫后代
  EraChara.get(child).ex_talent.set(2, 1); // EX_TALENT:2 后代
  if (other > 0) {
    EraChara.get(child).talent.set(
      319,
      EraChara.get(other).talent.get(319) || 0,
    ); // TALENT:319 种族2
    if (source >= 201 && source <= 211)
      EraChara.get(child).talent.set(322, source); // TALENT:322 现种族
  }
  EraChara.get(child).talent.set(314, 9); // TALENT:314 种族=魔族
  EraChara.get(child).talent.set(321, 9); // TALENT:321 原种族=魔族
  if ((EraChara.get(child).talent.get(322) || 0) < 190)
    EraChara.get(child).talent.set(322, 191 + rand(3));
  if (father === 0 || mother === 0) EraChara.get(child).ex_talent.set(3, 1); // 魔王替身
  const base_level =
    other >= 0
      ? int_div(
          (EraChara.get(other).cflag.get(9) || 0) +
            (EraChara.get(0).cflag.get(9) || 0),
          2,
        )
      : EraChara.get(0).cflag.get(9) || 0;
  const levels = int_div(base_level * 6 + rand(8), 10);
  return finish_child(child, source, mother, father, 9, levels, rand);
}

/** gb_add_slave：生成普通奴隶/勇者后代。 */
async function gb_add_slave(mother, father, rand = default_rand) {
  const mother_template = template_no_of(mother);
  const source =
    (mother_template >= 1 && mother_template <= 16) ||
    (mother_template >= 201 && mother_template <= 211)
      ? mother_template
      : 1 + rand(16);
  const child = allocate_child_id(source);
  await child_source_init(child, source);
  EraChara.get(child).ex_talent.set(2, 1); // EX_TALENT:2 后代
  const race = EraChara.get(mother).talent.get(314) || 0;
  EraChara.get(child).talent.set(314, race);
  EraChara.get(child).talent.set(
    319,
    EraChara.get(mother).talent.get(319) || 0,
  );
  EraChara.get(child).talent.set(321, race);
  EraChara.get(child).talent.set(
    322,
    source >= 201 && source <= 211
      ? source
      : EraChara.get(mother).talent.get(322) || 0,
  );
  const base_level =
    father >= 0
      ? int_div(
          (EraChara.get(father).cflag.get(9) || 0) +
            (EraChara.get(mother).cflag.get(9) || 0),
          2,
        )
      : EraChara.get(mother).cflag.get(9) || 0;
  const levels = int_div(
    base_level * 6 + (base_level > 0 ? rand(base_level) * 2 : 0),
    10,
  );
  await finish_child(child, source, mother, father, race, levels, rand);
  if (
    (EraChara.get(mother).cflag.get(1) || 0) === 9 ||
    (EraChara.get(mother).cflag.get(1) || 0) === 2
  )
    EraChara.get(child).cflag.set(1, 2);
  return child;
}

/** ninsin_give_birth：按双亲类型生成后代或怪物。 */
async function ninsin_give_birth(mother, rand = default_rand) {
  const father = resolve_father(mother);
  if (era.getAddedCharacters().length >= MAX_CHARANUM) {
    await era.printAndWait(`（当前登录角色数量超出最大数量${MAX_CHARANUM}）`);
    if (mother === 0) await summon_mod.summon_monster_master(0, rand);
    else await summon_mod.summon_monster(mother, rand);
    return -1;
  }
  if (mother === 0 || father === 0) return gb_add_guard(mother, father, rand);
  if (father === -2 || father === -3) {
    await summon_mod.summon_monster(mother, rand);
    return -1;
  }
  return gb_add_slave(mother, father, rand);
}

function child_description(cid, father) {
  if (father === 0) return `${chara_name(0)}的孩子`;
  if (father >= 0) return `${EraChara.get(cid).cstr.get(2) || ''}的孩子`;
  return (
    {
      '-1': '不知道是谁的孩子',
      '-2': '野狗的孩子',
      '-3': '怪物的孩子',
      '-4': '狂王的孩子',
    }[father] ?? '没有父亲的孩子'
  );
}

/** child_care_change_nurse：改由合格的母性角色照看。 */
async function child_care_change_nurse(cid, rand = default_rand) {
  const eligible = era
    .getAddedCharacters()
    .filter(
      (id) =>
        !(EraChara.get(id).talent.get(153) || 0) &&
        !(EraChara.get(id).talent.get(154) || 0) &&
        (EraChara.get(id).talent.get(155) || 0) &&
        !(EraChara.get(id).talent.get(9) || 0) &&
        (EraChara.get(id).cflag.get(0) || 0) === 2 &&
        (EraChara.get(id).cflag.get(1) || 0) === 0,
    );
  const broken = EraChara.get(cid).talent.get(9) || 0;
  if (!eligible.length) {
    era.print(
      `${broken ? '崩坏了的' : '现在的'}${chara_name(cid)}不能照顾孩子。找不到照看孩子的人，${chara_name(0)}不得已将孩子遗弃了。`,
    );
    await era.waitAnyKey();
    n_reset_status(cid, rand);
    return 0;
  }
  era.print(
    `${broken ? '崩坏了的' : '现在的'}${chara_name(cid)}不能照顾孩子。要把孩子交给谁来照顾？`,
  );
  await era.waitAnyKey();
  era.drawLine();
  for (const [index, id] of eligible.entries()) {
    era.printButton(chara_name(id), index);
  }
  era.drawLine();
  const abandon = eligible.length;
  era.printButton('- 遗弃孩子', abandon);
  let selected;
  for (;;) {
    selected = await era.input();
    if (Number.isInteger(selected) && selected >= 0 && selected <= abandon)
      break;
    await era.clear(1);
  }
  if (selected === abandon) {
    era.print(`${chara_name(0)}不得已将孩子遗弃了。`);
    await era.waitAnyKey();
  } else {
    selected = eligible[selected];
    EraChara.get(selected).cflag.set(
      110,
      EraChara.get(cid).cflag.get(110) || 0,
    );
    EraChara.get(selected).cflag.set(1, 10);
    EraChara.get(selected).talent.set(154, 1);
    if (selected === era_flag.target) era_flag.target = -1;
    if (selected === era_flag.assi) era_flag.assi = -1;
    era.print(`${chara_name(selected)}开始在育儿室照顾孩子。`);
    if (
      !(EraChara.get(selected).talent.get(130) || 0) &&
      !(EraChara.get(selected).talent.get(122) || 0)
    ) {
      era.print(`${chara_name(selected)}开始分泌母乳了。`);
      EraChara.get(selected).talent.set(130, 1);
    }
    if (!(EraChara.get(selected).talent.get(122) || 0)) {
      era.print(`由于给孩子哺乳，${chara_name(selected)}的胸部变大了。`);
      n_breast_grow(selected, rand);
    }
    await era.waitAnyKey();
  }
  n_reset_status(cid, rand);
  return 0;
}

/** child_care_begin：进入育儿室；崩坏者尾调用换人。 */
async function child_care_begin(cid, rand = default_rand) {
  if (EraChara.get(cid).talent.get(9) || 0)
    return child_care_change_nurse(cid, rand);
  era.print(
    `${cid === 0 ? chara_name(0) : chara_name(cid)}开始在育儿室照顾孩子。`,
  );
  EraChara.get(cid).cflag.set(1, 10);
  if (era_flag.last_train_target === cid) era_flag.last_train_target = -1;
  if (era_flag.last_assistant === cid) era_flag.last_assistant = -1;
  EraChara.get(cid).talent.set(154, 1);
  if (
    (EraChara.get(cid).talent.get(85) || 0) &&
    (EraChara.get(cid).cflag.get(111) || 0) === 0 &&
    !(EraChara.get(cid).talent.get(155) || 0)
  ) {
    era.print(`${chara_name(cid)}温柔地哄着为你生下的孩子………`);
    era.print(`看来${chara_name(cid)}的【${talent_name(155)}】觉醒了。`);
    EraChara.get(cid).talent.set(155, 1);
  }
  await era.waitAnyKey();
  return 0;
}

/** ninsin_reach_day：生产日的流产、NTR 与正常生产分支。 */
async function ninsin_reach_day(cid, rand = default_rand) {
  const stored_father = EraChara.get(cid).cflag.get(111) || 0;
  const father = resolve_father(cid);
  if (stored_father > 0 && father >= 0) {
    EraChara.get(cid).cstr.set(2, chara_name(father));
  }
  const description = child_description(
    cid,
    stored_father > 0 ? stored_father : father,
  );
  EraChara.get(cid).exp.set(52, EraChara.get(cid).exp.get(52) + 1);
  EraChara.get(cid).exp.set(60, EraChara.get(cid).exp.get(60) + 1);
  const state = EraChara.get(cid).cflag.get(1) || 0;
  if (state === 3 || state === 2) {
    await era.printAndWait(
      `在地下城内的${chara_name(cid)}突然感到一阵剧痛，晕了过去………`,
    );
    if (father === -2 || father === -3) {
      era.print(
        `从血泊中醒来的${chara_name(cid)}发现自己在昏迷时${child_birth_place_text(cid)}生下了孩子……`,
      );
      await ninsin_give_birth(cid, rand);
      EraChara.get(cid).base.set(
        0,
        int_div(EraChara.get(cid).base.get(0) || 0, 3),
      );
      EraChara.get(cid).base.set(
        1,
        int_div(EraChara.get(cid).base.get(1) || 0, 3),
      );
    } else {
      await era.printAndWait(
        `从血泊中醒来的${chara_name(cid)}发现自己流产了………`,
      );
      EraChara.get(cid).maxbase.set(
        0,
        int_div(EraChara.get(cid).maxbase.get(0) || 0, 3),
      );
      EraChara.get(cid).base.set(
        0,
        int_div(EraChara.get(cid).base.get(0) || 0, 6),
      );
      EraChara.get(cid).base.set(
        1,
        int_div(EraChara.get(cid).base.get(1) || 0, 6),
      );
    }
    n_reset_status(cid, rand);
    return 0;
  }
  if (state === 9) {
    era_flag.target = cid;
    await kojo_event.with_self_kojo_event(12, () => ntr_child_birth(rand));
    n_reset_status(cid, rand);
    return 0;
  }
  await era.printAndWait(
    `${chara_name(cid)}平安的${child_birth_place_text(cid)}生下了${description}。`,
  );
  era_flag.target = cid;
  await kojo_event.with_self_kojo_event(12, () =>
    self_kojo(rand, undefined, true),
  );
  if (father === -2 || father === -3) {
    EraChara.get(cid).cflag.set(1, 0);
    await ninsin_give_birth(cid, rand);
    n_reset_status(cid, rand);
    return 0;
  }
  if ((EraChara.get(cid).talent.get(85) || 0) && father === 0)
    era_flag.born_of_love_slave += 1;
  if (
    era_flag.born_of_love_slave >= 3 &&
    !(EraChara.get(0).talent.get(156) || 0) &&
    (EraChara.get(0).talent.get(122) || 0)
  ) {
    era.print(`${chara_name(0)}的【${talent_name(156)}】觉醒了。`);
    await era.waitAnyKey();
    EraChara.get(0).talent.set(156, 1);
  }
  EraChara.get(cid).talent.set(153, 0);
  if (
    (EraChara.get(cid).talent.get(0) || 0) &&
    !(EraChara.get(cid).talent.get(341) || 0) &&
    !(EraChara.get(cid).talent.get(342) || 0) &&
    !(EraChara.get(cid).talent.get(343) || 0) &&
    !(EraChara.get(cid).talent.get(344) || 0)
  ) {
    era.print(`${chara_name(cid)}再生的处女膜因为生产而破损了………`);
    EraChara.get(cid).talent.set(0, 0);
  }
  EraChara.get(cid).talent.set(341, 0);
  EraChara.get(cid).talent.set(342, 0);
  EraChara.get(cid).talent.set(343, 0);
  EraChara.get(cid).talent.set(344, 0);
  await child_care_begin(cid, rand);
  return 0;
}

/** child_care_depart：育儿结束并生成孩子。 */
async function child_care_depart(cid, rand = default_rand) {
  era.print(`${chara_name(cid)}照顾的孩子终于可以离开母亲了。`);
  era.drawLine();
  await era.waitAnyKey();
  era_flag.target = cid;
  await kojo_event.with_self_kojo_event(14, () =>
    self_kojo(rand, undefined, true),
  );
  const child = await ninsin_give_birth(cid, rand);
  if (child >= 0) {
    await era.printAndWait(
      `${chara_name(cid)}带着起名为${chara_name(child)}的孩子离开了育儿室。`,
    );
    EraChara.get(cid).cflag.set(1, 0);
    EraChara.get(child).cflag.set(1, 0);
  }
  n_reset_status(cid, rand);
  era.drawLine();
  return 0;
}

/** ninsin_main：每日妊娠/生产/育儿推进。 */
async function ninsin_main(rand = default_rand) {
  for (const cid of [...era.getAddedCharacters()]) {
    if ((await ninsin_aware(cid, rand)) === 1) continue;
    if (
      !(EraChara.get(cid).talent.get(153) || 0) &&
      !(EraChara.get(cid).talent.get(154) || 0)
    )
      continue;
    const due = EraChara.get(cid).cflag.get(110) || 0;
    if (due - 3 === era_flag.day_count) {
      era.drawLine();
      await ninsin_reach_term(cid, rand);
    } else if (due === era_flag.day_count) {
      era.drawLine();
      await ninsin_reach_day(cid, rand);
    } else if (due - era_flag.day_count >= 0 && due - era_flag.day_count <= 3) {
      if (
        !setting_bit(SETTING_BIT.PREGNANCY_INTERCEPT) &&
        (EraChara.get(cid).cflag.get(1) || 0) === 0
      ) {
        EraChara.get(cid).cflag.set(1, 10);
        era.drawLine();
        era.print(`${chara_name(cid)}被移动到了育儿室中……`);
        era.drawLine();
      }
    } else if (due + 5 === era_flag.day_count) {
      era.drawLine();
      await child_care_depart(cid, rand);
    } else if (EraChara.get(cid).talent.get(154) || 0) {
      era.drawLine();
      era.print(`${chara_name(cid)}在育儿室照顾孩子……`);
      era.drawLine();
    }
  }
  return 0;
}

module.exports = {
  MAX_CHARANUM,
  FIRST_CHILD_ID,
  template_no_of,
  template_no_from_id,
  backfill_chara_templates,
  ninsin_main,
  ninsin_aware,
  preg_talent_get,
  ninsin_reach_term,
  ninsin_reach_day,
  ninsin_give_birth,
  gb_add_guard,
  gb_add_slave,
  gb_define_name,
  n_change_stress,
  n_change_status,
  n_reset_status,
  child_birth_place,
  n_flag_clear,
  n_breast_grow,
  n_breast_reverse,
  child_care_begin,
  child_care_change_nurse,
  child_care_depart,
};
