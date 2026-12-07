/**
 * @file 自动调教系统（comN_auto 一族与自动调教随机表）。
 *
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');
const era_tflag = require('#/era-utils/era-tflag');
const { karma } = require('#/system/chara/chara-stats');
const { auto_ablup } = require('#/system/train/ablup');
const { juel_check_main } = require('#/system/train/juel-check');
const source_check_mod = require('#/system/train/source-check');
const { chara_callname } = require('#/utils/callname-utils');
const { clothtype_text } = require('#/utils/clothtype-utils');
const {
  ABL_B_TIERS_COM0,
  ABL_C_TIERS_COM0,
  abl_tier,
} = require('#/data/train-source-const');
/** 本文件预留的调用名（空：#467 起 AUTO_ABLUP 已接真身） */

/**
 * source_check_auto：自动调教的结算入口。
 *
 * 结算真身在 source-check.js 的 handle_source_check_auto（穿环、九连等都
 * 在那边）；这里只做「迷宫路径上的调用点」，所以和 before_autotrain 一起
 * 留在本文件，调用方不必再经迷宫战斗模块转发。
 *
 * 经模块对象取结算钩子：调用点与测试都在模块对象上替换它，读属性必须发生
 * 在调用期。
 *
 * 结算后补一次 `era.nextTurnInTrain()`：这是调教回合循环里 SOURCE_CHECK 之后
 * 那一步（UPCHECK 的 ere 等价物）在迷宫路径上的对应物。本移植把 NOWEX→EX 的
 * 合并交给引擎的 nextTurnInTrain（source-check.js 文件头的职责划分），而迷宫
 * 路径不经过回合循环，不补这一步的话 EX:0-4（绝顶次数，JUEL_CHECK_MAIN 的珠
 * 加成读它）在 endTrain 删表时丢掉。
 * @returns {Promise<void>} 无 RESULT 消费
 */
async function source_check_auto() {
  await source_check_mod.handle_source_check_auto();
  era.nextTurnInTrain();
}

/**
 * LOSEBASE → `deltabase:${cid}:${i}` 的负向累加（全项目同款写法，见
 * system/train/com-caress.js 等）。#508 订正：原写 `era.add('losebase:0', v)`
 * 在真引擎上落 `key error in getter/setter! key (losebase:0)` 且写不落——
 * EraElectron 没有 losebase 表（app.asar 寻址层，engine-bundle 探针实证），
 * 夹具对未知二段族照收，故此前测试看不出来。
 * @param {number} cid
 * @param {number} i LOSEBASE 下标（0 体力 / 1 气力）
 * @param {number} v 损耗量（正数＝损耗量）
 * @returns {unknown} era.add 的返回值
 */
const lose = (cid, i, v) => EraChara.get(cid).deltabase.add(i, -v);

/**
 * 获取角色称呼（callname:${id}:-1）
 * @param {number} cid
 * @returns {string}
 */
function chara_name(cid) {
  return chara_callname(cid);
}

/**
 * before_autotrain：自动调教前的重置
 *
 * `SOURCE:LOCAL = 0` / `UP:LOCAL = 0` 的单下标写法在旧引擎里就是
 * 「当前 TARGET 的那一格」（角色变量 + 单下标 = TARGET）。#508 订正：
 * 原写 `era.set('source:${local}', 0)` 是二段寻址——引擎对角色桶表
 * （source/palam/base/… 非 tflag 族）的二段写入**静默忽略**（app.asar
 * 寻址层，engine-bundle 探针实证：`set source:1 = 42` 返回桶对象、不落值），
 * 所以这条重置在真机上一直没生效。改按 3 段写 TARGET 那一格；
 * TARGET 未指（< 0）时无格可清，跳过——与下面 delta 的同款检查。
 */
function before_autotrain() {
  const target = era_flag.target;
  if (target >= 0) {
    for (let local = 0; local < 17; local += 1) {
      EraChara.get(target).source.set(local, 0);
    }
    for (let local = 0; local < 17; local += 1) {
      EraChara.get(target).delta.set(local, 0);
    }
  }
  return 0;
}

