// 变异条目表切片：ere/page/（画面与交互组件）。
// 字段与运行方式见 tools/mutation-check.mjs 头注释。desc 里的 M 编号不人工
// 分配，只作引用基准，但全表必须唯一（#295；M117 曾被两票撞号，已改正）
// ——重号由 gate_shape 随 --verify 秒级核对。
/** 本分片条数（门 1）：增删条目必须同步改它，理由见 tools/mutation-check.mjs 头注 */
export const COUNT = 613; // #949 +3（M18253–M18255：三张记账表的记账额改错、USE_ITEMS 里多一个无数据序号——道具 32/33 的对账） // #873 +5（M17902–M17906：不可选项的 disabled 化；-2：M12316/M12317 的灰字行随 disabled 化消失）  // #873 +2（M17900/M17901：按钮编号常量的值域守卫） // #867 净 +9（-8：BOUGHT 切屏作废的 M7891/M7892/M8113/M8114/M8115/M11971/M11972/M11973；+17：M17600–M17616 商店循环与确认后付款） // #852 +1（M17330：[109] 出兵路径里的 ENDING_1 回标题转场经菜单项上抛）；#866 +6（M17250–M17255：菜单项表的可用性条件被删、入口串到邻项的处理函数、绘制不再读表的可用性、动态正文不解析、多一处存档写点）；被 #866 搬到 page-main-menu.js 的 24 条改挂新写法，条数不变 // #868 +17（M16700–M16715：存读档列表的网格行、空槽 disabled 的两侧、行内删除与快捷键区间、备注不再补位/不再改游戏状态） // #870 +8（M16450-M16457：横幅/页脚/设置页与侵略页顶栏改用引擎排版）；#848 +1（M16250：标题页手工 addCharacter(0) 回潮）；界面流程缺陷 +5（M15300–M15304：奸商代理投放前的检查与犒赏播报的等键）；#789 +4（M13701/M13702/M13704/M13705：两版出口同源与各自的未知编号缺省）；#739 +2（M14557/M14558：p_c 的表内编号判断——删除/取反），M705 改挂新写法；#836 -2（删 M14557/M14558：指令名改由常量提供，p_c 不再读名字表，表内判断不存在）；M56/M705/M14335 改挂常量写法；#724 返工收口：+M14514/M14515/M14517/M14518/M14520/M14522（换屏前等键），恢复 M10749/M10750，删 M14455（与 M143 重复）；此前 +36（M14450–M14485，#724 子页面换屏）净 -2（删 M10749/M10750 有误后复原）（删 M10749/M10750：sengen_video 投放支的分支内等键，随回菜单换屏确认等键收口而不可观察）；#724 删 5（M137–M140、M152——screen-block.js 随画面组件删除；M141/M142 的 tests 改指 menu-button，M143 随 show_shop 直调 draw_main_menu 改写）；#723 改写 M143（主菜单换屏调用删除——tests 与 must_mention 随新行为）、删 M144（基准点不再被读，单例变异守不到行为）；#722 净 -3 +1（+M14370：调教每轮换屏调用；删 M150/M151/M154——重绘分支、EVENTTRAIN 重建与 EVENTCOM 探针随换屏方案消失）； // #721 +3（M14352-M14354：换屏入口——不清屏、只清一行、补等键）； // #717 +11（M14330-M14339/M14344：主菜单指令面板与入口行、调教方格与子菜单、能力值提升、道具商店的多列排版）； // #710 净 0（+1 M14241：page-shop-labo 的「不生成」退回纯文本；-1 M8401：SELECT_YES_NO 放行多一个输入随按钮化不可观察）；#702 起 +2（M14153/M14154：装备品页码不补位写法的回归检查，含旧单补位与双补位两种偏法）；#685 -5（M565/M566/M570/M12297/M13209 随 page-dungeon-setup.js 删除）；#652 净 +4（-14 删反向/失效：M232、M564、M8737（chara-info-show）、M8719（chara-info-show）、M10853/10854/10855（use_exflag 分派删除）、M10856、M10861（kyoten 分支空转后实参表不可观测）、M10864/10865/10866、M11490、M12200、M12202、M12203（两条分发同源后不可观测）；M12201 改挂新代码写法；+18 新回归检查 M13200-M13217）
// 跳过、设施名表、近卫护卫条件、怪物行对齐）+4（返工轮 M11490-M11493：护卫名单的 X == 10 条件、
// 编号宽度、ENEMY_EXIST2 首行空行、末尾无参 PRINTW 的空行）；#542 起 +6（M11313/M11314 page-config 的 [26]/[28] 提示、
// M11320/M11321 page-shop 的 999 提示与存根名单、M11328 page-chara-info 的 [20]
// 快捷键、M11329 page-config 的提示检索键——由 test/page-config.test.js、
// test/page-shop.test.js 与 test/page-chara-info.test.js 守护）；此前 380，其中 #396 起 +12（M8104-M8115 段，page-shop-trap.js 与 page-shop.js 接入）
// #397 起 +56（M8381-M8436，page-life-list / page-ability-up / page-intercept / page-tailor）
// #468 起 +14（M9709-M9722，post_conquest_menu() 菜单渲染与派发）；返工第一轮
// 再 +5（M9723-M9727，[1001] 存根、状态条数值列、天神宫优先级、越界检查、
// 水晶球分子分母）
// #463 起 +9（M10200-M10208，page-config.js 全量新增）
// #469 起 +17（M10100-M10115、M10124，page-campaign.js / page-campaign-1.js：
// 招募/派遣校验链、select_campaign 的范围检查与深度重置、战役 1 的四张映射表、
// 剧情 5 档收尾行）
// #494 起 +1（M10125，page-campaign.js：招募分支把 char_make_inport 注入
// rand_chara_make，在开局与战役两条路径上都会跑）
// #502 起 +18（M10726-M10743，page-invasion.js：MEDAL_BONUS
// 十一档与提示、sengen_video 的定宽/检查/入账/成败条件与 [2][3][4] 三档的
// 金额与封顶、SENGEN_VIDEO_BONUS 的两档随机序列与系数；M10742/M10743 是
// 「十处自查」发现的上界缺口补钉）
// #503 起 +38（M10752-M10789，page-invasion.js 的出兵路线 [0] 怪物出兵与
// [3] 勇者掠夺：战力累加与系数、怪物减半、威望失败早退、两条结果段的金额/
// 封顶/经验/善恶值、掠夺的五条派遣条件、翻页游标与页窗、invasion_event
// 的 RAND:10 真分发与两分支检查；无法用变异守住的引擎死路径（越界/选中不合法
// 分支、列表未渲染值）在测试与源码注释里逐条登记，不入本表——不可达分支
// 没有能失败的红）
// #504 起 +60（M10790-M10849，page-invasion.js 的 [2] 勇者出兵、invasion_event
// 的 seiei 战斗体 / inv_death_check / fort / challenge 两分支：回合数与超时线、
// 两处档位除数的不对称、会心与倍率、四条退场条件的阈值与退场状态、[2] 的
// 三分之一消耗与结果段金额/经验/善恶值/抓捕、fort 的三路线各档条件与减员
// 比例、challenge 的位域检查/开挂档/人数上限/三选项分支）
// #505 起 +25（M10850-M10874，page-invasion.js 的地区续接与地区泛化：
// CAMPAIGN_REGIONS 的 AREA/SINDO/标签/凌辱地区号/KYOTEN 实参五组表项、
// 累加写侧与读点表选择、[0] 已征服分支漏列 101、结果段的地区名与进度条表、
// 魔力结果段的已征服封顶与条件（含条件写死字面量）、征服后菜单传参与出货
// 流程默认地区、kyoten_event 三分支的命中条件/不推进状态字/精灵分支检查、
// [2] 与 [0] 两处凌辱地区号）
// #521 返工起 +1（M11100，page-campaign.js：招募上限 >80 的差一边界——验收
// 抽样发现 >79 放行，两条边界用例夹住 80/81 两个方向）
// #515 起 +1（M11110，page-shop.js：存根名单退回旧状态——#397 已接
// 真身的 INTERCEPT/ABILITY_UP/TAILOR_MAIN 重新列入时，名单的 deepEqual
// 固定断言必须红）
// 合并态（#505 与 #521 并集）实测 373，取 `import('./tools/mutations/page.mjs')
// .then(m => m.default.length)` 的数——两侧都不含对方的条目，故不是任一单侧的
// 数、也不在两侧声明上相加；#515 在其上实测 374；#530 起 +3（M11204-M11206，
// page-chara-info-show.js 的献祭选项与 [100] 返回）实测 377；#538 起 +3
// （M11260-M11262，post_conquest_menu() 两个检查的边界各挪一格——越界检查的
// 上下界与 [5] 拒收的 route_33 上界）实测 380
//；#547 起 +25（M11550-M11574，page-config-age.js 的 CONFIG_AGE_SETTING/RACE_CONFIG 全量与 page-config.js 的 [15]/[27]/[29]/[30]/状态文案/存根名单——由 test/page-config-age.test.js 与 test/page-config.test.js 守护）；返工轮 +5（M11584-M11588：网格门/[101] 清值/空行/全角空格——验收 6 条中的 1、2、5、6）
// #612 起 +19（M12296-M12317：按钮正文补回「- 」分隔符——补回点被改回时
// 对应的 rendered 断言必须红；返工轮 M12307-M12315 补的是数据表驱动的七个调用点
// （五张表 ＋ 戒指页/武器页两个持有行）、苏生名单，以及反向那条——部位菜单误加
// 「- 」也必须红；M12316/M12317 是两处灰字行的假编号前缀「[---] - 」）

