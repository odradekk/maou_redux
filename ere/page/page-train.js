/**
 * @file 调教状态画面：SHOW_STATUS 的处理器＋参数条画面 print_palam 的移植
 * （issue #44；#74 起整页为画面组件、参数条换引擎原生进度条；#722 起每轮
 * 换屏后绘制，ADR-0009）。
 *
 * 骨架范围：SHOW_STATUS 的子调用里 SHOW_EQUIP_1/2（#390 实现）与
 * PRINT_CLOTHTYPE（#215 实现）都已换真身（J5 #215 服装与 TEQUIP 建模）；
 * LIFE_BAR/VITAL_BAR（#212，组件在
 * ere/page/components/chara-bars.js）与射精/母乳/触手槽条段（#212 就地
 * 实现）已写真身。其余直线代码（日期行、目标行、绝顶计数、
 * MAXBASE 修正）按表保留。
 *
 * #74 的两条换表现层（比对都在旁边看着——本画面在黄金样本覆盖内）：
 *   - 参数条：手绘 10 格字符条退役，printMultiColumns 的 progress 格承载。
 *     语义值（参数名 + palam 原值）在条内/条后文字里，归一化器零解析直取
 *     （progress 格的条内/条后文字即全部语义）；percentage 纯表现。
 *   - 整页＝一屏：每轮 SHOW_STATUS 先换屏（整屏清空）再绘制。调教循环的
 *     每一轮回到指令菜单都是一屏的开始（ADR-0009）——上一轮的指令结算、
 *     口上叙述留在同一屏里供玩家逐行读完，下一轮换屏时画面只留当前这一屏
 *     的状态、参数与指令列表。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const { change_screen } = require('#/utils/screen-change');
const {
  life_bar,
  print_base_bar,
  vital_bar,
} = require('#/page/components/chara-bars');
const era_flag = require('#/era-utils/era-flag');
const {
  show_equip_1,
  show_equip_2,
} = require('#/page/components/chara-equip-status');
const { chara_callname, chara_name } = require('#/utils/callname-utils');
const { pad_left } = require('#/utils/display-width'); // #577：对齐补位 NBSP 化
// PRINT_CLOTHTYPE 自 #215（J5）起为真身（ere/utils/clothtype-utils.js 的
// 串构造：SHOW_STATUS 的【…】包裹段消费）
const { clothtype_text } = require('#/utils/clothtype-utils');
// PALAMLV/palam_level 集中在 data/palam-level-const.js（SOURCE_CHECK 一族
// 共用）；此处再导出 palam_level 供既有用例继续从本模块取用
const { PALAMLV, palam_level } = require('#/data/palam-level-const');

// 参数条的引擎原生渲染参数（#74 起手绘 10 格字符条退役）：
//   - 条内文字（inContent）＝参数名；条后文字（outContent）＝右对齐宽 5 的
//     数值（数值列形状按 golden log 实测）；
//   - PALAM_PROGRESS_BAR_WIDTH：24 格网格里条占 16、条后文字占 8——
//     ProgressConfig 的 barWidth 取 24 时**不显示条后文字**（dev-guides/08），
//     语义值必须玩家可见，故 < 24；
//   - 每行 3 格（printMultiColumns 一次 3 格＝1 Row，三列排版）。
const PALAM_COLUMNS = 3;
const PALAM_PROGRESS_BAR_WIDTH = 16;
const PALAM_VALUE_WIDTH = 5;

/**
 * 一角色的参数条画面（PRINT_PALAM 的移植）。
 *
 * 渲染规则（#74 换表现层：printMultiColumns 的 progress 格）：
 *   - 枚举 palam 名字表从 0 起的连续序号（Palam.yml 的 0..15；100「否定」
 *     是珠侧专用，参数条不显示——连续段在 16 断开即止）；
 *   - 每格：条内文字＝参数名、条后文字＝右对齐宽 5 的数值、percentage＝
 *     100 × 值 / 下一等级阈值（LV9 满档 100，连续值不取整——手绘字符条
 *     按 floor(10*值/下一阈值) 填格的写法不再需要）；
 *
 * percentage 是**纯表现**：比对两侧归一的语义值＝条后数值（palam 原值），
 * 条形几何（字符条格数 vs 百分比）是纯表现，不进事件流——换渲染字符集
 * 不动语义值（条内/条后文字才是契约）。
 *
 * @param {number} cid 角色 ID（实参 TARGET）
 */