/**
 * format_autotrain：自动调教初始化格式化
 */
function format_autotrain() {
  const target = era_flag.target;
  const assi = era_flag.assi;

  EraChara.get(0).base.set(2, 0);
  EraChara.get(target).base.set(2, 0);
  if (assi >= 0) {
    EraChara.get(assi).base.set(2, 0);
  }
  EraChara.get(target).base.set(3, 0);
  EraChara.get(0).base.set(4, 0);

  // LOSEBASE:0/1 = 0（损耗槽归零；deltabase 是负值通道）
  EraChara.get(target).deltabase.set(0, 0);
  EraChara.get(target).deltabase.set(1, 0);

  for (let i = 0; i < 200; i += 1) {
    era_tflag.set(i, 0);
  }

  for (let local = 0; local < 17; local += 1) {
    EraChara.get(target).param.set(local, 0);
  }

  before_autotrain();

  if (EraChara.get(target).talent.get(271)) {
    EraChara.get(target).param.set(3, 3000);
    EraChara.get(target).param.set(5, 3000);
  }

  era_tflag.set(402, 0);
  return 0;
}

/**
 * after_autotrain：自动调教后处理
 * @param {number} target
 */
async function after_autotrain(target) {
  // 善恶值增减
  if (EraChara.get(target).ex.get(1)) {
    era.print('(私处绝顶导致善良值下降:-1)');
    await era.waitAnyKey();
    karma(target, -1);
  }
  if (EraChara.get(target).ex.get(2)) {
    era.print('(肛门绝顶导致善良值下降:-2)');
    await era.waitAnyKey();
    karma(target, -2);
  }

  // 常时发情
  if (
    era_flag.always_aroused_disabled === 0 &&
    !EraChara.get(target).talent.get(271)
  ) {
    const palam3 = EraChara.get(target).param.get(3);
    if (palam3 >= 10000) {
      EraChara.get(target).cflag.set(
        81,
        EraChara.get(target).cflag.get(81) + Math.floor(palam3 / 10000),
      );
    } else {
      EraChara.get(target).cflag.set(81, 0);
    }

    const palam5 = EraChara.get(target).param.get(5);
    if (palam5 >= 10000) {
      EraChara.get(target).cflag.set(
        82,
        EraChara.get(target).cflag.get(82) + Math.floor(palam5 / 10000),
      );
    } else {
      EraChara.get(target).cflag.set(82, 0);
    }
  }

  EraChara.get(target).gotjewel.set(100, 0);
  EraChara.get(target).cflag.add(667, EraChara.get(target).cflag.get(666));

  juel_check_main(target);

  // FLAG:5 第 35 位超出 JS 位运算的 32 位范围（1 << 35 回绕成 8、实读第 3
  // 位），按 64 位除法取位；第 35 位 = 设定 [20]「自动提升角色能力」
  if (Math.floor(era_flag.game_settings / 2 ** 35) % 2 === 1) {
    await auto_ablup(); // SIF GETBIT(FLAG:5,35) → CALL AUTO_ABLUP
  }

  if (EraChara.get(target).cflag.get(667) > 50) {
    EraChara.get(target).cflag.set(667, 50);
  }

  return 0;
}

/**
 * autotrain：全角色自动调教遍历
 */
async function autotrain() {
  const keep_target = era_flag.target;
  const keep_assi = era_flag.assi;
  era_flag.player = 0;
  era_flag.assi = -1;

  const characters = era.getAllCharacters();
  for (let i = 0; i < characters.length; i += 1) {
    const target = characters[i];
    era_flag.target = target;

    if (EraChara.get(target).cflag.get(666) === 0) {
      continue;
    }

    const cloth_str = clothtype_text(target);
    era.print(`【${cloth_str}】`);
    era.print(`${chara_name(target)}的调教结果`);

    await after_autotrain(target);

    if (era_flag.game_settings & (1 << 9)) {
      await era.waitAnyKey();
    } else {
      await era.waitAnyKey();
    }
  }

  era_flag.target = keep_target;
  era_flag.assi = keep_assi;
  return 0;
}