export default [
  {
    desc: 'M3 999 出口：USERCOM 不再发起 AFTERTRAIN 转场',
    file: 'ere/page/page-usercom.js',
    find: '  if (result === TRAIN_END_KEY) {\n    // 调教结束 → BEGIN AFTERTRAIN 转场：返回目标状态（回合循环提交），其后不再执行\n    return begin(STATE.AFTERTRAIN);\n  }',
    replace: `  if (result === TRAIN_END_KEY) {
    // 变异：不发起转场
    return;
  }`,
    tests: ['train-loop', 'page-usercom'],
    must_mention: '端到端',
  },
  {
    desc: 'M8 select_target 取消：999 返回 1（假选中）',
    file: 'ere/page/page-select-target.js',
    find: '    if (result === BACK_KEY) {\n      // 返回 → 0\n      return 0;\n    }',
    replace: `    if (result === BACK_KEY) {
      // 变异：返回 1
      return 1;
    }`,
    tests: ['page-select-target', 'page-shop'],
    must_mention: '取消',
  },
  {
    desc: 'M9 SELECT_TARGET 选中：漏写 FLAG:1（前回调教目标）',
    file: 'ere/page/page-select-target.js',
    find: '      era_flag.target = result;\n      era_flag.last_train_target = result;\n      return 1;',
    replace: '      era_flag.target = result;\n      return 1;',
    tests: ['page-select-target'],
    must_mention: 'FLAG:1',
  },
  {
    desc: 'M10 is_trainable：删掉占用条件（CFLAG:x:1）',
    file: 'ere/page/page-select-target.js',
    find: '  // 占用中（CFLAG:x:1 != 0）→ 2\n  if ((EraChara.get(cid).cflag.get(1) || 0) !== 0) {\n    return 2;\n  }',
    replace: '  // 变异：删掉占用条件',
    tests: ['page-select-target'],
    must_mention: 'is_trainable',
  },
  {
    desc: 'M11 PRINT_PALAM 百分比：满刻度改用当前等级阈值（而非下一级）',
    file: 'ere/page/page-train.js',
    find: '    const next_threshold = PALAMLV[level + 1];',
    replace: '    const next_threshold = PALAMLV[level];',
    tests: ['page-train'],
    must_mention: '手算基线',
  },
  {
    desc: 'M12 PRINT_PALAM 条后数值丢失（outContent 空——语义值载体没了，比对未解释）',
    file: 'ere/page/page-train.js',
    find: '      outContent: pad_left(String(value), PALAM_VALUE_WIDTH),',
    replace: "      outContent: '', // 变异：数值丢失",
    tests: ['page-train'],
    must_mention: '条后数值',
  },
  {
    desc: 'M16 select_target 翻页：开窗条件边界错一格（下界改开区间）',
    file: 'ere/page/page-select-target.js',
    // #395 起 show_list_assistable 复制了同一条件表达式，find 收窄到
    // trainable.forEach 起始的整段（含注释行）以恰中一处
    find: '  trainable.forEach((cid, index) => {\n    // 显示窗口按可训练序号开（修正按角色号开窗的错位，见文件头）\n    if (index >= no_page * num_page && index < (no_page + 1) * num_page) {',
    replace:
      '  trainable.forEach((cid, index) => {\n    // 显示窗口按可训练序号开（修正按角色号开窗的错位，见文件头）\n    if (index > no_page * num_page && index < (no_page + 1) * num_page) {',
    tests: ['page-select-target'],
    must_mention: '翻页',
  },
  {
    desc: 'M18 100 分支检查：育儿室条件取反（10 改 11，检查永不成立）',
    file: 'ere/page/page-main-menu.js',
    find: '  if ((EraChara.get(0).cflag.get(1) || 0) === 10) {',
    replace: '  if ((EraChara.get(0).cflag.get(1) || 0) === 11) {',
    tests: ['page-shop'],
    must_mention: '育儿室',
  },
  {
    desc: 'M35 show_juel 数值格的列宽 2 改成 1（六位以上的数字溢出格子）',
    file: 'ere/utils/text-grid.js',
    find: 'const VALUE_WIDTH = 2;',
    replace: 'const VALUE_WIDTH = 1;',
    tests: ['juel-check'],
    must_mention: '名字 3 + 数值 2（右对齐）+ 间距 1 逐项重复',
  },
  {
    desc: 'M36 等级行公式：本级需求 lv*10+10 改 lv*10+5',
    file: 'ere/system/train/info-exp-screen.js',
    find: '    // 其余\n    need = lv * 10 + 10;',
    replace: '    // 其余\n    need = lv * 10 + 5;',
    tests: ['juel-check'],
    must_mention: '本级经验：0/20',
  },
  {
    desc: 'M56 指令按钮渲染删掉（#214 起目标 = 内建分支：位 34 关的静态名按钮——e2e 与单测都走它）',
    file: 'ere/page/page-usercom.js',
    find: '    usable.map((id) => [com_index(id), train_command_name(id)]),',
    replace: '    // 变异：按钮渲染删除',
    tests: ['source-check', 'page-usercom'],
    must_mention: '端到端',
  },
  {
    desc: 'M109 标题新游戏漏盖版本戳（init_portcflag 调用删除）',
    file: 'ere/page/page-title.js',
    find: `      // 移植版自建（issue #67）：给刚加入的角色盖移植数据版本戳
      // （portcflag 扩展表，每个加入点 addCharacter 之后都调它）
      init_portcflag(0);`,
    replace: '      // 变异：portcflag 版本戳不盖',
    tests: ['page-title'],
    must_mention: 'portcflag:0:0',
  },
  {
    desc: 'M116 标题音乐播错曲（TFM-003A_17 → 据点2）',
    file: 'ere/page/page-title.js',
    find: "    era.playMusic('TFM-003A_17.mp3', { loop: true });",
    replace: "    era.playMusic('据点2.mp3', { loop: true });",
    tests: ['page-title'],
    must_mention: 'TFM-003A_17',
  },
  {
    desc: 'M117 标题音乐丢循环（{loop:true} → {}——标题曲应循环播放）',
    file: 'ere/page/page-title.js',
    find: "    era.playMusic('TFM-003A_17.mp3', { loop: true });",
    replace: "    era.playMusic('TFM-003A_17.mp3', {});",
    tests: ['page-title'],
    must_mention: '（循环）',
  },
  {
    desc: 'M118 主菜单 BGM 检查删掉（开关恒真，新档也播）',
    file: 'ere/page/page-main-menu.js',
    find: `  if (era_audio.bgm_enabled === 1) {
    era.playMusic('据点2.mp3', { loop: true });
  }`,
    replace: `  era.playMusic('据点2.mp3', { loop: true });`,
    tests: ['page-main-menu'],
    must_mention: '新档默认',
  },
  {
    desc: 'M121 标题图检查删掉（资源未启用也硬输出图片行）',
    file: 'ere/page/page-title.js',
    find: `  if (era.checkImage('TITLE')) {
    era.printWholeImage('TITLE');
  }`,
    replace: "  era.printWholeImage('TITLE');",
    tests: ['page-title'],
    must_mention: '缺席时回退纯文本',
  },
  // M137–M140（画面组件的行数测量与重绘清行偏法）随 #724 删除：
  // screen-block.js 随画面组件删除，换屏方案的守卫由各页面的换屏调用条目承担

  {
    desc: 'M141 menu_button 删调暗色（未选中态与选中态同色）',
    file: 'ere/page/components/menu-button.js',
    find: '    ...(dim ? { color: MENU_BUTTON_DIM_COLOR } : {}),',
    replace: '    ...{},',
    tests: ['menu-button', 'page-main-menu'],
    must_mention: '调暗',
  },
  {
    desc: 'M142 menu_button 手写编号前缀（引擎 showAcc 自动拼——重复前缀，同 PR #30）',
    file: 'ere/page/components/menu-button.js',
    find: '    `▌${label}`,',
    replace: '    `[${accelerator}] ▌${label}`,',
    tests: ['menu-button', 'page-main-menu'],
    must_mention: '编号前缀',
  },
  {
    desc: 'M143 主菜单去掉换屏调用（回纯追加——屏幕随轮数增长，过天链残留不再清）',
    file: 'ere/page/page-shop.js',
    // #723 起主菜单每一屏开始时换屏（change_screen）+ #724 起直接调
    // draw_main_menu（画面组件已删）；本条守「换屏调用不得删」——删掉后
    // 端到端的行数采样逐轮增长
    find: `  await change_screen();
  await draw_main_menu();`,
    replace: '  await draw_main_menu(); // 变异：换屏删除',
    tests: ['page-main-menu', 'main-menu-clear-e2e'],
    must_mention: '不涨屏',
  },
  // M144（菜单块提为模块级单例）随 #723 删除：主菜单改「换屏 + draw」后
  // 组件的基准点不再被读，单例与每次新建无行为差异，条目守不到任何东西
  //（变异只能以 strict-mode 的 ReferenceError 崩溃形式变红）——#722 删
  // M150/M151/M154 同款情形。

  // M152（旁路清行自校验）随 #724 删除：自校验在 screen-block.js 里，
  // 画面组件删除后目标代码消失

  {
    desc: 'M153 参数条逐格平铺（一次一格——Row 分组丢失，16 格占 16 行）',
    file: 'ere/page/page-train.js',
    find: `  for (let row = 0; row < cells.length; row += PALAM_COLUMNS) {
    era.printMultiColumns(cells.slice(row, row + PALAM_COLUMNS));
  }`,
    replace:
      '  cells.forEach((cell) => era.printMultiColumns([cell])); // 变异：逐格平铺',
    tests: ['page-train'],
    must_mention: '16 格原生进度条',
  },
  {
    desc: 'M155 barWidth 改 24（引擎缺省值——el-col-0 吞掉全部条后数值，验收实测的全绿假象）',
    file: 'ere/page/page-train.js',
    find: 'const PALAM_PROGRESS_BAR_WIDTH = 16;',
    replace: 'const PALAM_PROGRESS_BAR_WIDTH = 24; // 变异：吞数值列',
    tests: ['page-train'],
    must_mention: '条后数值列必须真实渲染',
  },
  {
    desc: 'M156 删掉 progress 的 config（吃引擎缺省 barWidth 24——同 M155）',
    file: 'ere/page/page-train.js',
    find: '      config: { barWidth: PALAM_PROGRESS_BAR_WIDTH },',
    replace: '      // 变异：config 删除，吃引擎缺省 24',
    tests: ['page-train'],
    must_mention: '条后数值列必须真实渲染',
  },
  {
    desc: 'M2101 出兵公式：气力 /25 改 /30',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '      sinkou = Math.floor(EraChara.get(0).base.willpower / 25);\n      EraChara.get(0).base.willpower = Math.floor(\n        EraChara.get(0).base.willpower / 2,\n      );\n      // 威望修正（失败档早退：PRINTW 侵攻失败 → RETURN 1）',
    replace:
      '      sinkou = Math.floor(EraChara.get(0).base.willpower / 30); // 变异：公式改坏\n      EraChara.get(0).base.willpower = Math.floor(\n        EraChara.get(0).base.willpower / 2,\n      );\n      // 威望修正（失败档早退：PRINTW 侵攻失败 → RETURN 1）',
    tests: ['page-invasion', 'event-ending-e2e'],
    must_mention: 'FLAG:81 += 10000/25',
  },
  {
    desc: 'M2102 气力减半删除（失败也照减）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '      sinkou = Math.floor(EraChara.get(0).base.willpower / 25);\n      EraChara.get(0).base.willpower = Math.floor(\n        EraChara.get(0).base.willpower / 2,\n      );\n      // 威望修正（失败档早退：PRINTW 侵攻失败 → RETURN 1）',
    replace:
      '      sinkou = Math.floor(EraChara.get(0).base.willpower / 25);\n      // 变异：不减半\n      // 威望修正（失败档早退：PRINTW 侵攻失败 → RETURN 1）',
    tests: ['page-invasion'],
    must_mention: 'BASE:0:1 减半',
  },
  {
    desc: 'M2103 威望 +2 删除（结算尾）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  era_exflag.prestige = era_exflag.prestige + 2; // EX_FLAG:99 += 2',
    replace: '  // 变异：威望不增',
    tests: ['page-invasion'],
    must_mention: 'EX_FLAG:99 += 2',
  },
  {
    desc: 'M2104 略受质疑折扣公式：(100+(p-60)*2) 改 (100+(p-60))',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '      sinkou: Math.floor((sinkou * (100 + (prestige - 60) * 2)) / 100),',
    replace:
      '      sinkou: Math.floor((sinkou * (100 + (prestige - 60))) / 100), // 变异',
    tests: ['page-invasion'],
    must_mention: '略受质疑）的侵攻度增量',
  },
  {
    desc: 'M2105 相安无事档偷偷打折（61-80 无修正）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: "    era.print('威望值是【相安无事】');\n    return { sinkou, failed: false };",
    replace:
      "    era.print('威望值是【相安无事】');\n    return { sinkou: Math.floor(sinkou / 4), failed: false }; // 变异",
    tests: ['page-invasion'],
    must_mention: '相安无事）的侵攻度增量',
  },
  {
    desc: 'M2106 广受爱戴加成公式：(100+(p-80)) 改 (100+(p-80)*2)',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '      sinkou: Math.floor((sinkou * (100 + (prestige - 80))) / 100),',
    replace:
      '      sinkou: Math.floor((sinkou * (100 + (prestige - 80) * 2)) / 100), // 变异',
    tests: ['page-invasion'],
    must_mention: '广受爱戴）的侵攻度增量',
  },
  {
    desc: 'M2107 侵攻度封顶阈值挪走（10000 改 99999）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  era_flag.set(region.area, Math.min(next, 10000)); // 封顶',
    replace:
      '  era_flag.set(region.area, Math.min(next, 99999)); // 变异：封顶失效',
    tests: ['page-invasion'],
    must_mention: '侵攻度封顶',
  },
  {
    desc: 'M2108 KYOTEN_EVENT 首档阈值 2000 改 3000（FLAG:93 状态机）',
    file: 'ere/system/invasion/invasion-kyoten.js',
    find: '  if (progress >= 2000 && stage === 0) return 1;',
    replace:
      '  if (progress >= 3000 && stage === 0) return 1; // 变异：阈值挪走',
    tests: ['page-invasion'],
    must_mention: '占领了村庄',
  },
  {
    desc: 'M2109 首次侵略传闻检查删掉（FLAG:AREA == 0 恒假）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  const progress = era_flag.get(area); // FLAG:AREA\n  // FLAG:AREA == 0：狂王组织精锐部队的传闻（PRINTFORMW → 等键）\n  if (progress === 0) {',
    replace:
      '  const progress = era_flag.get(area); // FLAG:AREA\n  // FLAG:AREA == 0：狂王组织精锐部队的传闻（PRINTFORMW → 等键）\n  if (progress === -1) { // 变异：恒假',
    tests: ['page-invasion'],
    must_mention: '精锐部队',
  },
  {
    desc: 'M2110 [999] 取消误报成功（返回 1 消耗回合）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '      if (result === DISPATCH_BACK_KEY) {\n        return 0;\n      }',
    replace:
      '      if (result === DISPATCH_BACK_KEY) {\n        return 1; // 变异：取消误报成功\n      }',
    tests: ['page-invasion'],
    must_mention: '零副作用',
  },
  {
    desc: 'M2111 魔王侵略经验丢失（EXP:0:80 += SINKOU/2 的写入删除）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  EraChara.get(0).exp.battle_exp += exp_gain; // EXP:0:80（魔王的侵略经验）',
    replace: '  // 变异：经验写入删除',
    tests: ['page-invasion'],
    must_mention: 'EXP:0:80 += SINKOU/2',
  },
  {
    desc: 'M2112 [109] 出兵成功不转场（TURNEND 转场删除）',
    file: 'ere/page/page-main-menu.js',
    find: `      const invaded = await invasion();
      if (is_state(invaded)) {
        return invaded;
      }
      if (invaded === 1) {
        return begin(STATE.TURNEND);
      }`,
    replace: '      await invasion(); // 变异：不转场',
    tests: ['page-invasion', 'page-shop'],
    must_mention: 'TURNEND',
  },
  {
    desc: 'M221 [109] 侵略按钮 accelerator 改坏（109 → 1090——入口在实机上不存在，同 #129）',
    file: 'ere/page/page-main-menu.js',
    find: `    id: 109,
    label: '侵略',`,
    replace: `    id: 1090, // 变异：accelerator 改坏
    label: '侵略',`,
    tests: ['page-main-menu'],
    must_mention: '侵略必须是按钮',
  },
  {
    desc: 'M2115 人间界结局条件删掉防重复半边（FLAG:82 == 0）',
    file: 'ere/system/invasion/invasion-check.js',
    find: `  if (
    era_flag.human_realm_invasion >= 10000 &&
    era_flag.human_realm_fallen === 0
  ) {`,
    replace: `  if (era_flag.human_realm_invasion >= 10000) { // 变异：删 FLAG:82 == 0 半边`,
    tests: ['page-ending'],
    must_mention: '横幅只出现一次',
  },
  {
    // #120 端到端的专属改动点：M196（删防重复半边）在端到端路径上不可观察——
    // FLAG:82 置 1 后 invasion() 开头的「地上征服后」分支（#118 取舍 4，
    // 有意登记的待办）挡住再次出兵，invasion_check 不再被调。端到端能守
    // 的是条件整支的存在：删掉后新档永远到不了 ENDING_1（循环不停止）
    desc: 'M220 人间界结局条件整支删除（#120 端到端：新档循环永不停止）',
    file: 'ere/system/invasion/invasion-check.js',
    find: "  // 人间界：FLAG:81 >= 10000 && FLAG:82 == 0 → ENDING_1\n  if (\n    era_flag.human_realm_invasion >= 10000 &&\n    era_flag.human_realm_fallen === 0\n  ) {\n    // 结局演出以转场目标离开（#852 起是返回值）：选「退出」时是回标题的\n    // TITLE，原样上抛——威望 +10 与 PRINTL 不再执行（这一局结束了）；选\n    // [0] 继续时演出返回 0，落到下面照常结算\n    const ended = await ending_1();\n    if (is_state(ended)) {\n      return ended;\n    }\n    era_exflag.prestige = era_exflag.prestige + 10; // EX_FLAG:99 += 10\n    era.print('声望+10'); // PRINTL\n    return;\n  }",
    replace: `  // 变异：人间界条件整支删除
  if (false) {
    return;
  }`,
    tests: ['event-ending-e2e'],
    must_mention: '仍未通关',
  },
  {
    desc: 'M2116 人间界结局门槛 10000 改 9999',
    file: 'ere/system/invasion/invasion-check.js',
    find: `    era_flag.human_realm_invasion >= 10000 &&
    era_flag.human_realm_fallen === 0`,
    replace: `    era_flag.human_realm_invasion >= 9999 && // 变异：门槛改坏
    era_flag.human_realm_fallen === 0`,
    tests: ['page-ending'],
    must_mention: '预置输入已耗尽',
  },
  {
    desc: 'M2117 精灵领域条件门槛改成恒真（FLAG:86）',
    file: 'ere/system/invasion/invasion-check.js',
    find: `    era_flag.elf_realm_invasion >= 10000 &&
    era_flag.elf_realm_conquered === 0`,
    replace: `    era_flag.elf_realm_invasion >= 0 && // 变异：门槛恒真
    era_flag.elf_realm_conquered === 0`,
    tests: ['page-ending'],
    // '空转零输出' 是断言消息，但门槛松开后 ending_3 会在断言执行前就
    // 因 char_gift 等待未预置的输入而炸穿，断言永远走不到——旧
    // must_mention 因此从未真正命中。真正专门测「五组门槛全未达标 → 零
    // 输出」这条条件（含精灵领域默认值 0）的用例是同名测试；改用它自己
    // 的名字做基准，跑该测试即会因这条条件被松开而红（#440 实测）。
    test_name: '五组全不满足',
    must_mention: '五组全不满足',
  },
  {
    desc: 'M223 LIST_DATA 高亮：删掉 LASTSAVE_NO 的浅绿',
    file: 'ere/page/page-save-load.js',
    find: "  if (i === era_flag.last_save_no) {\n    color = 'lightgreen';\n  }",
    replace: '  // 变异：删掉 LASTSAVE_NO 高亮',
    tests: ['page-save-load'],
    must_mention: '上次存档号高亮 LIGHTGREEN',
  },
  {
    desc: 'M224 覆盖确认整段跳过（存在槽不再问）',
    file: 'ere/page/page-save-load.js',
    find: "      if (has_valid_save(comment)) {\n        era.print('存档已经存在，确定要覆盖么？');",
    replace:
      "      if (false) {\n        // 变异：覆盖确认永不触发\n        era.print('存档已经存在，确定要覆盖么？');",
    tests: ['page-save-load'],
    must_mention: '取消时不得存档',
  },
  {
    desc: 'M225 故事命名截断放宽（32 → 33 字符）',
    file: 'ere/page/page-save-load.js',
    find: '\n    EraChara.get(0).cstr.set(99, name.substring(0, 32));',
    replace:
      '    EraChara.get(0).cstr.set(99,  name.substring(0, 33)); // 变异：上限改坏',
    tests: ['page-save-load'],
    must_mention: 'CSTR:MASTER:99 只存前 32 字符',
  },
  {
    desc: 'M226 存档界面翻页步长改坏（+20 → +19）',
    file: 'ere/page/page-save-load.js',
    find: '    } else if (result === PAGE_NEXT_KEY && pos + PAGE_LEN < 99) {\n      pos += PAGE_LEN;\n    } else if (result === NAME_STORY_KEY) {',
    replace:
      '    } else if (result === 102 && pos + PAGE_LEN < 99) {\n      pos += PAGE_LEN - 1; // 变异：步长改坏\n    } else if (result === 200) {',
    tests: ['page-save-load'],
    must_mention: '翻页往返后回到首页起点 0',
  },
  {
    desc: 'M227 删除存档：rmData 调用移除',
    file: 'ere/page/page-save-load.js',
    find: '    await era.rmData(slot);',
    replace: '    // 变异：删除调用移除',
    tests: ['page-save-load'],
    must_mention: '确认后必须调 era.rmData(5)',
  },
  {
    desc: 'M228 SAVEINFO 时段条件反转（TIME == 0 改 == 1）',
    file: 'ere/page/page-save-load.js',
    find: "  const day_half = era_flag.time === 0 ? '午前' : '午后';",
    replace:
      "  const day_half = era_flag.time === 1 ? '午前' : '午后'; // 变异：条件反转",
    tests: ['page-save-load'],
    must_mention: '字段之间只有分隔用的单空格',
  },
  {
    desc: 'M229 LASTSAVE_NO 压栈不滑动（ARRAYSHIFT 退化为只写 [0]）',
    file: 'ere/page/page-save-load.js',
    find: '  for (let i = 9; i > 0; i -= 1) {\n    era_flag.set(10019 + i, era_flag.get(10019 + i - 1) ?? -1);\n  }\n  era_flag.last_save_no = idx;',
    replace: '  // 变异：不滑动历史元素\n  era_flag.last_save_no = idx;',
    tests: ['page-save-load'],
    must_mention: '旧 [0] 移到 [1]',
  },
  {
    desc: 'M230 读档成功不写 LASTLOAD_NO',
    file: 'ere/page/page-save-load.js',
    find: `        era_flag.last_load_no = result;`,
    replace: `        // 变异：漏写 LASTLOAD_NO`,
    tests: ['page-save-load'],
    must_mention: 'LASTLOAD_NO = 本次槽号',
  },
  {
    desc: 'M231 EX_FLAG:2801 钳制阈值改坏（< 10 改 < 4）',
    file: 'ere/page/page-save-load.js',
    find: `        if (era_exflag.first_run_deadline < 10) {
          era_exflag.first_run_deadline = 10;
        }`,
    replace: `        if (era_exflag.first_run_deadline < 4) {
          era_exflag.first_run_deadline = 10;
        }`,
    tests: ['page-save-load'],
    must_mention: 'EX_FLAG:2801 < 10 → 10',
  },
  {
    desc: 'M233 存读档指针初始化被删（EVENTFIRST 不再写 -1，#136 返工——fillData 补 0 会冒充 0 号槽）',
    file: 'ere/event/event-first.js',
    find: '  for (let i = 10018; i <= 10028; i += 1) {\n    era_flag.set(i, -1);\n  }',
    replace: '  // 变异：11 槽初值写入被删',
    tests: ['event-first'],
    must_mention: '必须初始化为 -1',
  },
  {
    desc: 'M234 防撞号登记被删（Flag.yml 的 10018-10028 条目——下一张票无从知道槽被占，#136 返工）',
    file: 'yml/Flag.yml',
    find: `"上次读取存档":
  id: 10018
  name: "last_load_no"
  type: "number"`,
    replace: `# 变异：10018 条目被删`,
    tests: ['page-save-load'],
    must_mention: '未登记进 yml/Flag.yml',
  },
  {
    desc: 'M250 读档转场被拆（begin(next) 删——读档成功后回调用方，#136 实机撞出的无路缺陷，#137 核心）',
    file: 'ere/page/page-save-load.js',
    find: `        return begin(next);`,
    replace: `        // 变异：转场被拆，读档成功后照常返回调用方`,
    tests: ['page-save-load', 'page-title', 'page-shop'],
    must_mention: '读档成功必须以转场目标返回',
  },
  {
    desc: 'M251 主菜单 [200]/[300] 存读档按钮被拆（据点两处入口实机不可达，#136 勘误移交 #137 的缺口正主）',
    file: 'ere/page/page-main-menu.js',
    find: `    id: 200,
    label: '保存',
    run: () => save_game(),
  },
  {
    id: 300,
    label: '读取',
    run: () => load_game(),
  },`,
    replace: `    id: 200,
    place: 'hidden', // 变异：两枚按钮被拆，画不出来
    label: '保存',
    run: () => save_game(),
  },
  {
    id: 300,
    place: 'hidden', // 变异：两枚按钮被拆，画不出来
    label: '读取',
    run: () => load_game(),
  },`,
    tests: ['page-main-menu'],
    must_mention:
      '保存必须是按钮——没有 [200]，据点存档入口在实机上不存在（#137）',
  },
  {
    desc: 'M253 读档后仍执行 EVENTSHOP 链（skip_eventshop 开关被拆——读回来的在售状态被初始化覆盖，见 system-flow.md）',
    file: 'ere/page/page-shop.js',
    find: `  if (!skip_eventshop) {
    // EVENTSHOP 链（普通档是本文件的处理器；口上总开关的 #PRI 档在
    // kojo/kojo-system.js——#PRI 先跑，见 EVENTSHOP 注册处的说明）。
    // 链里的转场目标是返回值，忽略就等于丢掉它，故照例上抛
    const shop_pending = await emit(EVENT.SHOP);
    if (is_state(shop_pending)) {
      return shop_pending;
    }
  }`,
    replace: `  // 变异：跳过开关被拆，一律执行 EVENTSHOP 链
  const shop_pending = await emit(EVENT.SHOP);
  if (is_state(shop_pending)) {
    return shop_pending;
  }`,
    tests: ['page-shop'],
    must_mention: '读档后的进入路径不得执行 EVENTSHOP 链',
  },
  {
    desc: 'M256 读档钩子被拆（load_game 成功分支不再调读档钩子——钩子存在但从不被调用）',
    file: 'ere/page/page-save-load.js',
    find: `        const next = (await handle_load()) ?? STATE.SHOP_AFTER_LOAD;`,
    replace: `        const next = STATE.SHOP_AFTER_LOAD; // 变异：读档钩子从不被调用`,
    tests: ['page-save-load'],
    must_mention: '读档成功必须调读档钩子一次',
  },
  {
    desc: 'M257 SHOP_AFTER_LOAD 的状态映射指回 run_shop 原样（主循环进入也跑 EVENTSHOP）',
    file: 'ere/system/flow/main-loop.js',
    find: `  [STATE.SHOP_AFTER_LOAD]: () => run_shop({ skip_eventshop: true }),`,
    replace: `  [STATE.SHOP_AFTER_LOAD]: run_shop, // 变异：映射指回原样`,
    tests: ['page-shop'],
    must_mention: '经主循环进入 SHOP_AFTER_LOAD 同样不跑 EVENTSHOP 链',
  },
  {
    desc: 'M282 has_valid_save 的 FILE LOST 前缀分支被拆（丢失槽被当有效档可点——#147 点名的无钉住缺口）',
    file: 'ere/page/page-save-load.js',
    find: `function has_valid_save(comment) {
  return comment !== undefined && !comment.startsWith('(FILE LOST) ');
}`,
    replace: `function has_valid_save(comment) {
  return comment !== undefined; // 变异：FILE LOST 前缀分支被拆
}`,
    tests: ['page-save-load'],
    // 变异下先红的是备注格那条（FILE LOST 被当有效档 → 显示备注而不是 ----）
    must_mention: '丢失槽显示 ----',
  },
  {
    desc: 'M560 INFO2 陷阱写入漏判选中位图（SELECT_FLAG & COMPARE_BIT 改恒真，未选层也被写）',
    file: 'ere/page/page-dungeon-info2.js',
    find: `          for (let l = 0; l < 9; l += 1) {
            for (let c = 0; c < 3; c += 1) {
              if ((select_flag[c] & compare_bit) !== 0) {
                flag_set(l + c * 10 + 300, result === 0 ? -1 : result);
              }
            }
            compare_bit *= 2;
          }`,
    replace: `          for (let l = 0; l < 9; l += 1) {
            for (let c = 0; c < 3; c += 1) {
              // 变异：漏判选中位图，恒写
              flag_set(l + c * 10 + 300, result === 0 ? -1 : result);
            }
            compare_bit *= 2;
          }`,
    tests: ['page-dungeon-info'],
    must_mention: 'B 列不受单元选择影响',
  },
  {
    desc: 'M561 INFO2 设施批量改造的扣款删除（MONEY 与 EX_FLAG:4444 双减）',
    file: 'ere/page/page-dungeon-info2.js',
    find: `              era_flag.money -= 10000 * dialogue[1];
              era_exflag.legit_money -= 10000 * dialogue[1];`,
    replace: `              // 变异：不扣款`,
    tests: ['page-dungeon-info'],
    must_mention: 'MONEY 双扣 20000',
  },
  {
    desc: 'M562 INFO2 怪物迎击 toggle 的位换算改坏（FLAG:5 位 4 → 位 3）',
    file: 'ere/page/page-dungeon-info2.js',
    find: `    if (result === INTERCEPT_TOGGLE_KEY) {
      flag_set(5, flag_get(5) ^ 16);
    }`,
    replace: `    if (result === INTERCEPT_TOGGLE_KEY) {
      flag_set(5, flag_get(5) ^ 8); // 变异：位 3
    }`,
    tests: ['page-dungeon-info'],
    must_mention: '一次翻转置位 16',
  },
  {
    desc: 'M563 ENEMY_COMPARE 阶层比较方向反转（低层靠前 → 高层靠前）',
    file: 'ere/page/page-dungeon-info2.js',
    find: `  if (cflag_get(a, 501) !== cflag_get(b, 501)) {
    return cflag_get(a, 501) < cflag_get(b, 501) ? -1 : 1;
  }`,
    replace: `  if (cflag_get(a, 501) !== cflag_get(b, 501)) {
    return cflag_get(a, 501) > cflag_get(b, 501) ? -1 : 1; // 变异：方向反
  }`,
    tests: ['page-dungeon-info'],
    must_mention: '阶层 2 排在阶层 5 前',
  },
  {
    desc: 'M567 OVERVIEW「迷宫外」判定改坏（501 <= 1 且 502 == 0 → 502 条件删）',
    file: 'ere/page/page-main-menu.js',
    find: '        if (floor <= 1 && (EraChara.get(cid).cflag.get(502) || 0) === 0) {\n          temp[10] += 1;',
    replace:
      '        if (floor <= 1) {\n          // 变异：漏判攻略度 0\n          temp[10] += 1;',
    tests: ['page-dungeon-info'],
    must_mention: '迷宫外恰 1 人（勇者甲）',
  },
  {
    desc: 'M568 DRAW_DUNGEON_DAILY 威望上界钳制删除（EX_FLAG:99 >= 100 → 100）',
    file: 'ere/page/page-main-menu.js',
    find: `  if (era_exflag.prestige >= 100) {
    era_exflag.prestige = 100;
  }`,
    replace: `  // 变异：不钳上界`,
    tests: ['page-dungeon-info'],
    must_mention: 'EX_FLAG:99 钳到 100',
  },
  {
    desc: 'M569 主菜单 [102] 地下城按钮删除（实机可达性——#129 型缺口的防复发钉）',
    file: 'ere/page/page-main-menu.js',
    find: "    label: () => ((era_flag.map_2d_mode || 0) === 0 ? '地下城' : '场子'),",
    replace:
      "    place: 'hidden', // 变异：不渲染 [102] 按钮\n    label: () => ((era_flag.map_2d_mode || 0) === 0 ? '地下城' : '场子'),",
    tests: ['page-dungeon-info'],
    must_mention: '[102] 恰一枚',
  },

  // —— #212（J2 调教回合骨架）：M704-M712 ——
  {
    desc: 'M705 p_c 回落顺序倒置（指令别名抢在静态名前）',
    file: 'ere/page/page-usercom.js',
    find: '  let name = train_command_name(local);\n  // 静态名空 → 指令别名（read_train_name 现算）\n  if (name.length < 1) {\n    name = read_train_name(local);\n  }',
    replace: `  let name = read_train_name(local);
  if (name.length < 1) {
    name = train_command_name(local);
  } // 变异：回落顺序倒置`,
    tests: ['page-usercom'],
    must_mention: '静态名非空时不得读 TRAIN_NAME',
  },
  {
    desc: 'M706 p_c 第三级回落的全角空格改空串（非空占位语义丢）',
    file: 'ere/page/page-usercom.js',
    find: "  // 仍空 → 全角空格（占位非空串——显示宽度 ≥ 1）\n  if (name.length < 1) {\n    name = '　';\n  }",
    replace:
      "  // 变异：占位改空串\n  if (name.length < 1) {\n    name = '';\n  }",
    tests: ['page-usercom'],
    must_mention: '第三级回落必须落全角空格占位',
  },
  {
    desc: 'M707 LIFE_BAR 濒死阈值 <500 改 <0（濒死标永不出现）',
    file: 'ere/page/components/chara-bars.js',
    find: `  } else if (cur < 500) {
    suffix = '★濒死★';
  }`,
    replace: `  } else if (cur < 0) {
    suffix = '★濒死★';
  }`,
    tests: ['page-train'],
    must_mention: '★濒死★',
  },
  {
    desc: 'M708 VITAL_BAR 气力０条件 <=0 改 <0（0 值不标）',
    file: 'ere/page/components/chara-bars.js',
    find: `    suffix: cur <= 0 ? '★气力０★' : '',`,
    replace: `    suffix: cur < 0 ? '★气力０★' : '',`,
    tests: ['page-train'],
    must_mention: '★气力０★',
  },
  {
    desc: 'M709 主人射精档的 135 检查补上 >=2000 分支（三处检查差异抹平）',
    file: 'ere/page/page-train.js',
    find: '    (EraChara.get(0).talent.get(121) || EraChara.get(0).talent.get(122)) &&\n    !EraChara.get(0).talent.get(135) &&\n    target !== 0',
    replace:
      '    (EraChara.get(0).talent.get(121) || EraChara.get(0).talent.get(122)) &&\n    (!EraChara.get(0).talent.get(135) || (EraChara.get(0).base.get(2) || 0) >= 2000) &&\n    target !== 0',
    tests: ['page-train'],
    must_mention: '主人档 TALENT:135 置位即不显示',
  },
  {
    desc: 'M710 目标射精档的 135 >=2000 分支删（检查差异反向抹平）',
    file: 'ere/page/page-train.js',
    find: '\n    (EraChara.get(target).talent.get(121) ||\n      EraChara.get(target).talent.get(122)) &&\n    (!EraChara.get(target).talent.get(135) ||\n      (EraChara.get(target).base.get(2) || 0) >= 2000)',
    replace:
      '    (EraChara.get(target).talent.get(121) || EraChara.get(target).talent.get(122)) &&\n    !EraChara.get(target).talent.get(135)',
    tests: ['page-train'],
    must_mention: '135 置位但 BASE >= 2000 → 显示',
  },
  {
    desc: 'M711 母乳（目标）MAXBASE:3 缺省补 10000 删（缺省时的条件写入）',
    file: 'ere/page/page-train.js',
    find: '  if (EraChara.get(target).talent.get(130)) {\n    if (!(EraChara.get(target).maxbase.get(3) > 0)) {\n      EraChara.get(target).maxbase.set(3, 10000);\n    }',
    replace:
      '  if (EraChara.get(target).talent.get(130)) {\n    // 变异：MAXBASE:3 缺省不补',
    tests: ['page-train'],
    must_mention: '母乳条必须读 MAXBASE:3 的缺省补值',
  },
  {
    desc: 'M712 主人避孕套槽位 35 改 36（TEQUIP 位错）',
    file: 'ere/page/page-train.js',
    find: "      suffix: EraChara.get(target).tequip.get(35) ? '避孕套使用中' : '',",
    replace:
      "      suffix: EraChara.get(target).tequip.get(36) ? '避孕套使用中' : '',",
    tests: ['page-train'],
    must_mention: '(2500/10000)避孕套使用中',
  },
  {
    desc: 'M716 避孕套检查回退成二段（tequip:TARGET:35 → tequip:35——检查用例正中此处）',
    file: 'ere/page/page-train.js',
    find: "      suffix: EraChara.get(target).tequip.get(35) ? '避孕套使用中' : '',",
    replace: "      suffix: era.get('tequip:35') ? '避孕套使用中' : '',",
    tests: ['chara-table-addressing'],
    must_mention: '角色表二段寻址',
  },
  {
    desc: 'M713 主人档的 TARGET != MASTER 条件删（自调教双条）',
    file: 'ere/page/page-train.js',
    find: '    !EraChara.get(0).talent.get(135) &&\n    target !== 0',
    replace: '    !EraChara.get(0).talent.get(135) &&\n    true',
    tests: ['page-train'],
    must_mention: '恰一条',
  },
  {
    desc: 'M810 clothtype_text 的特别服装复合句删（穿戴着…的模样不拼）',
    file: 'ere/utils/clothtype-utils.js',
    find: '    out += `穿戴着${clothtype_special_text(cid)}的模样`;',
    replace: '    // 变异：特别服装句删',
    tests: ['cloth-func'],
    must_mention:
      'clothtype_text：着衣模式关 / 无基本服装 → 全裸；史莱姆特装；特别服装句',
  },
  {
    desc: 'M811 乳房外露条件删（breasts_exposed 恒假 → 一律上半身裸露）',
    file: 'ere/utils/clothtype-utils.js',
    find: `  return (
    talent(cid, 122) === 0 &&
    talent(cid, 116) === 0 &&
    (talent(cid, 109) === 0 || talent(cid, 132) === 0)
  );`,
    replace: '  return false; // 变异',
    tests: ['cloth-func'],
    must_mention: '乳房外露，穿着紧身衣＆裙甲的裙子',
  },
  {
    desc: 'M13701 页面版 clothtype_main2_text 的未知编号缺省错（「服」改空串）',
    file: 'ere/utils/clothtype-utils.js',
    find: "  return MAIN2_TABLE[main_type(cid)] ?? '服';",
    replace: "  return MAIN2_TABLE[main_type(cid)] ?? '';",
    tests: ['cloth-func'],
    must_mention: '页面版 main2 的未知编号缺省是「服」',
  },
  {
    desc: 'M13702 页面版 clothtype_special_text 的未知编号缺省错（空串改 ERROR）',
    file: 'ere/utils/clothtype-utils.js',
    find: "  return SPECIAL_TABLE[special_type(cid)] ?? '';",
    replace: "  return SPECIAL_TABLE[special_type(cid)] ?? 'ERROR';",
    tests: ['cloth-func'],
    must_mention: '页面版 special 的未知编号缺省是空串',
  },
  {
    desc: 'M13704 页面版自带一份分叉的上衣名表（与 GET 版共用的表被拆开）',
    file: 'ere/utils/clothtype-utils.js',
    find: `function clothtype_main2_text(cid) {
  return MAIN2_TABLE[main_type(cid)] ?? '服';
}`,
    replace: `function clothtype_main2_text(cid) {
  // 变异：页面自带一份分叉的拷贝
  return { ...MAIN2_TABLE, 191: '超小比基尼（变异）' }[main_type(cid)] ?? '服';
}`,
    tests: ['cloth-func'],
    must_mention: '两版出口必须同名',
  },
  {
    desc: 'M13705 页面版自带一份分叉的特别服装名表（与 GET 版共用的表被拆开）',
    file: 'ere/utils/clothtype-utils.js',
    find: `function clothtype_special_text(cid) {
  return SPECIAL_TABLE[special_type(cid)] ?? '';
}`,
    replace: `function clothtype_special_text(cid) {
  // 变异：页面自带一份分叉的拷贝
  return { ...SPECIAL_TABLE, 69: '尿布（变异）' }[special_type(cid)] ?? '';
}`,
    tests: ['cloth-func'],
    must_mention: '两版出口必须同名',
  },
  {
    desc: 'M812 SHOW_STATUS 的服装表示行删（【PRINT_CLOTHTYPE】段静默）',
    file: 'ere/page/page-train.js',
    find: '  era.print(`【${clothtype_text(target)}】`);',
    replace: '  // 变异：服装表示行删',
    tests: ['page-train'],
    must_mention: '服装表示行为【全裸】（着衣模式关）',
  },
  {
    desc: 'M7888 199 休息：FLAG:9 税金增量算错（+5 改 +4）',
    file: 'ere/page/page-main-menu.js',
    find: "      era.print('你专心于内政，稍作了休息……（税金+5%）');\n      era_flag.tax_surcharge += 5;",
    replace:
      "      era.print('你专心于内政，稍作了休息……（税金+5%）');\n      era_flag.tax_surcharge += 4; // 变异：税金少算 1",
    tests: ['page-shop'],
    must_mention: '199 休息：内联文本 + FLAG:9 += 5 + TURNEND 转场',
  },
  {
    desc: 'M7889 199 休息：TURNEND 转场删（回合推不动，这张工单的到站标记失守）',
    file: 'ere/page/page-main-menu.js',
    find: '      era_flag.tax_surcharge += 5;\n      return begin(STATE.TURNEND);',
    replace:
      '      era_flag.tax_surcharge += 5;\n      // 变异：TURNEND 转场删',
    tests: ['page-shop'],
    must_mention: '199 休息：内联文本 + FLAG:9 += 5 + TURNEND 转场',
  },
  {
    desc: 'M7890 107 购物：不进商店循环（入口变成空动作）',
    file: 'ere/page/page-main-menu.js',
    find: '    run: () => shop_loop(),',
    replace: '    run: () => {}, // 变异：不进商店',
    tests: ['page-shop', 'page-main-menu-items'],
    must_mention: '[107] 必须进道具商店',
  },
  // —— #867：道具店与陷阱店是独立循环，确认后才扣钱 ——
  // 三个键（退出 999 / 去陷阱店 998 / 回道具店 997）各钉一条，循环里的两处
  // clear_shop（画屏前清货架、离店时清货架）各一条，购买分派的上界两条。
  {
    desc: 'M17600 商店循环的退出键编号错（999 → 998：按 999 退不出商店）',
    file: 'ere/page/page-shop-loop.js',
    find: 'const EXIT_KEY = 999;',
    replace: 'const EXIT_KEY = 998; // 变异：退出键错号',
    tests: ['page-shop-loop'],
    must_mention: '预置输入已耗尽',
  },
  {
    desc: 'M17601 去陷阱店的键编号错（998 → 996：切不过去）',
    file: 'ere/page/page-shop-loop.js',
    find: 'const TO_TRAP_KEY = 998;',
    replace: 'const TO_TRAP_KEY = 996; // 变异：切店键错号',
    tests: ['page-shop-loop', 'page-shop'],
    must_mention: '输入不合法！请输入以下值之一',
  },
  {
    desc: 'M17602 回道具店的键编号错（997 → 996：切不回去）',
    file: 'ere/page/page-shop-loop.js',
    find: 'const TO_ITEM_KEY = 997;',
    replace: 'const TO_ITEM_KEY = 996; // 变异：切店键错号',
    tests: ['page-shop-loop'],
    must_mention: '道具店画了两次',
  },
  {
    desc: 'M17603 切店守卫漏判（只在陷阱店里才认 [998]）',
    file: 'ere/page/page-shop-loop.js',
    find: '  if (result === TO_TRAP_KEY && !in_trap_shop) {',
    replace:
      '  if (result === TO_TRAP_KEY && in_trap_shop) { // 变异：守卫取反',
    tests: ['page-shop-loop'],
    must_mention: '输入不合法！请输入以下值之一',
  },
  {
    desc: 'M17604 画屏前不清货架（上一家商店的在售位残留）',
    file: 'ere/page/page-shop-loop.js',
    find: `    clear_shop();
    if (in_trap_shop) {`,
    replace: `    if (in_trap_shop) { // 变异：画屏前不清货架`,
    tests: ['page-shop-loop'],
    must_mention: '画屏前清货架',
  },
  {
    desc: 'M17605 离店时不清货架（退出售位留在存档里）',
    file: 'ere/page/page-shop-loop.js',
    find: `  // 离店前清货架：下一轮进店由 saleitem_check 重新点亮
  clear_shop();`,
    replace: `  // 变异：离店不清货架`,
    tests: ['page-shop-loop'],
    must_mention: '画屏前清货架',
  },
  {
    desc: 'M17606 店内输入不派给购买（0-99 全部落空）',
    file: 'ere/page/page-shop-loop.js',
    find: '    if (result >= 0 && result < SHOP_ITEM_COUNT) {',
    replace: '    if (result < 0) { // 变异：购买分派失效',
    tests: ['page-shop-loop', 'shop-trap'],
    must_mention: 'MONEY -= 200',
  },
  {
    desc: 'M17607 可购编号的上界宽一格（< 100 → <= 100）',
    file: 'ere/page/page-shop-loop.js',
    find: '    if (result >= 0 && result < SHOP_ITEM_COUNT) {',
    replace:
      '    if (result >= 0 && result <= SHOP_ITEM_COUNT) { // 变异：上界宽一格',
    tests: ['page-shop-loop'],
    must_mention: '99 是最后一个可购编号',
  },
  {
    desc: 'M17608 买不起的商品不禁用（disabled 配置删）',
    file: 'ere/page/page-item-shop.js',
    find: '      price > era_flag.money ? { disabled: true } : undefined,',
    replace: '      undefined, // 变异：买不起也能点',
    tests: ['page-shop-loop'],
    must_mention: '买不起的 0 号不得出现在合法输入集里',
  },
  {
    desc: 'M17609 禁用条件的下界错一格（> 钱 → >= 钱：刚好够钱也点不动）',
    file: 'ere/page/page-item-shop.js',
    find: '      price > era_flag.money ? { disabled: true } : undefined,',
    replace:
      '      price >= era_flag.money ? { disabled: true } : undefined, // 变异：闭区间变开区间',
    tests: ['page-shop-loop'],
    must_mention: '钱恰好等于价格时买得起',
  },
  {
    desc: 'M17610 简单确认支在确认之前就扣钱（取消也扣了钱）',
    file: 'ere/page/page-item-shop.js',
    find: `  // 購入確認（0 好的 / 1 不要）。#572 起两项升格为按钮，白名单就是这两枚，`,
    replace: `  era_flag.money -= item_price(bought); // 变异：确认之前就扣钱
  // 購入確認（0 好的 / 1 不要）。#572 起两项升格为按钮，白名单就是这两枚，`,
    tests: ['item-shop', 'page-shop-loop'],
    must_mention: '取消不扣钱',
  },
  {
    desc: 'M17611 简单确认支先给货、后扣钱（顺序颠倒）',
    file: 'ere/page/page-item-shop.js',
    find: '  era_flag.money -= item_price(bought);\n  item_of(bought).count = (item_of(bought).count || 0) + 1;',
    replace:
      '  item_of(bought).count = (item_of(bought).count || 0) + 1; // 变异：先给货\n  era_flag.money -= item_price(bought);',
    tests: ['page-shop-loop'],
    must_mention: '扣钱必须先于给货',
  },
  {
    desc: 'M17612 复数购买取消也扣钱（一件都没买也扣一价）',
    file: 'ere/page/page-item-shop.js',
    find: `    if (result === 0) {
      return 0; // 取消：一件都没买，钱也没动
    }`,
    replace: `    if (result === 0) {
      era_flag.money -= a; // 变异：取消也扣钱
      return 0; // 取消：一件都没买，钱也没动
    }`,
    tests: ['item-shop', 'page-shop-loop'],
    must_mention: '取消不扣钱',
  },
  {
    desc: 'M17613 复数购买先给货、后扣钱（顺序颠倒）',
    file: 'ere/page/page-item-shop.js',
    find: '    era_flag.money -= a * result;\n    item_of(bought).count = (item_of(bought).count || 0) + result;',
    replace:
      '    item_of(bought).count = (item_of(bought).count || 0) + result; // 变异：先给货\n    era_flag.money -= a * result;',
    tests: ['page-shop-loop'],
    must_mention: '扣钱必须先于给货',
  },
  {
    desc: 'M17614 复数的可买数预留一件（钱的件数上限 +1）',
    file: 'ere/page/page-item-shop.js',
    find: '  const c = Math.trunc(era_flag.money / a);',
    replace:
      '  const c = Math.trunc(era_flag.money / a) + 1; // 变异：预留一件',
    tests: ['item-shop'],
    must_mention: '可买数',
  },
  {
    desc: 'M17615 使用支取消也扣钱（选人时按 [999] 也算买下）',
    file: 'ere/page/page-item-shop.js',
    find: `    if (result === TARGET_CANCEL_KEY) {
      return 0; // 取消：还没付款，道具也没动
    }`,
    replace: `    if (result === TARGET_CANCEL_KEY) {
      era_flag.money -= item_price(bought); // 变异：取消也扣钱
      return 0; // 取消：还没付款，道具也没动
    }`,
    tests: ['item-shop'],
    must_mention: '取消不扣钱',
  },
  {
    desc: 'M17616 使用支不扣钱（MONEY -= → +=）',
    file: 'ere/page/page-item-shop.js',
    find: '    era_flag.money -= item_price(bought);\n    apply_use_effect(bought, result);',
    replace:
      '    era_flag.money += item_price(bought); // 变异：不扣钱\n    apply_use_effect(bought, result);',
    tests: ['item-shop'],
    must_mention: '按 ITEMPRICE 扣一次钱',
  },
  {
    desc: 'M7893 select_assi [1002]：ASSI 复位删（旧指针残留）',
    file: 'ere/page/page-select-target.js',
    find: '      era_flag.assi = -1;\n      era_flag.last_assistant = -1;\n      return 0;',
    replace:
      '      era_flag.last_assistant = -1;\n      return 0; // 变异：ASSI 未复位',
    tests: ['page-select-target'],
    must_mention:
      'select_assi 我自己上阵（1002）：显式置 ASSI = -1，返回 0（不是取消）',
  },
  {
    desc: 'M7894 select_assi [1002]：FLAG:2 写错值（0 代替 -1）',
    file: 'ere/page/page-select-target.js',
    find: '      era_flag.assi = -1;\n      era_flag.last_assistant = -1;',
    replace:
      '      era_flag.assi = -1;\n      era_flag.last_assistant = 0; // 变异：写错值',
    tests: ['page-select-target'],
    must_mention:
      'select_assi 我自己上阵（1002）：显式置 ASSI = -1，返回 0（不是取消）',
  },
  {
    desc: 'M7895 select_assi [1002]：返回值改 2（误判为取消，与 999 混淆）',
    file: 'ere/page/page-select-target.js',
    find: '      era_flag.assi = -1;\n      era_flag.last_assistant = -1;\n      return 0;\n    }\n    if (result === BACK_KEY) {',
    replace:
      '      era_flag.assi = -1;\n      era_flag.last_assistant = -1;\n      return 2; // 变异：误判为取消\n    }\n    if (result === BACK_KEY) {',
    tests: ['page-select-target'],
    must_mention:
      'select_assi 我自己上阵（1002）：显式置 ASSI = -1，返回 0（不是取消）',
  },
  {
    desc: 'M7896 select_assi [999]：返回值改 0（误判为非取消，与 1002 混淆）',
    file: 'ere/page/page-select-target.js',
    find: '    if (result === BACK_KEY) {\n      // 我先想想… → 返回 2（取消，与 select_target 的 999 不同码）\n      return 2;\n    }',
    replace:
      '    if (result === BACK_KEY) {\n      // 我先想想… → 返回 2（取消，与 select_target 的 999 不同码）\n      return 0; // 变异：误判为非取消\n    }',
    tests: ['page-select-target'],
    must_mention:
      'select_assi 我先想想（999）：返回 2（取消，与 select_target 的 999=0 不同码），不置 ASSI',
  },
  {
    desc: 'M7897 select_assi 正常选中：ASSI 未写（选中的人选丢失）',
    file: 'ere/page/page-select-target.js',
    find: '    if (result === BACK_KEY) {\n      // 我先想想… → 返回 2（取消，与 select_target 的 999 不同码）\n      return 2;\n    }\n    if (is_assistable(result) === 0) {\n      // 可助手对象 → 置 ASSI 与 FLAG:2，返回 1\n      era_flag.assi = result;\n      era_flag.last_assistant = result;\n      return 1;',
    replace:
      '    if (result === BACK_KEY) {\n      // 我先想想… → 返回 2（取消，与 select_target 的 999 不同码）\n      return 2;\n    }\n    if (is_assistable(result) === 0) {\n      // 可助手对象 → 置 ASSI 与 FLAG:2，返回 1\n      era_flag.last_assistant = result;\n      return 1; // 变异：ASSI 未写',
    tests: ['page-select-target'],
    must_mention: 'select_assi 选中：输入角色 ID → 置 ASSI 与 FLAG:2，返回 1',
  },
  {
    desc: 'M7898 select_assi 正常选中：FLAG:2（上次助手）未写',
    file: 'ere/page/page-select-target.js',
    find: '    if (result === BACK_KEY) {\n      // 我先想想… → 返回 2（取消，与 select_target 的 999 不同码）\n      return 2;\n    }\n    if (is_assistable(result) === 0) {\n      // 可助手对象 → 置 ASSI 与 FLAG:2，返回 1\n      era_flag.assi = result;\n      era_flag.last_assistant = result;\n      return 1;\n    }\n    if (result === PAGE_PREV_KEY) {',
    replace:
      '    if (result === BACK_KEY) {\n      // 我先想想… → 返回 2（取消，与 select_target 的 999 不同码）\n      return 2;\n    }\n    if (is_assistable(result) === 0) {\n      // 可助手对象 → 置 ASSI 与 FLAG:2，返回 1\n      era_flag.assi = result;\n      return 1; // 变异：FLAG:2 未写\n    }\n    if (result === PAGE_PREV_KEY) {',
    tests: ['page-select-target'],
    must_mention: 'select_assi 选中：输入角色 ID → 置 ASSI 与 FLAG:2，返回 1',
  },
  {
    desc: 'M7899 [101] 能力显示：角色数检查边界错一格（>= 1 改 >= 2）',
    file: 'ere/page/page-main-menu.js',
    find: '    enabled: () => era.getAddedCharacters().length >= 1,',
    replace: '    enabled: () => era.getAddedCharacters().length >= 2,',
    tests: ['page-main-menu'],
    must_mention: '[101] 能力显示：角色数 >= 1 时是可点按钮',
  },
  {
    desc: 'M7900 [103] 处刑：A > 0 检查取反',
    file: 'ere/page/page-main-menu.js',
    find: `    id: 103,
    label: '处刑',
    enabled: () => count_selectable_slaves() > 0,`,
    replace: `    id: 103,
    label: '处刑',
    enabled: () => count_selectable_slaves() <= 0,`,
    tests: ['page-main-menu'],
    must_mention:
      '[103]/[104] 处刑/迎击：A > 0 时是可点按钮，A == 0 时退化灰色',
  },
  {
    desc: 'M7901 [104] 迎击：A > 0 检查取反',
    file: 'ere/page/page-main-menu.js',
    find: `    id: 104,
    label: '迎击',
    enabled: () => count_selectable_slaves() > 0,`,
    replace: `    id: 104,
    label: '迎击',
    enabled: () => count_selectable_slaves() <= 0,`,
    tests: ['page-main-menu'],
    must_mention:
      '[103]/[104] 处刑/迎击：A > 0 时是可点按钮，A == 0 时退化灰色',
  },
  {
    desc: 'M7902 [108] 换装：FLAG:37 == 1 检查取反',
    file: 'ere/page/page-main-menu.js',
    find: '      count_selectable_slaves() > 0 && (era_flag.clothing_system || 0) === 1,',
    replace:
      '      count_selectable_slaves() > 0 && (era_flag.clothing_system || 0) === 0,',
    tests: ['page-main-menu'],
    must_mention:
      '[108] 换装：A > 0 且 FLAG:37 == 1 才渲染（未落表前恒不成立）',
  },
  {
    desc: 'M7903 [110] 实验室：TALENT:0:325 == 1 检查取反',
    file: 'ere/page/page-main-menu.js',
    find: '    enabled: () => (EraChara.get(0).talent.get(325) || 0) === 1,',
    replace: '    enabled: () => (EraChara.get(0).talent.get(325) || 0) === 0,',
    tests: ['page-main-menu'],
    must_mention: '[110] 实验室：TALENT:0:325 == 1（魔王的魔界知识）才渲染',
  },
  {
    desc: 'M7904 [199] 休息按钮编号错位（199 改 198，键入 199 不再送达）',
    file: 'ere/page/page-main-menu.js',
    find: `    id: 199,
    label: '休息',`,
    replace: `    id: 198, // 变异：编号错位
    label: '休息',`,
    tests: ['page-main-menu'],
    must_mention:
      '[105]/[107]/[120]/[199]/[777]/[888]：无条件渲染，正文无手写前缀',
  },
  {
    desc: 'M7905 [777] 设定按钮编号错位',
    file: 'ere/page/page-main-menu.js',
    find: `    id: 777,
    label: '设定',`,
    replace: `    id: 776, // 变异：编号错位
    label: '设定',`,
    tests: ['page-main-menu'],
    must_mention:
      '[105]/[107]/[120]/[199]/[777]/[888]：无条件渲染，正文无手写前缀',
  },
  {
    desc: 'M7906 [888] 通信按钮编号错位',
    file: 'ere/page/page-main-menu.js',
    find: `    id: 888,
    label: '通信',`,
    replace: `    id: 887, // 变异：编号错位
    label: '通信',`,
    tests: ['page-main-menu'],
    must_mention:
      '[105]/[107]/[120]/[199]/[777]/[888]：无条件渲染，正文无手写前缀',
  },
  {
    desc: 'M7907 道具网格：5 列换行阈值错一格（>= 5 改 >= 6）',
    file: 'ere/page/page-main-menu.js',
    find: '  if (state.column >= 5) {',
    replace: '  if (state.column >= 6) {',
    tests: ['page-main-menu'],
    must_mention: 'draw_have_items：5 个一行，第 6 个换行',
  },
  {
    desc: 'M7908 DRAW_HAVEITEMS 第一段起点错一格（0 改 1，item:0 漏画）',
    file: 'ere/page/page-main-menu.js',
    find: '  for (let id = 0; id <= 58; id += 1) {',
    replace: '  for (let id = 1; id <= 58; id += 1) {',
    tests: ['page-main-menu'],
    must_mention:
      'draw_have_items：技巧 Lv + 知识标签 + 两段道具网格 + 装饰的戒指特例',
  },
  {
    desc: 'M7909 DRAW_HAVEITEMS 第二段起点错一格（300 改 301，item:300 漏画）',
    file: 'ere/page/page-main-menu.js',
    find: '  for (let id = 300; id <= 339; id += 1) {',
    replace: '  for (let id = 301; id <= 339; id += 1) {',
    tests: ['page-main-menu'],
    must_mention:
      'draw_have_items：技巧 Lv + 知识标签 + 两段道具网格 + 装饰的戒指特例',
  },
  {
    desc: 'M8104 ITEM_SHOP_TRAP 陷阱网格上界改错（end 92 → 91，漏掉 91 号）',
    file: 'ere/page/page-shop-trap.js',
    find: 'const TRAP_IDS = { start: 60, end: 92 };',
    replace: 'const TRAP_IDS = { start: 60, end: 91 };',
    tests: ['shop-trap'],
    must_mention: '陷阱网格 60-91、戒指网格 300-320',
  },
  {
    desc: 'M8105 ITEM_SHOP_TRAP 戒指网格下界错一格（start 300 → 299）',
    file: 'ere/page/page-shop-trap.js',
    find: 'const RING_IDS = { start: 300, end: 321 };',
    replace: 'const RING_IDS = { start: 299, end: 321 };',
    tests: ['shop-trap'],
    must_mention: '陷阱网格 60-91、戒指网格 300-320',
  },
  {
    desc: 'M8106 ITEM_SHOP_TRAP 网格列数改错（5 → 4）',
    file: 'ere/page/page-shop-trap.js',
    find: 'const COLUMNS = 5;',
    replace: 'const COLUMNS = 4;',
    tests: ['shop-trap'],
    must_mention: '陷阱网格 60-91、戒指网格 300-320',
  },
  {
    desc: 'M8107 ITEM_SHOP_TRAP 格子宽度改错（16 → 15）',
    file: 'ere/page/page-shop-trap.js',
    find: 'const CELL_WIDTH = 16;',
    replace: 'const CELL_WIDTH = 15;',
    tests: ['shop-trap'],
    must_mention: '陷阱网格 60-91、戒指网格 300-320',
  },
  {
    desc: 'M8108 SALEITEM_CHECK_TRAP 基础在售段漏掉 87 号',
    file: 'ere/page/page-shop-trap.js',
    find: '  60, 61, 62, 63, 69, 72, 73, 74, 75, 76, 77, 78, 81, 82, 83, 84, 85, 87,',
    replace:
      '  60, 61, 62, 63, 69, 72, 73, 74, 75, 76, 77, 78, 81, 82, 83, 84, 85,',
    tests: ['shop-trap'],
    must_mention: '三个条件的八种组合整表驱动',
  },
  {
    desc: 'M8109 SALEITEM_CHECK_TRAP 淫魔知识位改错（54 → 53）',
    file: 'ere/page/page-shop-trap.js',
    find: 'const SALES_SUCCUBUS_KNOWLEDGE = [54]; // 淫魔知识',
    replace: 'const SALES_SUCCUBUS_KNOWLEDGE = [53]; // 变异：淫魔知识位',
    tests: ['shop-trap'],
    must_mention: '三个条件的八种组合整表驱动',
  },
  {
    desc: 'M8110 SALEITEM_CHECK_TRAP 魔虫知识分支反转（== 0 改 == 1）',
    file: 'ere/page/page-shop-trap.js',
    find: '  if ((EraChara.get(0).talent.get(328) || 0) === 0) {',
    replace: '  if ((EraChara.get(0).talent.get(328) || 0) === 1) {',
    tests: ['shop-trap'],
    must_mention: '三个条件的八种组合整表驱动',
  },
  {
    desc: 'M8111 saleitem_check_trap 陷阱等级条件错一格（< 改 <=）',
    file: 'ere/page/page-shop-trap.js',
    find: '  if (era_flag.trap_level < (EraChara.get(0).cflag.get(9) || 0)) {',
    replace:
      '  if (era_flag.trap_level <= (EraChara.get(0).cflag.get(9) || 0)) {',
    tests: ['shop-trap'],
    must_mention: '陷阱等级条件是严格小于',
  },
  {
    desc: 'M8112 ITEM_SHOP_TRAP 日期行的午前午后互换',
    file: 'ere/page/page-shop-trap.js',
    find: "' 午前' : ' 午后'",
    replace: "' 午后' : ' 午前'",
    tests: ['shop-trap'],
    must_mention: '日期行两态',
  },
  {
    desc: 'M8381 LIFE_LIST 爱慕标签正文丢两格补位（标签列塌一格）',
    file: 'ere/page/page-life-list.js',
    find: "return { content: '<爱\\u00A0\\u00A0慕>', color: COLOR_LOVE };",
    replace: "return { content: '<爱慕>', color: COLOR_LOVE };",
    tests: ['page-life-list'],
    must_mention: '行尾标签按条件逐维驱动',
  },
  {
    desc: 'M8382 life_list 淫乱标签条件错位（76 → 78）',
    file: 'ere/page/page-life-list.js',
    find: "  if (talent(cid, 76) !== 0)\n    return { content: '<淫\\u00A0\\u00A0乱>', color: COLOR_LOVE };",
    replace:
      "  if (talent(cid, 78) !== 0)\n    return { content: '<淫\\u00A0\\u00A0乱>', color: COLOR_LOVE };",
    tests: ['page-life-list'],
    must_mention: '行尾标签按条件逐维驱动',
  },
  {
    desc: 'M8383 life_list 妊娠条件漏掉乳内妊娠（341）',
    file: 'ere/page/page-life-list.js',
    find: '    talent(cid, 153) !== 0 ||\n    talent(cid, 341) !== 0 ||\n    talent(cid, 342) !== 0',
    replace: '    talent(cid, 153) !== 0 ||\n    talent(cid, 342) !== 0',
    tests: ['page-life-list'],
    must_mention: '行尾标签按条件逐维驱动',
  },
  {
    desc: 'M8384 LIFE_LIST_ITEM_E 肛内妊娠下标错位（343 → 344）',
    file: 'ere/page/page-life-list.js',
    find: 'if (anal && talent(cid, 343) !== 0) {',
    replace: 'if (anal && talent(cid, 344) !== 0) {',
    tests: ['page-life-list'],
    must_mention: '妊娠段多一支 343',
  },
  {
    desc: 'M8385 life_list 收藏标记条件错位（700 → 701）',
    file: 'ere/page/page-life-list.js',
    find: 'if (cflag(cid, 700) !== 0) {',
    replace: 'if (cflag(cid, 701) !== 0) {',
    tests: ['page-life-list'],
    must_mention: '占位',
  },
  {
    desc: 'M8386 life_list 可被卖条件放宽（> 0 → >= 0）',
    file: 'ere/page/page-life-list.js',
    find: '    cflag(cid, 0) > 0 &&\n    cid !== 0 &&',
    replace: '    cflag(cid, 0) >= 0 &&\n    cid !== 0 &&',
    tests: ['page-life-list'],
    must_mention: '行尾标签按条件逐维驱动',
  },
  {
    desc: 'M8387 LIFE_LIST 可作为助手的助手役编号错（2 → 3）',
    file: 'ere/page/page-life-list.js',
    find: '    cflag(cid, 0) === 2 &&\n    cid !== 0 &&',
    replace: '    cflag(cid, 0) === 3 &&\n    cid !== 0 &&',
    tests: ['page-life-list'],
    must_mention: '行尾标签按条件逐维驱动',
  },
  {
    desc: 'M8388 LIFE_LIST 虫寄生素质表多收一个（193 → 194）',
    file: 'ere/page/page-life-list.js',
    find: '[190, 191, 192, 193].some((idx) => talent(cid, idx) !== 0)',
    replace: '[190, 191, 192, 194].some((idx) => talent(cid, idx) !== 0)',
    tests: ['page-life-list'],
    must_mention: '行尾标签按条件逐维驱动',
  },
  {
    desc: 'M8389 LIFE_LIST 派遣状态编号错（12 → 13）',
    file: 'ere/page/page-life-list.js',
    find: '  if (cflag(cid, 1) === 12) {',
    replace: '  if (cflag(cid, 1) === 13) {',
    tests: ['page-life-list'],
    must_mention: '行尾标签按条件逐维驱动',
  },
  {
    desc: 'M8390 LIFE_LIST 名字字段宽多一格（+8 → +9）',
    file: 'ere/page/page-life-list.js',
    find: 'const name_width = max_name_len + 8;',
    replace: 'const name_width = max_name_len + 9;',
    tests: ['page-life-list'],
    must_mention: '字段宽随数据变化',
  },
  {
    desc: 'M8391 LIFE_LIST 等级字段宽多一格（位宽 +1）',
    file: 'ere/page/page-life-list.js',
    find: '    max_lv_len = Math.max(max_lv_len, String(cflag(cid, 9)).length);',
    replace:
      '    max_lv_len = Math.max(max_lv_len, String(cflag(cid, 9)).length + 1);',
    tests: ['page-life-list'],
    must_mention: '字段宽随数据变化',
  },
  {
    desc: 'M8392 LIFE_LIST 末页窗口多开一格（列表越过本页上界）',
    file: 'ere/page/page-life-list.js',
    find: '  const window_ids = slave_ids().slice(\n    no_page * num_page,\n    (no_page + 1) * num_page,\n  );',
    replace:
      '  const window_ids = slave_ids().slice(\n    no_page * num_page,\n    (no_page + 1) * num_page + 1,\n  );',
    tests: ['page-life-list'],
    must_mention: '表头 0 + 第 0 页的 1、2',
  },
  {
    desc: 'M8393 LIFE_LIST_ITEM 名字字段宽（12 → 13）',
    file: 'ere/page/page-life-list.js',
    find: '    [{ content: base_field_text(arg, 12, 4) }, ...tail_fragments(arg)],',
    replace:
      '    [{ content: base_field_text(arg, 13, 4) }, ...tail_fragments(arg)],',
    tests: ['page-life-list'],
    must_mention: '名字补到 12',
  },
  {
    desc: 'M8394 LIFE_LIST_ITEM_E 名字字段宽（12 → 11）',
    file: 'ere/page/page-life-list.js',
    find: '          `${base_field_text(arg, 12, 4)}` +',
    replace: '          `${base_field_text(arg, 11, 4)}` +',
    tests: ['page-life-list'],
    must_mention: '调教回数 / 种族性格 / 性别三列',
  },
  {
    desc: 'M8395 LIFE_LIST_ITEM_E 调教回数字段宽（3 → 2）',
    file: 'ere/page/page-life-list.js',
    find: '`\\u00A0\\u00A0调教回数:${pad_display(String(cflag(arg, 10)), 3)}` +',
    replace:
      '`\\u00A0\\u00A0调教回数:${pad_display(String(cflag(arg, 10)), 2)}` +',
    tests: ['page-life-list'],
    must_mention: '调教回数 / 种族性格 / 性别三列',
  },
  {
    desc: 'M8396 LIFE_LIST_ITEM_E 种族性格字段宽（20 → 19）',
    file: 'ere/page/page-life-list.js',
    find: '` ${pad_display(look, 20)}`,',
    replace: '` ${pad_display(look, 19)}`,',
    tests: ['page-life-list'],
    must_mention: '调教回数 / 种族性格 / 性别三列',
  },
  {
    desc: 'M8397 life_list_item_e 性别主条件错位（122 → 121）',
    file: 'ere/page/page-life-list.js',
    find: "  const gender = talent(arg, 122)\n    ? { content: '\\u00A0\\u00A0<男>' }\n    : talent(arg, 121)",
    replace:
      "  const gender = talent(arg, 121)\n    ? { content: '\\u00A0\\u00A0<男>' }\n    : talent(arg, 122)",
    tests: ['page-life-list'],
    must_mention: '性别三态表驱动',
  },
  {
    desc: 'M8398 LIFE_LIST_SALAVE 放行状态漏掉苗床（7）',
    file: 'ere/page/page-life-list.js',
    find: '    [0, 3, 5, 6, 7, 10].includes(cflag(cid, 1)) && // 六种状态',
    replace: '    [0, 3, 5, 6, 10].includes(cflag(cid, 1)) && // 六种状态',
    tests: ['page-life-list'],
    must_mention: '六种状态整表驱动',
  },
  {
    desc: 'M8399 max_page_enemy 敌人数条件错位（2 → 1）',
    file: 'ere/page/page-life-list.js',
    find: '    cflag(cid, 1) === 2 && // 侵攻中',
    replace: '    cflag(cid, 1) === 1 && // 变异：条件错位',
    tests: ['page-life-list'],
    must_mention: '页数算式在整除与余数两侧',
  },
  {
    desc: 'M8400 max_page_enemy 整除分支多算一页',
    file: 'ere/page/page-life-list.js',
    find: '  if (local % num_page > 0) {\n    return Math.trunc(local / num_page) + 1;\n  }\n  return Math.trunc(local / num_page);\n}\n\n/**\n * life_list_salave：可作为奴隶出售角色的分页列表。',
    replace:
      '  if (local % num_page > 0) {\n    return Math.trunc(local / num_page) + 2;\n  }\n  return Math.trunc(local / num_page);\n}\n\n/**\n * life_list_salave：可作为奴隶出售角色的分页列表。',
    tests: ['page-life-list'],
    must_mention: '页数算式在整除与余数两侧',
  },
  // M8401（SELECT_YES_NO 放行多一个输入：0/1 → 0/1/2）随 #710 删除：
  // 选项按钮化后本轮白名单只放行 0/1，2 不可键入，两档写法行为相同。
  {
    desc: 'M8402 ABILITY_UP 勇者一览每页行数（24 → 25）',
    file: 'ere/page/page-ability-up.js',
    find: 'const ENEMY_NUM_PAGE = 24;',
    replace: 'const ENEMY_NUM_PAGE = 25;',
    tests: ['page-ability-up'],
    must_mention: '菜单档维度整表驱动',
  },
  {
    desc: 'M8403 PAGE-TAILOR 强化强度的超限边界（> 10 → > 11）',
    file: 'ere/page/page-tailor.js',
    find: 'if (strength > ENHANCE_MAX) {',
    replace: 'if (strength > ENHANCE_MAX + 1) {',
    tests: ['page-tailor'],
    must_mention: '超限回退',
  },
  {
    desc: 'M8416 PAGE-TAILOR 装备入库时漏掉跨域消费（exflag:4444）',
    file: 'ere/page/page-tailor.js',
    find: '\n  era_exflag.legit_money =\n    (era_exflag.legit_money || 0) - amount * ENHANCE_UNIT;\n  const w = { 备注: item_no }; // W:8 = Y:1',
    replace: '  const w = { 备注: item_no }; // W:8 = Y:1',
    tests: ['page-tailor'],
    must_mention: '跨域消费同步扣',
  },
  {
    desc: 'M8420 PAGE-TAILOR 戒指强化漏掉跨域消费',
    file: 'ere/page/page-tailor.js',
    find: '      era_exflag.legit_money =\n        (era_exflag.legit_money || 0) - pay * ENHANCE_UNIT;\n      EraChara.get(cid).cflag.set(slot, value);',
    replace: '      EraChara.get(cid).cflag.set(slot, value);',
    tests: ['page-tailor'],
    must_mention: '跨域消费',
  },
  {
    desc: 'M8421 PAGE-TAILOR 武器强化漏掉跨域消费',
    file: 'ere/page/page-tailor.js',
    find: '      era_exflag.legit_money =\n        (era_exflag.legit_money || 0) - pay * ENHANCE_UNIT;\n      EraChara.get(cid).cflag.set(SLOT_WEAPON, value);',
    replace: '      EraChara.get(cid).cflag.set(SLOT_WEAPON, value);',
    tests: ['page-tailor'],
    must_mention: '跨域消费',
  },
  {
    desc: 'M8426 PAGE-TAILOR 旧内衣变卖漏掉跨域进账',
    file: 'ere/page/page-tailor.js',
    find: '      era_exflag.legit_money = (era_exflag.legit_money || 0) + price;',
    replace: '      // 变异：漏掉变卖的跨域进账',
    tests: ['page-tailor'],
    must_mention: '同步进账',
  },
  {
    desc: 'M8429 PAGE-TAILOR 买入漏掉跨域扣款',
    file: 'ere/page/page-tailor.js',
    find: '  era_exflag.legit_money = (era_exflag.legit_money || 0) - c;',
    replace: '  // 变异：漏掉买入的跨域扣款',
    tests: ['page-tailor'],
    must_mention: '跨域消费同步扣',
  },
  {
    desc: 'M8431 PAGE-TAILOR 旧内衣变卖的条件收紧（>= 0 → > 0）',
    file: 'ere/page/page-tailor.js',
    find: '    if (cflag(cid, 43) >= 0 && cflag(cid, 48) >= 6) {',
    replace: '    if (cflag(cid, 43) > 0 && cflag(cid, 48) >= 6) {',
    tests: ['page-tailor'],
    must_mention: '正常内裤',
  },
  {
    desc: 'M8435 PAGE-TAILOR 持有品过滤放宽（item > 0 → >= 0）',
    file: 'ere/page/page-tailor.js',
    find: '      if ((item_of(item_no).count || 0) > 0) {',
    replace: '      if ((item_of(item_no).count || 0) >= 0) {',
    tests: ['page-tailor'],
    must_mention: '不列该行',
  },
  {
    desc: 'M8436 ability_up 末页重新补空行凑页高（页脚被推离列表）',
    file: 'ere/page/page-ability-up.js',
    find: '  era.drawLine(); // 分割线（其后是三个页脚按钮）',
    replace:
      "  era.print(''); // 变异：重新补一行空行凑页高\n  era.drawLine(); // 分割线（其后是三个页脚按钮）",
    tests: ['page-ability-up'],
    must_mention: '2 名奴隶时不再补空行',
  },
  {
    desc: 'M8404 ABILITY_UP 菜单档常量互换（998/997）',
    file: 'ere/page/page-ability-up.js',
    find: 'const MENU_SLAVE = 998;',
    replace: 'const MENU_SLAVE = 999;',
    tests: ['page-ability-up'],
    must_mention: '菜单档维度整表驱动',
  },
  {
    desc: 'M8405 ABILITY_UP 勇者一览的等级门（20 → 21）',
    file: 'ere/page/page-ability-up.js',
    find: '  const dim = cflag(0, 9) < 20; // CFLAG:0:9 = 魔王等级',
    replace: '  const dim = cflag(0, 9) < 21; // 变异：等级门抬高',
    tests: ['page-ability-up'],
    must_mention: '表头按钮文案与等级门灰显',
  },
  {
    desc: 'M8406 ability_up 等级条件（< 20 → < 21）',
    file: 'ere/page/page-ability-up.js',
    find: `        if (result >= MENU_LEVEL_MIN && result < BACK_KEY && cflag(0, 9) < 20) {`,
    replace: `        if (result >= MENU_LEVEL_MIN && result < BACK_KEY && cflag(0, 9) < 21) {`,
    tests: ['page-ability-up'],
    must_mention: '20 级：切档后应重绘（判断条件 < 20 未命中）',
  },
  {
    desc: 'M8407 ABILITY_UP 返回键编号（999 → 998）',
    file: 'ere/page/page-ability-up.js',
    find: '        if (result === BACK_KEY) {\n          return 0;\n        }',
    replace:
      '        if (result === MENU_SLAVE) {\n          return 0; // 变异：返回键编号错\n        }',
    tests: ['page-ability-up'],
    must_mention: '菜单档维度整表驱动',
  },
  {
    desc: 'M8408 ABILITY_UP 魔王行的名字字段宽（12 → 13）',
    file: 'ere/page/page-ability-up.js',
    find: '            `${pad_display(chara_name(0), 12)}${NBSP.repeat(8)} ` +',
    replace:
      '            `${pad_display(chara_name(0), 13)}${NBSP.repeat(8)} ` +',
    tests: ['page-ability-up'],
    must_mention: '魔王行的名字与等级按定宽渲染',
  },
  {
    desc: 'M8409 ABILITY_UP_CORE 结束键编号（999 → 997）',
    file: 'ere/page/page-ability-up.js',
    find: '    if (result === BACK_KEY) {\n      // 结束',
    replace: '    if (result === MENU_ENEMY) {\n      // 变异：结束键编号错',
    tests: ['page-ability-up'],
    must_mention: '999 收尾三件',
  },
  {
    desc: 'M8410 ability_up_core 不还原调教目标',
    file: 'ere/page/page-ability-up.js',
    find: '      era_flag.target = previous_target;',
    replace: '      // 变异：不还原 era_flag.target',
    tests: ['page-ability-up'],
    must_mention: '999 收尾三件',
  },
  {
    desc: 'M8411 ABILITY_UP_CORE 跳过出售资格复核',
    file: 'ere/page/page-ability-up.js',
    find: '      await check_sellassiable(era_flag.target);',
    replace: '      // 变异：跳过出售资格复核',
    tests: ['page-ability-up'],
    must_mention: '999 收尾三件',
  },
  {
    desc: 'M8412 ability_up 上一页条件反向（> 0 → >= 0）',
    file: 'ere/page/page-ability-up.js',
    find: '          if (no_page > 0) {\n            no_page -= 1;\n          }',
    replace:
      '          if (no_page >= 0) {\n            no_page -= 1;\n          }',
    tests: ['page-ability-up'],
    must_mention: '翻页（1000/1001）',
  },
  {
    desc: 'M8413 ability_up 下一页条件放宽（< max_page → <= max_page）',
    file: 'ere/page/page-ability-up.js',
    find: '          if (no_page < max_page) {\n            no_page += 1;\n          }',
    replace:
      '          if (no_page <= max_page) {\n            no_page += 1;\n          }',
    tests: ['page-ability-up'],
    must_mention: '翻页（1000/1001）',
  },
  {
    desc: 'M8414 INTERCEPT 派遣费用错一位（6000 → 6001）',
    file: 'ere/page/page-intercept.js',
    find: 'const DISPATCH_COST = 6000;',
    replace: 'const DISPATCH_COST = 6001;',
    tests: ['page-intercept'],
    must_mention: '列表只出可派遣者',
  },
  {
    desc: 'M8415 INTERCEPT 每页行数（26 → 27）',
    file: 'ere/page/page-intercept.js',
    find: 'const NUM_PAGE = 26;',
    replace: 'const NUM_PAGE = 27;',
    tests: ['page-intercept'],
    must_mention: '翻页按命中序号',
  },
  {
    desc: 'M8417 INTERCEPT 出发阶层上限（9 → 8）',
    file: 'ere/page/page-intercept.js',
    find: 'const FLOOR_MAX = 9;',
    replace: 'const FLOOR_MAX = 8;',
    tests: ['page-intercept'],
    must_mention: '出发阶层设定',
  },
  {
    desc: 'M8418 INTERCEPT 行动等级门首档（10 → 11）',
    file: 'ere/page/page-intercept.js',
    find: "{ work: 1, level: 10, label: '卖淫' },",
    replace: "{ work: 1, level: 11, label: '卖淫' },",
    tests: ['page-intercept'],
    must_mention: '行动设定的等级门渲染',
  },
  {
    desc: 'M8419 INTERCEPT 设施扩张费用（2000 → 2001）',
    file: 'ere/page/page-intercept.js',
    find: 'const EQUIP_COST = 2000;',
    replace: 'const EQUIP_COST = 2001;',
    tests: ['page-intercept'],
    must_mention: '道具补给',
  },
  {
    desc: 'M8422 intercept 魔王条件错位（0 → 1）',
    file: 'ere/page/page-intercept.js',
    find: "  if (cid === 0) return 'MASTER';",
    replace: "  if (cid === 1) return 'MASTER'; // 变异",
    tests: ['page-intercept'],
    must_mention: '派遣判断 reject_reason',
  },
  {
    desc: 'M8423 INTERCEPT 孕妇出征位错一位（位 10 → 位 11）',
    file: 'ere/page/page-intercept.js',
    find: '  if (\n    talent(cid, 153) === 1 &&\n    getbit(era_flag.game_settings || 0, SETTING_BIT.PREGNANCY_INTERCEPT) === 0\n  ) {',
    replace:
      '  if (\n    talent(cid, 153) === 1 &&\n    getbit(era_flag.game_settings || 0, SETTING_BIT.SELF_INTRO) === 0\n  ) {',
    tests: ['page-intercept'],
    must_mention: '派遣判断 reject_reason',
  },
  {
    desc: 'M8424 INTERCEPT 后代出征位错一位（位 1 → 位 2）',
    file: 'ere/page/page-intercept.js',
    find: '    getbit(era_exflag.mod_switch_bits || 0, 1) === 0',
    replace: '    getbit(era_exflag.mod_switch_bits || 0, 2) === 0',
    tests: ['page-intercept'],
    must_mention: '派遣判断 reject_reason',
  },
  {
    desc: 'M8425 PAGE-TAILOR 日常服饰价格（100 → 101）',
    file: 'ere/page/page-tailor.js',
    find: 'const CASUAL_PRICE = 100;',
    replace: 'const CASUAL_PRICE = 101;',
    tests: ['page-tailor'],
    must_mention: 'tailor_casual',
  },
  {
    desc: 'M8427 PAGE-TAILOR 黑市价格（30000 → 30001）',
    file: 'ere/page/page-tailor.js',
    find: 'const SPECIAL_PRICE = 30000;',
    replace: 'const SPECIAL_PRICE = 30001;',
    tests: ['page-tailor'],
    must_mention: '黑市 27 件整表驱动',
  },
  {
    desc: 'M8428 PAGE-TAILOR 内衣价格（5 → 6）',
    file: 'ere/page/page-tailor.js',
    find: 'const UNDERWARE_PRICE = 5;',
    replace: 'const UNDERWARE_PRICE = 6;',
    tests: ['page-tailor'],
    must_mention: '内衣的旧内衣变卖',
  },
  {
    desc: 'M8430 PAGE-TAILOR 强化单位价（10000 → 10001）',
    file: 'ere/page/page-tailor.js',
    find: 'const ENHANCE_UNIT = 10000;',
    replace: 'const ENHANCE_UNIT = 10001;',
    tests: ['page-tailor'],
    must_mention: '装备戒指与强化',
  },
  {
    desc: 'M8432 PAGE-TAILOR 强化开放等级（30 → 31）',
    file: 'ere/page/page-tailor.js',
    find: 'const ENHANCE_LEVEL = 30;',
    replace: 'const ENHANCE_LEVEL = 31;',
    tests: ['page-tailor'],
    must_mention: '等级不足的灰显',
  },
  {
    desc: 'M8433 PAGE-TAILOR 武器前缀档数（9 → 8）',
    file: 'ere/page/page-tailor.js',
    find: 'const WEAPON_PREFIX_MAX = 9;',
    replace: 'const WEAPON_PREFIX_MAX = 8;',
    tests: ['page-tailor'],
    must_mention: '装备武器带前缀档',
  },
  {
    desc: 'M8434 PAGE-TAILOR 武器前缀位权（100000 → 10000）',
    file: 'ere/page/page-tailor.js',
    find: 'const WEAPON_PREFIX_SCALE = 100000;',
    replace: 'const WEAPON_PREFIX_SCALE = 10000;',
    tests: ['page-tailor'],
    must_mention: '装备武器带前缀档',
  },
  {
    desc: 'M9709 精灵领域状态行标签互换（FLAG:87）',
    file: 'ere/page/page-invasion.js',
    find: "    era_flag.elf_realm_conquered >= 1\n      ? '黑暗精灵的领土侵攻度'\n      : '精灵族的领域侵攻度',",
    replace:
      "    era_flag.elf_realm_conquered >= 1\n      ? '精灵族的领域侵攻度' // 变异：标签互换\n      : '黑暗精灵的领土侵攻度',",
    tests: ['page-invasion'],
    must_mention: 'flag:87',
  },
  {
    desc: 'M9710 龙之山状态行标签互换（FLAG:89）',
    file: 'ere/page/page-invasion.js',
    find: "    era_flag.dragon_realm_conquered >= 1\n      ? '混沌龙之山侵攻度'\n      : '龙之山脉侵攻度',",
    replace:
      "    era_flag.dragon_realm_conquered >= 1\n      ? '龙之山脉侵攻度' // 变异：标签互换\n      : '混沌龙之山侵攻度',",
    tests: ['page-invasion'],
    must_mention: 'flag:89',
  },
  {
    desc: 'M9711 天界状态行标签互换（FLAG:91）',
    file: 'ere/page/page-invasion.js',
    find: "    era_flag.heaven_conquered >= 1 ? '堕天使的淫界侵攻度' : '天界侵攻度',",
    replace:
      "    era_flag.heaven_conquered >= 1 ? '天界侵攻度' : '堕天使的淫界侵攻度', // 变异：标签互换",
    tests: ['page-invasion'],
    must_mention: 'flag:91',
  },
  {
    desc: 'M9712 圣灵骑士堡垒按钮文案互换（FLAG:92 == 15）',
    file: 'ere/page/page-invasion.js',
    find: "    era_flag.arcana_fort_stage === 15\n      ? '- 巡视圣灵骑士的卖春堡垒（已征服）'\n      : '- 攻略圣灵骑士的堡垒',",
    replace:
      "    era_flag.arcana_fort_stage === 15\n      ? '- 攻略圣灵骑士的堡垒' // 变异：标签互换\n      : '- 巡视圣灵骑士的卖春堡垒（已征服）',",
    tests: ['page-invasion'],
    must_mention: '的 [4] 按钮文案',
  },
  {
    desc: 'M9713 天神宫已征服门槛挪走（shrine_stage >= 4 改 > 4）',
    file: 'ere/page/page-invasion.js',
    find: "    if (era_exflag.shrine_stage >= 4) {\n      era.printButton('- 巡视淫乱意志的神宫（已征服）', 5);",
    replace:
      "    if (era_exflag.shrine_stage > 4) {\n      era.printButton('- 巡视淫乱意志的神宫（已征服）', 5); // 变异：门槛挪走",
    tests: ['page-invasion'],
    must_mention: '[5] 按钮文案',
  },
  {
    desc: 'M9714 天神宫开窗条件弱化（route_33 双区间 || 改 &&）',
    file: 'ere/page/page-invasion.js',
    find: '  const route_33_open =\n    (era_exflag.route_33 >= 501 && era_exflag.route_33 < 540) ||\n    (era_exflag.route_33 >= 541 && era_exflag.route_33 < 560);',
    replace:
      '  const route_33_open =\n    (era_exflag.route_33 >= 501 && era_exflag.route_33 < 540) &&\n    (era_exflag.route_33 >= 541 && era_exflag.route_33 < 560);',
    tests: ['page-invasion'],
    must_mention: '：进度条应渲染',
  },
  {
    desc: 'M9715 [999] 取消误报成功（征服后菜单）',
    file: 'ere/page/page-invasion.js',
    find: '    if (result === POST_CONQUEST_BACK_KEY) {\n      return 0;\n    }',
    replace:
      '    if (result === POST_CONQUEST_BACK_KEY) {\n      return 1; // 变异：取消误报成功\n    }',
    tests: ['page-invasion'],
    must_mention: '[999] 返回 0',
  },
  {
    desc: 'M9716 [1000] SENGEN_VIDEO 调用丢失（#502 起真身，调用点改打）',
    file: 'ere/page/page-invasion.js',
    find: `      await sengen_video();
      return 0;`,
    replace: `      return 0; // 变异：SENGEN_VIDEO 调用丢失`,
    tests: ['page-invasion'],
    must_mention: '[1000] 转发到 sengen_video 真身（#502）',
  },
  {
    desc: 'M9717 [9] campaign_menu 调用丢失',
    file: 'ere/page/page-invasion.js',
    find: '    if (result === POST_CONQUEST_CAMPAIGN_KEY) {\n      await campaign_menu();\n      return 0;\n    }',
    replace:
      '    if (result === POST_CONQUEST_CAMPAIGN_KEY) {\n      return 0; // 变异：CAMPAIGN_MENU 调用丢失\n    }',
    tests: ['page-invasion'],
    must_mention: '[9] 调用 campaign_menu()',
  },
  {
    desc: 'M9718 [4] arcana_fort 的分派条件改坏（result === 4 → 8）',
    file: 'ere/page/page-invasion.js',
    find: '    if (result === 4) {\n      // CALL ARCANA_FORT',
    replace:
      '    if (result === 8) { // 变异：分派条件改坏\n      // CALL ARCANA_FORT',
    tests: ['page-invasion'],
    must_mention: '[4] 转发到 arcana_fort 真身',
  },
  {
    desc: 'M9719 [5] 拒收条件反向（route_33 <= 500 改 > 500）',
    file: 'ere/page/page-invasion.js',
    find: '    if (result === 5 && era_exflag.route_33 <= 500) {',
    replace:
      '    if (result === 5 && era_exflag.route_33 > 500) { // 变异：拒收条件反向',
    tests: ['page-invasion'],
    must_mention: '检查之后的分派一行都不许发生',
  },
  {
    desc: 'M9720 shrine_stage >= 3 副作用门槛挪走（改 > 3）',
    file: 'ere/page/page-invasion.js',
    find: '    if (result === 5 && era_exflag.shrine_stage >= 3) {\n      era_exflag.shrine_stage = era_exflag.shrine_stage + 1;\n    }',
    replace:
      '    if (result === 5 && era_exflag.shrine_stage > 3) {\n      era_exflag.shrine_stage = era_exflag.shrine_stage + 1;\n    }',
    tests: ['page-invasion'],
    must_mention: 'shrine_stage=3 → 4',
  },
  {
    desc: 'M9721 [0] 委派 start_campaign() 丢失',
    file: 'ere/page/page-invasion.js',
    find: '    if (result === 0) {\n      // 人间界：复用出兵流程；其内部的 RESTART（出兵路线里的\n      // [999] 返回等）原样透传，由 invasion() 的外层循环回到入口分派\n      return await start_campaign(rand, HUMAN_WORLD);\n    }',
    replace:
      '    if (result === 0) {\n      return 0; // 变异：委派丢失\n    }',
    tests: ['page-invasion'],
    must_mention: '[0] 经 post_conquest_menu 委派 start_campaign()',
  },
  {
    desc: 'M9722 invasion() 分派条件反向（FLAG:82）',
    file: 'ere/page/page-invasion.js',
    find: '      era_flag.human_realm_fallen !== 0\n        ? await post_conquest_menu(rand) // IF FLAG:82：地上征服后菜单（#468）\n        : await start_campaign(rand); // ELSE：目标区域默认人间界',
    replace:
      '      era_flag.human_realm_fallen === 0\n        ? await post_conquest_menu(rand) // 变异：分派条件反向\n        : await start_campaign(rand);',
    tests: ['page-invasion'],
    must_mention: '征服后菜单不会打出窄路径专属的怪物数量提示',
  },
  {
    desc: 'M9724 精灵状态行读错地区标记（改读 dragon_realm_invasion，返工#2 P1）',
    file: 'ere/page/page-invasion.js',
    find: '    era_flag.elf_realm_invasion,\n    10000,\n  );',
    replace:
      '    era_flag.dragon_realm_invasion, // 变异：读错地区标记\n    10000,\n  );',
    tests: ['page-invasion'],
    must_mention: '的状态条数值列取自',
  },
  {
    desc: 'M9725 天神宫状态条优先级改成和按钮一样（返工#2 P2）',
    file: 'ere/page/page-invasion.js',
    find: "  if (route_33_open) {\n    print_progress_line('天神宫侵攻度', era_flag.kojo_exists_1 || 0, 10000);\n  } else if (era_exflag.shrine_stage >= 4) {\n    print_progress_line(\n      '淫乱意志的神宫侵攻度',\n      era_flag.kojo_exists_1 || 0,\n      10000,\n    );\n  }",
    replace:
      "  if (era_exflag.shrine_stage >= 4) {\n    print_progress_line(\n      '淫乱意志的神宫侵攻度',\n      era_flag.kojo_exists_1 || 0,\n      10000,\n    );\n  } else if (route_33_open) {\n    print_progress_line('天神宫侵攻度', era_flag.kojo_exists_1 || 0, 10000); // 变异：优先级颠倒\n  }",
    tests: ['page-invasion'],
    must_mention: '进度条应渲染',
  },
  {
    desc: 'M9726 越界检查门槛挪走（>=6||<0 改 >=600||<-100，返工#2 P3）',
    file: 'ere/page/page-invasion.js',
    find: '    if (result >= 6 || result < 0) {\n      continue;\n    }',
    replace:
      '    if (result >= 600 || result < -100) {\n      continue; // 变异：门槛挪走\n    }',
    tests: ['page-invasion'],
    must_mention: '白名单清空后仍应被越界检查拒收重问',
  },
  {
    desc: 'M9727 水晶球按钮分子分母颠倒（返工#2 P4）',
    file: 'ere/page/page-invasion.js',
    find: '`向城里投放水晶球[${era_exflag.crystal_ball_deployed}/${era_exflag.crystal_ball_stock}]`,',
    replace:
      '`向城里投放水晶球[${era_exflag.crystal_ball_stock}/${era_exflag.crystal_ball_deployed}]`, // 变异：分子分母颠倒',
    tests: ['page-invasion'],
    must_mention: '分子分母取自 exflag:9011/9010',
  },
  {
    desc: 'M10100 招募：气力不足检查失效（<100 改 <0，#469）',
    file: 'ere/page/page-campaign.js',
    find: "  if (EraChara.get(0).base.get(1) < 100) {\n    era.print('*气力不足！*');\n    await era.waitAnyKey();\n    return;\n  }",
    replace:
      "  if (EraChara.get(0).base.get(1) < 0) {\n    era.print('*气力不足！*');\n    await era.waitAnyKey();\n    return;\n  }",
    tests: ['page-campaign'],
    must_mention: '气力不足（BASE:MASTER:1 < 100）拒绝',
  },
  {
    desc: 'M10101 招募：奴隶数上限检查失效（>80 改 >800，#469）',
    file: 'ere/page/page-campaign.js',
    find: `  if (era.getAddedCharacters().length > 80) {`,
    replace: `  if (era.getAddedCharacters().length > 800) {`,
    tests: ['page-campaign'],
    must_mention: '已达上限',
  },
  {
    desc: 'M10102 招募：素质位计算漏加战役号偏移（+360 删掉，#469）',
    file: 'ere/page/page-campaign.js',
    find: '  const talent_slot = era_flag.hero_campaign_active + 360; // LOCAL = FLAG:400 + 360\n  EraChara.get(recruited).talent.set(talent_slot, 1);',
    replace:
      '  const talent_slot = era_flag.hero_campaign_active; // 变异：漏加 360\n  EraChara.get(recruited).talent.set(talent_slot, 1);',
    tests: ['page-campaign'],
    must_mention: 'TALENT:(400+360)=361 点亮',
  },
  {
    desc: 'M10103 派遣：临死中角色排除检查失效（<1 改 <0，#469）',
    file: 'ere/page/page-campaign.js',
    find: '    if (EraChara.get(result).base.get(0) < 1) {\n      continue; // 临死中的角色排除\n    }',
    replace:
      '    if (EraChara.get(result).base.get(0) < 0) {\n      continue; // 变异：临死检查失效\n    }',
    tests: ['page-campaign'],
    must_mention: '临死中（BASE:0 < 1）',
  },
  {
    desc: 'M10104 派遣：魔王之影检查删除（#469）',
    file: 'ere/page/page-campaign.js',
    find: '    if (EraChara.get(result).talent.get(292)) {\n      era.print(`由于${chara_name(result)}是魔王之影而无法派遣`);\n      await era.waitAnyKey();\n      continue;\n    }',
    replace: '    // 变异：魔王之影检查删除',
    tests: ['page-campaign'],
    must_mention: '魔王之影',
  },
  {
    desc: 'M10105 派遣：已派遣检查失效（=== 12 改 === 120，#469）',
    file: 'ere/page/page-campaign.js',
    find: '    if (EraChara.get(result).cflag.get(1) === 12) {\n      era.print(`${chara_name(result)}已经被派遣了`);\n      await era.waitAnyKey();\n      continue;\n    }',
    replace:
      '    if (EraChara.get(result).cflag.get(1) === 120) {\n      era.print(`${chara_name(result)}已经被派遣了`); // 变异：条件失效\n      await era.waitAnyKey();\n      continue;\n    }',
    tests: ['page-campaign'],
    must_mention: '已经被派遣了',
  },
  {
    desc: 'M10106 派遣：其他状态检查反转（!== 0 改 === 0，把待机者误挡、其他状态放行，#469）',
    file: 'ere/page/page-campaign.js',
    find: '    if (EraChara.get(result).cflag.get(1) !== 0) {\n      era.print(`${chara_name(result)}当前无法被派遣`);\n      await era.waitAnyKey();\n      continue;\n    }',
    replace:
      '    if (EraChara.get(result).cflag.get(1) === 0) {\n      era.print(`${chara_name(result)}当前无法被派遣`); // 变异：条件反转\n      await era.waitAnyKey();\n      continue;\n    }',
    tests: ['page-campaign'],
    must_mention: '其他状态（CFLAG:1 == 2，侵攻中）',
  },
  {
    desc: 'M10107 派遣：目标阶层重置漏归零（0 改 1，#469）',
    file: 'ere/page/page-campaign.js',
    find: '\n    EraChara.get(result).cflag.set(520, 0);',
    replace: '    EraChara.get(result).cflag.set(520,  1); // 变异：应归 0',
    tests: ['page-campaign'],
    must_mention: '目标阶层重置',
  },
  {
    desc: 'M10108 SELECT_CAMPAIGN：深度重置（FLAG:401 = 0）删除（#469）',
    file: 'ere/page/page-campaign.js',
    find: '  era_flag.campaign_story_progress = 0; // FLAG:401 = 0 深度重置\n  return 0;',
    replace: `  // 变异：深度重置删除
  return 0;`,
    tests: ['page-campaign'],
    must_mention: '深度重置',
  },
  {
    desc: 'M10109 select_campaign：campaign_set 范围检查失效（<= 20 改 <= 2000，#469）',
    file: 'ere/page/page-campaign.js',
    find: `  if (result >= 1 && result <= 20) {`,
    replace: `  if (result >= 1 && result <= 2000) {`,
    tests: ['page-campaign'],
    must_mention: '超出 1-20 声明空间的输入不派发 CAMPAIGN_SET',
  },
  {
    desc: 'M10110 菜单头部：战役进行中的按钮分支条件反转（=== 0 改 !== 0，#469）',
    file: 'ere/page/page-campaign.js',
    find: `    if (active === 0) {
      era.printButton('行动选择', 0);
    } else {`,
    replace: `    if (active !== 0) {
      era.printButton('行动选择', 0); // 变异：分支条件反转
    } else {`,
    tests: ['page-campaign'],
    must_mention: 'FLAG:400 == 0 时只显示',
  },
  {
    desc: 'M10111 campaign_room_1：楼层门槛 off-by-one（> 3 改 >= 3，#469）',
    file: 'ere/page/page-campaign-1.js',
    find: `function campaign_room_1(floor) {
  return floor > 3 ? 502 : 0;
}`,
    replace: `function campaign_room_1(floor) {
  return floor >= 3 ? 502 : 0; // 变异：off-by-one
}`,
    tests: ['dungeon-room'],
    must_mention: 'campaign_room_1',
  },
  {
    desc: 'M10112 campaign_room_extra_1：位 1（种付奴隶）累加值改错（+= 2 改 += 1，#469）',
    file: 'ere/page/page-campaign-1.js',
    find: `  if (floor > 5) {
    extra += 2;
  }
  return extra;
}`,
    replace: `  if (floor > 5) {
    extra += 1; // 变异：位值改错，与位 0 混淆
  }
  return extra;
}`,
    tests: ['dungeon-room'],
    must_mention: 'campaign_room_extra_1',
  },
  {
    desc: 'M10113 CAMPAIGN_TRAP_1：6 层火炎放射档漏登记（删 [305, 78]，#469）',
    file: 'ere/page/page-campaign-1.js',
    find: `  [304, 82],
  [305, 78],
  [312, 72],`,
    replace: `  [304, 82],
  // 变异：[305, 78] 删除
  [312, 72],`,
    tests: ['dungeon-trap'],
    must_mention: '6 层火炎放射',
  },
  {
    desc: 'M10114 CAMPAIGN_EQUIP_SELECT_1：4 层戒指号改错（314 改 313，与 3 层混淆，#469）',
    file: 'ere/page/page-campaign-1.js',
    find: `  [4, 314], // 衰弱の指輪`,
    replace: `  [4, 313], // 变异：与 3 层混淆`,
    tests: ['equip-system'],
    must_mention: '4 层：衰弱の指輪',
  },
  {
    desc: 'M10115 CAMPAIGN_MONSTER_LIST_1：DICE 下标偏移（table[dice] 改 table[(dice + 1) % 3]，#469）',
    file: 'ere/page/page-campaign-1.js',
    find: `  const dice = rand(3);
  const ids = MONSTER_IDS_BY_FLOOR.get(floor);
  return ids ? ids[dice] : 0;`,
    replace: `  const dice = rand(3);
  const ids = MONSTER_IDS_BY_FLOOR.get(floor);
  return ids ? ids[(dice + 1) % 3] : 0; // 变异：下标偏移`,
    tests: ['dungeon-battle'],
    must_mention: '1 层 DICE 0',
  },
  {
    desc: 'M10124 CAMPAIGN_STORY_1：5 档漏收尾行（删「报告结束」行，#469 需求审查）',
    file: 'ere/page/page-campaign-1.js',
    find: `    '最后一战一触即发',
    '――水晶球映出的报告到这就结束了',
  ],
];`,
    replace: `    '最后一战一触即发',
  ],
];`,
    tests: ['dungeon-main'],
    must_mention: '5 档的行数',
  },
  {
    desc: 'M10125 招募：调用点不传 char_make_inport（退回 #494 前的写法，异国勇者判定在战役路径上恒不通过）',
    file: 'ere/page/page-campaign.js',
    find: '    () => char_make_inport(1, rand_n),',
    replace: '    undefined, // 变异：不注入异国勇者判定',
    tests: ['page-campaign'],
    must_mention: '素质位点亮在导入的异国勇者 3 号身上',
  },
  {
    desc: 'M10200 PAGE-CONFIG 处女献上后续发生方式写入错位（RESULT-1 → RESULT）',
    file: 'ere/page/page-config.js',
    find: 'era_flag.virgin_conceded_mode = result - 1;',
    replace: 'era_flag.virgin_conceded_mode = result;',
    tests: ['page-config'],
    must_mention: 'virgin_conceded_mode = RESULT-1',
  },
  {
    desc: 'M10201 PAGE-CONFIG 阴茎档位回显文案错位（巨根 → 短小）',
    file: 'ere/page/page-config.js',
    find: "'《巨根》',",
    replace: "'《短小》',",
    tests: ['page-config'],
    must_mention: '并回显名称',
  },
  {
    desc: 'M10202 PAGE-CONFIG 阴茎的状态写入值偏移（result → result+1）',
    file: 'ere/page/page-config.js',
    find: 'EraChara.get(0).talent.set(318, result);',
    replace: 'EraChara.get(0).talent.set(318,  result + 1);',
    tests: ['page-config'],
    must_mention: '并回显名称',
  },
  {
    desc: 'M10203 PAGE-CONFIG 自动提升角色能力三态循环清位不全（漏清位 36）',
    file: 'ere/page/page-config.js',
    find: 'v = v - SETTING_MASK.AUTO_PROMOTE - SETTING_MASK.AUTO_PROMOTE_MAIN_ONLY;',
    replace: 'v = v - SETTING_MASK.AUTO_PROMOTE;',
    tests: ['page-config'],
    must_mention: '三态循环',
  },
  {
    desc: 'M10204 PAGE-CONFIG 勇者相关杂项开关位号错位（local-22 → local-23）',
    file: 'ere/page/page-config.js',
    find: 'local - 22,',
    replace: 'local - 23,',
    tests: ['page-config'],
    must_mention: 'FLAG:8 位 0-3 独立切换',
  },
  {
    desc: 'M10205 PAGE-CONFIG 翻页丢失循环（漏 % 2，页码会越过 1）',
    file: 'ere/page/page-config.js',
    find: 'return (page + 1) % 2;',
    replace: 'return page + 1;',
    tests: ['page-config'],
    must_mention: '翻页在 0/1 间循环',
  },
  {
    desc: 'M10206 PAGE-CONFIG 过滤状态摘要标签错位（爱抚 → 爱抚2）',
    file: 'ere/page/page-config.js',
    find: "const SHORT_LABELS = ['爱抚', '器具', '私处类', '肛门类', 'SM系'];",
    replace:
      "const SHORT_LABELS = ['爱抚2', '器具', '私处类', '肛门类', 'SM系'];",
    tests: ['page-config'],
    must_mention: '按位〇/× 摘要',
  },
  {
    desc: 'M10207 PAGE-CONFIG INVERTBIT 两支写反（置位与清位互换）',
    file: 'ere/page/page-config.js',
    find: 'return getbit(v, n) ? v - 2 ** n : v + 2 ** n;',
    replace: 'return getbit(v, n) ? v + 2 ** n : v - 2 ** n;',
    tests: ['page-config'],
    must_mention: 'INVERTBIT FLAG:5 逐位切换',
  },
  {
    desc: 'M10208 PAGE-CONFIG 勇者投降后的凌辱初始状态文案写反（许可/禁止互换）',
    file: 'ere/page/page-config.js',
    find: "getbit(v5, SETTING_BIT.HERO_CONCEDED_LEWD) ? '许可' : '禁止'",
    replace: "getbit(v5, SETTING_BIT.HERO_CONCEDED_LEWD) ? '禁止' : '许可'",
    tests: ['page-config'],
    must_mention: '首屏渲染 page 0',
  },
  // —— #502：medal_bonus 与 sengen_video 族 ——
  {
    desc: 'M10726 勋章首档阈值 5 改 4（6 枚落 100 档的边界被吃掉，#502）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  { over: 5, bonus: 101 },',
    replace: '  { over: 4, bonus: 101 }, // 变异：阈值挪一格',
    tests: ['page-invasion'],
    must_mention: 'medal_bonus 档位',
  },
  {
    desc: 'M10727 勋章最高档数值 160 改 150（501 枚的补正少一档，#502）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  { over: 500, bonus: 160 },',
    replace: '  { over: 500, bonus: 150 }, // 变异：数值改坏',
    tests: ['page-invasion'],
    must_mention: 'medal_bonus 档位',
  },
  {
    desc: 'M10728 勋章分档条件方向改坏（medals > over 改 >=，档界整体下移一档，#502）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  const tier = MEDAL_TIERS.find((t) => medals > t.over);',
    replace: '  const tier = MEDAL_TIERS.find((t) => medals >= t.over);',
    tests: ['page-invasion'],
    must_mention: 'medal_bonus 档位',
  },
  {
    desc: 'M10729 勋章补正提示不打印（PRINTFORMW 整支删除，#502）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: `  era.print(
    chara_nickname(cid) + '的勋章补正　x' + (tier.bonus / 100).toFixed(2),
  );`,
    replace: '  // 变异：补正提示不打印',
    tests: ['page-invasion'],
    must_mention: 'medal_bonus 提示',
  },
  {
    desc: 'M10730 {值,N} 定宽少一列（padStart(width) 改 width - 1，#502）',
    file: 'ere/page/page-invasion.js',
    find: '  return pad_left(String(value), width);',
    replace: '  return pad_left(String(value), width - 1); // 变异：宽度少一列',
    tests: ['page-invasion'],
    must_mention: '顶栏左格：库存 7-3=4 补到 3 位',
  },
  {
    desc: 'M10731 无库存检查反向（!== 999 改 === 999：无库存时反而放行未知输入、[999] 被吃掉，#502）',
    file: 'ere/page/page-invasion.js',
    find: '    if (stock === 0 && result !== 999) {',
    replace: '    if (stock === 0 && result === 999) { // 变异：检查反向',
    tests: ['page-invasion'],
    must_mention: '预置输入已耗尽',
  },
  {
    desc: 'M10732 投放数量的入账改坏（9011 += count 改 += 1，#502）',
    file: 'ere/page/page-invasion.js',
    find: '      era_exflag.crystal_ball_deployed += count; // EX_FLAG:9011 += RESULT\n      // sengen_video_bonus 的返回值即回写后的投放数',
    replace:
      '      era_exflag.crystal_ball_deployed += 1; // 变异：只记 1 部\n      // sengen_video_bonus 的返回值即回写后的投放数',
    tests: ['page-invasion'],
    must_mention: 'EX_FLAG:9011 += RESULT',
  },
  {
    desc: 'M10733 加成后的数漏写流行度（9012 += placed 整行删除，#502）',
    file: 'ere/page/page-invasion.js',
    find: '        era_exflag.crystal_ball_popularity += placed;\n        era_exflag.crystal_ball_expire += placed;\n      } else {',
    replace:
      '        // 变异：流行度不累加\n        era_exflag.crystal_ball_expire += placed;\n      } else {',
    tests: ['page-invasion'],
    must_mention: 'EX_FLAG:9012 += 加成后的 RESULT',
  },
  {
    desc: 'M10734 投放成败条件放宽（placed >= 1 改 >= 0：0 部也算成功，#502）',
    file: 'ere/page/page-invasion.js',
    find: '      const placed = sengen_video_bonus(count, 0, rand);\n      if (placed >= 1) {',
    replace:
      '      const placed = sengen_video_bonus(count, 0, rand);\n      if (placed >= 0) {',
    tests: ['page-invasion'],
    must_mention: '加成为 0 走失败支',
  },
  {
    desc: 'M10735 加成模式条件反向（mode !== 0 改 === 0：#502 两档的随机序列互换）',
    file: 'ere/page/page-invasion.js',
    find: '  if (mode !== 0) {',
    replace: '  if (mode === 0) { // 变异：模式条件反向',
    tests: ['page-invasion'],
    must_mention: '随机序列耗尽或越界',
  },
  {
    desc: 'M10736 缩水系数改坏（times(placed, 0.8) 改 0.2，#502）',
    file: 'ere/page/page-invasion.js',
    find: '  if (rand(3) === 0) placed = times(placed, 0.8);',
    replace:
      '  if (rand(3) === 0) placed = times(placed, 0.2); // 变异：系数改坏',
    tests: ['page-invasion'],
    must_mention: 'MODE 0 的缩水系数：10 × 0.80 = 8',
  },
  {
    desc: 'M10737 缩水的骰点条件改坏（rand(3) === 0 改 === 1，#502）',
    file: 'ere/page/page-invasion.js',
    find: '  if (rand(3) === 0) placed = times(placed, 0.8);',
    replace:
      '  if (rand(3) === 1) placed = times(placed, 0.8); // 变异：骰点条件改坏',
    tests: ['page-invasion'],
    must_mention: 'EX_FLAG:9012 += 加成后的 RESULT',
  },
  {
    desc: 'M10738 增强效果的封顶改坏（M*2 改 M*3，#502）',
    file: 'ere/page/page-invasion.js',
    find: '      if (grown > before * 2) grown = before * 2;',
    replace:
      '      if (grown > before * 3) grown = before * 3; // 变异：封顶放宽',
    tests: ['page-invasion'],
    must_mention: '封顶 M*2',
  },
  {
    desc: 'M10739 延长时长的保底删除（(9013 - M) < 1 → M + 1 整支删掉，#502）',
    file: 'ere/page/page-invasion.js',
    find: '      if (grown - before < 1) grown = before + 1;',
    replace: '      // 变异：保底删除',
    tests: ['page-invasion'],
    must_mention: '保底 +1',
  },
  {
    desc: 'M10740 奸商的犒赏扣款倍率改坏（M*5000 改 M*500，#502）',
    file: 'ere/page/page-invasion.js',
    find: '            era_flag.money -= base * 5000; // MONEY -= (M * 5000)',
    replace: '            era_flag.money -= base * 500; // 变异：少扣一个零',
    tests: ['page-invasion'],
    must_mention: 'MONEY -= M*5000',
  },
  {
    desc: 'M10741 增强效果的支付金额改坏（50000 改 5000，#502）',
    file: 'ere/page/page-invasion.js',
    find: "          era.print('犒赏了奸商50000G');\n          era_flag.money -= 50000;",
    replace:
      "          era.print('犒赏了奸商50000G');\n          era_flag.money -= 5000; // 变异：支付金额改坏",
    tests: ['page-invasion'],
    must_mention: 'MONEY -= 50000',
  },
  {
    desc: 'M10742 增强段第一枚骰子的上界改坏（RAND:5 改 RAND:10，#502）',
    file: 'ere/page/page-invasion.js',
    find: '      let grown = times(before, 1.2); // TIMES EX_FLAG:9012, 1.20\n      if (rand(5) === 0) grown = times(grown, 1.6);',
    replace:
      '      let grown = times(before, 1.2); // TIMES EX_FLAG:9012, 1.20\n      if (rand(10) === 0) grown = times(grown, 1.6); // 变异：上界改坏',
    tests: ['page-invasion'],
    must_mention: '增强段的两枚骰子：先是 RAND:5',
  },
  {
    desc: 'M10743 延长段第一枚骰子的上界改坏（RAND:5 改 RAND:4，#502）',
    file: 'ere/page/page-invasion.js',
    find: '      let grown = times(before, 1.2); // TIMES EX_FLAG:9013, 1.20\n      if (rand(5) === 0) grown = times(grown, 1.6);',
    replace:
      '      let grown = times(before, 1.2); // TIMES EX_FLAG:9013, 1.20\n      if (rand(4) === 0) grown = times(grown, 1.6); // 变异：上界改坏',
    tests: ['page-invasion'],
    must_mention: '延长段的两枚骰子与增强段同款',
  },
  // —— #502 追加：PRINTFORMW 等键的四条检查（验收抽样发现缺号段后补，M10748-M10751）——
  {
    desc: 'M10748 MEDAL_BONUS 的补正提示后不等键（PRINTFORMW 的 WAIT 删除）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: `  await era.waitAnyKey(); // PRINTFORMW 的 WAIT
  return tier.bonus;`,
    replace: `  // 变异：补正提示后不等键
  return tier.bonus;`,
    tests: ['page-invasion'],
    must_mention: 'medal_bonus 提示后等键（PRINTFORMW）',
  },
  // —— #724 返工：恢复 M10749/M10750——先前删除判断有误，这两条守的
  // 分支内等键（PRINTFORMW）负责确认投放结果；收口处不再补等键
  {
    desc: 'M10749 [1] 投放成功支不等键（PRINTFORMW 删除）',
    file: 'ere/page/page-invasion.js',
    find: '        await era.waitAnyKey(); // PRINTFORMW 的 WAIT\n        era_exflag.crystal_ball_popularity += placed;\n        era_exflag.crystal_ball_expire += placed;\n      } else {',
    replace:
      '        // 变异：成功投放后不等键\n        era_exflag.crystal_ball_popularity += placed;\n        era_exflag.crystal_ball_expire += placed;\n      } else {',
    tests: ['page-invasion'],
    must_mention: '成功投放后等键（PRINTFORMW）',
  },
  {
    desc: 'M10750 [1] 投放失败支不等键（PRINTFORMW 删除）',
    file: 'ere/page/page-invasion.js',
    find: "        era_exflag.crystal_ball_expire += placed;\n      } else {\n        era.print('投放，似乎失败了。');\n        await era.waitAnyKey(); // PRINTFORMW 的 WAIT",
    replace:
      "        era_exflag.crystal_ball_expire += placed;\n      } else {\n        era.print('投放，似乎失败了。');\n        // 变异：投放失败后不等键",
    tests: ['page-invasion'],
    must_mention: '投放失败后等键（PRINTFORMW）',
  },
  {
    desc: 'M10751 [2] 奸商代理成功支不等键（PRINTFORMW 删除）',
    file: 'ere/page/page-invasion.js',
    find: '        await era.waitAnyKey(); // PRINTFORMW 的 WAIT\n        era_exflag.crystal_ball_popularity += placed;\n        era_exflag.crystal_ball_expire += placed;\n        if (base * 5000 < era_flag.money) {',
    replace:
      '        // 变异：奸商成功投放后不等键\n        era_exflag.crystal_ball_popularity += placed;\n        era_exflag.crystal_ball_expire += placed;\n        if (base * 5000 < era_flag.money) {',
    tests: ['page-invasion'],
    must_mention: '奸商成功投放后等键（PRINTFORMW）',
  },
  {
    desc: 'M10752 [0] 怪物出兵：怪物减半写成三等分（/2 改 /3）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '        const halved = Math.trunc((era.get(`item:${i}`) || 0) / 2);',
    replace:
      '        const halved = Math.trunc((era.get(`item:${i}`) || 0) / 3); // 变异：三等分',
    tests: ['page-invasion'],
    must_mention: 'ITEM:MON_ID /= 2',
  },
  {
    desc: 'M10753 [0] 怪物出兵：战力系数除数的分母改坏（/9 改 /8）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '        sinkou += mon_atk * (Math.trunc(halved / 9) + 1);',
    replace:
      '        sinkou += mon_atk * (Math.trunc(halved / 8) + 1); // 变异：分母改坏',
    tests: ['page-invasion'],
    must_mention: 'SINKOU 累加后 /20',
  },
  {
    desc: 'M10754 [0] 怪物出兵：战力系数的 +1 改 +2',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '        sinkou += mon_atk * (Math.trunc(halved / 9) + 1);',
    replace:
      '        sinkou += mon_atk * (Math.trunc(halved / 9) + 2); // 变异：+2',
    tests: ['page-invasion'],
    must_mention: '两队累加',
  },
  {
    desc: 'M10755 [0] 怪物出兵：战力归一的分母改坏（/20 改 /10）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '      sinkou = Math.trunc(sinkou / 20);\n      // 威望修正（与魔力分支同构，共用一套五档）',
    replace:
      '      sinkou = Math.trunc(sinkou / 10); // 变异：分母改坏\n      // 威望修正（与魔力分支同构，共用一套五档）',
    tests: ['page-invasion'],
    must_mention: 'SINKOU 累加后 /20',
  },
  {
    desc: 'M10756 [0] 600 只门槛放松（600 改 500）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: 'const MONSTER_THRESHOLD = 600;',
    replace: 'const MONSTER_THRESHOLD = 500; // 变异：门槛放松',
    tests: ['page-invasion'],
    must_mention: '599 只仍不够 600',
  },
  {
    desc: 'M10757 [0] 特殊兵种的 E:1 加成条件反向（!= 0 改 == 0）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '        if (mon.special !== 0) mon_atk += mon.level; // 特殊\n        if (mon.magic !== 0) mon_atk += mon.level; // 魔法\n        const halved',
    replace:
      '        if (mon.special === 0) mon_atk += mon.level; // 变异：条件反向\n        if (mon.magic !== 0) mon_atk += mon.level; // 魔法\n        const halved',
    tests: ['page-invasion'],
    must_mention: 'SINKOU 累加后 /20',
  },
  {
    desc: 'M10758 [0] 魔法兵种的 E:1 加成条件反向（!= 0 改 == 0）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '        if (mon.magic !== 0) mon_atk += mon.level; // 魔法\n        const halved',
    replace:
      '        if (mon.magic === 0) mon_atk += mon.level; // 变异：条件反向\n        const halved',
    tests: ['page-invasion'],
    must_mention: 'SINKOU 累加后 /20',
  },
  {
    desc: 'M10759 [0] MONSTER_DATA 的队列参数改坏（line 0 改 1）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '        monster_data(i, 0, 0, -1, -1, rand); // CALL MONSTER_DATA, MON_ID, 0, 0',
    replace: '        monster_data(i, 1, 0, -1, -1, rand); // 变异：队列改坏',
    tests: ['page-invasion'],
    must_mention: 'SINKOU 累加后 /20',
  },
  {
    desc: 'M10760 [0] 威望失败档的返回改坏（RETURN 1 改 0）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: "      if (tier.failed) {\n        era.print('侵攻失败'); // PRINTW\n        await era.waitAnyKey();\n        return 1; // 与魔力分支同款的早退（不结算、不消耗后续流程）\n      }",
    replace:
      "      if (tier.failed) {\n        era.print('侵攻失败'); // PRINTW\n        await era.waitAnyKey();\n        return 0; // 变异：不耗回合\n      }",
    tests: ['page-invasion'],
    must_mention: '侵攻失败早退',
  },
  {
    desc: 'M10761 [0] 战力提示行文案改坏（怪物的战斗力 → 战斗力）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: "      }\n      era.print('怪物的战斗力　' + sinkou + '点'); // PRINTFORMW",
    replace:
      "      }\n      era.print('战斗力　' + sinkou + '点'); // 变异：漏「怪物的」",
    tests: ['page-invasion'],
    must_mention: '怪物的战斗力',
  },
  {
    desc: 'M10762 [0] 结果段封顶值改坏（10000*10 改 10000*5）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    // 人间界/精灵/龙/天界（已征服）：封顶 100000 + 强制征收\n    sinkou = Math.min(sinkou, 10000 * 10);',
    replace:
      '    // 人间界/精灵/龙/天界（已征服）：封顶 100000 + 强制征收\n    sinkou = Math.min(sinkou, 10000 * 5);',
    tests: ['page-invasion'],
    must_mention: 'SINKOU 封到 100000',
  },
  {
    desc: 'M10763 [0] 结果段战利品倍率改坏（×10 改 ×5）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    era.print(`得到了${sinkou * 10}点的战利品！`); // PRINTFORMW',
    replace:
      '    era.print(`得到了${sinkou * 5}点的战利品！`); // 变异：倍率改坏',
    tests: ['page-invasion'],
    must_mention: '未征服 → 战利品',
  },
  {
    desc: 'M10764 [0] 结果段资金入账漏掉（MONEY += SINKOU*10 改 += 1）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    era.print(`得到了${sinkou * 10}点的战利品！`); // PRINTFORMW\n    await era.waitAnyKey();\n    era_flag.money += sinkou * 10;',
    replace:
      '    era.print(`得到了${sinkou * 10}点的战利品！`); // PRINTFORMW\n    await era.waitAnyKey();\n    era_flag.money += 1;',
    tests: ['page-invasion'],
    must_mention: 'MONEY += SINKOU*10',
  },
  {
    desc: 'M10765 [0] 5% 抓捕的阈值改坏（< 5 改 < 6）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  // 5% 概率抓到负隅顽抗的勇者（GET_ENEMY 返回 0 = 人数上限早退）\n  if (rand(100) < 5) {',
    replace:
      '  // 5% 概率抓到负隅顽抗的勇者（GET_ENEMY 返回 0 = 人数上限早退）\n  if (rand(100) < 6) { // 变异：阈值改坏',
    tests: ['page-invasion'],
    must_mention: '5% 抓捕未命中',
  },
  {
    desc: 'M10766 [3] 掠夺战力来源改坏（气力 /25 改 /20）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: "      sinkou = Math.floor(EraChara.get(0).base.willpower / 25);\n      EraChara.get(0).base.willpower = Math.floor(\n        EraChara.get(0).base.willpower / 2,\n      );\n      era.print('魔王的力量　' + sinkou + '点'); // PRINTFORMW",
    replace:
      "      sinkou = Math.floor(EraChara.get(0).base.willpower / 20);\n      EraChara.get(0).base.willpower = Math.floor(\n        EraChara.get(0).base.willpower / 2,\n      );\n      era.print('魔王的力量　' + sinkou + '点'); // PRINTFORMW",
    tests: ['page-invasion'],
    must_mention: '掠夺路线 SINKOU/20',
  },
  {
    desc: 'M10767 [3] 掠夺路线不扣气力（BASE:0:1 /= 2 整行删除）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: "      sinkou = Math.floor(EraChara.get(0).base.willpower / 25);\n      EraChara.get(0).base.willpower = Math.floor(\n        EraChara.get(0).base.willpower / 2,\n      );\n      era.print('魔王的力量　' + sinkou + '点'); // PRINTFORMW",
    replace:
      "      sinkou = Math.floor(EraChara.get(0).base.willpower / 25);\n      // 变异：不扣气力\n      era.print('魔王的力量　' + sinkou + '点'); // PRINTFORMW",
    tests: ['page-invasion'],
    must_mention: 'BASE:0:1 /= 2',
  },
  {
    desc: 'M10768 [3] 勇者补正漏掉等级（+100 改 +0）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '      const hero_bonus = EraChara.get(yusya_i).cflag.level + 100; // TMP2_I',
    replace:
      '      const hero_bonus = EraChara.get(yusya_i).cflag.level; // 变异：漏 +100',
    tests: ['page-invasion'],
    must_mention: '掠夺路线 SINKOU/20',
  },
  {
    desc: 'M10769 [3] 勋章补正传错实参（勇者号改 0）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '      sinkou = Math.floor((sinkou * (await medal_bonus(yusya_i))) / 100);',
    replace:
      '      sinkou = Math.floor((sinkou * (await medal_bonus())) / 100);',
    tests: ['page-invasion'],
    must_mention: 'MONEY += SINKOU',
  },
  {
    desc: 'M10770 [3] 掠夺结算的金额倍率改坏（MONEY += SINKOU 改 * 10）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  era_flag.money += sinkou; // MONEY += SINKOU',
    replace: '  era_flag.money += sinkou * 10; // 变异：倍率改坏',
    tests: ['page-invasion'],
    must_mention: 'MONEY += SINKOU',
  },
  {
    desc: 'M10771 [3] 掠夺经验的分母改坏（/20 改 /10）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  const exp_gain = Math.floor(sinkou / 20); // SINKOU / 20',
    replace: '  const exp_gain = Math.floor(sinkou / 10); // 变异：分母改坏',
    tests: ['page-invasion'],
    must_mention: 'SINKOU/20',
  },
  {
    desc: 'M10772 [3] 掠夺经验不入角色账（EXP:YUSYA_I:80 += 整行删除）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  const exp_gain = Math.floor(sinkou / 20); // SINKOU / 20\n  EraChara.get(yusya_i).exp.battle_exp += exp_gain;',
    replace:
      '  const exp_gain = Math.floor(sinkou / 20); // SINKOU / 20\n  // 变异：经验不入账',
    tests: ['page-invasion'],
    must_mention: 'EXP:YUSYA_I:80',
  },
  {
    desc: 'M10773 [3] 善恶值减量改坏（KARMA -5 改 -1）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  karma(yusya_i, -5); // CALL KARMA, YUSYA_I, -5',
    replace: '  karma(yusya_i, -1); // 变异：减量改坏',
    tests: ['page-invasion'],
    must_mention: 'karma -5',
  },
  {
    desc: 'M10774 [3] 掠夺结算的封顶值改坏（10000*10 改 10000*9）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    // （已征服）：封顶 100000 + 强行征收到\n    sinkou = Math.min(sinkou, 10000 * 10);',
    replace:
      '    // （已征服）：封顶 100000 + 强行征收到\n    sinkou = Math.min(sinkou, 10000 * 9);',
    tests: ['page-invasion'],
    must_mention: '封到 100000',
  },
  {
    desc: 'M10775 [3] 派遣条件：体力门槛反向（< 1 改 < 0）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  if (EraChara.get(cid).base.stamina < 1) return true; // 体力为 0\n  if (cid === 0) return true; // COUNT == 0（魔王自己）',
    replace:
      '  if (EraChara.get(cid).base.stamina < 0) return true; // 变异：门槛反向\n  if (cid === 0) return true; // COUNT == 0（魔王自己）',
    tests: ['page-invasion'],
    must_mention: '预置输入已耗尽',
  },
  {
    desc: 'M10776 [3] 派遣条件：漏掉「魔王自己」（cid === 0 整行删除）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  if (cid === 0) return true; // COUNT == 0（魔王自己）\n  if (EraChara.get(cid).cflag.state !== 0) return true; // CFLAG:1 != 0',
    replace:
      '  // 变异：漏掉魔王自己\n  if (EraChara.get(cid).cflag.state !== 0) return true; // CFLAG:1 != 0',
    tests: ['page-invasion'],
    must_mention: '预置输入已耗尽',
  },
  {
    desc: 'M10777 [3] 派遣条件：待机条件反向（!== 0 改 === 0）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  if (EraChara.get(cid).cflag.state !== 0) return true; // CFLAG:1 != 0',
    replace:
      '  if (EraChara.get(cid).cflag.state === 0) return true; // 变异：条件反向',
    tests: ['page-invasion'],
    must_mention: '预置输入已耗尽',
  },
  {
    desc: 'M10778 [3] 派遣条件：未驯服的 AND 改 OR（持有魔之刻印也被筛掉）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  if (\n    EraChara.get(cid).cflag.sale_and_assistant === 0 &&\n    EraChara.get(cid).talent.demon_seal === 0\n  ) {\n    return true;\n  }',
    replace:
      '  if (\n    EraChara.get(cid).cflag.sale_and_assistant === 0 ||\n    EraChara.get(cid).talent.demon_seal === 0\n  ) {\n    return true;\n  }',
    tests: ['page-invasion'],
    must_mention: '1 号进列表',
  },
  {
    desc: 'M10779 [3] 派遣条件：孕妇开关的位号改坏（FLAG:5 位 10 改位 11）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  // 配置页的 [10] 开关）\n  if (\n    EraChara.get(cid).talent.pregnant === 1 &&\n    getbit(era_flag.game_settings, SETTING_BIT.PREGNANCY_INTERCEPT) === 0\n  ) {',
    replace:
      '  // 配置页的 [10] 开关）\n  if (\n    EraChara.get(cid).talent.pregnant === 1 &&\n    getbit(era_flag.game_settings, SETTING_BIT.SELF_INTRO) === 0\n  ) {',
    tests: ['page-invasion'],
    must_mention: '1 号进列表',
  },
  {
    desc: 'M10780 [3] 派遣条件：孕妇开关的取值条件反向（=== 0 改 === 1）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  // 配置页的 [10] 开关）\n  if (\n    EraChara.get(cid).talent.pregnant === 1 &&\n    getbit(era_flag.game_settings, SETTING_BIT.PREGNANCY_INTERCEPT) === 0\n  ) {',
    replace:
      '  // 配置页的 [10] 开关）\n  if (\n    EraChara.get(cid).talent.pregnant === 1 &&\n    getbit(era_flag.game_settings, SETTING_BIT.PREGNANCY_INTERCEPT) === 1\n  ) {',
    tests: ['page-invasion'],
    must_mention: '预置输入已耗尽',
  },
  {
    desc: 'M10781 [3] 无候选早退的条件反向（=== 0 改 < 0）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: "  if (candidates === 0) {\n    era.print('没有勇者可进行侵攻。');",
    replace: "  if (candidates < 0) {\n    era.print('没有勇者可进行侵攻。');",
    tests: ['page-invasion'],
    must_mention: '预置输入已耗尽',
  },
  {
    desc: 'M10782 [3] MAX_PAGE 少减一（max_page -= 1 整行删除）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  max_page -= 1;',
    replace: '  // 变异：少减一',
    tests: ['page-invasion'],
    must_mention: 'max_page == 0',
  },
  {
    desc: 'M10783 [3] 下一页的页码检查放宽（< max_page 改 < max_page + 1）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '      if (state.no_page < max_page) {\n        state.no_page += 1;\n      }',
    replace:
      '      if (state.no_page < max_page + 1) {\n        state.no_page += 1;\n      }',
    tests: ['page-invasion'],
    must_mention: 'max_page == 0',
  },
  {
    desc: 'M10784 [3] 页窗起点少一（t_lcount 初值去掉 +1）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    let t_lcount = NUM_PAGE * state.no_page + 1;',
    replace: '    let t_lcount = NUM_PAGE * state.no_page; // 变异：起点少一',
    tests: ['page-invasion'],
    must_mention: '页窗条件',
  },
  {
    desc: 'M10785 [3] 页窗上界放宽（>= 改 >）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '        t_lcount >= (state.no_page + 1) * NUM_PAGE ||',
    replace: '        t_lcount > (state.no_page + 1) * NUM_PAGE ||',
    tests: ['page-invasion'],
    must_mention: '页窗条件',
  },
  {
    desc: 'M10786 [3] 列表窗口起点条件改坏（cid < list_pos 改 <=）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '      if (cid < state.list_pos) continue; // FOR COUNT, LIST_POS, CHARANUM',
    replace: '      if (cid <= state.list_pos) continue; // 变异：条件改坏',
    tests: ['page-invasion'],
    must_mention: '页窗条件',
  },
  {
    desc: 'M10787 [3] 列表游标不推进（LIST_POS = cid 整行删除）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '      life_list_item(cid);\n      t_lcount += 1;\n      state.list_pos = cid;',
    replace: '      life_list_item(cid);\n      t_lcount += 1;',
    tests: ['page-invasion'],
    must_mention: '页窗条件',
  },
  {
    desc: 'M10788 invasion_event 分发骰的上界改坏（RAND:10 改 RAND:9）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  const local = rand(10); // LOCAL = RAND:10',
    replace: '  const local = rand(9); // 变异：上界改坏',
    tests: ['page-invasion'],
    must_mention: 'RAND:10',
  },
  {
    desc: 'M10789 invasion_event_fort 检查按 C 式「&& 优先」读错（左结合改先 || 后 &&，#503 审查订正）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    (era_flag.get(sindo) !== 0 || inv_type !== 0) &&\n    inv_type !== 2 &&\n    inv_type !== 3',
    replace:
      '    era_flag.get(sindo) !== 0 ||\n    (inv_type !== 0 && inv_type !== 2 && inv_type !== 3)',
    tests: ['page-invasion'],
    must_mention: '左结合读法',
  },
  {
    desc: 'M10790 invasion_event 分发：fort 与 challenge 两分支对调',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  if (local === 9) {\n    return await invasion_event_fort(area, sindo, inv_type, state, rand);\n  }',
    replace:
      '  if (local === 8) {\n    return await invasion_event_fort(area, sindo, inv_type, state, rand); // 变异：分支对调\n  }',
    tests: ['page-invasion'],
    must_mention: '9 → FORT',
  },
  {
    desc: 'M10791 invasion_event_seiei 出敌条件的上界放宽（RAND:FLAG:AREA > 2000 改 > 2001）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    if (roll > 2000) {',
    replace: '    if (roll > 2001) {',
    tests: ['page-invasion'],
    must_mention: '不出现',
  },
  {
    desc: 'M10792 SEIEI 战斗体的侵攻度门槛改坏（>= 5000 改 >= 5001）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  if (progress >= 5000) {\n    const roll = rand(progress); // LOCAL = RAND:FLAG:AREA',
    replace:
      '  if (progress >= 5001) {\n    const roll = rand(progress); // 变异：门槛改坏',
    tests: ['page-invasion'],
    must_mention: '整段跳过',
  },
  {
    desc: 'M10793 invasion_event_seiei 的精锐类型条件反转（防御型 18 / 攻击型 19 互换）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  if (rand(2) === 0) {\n    era.addCharacter(SEIEI_DEFENDER);',
    replace:
      '  if (rand(2) !== 0) {\n    era.addCharacter(SEIEI_DEFENDER); // 变异：条件反转',
    tests: ['page-invasion'],
    must_mention: '攻击型 19',
  },
  {
    desc: 'M10794 SEIEI 回合数改坏（REPEAT 21 改 20）',
    file: 'ere/system/invasion/invasion-event.js',
    find: 'const SEIEI_ROUNDS = 21;',
    replace: 'const SEIEI_ROUNDS = 20;',
    tests: ['page-invasion'],
    must_mention: 'REPEAT 21',
  },
  {
    desc: 'M10795 invasion_event_seiei 超时条件改坏（TIME_I > 19 改 > 18）',
    file: 'ere/system/invasion/invasion-event.js',
    find: 'const SEIEI_TIMEOUT_AT = 19;',
    replace: 'const SEIEI_TIMEOUT_AT = 18;',
    tests: ['page-invasion'],
    must_mention: 'REPEAT 21',
  },
  {
    desc: 'M10796 invasion_event_seiei 先制检查的档位除数改坏（SINKOU/2048 改 /1024）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      EraChara.get(yusya).cflag.attack * (Math.trunc(sinkou / 2048) + 1);',
    replace:
      '      EraChara.get(yusya).cflag.attack * (Math.trunc(sinkou / 1024) + 1);',
    tests: ['page-invasion'],
    must_mention: '血量/攻防套算',
  },
  {
    desc: 'M10797 SEIEI 伤害式的档位除数改坏（SINKOU/1024 改 /2048）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      EraChara.get(yusya).cflag.attack * (Math.trunc(sinkou / 1024) + 1);\n    const guard_line =',
    replace:
      '      EraChara.get(yusya).cflag.attack * (Math.trunc(sinkou / 2048) + 1);\n    const guard_line =',
    tests: ['page-invasion'],
    must_mention: '血量/攻防套算',
  },
  {
    desc: 'M10798 SEIEI 会心一击的概率改坏（RAND:5 == 0 改 == 1）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      const crit = rand(5) === 0; // RAND:5',
    replace: '      const crit = rand(5) === 1; // 变异：概率档改坏',
    tests: ['page-invasion'],
    must_mention: '血量/攻防套算',
  },
  {
    desc: 'M10799 SEIEI 会心一击的倍率改坏（×4 改 ×3）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '受到了${damage * (crit ? 4 : 2)}点伤害！`,',
    replace: '受到了${damage * (crit ? 3 : 2)}点伤害！`, // 变异：倍率改坏',
    tests: ['page-invasion'],
    must_mention: '血量/攻防套算',
  },
  {
    desc: 'M10800 SEIEI 普通一击的倍率改坏（×2 改 ×3）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      EraChara.get(seiei).base.stamina -= damage * (crit ? 4 : 2);',
    replace:
      '      EraChara.get(seiei).base.stamina -= damage * (crit ? 4 : 3); // 变异：倍率改坏',
    tests: ['page-invasion'],
    must_mention: '血量/攻防套算',
  },
  {
    desc: 'M10801 invasion_event_seiei 忍术检查反转（TALENT:251 == 0 改 != 0，削攻防的条件反过来）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      if (EraChara.get(seiei).talent.ninjutsu === 0) {',
    replace: '      if (EraChara.get(seiei).talent.ninjutsu !== 0) {',
    tests: ['page-invasion'],
    must_mention: '忍术三档',
  },
  {
    desc: 'M10802 SEIEI 精锐反击的伤害倍率改坏（×5 改 ×4）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '率领的魔王军受到了${damage * 5}点伤害！`,',
    replace: '率领的魔王军受到了${damage * 4}点伤害！`, // 变异：倍率改坏',
    tests: ['page-invasion'],
    must_mention: '血量/攻防套算',
  },
  {
    desc: 'M10803 SEIEI 勇者防御的折半系数改坏（/3 改 /4）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      const guard = EraChara.get(yusya).cflag.defense;\n      EraChara.get(yusya).cflag.defense = Math.trunc(\n        Math.trunc(EraChara.get(yusya).cflag.defense / 3) * 2,\n      );',
    replace:
      '      const guard = EraChara.get(yusya).cflag.defense;\n      EraChara.get(yusya).cflag.defense = Math.trunc(\n        Math.trunc(EraChara.get(yusya).cflag.defense / 4) * 2,\n      ); // 变异：系数改坏',
    tests: ['page-invasion'],
    must_mention: '血量/攻防套算',
  },
  {
    desc: 'M10804 SEIEI 超时经验改坏（SINKOU/10 改 SINKOU/5）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      const gained = Math.trunc(sinkou / 10);',
    replace: '      const gained = Math.trunc(sinkou / 5);',
    tests: ['page-invasion'],
    must_mention: '战线崩溃',
  },
  {
    desc: 'M10805 SEIEI 胜出经验改坏（SINKOU/5 改 SINKOU/4）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      const gained = Math.trunc(sinkou / 5);',
    replace: '      const gained = Math.trunc(sinkou / 4);',
    tests: ['page-invasion'],
    must_mention: '胜利经验 SINKOU/5',
  },
  {
    desc: 'M10806 SEIEI 的 FLAG:60 等级补正系数改坏（10 * 改 5 *）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  const bonus = 10 * era_flag.hero_base_level_bonus;',
    replace: '  const bonus = 5 * era_flag.hero_base_level_bonus;',
    tests: ['page-invasion'],
    must_mention: '等级补正',
  },
  {
    desc: 'M10807 SEIEI 的 SINKOU 补正错加到气力两次（体力那行改气力）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  EraChara.get(yusya).base.stamina += sinkou;\n  EraChara.get(yusya).base.willpower += sinkou;',
    replace:
      '  EraChara.get(yusya).base.willpower += sinkou;\n  EraChara.get(yusya).base.willpower += sinkou;',
    tests: ['page-invasion'],
    must_mention: '血量/攻防套算',
  },
  {
    desc: 'M10808 @_INV_DEATH_CHECK 精锐的溃败线改坏（<= 100 改 <= 101）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  if (elite_hp <= 100) {',
    replace: '  if (elite_hp <= 101) {',
    tests: ['page-invasion'],
    must_mention: '三条退场条件',
  },
  {
    desc: 'M10809 @_INV_DEATH_CHECK 魔王侧的俘虏线改坏（<= 1000 改 <= 999）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    hero_mp <= 1000 &&',
    replace: '    hero_mp <= 999 &&',
    tests: ['page-invasion'],
    must_mention: '魔王侧四条退场条件',
  },
  {
    desc: 'M10810 @_INV_DEATH_CHECK 魔王军的溃败线改坏（<= 300 改 <= 299）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      : hero_hp <= 300',
    replace: '      : hero_hp <= 299',
    tests: ['page-invasion'],
    must_mention: '魔王侧四条退场条件',
  },
  {
    desc: 'M10811 @_INV_DEATH_CHECK 的退场状态对调（被狂王带走 9 / 逃回 0）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  EraChara.get(arg0).cflag.state = taken ? 9 : 0;',
    replace:
      '  EraChara.get(arg0).cflag.state = taken ? 0 : 9; // 变异：状态对调',
    tests: ['page-invasion'],
    must_mention: 'CFLAG 状态写入',
  },
  {
    desc: 'M10812 FLAG:5 的狂王俘虏位改坏（& 128 改 & 64）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  return (era_flag.game_settings & SETTING_MASK.NTR) !== 0;',
    replace:
      '  return (era_flag.game_settings & SETTING_MASK.AUTO_TRAP_REFILL) !== 0;',
    tests: ['page-invasion'],
    must_mention: 'CFLAG 状态写入',
  },
  {
    desc: 'M10813 [2] 路线的怪物消耗改坏（/= 3 改 /= 2）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '        const third = Math.trunc((era.get(`item:${i}`) || 0) / 3);',
    replace:
      '        const third = Math.trunc((era.get(`item:${i}`) || 0) / 2); // 变异：除数改坏',
    tests: ['page-invasion'],
    must_mention: '怪物消耗三分之一',
  },
  {
    desc: 'M10814 [2] 路线的怪物回写漏掉 ×2（third * 2 改 third）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '        era.set(`item:${i}`, third * 2); // ITEM:MON_ID *= 2',
    replace: '        era.set(`item:${i}`, third); // 变异：漏掉回写',
    tests: ['page-invasion'],
    must_mention: '怪物消耗三分之一',
  },
  {
    desc: 'M10815 [2] 结果段的战利品倍数改坏（SINKOU × 5 改 × 10）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    era.print(`得到了${sinkou * 5}点的战利品！`); // PRINTFORMW',
    replace:
      '    era.print(`得到了${sinkou * 10}点的战利品！`); // 变异：倍数改坏',
    tests: ['page-invasion'],
    must_mention: '结果段',
  },
  {
    desc: 'M10816 [2] 结果段的经验除数改坏（SINKOU / 2 改 / 4）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    const exp_gain = Math.trunc(sinkou / 2);\n    EraChara.get(yusya_i).exp.battle_exp += exp_gain;\n    era.print(`${chara_name(yusya_i)}获得了${exp_gain}点经验值！`);\n    await era.waitAnyKey();\n  }\n  // 侵攻度条 + DRAWLINE + WAIT（进度条一律读 FLAG:AREA）',
    replace:
      '    const exp_gain = Math.trunc(sinkou / 4);\n    EraChara.get(yusya_i).exp.battle_exp += exp_gain; // 变异：除数改坏\n    era.print(`${chara_name(yusya_i)}获得了${exp_gain}点经验值！`);\n    await era.waitAnyKey();\n  }\n  // 侵攻度条 + DRAWLINE + WAIT（进度条一律读 FLAG:AREA）',
    tests: ['page-invasion'],
    must_mention: '结果段',
  },
  {
    desc: 'M10817 [2] 结果段的善恶值改坏（KARMA -50 改 -5）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  karma(yusya_i, -50); // CALL KARMA, YUSYA_I, -50',
    replace: '  karma(yusya_i, -5); // 变异：善恶值改坏',
    tests: ['page-invasion'],
    must_mention: '结果段',
  },
  {
    desc: 'M10818 [2] 结果段的抓捕概率改坏（RAND:100 < 9 改 < 5）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: "  if (rand(100) < 9) {\n    era.print('好像抓到了负隅顽抗的勇者…………'); // PRINTFORMW",
    replace:
      "  if (rand(100) < 5) {\n    era.print('好像抓到了负隅顽抗的勇者…………'); // 变异：概率改坏",
    tests: ['page-invasion'],
    must_mention: '结果段',
  },
  {
    desc: 'M10819 [2] 结果段的抓捕威望漏掉（EX_FLAG:99 += 1 删掉）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    era_exflag.prestige = era_exflag.prestige + 1; // EX_FLAG:99 += 1',
    replace: '    // 变异：漏掉威望 +1',
    tests: ['page-invasion'],
    must_mention: '结果段',
  },
  {
    desc: 'M10820 [2] 性格旁白的档位号改坏（慈爱 160 改 161）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '      160,\n      `${chara_name(yusya_i)}在侵略的时候依旧全程保持着慈爱的笑容',
    replace:
      '      161,\n      `${chara_name(yusya_i)}在侵略的时候依旧全程保持着慈爱的笑容',
    tests: ['page-invasion'],
    must_mention: '性格旁白',
  },
  {
    desc: 'M10821 [2] 已征服来路的战利品倍数改坏（强制征收 ×5 改 ×4）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    era.print(`强制征收了${sinkou * 5}点！`); // PRINTFORMW\n    await era.waitAnyKey();\n    era_flag.money += sinkou * 5;',
    replace:
      '    era.print(`强制征收了${sinkou * 5}点！`); // PRINTFORMW\n    await era.waitAnyKey();\n    era_flag.money += sinkou * 4; // 变异：倍数改坏',
    tests: ['page-invasion'],
    must_mention: '封顶',
  },
  {
    desc: 'M10822 [2] 的候选条件放宽（CFLAG:1 不属于 {0,7} 改只挡 7）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  if (status !== 0 && status !== 7) return true; // 待机 / 苗床之外一律淘汰',
    replace: '  if (status === 7) return true; // 变异：条件放宽',
    tests: ['page-invasion'],
    must_mention: '候选资格六条',
  },
  {
    desc: 'M10823 invasion_event_fort 强攻成功档的条件改坏（LOCAL >= 6 改 >= 5）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    if (roll >= 6) {\n      era.print(\n        `魔王军向着${info.fort}发起了最为猛烈的进攻，在付出较小的代价后攻破了${info.fort}的一角。`,',
    replace:
      '    if (roll >= 5) {\n      era.print(\n        `魔王军向着${info.fort}发起了最为猛烈的进攻，在付出较小的代价后攻破了${info.fort}的一角。`, // 变异：条件改坏',
    tests: ['page-invasion'],
    must_mention: '全军强攻',
  },
  {
    desc: 'M10824 invasion_event_fort 强攻惨胜档的条件改坏（LOCAL >= 2 改 >= 3）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    if (roll >= 2) {\n      era.print(`魔王军向着${info.fort}发起了最为猛烈的进攻。`);',
    replace:
      '    if (roll >= 3) {\n      era.print(`魔王军向着${info.fort}发起了最为猛烈的进攻。`); // 变异：条件改坏',
    tests: ['page-invasion'],
    must_mention: '全军强攻',
  },
  {
    desc: 'M10825 FORT 强攻成功的减员比例改坏（× 9 / 10 改 × 8 / 10）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      state.sinkou = Math.trunc((state.sinkou * 9) / 10);\n      await era.waitAnyKey(); // WAIT',
    replace:
      '      state.sinkou = Math.trunc((state.sinkou * 8) / 10); // 变异：比例改坏\n      await era.waitAnyKey(); // WAIT',
    tests: ['page-invasion'],
    must_mention: '全军强攻',
  },
  {
    desc: 'M10826 FORT 强攻惨胜的减员比例改坏（/ 2 改 / 3）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      state.sinkou = Math.trunc(state.sinkou / 2);',
    replace:
      '      state.sinkou = Math.trunc(state.sinkou / 3); // 变异：比例改坏',
    tests: ['page-invasion'],
    must_mention: '全军强攻',
  },
  {
    desc: 'M10827 FORT 惨败支的体力剩量改坏（× 3 / 10 改 × 7 / 10）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '        (EraChara.get(yusya).base.stamina * 3) / 10,\n      );',
    replace:
      '        (EraChara.get(yusya).base.stamina * 7) / 10,\n      ); // 变异：剩量改坏',
    tests: ['page-invasion'],
    must_mention: '全军强攻',
  },
  {
    desc: 'M10828 invasion_event_fort 潜入成功档的条件改坏（LOCAL >= 5 改 >= 4）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    if (roll >= 5 || native) {\n      // 潜入成功 50%',
    replace: '    if (roll >= 4 || native) {\n      // 变异：条件改坏',
    tests: ['page-invasion'],
    must_mention: '亲自潜入',
  },
  {
    desc: 'M10829 FORT 潜入失败支的减员比例改坏（× 7 / 10 改 × 8 / 10）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      state.sinkou = Math.trunc((state.sinkou * 7) / 10);',
    replace:
      '      state.sinkou = Math.trunc((state.sinkou * 8) / 10); // 变异：比例改坏',
    tests: ['page-invasion'],
    must_mention: '亲自潜入',
  },
  {
    desc: 'M10830 FORT 人间牧场的入账数改坏（FLAG:83 += 5 改 += 3）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      era_flag.meat_toilet_count += 5; // FLAG:83 += 5',
    replace: '      era_flag.meat_toilet_count += 3; // 变异：入账数改坏',
    tests: ['page-invasion'],
    must_mention: '亲自潜入',
  },
  {
    desc: 'M10831 invasion_event_fort 绕路平安档的条件改坏（LOCAL > 0 改 >= 0）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    const roll = rand(10);\n    if (roll > 0) {',
    replace: '    const roll = rand(10);\n    if (roll >= 0) {',
    tests: ['page-invasion'],
    must_mention: '绕路',
  },
  {
    desc: 'M10832 FORT 绕路平安档的减员比例改坏（× 9 / 10 改 × 8 / 10）',
    file: 'ere/system/invasion/invasion-event.js',
    find: "      state.sinkou = Math.trunc((state.sinkou * 9) / 10);\n      era.print('怪物数量减少了10%'); // PRINTFORMW",
    replace:
      "      state.sinkou = Math.trunc((state.sinkou * 8) / 10); // 变异：比例改坏\n      era.print('怪物数量减少了10%'); // PRINTFORMW",
    tests: ['page-invasion'],
    must_mention: '绕路',
  },
  {
    desc: 'M10833 FORT 绕路埋伏档的减员比例改坏（× 5 / 10 改 × 4 / 10）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    state.sinkou = Math.trunc((state.sinkou * 5) / 10);',
    replace:
      '    state.sinkou = Math.trunc((state.sinkou * 4) / 10); // 变异：比例改坏',
    tests: ['page-invasion'],
    must_mention: '绕路',
  },
  {
    desc: 'M10834 FORT 掠夺选项号偏移丢掉（L_CHOICE = RESULT + 1 改 RESULT）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    choice = (await fort_choice([FORT_STEALTH_KEY, FORT_ROUNDABOUT_KEY])) + 1; // $INPUT_LOOP2',
    replace:
      '    choice = await fort_choice([FORT_STEALTH_KEY, FORT_ROUNDABOUT_KEY]); // 变异：偏移丢掉',
    tests: ['page-invasion'],
    must_mention: '选项渲染',
  },
  {
    desc: 'M10835 invasion_event_challenge 位域检查的条件改坏（& bit 改 ^ bit）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  if (((era_exflag.defeated_heroes_bits || 0) & info.bit) !== 0) {',
    replace:
      '  if (((era_exflag.defeated_heroes_bits || 0) ^ info.bit) !== 0) {',
    tests: ['page-invasion'],
    must_mention: '位检查',
  },
  {
    desc: 'M10836 invasion_event_challenge 开挂取胜档的条件改坏（LOCAL >= 2 改 >= 3）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    if (choice === DUEL_ITEM_KEY && local >= 2) {',
    replace: '    if (choice === DUEL_ITEM_KEY && local >= 3) {',
    tests: ['page-invasion'],
    must_mention: '开挂取胜',
  },
  {
    desc: 'M10837 invasion_event_challenge 以流程掷出的 LOCAL 直接当条件（漏掉人数上限归零）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    const local = hero_cap_reached() ? 0 : roll;',
    replace: '    const local = roll; // 变异：漏掉人数上限归零',
    tests: ['page-invasion'],
    must_mention: '人数上限七分支',
  },
  {
    desc: 'M10838 CHALLENGE 开挂取胜的威望增量改坏（EX_FLAG:99 += 1 改 += 2）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      era_exflag.prestige = era_exflag.prestige + 1;',
    replace:
      '      era_exflag.prestige = era_exflag.prestige + 2; // 变异：增量改坏',
    tests: ['page-invasion'],
    must_mention: '开挂取胜',
  },
  {
    desc: 'M10839 CHALLENGE 开挂取胜的金额改坏（MONEY -= 3000 改 -= 2000）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      era_flag.money -= 3000;\n      era_exflag.legit_money -= 3000;\n      era_exflag.defeated_heroes_bits = kill_bits;',
    replace:
      '      era_flag.money -= 2000; // 变异：金额改坏\n      era_exflag.legit_money -= 3000;\n      era_exflag.defeated_heroes_bits = kill_bits;',
    tests: ['page-invasion'],
    must_mention: '开挂取胜',
  },
  {
    desc: 'M10840 CHALLENGE 抓人时的地区位写丢（EX_FLAG:95 = kill_bits 改回原值）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      era_exflag.defeated_heroes_bits = kill_bits;',
    replace:
      '      era_exflag.defeated_heroes_bits = era_exflag.defeated_heroes_bits; // 变异：写丢',
    tests: ['page-invasion'],
    must_mention: '开挂取胜',
  },
  {
    desc: 'M10841 invasion_event_challenge 亲自处理取胜档的条件改坏（LOCAL < 2 改 < 3）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    if (roll < 2) {\n      // 奴隶取胜 20%',
    replace: '    if (roll < 3) {\n      // 变异：条件改坏',
    tests: ['page-invasion'],
    must_mention: '20/40/40',
  },
  {
    desc: 'M10842 invasion_event_challenge 亲自处理不分胜负档的条件改坏（LOCAL < 6 改 < 5）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    if (roll < 6) {\n      // 奴隶不分胜负 40%',
    replace: '    if (roll < 5) {\n      // 变异：条件改坏',
    tests: ['page-invasion'],
    must_mention: '20/40/40',
  },
  {
    desc: 'M10843 CHALLENGE 不分胜负档的体力比例改坏（/ 10 改 / 5）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      EraChara.get(yusya).base.stamina = Math.trunc(\n        EraChara.get(yusya).base.stamina / 10,\n      );',
    replace:
      '      EraChara.get(yusya).base.stamina = Math.trunc(\n        EraChara.get(yusya).base.stamina / 5, // 变异：比例改坏\n      );',
    tests: ['page-invasion'],
    must_mention: '20/40/40',
  },
  {
    desc: 'M10844 CHALLENGE 无视档的减员比例改坏（× 4 / 5 改 × 3 / 5）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  state.sinkou = Math.trunc((state.sinkou * 4) / 5);',
    replace:
      '  state.sinkou = Math.trunc((state.sinkou * 3) / 5); // 变异：比例改坏',
    tests: ['page-invasion'],
    must_mention: '全军进攻',
  },
  {
    desc: 'M10845 CHALLENGE 无视档的随机分支反转（RAND:2 != 0 改 == 0）',
    file: 'ere/system/invasion/invasion-event.js',
    find: "  if (rand(2) !== 0) {\n    era.print('然而由于地形狭窄魔王军的数量优势无法发挥、');",
    replace:
      "  if (rand(2) === 0) {\n    era.print('然而由于地形狭窄魔王军的数量优势无法发挥、'); // 变异：分支反转",
    tests: ['page-invasion'],
    must_mention: '全军进攻',
  },
  {
    desc: 'M10846 CHALLENGE 精灵族复现职业的两个候选对调（12/16 换位）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    job: [12, 16],',
    replace: '    job: [16, 12],',
    tests: ['page-invasion'],
    must_mention: '复现职业',
  },
  {
    desc: 'M10847 CHALLENGE 人数上限的第一支阈值改坏（> 60 改 > 59）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  if (era_flag.human_realm_fallen === 0 && charanum > 60) {',
    replace: '  if (era_flag.human_realm_fallen === 0 && charanum > 59) {',
    tests: ['page-invasion'],
    must_mention: '人数上限七分支',
  },
  {
    desc: 'M10848 SEIEI 第二档传闻的上界改坏（< 5000 改 < 5001）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  } else if (progress >= 1 && progress < 5000 && inv_type !== 1) {',
    replace:
      '  } else if (progress >= 1 && progress < 5001 && inv_type !== 1) {',
    tests: ['page-invasion'],
    must_mention: '三档传闻',
  },
  {
    desc: 'M10849 SEIEI 第三档传闻的 INV_TYPE 条件漏掉（!= 1 删去）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  } else if (progress >= 1 && progress < 10000 && inv_type !== 1) {',
    replace: '  } else if (progress >= 1 && progress < 10000) {',
    tests: ['page-invasion'],
    must_mention: '三档传闻',
  },
  // —— #505：地区续接与 start_campaign 的地区泛化 ——
  {
    desc: 'M10850 地区表的 AREA 改坏（精灵族领域 86 → 88）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    area: 86,\n    sindo: 87,',
    replace: '    area: 88,\n    sindo: 87, // 变异：AREA 改坏',
    tests: ['page-invasion'],
    must_mention: '1900 + 400：累加进 FLAG:',
  },
  {
    desc: 'M10851 地区表的 SINDO 改坏（精灵族领域 87 → 89）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    area: 86,\n    sindo: 87,',
    replace: '    area: 86,\n    sindo: 89, // 变异：SINDO 改坏',
    tests: ['page-invasion'],
    must_mention:
      '已征服分支（强制征收 ×10，天神宫自 #652 起不再落 ELSE 战利品分支）',
  },
  {
    desc: 'M10852 侵攻度累加写到 EX_FLAG 侧（FLAG:AREA → EX_FLAG:AREA）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  era_flag.set(region.area, Math.min(next, 10000)); // 封顶',
    replace:
      '  era_exflag.set(region.area, Math.min(next, 10000)); // 变异：写侧换表',
    tests: ['page-invasion'],
    must_mention: '1900 + 400：累加进 FLAG:',
  },
  {
    desc: 'M10857 [2] 结果段的地区名写死人间界（PRINT 分派丢失）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '到达了${region.name}，尽可能地施暴着',
    replace: '到达了人间界，尽可能地施暴着',
    tests: ['page-invasion'],
    must_mention: '地区名取 AREA=86',
  },
  {
    desc: 'M10858 [3] 结果段的地区名写死人间界（PRINT 分派丢失）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '得到了魔王的力量！${region.name}被掠夺了',
    replace: '得到了魔王的力量！人间界被掠夺了',
    tests: ['page-invasion'],
    must_mention: '[3] 的地区名取 AREA=88',
  },
  {
    desc: 'M10859 [0] 结果段的凌辱地区号写死 1（地区号分派丢失）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  // CALL INVASION_RYOUZYOKU, <地区号>, SINKOU（#470 的真身）\n  await invasion_ryouzyoku(region.ravish_area, sinkou, rand);',
    replace:
      '  // 变异：凌辱地区号写死 1\n  await invasion_ryouzyoku(1, sinkou, rand);',
    tests: ['page-invasion'],
    must_mention: '传给 invasion_ryouzyoku 的地区号',
  },
  {
    desc: 'M10860 地区表的凌辱地区号改坏（精灵族领域 2 → 4）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    ravish_area: 2,\n    kyoten_arg: 2,',
    replace: '    ravish_area: 4,\n    kyoten_arg: 2, // 变异：凌辱地区号改坏',
    tests: ['page-invasion'],
    must_mention: '传给 invasion_ryouzyoku 的地区号',
  },
  {
    desc: 'M10862 天神宫补上 kyoten 实参（旧写法没有 101 分支）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    ravish_area: 5,\n    kyoten_arg: null,',
    replace:
      '    ravish_area: 5,\n    kyoten_arg: 1, // 变异：天神宫也调 KYOTEN',
    tests: ['page-invasion'],
    must_mention: '天神宫一行横幅都不打',
  },
  {
    desc: 'M10863 征服后菜单的地区续接丢地区（CAMPAIGN_REGIONS[result] 删去）',
    file: 'ere/page/page-invasion.js',
    find: '    return await start_campaign(rand, CAMPAIGN_REGIONS[result]);',
    replace: '    return await start_campaign(rand); // 变异：地区泛化丢失',
    tests: ['page-invasion'],
    must_mention: '1900 + 400：累加进 FLAG:',
  },
  {
    desc: 'M10867 出兵菜单的地区标签改坏（精灵族领域的侵攻度 → 侵攻度）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: "    campaign_label: '精灵族领域的侵攻度',",
    replace: "    campaign_label: '侵攻度', // 变异：标签改坏",
    tests: ['page-invasion'],
    must_mention: '出兵菜单的进度条标签',
  },
  {
    desc: 'M10868 结果段的地区标签改坏（精灵族领域　侵攻度 → 侵攻度）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: "    result_label: '精灵族的领域　侵攻度',",
    replace: "    result_label: '侵攻度', // 变异：标签改坏",
    tests: ['page-invasion'],
    must_mention: '结果段的进度条标签',
  },
  {
    desc: 'M10869 魔力结果段的已征服封顶改大（100000 改 1000000）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '      exp_sinkou = Math.min(exp_sinkou, 10000 * 10);',
    replace:
      '      exp_sinkou = Math.min(exp_sinkou, 10000 * 100); // 变异：封顶改大',
    tests: ['page-invasion'],
    must_mention: 'MIN(SINKOU, 100000) 之后 / 2',
  },
  {
    desc: 'M10870 魔力结果段的已征服条件恒真（!== 0 改 >= 0）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    if (era_flag.get(region.sindo) !== 0) {\n      exp_sinkou = Math.min(exp_sinkou, 10000 * 10);',
    replace:
      '    if (era_flag.get(region.sindo) >= 0) {\n      exp_sinkou = Math.min(exp_sinkou, 10000 * 10); // 变异：条件恒真',
    tests: ['page-invasion'],
    must_mention: 'ELSE 分支不封顶',
  },
  {
    desc: 'M10871 出兵流程的默认地区改坏（HUMAN_WORLD 改 CAMPAIGN_REGIONS[1]）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: 'async function start_campaign(rand = default_rand, region = HUMAN_WORLD) {',
    replace:
      'async function start_campaign(rand = default_rand, region = CAMPAIGN_REGIONS[1]) { // 变异：默认地区改坏',
    tests: ['page-invasion'],
    must_mention: 'FLAG:81 += 10000/25',
  },
  {
    desc: 'M10872 [0] 结果段的地区实参写死人间界（region 改 HUMAN_WORLD）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    await monster_result_section(region, sinkou, rand);',
    replace:
      '    await monster_result_section(HUMAN_WORLD, sinkou, rand); // 变异：地区写死',
    tests: ['page-invasion'],
    must_mention: '结果段的进度条一律读 FLAG:AREA',
  },
  {
    desc: 'M10873 [2] 结果段的凌辱地区号写死 1（地区号分派丢失）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  await invasion_ryouzyoku(region.ravish_area, sinkou, rand);\n  // 9% 概率抓到负隅顽抗的勇者（比 [0] 的 5% 高；GET_ENEMY 之后',
    replace:
      '  await invasion_ryouzyoku(1, sinkou, rand); // 变异：凌辱地区号写死\n  // 9% 概率抓到负隅顽抗的勇者（比 [0] 的 5% 高；GET_ENEMY 之后',
    tests: ['page-invasion'],
    must_mention: '[2] 传给 invasion_ryouzyoku 的地区号也是 2',
  },
  {
    desc: 'M10874 魔力结果段的已征服条件写死（region.sindo 改字面量 82）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '    if (era_flag.get(region.sindo) !== 0) {',
    replace: '    if (era_flag.human_realm_fallen !== 0) { // 变异：条件写死',
    tests: ['page-invasion'],
    must_mention: '条件读 FLAG:87（写死 FLAG:82 会误封顶）',
  },
  {
    desc: 'M11100 招募上限差一边界：>80 改 >79（恰好 80 人被误拦，#521 返工）',
    file: 'ere/page/page-campaign.js',
    find: `  if (era.getAddedCharacters().length > 80) {`,
    replace: `  if (era.getAddedCharacters().length > 79) {`,
    tests: ['page-campaign'],
    must_mention: '恰好 80 人',
  },
  {
    desc: 'M11204 祭品名单轮的返回退回纯文本（该轮白名单非空——名单行与条件键都是按钮，编号被引擎拒收，#530；编号 #586 起是 [999]）',
    file: 'ere/page/page-chara-info-show.js',
    find: `    era.printButton('返回', LIST_RETURN);`,
    replace: `    era.print(' [999] 返回 '); // 变异：退回纯文本（该轮白名单非空，编号会被引擎拒收）`,
    tests: ['chara-info-show'],
    must_mention: '输入不合法！请输入以下值之一',
  },
  {
    desc: 'M11205 献祭确认的两个选项一起退回纯文本（#530 之前的写法：该轮白名单因此为空，1/0 走自由输入照样能过——只有按钮断言拦得住）',
    file: 'ere/page/page-chara-info-show.js',
    find: `      era.printButton('献祭', 1);
      era.println();
      era.printButton('终止', 0);`,
    replace: `      era.print(' [1] 献祭 ');
      era.println();
      era.print(' [0] 终止 ');`,
    tests: ['chara-info-show'],
    must_mention: '确认选项要由引擎拼编号',
  },
  {
    desc: 'M11206 献祭两个出口的 [100] 返回退回纯文本（白名单里有 [10]，100 被引擎拒收，#530）',
    file: 'ere/page/page-chara-info-show.js',
    find: "  era.printButton('返回', ENTRY_BACK_KEY);\n  const choice = await era.input(); // 输入",
    replace:
      "  era.print(' [100] 返回 '); // 变异：退回纯文本\n  const choice = await era.input(); // 输入",
    tests: ['chara-info-show'],
    must_mention: '输入不合法！请输入以下值之一',
  },
  {
    desc: 'M11260 越界检查上界挪一格（>= 6 改 >= 7——6 落进地区分派，#538）',
    file: 'ere/page/page-invasion.js',
    find: '    if (result >= 6 || result < 0) {',
    replace: '    if (result >= 7 || result < 0) { // 变异：上界挪一格',
    tests: ['page-invasion'],
    test_name:
      '征服后菜单派发：[5] 拒收清空按钮白名单后，越界输入仍被 result >= 6 || < 0 拒收',
    must_mention: '白名单清空后仍应被越界检查拒收重问',
  },
  {
    desc: 'M11261 越界检查下界挪一格（< 0 改 < -1——-1 落进地区分派，#538）',
    file: 'ere/page/page-invasion.js',
    find: '    if (result >= 6 || result < 0) {',
    replace: '    if (result >= 6 || result < -1) { // 变异：下界挪一格',
    tests: ['page-invasion'],
    test_name:
      '征服后菜单派发：[5] 拒收清空按钮白名单后，越界输入仍被 result >= 6 || < 0 拒收',
    must_mention: '白名单清空后仍应被越界检查拒收重问',
  },
  {
    desc: 'M11262 [5] 拒收上界挪一格（route_33 <= 500 改 < 500——500 落进天神宫出兵菜单，#538）',
    file: 'ere/page/page-invasion.js',
    find: '    if (result === 5 && era_exflag.route_33 <= 500) {',
    replace:
      '    if (result === 5 && era_exflag.route_33 < 500) { // 变异：上界挪一格',
    tests: ['page-invasion'],
    test_name:
      '征服后菜单派发：[5] 拒收清空按钮白名单后，越界输入仍被 result >= 6 || < 0 拒收',
    must_mention: '检查之后的分派一行都不许发生',
  },
  {
    desc: 'M11480 show_floor 漏入参钳制（arg 直用：0 与 99 不再落到边界层）',
    file: 'ere/page/page-shop.js',
    find: '  arg = Math.min(Math.max(arg, 1), 10); // 钳到 1-10',
    replace: '  // 变异：漏 LIMIT 钳制',
    tests: ['page-shop-floor'],
    must_mention: '钳制',
  },
  {
    desc: 'M11481 SHOW_FLOOR 设施四格多读 +30 段（REPEAT 内 COUNT==3 → 4 的跳过删掉）',
    file: 'ere/page/page-shop.js',
    find: '    for (const slot of [0, 10, 20, 40]) {',
    replace:
      '    for (const slot of [0, 10, 20, 30, 40]) { // 变异：多读 +30 段',
    tests: ['page-shop-floor'],
    must_mention: '+30',
  },
  {
    desc: 'M11482 SHOW_FLOOR 设施名表错（500 商店街的全角尾随空格去掉：合行文本对不上）',
    file: 'ere/data/facility-const.js',
    find: "  500: '商店街\\u3000',",
    replace: "      500: '商店街', // 变异：尾随全角空格删",
    tests: ['page-shop-floor'],
    must_mention: '楼层头与设施后缀合一行',
  },
  {
    desc: 'M11483 show_floor 近卫护卫条件取反（EX_TALENT:x:1 非 0 改成 == 0：名单整段空）',
    file: 'ere/page/page-shop.js',
    find: '        (EraChara.get(cid).ex_talent.get(1) || 0) !== 0',
    replace: '        (EraChara.get(cid).ex_talent.get(1) || 0) === 0',
    tests: ['page-shop-floor'],
    must_mention: '护卫行：[名] ——',
  },
  {
    desc: 'M11484 SHOW_FLOOR 怪物行数量改回半角空格右对齐（{N,2,LEFT} 的语义变 RIGHT——#577 前的旧写法）',
    file: 'ere/page/page-shop.js',
    find: '        `${pad_display(String(count), 2)}只${monstername(base_slot + i)}`,',
    replace:
      '        `${String(count).padStart(2)}只${monstername(base_slot + i)}`, // 变异：对齐反向',
    tests: ['page-shop-floor'],
    must_mention: '怪物行（数量左对齐两位）',
  },
  {
    desc: 'M11491 护卫行编号丢宽度（[{COUNT,2}] 的右对齐改成 [{COUNT}]，个位编号不再补空格）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '            content: `[${pad_left(String(cid), 2)}]`,',
    replace: '            content: `[${cid}]`, // 变异：丢宽度',
    tests: ['page-dungeon-info'],
    must_mention: '宽度 2 右对齐的编号',
  },
  {
    desc: 'M11492 enemy_exist2 的首行空行删掉（两处 PRINTL，两个调用方都受影响，#548/#180）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '  if (sorted.length > 0) {\n    era.println();\n  }',
    replace: '  // 变异：漏掉首行空行（PRINTL）',
    tests: ['page-dungeon-info'],
    must_mention: '开头的空行',
  },
  {
    desc: 'M11493 show_floor 末尾改成只等键不落空行（printAndWait → waitAnyKey，少一行）',
    file: 'ere/page/page-shop.js',
    find: "  await era.printAndWait('');",
    replace: '  await era.waitAnyKey(); // 变异：少一个空行',
    tests: ['page-shop-floor'],
    must_mention: 'printAndWait 的空行',
  },
  {
    desc: 'M11550 CONFIG_AGE_SETTING [9] 详细设定的渲染门用错位（13 → 12，#547）',
    file: 'ere/page/page-config-age.js',
    find: "    // [9] 只在位 13 开时打印（隐藏分支的 ere 不可达性见文件头）\n    if (getbit(v, SETTING_BIT.RACE_AGE)) {\n      era.printButton('详细设定', AGE_DETAIL_KEY);\n    }",
    replace: `    // 变异：渲染门用位 12
    if (getbit(v, SETTING_BIT.SHOW_AGE)) {
      era.printButton('详细设定', 9);
    }`,
    tests: ['page-config-age'],
    must_mention: '位 13 开：[9] 渲染',
  },
  {
    desc: 'M11551 CONFIG_AGE_SETTING [0]-[3] 翻错位（12+result → result，#547）',
    file: 'ere/page/page-config-age.js',
    find: '    if (result >= 0 && result <= 3) {\n      era_flag.game_settings = invertbit(v, SETTING_BIT.SHOW_AGE + result);',
    replace:
      '    if (result >= 0 && result <= 3) {\n      era_flag.game_settings = invertbit(v, result); // 变异：翻错位',
    tests: ['page-config-age'],
    must_mention: '分别翻 FLAG:5 位 12/13/14/15',
    test_name:
      'CONFIG_AGE_SETTING：[0]/[1]/[2]/[3] 分别翻 FLAG:5 位 12/13/14/15',
  },
  {
    desc: 'M11552 CONFIG_AGE_SETTING 退出块的触发门 || 写成 &&（位 12/15 只开其一时不再重算，#547）',
    file: 'ere/page/page-config-age.js',
    find: '  // 退出块（DO…LOOP 的 BREAK 之后）\n  const v = era_flag.game_settings;\n  if (getbit(v, SETTING_BIT.SHOW_AGE) || getbit(v, SETTING_BIT.SHOW_SIZE)) {',
    replace:
      '  // 退出块（DO…LOOP 的 BREAK 之后）\n  const v = era_flag.game_settings;\n  if (getbit(v, SETTING_BIT.SHOW_AGE) && getbit(v, SETTING_BIT.SHOW_SIZE)) { // 变异：门写反',
    tests: ['page-config-age'],
    must_mention: '村娘Ｂ 年龄 = RAND:5 + 14',
  },
  {
    desc: 'M11553 CONFIG_AGE_SETTING 退出块村娘Ａ年龄区间误用开局生成值（RAND:5+11 → RAND:2+12，#547）',
    file: 'ere/page/page-config-age.js',
    find: `      if (talent(165)) {
        age = rand(5) + 11;`,
    replace: `      if (talent(165)) {
        age = rand(2) + 12; // 变异：误用开局区间`,
    tests: ['page-config-age'],
    must_mention: '位 12 开时为 CFLAG:451==0',
  },
  {
    desc: 'M11554 CONFIG_AGE_SETTING 退出块村娘Ｂ年龄区间误用开局生成值（RAND:5+14 → RAND:2+17，#547）',
    file: 'ere/page/page-config-age.js',
    find: `      } else if (talent(171)) {
        age = rand(5) + 14;`,
    replace: `      } else if (talent(171)) {
        age = rand(2) + 17; // 变异：误用开局区间`,
    tests: ['page-config-age'],
    must_mention: '村娘Ｂ 年龄 = RAND:5 + 14',
  },
  {
    desc: 'M11555 CONFIG_AGE_SETTING 退出块「已生成的跳过」检查取反（CFLAG:451 ≠ 0 才重算，#547）',
    file: 'ere/page/page-config-age.js',
    find: '      if (EraChara.get(cid).cflag.get(451) !== 0) {\n        continue; // 已生成的跳过\n      }',
    replace:
      '      if (EraChara.get(cid).cflag.get(451) === 0) {\n        continue; // 变异：检查取反\n      }',
    tests: ['page-config-age'],
    must_mention: 'CFLAG:451≠0 跳过',
  },
  {
    desc: 'M11556 CONFIG_AGE_SETTING 退出块的魔王跳过检查挪位（cid === 0 → cid === 1，#547）',
    file: 'ere/page/page-config-age.js',
    find: '      if (cid === 0) {\n        continue; // 魔王跳过\n      }',
    replace: `      if (cid === 1) {
        continue; // 变异：检查挪位
      }`,
    tests: ['page-config-age'],
    must_mention: 'LCOUNT==0 跳过',
  },
  {
    desc: 'M11557 CONFIG_AGE_SETTING [9] 分支不播种默认表（表未设时进编辑器全是空档，#547）',
    file: 'ere/page/page-config-age.js',
    find: '    } else if (result === AGE_DETAIL_KEY) {\n      // 表未设时先播种默认，再进详细设定\n      if (race_table_unset()) {\n        seed_race_defaults();\n      }\n      await race_config(rand);',
    replace: `    } else if (result === AGE_DETAIL_KEY) {
      // 变异：不播种默认表
      await race_config(rand);`,
    tests: ['page-config-age'],
    must_mention:
      'CONFIG_AGE_SETTING [9]：种族年龄表未设时先播种默认表，再进 RACE_CONFIG',
  },
  {
    desc: 'M11558 RACE_CONFIG [98] 确认分支不写默认表（回默认按钮失效，#547）',
    file: 'ere/page/page-config-age.js',
    find: "    } else if (result === AGE_DEFAULT_KEY) {\n      // 回默认（确认后直接 RETURN）\n      if (await confirm_reset('全种族的年龄均返回默认值。')) {\n        seed_race_defaults();\n        return 0;\n      }",
    replace: `    } else if (result === AGE_DEFAULT_KEY) {
      // 变异：确认后不写默认
      if (await confirm_reset('全种族的年龄均返回默认值。')) {
        return 0;
      }`,
    tests: ['page-config-age'],
    must_mention: 'RACE_CONFIG [98]：确认后整表回默认并直接返回',
  },
  {
    desc: 'M11559 RACE_CONFIG [99] 的打包挪进确认之后（打包先于确认：取消也写回编辑态，#547）',
    file: 'ere/page/page-config-age.js',
    find: "    } else if (result === AGE_RESEED_KEY || result === AGE_BACK_KEY) {\n      // 打包写回（[99]/[100] 共用，先于 [99] 的确认 INPUT）\n      era_flag.race_age_setting_0 = cla\n        .slice(0, 6)\n        .map((c, i) => c * 100 + deg[i] * 10 + num[i]);\n      era_flag.race_age_setting_1 = [6, 7].map(\n        (i) => cla[i] * 100 + deg[i] * 10 + num[i],\n      );\n      if (result === AGE_RESEED_KEY) {\n        if (await confirm_reset('全种族的年龄按现在的设定重新计算。')) {",
    replace:
      "    } else if (result === AGE_RESEED_KEY || result === AGE_BACK_KEY) {\n      // 变异：打包挪进确认之后\n      if (result === AGE_RESEED_KEY) {\n        if (await confirm_reset('全种族的年龄按现在的设定重新计算。')) {\n          era_flag.race_age_setting_0 = cla\n            .slice(0, 6)\n            .map((c, i) => c * 100 + deg[i] * 10 + num[i]);\n          era_flag.race_age_setting_1 = [6, 7].map(\n            (i) => cla[i] * 100 + deg[i] * 10 + num[i],\n          );",
    tests: ['page-config-age'],
    must_mention: '表已打包（打包先于确认）',
  },
  {
    desc: 'M11560 RACE_CONFIG [110]-[112] 的 SET_VAR:4>0 检查删除（未选上限也切随机档，#547）',
    file: 'ere/page/page-config-age.js',
    find: `          sv[3] = sub - 108;
          if (sv[4] > 0) {
            sv[0] = dis_flag;
            sv[1] = -1;
            sv[2] = -1;
          }`,
    replace: `          sv[3] = sub - 108;
          sv[0] = dis_flag;
          sv[1] = -1;
          sv[2] = -1;`,
    tests: ['page-config-age'],
    must_mention: '只按了下限、未选上限时不落随机档',
  },
  {
    desc: 'M11561 RACE_CONFIG [999] 决定的保存分档判错（<= 1 → < 1，小数倍档保存成随机三元组，#547）',
    file: 'ere/page/page-config-age.js',
    find: '        } else if (sub === AGE_EDIT_DECIDE) {\n          // 决定：SET_VAR 写回工作数组，回顶层（不落 FLAG）\n          if (sv[0] <= 1) {',
    replace: `        } else if (sub === AGE_EDIT_DECIDE) {
          // 变异：分档判错
          if (sv[0] < 1) {`,
    tests: ['page-config-age'],
    must_mention: 'cla 1 / deg 0 / num 0',
  },
  {
    desc: 'M11562 RACE_CONFIG 表格 cla 3 档的半上限算错（cap/2 → cap/3，#547）',
    file: 'ere/page/page-config-age.js',
    find: `  if (cla === 3) {
    return [
      \`\${p4(int(cap / 2))} ～ \${p4(cap)} 的随机范围\`,
      \`\${p4(int(cap / 2))} ～ \${p4(cap)} 岁\`,
    ];
  }`,
    replace: `  if (cla === 3) {
    return [
      \`\${p4(int(cap / 3))} ～ \${p4(cap)} 的随机范围\`,
      \`\${p4(int(cap / 3))} ～ \${p4(cap)} 岁\`,
    ];
  }`,
    tests: ['page-config-age'],
    must_mention: 'slot 3 = 325 的上限/2～上限档',
  },
  {
    desc: 'M11563 RACE_CONFIG 表格 cla 0 档的年龄区间上界少减一（…+cap-1 → …+cap，#547）',
    file: 'ere/page/page-config-age.js',
    find: `  if (cla === 0) {
    return [
      \`换算成人类年龄的\${p4(cap)} 倍\`,
      \`\${p4(17 * cap)} ～ \${p4(17 * cap + cap - 1)} 岁\`,
    ];
  }`,
    replace: `  if (cla === 0) {
    return [
      \`换算成人类年龄的\${p4(cap)} 倍\`,
      \`\${p4(17 * cap)} ～ \${p4(17 * cap + cap)} 岁\`,
    ];
  }`,
    tests: ['page-config-age'],
    must_mention: '换算年龄区间',
  },
  {
    desc: 'M11564 RACE_CONFIG 编辑预览的小数倍档不做整数截断（25.5 岁当 25 岁，#547）',
    file: 'ere/page/page-config-age.js',
    find: `  if (sv[0] === 1) {
    return [
      \`换算成人类年龄的\${pad_left(String(sv[1]), 2)}.\${sv[2]} 倍\`,
      \`\${p4(int((17 * (sv[1] * 10 + sv[2])) / 10))} 岁\`,
    ];
  }`,
    replace: `  if (sv[0] === 1) {
    return [
      \`换算成人类年龄的\${pad_left(String(sv[1]), 2)}.\${sv[2]} 倍\`,
      \`\${p4((17 * (sv[1] * 10 + sv[2])) / 10)} 岁\`,
    ];
  }`,
    tests: ['page-config-age'],
    must_mention: '小数倍档的 17 岁换算预览按整数除法截断',
  },
  {
    desc: 'M11565 RACE_CONFIG 顶层种族名表首行写错（精灵 → 矮人族，#547）',
    file: 'ere/page/page-config-age.js',
    find: `const RACE_NAMES = [
  '精灵',
  '狼人',`,
    replace: `const RACE_NAMES = [
  '矮人族',
  '狼人',`,
    tests: ['page-config-age'],
    must_mention: '种族名',
  },
  {
    desc: 'M11566 RACE_CONFIG [99] 重算循环不再跳过魔王（CFLAG:0:452 被覆盖，#547）',
    file: 'ere/page/page-config-age.js',
    find: "        if (await confirm_reset('全种族的年龄按现在的设定重新计算。')) {\n          // 按新表重算全体（魔王除外）的种族年龄（CFLAG:452）\n          for (const cid of era.getAllCharacters()) {\n            if (cid === 0) continue;",
    replace: `        if (await confirm_reset('全种族的年龄按现在的设定重新计算。')) {
          // 变异：不跳过魔王
          for (const cid of era.getAllCharacters()) {`,
    tests: ['page-config-age'],
    must_mention:
      'RACE_CONFIG [99]：打包先于确认（取消也写回编辑态），确认后按新表重算全体种族年龄',
  },
  {
    desc: 'M11567 设置页 [27] 冒险者性别循环不写入（#547）',
    file: 'ere/page/page-config.js',
    find: `  } else if (local === 27) {
    // [27] 冒险者性别：-1→0→1→2→3→4→-1 六档循环（era_global 公共存档变量）
    era_global.cycle_adventurer_gender();`,
    replace: `  } else if (local === 27) {
    // 变异：不写`,
    tests: ['page-config'],
    must_mention: '三个魔改存档变量的切换写入',
  },
  {
    desc: 'M11568 设置页 [29] 卖淫影响循环不写入（#547）',
    file: 'ere/page/page-config.js',
    find: `  } else if (local === 29) {
    // [29] 卖淫影响：0→1→2→0 三档循环（era_modsave 存档变量）
    era_modsave.cycle_prostitution_effect();`,
    replace: `  } else if (local === 29) {
    // 变异：不写`,
    tests: ['page-config'],
    must_mention: '三个魔改存档变量的切换写入',
  },
  {
    desc: 'M11569 设置页 [30] 反作弊翻转不写入（#547）',
    file: 'ere/page/page-config.js',
    find: `  } else if (local === 30) {
    // [30] 反作弊：0↔1（1 = 关闭反作弊检查，可开修改）
    era_modsave.toggle_anti_cheat();`,
    replace: `  } else if (local === 30) {
    // 变异：不写`,
    tests: ['page-config'],
    must_mention: '三个魔改存档变量的切换写入',
  },
  {
    desc: 'M11570 冒险者性别状态行的 4 档文案串成 -1 档（全是扶她 → 女多男少，#547）',
    file: 'ere/page/page-config.js',
    find: `    case 4:
      return '全是扶她';`,
    replace: `    case 4:
      return '女多男少'; // 变异：串档`,
    tests: ['page-config'],
    must_mention: '六档文案（global:3，EVENTFIRST 开局 -1）',
    test_name:
      'adventurer_gender_status_text：六档文案（global:3，EVENTFIRST 开局 -1）',
  },
  {
    desc: 'M11571 卖淫影响状态行的 1 档文案串成 0 档（正面 → 负面，#547）',
    file: 'ere/page/page-config.js',
    find: `  if (era_modsave.prostitution_effect === 1) {
    return '【正面】让奴隶的售价上升';
  }`,
    replace: `  if (era_modsave.prostitution_effect === 1) {
    return '【负面】让奴隶的售价下降（默认设置）'; // 变异：串档
  }`,
    tests: ['page-config'],
    must_mention: '【正面】让奴隶的售价上升',
  },
  {
    desc: 'M11572 设置页 [30] 状态行取反（OFF ↔ ON，#547）',
    file: 'ere/page/page-config.js',
    find: `    config_row(
      '反作弊开关',
      \`现在：\${era_modsave.anti_cheat ? 'OFF（可开修改）' : 'ON（不可开修改）'}\`,
      30,
    );`,
    replace: `    config_row(
      '反作弊开关',
      \`现在：\${era_modsave.anti_cheat ? 'ON（不可开修改）' : 'OFF（可开修改）'}\`,
      30,
    );`,
    tests: ['page-config'],
    must_mention: 'OFF 档的状态格',
  },
  {
    desc: 'M11574 设置页 [15] 分支退回存根占位（不进年龄子菜单，#547）',
    file: 'ere/page/page-config.js',
    find: `  } else if (local === 15) {
    await config_age_setting();`,
    replace: `  } else if (local === 15) {
    // 变异：退回占位（打一行字，不进子菜单）
    era.print('CONFIG_AGE_SETTING 占位\\n');`,
    tests: ['page-config'],
    must_mention: '年龄菜单首行',
  },
  // —— #547 返工轮（验收 6 条）：M11584-M11588 守 1:1 复刻修正 ——
  {
    desc: 'M11584 编辑页网格门退回无差别 else（和人类一样也打印随机档，#547 返工 1）',
    file: 'ere/page/page-config-age.js',
    find: `        } else if (dis_flag > 1) {`,
    replace: `        } else { // 变异：网格门退回 else（ELSEIF DIS_FLAG > 1 的判断丢失）`,
    tests: ['page-config-age'],
    must_mention: '[110] 下限按钮不打印',
  },
  {
    desc: 'M11585 [101] 和人类一样清掉 SET_VAR:4/5（随机档种族 [101] 后误存 001，#547 返工 2）',
    file: 'ere/page/page-config-age.js',
    find: `          dis_flag = -1;
          sv[0] = 0;
          sv[1] = 0;
          sv[2] = 1;
          sv[3] = -1;`,
    replace: `          dis_flag = -1;
          sv[0] = 0;
          sv[1] = 0;
          sv[2] = 1;
          sv[3] = -1;
          sv[4] = -1; // 变异：多清上限两值（只该设 0-3）
          sv[5] = -1;`,
    tests: ['page-config-age'],
    must_mention: '修正前误存 001',
  },
  {
    desc: 'M11586 编辑头重画前的空行被删（PRINTL 丢失，#547 返工 5）',
    file: 'ere/page/page-config-age.js',
    find: '        era.println(); // 的空行（重画首拍）',
    replace: `        // 变异：漏重画前空行`,
    tests: ['page-config-age'],
    must_mention: '编辑头前一拍是空行（PRINTL）',
  },
  {
    desc: 'M11587 「■ 下限」丢前导两个全角空格（#547 返工 6）',
    file: 'ere/page/page-config-age.js',
    find: `          era.print('　　■ 下限');`,
    replace: `          era.print('■ 下限'); // 变异：丢前导全角空格`,
    tests: ['page-config-age'],
    must_mention: '「■ 下限」带前导两个全角空格',
  },
  {
    desc: 'M11588 「■ 上限」丢前导两个全角空格（#547 返工 6）',
    file: 'ere/page/page-config-age.js',
    find: `          era.print('　　■ 上限');`,
    replace: `          era.print('■ 上限'); // 变异：丢前导全角空格`,
    tests: ['page-config-age'],
    must_mention: '「■ 上限」带前导两个全角空格',
  },
  // —— #549（S8）自动处刑端到端（M11640 起）——
  {
    desc: 'M11640 设置页 [3] 状态行读位错（位 3 → 位 4，#549 e2e 唯一检查）',
    file: 'ere/page/page-config.js',
    find: `    config_row(
      '勇者自动处刑机能',
      \`现在：\${getbit(v5, SETTING_BIT.HERO_AUTO_EXECUTION) ? 'ON' : 'OFF'}\`,
      3,
    );`,
    replace: `    config_row(
      '勇者自动处刑机能',
      \`现在：\${getbit(v5, SETTING_BIT.MONSTER_INTERCEPT_OFF) ? 'ON' : 'OFF'}\`, // 变异：读位错
      3,
    );`,
    tests: ['event-auto-execution-e2e'],
    must_mention: '开启后重绘为 ON',
  },
  // —— #563：ENEMY_EXIST2 的名字对齐宽度（静态保留 + 全角 2 格计宽，M11720 起）——
  {
    desc: 'M11720 MAX_NAME_LEN 计宽退回字符数（display_width → name.length，全角名只算一半宽）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '    max_name_len = Math.max(display_width(name), max_name_len);',
    replace:
      '    max_name_len = Math.max(name.length, max_name_len); // 变异：按字符数计宽',
    tests: ['page-dungeon-info'],
    must_mention: '全角算 2 格，不是字符数',
  },
  {
    desc: 'M11721 MAX_NAME_LEN 失去静态保留（函数开头复位成局部量，先长后短时宽度回落）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '  const sorted = [];',
    replace:
      '  max_name_len = 0; // 变异：每次调用复位，丢旧引擎 #DIM 静态语义\n  const sorted = [];',
    tests: ['page-dungeon-info'],
    must_mention: '静态宽度不回落',
  },
  {
    desc: 'M11722 MAX_NAME_LEN 的只增不减被拆（Math.max 改直接覆盖，最后一名顶掉更长的名）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '    max_name_len = Math.max(display_width(name), max_name_len);',
    replace: '    max_name_len = display_width(name); // 变异：覆盖而非取最大',
    tests: ['page-dungeon-info'],
    must_mention: '第一轮：队员名补到 12 列',
  },
  {
    desc: 'M11723 勇者行的名字补齐删除（%SAVESTR,MAX_NAME_LEN,LEFT% 丢填充）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '      content: `${pad_display(chara_name(cid), max_name_len)}\\u3000`,',
    replace:
      '      content: `${chara_name(cid)}\\u3000`, // 变异：勇者行不补齐',
    tests: ['page-dungeon-info'],
    must_mention: '同队行：队员名按显示宽度右补半角空格',
  },
  {
    desc: 'M11724 护卫行的名字补齐删除（%SAVESTR,MAX_NAME_LEN,LEFT% 丢填充）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '          { content: pad_display(chara_name(cid), max_name_len) },',
    replace: '          { content: chara_name(cid) }, // 变异：护卫行不补齐',
    tests: ['page-dungeon-info'],
    must_mention: '静态宽度不回落',
  },
  {
    desc: 'M11725 勇者行补齐退回按字符数（pad_display → padEnd，全角名的填充只到一半）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '      content: `${pad_display(chara_name(cid), max_name_len)}\\u3000`,',
    replace:
      "      content: `${chara_name(cid).padEnd(max_name_len, ' ')}\\u3000`, // 变异：按字符数补",
    tests: ['page-dungeon-info'],
    must_mention: '全角算 2 格，不是字符数',
  },
  {
    desc: 'M11726 护卫行补齐退回按字符数（pad_display → padEnd，全角名的填充只到一半）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '          { content: pad_display(chara_name(cid), max_name_len) },',
    replace:
      "          { content: chara_name(cid).padEnd(max_name_len, ' ') }, // 变异：按字符数补",
    tests: ['page-dungeon-info'],
    must_mention: '第二轮：护卫行仍按第一轮的 12 列补齐',
  },
  {
    desc: 'M11727 MAX_NAME_LEN 只按侵攻中的角色更新（MAX 本应对每一个筛出角色执行，迎击/奴隶的长名被忽略）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '    max_name_len = Math.max(display_width(name), max_name_len);',
    replace: `    if (cflag_get(cid, 1) === 2) {
      // 变异：宽度只按侵攻中的角色更新
      max_name_len = Math.max(display_width(name), max_name_len);
    }`,
    tests: ['page-dungeon-info'],
    must_mention:
      '勇者行按迎击者的长名补齐（宽度来自全部筛出角色，非仅侵攻中）',
  },
  // —— #567：故事命名的空输入语义（0 ＝ 空输入，消名支恢复可达） ——
  {
    desc: 'M11838 故事命名改回 A 语义（输入 0 落成故事名「0」，消名支不可达）',
    file: 'ere/page/page-save-load.js',
    find: '  const name = input_text(await era.input());',
    replace:
      "  const name = String((await era.input()) ?? ''); // 变异：A 语义",
    tests: ['page-save-load'],
    must_mention: 'CSTR:MASTER:99 被清空',
  },
  // —— #562：PRINTLC 系不换行（收尾的 PRINTL 只结束按钮那一行，不产生空行） ——
  // 四条各补回一处空行：按钮自成一行（＝ PRINTLC + 收尾的 PRINTL），多补
  // 一条就是多出来的空行（语义与勘误见 CONTEXT.md「输出 API 的排版与对齐」）。
  {
    desc: 'M11860 陷阱商店页脚补回空行（按「PRINTLC 自带换行」翻译的旧写法）',
    file: 'ere/page/page-shop-trap.js',
    find: "  era.printButton('- 返回', LEAVE_SHOP_KEY);\n  era.setAlign('left');",
    replace:
      "  era.printButton('- 返回', LEAVE_SHOP_KEY);\n  era.setAlign('left');\n  era.print(''); // 变异：页脚之后多补空行",
    tests: ['shop-trap'],
    must_mention: '陷阱商店页脚按钮之后不应有空行',
  },
  {
    desc: 'M11861 能力值提升页脚补回空行（空内容输出只收三个标签那一行）',
    file: 'ere/page/page-ability-up.js',
    find: "      [PAGE_NEXT_KEY, '- 下一页'],\n    ],\n    3,\n  );\n  return { menu, page_size, max_page };",
    replace:
      "      [PAGE_NEXT_KEY, '- 下一页'],\n    ],\n    3,\n  );\n  era.print(''); // 变异：页脚之后多补空行\n  return { menu, page_size, max_page };",
    tests: ['page-ability-up'],
    must_mention: '能力值提升页脚按钮之后不应有空行',
  },
  {
    desc: 'M11862 子菜单按钮之间补回空行（PRINTL 只收 [990] 那一行，golden 里按钮逐行相邻）',
    file: 'ere/page/page-usercom.js',
    find: "  filters.push([MENU_REGISTER_KEY, '调教菜单登录']); // （ENDIF 后无条件，缩进无语义）",
    replace:
      "  era.println(); // 变异：按钮之间多补空行\n  filters.push([MENU_REGISTER_KEY, '调教菜单登录']); // （ENDIF 后无条件，缩进无语义）",
    tests: ['page-usercom'],
    must_mention: '子菜单网格行之间不夹空行',
  },
  {
    desc: 'M11863 子菜单页脚之后补回空行（同上，PRINTL 只收 [999] 那一行）',
    file: 'ere/page/page-usercom.js',
    find: '  print_button_grid(footer, 3);\n  // prevcom > -1 → p_c（置 TSTR:90）→ ＜上次的调教指令：…＞',
    replace:
      '  print_button_grid(footer, 3);\n  era.println(); // 变异：页脚之后多补空行\n  // prevcom > -1 → p_c（置 TSTR:90）→ ＜上次的调教指令：…＞',
    tests: ['page-usercom'],
    must_mention: '子菜单页脚按钮之后不应有空行',
    // #717：find 自「页脚之后补 println」改为打在网格之后（p_c 注释行前），
    // 页脚空行断言先于网格行空行断言跑，两条空行变异各红各的
  },
  {
    desc: 'M11869 方格之后补回空行（PRINTL 只收方格最后那一行，golden 里方格与分割线之间只有一个空行）',
    file: 'ere/page/page-usercom.js',
    find: '  print_button_grid(items, 3);\n  // 网格行循环后不补空行——方格与分割线之间只有一个',
    replace:
      '  print_button_grid(items, 3);\n  era.println(); // 变异：方格之后多补空行\n  // 网格行循环后不补空行——方格与分割线之间只有一个',
    tests: ['page-usercom'],
    must_mention: 'COM 菜单与分割线之间恰有一个空行',
  },
  {
    desc: 'M11870 子菜单开头的真空行删除（那一个是真行——收行不产生空行，空行全由它来）',
    file: 'ere/page/page-usercom.js',
    find: '  era.println(); // PRINTL（空行）\n  era.drawLine(); // DRAWLINE',
    replace: '  era.drawLine(); // 变异：开头的真空行删除',
    tests: ['page-usercom'],
    must_mention: 'COM 菜单与分割线之间恰有一个空行',
  },
  {
    desc: 'M11873 能力值提升表头补回空行（空内容输出只收尾那两个按钮，按钮行与分割线相邻）',
    file: 'ere/page/page-ability-up.js',
    find: "  menu_button('勇者一览', MENU_ENEMY, dim, dim);",
    replace:
      "  menu_button('勇者一览', MENU_ENEMY, dim, dim);\n  era.print(''); // 变异：表头之后多补空行",
    tests: ['page-ability-up'],
    must_mention: '表头按钮之后紧接分割线，不夹空行',
  },
  {
    desc: 'M11986 换号页的行快捷键退化为固定编号（printMultiColumns 的 accelerator 不再被认成角色行，核对自失效必须红）',
    file: 'ere/page/page-chara-number-swap.js',
    find: '      accelerator: cid,',
    replace: '      accelerator: 100,',
    tests: ['child-id-collision'],
    must_mention: '必须至少有一轮打角色行',
  },
  // —— #652：包装入口透传内层返回值（旧写法把内层返回值清 0，#652 改正） ——
  {
    desc: 'M12201 包装入口透传改成恒回 1（#652 改正后任何收尾都被当成回合结束）',
    file: 'ere/page/page-chara-info.js',
    find: `  return chara_info_individual(cid, number_view_order());`,
    replace: `  await chara_info_individual(cid, number_view_order());
  return 1; // 变异：恒回 1`,
    tests: ['page-chara-info'],
    must_mention: '「返回」回名册、[999] 退出',
  },
  {
    desc: 'M12204 名册删掉「内层返回 1 就结束本回合」的上浮（任何视图都不结束）',
    file: 'ere/page/page-chara-info.js',
    find: `      if (sub_result === 1) {
        return 1;
      }
      continue;`,
    replace: `      continue; // 变异：1 不再上浮`,
    tests: ['page-chara-info'],
    must_mention: '直接调内层的视图：返回 1 结束本回合',
  },
  {
    desc: 'M12205 名册上浮条件错位（sub_result === 1 改 === 2，1 不再结束本回合）',
    file: 'ere/page/page-chara-info.js',
    find: '      if (sub_result === 1) {',
    replace: '      if (sub_result === 2) { // 变异：条件错位',
    tests: ['page-chara-info'],
    must_mention: '直接调内层的视图：返回 1 结束本回合',
  },
  // —— #606 返工：转职 2 档不结束本回合 ——
  // 验收要求检查「名册判断改成 >= 1 / if (sub_result) 要被发现」。实测（本轮
  // 实验 A/B）：名册行 sub_result 恒 ∈ {0,1}（转职/诱惑/结婚的 2 被内层页内
  // 检查消化成重画、永不上浮），>= 1 与 truthy 在名册行
  // 与 === 1 语义等价、任何用例都发现不了。两条写法因此钉在唯一有语义
  // 差别的位置——内层 case 2 的检查（检查一破，2 直达名册，那种放宽的
  // 判断即会误结束回合）；另配一条纯删检查。
  {
    desc: 'M12206 转职 2 档的检查删除（job_result 直返——2 外泄直达名册，#606 返工）',
    file: 'ere/page/page-chara-info.js',
    find: '        if (job_result !== 2) return job_result; // 2 以外的返回值上浮\n        continue;',
    replace: '        return job_result; // 变异：检查删除，2 外泄直达名册',
    tests: ['page-chara-info'],
    must_mention: '个别页重画了一次（2 在页内被消化，不是弹回名册）',
  },
  {
    desc: 'M12207 检查写成 >= 1（2 也外泄、0 变页内重画——>= 1 放在唯一有语义差别的位置，名册行本身等价，#606 返工）',
    file: 'ere/page/page-chara-info.js',
    find: '        if (job_result !== 2) return job_result; // 2 以外的返回值上浮',
    replace:
      '        if (job_result >= 1) return job_result; // 变异：>= 1，2 外泄',
    tests: ['page-chara-info'],
    must_mention: '个别页重画了一次（2 在页内被消化，不是弹回名册）',
  },
  {
    desc: 'M12208 检查写成 truthy（if (job_result)——同 M12207 的真值写法，#606 返工）',
    file: 'ere/page/page-chara-info.js',
    find: '        if (job_result !== 2) return job_result; // 2 以外的返回值上浮',
    replace:
      '        if (job_result) return job_result; // 变异：truthy，2 外泄',
    tests: ['page-chara-info'],
    must_mention: '个别页重画了一次（2 在页内被消化，不是弹回名册）',
  },
  // —— #596：print 之后多补的空行普查（画面侧） ——
  {
    desc: 'M12070 能力值提升页的按钮行之间补回空行（五行按钮逐行相邻）',
    file: 'ere/system/train/ablup-screen.js',
    find: "    const mark = (await decide_ablup(cid, count)) === 1 ? ' *' : '';",
    replace:
      "    const mark = (await decide_ablup(cid, count)) === 1 ? ' *' : '';\n    era.println(); // 变异：多补一条空行",
    tests: ['juel-check'],
    must_mention: '按钮行之间不夹空行',
  },
  {
    desc: 'M12071 能力值提升页 [999] 之后补回空行（空内容输出只收行）',
    file: 'ere/system/train/ablup-screen.js',
    find: "  era.printButton('- 能力值提高结束', ABLUP_END_KEY); // （[999] 前缀由引擎拼）",
    replace:
      "  era.printButton('- 能力值提高结束', ABLUP_END_KEY); // （[999] 前缀由引擎拼）\n  era.println(); // 变异：多补一条空行",
    tests: ['juel-check'],
    must_mention: '按钮行之间不夹空行',
  },
  {
    desc: 'M12072 保有珠一览末尾的真空行删除（那一个空内容输出是真行，不是收行）',
    file: 'ere/system/train/ablup-screen.js',
    find: `  era.println(); // 末组恰为 4 项时补一空行
  era.drawLine(); // 点线分割线`,
    replace: '  era.drawLine(); // 变异：:26 的真空行删除',
    tests: ['juel-check'],
    must_mention: '前点线 + 三行 + 空行 + 后点线',
  },
  {
    desc: 'M12073 个别信息页操作按钮之后补回空行（PRINTL 只收那一串 PRINT 拼出的按钮行）',
    file: 'ere/page/page-chara-info.js',
    find: '    era.drawLine();\n    // 页脚五键同行（引擎 24 列网格，每格 4 列）；后两枚各带条件',
    replace:
      "    era.print(''); // 变异：:907 只收行，不是空行\n    era.drawLine();\n    // 页脚五键同行（引擎 24 列网格，每格 4 列）；后两枚各带条件",
    tests: ['page-chara-info'],
    must_mention: '操作按钮行的下一行就是页脚分割线，中间不夹空行',
  },
  // 【#642 删除】M12074（致辞按钮后的空行普查）——致辞与展开/折叠钮 9 随
  // 汉化及制作名单整段删除，find 串已无输出点；空行普查由 M12075 与
  // test/page-title.test.js 的空行普查用例（#596）继续守住。
  {
    desc: 'M12075 标题画面联系按钮之后补回空行（PRINTFORML 只结束上一行）',
    file: 'ere/page/page-title.js',
    find: '  era.drawLine(); // 按钮区上方的分隔线',
    replace:
      '  era.println(); // 变异：多补一条空行\n  era.drawLine(); // 按钮区上方的分隔线',
    tests: ['page-title'],
    must_mention: '年份行后恰一个空行即分割线',
  },
  {
    desc: 'M12076 服饰店现状行与追问行之间补回空行（空白源码行不产生输出）',
    file: 'ere/page/page-tailor.js',
    find: '    era.print(`要让${chara_name(arg)}穿上什么？`);',
    replace:
      "    era.print(''); // 变异：多补一条空行\n    era.print(`要让${chara_name(arg)}穿上什么？`);",
    tests: ['page-tailor'],
    must_mention: '现状行与追问行之间不夹空行',
  },
  {
    desc: 'M12077 献祭出口轮两枚按钮之间补回第二个空行（首个换行只收 [10] 那一行）',
    file: 'ere/page/page-chara-info-show.js',
    find: "  era.println();\n  era.printButton('返回', ENTRY_BACK_KEY);",
    replace:
      "  era.println();\n  era.println(); // 变异：多补一条空行\n  era.printButton('返回', ENTRY_BACK_KEY);",
    tests: ['chara-info-show'],
    must_mention: '三个真空行',
  },
  {
    desc: 'M12078 献祭名单轮 [999] 返回之后补回空行（返回文本之后不收行）',
    file: 'ere/page/page-chara-info-show.js',
    find: "    era.printButton('返回', LIST_RETURN);\n    // 返回文本之后不补空行（输入停在这一行）",
    replace:
      "    era.printButton('返回', LIST_RETURN);\n    era.println(); // 变异：多补一条空行\n    // 返回文本之后不补空行（输入停在这一行）",
    tests: ['chara-info-show'],
    must_mention: '名单轮的 [999] 返回之后不补空行',
  },
  {
    desc: 'M12079 献祭出口轮 [10] 之前的两个真空行删掉一个（两个换行都是真行）',
    file: 'ere/page/page-chara-info-show.js',
    find: "  era.println();\n  era.println();\n  era.printButton('查看符合条件的奴隶或勇者', FILTER_ENTRY_KEY);",
    replace:
      "  era.println(); // 变异：少一个真空行\n  era.printButton('查看符合条件的奴隶或勇者', FILTER_ENTRY_KEY);",
    tests: ['chara-info-show'],
    must_mention: '三个真空行',
  },
  {
    desc: 'M12080 能力值提升页 [99] 行与尾部分割线之间补回空行（空内容输出只结束 [40] 行）',
    file: 'ere/system/train/ablup-screen.js',
    find: `  // [100] 异界综合征行是调试专用，不绘制
  // （[99] 行与尾部分割线逐行相邻，不补空行）
  era.drawLine(); // 点线分割线
  era.printButton('- 能力值提高结束', ABLUP_END_KEY); // （[999] 前缀由引擎拼）`,
    replace: `  era.println(); // 变异：多补一条空行
  era.drawLine(); // 点线分割线
  era.printButton('- 能力值提高结束', 999);`,
    tests: ['juel-check'],
    must_mention: '按钮行之间不夹空行',
  },
  {
    desc: 'M12087 角色状态块的一人称段之后补回空行（该段的收行只结束所在行）',
    file: 'ere/page/components/chara-info-title.js',
    find: '  // 条自身成行，此处不补空行',
    replace:
      '  if (is_not_master) era.println(); // 变异：多补一条空行\n  // 条自身成行，此处不补空行',
    tests: ['chara-info-show'],
    must_mention: '三处收行只结束所在行，全程零空行',
  },
  {
    desc: 'M12088 角色状态块的体重行之后补回空行（该段的收行只结束所在行）',
    file: 'ere/page/components/chara-info-title.js',
    find: '  // 同上，条自身成行\n  // 气力条',
    replace:
      '  era.println(); // 变异：多补一条空行\n  // 同上，条自身成行\n  // 气力条',
    tests: ['chara-info-show'],
    must_mention: '三处收行只结束所在行，全程零空行',
  },
  {
    desc: 'M12089 角色状态块的臀围行之后补回空行（该段的收行只结束所在行）',
    file: 'ere/page/components/chara-info-title.js',
    find: '  // 同上，条自身成行\n}',
    replace: '  era.println(); // 变异：多补一条空行\n  // 同上，条自身成行\n}',
    tests: ['chara-info-show'],
    must_mention: '三处收行只结束所在行，全程零空行',
  },
  {
    desc: 'M12090 个别信息页无操作按钮的子页把块尾真空行删掉（那一支落在空行上）',
    file: 'ere/page/page-chara-info.js',
    find: '    if (era.getLineCount() === button_anchor) {\n      era.println();\n    }',
    replace: '    // 变异：无按钮子页的真空行删掉',
    tests: ['page-chara-info'],
    must_mention: '无按钮子页里块尾的空行在分割线之上',
  },

  // —— #612：按钮正文的「- 」分隔符（全库普查，来源 #595 验收）——
  {
    desc: 'M12296 设施确认的 [0] 好的丢掉「- 」（两枚确认钮各占一行，破折号是选项正文的约定）',
    file: 'ere/page/page-dungeon-info2.js',
    find: "era.printButton('- 好的', 0); // [0]",
    replace: "era.printButton('好的', 0); // 变异：丢掉「- 」",
    tests: ['page-dungeon-info'],
    must_mention: '[0] - 好的',
  },
  {
    desc: 'M12298 迎击列表页脚的 [999] 返回丢掉「- 」',
    file: 'ere/page/page-intercept.js',
    find: "        [LIST_BACK_KEY, '- 返 回'],",
    replace: "        [LIST_BACK_KEY, '返 回'], // 变异：丢掉「- 」",
    tests: ['page-intercept'],
    must_mention: '页脚三键正文',
  },
  {
    desc: 'M12299 征服后菜单的 [999] 退出丢掉「- 」',
    file: 'ere/page/page-invasion.js',
    find: "era.printButton('- 退出', POST_CONQUEST_BACK_KEY);",
    replace:
      "era.printButton('退出', POST_CONQUEST_BACK_KEY); // 变异：丢掉「- 」",
    tests: ['page-invasion'],
    must_mention: '七个按钮的正文照写「- 」',
  },
  {
    desc: 'M12300 征服后菜单 [1] 的未征服分支丢掉「- 」（三元分支只改一支）',
    file: 'ere/page/page-invasion.js',
    find: "? '- 巡视黑暗精灵的领土（已征服）'",
    replace: "? '巡视黑暗精灵的领土（已征服）' // 变异：丢掉「- 」",
    tests: ['page-invasion'],
    must_mention: '七个按钮的正文照写「- 」',
  },
  {
    desc: 'M12301 技巧等级道具买光确认的 [0] 丢掉「- 」',
    file: 'ere/page/page-item-shop.js',
    find: "  era.printButton('- 好的', 0);\n  era.printButton('- 不要', 1);",
    replace:
      "  era.printButton('好的', 0); // 变异：丢掉「- 」\n  era.printButton('- 不要', 1);",
    tests: ['item-shop'],
    must_mention: '#612 technique_of_master',
  },
  {
    desc: 'M12302 换装铺主菜单的 [0] 丢掉「- 」（价格插值四项之一）',
    file: 'ere/page/page-tailor.js',
    find: 'era.printButton(`- 日常服饰（${CASUAL_PRICE}点）`, 0);',
    replace:
      'era.printButton(`日常服饰（${CASUAL_PRICE}点）`, 0); // 变异：丢掉「- 」',
    tests: ['page-tailor'],
    must_mention: '#612 tailor_core 主菜单：按钮正文带「- 」前缀',
  },
  {
    desc: 'M12303 换装铺主菜单的 [7] 魔法装备丢掉「- 」',
    file: 'ere/page/page-tailor.js',
    find: "era.printButton('- 魔法装备', 7);",
    replace: "era.printButton('魔法装备', 7); // 变异：丢掉「- 」",
    tests: ['page-tailor'],
    must_mention: '#612 tailor_core 主菜单：按钮正文带「- 」前缀',
  },
  // —— #612 返工轮：数据表驱动的调用点（渲染前缀留在调用点，不塞进数据表——
  //    label 是数据字段，前缀拼在调用点，变异条目才能逐个调用点打）——
  {
    desc: 'M12307 日常服饰表（CASUAL_ITEMS）丢掉「- 」',
    file: 'ere/page/page-tailor.js',
    find: '      era.printButton(`- ${item.label}`, item.n);\n    }',
    replace:
      '      era.printButton(`${item.label}`, item.n); // 变异：丢掉「- 」\n    }',
    tests: ['page-tailor'],
    must_mention: 'tailor_casual',
  },
  {
    desc: 'M12308 普通装备表（NORMAL_ITEMS）丢掉「- 」',
    file: 'ere/page/page-tailor.js',
    find: '    for (const item of NORMAL_ITEMS) {\n      if (item.page !== page) continue;\n      era.printButton(`- ${item.label}`, item.n); // （表驱动，前缀在调用点拼）',
    replace:
      '    for (const item of NORMAL_ITEMS) {\n      if (item.page !== page) continue;\n      era.printButton(`${item.label}`, item.n); // 变异：丢掉「- 」',
    tests: ['page-tailor'],
    must_mention: 'tailor_normal',
  },
  {
    desc: 'M12309 黑市特殊服表（SPECIAL_ITEMS）丢掉「- 」',
    file: 'ere/page/page-tailor.js',
    find: '    for (const item of SPECIAL_ITEMS) {\n      if (item.page !== page) continue;\n      era.printButton(`- ${item.label}`, item.n); // （表驱动，前缀在调用点拼）',
    replace:
      '    for (const item of SPECIAL_ITEMS) {\n      if (item.page !== page) continue;\n      era.printButton(`${item.label}`, item.n); // 变异：丢掉「- 」',
    tests: ['page-tailor'],
    must_mention: 'tailor_normal_special',
  },
  {
    desc: 'M12310 装备品表（ACCESSORY_ITEMS，价格印在正文里）丢掉「- 」',
    file: 'ere/page/page-tailor.js',
    find: 'era.printButton(`- ${item.label}（${item.c}点）`, item.n); // （表驱动）',
    replace:
      'era.printButton(`${item.label}（${item.c}点）`, item.n); // 变异：丢掉「- 」',
    tests: ['page-tailor'],
    must_mention: 'tailor_accessory',
  },
  {
    desc: 'M12311 强化前缀表（WEAPON_PREFIXES）丢掉「- 」',
    file: 'ere/page/page-tailor.js',
    find: 'era.printButton(`- ${WEAPON_PREFIXES[index]}`, index); // （表驱动）',
    replace:
      'era.printButton(`${WEAPON_PREFIXES[index]}`, index); // 变异：丢掉「- 」',
    tests: ['page-tailor'],
    must_mention: 'equip_magic_weapon',
  },
  {
    // 戒指页与武器页两处持有行的调用点逐字相同，find 以其后继语句区分：下面
    // 这条收在「强化 / 取下」注释前（戒指页），另一条收在武器化触手的 if 前
    // （武器页），各恰好命中 1 次
    desc: 'M12312 戒指页的持有装备行丢掉「- 」',
    file: 'ere/page/page-tailor.js',
    find: "        era.printButton(\n          `- ${era.get(`itemname:${item_no}`) ?? ''} (${item_of(item_no).count})`,\n          item_no,\n        );\n      }\n    }\n    // 强化 / 取下",
    replace:
      "        era.printButton(\n          `${era.get(`itemname:${item_no}`) ?? ''} (${item_of(item_no).count})`,\n          item_no,\n        );\n      }\n    }\n    // 强化 / 取下",
    tests: ['page-tailor'],
    must_mention: 'equip_magic_item',
  },
  {
    desc: 'M12313 武器页的持有装备行丢掉「- 」',
    file: 'ere/page/page-tailor.js',
    find: "        era.printButton(\n          `- ${era.get(`itemname:${item_no}`) ?? ''} (${item_of(item_no).count})`,\n          item_no,\n        );\n      }\n    }\n    if ((item_of(WEAPON_TENTACLE_ITEM).count || 0) > 0) {",
    replace:
      "        era.printButton(\n          `${era.get(`itemname:${item_no}`) ?? ''} (${item_of(item_no).count})`,\n          item_no,\n        );\n      }\n    }\n    if ((item_of(WEAPON_TENTACLE_ITEM).count || 0) > 0) {",
    tests: ['page-tailor'],
    must_mention: 'equip_magic_weapon',
  },
  {
    desc: 'M12314 苏生名单丢掉「- 」（正文前缀）',
    file: 'ere/page/page-shop-labo.js',
    find: 'era.printButton(`- ${csv_name(preset)}`, preset + 99);',
    replace:
      'era.printButton(`${csv_name(preset)}`, preset + 99); // 变异：丢掉「- 」',
    tests: ['page-shop-labo'],
    must_mention: '苏生名单',
  },
  {
    // 反向：`[\@ FLAG_B ? - # 0 \@]` 里 `-` 在方括号**内**，是编号替身
    // 而不是分隔符——这里给它补上「- 」必须被断言拦下（#612 反馈的「反向普查」）
    desc: 'M12315 部位菜单误加「- 」（旧写法 `-` 在方括号内，不是分隔符）',
    file: 'ere/page/page-shop-labo.js',
    find: 'era.printButton(part.label, part.pid);',
    replace:
      'era.printButton(`- ${part.label}`, part.pid); // 变异：误加「- 」',
    tests: ['page-shop-labo'],
    must_mention: '未封锁部位',
  },

  // —— #615：print 正文的尾换行（page-config-age.js 的 7 处） ——
  {
    desc: 'M12240 [98]/[99] 确认页首行补回尾换行（print 自成一行，尾换行多出一个显示行）',
    file: 'ere/page/page-config-age.js',
    find: "  era.print(prompt);\n  era.print('确认吗？');",
    replace:
      "  era.print(`${prompt}\\n`); // 变异：尾换行\n  era.print('确认吗？');",
    tests: ['page-config-age'],
    must_mention:
      '#615 RACE_CONFIG [98]：确认页两行正文不相连、真空行与按钮位置正确',
  },
  {
    desc: 'M12241 [98]/[99] 确认页询问行补回尾换行（PRINTL 只收行）',
    file: 'ere/page/page-config-age.js',
    find: "  era.print('确认吗？');",
    replace: "  era.print('确认吗？\\n'); // 变异：尾换行",
    tests: ['page-config-age'],
    must_mention: '确认页两行正文不相连、真空行与按钮位置正确',
  },
  {
    desc: 'M12242 RACE_CONFIG 表头补回尾换行（表头与收尾是同一显示行）',
    file: 'ere/page/page-config-age.js',
    find: "      '　　 种族　　　　设定　　　　　　　　　　　　　　　相当于人类17岁的年龄',",
    replace:
      "      '　　 种族　　　　设定　　　　　　　　　　　　　　　相当于人类17岁的年龄\\n', // 变异：尾换行",
    tests: ['page-config-age'],
    must_mention: '表头行不带尾换行，紧接八种族按钮行',
  },
  {
    desc: 'M12243 编辑头档位说明行补回尾换行（整段是同一显示行）',
    file: 'ere/page/page-config-age.js',
    find: '        era.print(`■ 种族 [${RACE_NAMES[result]}] 的年龄设定：${edit_desc}`);',
    replace:
      '        era.print(`■ 种族 [${RACE_NAMES[result]}] 的年龄设定：${edit_desc}\\n`); // 变异：尾换行',
    tests: ['page-config-age'],
    must_mention: '档位说明行不带尾换行',
  },
  {
    desc: 'M12244 编辑头 17 岁预览行补回尾换行（整段是同一显示行）',
    file: 'ere/page/page-config-age.js',
    find: "        era.print('　 换算人类 17 岁左右 ' + edit_age);",
    replace:
      "        era.print('　 换算人类 17 岁左右 ' + edit_age + '\\n'); // 变异：尾换行",
    tests: ['page-config-age'],
    must_mention: '预览行不带尾换行',
  },
  {
    desc: 'M12245 随机档「■ 下限」标签补回尾换行（PRINTL 自成一行）',
    file: 'ere/page/page-config-age.js',
    find: "          era.print('　　■ 下限');",
    replace: "          era.print('　　■ 下限\\n'); // 变异：尾换行",
    tests: ['page-config-age'],
    must_mention: 'PRINTL 自成一行',
  },
  {
    desc: 'M12246 随机档「■ 上限」标签补回尾换行（PRINTL 自成一行）',
    file: 'ere/page/page-config-age.js',
    find: "          era.print('　　■ 上限');",
    replace: "          era.print('　　■ 上限\\n'); // 变异：尾换行",
    tests: ['page-config-age'],
    must_mention: 'PRINTL 自成一行',
  },
  {
    desc: 'M12247 兵器标题行补回两个尾换行（PRINTFORML 自成一行）',
    file: 'ere/page/page-config.js',
    find: "  era.print('魔王的兵器是如意金箍棒，可大也可小！！');",
    replace:
      "  era.print('魔王的兵器是如意金箍棒，可大也可小！！\\n\\n'); // 变异：尾换行造空行",
    tests: ['page-config'],
    must_mention: '正文不带尾换行（多写',
  },
  {
    desc: 'M12248 鸡鸡状态回显补回尾换行（PRINT + PRINTW 是一条显示行）',
    file: 'ere/page/page-config.js',
    find: '    await era.printAndWait(`你的鸡鸡状态：${PENIS_LABELS[result]}`);',
    replace:
      '    await era.printAndWait(`你的鸡鸡状态：${PENIS_LABELS[result]}\\n`); // 变异：尾换行',
    tests: ['page-config'],
    must_mention: '回显是一行（PRINT + PRINTW）',
  },
  // —— #615：完全召唤横幅两行 + 前后空行数 ——
  {
    desc: 'M12250 两行横幅之间的真空行删掉（第二个换行落空行）',
    file: 'ere/page/page-chara-info-show.js',
    find: '    era.println(); // 第二个 \\n：横幅之间的真空行',
    replace: '    // 变异：横幅之间的真空行删掉',
    tests: ['chara-info-show'],
    must_mention: '第二个换行：两行横幅之间的真空行',
  },
  {
    desc: 'M12251 横幅第二行拆回三段（三段是同一显示行）',
    file: 'ere/page/page-chara-info-show.js',
    find: '    era.print(`${dashes()}< 完 全 召 唤 >${dashes()}  `, {\n      color: banner_color,\n    });',
    replace:
      "    era.print(dashes(), { color: banner_color }); // 变异：拆回三段\n    era.print('< 完 全 召 唤 >', { color: banner_color });\n    era.print(`${dashes()}  `, { color: banner_color });",
    tests: ['chara-info-show'],
    must_mention: '横幅第二行（不再被拆成三段）',
  },
  {
    desc: 'M12252 横幅第一行的首段短横线删掉（拼接的开头那一段）',
    file: 'ere/page/page-chara-info-show.js',
    find: '    era.print(\n      `${dashes()} 魔王之影 『 ${chara_name(shadow)} 』 ${dashes()}  `,\n      { color: banner_color },\n    );',
    replace:
      '    era.print(\n      `魔王之影 『 ${chara_name(shadow)} 』 ${dashes()}  `, // 变异：首段短横线没了\n      { color: banner_color },\n    );',
    tests: ['chara-info-show'],
    must_mention: '横幅第一行',
  },
  {
    desc: 'M12269 横幅第一行的尾随两个空格删掉（两个空格是拼行的一部分）',
    file: 'ere/page/page-chara-info-show.js',
    find: '    era.print(\n      `${dashes()} 魔王之影 『 ${chara_name(shadow)} 』 ${dashes()}  `,\n      { color: banner_color },\n    );',
    replace:
      '    era.print(\n      `${dashes()} 魔王之影 『 ${chara_name(shadow)} 』 ${dashes()}`, // 变异：尾随两个空格没了\n      { color: banner_color },\n    );',
    tests: ['chara-info-show'],
    must_mention: '横幅第一行',
  },
  {
    desc: 'M12253 两个空行只留一个（重画之前是两个换行）',
    file: 'ere/page/page-chara-info-show.js',
    find: '    era.println(); // 第一个 \\n\n    era.println(); // 第二个 \\n',
    replace: '    era.println(); // 变异：两个空行只留一个',
    tests: ['chara-info-show'],
    must_mention: '完全召唤横幅两行、之间一个真空行、之后两个真空行',
  },
  // —— #615：enemy_exist2 的空行落在分支上 ——
  {
    desc: 'M12254 首行空行改回无条件（名单为空时首尾各落一个空行）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '  if (sorted.length > 0) {\n    era.println();\n  }',
    replace:
      '  if (sorted.length >= 0) { // 变异：恒真\n    era.println();\n  }',
    tests: ['page-dungeon-info', 'page-shop-floor'],
    must_mention: '名单为空只有尾部的一个空行',
  },
  {
    desc: 'M12255 名单为空时尾部的空行删掉（尾部的 PRINTL）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '  } else {\n    // 名单为空：:595 未执行，这一条 PRINTL 落出那个空行\n    era.println();\n  }',
    replace: '  }',
    tests: ['page-dungeon-info', 'page-shop-floor'],
    must_mention: '名单为空只有尾部的一个空行',
  },
  {
    desc: 'M12256 首行空行的条件反转（有队伍时不落首行空行、空名单反而落两个）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '  if (sorted.length > 0) {',
    replace: '  if (sorted.length === 0) { // 变异：条件反转',
    tests: ['page-dungeon-info'],
    must_mention: '首行空行 + 队伍行',
  },

  {
    desc: 'M12900 设置页 [26]/[28] 入口复活（MOD 开关与立绘开关按钮打回——#638 按 #574 删除的判不移植入口不得回潮）',
    file: 'ere/page/page-config.js',
    find: `    // [26] MOD开关与 [28] 立绘开关：MOD 子系统与立绘系统均判不移植（#542），
    // 缺内容的入口随占位机制一并删除（#638 按 #574「缺内容的去掉入口」）`,
    replace: `    // 变异：入口复活
    era.printButton('MOD开关', 26);
    era.printButton('立绘开关 　　　　 　　 　现在：OFF', 28);`,
    tests: ['page-config'],
    must_mention: '[26] MOD开关 按钮不得渲染',
  },
  {
    desc: 'M12901 主菜单 999 调试入口复活（提示行+等键打回——#638 删除的 DEBUG_MENU_U 分支不得回潮）',
    file: 'ere/page/page-shop.js',
    find: `  // 调试菜单入口（作者的调试工具）自 #542 判不移植、#638 起随占位
  // 机制一并删除：主菜单不印 [999] 按钮，引擎的输入白名单（#130）本就
  // 送不到这里。`,
    replace: `  if (result === 999) {
    era.print('（调试菜单不在移植范围。）');
    await era.waitAnyKey();
  }
  // 变异：999 调试入口复活`,
    tests: ['page-shop'],
    must_mention: '不得等待读键',
  },
  {
    desc: 'M12908 征服后菜单 [1001] AGENT_MENU 分支复活（提示行打回——#638 删除的入口不得回潮）',
    file: 'ere/page/page-invasion.js',
    find: '    // 的 ELSEIF RESULT == 1001 分支随 #638 删除（#103：',
    replace:
      "    if (result === 1001) {\n      era.print('（代理人菜单不在移植范围。）');\n      await era.waitAnyKey();\n      return 0;\n    }\n    // 的 ELSEIF RESULT == 1001 分支随 #638 删除（#103：",
    tests: ['page-invasion'],
    must_mention: '>=6 拒收重问',
  },
  {
    desc: 'M12909 主菜单 400 LABO 隐入口复活（提示行+等键打回——#638 删除的分支不得回潮）',
    file: 'ere/page/page-shop.js',
    find: `  const next = await dispatch_menu_item(result);
  if (is_state(next)) {
    return next;
  }`,
    replace: `  if (result === 400) {
    era.print('（2D 迷宫实验室不在移植范围。）');
    await era.waitAnyKey();
  }
  const next = await dispatch_menu_item(result); // 变异：400 入口复活
  if (is_state(next)) {
    return next;
  }`,
    tests: ['page-shop'],
    must_mention: '实验室隐入口不得等待读键',
  },
  {
    desc: 'M12930 标题画面硬编码旧游戏名（gamebase.title 改旧字面量，#642）',
    file: 'ere/page/page-title.js',
    find: "  era.print(gamebase.title, { fontSize: '1.25rem' });",
    replace:
      "  era.print('ERA魔王 年度版（名字暂定）（PC only）', { fontSize: '1.25rem' }); // 变异：硬编码旧名",
    tests: ['page-title'],
    must_mention: '标题画面必须显示 yml 的游戏名称「魔王 Redux」',
  },
  {
    desc: 'M12931 标题画面作者行漏印（#642）',
    file: 'ere/page/page-title.js',
    find: "  era.print([{ content: gamebase.author, fontWeight: 'bold' }]);",
    replace: '  // 变异：作者行删除',
    tests: ['page-title'],
    must_mention: '标题画面必须显示 yml 的作者 odradekk',
  },
  {
    desc: 'M12932 追加信息检查拆成无条件输出（留空也打空串行，#642）',
    file: 'ere/page/page-title.js',
    find: '  if (gamebase.info) {\n    era.print(gamebase.info);\n  }',
    replace: '  era.print(gamebase.info); // 变异：检查拆除',
    tests: ['page-title'],
    must_mention: '【追加信息】为空时不得输出空串行',
  },
  {
    desc: 'M12933 年份检查拆成无条件输出（空年份也打「()」，#642）',
    file: 'ere/page/page-title.js',
    find: "  if (gamebase.year) {\n    era.print([{ content: `(${gamebase.year})`, fontWeight: 'bold' }]);\n  }",
    replace:
      "  era.print([{ content: `(${gamebase.year})`, fontWeight: 'bold' }]); // 变异：检查拆除",
    tests: ['page-title'],
    must_mention: '【发布时间】为空时不得输出',
  },
  // 【#642 返工删除】M12934（联系方式钮复用编号 9）/M12935（联系方式两段互换）
  // ——联系方式段与 GLOBAL:98 整段删除，find 串已无输出点；联系方式的「不得
  // 复活」由 M12941 与首屏断言守住。
  {
    desc: 'M12940 版本行装饰段复活（「伪」「立绘版」加回，#642 返工）',
    file: 'ere/page/page-title.js',
    find: "  era.print([{ content: `Ver${version_text}`, fontWeight: 'bold' }], {\n    fontSize: '1.25rem',\n  });",
    replace:
      "  era.print(\n    [\n      { content: '伪', color: '#ff8000', fontWeight: 'bold' },\n      { content: `Ver${version_text}`, fontWeight: 'bold' },\n      { content: '立绘版', color: '#ccff99', fontWeight: 'bold' },\n    ],\n    { fontSize: '1.25rem' },\n  ); // 变异：装饰段复活",
    tests: ['page-title'],
    must_mention: '版本行必须显示 Ver【版本代号】',
  },
  {
    desc: 'M12941 联系方式段复活（联系行与 [8] 钮加回，#642 返工）',
    file: 'ere/page/page-title.js',
    find: '  era.drawLine(); // 按钮区上方的分隔线',
    replace:
      "  era.print('版本推进出问题 '); // 变异：联系方式段复活\n  era.printButton('>>', 8);\n  era.drawLine(); // 按钮区上方的分隔线",
    tests: ['page-title'],
    must_mention: '联系方式段已删除：「版本推进出问题」不得出现',
  },
  {
    desc: 'M12942 标题画面整屏居中改成左对齐（#642 验收抽样补的断言）',
    file: 'ere/page/page-title.js',
    find: "  era.setAlign('center'); // 本屏全部居中",
    replace: "  era.setAlign('left'); // 本屏全部居中",
    tests: ['page-title'],
    must_mention: '标题画面整屏居中：首个 setAlign 必须是 center',
  },
  // —— #652：F6 界面缺陷修复的新行为检查 ——
  {
    desc: 'M13200 据点事件三分支恢复横幅输出（#652 删掉的反复弹横幅复原）',
    file: 'ere/system/invasion/invasion-kyoten.js',
    find: '  // 精灵/龙/天界三分支：不输出、不推进（见函数头注释）\n  return 0;',
    replace:
      "  // 变异：三分支恢复横幅输出\n  era.print('占领了村庄');\n  return 0;",
    tests: ['page-invasion'],
    must_mention: '三分支空转不打横幅',
  },
  {
    desc: 'M13201 侵攻度读点对天神宫读回 EX_FLAG 侧（#652 统一的 FLAG 读点被拆）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: 'function region_progress(region) {\n  return era_flag.get(region.area);\n}',
    replace:
      'function region_progress(region) {\n  // 变异：天神宫读回 EX_FLAG 侧\n  return era.get(`${region.area > 100 ? "exflag" : "flag"}:${region.area}`) || 0;\n}',
    tests: ['page-invasion'],
    must_mention: '出兵菜单的进度条读 FLAG:101',
  },
  {
    desc: 'M13202 [0] 已征服分支漏列天神宫复原（#652 补上的 101 被删掉）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: 'const MONSTER_CONQUERED_AREAS = [81, 86, 88, 90, 101];',
    replace:
      'const MONSTER_CONQUERED_AREAS = [81, 86, 88, 90]; // 变异：漏列 101 复原',
    tests: ['page-invasion'],
    must_mention:
      '已征服分支（强制征收 ×10，天神宫自 #652 起不再落 ELSE 战利品分支）',
  },
  {
    desc: 'M13203 invasion_check 的天神宫死分支复活（#652 删除的 EX_FLAG:101 条件被接回）',
    file: 'ere/system/invasion/invasion-check.js',
    find: "    era.print('声望+10'); // PRINTL\n    return;\n  }\n}",
    replace:
      "    era.print('声望+10'); // PRINTL\n    return;\n  }\n  // 变异：天神宫组复活\n  if (era_exflag.shrine_invasion >= 10000 && era_exflag.shrine_stage === 0) {\n    await require('#/system/ending/ending-screen').end10_55();\n    era_exflag.prestige = era_exflag.prestige + 10;\n    era.print('声望+10'); // PRINTL\n  }\n}",
    tests: ['page-ending'],
    must_mention: '空转零输出',
  },
  {
    desc: 'M13204 SEIEI 战斗体第一处退场检查退回无实参（#652 补的实参被删，又判魔王自己）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    const first_check = await inv_death_check(yusya, seiei);',
    replace:
      '    const first_check = await inv_death_check(0, 0); // 变异：退回无实参判魔王',
    tests: ['page-invasion'],
    must_mention: '击溃文案的主语是精锐部队',
  },
  {
    desc: 'M13205 FORT 绕路（INV_TYPE == 3）的平安支删除、恒埋伏（#652 补的 RAND:10 被删）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '  if (choice === FORT_DETOUR_KEY && inv_type === 3) {\n    if (rand(10) > 0) {',
    replace:
      '  if (choice === FORT_DETOUR_KEY && inv_type === 3) {\n    if (false) { // 变异：平安支删除、恒埋伏',
    tests: ['page-invasion'],
    must_mention: '平安支 RETURN 0',
  },
  {
    desc: 'M13206 [2] 候选资格的助手可检查删除（#652 按意图补的淘汰被拆）',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: '  // 只有助手可（CFLAG:0 == 2）能带队\n  if (EraChara.get(cid).cflag.sale_and_assistant !== 2) return true;',
    replace: '  // 变异：助手可检查删除',
    tests: ['page-invasion'],
    must_mention: '资格位空（CFLAG:0 == 0）→ 排除：列表不该渲染',
  },
  {
    desc: 'M13207 征服后菜单 [5] 的渲染检查删除（#652 外提的 route_33 检查被拆）',
    file: 'ere/page/page-invasion.js',
    find: '  if (era_exflag.route_33 > 500) {\n    if (era_exflag.shrine_stage >= 4) {',
    replace:
      '  if (true) { // 变异：渲染检查删除\n    if (era_exflag.shrine_stage >= 4) {',
    tests: ['page-invasion'],
    must_mention: '窗口外键入 5：引擎白名单拒收',
  },
  {
    desc: 'M13208 征服后菜单的天神宫侵攻度条读回 EX_FLAG:101（#652 统一的 FLAG:101 读点被拆）',
    file: 'ere/page/page-invasion.js',
    find: "    print_progress_line('天神宫侵攻度', era_flag.kojo_exists_1 || 0, 10000);",
    replace:
      "    print_progress_line('天神宫侵攻度', era_exflag.shrine_invasion, 10000); // 变异：读回 EX_FLAG 侧",
    tests: ['page-invasion'],
    must_mention: '进度条读 FLAG:101 = 777',
  },
  {
    desc: 'M13210 enemy_exist2 护卫名单条件改坏（#652 的 floor === 10 被拆，近卫层也不出）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '  // 护卫名单：只出在近卫层（floor 10），1-9 层不追加\n  if (floor === 10) {',
    replace:
      '  // 变异：护卫名单条件改坏（近卫层也不出）\n  if (floor === 10 && false) {',
    tests: ['page-dungeon-info', 'page-shop-floor'],
    must_mention: 'floor 10 追加护卫名单',
  },
  {
    desc: 'M13211 名册 1200 包装入口恢复清 0（#652 的透传被拆，结婚又不结束回合）',
    file: 'ere/page/page-chara-info.js',
    find: '  return chara_info_individual(cid, number_view_order());',
    replace:
      '  await chara_info_individual(cid, number_view_order()); // 变异：恢复清 0\n  return 0;',
    tests: ['page-chara-info'],
    must_mention: '婚礼完成透传内层的 1',
  },
  {
    desc: 'M13212 HEXtoDEC 的 ×16 被改回 ×15（#652 改正的进制位权被拆）',
    file: 'ere/page/page-chara-info-show.js',
    find: '  dec[0] = digits[0] * 16 + digits[1];',
    replace: '  dec[0] = digits[0] * 15 + digits[1]; // 变异：×15 笔误复原',
    tests: ['chara-info-show'],
    must_mention: '按 ×16 合成三段',
  },
  {
    desc: 'M13213 show_talent 魔虫知识（328）的检查退回笔误写法（读回 327，#652 改正被拆）',
    file: 'ere/page/components/chara-talents.js',
    find: '      { id: 328 },',
    replace: '      { id: 327 }, // 变异：魔虫知识行换成 327',
    tests: ['chara-info-show'],
    must_mention: '只设 328 时照出',
  },
  {
    desc: 'M13214 FORT 绕路（INV_TYPE == 3）的 RAND:10 上界改坏（10 改 5，九成平安变五成）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '    if (rand(10) > 0) {',
    replace: '    if (rand(5) > 0) { // 变异：上界改坏',
    tests: ['page-invasion'],
    must_mention: '绕路掷的是 RAND:10',
  },
  {
    desc: 'M13215 invasion_event_seiei 先制检查的档位除数改坏（SINKOU/2048 改 /1024，检查与伤害同档）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      EraChara.get(yusya).cflag.attack * (Math.trunc(sinkou / 2048) + 1);',
    replace:
      '      EraChara.get(yusya).cflag.attack * (Math.trunc(sinkou / 1024) + 1); // 变异：检查除数改坏',
    tests: ['page-invasion'],
    must_mention: '随机序列耗尽或越界',
  },
  {
    desc: 'M13216 FORT 绕路（INV_TYPE == 3）平安支的体力公式改坏（×9/10 改 ×8/10）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '      EraChara.get(yusya).base.stamina = Math.trunc(\n        (EraChara.get(yusya).base.stamina * 9) / 10,\n      );',
    replace:
      '      EraChara.get(yusya).base.stamina = Math.trunc(\n        (EraChara.get(yusya).base.stamina * 8) / 10,\n      ); // 变异：体力公式改坏',
    tests: ['page-invasion'],
    must_mention: '体力 ×9/10',
  },
  {
    desc: 'M13217 FORT 绕路（INV_TYPE == 3）平安支的播报把勇者的称呼换成姓名（chara_nickname 改 chara_name）',
    file: 'ere/system/invasion/invasion-event.js',
    find: '        `${chara_nickname(yusya)}绕开${info.fort}向${info.place}进发，因为路途遥远地形复杂耗费了一些体力。`,',
    replace:
      '        `${chara_name(yusya)}绕开${info.fort}向${info.place}进发，因为路途遥远地形复杂耗费了一些体力。`, // 变异：称呼换成姓名',
    tests: ['page-invasion'],
    must_mention: '勇者用称呼而不是姓名',
  },
  {
    desc: 'M14153 装备品页码改回旧的单补位写法（(1/ 5页)）',
    file: 'ere/page/page-tailor.js',
    find: '    era.print(`□装备品 (${page + 1}/${ACCESSORY_PAGE_MAX + 1}页)`);',
    replace:
      '    era.print(`□装备品 (${page + 1}/ ${ACCESSORY_PAGE_MAX + 1}页)`);',
    tests: ['page-tailor'],
    test_name: 'tailor_accessory：页码两边都不补位（(1/5页) 格式）',
    must_mention: '首页页码',
  },
  {
    desc: 'M14154 装备品页码改成两边右对齐补位（( 1/ 5页)）',
    file: 'ere/page/page-tailor.js',
    find: '    era.print(`□装备品 (${page + 1}/${ACCESSORY_PAGE_MAX + 1}页)`);',
    replace:
      '    era.print(`□装备品 (${String(page + 1).padStart(2)}/${String(ACCESSORY_PAGE_MAX + 1).padStart(2)}页)`);',
    tests: ['page-tailor'],
    test_name: 'tailor_accessory：页码两边都不补位（(1/5页) 格式）',
    must_mention: '首页页码',
  },
  // —— #710：按钮化（C 类保留 useRule: false） ——
  {
    desc: 'M14241 summon_slave 的「不生成」退回纯文本行',
    file: 'ere/page/page-shop-labo.js',
    find: "  era.printButton('- 不生成', 0);",
    replace: "  era.print(' [0] - 不生成'); // 变异：纯文本",
    tests: ['page-shop-labo'],
    must_mention: 'summon_slave：前置与生成流程',
  },
  // —— #717：指令列表多列排版 ——
  {
    desc: 'M14330 指令面板列数改 4（原版 PRINTLCD 每 3 个换行）',
    file: 'ere/page/page-main-menu.js',
    find: `      is_enabled(item) ? [item.id, item_label(item)] : dim_slot(),
    ),
    3,`,
    replace: `      is_enabled(item) ? [item.id, item_label(item)] : dim_slot(),
    ),
    4, // 变异：列数改 4`,
    tests: ['page-main-menu'],
    must_mention: '18 项每行 3 格 = 6 行',
  },
  {
    desc: 'M14331 指令面板不可用占位不占格（各列随可用性漂移）',
    file: 'ere/page/page-main-menu.js',
    find: `    items_of('command').map((item) =>
      is_enabled(item) ? [item.id, item_label(item)] : dim_slot(),
    ),`,
    replace: `    items_of('command')
      .filter((item) => is_enabled(item)) // 变异：不可用项不占格
      .map((item) => [item.id, item_label(item)]),`,
    tests: ['page-main-menu'],
    must_mention: '18 项每行 3 格 = 6 行',
  },
  {
    desc: 'M14332 调教目标/助手两枚退回各占一行',
    file: 'ere/page/page-main-menu.js',
    find: "  draw_menu_row('target', 2);",
    replace: "  draw_menu_row('target', 1); // 变异：两枚各占一行",
    tests: ['page-main-menu'],
    must_mention: '调教目标与助手排在同一行',
  },
  {
    desc: 'M14333 四个信息面板切换钮拆成两行',
    file: 'ere/page/page-main-menu.js',
    find: "  draw_menu_row('tab', 4);",
    replace: "  draw_menu_row('tab', 2); // 变异：拆成两行",
    tests: ['page-main-menu'],
    must_mention: '四个信息面板切换钮排在同一行',
  },
  {
    desc: 'M14334 子菜单网格列数改 4',
    file: 'ere/page/page-usercom.js',
    find: '  print_button_grid(submenu, 3);',
    replace: '  print_button_grid(submenu, 4); // 变异：列数改 4',
    tests: ['page-usercom'],
    must_mention: '每格宽 24/3 = 8',
  },
  {
    desc: 'M14335 内建指令列表列数改 1（逐格独占一行）',
    file: 'ere/page/page-usercom.js',
    find: '    usable.map((id) => [com_index(id), train_command_name(id)]),\n    3,\n  );',
    replace:
      '    usable.map((id) => [com_index(id), train_command_name(id)]),\n    1,\n  );',
    tests: ['page-usercom'],
    must_mention: '内建列表同样按每行 3 列排布',
  },
  {
    desc: 'M14336 自定义指令菜单列数改 4',
    file: 'ere/page/page-usercom.js',
    find: '  print_button_grid(items, 3);',
    replace: '  print_button_grid(items, 4); // 变异：列数改 4',
    tests: ['page-usercom'],
    must_mention: '零规则态 101 条指令 → 34 行',
  },
  {
    desc: 'M14337 能力值提升列数改 3（原版 U % 4 换行）',
    file: 'ere/system/train/ablup-screen.js',
    find: '  print_button_grid(items, 4);',
    replace: '  print_button_grid(items, 3); // 变异：列数改 3',
    tests: ['juel-check'],
    must_mention: '21 枚能力按钮每行 4 格 → 6 行',
  },
  {
    desc: 'M14338 [99]/癖好两枚拆成独立行',
    file: 'ere/system/train/ablup-screen.js',
    find: '  print_button_grid(tail, 4);',
    replace: '  print_button_grid(tail, 1); // 变异：各占一行',
    tests: ['juel-check'],
    must_mention: '[99] 与癖好两枚同一行',
  },
  {
    desc: 'M14339 商品列表列数改 5',
    file: 'ere/page/page-item-shop.js',
    find: '  print_button_grid(items, 3);',
    replace: '  print_button_grid(items, 5); // 变异：列数改 5',
    tests: ['item-shop'],
    must_mention: '商品按钮每行 3 列（PRINT_SHOPITEM 的 PRINTC 设置）',
  },
  {
    desc: 'M14344 感觉缺失的灰显配置丢（ablup 灰按钮变默认色）',
    file: 'ere/system/train/ablup-screen.js',
    find: '      lost ? { color: GRAY } : undefined,',
    replace: '      undefined,',
    tests: ['juel-check'],
    must_mention: '#808080',
  },
  // —— #721：换屏入口 ——
  {
    desc: 'M14352 换屏入口不清屏（退回只追加，历史行数随游玩增长）',
    file: 'ere/utils/screen-change.js',
    find: `async function change_screen() {
  return await era.clear();
}`,
    replace: `async function change_screen() {
  return 0; // 变异：不清屏
}`,
    tests: ['screen-change'],
    must_mention: '换屏后行数必须归 0（整屏清空）',
  },
  {
    desc: 'M14353 换屏入口只清一行（clear(1) 冒充整屏清空）',
    file: 'ere/utils/screen-change.js',
    find: `  return await era.clear();`,
    replace: `  return await era.clear(1); // 变异：只清一行`,
    tests: ['screen-change'],
    must_mention: '返回清屏后的行数（恒 0）',
  },
  {
    desc: 'M14354 换屏入口补等键（每次菜单选择后都多一次按键）',
    file: 'ere/utils/screen-change.js',
    find: `async function change_screen() {
  return await era.clear();
}`,
    replace: `async function change_screen() {
  await era.clear();
  await era.waitAnyKey(); // 变异：换屏里补等键
  return 0;
}`,
    tests: ['screen-change'],
    must_mention: '换屏不得调用 waitAnyKey',
  },
  {
    desc: 'M14370 调教每轮换屏调用删除（SHOW_STATUS 退回追加绘制——菜单屏行数逐轮增长、旧屏残留）',
    file: 'ere/page/page-train.js',
    find: `  await change_screen();
  await draw_status_screen(era_flag.target);`,
    replace:
      '  await draw_status_screen(era_flag.target); // 变异：不换屏直接追加',
    tests: ['train-clear-screen-e2e'],
    must_mention: '菜单屏各轮行数之差应在 ±3 行内',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14450 config_menu 每轮换屏调用删除（设定页退回追加绘制）',
    file: 'ere/page/page-config.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    draw_config_page(page);`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    draw_config_page(page);`,
    tests: ['page-config', 'subpage-clear-screen'],
    must_mention:
      '设定页换屏：config_menu 连续切换开关，各轮菜单行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14451 指令过滤子菜单每轮换屏调用删除',
    file: 'ere/page/page-config.js',
    find: '  for (;;) {\n    await change_screen();\n    const v = era_flag.order_filter;',
    replace: '  for (;;) {\n    const v = era_flag.order_filter;',
    tests: ['page-config', 'subpage-clear-screen'],
    must_mention:
      '设定页换屏：过滤开关子菜单连续切换，各轮菜单行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14452 年龄设定每轮换屏调用删除',
    file: 'ere/page/page-config-age.js',
    find: '    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）\n    await change_screen();\n    const v = era_flag.game_settings;',
    replace:
      '    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）\n    const v = era_flag.game_settings;',
    tests: ['page-config-age', 'subpage-clear-screen'],
    must_mention: '设定页换屏：年龄设定连续切换，各轮菜单行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14453 种族年龄表每轮换屏调用删除',
    file: 'ere/page/page-config-age.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    // 表头与八种族行（[n] 前缀由引擎加，正文 = 种族名 + 36 列`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    // 表头与八种族行（[n] 前缀由引擎加，正文 = 种族名 + 36 列`,
    tests: ['page-config-age', 'subpage-clear-screen'],
    must_mention: '设定页换屏：种族年龄表与档位编辑器各自每轮整屏重画（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14454 种族档位编辑器每轮换屏调用删除',
    file: 'ere/page/page-config-age.js',
    find: `        // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
        await change_screen();
        // 编辑头：重画前空行（DO 首拍的 PRINTL）+ 种族名 + 当前档`,
    replace: `        // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
        // 编辑头：重画前空行（DO 首拍的 PRINTL）+ 种族名 + 当前档`,
    tests: ['page-config-age', 'subpage-clear-screen'],
    must_mention: '设定页换屏：种族年龄表与档位编辑器各自每轮整屏重画（#724）',
  },
  // M14455 与 M143 同守 show_shop 的换屏调用（重复条目），随返工删除
  // —— #724：子页面换屏 ——
  {
    desc: 'M14456 陷阱商店每轮换屏调用删除',
    file: 'ere/page/page-shop-trap.js',
    find: `  // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
  await change_screen();
  // 标题（CUSTOMDRAWLINE 与 DRAWLINE 一并见文件头布局映射）`,
    replace: `  // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
  // 标题（CUSTOMDRAWLINE 与 DRAWLINE 一并见文件头布局映射）`,
    tests: ['shop-trap', 'subpage-clear-screen'],
    must_mention:
      '陷阱商店换屏：连续两轮购买取消，各轮商品屏与数量屏行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14457 道具商店商品屏每轮换屏调用删除',
    file: 'ere/page/page-item-shop.js',
    find: `  // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
  await change_screen();
  // 本屏的分隔线走实线（page-shop-trap.js 同款近似）`,
    replace: `  // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
  // 本屏的分隔线走实线（page-shop-trap.js 同款近似）`,
    tests: ['item-shop', 'subpage-clear-screen'],
    must_mention:
      '道具商店换屏：连续两轮购买取消，各轮商品屏与数量屏行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14458 经验值道具选人屏每轮换屏调用删除',
    file: 'ere/page/page-item-shop.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    era.drawLine();
    era.print(\`要让谁使用\${item_name(EXP_ITEM)}？\`);`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    era.drawLine();
    era.print(\`要让谁使用\${item_name(EXP_ITEM)}？\`);`,
    tests: ['item-shop', 'subpage-clear-screen'],
    must_mention:
      '经验值道具选人屏换屏：翻页与不可选提示后重画，行数不增长（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14459 普通道具选人屏每轮换屏调用删除',
    file: 'ere/page/page-item-shop.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    era.drawLine();
    // 道具效果一行（每种道具一句）`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    era.drawLine();
    // 道具效果一行（每种道具一句）`,
    tests: ['item-shop', 'subpage-clear-screen'],
    must_mention:
      '普通道具选人屏换屏：翻页空转轮重画且每屏从第 0 行画起（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14460 角色名册列表每轮换屏调用删除',
    file: 'ere/page/page-chara-info.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    const total = added_chara_ids().length;`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    const total = added_chara_ids().length;`,
    tests: ['page-chara-info', 'subpage-clear-screen'],
    must_mention: '角色名册换屏：翻页越界轮重画，各轮列表屏行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14461 角色子页循环每轮换屏调用删除',
    file: 'ere/page/page-chara-info.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    const l_indx = current !== 0 ? chara_sort.indexOf(current) : -1;`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    const l_indx = current !== 0 ? chara_sort.indexOf(current) : -1;`,
    tests: ['page-chara-info', 'subpage-clear-screen'],
    must_mention: '回到子页 0 的屏应与首轮同构',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14462 能力提升菜单每轮换屏调用删除',
    file: 'ere/page/page-ability-up.js',
    find: `
      await change_screen();
      draw_menu_header();`,
    replace: `
      draw_menu_header();`,
    tests: ['page-ability-up', 'subpage-clear-screen'],
    must_mention: '能力提升换屏：菜单翻页空转轮重画，各轮行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14463 能力提升单角色循环每轮换屏调用删除',
    file: 'ere/page/page-ability-up.js',
    find: `  for (;;) {
    await change_screen();
    era.drawLine(); // 分割线`,
    replace: `  for (;;) {
    era.drawLine(); // 分割线`,
    tests: ['page-ability-up', 'subpage-clear-screen'],
    must_mention:
      '能力提升换屏：单角色循环里被拒的能力分支后重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14464 日常着装每轮换屏调用删除',
    file: 'ere/page/page-tailor.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    era.print('□日常着装');`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    era.print('□日常着装');`,
    tests: ['page-tailor', 'subpage-clear-screen'],
    must_mention: '裁缝换屏：日常着装屏往返重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14465 普通装备每轮换屏调用删除',
    file: 'ere/page/page-tailor.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    era.print('□普通的服装');`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    era.print('□普通的服装');`,
    tests: ['page-tailor', 'subpage-clear-screen'],
    must_mention: '裁缝换屏：普通装备与黑市屏往返重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14466 黑市服装每轮换屏调用删除',
    file: 'ere/page/page-tailor.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    era.print('□黑市服装');`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    era.print('□黑市服装');`,
    tests: ['page-tailor', 'subpage-clear-screen'],
    must_mention: '裁缝换屏：普通装备与黑市屏往返重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14467 配饰每轮换屏调用删除',
    file: 'ere/page/page-tailor.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    // 页码两边都不补位（本库分页显示的统一写法）`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    // 页码两边都不补位（本库分页显示的统一写法）`,
    tests: ['page-tailor', 'subpage-clear-screen'],
    must_mention: '裁缝换屏：配饰屏往返重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14468 装备品列表每轮换屏调用删除',
    file: 'ere/page/page-tailor.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    // 选槽（装饰 A [1] / 装饰 B [2]）——按钮化（PR #53 通则），编号 1/2 保持`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    // 选槽（装饰 A [1] / 装饰 B [2]）——按钮化（PR #53 通则），编号 1/2 保持`,
    tests: ['page-tailor', 'subpage-clear-screen'],
    must_mention: '裁缝换屏：装备品与戒指槽屏往返重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14469 戒指槽选择每轮换屏调用删除',
    file: 'ere/page/page-tailor.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    // 列出持有的装备品（编号 300-319）`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    // 列出持有的装备品（编号 300-319）`,
    tests: ['page-tailor', 'subpage-clear-screen'],
    must_mention: '裁缝换屏：装备品与戒指槽屏往返重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14470 武器装备每轮换屏调用删除',
    file: 'ere/page/page-tailor.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    const current = { 存储编号: cflag(cid, SLOT_WEAPON) }; // W:0`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    const current = { 存储编号: cflag(cid, SLOT_WEAPON) }; // W:0`,
    tests: ['page-tailor', 'subpage-clear-screen'],
    must_mention: '裁缝换屏：武器装备屏往返重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14471 裁缝主菜单每轮换屏调用删除',
    file: 'ere/page/page-tailor.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    era.drawLine(); // 分隔线（所持金上方）`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    era.drawLine(); // 分隔线（所持金上方）`,
    tests: ['page-tailor', 'subpage-clear-screen'],
    must_mention: '裁缝换屏：主菜单反复进出后同构（换装铺往返，#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14472 裁缝成员列表每轮换屏调用删除',
    file: 'ere/page/page-tailor.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    // 标题与日期`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    // 标题与日期`,
    tests: ['page-tailor', 'subpage-clear-screen'],
    must_mention: '裁缝换屏：成员列表空转翻页轮重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14473 调教目标选择每轮换屏调用删除',
    file: 'ere/page/page-select-target.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    // 实线 / 标题 / 分割线`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    // 实线 / 标题 / 分割线`,
    tests: ['page-select-target', 'subpage-clear-screen'],
    must_mention: '调教目标选择换屏：翻页空转轮重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14474 助手选择每轮换屏调用删除',
    file: 'ere/page/page-select-target.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    era.drawLine({ isSolid: true });`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    era.drawLine({ isSolid: true });`,
    tests: ['page-select-target', 'subpage-clear-screen'],
    must_mention: '助手选择换屏：翻页空转轮重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14475 迎击列表屏每轮换屏调用删除',
    file: 'ere/page/page-intercept.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    era.drawLine({ isSolid: true }); // CUSTOMDRAWLINE =`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    era.drawLine({ isSolid: true }); // CUSTOMDRAWLINE =`,
    tests: ['page-intercept', 'subpage-clear-screen'],
    must_mention: '迎击换屏：列表屏翻页空转轮重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14476 迎击设定屏每轮换屏调用删除',
    file: 'ere/page/page-intercept.js',
    find: `        // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
        await change_screen();
        draw_settings(select, floor, work, item_get);`,
    replace: `        // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
        draw_settings(select, floor, work, item_get);`,
    tests: ['page-intercept', 'subpage-clear-screen'],
    must_mention: '迎击换屏：设定屏内反复进出阶层选择，行数不增长（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14477 影像投放菜单每轮换屏调用删除',
    file: 'ere/page/page-invasion.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    const stock =`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    const stock =`,
    tests: ['page-invasion', 'subpage-clear-screen'],
    must_mention: '影像投放换屏：支付方式屏离开后菜单重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14478 征服后菜单换屏调用删除（RESTART 重入不清屏）',
    file: 'ere/page/page-invasion.js',
    find: `  // RESTART 重入与本函数首绘都从这里开始
  await change_screen();
  // 五条状态行（BARSTR 偏离说明见文件头；圣灵骑士堡垒没有状态行，`,
    replace: `  // RESTART 重入与本函数首绘都从这里开始
  // 五条状态行（BARSTR 偏离说明见文件头；圣灵骑士堡垒没有状态行，`,
    tests: ['page-invasion', 'subpage-clear-screen'],
    must_mention:
      '出兵菜单换屏：掠夺路线的勇者屏取消后回出兵菜单，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14479 掠夺勇者屏每轮换屏调用删除',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    // 标题（CUSTOMDRAWLINE = 的空分割线不镜像，见文件头）`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    // 标题（CUSTOMDRAWLINE = 的空分割线不镜像，见文件头）`,
    tests: ['page-invasion', 'subpage-clear-screen'],
    must_mention:
      '出兵菜单换屏：掠夺路线的勇者屏取消后回出兵菜单，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14480 出兵菜单每轮换屏调用删除',
    file: 'ere/system/invasion/invasion-campaign.js',
    find: `  for (;;) {
    await change_screen();
    // 怪物数量 = ITEM:100..189 之和（[0]/[2] 路线的 600 门槛）`,
    replace: `  for (;;) {
    // 怪物数量 = ITEM:100..189 之和（[0]/[2] 路线的 600 门槛）`,
    tests: ['page-invasion', 'subpage-clear-screen'],
    must_mention:
      '出兵菜单换屏：掠夺路线的勇者屏取消后回出兵菜单，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14481 战役菜单每轮换屏调用删除',
    file: 'ere/page/page-campaign.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    era.drawLine();`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    era.drawLine();`,
    tests: ['page-campaign', 'subpage-clear-screen'],
    must_mention: '战役菜单换屏：行动选择往返后菜单重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14482 战役派遣子菜单每轮换屏调用删除',
    file: 'ere/page/page-campaign.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    const candidate_ids = era.getAddedCharacters();`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    const candidate_ids = era.getAddedCharacters();`,
    tests: ['page-campaign', 'subpage-clear-screen'],
    must_mention: '战役派遣换屏：子菜单返回后重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14483 换号第一屏每轮换屏调用删除',
    file: 'ere/page/page-chara-number-swap.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    const total = swap_candidates().length;`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    const total = swap_candidates().length;`,
    tests: ['page-chara-info', 'subpage-clear-screen'],
    must_mention: '换号换屏：第一屏空转翻页与取消往返后重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14484 换号第二屏每轮换屏调用删除',
    file: 'ere/page/page-chara-number-swap.js',
    find: `      // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
      await change_screen();
      era.print('要跟那个角色换号呢？');`,
    replace: `      // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
      era.print('要跟那个角色换号呢？');`,
    tests: ['page-chara-info', 'subpage-clear-screen'],
    must_mention: '换号换屏：第一屏空转翻页与取消往返后重画，行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14485 换号确认屏换屏调用删除',
    file: 'ere/page/page-chara-number-swap.js',
    find: `    // —— 确认屏 ——
    await change_screen();
    era.println();`,
    replace: `    // —— 确认屏 ——
    era.println();`,
    tests: ['page-chara-info', 'subpage-clear-screen'],
    must_mention: '换号换屏：确认屏执行互换后回第一屏，行数相同（#724）',
  },
  // —— #724 返工：换屏前的等键 ——
  {
    desc: 'M14514 能力分支分发处的条件等键改回无条件（放弃支玩家多按一次键）',
    file: 'ere/page/page-ability-up.js',
    find: `      // 放弃支（HANDLER_QUIET）最后一次动作是输入：回显已把分支画面全部
      // 确认，其后没有新输出——再等键会真等一次，玩家多按键，跳过。其余
      // 分支至少有一行未读的自己画面（成功播报 / 分支菜单）在重画本屏前经
      // 按键确认（ADR-0009）；自带收尾等键的分支引擎自动短路，不会重复等
      if (handler_ret !== HANDLER_QUIET) {
        await era.waitAnyKey();
      }`,
    replace: `      // 放弃支（HANDLER_QUIET）最后一次动作是输入：回显已把分支画面全部
      // 确认，其后没有新输出——再等键会真等一次，玩家多按键，跳过。其余
      // 分支至少有一行未读的自己画面（成功播报 / 分支菜单）在重画本屏前经
      // 按键确认（ADR-0009）；自带收尾等键的分支引擎自动短路，不会重复等
      await era.waitAnyKey();`,
    tests: ['subpage-clear-screen'],
    must_mention: '能力提升等键：选能力后 [100] 放弃返回，不真等键（#724）',
  },
  // —— #724 返工：换屏前的等键 ——
  {
    desc: 'M14515 999 出口等键删除（欲情/出售播报未读就被清）',
    file: 'ere/page/page-ability-up.js',
    find: `      // 两项检查都未触发时不打印，不等键
      await confirm_output_since(echo_rows);
      era_flag.target = previous_target;`,
    replace: `      // 两项检查都未触发时不打印，不等键
      era_flag.target = previous_target;`,
    tests: ['subpage-clear-screen'],
    must_mention: '能力提升等键：欲情变化的播报让出口等一次键（#724）',
  },
  // —— #724 返工：换屏前的等键 ——
  {
    desc: 'M14517 增强流行的支付播报等键删除（播报未读就被菜单换屏清掉）',
    file: 'ere/page/page-invasion.js',
    find: `      // 支付与效果播报在回菜单换屏前经按键确认（ADR-0009）
      await era.waitAnyKey();
      continue; // GOTO INPUT_LOOP`,
    replace: `      // 支付与效果播报在回菜单换屏前经按键确认（ADR-0009）
      continue; // GOTO INPUT_LOOP`,
    tests: ['subpage-clear-screen'],
    must_mention:
      '影像投放等键：增强与延长流行的支付播报在回菜单换屏前先经按键确认（#724）',
  },
  // —— #724 返工：换屏前的等键 ——
  {
    desc: 'M14518 延长流行的支付播报等键删除（播报未读就被菜单换屏清掉）',
    file: 'ere/page/page-invasion.js',
    find: `      // 支付与播报在回菜单换屏前经按键确认（ADR-0009）
      await era.waitAnyKey();
      continue; // GOTO INPUT_LOOP`,
    replace: `      // 支付与播报在回菜单换屏前经按键确认（ADR-0009）
      continue; // GOTO INPUT_LOOP`,
    tests: ['subpage-clear-screen'],
    must_mention:
      '影像投放等键：增强与延长流行的支付播报在回菜单换屏前先经按键确认（#724）',
  },
  // —— #724 返工：换屏前的等键 ——
  {
    desc: 'M14520 999 出口的条件等键改成无条件（静默出口也多按一次键）',
    file: 'ere/page/page-ability-up.js',
    find: `      // 两项检查都未触发时不打印，不等键
      await confirm_output_since(echo_rows);
      era_flag.target = previous_target;`,
    replace: `      // 两项检查都未触发时不打印，不等键
      await era.waitAnyKey(); // 变异：无条件等键
      era_flag.target = previous_target;`,
    tests: ['subpage-clear-screen'],
    must_mention: '能力提升等键：999 出口两项检查都未触发时不等键（#724）',
  },
  // —— #724 返工：换屏前的等键 ——
  {
    desc: 'M14522 buy_plural 尾段等键删除（尾段播报未读就被商品屏换屏清掉）',
    file: 'ere/page/page-item-shop.js',
    find: `  // 复数购买的尾段（经验值到手 / 陷阱等级 / 戒指退还）在返回商品屏前
  // 补一次等键：下一轮商品屏换屏会清掉本屏（ADR-0009）。取消支早已
  // return，这里只在成交后到达；分支内的等键已确认「购买了」，这次
  // 等键只收尾段的新输出，没有则引擎短路
  await era.waitAnyKey();`,
    replace: `  // 复数购买的尾段（经验值到手 / 陷阱等级 / 戒指退还）在返回商品屏前
  // 补一次等键：下一轮商品屏换屏会清掉本屏（ADR-0009）。取消支早已
  // return，这里只在成交后到达；分支内的等键已确认「购买了」，这次
  // 等键只收尾段的新输出，没有则引擎短路
`,
    tests: ['item-shop'],
    must_mention:
      '复数购买的尾段等键：取消提前退出不等键，成交后尾段再等一次（#724）',
  },
  // —— 奸商代理投放：犒赏段的出口与犒赏播报的等键 ——
  {
    desc: 'M15300 投放前的检查恢复旧条件（恰好相等的数量进了没有按钮的犒赏段）',
    file: 'ere/page/page-invasion.js',
    find: '          count >= EraChara.get(0).exp.get(81) &&\n          count * 5000 >= era_flag.money',
    replace:
      '          count > EraChara.get(0).exp.get(81) && // 变异：旧条件\n          count * 5000 > era_flag.money',
    tests: ['page-invasion'],
    must_mention: '预置输入已耗尽',
  },
  {
    desc: 'M15301 投放前的金币检查改成严格大于（数量×5000 = 金钱时卡死）',
    file: 'ere/page/page-invasion.js',
    find: '          count * 5000 >= era_flag.money',
    replace: '          count * 5000 > era_flag.money // 变异：金币侧取等放行',
    tests: ['page-invasion'],
    must_mention: '预置输入已耗尽',
  },
  {
    desc: 'M15302 投放前的勋章检查改成严格大于（数量 = 勋章数时卡死）',
    file: 'ere/page/page-invasion.js',
    find: '          count >= EraChara.get(0).exp.get(81) &&',
    replace:
      '          count > EraChara.get(0).exp.get(81) && // 变异：勋章侧取等放行',
    tests: ['page-invasion'],
    must_mention: '预置输入已耗尽',
  },
  {
    desc: 'M15303 投放前的检查把「且」写成「或」（只付得起一种酬劳也被拒）',
    file: 'ere/page/page-invasion.js',
    find: '          count >= EraChara.get(0).exp.get(81) &&',
    replace:
      '          count >= EraChara.get(0).exp.get(81) || // 变异：且写成或',
    tests: ['page-invasion'],
    must_mention: '预置输入已耗尽',
  },
  {
    desc: 'M15304 犒赏播报后不等键（播报未读就被回菜单的换屏清掉）',
    file: 'ere/page/page-invasion.js',
    find: '        // 犒赏播报在回菜单换屏前经按键确认（ADR-0009）\n        await era.waitAnyKey();',
    replace: '        // 变异：犒赏播报后不等键',
    tests: ['subpage-clear-screen'],
    must_mention: '犒赏金币：整屏清空抹掉了未读输出',
  },
  // —— #848 初始角色改由 GameBase 声明 ——
  {
    desc: 'M16250 标题页手工 addCharacter(0) 回潮（#848——初始角色由【初始角色编号】声明，resetData 自己建）',
    file: 'ere/page/page-title.js',
    find: '      era.resetData();\n      await add_chara_ex(0);',
    replace:
      '      era.resetData();\n      era.addCharacter(0); // 变异：手工加回初始角色\n      await add_chara_ex(0);',
    tests: ['page-title'],
    must_mention:
      '初始角色 0 由 resetData 按【初始角色编号】创建，标题页不得再手工 addCharacter',
  },
  // —— #870：横幅、页脚与设置页/侵略页顶栏改用引擎排版 ——
  {
    desc: 'M16450 设置项标签格宽度改窄（状态列错位，两格不再各占 12 列）',
    file: 'ere/page/page-config.js',
    find: "      config: { width: CONFIG_LABEL_WIDTH, align: 'left' },",
    replace: "      config: { width: 6, align: 'left' }, // 变异：标签格变窄",
    tests: ['layout-engine'],
    must_mention: '按钮格 12 列',
  },
  {
    desc: 'M16451 设置项状态格占满整行（两格合计超 24 列，状态列被挤到下一行）',
    file: 'ere/page/page-config.js',
    find: "      config: { width: CONFIG_STATUS_WIDTH, align: 'left' },",
    replace:
      "      config: { width: 24, align: 'left' }, // 变异：状态格占满整行",
    tests: ['layout-engine'],
    must_mention: '按钮格 12 列',
  },
  {
    desc: 'M16452 设置页页脚三键退回各占一行（不再同行排布）',
    file: 'ere/page/page-config.js',
    find: "        [CONFIG_NEXT_PAGE_KEY, '下一页'],\n      ],\n      3,\n    );",
    replace:
      "        [CONFIG_NEXT_PAGE_KEY, '下一页'],\n      ],\n      1, // 变异：每行一格\n    );",
    tests: ['layout-engine'],
    must_mention: '三枚页脚键共享同一个 Row',
  },
  {
    desc: 'M16453 能力值提升页脚三键退回各占一行（不再同行排布）',
    file: 'ere/page/page-ability-up.js',
    find: "      [PAGE_NEXT_KEY, '- 下一页'],\n    ],\n    3,\n  );",
    replace:
      "      [PAGE_NEXT_KEY, '- 下一页'],\n    ],\n    1, // 变异：每行一格\n  );",
    tests: ['page-ability-up'],
    must_mention: '三枚页脚键共享同一个 Row',
  },
  {
    desc: 'M16454 宣传影像顶栏一格占满整行（两格不同行，列对齐失效）',
    file: 'ere/page/page-invasion.js',
    find: 'const TOP_BAR_COLUMN_WIDTH = 12;',
    replace: 'const TOP_BAR_COLUMN_WIDTH = 24; // 变异：一格占满整行',
    tests: ['page-invasion'],
    must_mention: '顶栏四格宽度应为 12',
  },
  {
    desc: 'M16455 宣传影像顶栏右格文案写错（「已投放」写成「投放」）',
    file: 'ere/page/page-invasion.js',
    find: '        content: `已投放${pad_number(era_exflag.crystal_ball_deployed, 3)}部`,',
    replace:
      '        content: `投放${pad_number(era_exflag.crystal_ball_deployed, 3)}部`, // 变异：漏「已」',
    tests: ['page-invasion'],
    must_mention: '顶栏右格',
  },
  {
    desc: 'M16456 据点事件横幅文案写错（「占领了村庄」多一个感叹号）',
    file: 'ere/system/invasion/invasion-kyoten.js',
    find: "  占领了村庄: '占领了村庄',",
    replace: "  占领了村庄: '占领了村庄！', // 变异：多一个标点",
    tests: ['layout-engine'],
    must_mention: '占领了村庄',
  },
  {
    desc: 'M16457 据点事件横幅上沿退回虚线（七行星号框的实线没了）',
    file: 'ere/system/invasion/invasion-kyoten.js',
    find: "    era.drawLine({ isSolid: true });\n    era.print(banner, { align: 'center' });",
    replace:
      "    era.drawLine(); // 变异：上沿退回虚线\n    era.print(banner, { align: 'center' });",
    tests: ['layout-engine'],
    must_mention: '七行星号框改成分隔线',
  },
  // —— #868：存读档列表改用网格、删除并进列表、备注不再改游戏状态 ——
  {
    desc: 'M16700 槽号按钮格变窄（三格合计 23 列，备注列与删除列错位）',
    file: 'ere/page/page-save-load.js',
    find: 'const SLOT_WIDTH = 2;',
    replace: 'const SLOT_WIDTH = 1; // 变异：槽号格变窄',
    tests: ['page-save-load'],
    must_mention: '三格合计 24 列',
  },
  {
    desc: 'M16701 备注格占满整行（三格合计 28 列，删除钮被挤到下一行）',
    file: 'ere/page/page-save-load.js',
    find: 'const REMARK_WIDTH = 18;',
    replace: 'const REMARK_WIDTH = 24; // 变异：备注格占满整行',
    tests: ['page-save-load'],
    must_mention: '三格合计 24 列',
  },
  {
    desc: 'M16702 备注退回按钮正文（引擎折叠正文空白，实机又对不齐）',
    file: 'ere/page/page-save-load.js',
    find: "      type: 'text',\n      content: has_save ? comment : EMPTY_LABEL,",
    replace:
      "      type: 'button',\n      accelerator: i, // 变异：备注退回按钮正文\n      content: has_save ? comment : EMPTY_LABEL,",
    tests: ['page-save-load'],
    must_mention: '备注是文本格（按钮正文会被引擎折叠空白）',
  },
  {
    desc: 'M16703 读档界面的空槽不设 disabled（空槽看起来可选、点了没反应）',
    file: 'ere/page/page-save-load.js',
    find: '        ...(has_save || empty_clickable ? {} : { disabled: true }),',
    replace: '        // 变异：空槽不设 disabled',
    tests: ['page-save-load'],
    must_mention: '读档界面的空槽不可选',
  },
  {
    desc: 'M16704 存档界面的空槽也设 disabled（数字键存不进空槽）',
    file: 'ere/page/page-save-load.js',
    find: '        ...(has_save || empty_clickable ? {} : { disabled: true }),',
    replace:
      '        ...(has_save ? {} : { disabled: true }), // 变异：存档界面也禁用空槽',
    tests: ['page-save-load'],
    must_mention: '否则存不进空槽',
  },
  {
    desc: 'M16705 删除钮对空槽也放开（空槽出现一个点了没用的删除键）',
    file: 'ere/page/page-save-load.js',
    find: '        disabled: !has_save,',
    replace: '        disabled: false, // 变异：空槽也能删',
    tests: ['page-save-load'],
    must_mention: '空槽没有可删的东西',
  },
  {
    desc: 'M16706 行内删除的快捷键上界改坏（99 号自动存档槽删不掉）',
    file: 'ere/page/page-save-load.js',
    find: '    } else if (result >= DELETE_BASE && result <= DELETE_BASE + AUTOSAVE_SLOT) {\n      // 行内删除（DELETE_BASE + 槽号）\n      await delete_save(result - DELETE_BASE);\n',
    replace:
      '    } else if (result >= DELETE_BASE && result < DELETE_BASE + AUTOSAVE_SLOT) {\n      // 变异：上界漏掉 99 号槽\n      await delete_save(result - DELETE_BASE);\n',
    tests: ['page-save-load'],
    test_name: 'DELDATA 边界',
    must_mention: '区间上界：99 号自动存档槽的删除键要送达',
  },
  {
    desc: 'M16707 行内删除的快捷键下界改坏（0 号槽删不掉）',
    file: 'ere/page/page-save-load.js',
    find: '    } else if (result >= DELETE_BASE && result <= DELETE_BASE + AUTOSAVE_SLOT) {\n      // 行内删除（DELETE_BASE + 槽号）\n      await delete_save(result - DELETE_BASE);\n',
    replace:
      '    } else if (result > DELETE_BASE && result <= DELETE_BASE + AUTOSAVE_SLOT) {\n      // 变异：下界漏掉 0 号槽\n      await delete_save(result - DELETE_BASE);\n',
    tests: ['page-save-load'],
    test_name: 'DELDATA 边界',
    must_mention: '区间下界：0 号槽的删除键要送达',
  },
  {
    desc: 'M16708 SAVEINFO 回补位（第 与日数之间又补一格，列宽由网格定不管用）',
    file: 'ere/page/page-save-load.js',
    find: '  let text = `第${era_flag.day_count + 1}日${day_half} LV${EraChara.get(0).cflag.get(9) || 0}`;',
    replace:
      '  let text = `第 ${era_flag.day_count + 1}日${day_half} LV${EraChara.get(0).cflag.get(9) || 0}`; // 变异：补位回潮',
    tests: ['page-save-load'],
    must_mention: '字段之间只有分隔用的单空格',
  },
  {
    desc: 'M16709 SAVEINFO 的 TARGET/ASSI 改写副作用回潮（保存顺手改游戏状态）',
    file: 'ere/page/page-save-load.js',
    find: '  const story = EraChara.get(0).cstr.get(99);\n  if (story.length > 0) {\n    text += ` 『${story}』`;',
    replace:
      '  era_flag.target = era_flag.last_train_target || 0; // 变异：副作用回潮\n  era_flag.assi = era_flag.last_assistant || 0;\n  const story = EraChara.get(0).cstr.get(99);\n  if (story.length > 0) {\n    text += ` 『${story}』`;',
    tests: ['page-save-load'],
    must_mention: 'TARGET 保持调用前的值',
  },
  {
    desc: 'M16710 调教段的 TARGET 阈值放宽（>= 1 改 >= 0，没有调教对象也印名字）',
    file: 'ere/page/page-save-load.js',
    find: '  if (era_flag.target >= 1) {',
    replace: '  if (era_flag.target >= 0) { // 变异：阈值放宽',
    tests: ['page-save-load'],
    must_mention: 'TARGET < 1 时不出现调教段',
  },
  {
    desc: 'M16711 删除确认被跳过（按删除键即删，取消钮失效）',
    file: 'ere/page/page-save-load.js',
    find: '  if ((await era.input()) === 1) {\n    await era.rmData(slot);',
    replace:
      '  if (true) {\n    // 变异：不确认就删\n    await era.rmData(slot);',
    tests: ['page-save-load'],
    must_mention: '取消时不得删除',
  },
  {
    desc: 'M16712 删除钮的快捷键漏加基数（与槽号键撞在同一个编号上）',
    file: 'ere/page/page-save-load.js',
    find: '      accelerator: DELETE_BASE + i,',
    replace: '      accelerator: i, // 变异：漏加基数',
    tests: ['page-save-load'],
    must_mention: '删除钮的快捷键 = DELETE_BASE + 槽号',
  },
  {
    desc: 'M16713 备注格漏掉高亮色（整行只剩编号变色）',
    file: 'ere/page/page-save-load.js',
    find: "      config: { align: 'left', width: REMARK_WIDTH, ...highlight },",
    replace:
      "      config: { align: 'left', width: REMARK_WIDTH }, // 变异：备注格不着色",
    tests: ['page-save-load'],
    must_mention: '备注格同色（整行高亮）',
  },
  {
    desc: 'M16714 空槽不再标灰（空槽与可读档的槽一样醒目）',
    file: 'ere/page/page-save-load.js',
    find: "  if (!has_save) {\n    color = 'gray';\n  }",
    replace: '  // 变异：空槽不标灰',
    tests: ['page-save-load'],
    must_mention: '空槽一律灰色',
  },
  {
    desc: 'M16715 空槽的备注格留白（---- 占位消失，行看起来是坏的）',
    file: 'ere/page/page-save-load.js',
    find: '      content: has_save ? comment : EMPTY_LABEL,',
    replace: "      content: comment ?? '', // 变异：空槽留白",
    tests: ['page-save-load'],
    must_mention: '丢失槽显示 ----',
  },
  {
    desc: 'M16716 页脚按钮格宽写死 12 列（三枚键合计 36 列，第三枚折到下一行）',
    file: 'ere/page/page-save-load.js',
    find: '  const width = Math.floor(24 / items.length);',
    replace: '  const width = 12; // 变异：写死 12 列',
    tests: ['page-save-load'],
    must_mention: '超 24 列第三枚会被挤到下一行',
  },
  // —— #852 标题循环：侵略结算里的结局转场经菜单项上抛 ——
  {
    desc: 'M17330 [109] 吞掉入侵结局的转场（ENDING_1 选退出后按 TURNEND 推进，回不到标题）',
    file: 'ere/page/page-main-menu.js',
    find: `      if (is_state(invaded)) {
        return invaded;
      }`,
    replace: `      // 变异：结局的转场被吞`,
    tests: ['page-invasion'],
    must_mention: '结局回标题的转场经 invasion → usershop 上抛',
  },
  // #866：主菜单项表（绘制与分发同源）。下面五条守表本身——可用性条件被
  // 删掉、入口串到邻项的处理函数、绘制与分发不再读同一份条件。
  {
    desc: 'M17250 [496] 调教目标的可用性条件被删（A == 0 也放行分发）',
    file: 'ere/page/page-main-menu.js',
    find: `    id: 496,
    place: 'target',
    label: '调教目标',
    dim: () => era_flag.target < 1,
    enabled: () => count_selectable_slaves() > 0,`,
    replace: `    id: 496,
    place: 'target',
    label: '调教目标',
    dim: () => era_flag.target < 1,
    enabled: () => true, // 变异：可用性条件被删`,
    tests: ['page-main-menu-items'],
    must_mention: '调教目标/助手：A == 0 时仍画成调暗的按钮，分发落空',
  },
  {
    desc: 'M17251 [497] 助手项分发到 select_target（入口串到邻项的处理函数）',
    file: 'ere/page/page-main-menu.js',
    find: '    run: () => select_assi(),',
    replace: '    run: () => select_target(), // 变异：助手分发接到选目标',
    tests: ['page-shop'],
    must_mention: '496/497（A > 0）：select_target 与 select_assi 均为真身',
  },
  {
    desc: 'M17252 [107] 购物项分发到面板切换（入口串到邻项的处理函数）',
    file: 'ere/page/page-main-menu.js',
    find: `    id: 107,
    label: '购物',
    run: () => shop_loop(),`,
    replace: `    id: 107,
    label: '购物',
    run: () => {
      era.set('flag:36', 0); // 变异：购物分发接到面板切换
    },`,
    tests: ['page-main-menu-items', 'page-shop'],
    must_mention: '[107] 必须进道具商店',
  },
  {
    desc: 'M17253 指令面板绘制不看表的可用性（不可用项也画成可点按钮）',
    file: 'ere/page/page-main-menu.js',
    find: '      is_enabled(item) ? [item.id, item_label(item)] : dim_slot(),',
    replace: '      [item.id, item_label(item)], // 变异：不看可用性',
    tests: ['page-main-menu-items'],
    must_mention: '绘制按表的可用性走',
  },
  {
    desc: 'M17254 [102] 的动态正文不解析（按钮印出 label 函数本身）',
    file: 'ere/page/page-main-menu.js',
    find: '      is_enabled(item) ? [item.id, item_label(item)] : dim_slot(),',
    replace:
      '      is_enabled(item) ? [item.id, item.label] : dim_slot(), // 变异：正文不解析函数',
    tests: ['page-main-menu-items'],
    must_mention: '[102] 的动态正文',
  },
  {
    desc: 'M17255 菜单项表多一处存档写点（别处补「保存」按钮的回潮）',
    file: 'ere/page/page-main-menu.js',
    find: '    run: () => save_game(),',
    replace: `    run: () => save_game(),
    // 变异：多一处存档写点
    save: () => save_game(),`,
    tests: ['dungeon-battle-state'],
    must_mention: '存档写点必须恰好 1 处',
  },
  {
    desc: 'M17900 每屏编号常量越过后代 ID 段（陷阱店的回道具店键改用 100000）',
    file: 'ere/page/page-shop-trap.js',
    find: 'const TO_ITEM_KEY = 997;',
    replace: 'const TO_ITEM_KEY = 100000; // 变异：编号落进后代 ID 段',
    tests: ['button-key-constants'],
    must_mention: '按钮编号常量必须是非负整数且小于 FIRST_CHILD_ID',
  },
  {
    desc: 'M17901 按钮编号常量越过后代 ID 段（能力值提高的停止键改用 100000）',
    file: 'ere/system/train/ablup.js',
    find: 'const ABLUP_STOP_KEY = 100;',
    replace: 'const ABLUP_STOP_KEY = 100000; // 变异：编号落进后代 ID 段',
    tests: ['button-key-constants'],
    must_mention: '按钮编号常量必须是非负整数且小于 FIRST_CHILD_ID',
  },

  {
    desc: 'M17902 迷宫情报的库存项不再是 disabled（未选对象时又能点，点了只出提示）',
    file: 'ere/page/page-dungeon-info2.js',
    find: `          '解除陷阱',
          0,
          none_selected ? { color: COLOR_DIM, disabled: true } : undefined,`,
    replace: `          '解除陷阱',
          0,
          none_selected ? { color: COLOR_DIM } : undefined, // 变异：去掉 disabled`,
    tests: ['page-dungeon-info'],
    must_mention: '解除陷阱 0 是 disabled 按钮',
  },
  {
    desc: 'M17903 能力值提升表头在等级不足时不再 disabled（编号重新可送达）',
    file: 'ere/page/page-ability-up.js',
    find: "  menu_button('奴隶一览', MENU_SLAVE, dim, dim); // （▌ 前缀由 menu_button 拼接）",
    replace:
      "  menu_button('奴隶一览', MENU_SLAVE, dim); // 变异：少传 disabled",
    tests: ['page-ability-up'],
    must_mention: '19 级的禁用',
  },
  {
    desc: 'M17904 迎击行动的等级门退回纯文本（不可点但也不置灰）',
    file: 'ere/page/page-intercept.js',
    find: `        era.printButton(\`\${gate.label}（魔王等级不足）\`, gate.work, {
          disabled: true,
        });`,
    replace: `        era.print([
          { content: \`\${gate.label}（魔王等级不足）\`, color: '#505050' },
        ]); // 变异：退回纯文本`,
    tests: ['page-intercept'],
    must_mention: '其余四档是 disabled 按钮',
  },
  {
    desc: 'M17905 裁缝戒指页的强化键在等级不足时不再 disabled',
    file: 'ere/page/page-tailor.js',
    find: `        EQUIP_ENHANCE_KEY,
        { disabled: true, color: DISABLED_GRAY },
      );
    } else if (cflag(cid, slot) >= 0) {`,
    replace: `        EQUIP_ENHANCE_KEY,
        { color: DISABLED_GRAY }, // 变异：去掉 disabled
      );
    } else if (cflag(cid, slot) >= 0) {`,
    tests: ['page-tailor'],
    must_mention: '等级不够时强化键 disabled',
  },
  {
    desc: 'M17906 menu_cell 丢掉 disabled（调暗仍在，但引擎会送出编号）',
    file: 'ere/page/components/menu-button.js',
    find: '    ...(disabled ? { disabled: true } : {}),',
    replace: '    ...{}, // 变异：丢掉 disabled',
    tests: ['page-ability-up'],
    must_mention: '19 级的禁用',
  },
  {
    desc: 'M18253 USE_LEDGER 的 33 号记账额改错（100000 → 90000，与 yml 的 price 脱钩）',
    file: 'ere/page/page-item-shop.js',
    find: '  33: 100000,',
    replace: '  33: 90000, // 变异：记账额与 yml 的 price 脱钩',
    tests: ['item-shop-ledger'],
    must_mention: '两份真相不同值',
  },
  {
    desc: 'M18254 SIMPLE_LEDGER 的 3 号记账额改错（5000 → 3000，与 yml 的 price 脱钩）',
    file: 'ere/page/page-item-shop.js',
    find: '  3: 5000,',
    replace: '  3: 3000, // 变异：记账额与 yml 的 price 脱钩',
    tests: ['item-shop-ledger'],
    must_mention: '两份真相不同值',
  },
  {
    desc: 'M18255 USE_ITEMS 多一个无数据的序号（36——32 号之外的裸奔分派成员要当场被点名）',
    file: 'ere/page/page-item-shop.js',
    find: 'const USE_ITEMS = [29, 30, 31, 32, 33, 40, 41];',
    replace:
      'const USE_ITEMS = [29, 30, 31, 32, 33, 36, 40, 41]; // 变异：名单里多一个无数据的序号',
    tests: ['item-shop-ledger'],
    must_mention: '补条目就是凭空造价',
  },
];