function print_palam(cid) {
  // 'palamkeys'：引擎寻址的名字表全部序号（含断档后的 100），连续段取完
  const all_keys = era.get('palamkeys') || [];
  const names = [];
  for (let i = 0; all_keys.includes(i); i += 1) {
    names.push(era.get(`palamname:${i}`));
  }

  const cells = names.map((name, index) => {
    const value = EraChara.get(cid).param.get(index) || 0;
    const level = palam_level(value);
    const next_threshold = PALAMLV[level + 1];
    const percentage =
      next_threshold === undefined ? 100 : (100 * value) / next_threshold;
    return {
      type: 'progress',
      percentage,
      inContent: name,
      outContent: pad_left(String(value), PALAM_VALUE_WIDTH),
      config: { barWidth: PALAM_PROGRESS_BAR_WIDTH },
    };
  });

  for (let row = 0; row < cells.length; row += PALAM_COLUMNS) {
    era.printMultiColumns(cells.slice(row, row + PALAM_COLUMNS));
  }
}

// SHOW_STATUS 的绝顶计数段：EX:0-5 的方括号行，有任一非零才成行
function print_ex_counters(cid) {
  // 未声明读值 undefined → || 0（#13）；EX 全零（零指令空转）时整段静默
  const ex = Array.from(
    { length: 6 },
    (_, i) => EraChara.get(cid).ex.get(i) || 0,
  );
  const parts = [];
  // EX:0：阴茎（TALENT:121 扶她 / 122 男人）或阴蒂
  if (ex[0] > 0) {
    const organ =
      EraChara.get(cid).talent.get(122) || EraChara.get(cid).talent.get(121)
        ? '阴茎'
        : '阴蒂';
    parts.push(`[${organ}绝顶：${ex[0]}次]\u00A0\u00A0`);
  }
  // EX:1 私处
  if (ex[1] > 0) {
    parts.push(`[私处绝顶：${ex[1]}次]\u00A0\u00A0`);
  }
  // EX:2 肛门
  if (ex[2] > 0) {
    parts.push(`[肛门绝顶：${ex[2]}次]\u00A0\u00A0`);
  }
  // EX:3 乳房
  if (ex[3] > 0) {
    parts.push(`[乳房绝顶：${ex[3]}次]\u00A0\u00A0`);
  }
  // EX:4（%CSTR:7% = 癖好名，未落表读空）
  if (ex[4] > 0) {
    parts.push(
      `[${EraChara.get(cid).cstr.get(7) ?? ''}绝顶：${ex[4]}次]\u00A0\u00A0`,
    );
  }
  // EX:5：阴茎侧「射精（喷乳）」（TALENT:130 母乳体质）/「射精」，
  // 否则「喷乳」
  if (ex[5] > 0) {
    if (
      EraChara.get(cid).talent.get(122) ||
      EraChara.get(cid).talent.get(121)
    ) {
      parts.push(
        EraChara.get(cid).talent.get(130)
          ? `[射精(喷乳)：${ex[5]}次]\u00A0\u00A0`
          : `[射精：${ex[5]}次]\u00A0\u00A0`,
      );
    } else {
      parts.push(`[喷乳：${ex[5]}次]\u00A0\u00A0`);
    }
  }
  if (parts.length > 0) {
    // SIF EX 任一非零 → 拼行输出（各段尾自带双空格，逐字一致，比对归 #48）
    era.print(parts.join(''));
  }
}

// SHOW_STATUS 的 MAXBASE 修正段：射精槽（BASE:2）上限缺省
// 10000、早泄（TALENT:133）压到 5000；三处（目标/主人/助手）条件各有微差
// （助手档是 ELSEIF MAXBASE:2 != 0 && TALENT:133，与另两处的 != 5000 不同，
// 三处检查的写法差异是既有行为）
function fix_maxbase(cid, assi_variant = false) {
  const gauge = EraChara.get(cid).maxbase.get(2) || 0;
  if (gauge === 0) {
    EraChara.get(cid).maxbase.set(2, 10000);
  } else if (
    (assi_variant || gauge !== 5000) &&
    EraChara.get(cid).talent.get(133)
  ) {
    EraChara.get(cid).maxbase.set(2, 5000);
  }
}

/**
 * SHOW_STATUS 的绘制内容（直线段，只输出、不清屏——换屏归调用方）。
 * @param {number} target 调教目标角色 ID
 */