/**
 * com0_auto：爱抚自动调教
 *
 * 分档读手动路径的同一份阶梯（data/train-source-const.js 的
 * ABL_C_TIERS_COM0 / ABL_B_TIERS_COM0）：两边各写一份时，改档位要记得改两处，
 * 漏改的一边只有自动调教路径的玩家看得见。
 */
function com0_auto() {
  const target = era_flag.target;
  era.print('≪摸来摸去≫');

  lose(target, 0, 1);
  lose(target, 1, 5);

  const abl_c = abl_tier(EraChara.get(target).abl.get(0)); // C感觉
  const abl_b = abl_tier(EraChara.get(target).abl.get(1)); // B感觉

  EraChara.get(target).source.set(0, ABL_C_TIERS_COM0[abl_c][0]);
  EraChara.get(target).source.set(17, ABL_B_TIERS_COM0[abl_b][0]);
  // SOURCE:3（情爱）是 C 感觉档的值加 B 感觉档的增量
  EraChara.get(target).source.set(
    3,
    ABL_C_TIERS_COM0[abl_c][1] + ABL_B_TIERS_COM0[abl_b][1],
  );
  EraChara.get(target).source.set(4, 60);
  EraChara.get(target).source.set(8, 30);
  EraChara.get(target).source.set(12, 100);

  EraChara.get(target).cflag.set(666, EraChara.get(target).cflag.get(666) + 1);
  return 1;
}

/**
 * com3_auto：自慰自动调教
 */
function com3_auto() {
  const target = era_flag.target;
  era.print('≪自慰≫');

  lose(target, 0, 5);
  lose(target, 1, 50);
  EraChara.get(target).source.set(14, 400);
  let source0 = 0;
  let source12 = 0;
  let source13 = 0;
  const abl0 = EraChara.get(target).abl.get(0);
  if (abl0 === 0) {
    source0 = 15;
    source12 = 2000;
    source13 = 500;
  } else if (abl0 === 1) {
    source0 = 50;
    source12 = 2300;
    source13 = 800;
  } else if (abl0 === 2) {
    source0 = 300;
    source12 = 2600;
    source13 = 1200;
  } else if (abl0 === 3) {
    source0 = 700;
    source12 = 2900;
    source13 = 1900;
  } else if (abl0 === 4) {
    source0 = 1100;
    source12 = 3200;
    source13 = 2500;
  } else {
    source0 = 1600;
    source12 = 3500;
    source13 = 3000;
  }

  let source17 = 0;
  const abl1 = EraChara.get(target).abl.get(1);
  if (abl1 === 0) source17 = 15;
  else if (abl1 === 1) source17 = 50;
  else if (abl1 === 2) source17 = 300;
  else if (abl1 === 3) source17 = 700;
  else if (abl1 === 4) source17 = 1100;
  else source17 = 1600;

  let source4 = 0;

  const abl12 = EraChara.get(target).abl.get(12); // 技巧
  let tech_mult = 1.0;
  if (abl12 === 0) {
    source4 = 100;
    tech_mult = 0.3;
  } else if (abl12 === 1) {
    source4 = 160;
    tech_mult = 0.7;
  } else if (abl12 === 2) {
    source4 = 220;
    tech_mult = 1.0;
  } else if (abl12 === 3) {
    source4 = 280;
    tech_mult = 1.2;
  } else if (abl12 === 4) {
    source4 = 340;
    tech_mult = 1.4;
  } else {
    source4 = 400;
    tech_mult = 1.6;
  }
  source0 = Math.floor(source0 * tech_mult);
  source17 = Math.floor(source17 * tech_mult);

  const abl31 = EraChara.get(target).abl.get(31); // 自慰中毒
  let source7 = 0;
  let addict_mult = 1.0;
  if (abl31 === 0) {
    source7 = 0;
    addict_mult = 1.0;
  } else if (abl31 === 1) {
    source7 = 100;
    addict_mult = 1.1;
  } else if (abl31 === 2) {
    source7 = 300;
    addict_mult = 1.2;
  } else if (abl31 === 3) {
    source7 = 800;
    addict_mult = 1.3;
  } else if (abl31 === 4) {
    source7 = 1500;
    addict_mult = 1.5;
  } else {
    source7 = 2500;
    addict_mult = 1.7;
  }
  source0 = Math.floor(source0 * addict_mult);
  source17 = Math.floor(source17 * addict_mult);

  if (
    !EraChara.get(target).talent.get(125) &&
    EraChara.get(target).talent.get(310) <= 20
  ) {
    source12 = Math.floor(source12 * 2.0);
  }

  EraChara.get(target).source.set(0, source0);
  // 自慰只直接刺激阴蒂与乳房：私处/肛门两路的源值恒为 0，技巧与自慰中毒的
  // 乘算都乘在 0 上，所以直接写 0，不参与乘算。
  EraChara.get(target).source.set(1, 0);
  EraChara.get(target).source.set(2, 0);
  EraChara.get(target).source.set(4, source4);
  EraChara.get(target).source.set(7, source7);
  EraChara.get(target).source.set(12, source12);
  EraChara.get(target).source.set(13, source13);
  EraChara.get(target).source.set(17, source17);

  EraChara.get(target).exp.set(10, EraChara.get(target).exp.get(10) + 1);
  era.print('自慰经验＋１');

  EraChara.get(target).cflag.set(666, EraChara.get(target).cflag.get(666) + 1);
  return 1;
}

/**
 * com13_auto：肛门虫自动调教
 */
function com13_auto() {
  const target = era_flag.target;
  if (EraChara.get(target).base.get(0) < 500) return 0;
  if (EraChara.get(target).base.get(1) < 300) return 0;

  if (EraChara.get(target).tequip.get(90)) {
    era.print('＜肛门触手插入中＞');
  } else {
    era.print('＜肛门虫插入中＞');
  }

  lose(target, 0, 10);
  lose(target, 1, 30);
  EraChara.get(target).source.set(14, 200);
  let local0 = 0;
  let local1 = 0;
  let local2 = 0;

  const abl3 = EraChara.get(target).abl.get(3); // A感觉
  if (abl3 === 0) {
    local0 = 40;
    local1 = 300;
  } else if (abl3 === 1) {
    local0 = 120;
    local1 = 800;
  } else if (abl3 === 2) {
    local0 = 300;
    local1 = 1400;
  } else if (abl3 === 3) {
    local0 = 500;
    local1 = 1800;
  } else if (abl3 === 4) {
    local0 = 650;
    local1 = 2100;
  } else {
    local0 = 850;
    local1 = 2400;
  }

  const exp1 = EraChara.get(target).exp.get(1); // A经验
  if (exp1 < 1) {
    local0 = Math.floor(local0 * 0.5);
    local2 = 2000;
  } else if (exp1 < 4) {
    local0 = Math.floor(local0 * 1.0);
    local2 = 300;
  } else if (exp1 < 20) {
    local0 = Math.floor(local0 * 1.1);
    local2 = 50;
  } else if (exp1 < 50) {
    local0 = Math.floor(local0 * 1.2);
    local2 = 10;
  } else if (exp1 < 200) {
    local0 = Math.floor(local0 * 1.4);
    local2 = 0;
  } else {
    local0 = Math.floor(local0 * 1.6);
    local2 = 0;
  }

  const palam3 = EraChara.get(target).param.get(3); // 润滑
  if (palam3 < 100) {
    local0 = Math.floor(local0 * 0.4);
    local2 += 800;
  } else if (palam3 < 500) {
    local0 = Math.floor(local0 * 0.8);
    local2 += 500;
  } else if (palam3 < 3000) {
    local0 = Math.floor(local0 * 1.0);
    local2 += 300;
  } else if (palam3 < 10000) {
    local0 = Math.floor(local0 * 1.4);
    local2 += 120;
  } else {
    local0 = Math.floor(local0 * 1.8);
    local2 += 100;
  }

  const palam5 = EraChara.get(target).param.get(5); // 欲情
  if (palam5 < 100) local0 = Math.floor(local0 * 0.8);
  else if (palam5 < 500) local0 = Math.floor(local0 * 0.9);
  else if (palam5 < 3000) local0 = Math.floor(local0 * 1.0);
  else if (palam5 < 10000) local0 = Math.floor(local0 * 1.1);
  else local0 = Math.floor(local0 * 1.2);

  const abl10 = EraChara.get(target).abl.get(10); // 顺从
  let source14 = 200;
  if (abl10 === 0) {
    local0 = Math.floor(local0 * 0.8);
    source14 = Math.floor(source14 * 2.0);
  } else if (abl10 === 1) {
    local0 = Math.floor(local0 * 0.9);
    source14 = Math.floor(source14 * 1.5);
  } else if (abl10 === 2) {
    source14 = Math.floor(source14 * 1.0);
  } else if (abl10 === 3) {
    source14 = Math.floor(source14 * 0.8);
  } else if (abl10 === 4) {
    source14 = Math.floor(source14 * 0.6);
  } else {
    source14 = Math.floor(source14 * 0.3);
  }

  if (EraChara.get(target).talent.get(99)) local2 = Math.floor(local2 * 0.8); // 魁梧
  if (EraChara.get(target).talent.get(100)) local2 = Math.floor(local2 * 2.0); // 娇小体型

  let source6 = local2;
  if (EraChara.get(target).talent.get(135)) source6 = Math.floor(source6 * 2.0); // 未成熟

  let source13 = local1;
  if (EraChara.get(target).talent.get(105)) {
    // A敏感
    source6 = Math.floor(source6 * 1.5);
    source13 = Math.floor(source13 * 1.5);
    source14 = Math.floor(source14 * 1.5);
  } else if (EraChara.get(target).talent.get(106)) {
    // A迟钝
    source6 = Math.floor(source6 * 0.6);
    source13 = Math.floor(source13 * 0.6);
    source14 = Math.floor(source14 * 0.6);
  }

  EraChara.get(target).source.set(
    2,
    EraChara.get(target).source.get(2) + local0,
  );
  EraChara.get(target).source.set(
    13,
    EraChara.get(target).source.get(13) + source13,
  );
  EraChara.get(target).source.set(
    6,
    EraChara.get(target).source.get(6) + source6,
  );
  EraChara.get(target).source.set(14, source14);

  if (
    EraChara.get(target).talent.get(0) &&
    EraChara.get(target).talent.get(30)
  ) {
    EraChara.get(target).source.set(
      13,
      Math.floor(EraChara.get(target).source.get(13) * 0.8),
    );
    EraChara.get(target).source.set(
      14,
      Math.floor(EraChara.get(target).source.get(14) * 0.5),
    );
  }

  let exp1_add = 0;
  if (abl3 <= 1) exp1_add += 1;
  else if (abl3 <= 4) exp1_add += 2;
  else if (abl3 <= 7) exp1_add += 3;
  else exp1_add += 4;

  EraChara.get(target).exp.set(1, EraChara.get(target).exp.get(1) + exp1_add);
  era.print(`肛门经验+${exp1_add}`);

  EraChara.get(target).cflag.set(666, EraChara.get(target).cflag.get(666) + 1);
  return 1;
}