async function draw_status_screen(target) {
  // DRAWLINE
  era.drawLine();
  // {DAY+1}日 (午前/午后)（TIME：0=午前）
  era.print(
    `${era_flag.day_count + 1}日${era_flag.time === 0 ? '(午前)' : '(午后)'}`,
  );

  // %SAVESTR:TARGET% 调教中   调教者:（助手调教=粉色助手名+（助手），
  // 否则浅蓝的主人姓名；无助手参与时再补「  助手:名」；行尾三个空格保留）
  const header = [
    { content: `${chara_callname(target)} 调教中\u00A0\u00A0\u00A0调教者:` },
  ];
  if (era_flag.assiplay !== 0) {
    // SETCOLOR 0xFF1493 → #ff1493（片段 color 直通渲染层，CSS 色串）
    header.push({ content: chara_callname(era_flag.assi), color: '#ff1493' });
    header.push({ content: ' (助手)' });
  } else {
    // SETCOLOR 0x87CEFA → #87cefa；PRINTS NAME:MASTER（姓名 = callname:-2）
    header.push({ content: chara_name(0), color: '#87cefa' });
  }
  if (era_flag.assi > 0 && era_flag.assiplay === 0) {
    header.push({
      content: `\u00A0\u00A0助手:${chara_callname(era_flag.assi)}`,
    });
  }
  header.push({ content: '   ' }); // PRINT（行尾三空格）
  era.print(header);

  // show_equip_2 —— 调教装备显示（#390 真身：九个位一次铺完，
  // 原先逐族点亮的临时实现随之作废）
  show_equip_2(target);
  // life_bar / vital_bar（#212 真身，ere/page/components/chara-bars.js）
  life_bar(target);
  vital_bar(target);

  // 調教時ステータス画面に服装表示を捻じ込んでみた：PRINT 【 /
  // 服装显示行：PRINT 【 / clothtype_text / PRINT 】三段拼一行、PRINTL（空）收行；
  // ere 合成一次 print（#215 真身：ere/utils/clothtype-utils.js；FLAG:37
  // 着衣模式的检查在 clothtype_text 内部，关闭时显示全裸——状态屏恒出
  // 【】行）
  era.print(`【${clothtype_text(target)}】`);

  // 绝顶计数（直线段，保留实现）
  print_ex_counters(target);

  // PRINT_PALAM TARGET 的移植（参数条——指令菜单之外
  // 玩家唯一的反馈，工单报出保留）
  print_palam(target);

  // MAXBASE 修正（目标/主人/助手三处；助手档条件差异见函数头）
  fix_maxbase(target);
  fix_maxbase(0);
  if (era_flag.assi >= 0) {
    fix_maxbase(era_flag.assi, true);
  }

  // 射精/母乳/触手槽条段（#212 实现）。检查素质：121 扶她/
  // 122 男人（阴茎侧）、130 母乳体质、135 未熟。三处射精检查的 135 分支
  // 写法各异，逐处保留：
  //   - 主人：(TALENT:135 || (TALENT:135 && BASE:2 >= 2000)) == 0
  //     经布尔化简（A || A&&B ≡ A）恒等于 !TALENT:135——主人独缺
  //     「≥2000 也放行」分支；
  //   - 助手/目标：TALENT:135 == 0 || (TALENT:135 &&
  //     BASE:2 >= 2000)——有 ≥2000 分支。
  // 名字后的全角对齐衬垫（STRLENSU < 4 补全角空格）是字符条排版，progress
  // 格不镜像（见 chara-bars.js 文件头）。SETCOLOR 的名字着色（主人浅蓝/
  // 助手粉）为纯表现，不移植（与头行着色同类的有意偏离）。
  // TEQUIP:35/36/37 缀「避孕套使用中」——注意省略角色位的 tequip 地址恒指
  // TARGET（不是各段自己的角色），三段读的都是 tequip:TARGET:3x（#212
  // 返工修正：首版写成二段 tequip:3x，读回的是「角色 3x 的整行对象」/
  // undefined——避孕套恒显或恒不显，见返工报告）。

  // 射精（主人）：TARGET != MASTER（自调教不显示）
  if (
    (EraChara.get(0).talent.get(121) || EraChara.get(0).talent.get(122)) &&
    !EraChara.get(0).talent.get(135) &&
    target !== 0
  ) {
    print_base_bar(
      `射精（${chara_name(0)}）`,
      EraChara.get(0).base.get(2) || 0,
      EraChara.get(0).maxbase.get(2) || 0,
      {
        suffix: EraChara.get(target).tequip.get(35) ? '避孕套使用中' : '',
      },
    );
  }

  // 射精（助手）：仅助手调教时（IF ASSIPLAY）
  if (
    era_flag.assiplay !== 0 &&
    (EraChara.get(era_flag.assi).talent.get(121) ||
      EraChara.get(era_flag.assi).talent.get(122)) &&
    (!EraChara.get(era_flag.assi).talent.get(135) ||
      (EraChara.get(era_flag.assi).base.get(2) || 0) >= 2000)
  ) {
    print_base_bar(
      `射精（${chara_callname(era_flag.assi)}）`,
      EraChara.get(era_flag.assi).base.get(2) || 0,
      EraChara.get(era_flag.assi).maxbase.get(2) || 0,
      { suffix: EraChara.get(target).tequip.get(36) ? '避孕套使用中' : '' },
    );
  }

  // 射精（目标）
  if (
    (EraChara.get(target).talent.get(121) ||
      EraChara.get(target).talent.get(122)) &&
    (!EraChara.get(target).talent.get(135) ||
      (EraChara.get(target).base.get(2) || 0) >= 2000)
  ) {
    print_base_bar(
      `射精（${chara_callname(target)}）`,
      EraChara.get(target).base.get(2) || 0,
      EraChara.get(target).maxbase.get(2) || 0,
      { suffix: EraChara.get(target).tequip.get(37) ? '避孕套使用中' : '' },
    );
  }

  // 母乳（主人，TALENT:130 母乳体质）：MAXBASE:3 缺省补 10000
  if (EraChara.get(0).talent.get(130)) {
    if (!(EraChara.get(0).maxbase.get(3) > 0)) {
      EraChara.get(0).maxbase.set(3, 10000);
    }
    print_base_bar(
      `母乳（${chara_callname(0)}）`,
      EraChara.get(0).base.get(3) || 0,
      EraChara.get(0).maxbase.get(3) || 0,
    );
  }

  // 母乳（助手）：检查 IF ASSI > 0（注意与射精段的 ASSI >= 0 不同，
  // 两处检查写法不一致是既有行为）
  if (era_flag.assi > 0 && EraChara.get(era_flag.assi).talent.get(130)) {
    if (!(EraChara.get(era_flag.assi).maxbase.get(3) > 0)) {
      EraChara.get(era_flag.assi).maxbase.set(3, 10000);
    }
    print_base_bar(
      `母乳（${chara_callname(era_flag.assi)}）`,
      EraChara.get(era_flag.assi).base.get(3) || 0,
      EraChara.get(era_flag.assi).maxbase.get(3) || 0,
    );
  }

  // 母乳（目标）
  if (EraChara.get(target).talent.get(130)) {
    if (!(EraChara.get(target).maxbase.get(3) > 0)) {
      EraChara.get(target).maxbase.set(3, 10000);
    }
    print_base_bar(
      `母乳（${chara_callname(target)}）`,
      EraChara.get(target).base.get(3) || 0,
      EraChara.get(target).maxbase.get(3) || 0,
    );
  }

  // 射精（犬）（TEQUIP:89 兽奸 PLAY）：BASE:MASTER:4 槽，缺省补 10000
  if (EraChara.get(target).tequip.get(89)) {
    if (!(EraChara.get(0).maxbase.get(4) > 0)) {
      EraChara.get(0).maxbase.set(4, 10000);
    }
    print_base_bar(
      '射精（犬）',
      EraChara.get(0).base.get(4) || 0,
      EraChara.get(0).maxbase.get(4) || 0,
    );
  }

  // 射精（触手）（TEQUIP:90）
  if (EraChara.get(target).tequip.get(90)) {
    if (!(EraChara.get(0).maxbase.get(4) > 0)) {
      EraChara.get(0).maxbase.set(4, 10000);
    }
    print_base_bar(
      '射精（触手）',
      EraChara.get(0).base.get(4) || 0,
      EraChara.get(0).maxbase.get(4) || 0,
    );
  }

  // 射精（死斗场・怪物）（TEQUIP:55）
  if (EraChara.get(target).tequip.get(55)) {
    if (!(EraChara.get(0).maxbase.get(4) > 0)) {
      EraChara.get(0).maxbase.set(4, 10000);
    }
    print_base_bar(
      '射精（死斗场・怪物）',
      EraChara.get(0).base.get(4) || 0,
      EraChara.get(0).maxbase.get(4) || 0,
    );
  }

  // show_equip_1 —— 使用中道具一览（#390 真身）
  show_equip_1(target);
}

/**
 * 调教状态画面（旧引擎 SHOW_STATUS 的原处理器）：调教回合循环每轮直接调用
 * （#853）——只有一个调用者，链上没有第二个处理器可排。
 */
async function handle_show_status() {
  // 每轮换屏（ADR-0009）：回到指令菜单是一屏的开始，整屏清空后绘制
  // 状态画面。上一次菜单选择之后的结算展示、口上叙述必须已经被玩家按键
  // 确认过——缺等键的路径由测试夹具的未读输出检查（unread_output_clears）
  // 报出，并在那段输出的末尾补等键；换屏入口里不补——菜单输入的回显
  // 本身就算一次新输出，入口里等键会让每次菜单选择后都多一次按键。
  await change_screen();
  await draw_status_screen(era_flag.target);
}

module.exports = {
  handle_show_status,
  palam_level,
  print_palam,
};