/**
 * com50_auto：润滑液自动调教
 */
function com50_auto() {
  const target = era_flag.target;
  era.print('≪粘液≫');

  lose(target, 0, 0);
  lose(target, 1, 0);

  EraChara.get(target).source.set(10, 10000);
  EraChara.get(target).source.set(12, 300);

  EraChara.get(target).cflag.set(666, EraChara.get(target).cflag.get(666) + 1);
  return 1;
}

/**
 * com63_auto：磨镜自动调教
 */
function com63_auto() {
  const target = era_flag.target;
  era.print(`${chara_name(target)}和妓女用阴唇相互摩擦着…`);

  // 两条都扣气力（LOSEBASE:1）：磨镜不动体力，气力合计 120
  lose(target, 1, 30);
  lose(target, 1, 90);

  let source12 = 250;
  let source13 = 400;
  let source14 = 300;

  const abl10 = EraChara.get(target).abl.get(10); // 顺从
  let source11 = 0;
  if (abl10 === 0) source11 = 200;
  else if (abl10 === 1) source11 = 120;
  else if (abl10 === 2) source11 = 60;
  else if (abl10 === 3) source11 = 20;
  else source11 = 0;

  let source0 = 0;
  let source4 = 0;
  let source5 = 0;
  const abl0 = EraChara.get(target).abl.get(0); // C感觉
  if (abl0 === 0) {
    source0 = 20;
    source4 = 0;
    source5 = 0;
    source13 = 20;
    source12 = Math.floor(source12 * 0.8);
  } else if (abl0 === 1) {
    source0 = 80;
    source4 = 10;
    source5 = 50;
    source13 = 20;
    source12 = Math.floor(source12 * 0.9);
  } else if (abl0 === 2) {
    source0 = 350;
    source4 = 50;
    source5 = 100;
    source13 = 20;
    source12 = Math.floor(source12 * 1.0);
  } else if (abl0 === 3) {
    source0 = 750;
    source4 = 100;
    source5 = 300;
    source13 = 20;
    source12 = Math.floor(source12 * 1.1);
  } else if (abl0 === 4) {
    source0 = 1200;
    source4 = 700;
    source5 = 600;
    source13 = 20;
    source12 = Math.floor(source12 * 1.2);
  } else {
    source0 = 1750;
    source4 = 2000;
    source5 = 1000;
    source13 = 20;
    source12 = Math.floor(source12 * 1.3);
  }

  // 技巧（ABL:12）不参与磨镜的乘算：三路系数（性行为 ×1.00、达成感 ×0.60、
  // 屈从 ×0.50）不随技巧档变化，所以不读它——写成恒真条件只会让人去找分支。
  source5 = Math.floor(source5 * 0.6);
  source13 = Math.floor(source13 * 0.5);

  // 侍奉精神乘算
  const abl16 = EraChara.get(target).abl.get(16);
  if (abl16 === 0) source5 = Math.floor(source5 * 0.5);
  else if (abl16 === 1) source5 = Math.floor(source5 * 1.0);
  else if (abl16 === 2) source5 = Math.floor(source5 * 1.2);
  else if (abl16 === 3) source5 = Math.floor(source5 * 1.4);
  else if (abl16 === 4) source5 = Math.floor(source5 * 1.7);
  else source5 = Math.floor(source5 * 2.0);

  EraChara.get(target).source.set(0, source0);
  EraChara.get(target).source.set(4, source4);
  EraChara.get(target).source.set(5, source5);
  EraChara.get(target).source.set(11, source11);
  EraChara.get(target).source.set(12, source12);
  EraChara.get(target).source.set(13, source13);
  EraChara.get(target).source.set(14, source14);

  EraChara.get(target).cflag.set(666, EraChara.get(target).cflag.get(666) + 1);
  return 1;
}

/**
 * rand_autotrain：自动调教随机表（β）
 * 只有 TURNS = RAND:5 等未完工空壳，保持原样并返回 0。
 * @returns {number} 0
 */
function rand_autotrain() {
  return 0;
}

module.exports = {
  after_autotrain,
  autotrain,
  before_autotrain,
  com0_auto,
  com3_auto,
  com13_auto,
  com50_auto,
  com63_auto,
  format_autotrain,
  rand_autotrain,
  source_check_auto,
};
