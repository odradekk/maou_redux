// 变异条目表切片：ere/event/（调教事件链与 SOURCE_CHECK）。
// 字段与运行方式见 tools/mutation-check.mjs 头注释。desc 里的 M 编号不人工
// 分配，只作引用基准，但全表必须唯一（#295；M117 曾被两票撞号，已改正）
// ——重号由 gate_shape 随 --verify 秒级核对。
/** 本分片条数（门 1）：增删条目必须同步改它，理由见 tools/mutation-check.mjs 头注 */
export const COUNT = 485; // #1040 +1（M18684：示众台普通涂鸦掷到 5 的非男人限定） // #991 -2（M8462/M8463：人气与贡献度梯子随「从未生效的分支」删除）+1（M18505：人气乘率复辟） // #852 +5（M17310-M17314：各结局/GAMEOVER 回标题的转场在事件链与日推进一步的逐层上抛） // #870 +2（M16458/M16459：星框与 GAMEOVER 横幅改用 drawLine）+ #884 +1（M16604：读档链漏掉预设模板补填）；#906 +3（M16201-M16203：回合结算借来的窗口关窗前存欲情、次日「献出初次」的两档欲情加分改读 cflag 槽）；#814 +3（M15860：eventload 与苏生共用的待机档归一）；#816 +4（M15950-M15953：回合结算的调教窗口改 try/finally 关窗、窗口内新加入角色的补名单两处、以及「自动存档在关窗之后」的边界）；数据地址缺陷修复 +3（M15400-M15402：媚药中毒赏金的两处表名与 AFTERTRAIN 自慰次数的交接）； // #791 +40（M13721-M13760：四条 SOURCE_CHECK_UP_* 收敛为描述表后，逐参数位（源下标/素质对/欲情表/欲望梯/域素质/淫部位/门槛位/扇出）与共用环节的回归检查；#702 的 M14150/M14151/M14152 随 BUST_RATES 搬到文件顶层改锚）；#785 审计返工 -1（删 M6949：与 execution 分片原 M7260 同型的链路守卫，改由 chara-removal-scan 白名单扫描统一守护）；#769 -1（M51 显式去零钳制由 BASE setter 等价承担）；#743 +5（M14600–M14604：苏生登记范围与后代身份）；#722 +1（M14371：SOURCE_CHECK 结算展示收尾等键）； #716 起 +1（M14314：enter_enemy 的角色信息显示目标改回来袭模式 arg0——#716 缺陷的回归检查）；#710 +2（M14246/M14248：event-addict 与 get-specialtalent 的确认键退回纯文本）；#711 起 +12（M14300-M14313：结局脚本的选项按钮化——btn 步、三处因果选择、八处询问、ending_n 结尾，另两条守住 run_ask 的 again/else 分岔）；#702 起 +3（M14150-M14152：source_check_up_b 胸围素质组乘算槽位与两档倍率的回归检查）；#660 起 +1（M13700：跨年年龄增长跳过 0 号位）；#649/#650 合并后重算（两边在同位置追加条目块，389 + 12 = 401）：#650 起 +6-2（M13102-M13107 回归检查；删反向变异 M6960/M348）；#649 菲娅线 -10 用户决定起 +3（M13061-M13063；M13056 改写为拆 Bad Ending 收尾）；#649 返工起 +4（M13057-M13060：分派循环丢一族的检查）；#649 起 +7-2（M13050-M13056 结局缺陷检查；删反向条目 M214/M218）；#641 起 +1（M12904 EQUIP_COM 链执行检查）；#615 起 +1（M12249：狂王性别一问的尾换行，那里是两条 PRINTL）；#597 起 +10（M12114-M12120：调教后性交/示众台涂鸦/安息日；#832 改锚 7 条（M8268/M8269/M8272/M8273/M8665/M15862/M15863：门面访问器写法改为开发套件访问器，语义不变）
// 播报的收尾不产生空行，魔族化两处与取得疯狂播报后的真空行不许删；M12128/M12129：
// 初调教开场与禁断症状结算收尾的真空行不许删；M12270：角色信息前后成对空行的代表处）；
// #612 起 +1（M12304：按钮正文补回「- 」分隔符——补回点被改回时对应的
// rendered 断言必须红）；
// #547 起 +3+1（M11578-M11580，返工轮加 M11589 的 LOADGLOBAL 镜像）；#548 起 +8（M11470-M11477：CHARADEAD_CHECK 真身与 @EVENTEND
// 接入；M11478/M11479 的目标位在返工轮搬去 chara.mjs——补偿写在 @CHARA_EX_34 里，随目标文件分片）；#565 起 +5（M11610-M11613，开局随机奴隶接入的四条；M11626 审查轮补 CHARA_NAME_DEFINE 实参错掷）；#400（N16）+22（おねしょ）+17（犬の散歩）+20（处女献上）+15（夜这い）+13（示众台）+11（M8680-M8690 随机上界；M8501 起整体 +100，避开 #401 号段）；
// 合并 #547 时两侧 362/361 调和为 366：本工单 5 条之外收进 master 的 M11578-M11580/M11589，按导入实测条目数写回
// #461 并入 master：+2（避孕套判定 M9880/M9881，原 M9836/M9837 与 #462 撞号后改，
// 号段见 #461 完成报告）；#463 起 +9（M10209-M10217，first-setting.js 全量新增）；
// #502 起 +4（M10744-M10747，SENGEN_VIDEO_DE 的骰点与两段清零、EVENT_TURNEND
// 的宣言数真读）；#508 起 +4（M11000-M11003，回合结算的调教窗口开关、
// AUTOTRAIN 调用点与 FORMAT 循环的 TARGET 指针）
//；#547 起 +3（M11578-M11580，event-first 的冒险者性别播种与 event-turnend 的反作弊闸门——由 test/event-first.test.js 与 test/event-turnend.test.js 守护）；返工轮 +1（M11589：event-load 的 LOADGLOBAL 镜像——验收第 3 条）

export default [
  // —— #565 已实现函数的存根调用点接入 ——
  {
    desc: 'M11610 event-first 的 CHARA_NAME_DEFINE 接入删除（魔王称呼不写入）',
    file: 'ere/event/event-first.js',
    find: '    chara_name_define(0);',
    replace: '    // 变异：称呼定义接入删除',
    tests: ['event-first'],
    must_mention: 'callname:0:-1',
  },
  {
    desc: 'M11611 event-first 的 RAND_CHARA_MAKE 接入删除（随机奴隶不生成）',
    file: 'ere/event/event-first.js',
    find: '  const rand_n = default_rand;\n  await rand_chara_make(rand_n, () => char_make_inport(1, rand_n));',
    replace:
      '  const rand_n = default_rand;\n  // 变异：随机奴隶生成接入删除（rand_n 不再被消费，夹具输入面随之错位）',
    tests: ['event-first'],
    must_mention: '随机奴隶经 rand_chara_make 真身生成',
  },
  {
    desc: 'M11612 头发生长播报缺发色段（get_look_info 接入旁路）',
    file: 'ere/system/turnend-settle.js',
    find: `          \`\${name}\${beauty}\${get_look_info(cid, '发色(颜色)')}的\${\n            hair === 51 ? '头发半长，到肩膀了。' : '头发很长，长发及腰。'\n          }\`,`,
    replace: `          \`\${name}\${beauty}\${\n            hair === 51 ? '头发半长，到肩膀了。' : '头发很长，长发及腰。'\n          }\`,`,
    tests: ['event-turnend'],
    must_mention: '头发半长播报必须含',
  },
  {
    desc: 'M11613 阴毛播报缺发色段（get_look_info 接入旁路）',
    file: 'ere/system/turnend-settle.js',
    find: `          \`\${name}\${charm ?? ''}的阴阜上，\${get_look_info(cid, '发色(颜色)')}的\${state_word}\`,`,
    replace: `          \`\${name}\${charm ?? ''}的阴阜上，\${state_word}\`,`,
    tests: ['event-turnend'],
    must_mention: '阴毛播报必须拼成单行',
  },
  {
    desc: 'M11626 CHARA_NAME_DEFINE 实参错掷 17（省略参数误当 TARGET）',
    file: 'ere/event/event-first.js',
    find: '    chara_name_define(0);',
    replace: '    chara_name_define(17); // 变异：实参错掷',
    tests: ['event-first'],
    must_mention: 'callname:0:-1',
  },
  {
    desc: 'M4 EVENTCOMEND 目标死亡分支：FLAG:35 条件取反',
    file: 'ere/event/event-comend.js',
    find: '  if (stamina <= 0 && auto_end_flag === 0) {',
    replace: '  if (stamina <= 0 && auto_end_flag !== 0) {',
    tests: ['event-comend'],
    must_mention: '死亡消息',
  },
  {
    desc: 'M5 EVENTCOMEND 助手衰弱分支：凭空加 FLAG:35 检查（本无）',
    file: 'ere/event/event-comend.js',
    find: '  } else if (stamina < 500) {\n    // 衰弱（不受 FLAG:35 检查——开关只管目标侧）',
    replace: `  } else if (stamina < 500 && era.get('flag:35')) {
    // 变异：加了本没有的 FLAG:35 检查`,
    tests: ['event-comend'],
    must_mention: '分支 4',
  },
  {
    desc: 'M6 EVENTTRAIN 全量：删掉一笔直线赋值（BASE:MASTER:4 = 0）',
    file: 'ere/event/event-train.js',
    find: '  // BASE:MASTER:4 = 0（触手射精槽）\n  EraChara.get(0).base.set(4, 0);',
    replace: '  // BASE:MASTER:4 = 0（触手射精槽）——变异：删除',
    tests: ['event-train'],
    must_mention: '全量断言',
  },
  {
    desc: 'M7 EVENTTRAIN/PRITRAIN 暂存：SIF ASSI 的非零判定改成大于零',
    file: 'ere/event/event-train.js',
    find: '  // 记录目标与助手，以备人物切换：ASSI:1 / TARGET:1（flag 槽位）\n  era_flag.assi_record = era_flag.assi;\n  era_flag.target_record = era_flag.target;',
    replace:
      '  // 变异：漏记 assi_record\n  era_flag.target_record = era_flag.target;',
    tests: ['event-train'],
    must_mention: '全量断言',
  },
  {
    // #114 起三档链实现：#PRI 的出口会被链上后写的普通档覆盖，改它已无
    // 行为差异（整条变异退化为跳过）；出口检查改指向链上最后生效的普通档
    desc: 'M17 TURNEND 出口：普通档 BEGIN SHOP 改 BEGIN TITLE（链上最后的出口决定去向，回不到主菜单）',
    file: 'ere/system/turnend-settle.js',
    find: '  return begin(STATE.SHOP);',
    replace: '  return begin(STATE.TITLE);',
    tests: ['train-loop'],
    must_mention: '端到端',
  },
  {
    desc: 'M19 EVENTEND 死亡删除：漏除名（DELCHARA）',
    file: 'ere/system/train/train-end.js',
    find: '  era.removeCharacter(cid);',
    replace: '  // 变异：不除名',
    tests: ['event-end'],
    must_mention: '除名',
  },
  {
    desc: 'M20 EVENTEND 指针还原：尾部读错槽（target_record 改 master_backup）',
    file: 'ere/event/event-end.js',
    find: '  era_flag.assi = era_flag.assi_record;\n  era_flag.target = era_flag.target_record;',
    replace:
      '  era_flag.assi = era_flag.assi_record;\n  era_flag.target = era_flag.master_backup;',
    tests: ['event-end'],
    must_mention: '主体',
  },
  {
    desc: 'M46 调教者技巧阶梯废掉（恒 ×1.0）',
    file: 'ere/system/train/source-check.js',
    find: '  const rate = pabl(12) >= 5 ? rates[5] : rates[pabl(12)];',
    replace: '  const rate = 1.0;',
    tests: ['source-check'],
    must_mention: '技巧',
  },
  {
    desc: 'M47 欲情系数的边界改为含下界（< 改 <=）',
    file: 'ere/system/train/source-check.js',
    find: '    if (p5 < PALAMLV[table[i][0]]) {',
    replace: '    if (p5 <= PALAMLV[table[i][0]]) {',
    tests: ['source-check'],
    must_mention: '欲情系数',
  },
  {
    desc: 'M48 ABL>5 的放大算式错一格（+5 改 +4）',
    file: 'ere/system/train/source-check.js',
    find: '    local0 = idiv(local0 * (abl(abl_index) + 5), 10);',
    replace: '    local0 = idiv(local0 * (abl(abl_index) + 4), 10);',
    tests: ['source-check'],
    must_mention: '技巧 0 档',
  },
  {
    desc: 'M49 绝顶阈值错档（PALAMLV[4] 改 PALAMLV[3]）',
    file: 'ere/system/train/source-check.js',
    find: '  const LV4 = PALAMLV[4]; // 10000',
    replace: '  const LV4 = PALAMLV[3]; // 变异：阈值错档',
    tests: ['source-check'],
    must_mention: '阴蒂绝顶',
  },
  {
    desc: 'M50 NOWEX 只写不并被破坏（直接并进 EX → 与引擎双重累加）',
    file: 'ere/system/train/source-check.js',
    find: '  EraChara.get(cid).nowex.set(0, ex_c);',
    replace: '  EraChara.get(cid).ex.add(0, ex_c);',
    tests: ['source-check'],
    must_mention: 'NOWEX',
  },
  {
    desc: 'M52 TFLAG:59 读了新 PREVCOM（应为旧值）',
    file: 'ere/system/train/source-check.js',
    find: '  era_tflag.set(59, era_flag.prevcom);',
    replace: '  era_tflag.set(59, era_flag.selectcom);',
    tests: ['source-check'],
    must_mention: 'TFLAG:59 = 旧 PREVCOM',
  },
  {
    desc: 'M53 参数行的缺段空格错一（DOWN 缺段 7 改 8）',
    file: 'ere/system/train/source-check.js',
    find: '          (d > 0 ? `-${figure_indent_2(d)}${d}` : NBSP.repeat(7)) +',
    replace:
      '          (d > 0 ? `-${figure_indent_2(d)}${d}` : NBSP.repeat(8)) +',
    tests: ['source-check'],
    must_mention: '无 DOWN 段的 7 位补白',
  },
  {
    desc: 'M54 PRINTW 点线错一（39 改 38）',
    file: 'ere/system/train/source-check.js',
    find: "  era.print('‥'.repeat(39));",
    replace: "  era.print('‥'.repeat(38));",
    tests: ['source-check'],
    must_mention: '结算块的 39 字点线',
  },
  {
    desc: 'M108 村娘加入点漏盖版本戳（init_portcflag 调用删除）',
    file: 'ere/event/event-first.js',
    find: `    // 自建（issue #67，追加动作）：给刚加入的角色盖数据版本戳
    // （portcflag 扩展表；预设基线 0 已由 addCharacter 套上，此处盖为当前
    // 版本——引擎侧链路由 test/portcflag-table.test.js 驱动引擎代码比对）
    init_portcflag(17);`,
    replace: '    // 变异：portcflag 版本戳不盖',
    tests: ['event-first'],
    // #825 起那条断言锁的是写入地址的序号形态（var_writes 记的是调用方原串）
    must_mention: 'portcflag:17:0',
  },
  {
    desc: 'M183 source-check 迁移回退一处（屈服刻印结算改回裸 era.set）',
    file: 'ere/system/train/source-check.js',
    find: 'era_tflag.set(200, 1); // 屈服刻印１相当',
    replace: "era.set('tflag:200', 1); // 变异：迁移回退（裸 era.set）",
    tests: ['source-check'],
    must_mention: '写经门面',
  },
  {
    desc: 'M184 source-check 迁移回退一处（反抗刻印改回裸 era.set）',
    file: 'ere/system/train/source-check.js',
    find: 'EraChara.get(cid).mark.set(3, 1);',
    replace: 'era.set(`mark:${cid}:3`, 1); // 变异：迁移回退（裸 era.set）',
    tests: ['source-check'],
    must_mention: '写经门面',
  },
  // —— #114 日循环骨架（EVENTTURNEND 三档；普通档体在 ere/system/
  //    turnend-settle.js，同属事件链代码，条目收本切片）——
  {
    desc: 'M2114 EVENTTURNEND（#PRI）时段条件取反（TIME==1 改 !=）',
    file: 'ere/event/event-turnend.js',
    find: '  if (era_flag.time === 1) {',
    replace: '  if (era_flag.time !== 1) {',
    tests: ['event-turnend'],
    must_mention: '时段与日期推进',
  },
  {
    desc: 'M186 EVENTTURNEND（#PRI）日期推进漏 +1（day_count 不增）',
    file: 'ere/event/event-turnend.js',
    find: '    era_flag.day_count += 1;',
    replace: '    // 变异：day_count 不推进',
    tests: ['event-turnend'],
    must_mention: 'DAY:0 += 1',
  },
  {
    desc: 'M187 迷宫检查恒放行（CFLAG:1 判断条件删掉——阶段 3 接入点失守）',
    file: 'ere/system/turnend-settle.js',
    find: '    if ((place === 2 || place === 3) && (era_flag.map_2d_mode || 0) === 0) {',
    replace: '    if (true) {',
    tests: ['event-turnend'],
    must_mention: 'CFLAG:1 检查：不在 2/3/12 时 DUNGEON 一次都不调',
  },
  {
    desc: 'M188 侵攻度自然衰减归零（不减 RAND:100——通关天数估算失真）',
    file: 'ere/system/turnend-settle.js',
    find: `      spec.write(spec.degree() - default_rand(100));
      era.print(spec.resist_text);`,
    replace: `      spec.write(spec.degree());
      era.print(spec.resist_text);`,
    tests: ['event-turnend', 'event-ending-e2e'],
    must_mention: '侵攻度自然衰减',
  },
  {
    desc: 'M189 魔王回复量错一位（午前结算 1400 改 140）',
    file: 'ere/system/turnend-settle.js',
    find: '  const maou_heal = era_flag.time === 0 ? 1400 : 1000;',
    replace: '  const maou_heal = era_flag.time === 0 ? 140 : 1000;',
    tests: ['event-turnend'],
    must_mention: '魔王回复',
  },
  {
    desc: 'M196 eventfirst 威望播种改坏（70 改 7）',
    file: 'ere/event/event-first.js',
    find: '  era_exflag.prestige = 70;',
    replace: '  era_exflag.prestige = 7; // 变异：播种改坏',
    tests: ['event-first'],
    must_mention: 'exflag:99',
  },
  // —— #115 日程推进（EVENT_NEXTDAY/EVENT_NEWDAY 窄路径 + EVENT_NEXTMONTH
  //    月份回绕；条目收本切片）——
  {
    desc: 'M190 EVENT_NEXTMONTH 12 月不回 1（跨年月号错）',
    file: 'ere/event/event-nextmonth.js',
    find: '    era_flag.month = 1;',
    replace: '    era_flag.month = 2;',
    tests: ['event-nextday'],
    must_mention: '与期望日历不符',
  },
  {
    desc: 'M191 EVENT_NEXTMONTH 小月表错一个月（9 改 8——8 月被当小月提前换月）',
    file: 'ere/event/event-nextmonth.js',
    find: '[4, 6, 9, 11].includes(era_flag.month)',
    replace: '[4, 6, 8, 11].includes(era_flag.month)',
    tests: ['event-nextday'],
    must_mention: '与期望日历不符',
  },
  {
    desc: 'M192 EVENT_NEXTMONTH 2 月支删掉（29 日不换月，日历对照失守）',
    file: 'ere/event/event-nextmonth.js',
    find: '  if (era_flag.month === 2) {',
    replace: '  if (era_flag.month === 13) {',
    tests: ['event-nextday'],
    must_mention: '与期望日历不符',
  },
  {
    desc: 'M193 ENDCHECK 调用点被删（主线剧情监测每日一次失守；#116 起为真调用）',
    file: 'ere/event/event-nextday.js',
    find: '  const over = await run_endcheck();\n  if (is_state(over)) {\n    return over;\n  }',
    replace: '  // 变异：ENDCHECK 不调用',
    tests: ['event-nextday'],
    must_mention: 'ENDCHECK 必须恰好被调用一次',
  },
  {
    desc: 'M194 普通档的 TIME==0 检查删掉（午后回合也跑翌朝事件，每日翻倍）',
    file: 'ere/system/turnend-settle.js',
    find: `  if (era_flag.time === 0) {
    const newday = await run_event_newday();
    if (is_state(newday)) {
      return newday;
    }
  }`,
    replace: '  await run_event_newday();',
    tests: ['event-nextday'],
    must_mention: '不进日的回合不得调用 ENDCHECK',
  },
  {
    desc: 'M195 跨年年龄增长漏 +1（种族年龄不推进）',
    file: 'ere/event/event-nextmonth.js',
    find: '\n      EraChara.get(cid).cflag.set(452, EraChara.get(cid).cflag.get(452) + 1); // CFLAG:452 += 1',
    replace: '      // 变异：种族年龄不推进',
    tests: ['event-nextday'],
    must_mention: '种族年龄应 +1',
  },
  {
    desc: 'M13700 跨年年龄增长不再跳过 0 号位（魔王也涨年龄）',
    file: 'ere/event/event-nextmonth.js',
    find: '      if (cid === 0) {\n        continue; // 年龄增长循环跳过 0 号位（魔王不涨年龄）\n      }\n',
    replace: '',
    tests: ['event-nextday'],
    must_mention: '魔王不得涨年龄',
  },
  // —— #119 KYOTEN_EVENT 接入（普通档衰减块内两处调用，条目收本切片）——
  {
    desc: 'M197 kyoten_event 未征服分支调用删除（衰减后据点事件不触发）',
    file: 'ere/system/turnend-settle.js',
    find: `      // kyoten_event(region)（未征服分支）
      await kyoten_event(region);`,
    replace: '      // 变异：未征服分支不调 kyoten_event',
    tests: ['event-turnend'],
    must_mention: '推进 FLAG:93 0→1',
  },
  {
    desc: 'M198 kyoten_event 征服后反抗分支调用删除（反抗衰减后据点事件不触发）',
    file: 'ere/system/turnend-settle.js',
    find: `      // kyoten_event(region)（征服后反抗分支）
      await kyoten_event(region);`,
    replace: '      // 变异：征服后反抗分支不调 kyoten_event',
    tests: ['event-turnend'],
    // #120 起该用例改确定构造（随机源注入），断言消息随之更换（flag:93
    // 的断言先于横幅断言红）
    must_mention: '反抗衰减后回退档命中',
  },
  {
    desc: 'M199 KYOTEN_EVENT 领域号写死 1（精灵衰减误读人间界状态再退一档）',
    file: 'ere/system/turnend-settle.js',
    find: `      // kyoten_event(region)（未征服分支）
      await kyoten_event(region);`,
    replace: `      // kyoten_event(region)（未征服分支）
      await kyoten_event(1); // 变异：领域号写死`,
    tests: ['event-turnend'],
    must_mention: 'ARG 2 分支不得误读人间界状态再退一档',
  },
  {
    desc: 'M205 ending_1 的 FLAG:82 置位删除',
    file: 'ere/system/ending/ending-screen.js',
    find: '  era_flag.human_realm_fallen = 1;',
    replace: '  // 变异：FLAG:82 不置位',
    tests: ['page-ending'],
    must_mention: 'FLAG:82 置 1',
  },
  {
    desc: 'M206 ending_1 的回标题分支也置 FLAG:82（回标题分支不置）',
    file: 'ere/system/ending/ending-screen.js',
    find: `      return begin(STATE.TITLE);
    }`,
    replace: `      era_flag.human_realm_fallen = 1; // 变异：回标题前置位
      return begin(STATE.TITLE);
    }`,
    tests: ['page-ending'],
    must_mention: '退出路径不置陷落标记',
  },
  {
    desc: 'M207 ending_1 入队角色号改坏（ADDCHARA 35 → 34）',
    file: 'ere/system/ending/ending-screen.js',
    find: '  era.addCharacter(35);',
    replace: '  era.addCharacter(34); // 变异：入错角色',
    tests: ['page-ending'],
    must_mention: '菲娅）入队',
  },
  {
    desc: 'M208 ending_3 的置位状态机断在 1（FLAG:87 = 2 → 1）',
    file: 'ere/system/ending/ending-screen.js',
    find: `  era_flag.elf_realm_conquered = 1;
  await char_gift(1, rand);
  era_flag.elf_realm_conquered = 2;`,
    replace: `  era_flag.elf_realm_conquered = 1;
  await char_gift(1, rand);
  era_flag.elf_realm_conquered = 1; // 变异：状态机断在 1`,
    tests: ['page-ending'],
    must_mention: '1→2',
  },
  {
    desc: 'M209 endcheck_main 2801 主线空闲检查删除（剧情线推进中也置 99）',
    file: 'ere/system/ending/endcheck.js',
    find: `  if (
    era_flag.day_count === 500 &&
    (era_exflag.first_run_deadline === 0 || era_exflag.first_run_deadline >= 90)
  ) {`,
    replace: `  if (era_flag.day_count === 500 && era_exflag.first_run_deadline >= 0) {`,
    tests: ['endcheck'],
    must_mention:
      'endcheck_main 2801：DAY==500 且主线空闲（==0 或 >=90）→ 置 99；其余不动',
  },
  {
    desc: 'M210 endcheck_main 2802 反作弊容差丢失（+8766 删掉）',
    file: 'ere/system/ending/endcheck.js',
    find: '  if (era_flag.money > era_exflag.legit_money + 8766) {',
    replace: '  if (era_flag.money > era_exflag.legit_money) {',
    tests: ['endcheck'],
    must_mention: '容差界',
  },
  {
    desc: 'M211 endcheck_main 2803 占用检查删除（占用中的奴隶也计入失控号）',
    file: 'ere/system/ending/endcheck.js',
    find: `    if (
      EraChara.get(cid).cflag.get(9) >= 5000 &&
      EraChara.get(cid).cflag.get(1) === 0
    ) {`,
    replace: `    if (EraChara.get(cid).cflag.get(9) >= 5000) {`,
    tests: ['endcheck'],
    must_mention: '占用中的角色不得计入',
  },
  {
    desc: 'M212 endcheck_main 2804 魔王过载阈值边界含等改不含（>= 1500 改 >）',
    file: 'ere/system/ending/endcheck.js',
    find: '  if (EraChara.get(0).cflag.get(9) >= 1500) {',
    replace: '  if (EraChara.get(0).cflag.get(9) > 1500) {',
    tests: ['endcheck'],
    must_mention: '魔王过载必须置 10',
  },
  {
    desc: 'M213 endcheck_main FLAG 侧反叛判定边界（<= 0 改 < 0，威望恰为零不置）',
    file: 'ere/system/ending/endcheck.js',
    find: '  if (era_exflag.prestige <= 0) {',
    replace: '  if (era_exflag.prestige < 0) {',
    tests: ['endcheck'],
    must_mention: '威望 <= 0 必须置',
  },
  {
    desc: 'M215 endcheck_chara 素质定线值交换（恋慕也置 20）',
    file: 'ere/system/ending/endcheck.js',
    find: '          starter.holder[starter.name] = 10;',
    replace: '          starter.holder[starter.name] = 20;',
    tests: ['endcheck'],
    must_mention: '恋慕定线必须置 10',
  },
  {
    desc: 'M216 END 族分派循环防重播检查删除（个位非 0 的已播段也分发）',
    file: 'ere/system/ending/endcheck.js',
    find: '      if (stage % 10 === 0) {',
    replace: '      if (true) {',
    tests: ['endcheck'],
    must_mention: '已播',
  },
  {
    desc: 'M217 END 族分派循环短路检查删除（2801 == 99 时照跑）',
    file: 'ere/system/ending/endcheck.js',
    find: `  if (era_exflag.first_run_deadline !== 99) {
    for (const family of [7, 10, 11, 14]) {`,
    replace: `  {
    for (const family of [7, 10, 11, 14]) {`,
    tests: ['endcheck'],
    must_mention: '整体短路',
  },
  {
    desc: 'M219 ending_n 门槛丢 DAY 检查（99 已定即每天调演出）',
    file: 'ere/system/ending/endcheck.js',
    find: '  if (era_exflag.first_run_deadline === 99 && era_flag.day_count === 500) {',
    replace: '  if (era_exflag.first_run_deadline === 99) {',
    tests: ['endcheck'],
    must_mention:
      'ending_n：2801 == 99 且 DAY == 500 才调用（#404 起演出真身），否则不出现',
  },
  {
    desc: 'M242 FLAG:26 数组槽序颠倒（低位在前改高位在前——var_writes 全量断言红，#138 的数组承载）',
    file: 'ere/event/event-first.js',
    find: '  era_flag.race_age_setting_0 = [11, 115, 431, 325, 15, 232];',
    replace: '  era_flag.race_age_setting_0 = [232, 15, 325, 431, 115, 11];',
    tests: ['event-first'],
    must_mention: 'flag:26',
  },
  {
    desc: 'M254 钩子的 EX_TALENT:MASTER:200 写入被拆（历史补丁三行之一，魔王高贵标识）',
    file: 'ere/event/event-load.js',
    find: '    if (cid === 0) {\n      // EX_TALENT:200 = 魔王（高贵标识）\n      EraChara.get(0).ex_talent.set(200, 1);\n    }',
    replace: '    // 变异：魔王标识写入被拆',
    tests: ['event-load', 'page-save-load'],
    must_mention: 'EX_TALENT:MASTER:200 = 1（魔王高贵标识）',
  },
  {
    desc: 'M255 钩子的 MAXBASE 下限钳制被拆（历史补丁三行之二与三——读入存档的低上限不被兜回）',
    file: 'ere/event/event-load.js',
    find: '    if ((EraChara.get(cid).maxbase.get(0) || 0) < 600) {\n      EraChara.get(cid).maxbase.set(0, 600);\n    }\n    if ((EraChara.get(cid).maxbase.get(1) || 0) < 100) {\n      EraChara.get(cid).maxbase.set(1, 100);\n    }',
    replace: '    // 变异：MAXBASE 钳制被拆',
    tests: ['event-load', 'page-save-load'],
    must_mention: '体力上限 < 600 → 600',
  },
  {
    desc: 'M252 自动存档被拆（EVENT_NEWDAY 入口不再写 99 号槽，#137/ADR-0006 的约定）',
    file: 'ere/event/event-nextday.js',
    find: `  // 自动存档进 99 号槽（行为边界与有意取舍见 page-save-load.js 的
  // auto_save：备注带「自动」前缀、不 push LASTSAVE_NO、无输出）
  await auto_save();`,
    replace: `  // 变异：自动存档被拆`,
    tests: ['event-nextday'],
    must_mention: '自动存档必须写 99 号槽（ADR-0006 的读档钩子配套约定）',
  },
  // —— #148 quit 的 throw 型控制流（夹具镜像 + ere 侧哨兵机制拆除）——
  {
    desc: 'M274 ending_1 的转场没有 return（回标题之后继续跑：置 FLAG:82 并返回 0）',
    file: 'ere/system/ending/ending-screen.js',
    find: `      // 回标题（#852）：结局演出到此为止，世界结束。转场是返回值，
      // FLAG:82 = 1 与收尾 PRINTW 都不执行（这一局不再继续）
      return begin(STATE.TITLE);`,
    replace: `      begin(STATE.TITLE); // 变异：转场没有 return，后面照跑`,
    tests: ['page-ending'],
    must_mention: '退出选项以 TITLE 转场离开',
  },
  {
    desc: 'M275 INVASION_CHECK 吞掉结局的转场目标（选退出后回不到标题，威望照加）',
    file: 'ere/system/invasion/invasion-check.js',
    find: `    const ended = await ending_1();
    if (is_state(ended)) {
      return ended;
    }`,
    replace: `    await ending_1(); // 变异：结局的转场目标被吞，威望 +10 照走`,
    tests: ['page-ending'],
    // 变异下转场被吞 → run_check resolve 出 undefined，用例第一条断言
    // （以 TITLE 离开）先红，威望断言不再执行——must_mention 取先红断言
    must_mention: '退出选项以 TITLE 转场离开',
  },
  // —— #171 H2 勇者来袭（ere/event/enter-enemy.js 与其接入）——
  {
    desc: 'M349 人数上限分支①的线从 60 抬到 61（61 人不再拦）',
    file: 'ere/event/enter-enemy.js',
    find: '  if (f(82) === 0 && charanum > 60) {',
    replace: '  if (f(82) === 0 && charanum > 61) {',
    tests: ['enter-enemy'],
    // must_mention 取静态基准用例**会红的那条**断言消息：变异下 ret 仍为 0
    // （61 人走到恐惧早退也返回 0），第一条断言通过不打印；红的是第二条
    // （零输出——恐惧早退会打文本），消息只在该断言失败时出现
    must_mention:
      '上限拦截零输出——61 人里 1 号恰在场，若走到选号段会打出恐惧早退文本',
  },
  {
    desc: 'M350 恐惧早退被拆（演出文本与 RETURN 0 全没了）',
    file: 'ere/event/enter-enemy.js',
    find: `    era.print('出于对魔王的恐惧，勇者没有出现。');
    await era.waitAnyKey();
    return 0;`,
    replace: '    return 1; // 变异：恐惧早退被拆',
    tests: ['enter-enemy'],
    // 变异下用例第一条断言（ret）先红，文本断言不再执行——must_mention
    // 取先红断言的消息（M275 先例）
    must_mention: 'RETURN 0（早退）',
  },
  {
    desc: 'M351 初期金钱的高人气加算改坏（+1000 → +100）',
    file: 'ere/event/enter-enemy.js',
    find: '    money += 1000; // 高人气ボーナス',
    replace: '    money += 100; // 变异：高人气加算改坏',
    tests: ['enter-enemy'],
    must_mention: '高人气 +1000（含等级 1）',
  },
  {
    desc: 'M352 初期金钱下限钳制删（负赠与全额入账）',
    file: 'ere/event/enter-enemy.js',
    find: '  if (money <= 0) {\n    money = 0; // 对于不受欢迎的勇者（本次赠与额下限 0）\n  }',
    replace: '  // 变异：下限钳制删',
    tests: ['enter-enemy'],
    must_mention: '对于不受欢迎的勇者',
  },
  {
    desc: 'M353 初期座標写入删（死变量也照常写入——结论 5 的 H12 前置）',
    file: 'ere/event/enter-enemy.js',
    find: '  const [pos_x, pos_y] = roll_initial_position(rand_n);\n  EraChara.get(a).cflag.set(510, pos_x); // event 域内直写\n  EraChara.get(a).cflag.set(511, pos_y);',
    replace: '  // 变异：座標写入删',
    tests: ['enter-enemy'],
    must_mention: 'CFLAG:A:510 座標 X',
  },
  {
    desc: 'M354 K_34 的 CFLAG:A:1 = 2 改 0（替身不侵攻）',
    file: 'ere/event/enter-enemy.js',
    find: '\n  EraChara.get(a).cflag.set(1, 2);\n  EraChara.get(a).cflag.set(508, 3);',
    replace:
      '  EraChara.get(a).cflag.set(1,  0); // 变异：不侵攻\n  EraChara.get(a).cflag.set(508,  3);',
    tests: ['enter-enemy'],
    must_mention: 'CFLAG:A:1 = 2',
  },
  {
    desc: 'M355 GET_ENEMY 的 CFLAG:A:1 = 0 改 2（俘虏变侵攻中）',
    file: 'ere/event/enter-enemy.js',
    find: '\n  EraChara.get(a).cflag.set(1, 0); // CFLAG:A:1 = 0（与主体的 2 相对）',
    replace: '  EraChara.get(a).cflag.set(1,  2); // 变异：俘虏变侵攻',
    tests: ['enter-enemy'],
    must_mention: 'CFLAG:A:1 = 0——俘虏不侵攻',
  },
  {
    desc: 'M356 EVENTTURNEND 的调用点被拆（日推进不再来袭）',
    file: 'ere/event/event-turnend.js',
    find: '    // 随机遇敌的第一件（参数 0；#171 起为真身 ere/event/enter-enemy.js）\n    await enter_enemy_mod.enter_enemy(0);',
    replace: '    // 变异：ENTER_ENEMY 调用被拆',
    tests: ['enter-enemy'],
    must_mention: ':93 CALL ENTER_ENEMY,0 经日推进真跑（勇者入队）',
  },
  // —— #173（H4）：ending_2 真身（M440-M445）——
  {
    desc: 'M440 ending_2 的回标题降格为普通返回（结局不结束，玩家回不到标题）',
    file: 'ere/system/ending/ending-screen.js',
    find: `  // 回标题（#852）：GAMEOVER 之后没有「继续」，世界结束、标题循环重新接管
  return begin(STATE.TITLE);`,
    replace: `  return 0; // 变异：GAMEOVER 降格为普通返回值`,
    tests: ['page-ending', 'dungeon-main', 'event-ending2-e2e'],
    must_mention: '真 GAMEOVER 以 TITLE 转场离开',
  },
  {
    desc: 'M441 ending_2 封印播报的名字写死 0（%SAVESTR:TARGET% 不取指针）',
    file: 'ere/system/ending/ending-screen.js',
    find: "  const target_name = era.get(`callname:${era_flag.target}:-1`) ?? '';",
    replace:
      "  const target_name = era.get(`callname:0:-1`) ?? ''; // 变异：写死 0",
    tests: ['page-ending'],
    must_mention: '封印播报随 TARGET 指针取名',
  },
  {
    desc: 'M442 ending_2 的 GAMEOVER 分隔行删除',
    file: 'ere/system/ending/ending-screen.js',
    find: "  era.drawLine({ content: 'GAMEOVER' });",
    replace: '  // 变异：GAMEOVER 分隔行删',
    tests: ['page-ending', 'event-ending2-e2e'],
    must_mention: 'GAMEOVER 分隔线（drawLine 的中央标签）',
  },
  {
    desc: 'M443 ending_2 横幅末行删除（「带着一丝不易察觉的微笑……」）',
    file: 'ere/system/ending/ending-screen.js',
    find: "  era.print('｜　　　带着一丝不易察觉的微笑，再次陷入了封印的沉睡之中　　｜');",
    replace: '  // 变异：横幅末行删',
    tests: ['page-ending', 'event-ending2-e2e'],
    must_mention: '横幅 5 行 + 封印播报 + 空行（两个尾随空格）逐字',
  },
  {
    desc: 'M444 ending_2 的仪式性 INPUT 删除',
    file: 'ere/system/ending/ending-screen.js',
    find: '  // INPUT——确认用，结果不被消费（回标题之后无读者）\n  await era.input();',
    replace: '  // 变异：INPUT 删（演出不等确认直接回标题）',
    tests: ['page-ending'],
    must_mention: 'INPUT 恰一次在回标题之前',
  },
  {
    desc: 'M445 ending_2 封印播报的读键删除（PRINTFORMW 不等键）',
    file: 'ere/system/ending/ending-screen.js',
    find: '  await era.waitAnyKey(); // PRINTFORMW 的读键',
    replace: '  // 变异：PRINTFORMW 的读键删',
    tests: ['page-ending'],
    must_mention: 'PRINTFORMW 读键在前',
  },
  // —— #221 J11：SYSTEM_SOURCE 的对象避孕套与膣内射精计数 ——
  {
    desc: 'M1100 SOURCE_CHECK 对象避孕套前置清 TFLAG:10 删（逆侵犯误计数）（#221）',
    file: 'ere/system/train/source-check.js',
    find: `if (EraChara.get(cid).tequip.get(37) && tflag(10)) {
      era.print(\`射在避孕套里（\${EraChara.get(cid).callname ?? ''}）\`);
      EraChara.get(cid).tequip.set(37, 0);
      era_tflag.set(10, 0);
    }`,
    replace: '    // 变异：对象避孕套不在内射链前清 TFLAG:10',
    tests: ['source-check'],
    must_mention: '阻止同回合逆侵犯计数',
  },
  {
    desc: 'M1101 SOURCE_CHECK 兽奸分支提前到 3P 主人前（优先链错序）（#221）',
    file: 'ere/system/train/source-check.js',
    find: `} else if (tflag(2) && tflag(40) === 1) {
        EraChara.get(cid).cflag.set(
          101,
          EraChara.get(cid).cflag.get(101) + tflag(38),
        );
      } else if (EraChara.get(cid).tequip.get(89) && tflag(16)) {
        EraChara.get(cid).cflag.set(
          106,
          EraChara.get(cid).cflag.get(106) + tflag(16),
        );`,
    replace: `      } else if (EraChara.get(cid).tequip.get(89) && tflag(16)) {
        EraChara.get(cid).cflag.set(106, EraChara.get(cid).cflag.get(106) +  tflag(16));
      } else if (tflag(2) && tflag(40) === 1) {
        EraChara.get(cid).cflag.set(101, EraChara.get(cid).cflag.get(101) +  tflag(38));`,
    tests: ['source-check'],
    must_mention: '3P 主人优先于兽奸',
  },
  // —— #347 L16：MUSEUM 博物馆处刑 ——
  {
    desc: 'M6942 MUSEUM 魔王保护：删掉 A=0 的提前返回',
    file: 'ere/event/event-museum.js',
    find: '  if (a === 0) return 0;',
    replace: '  if (false) return 0;',
    tests: ['event-museum'],
    must_mention: '魔王不能成为展品',
  },
  {
    desc: 'M6943 MUSEUM 家具分类：FLAG:608 错记到画像计数',
    file: 'ere/event/event-museum.js',
    find: '    era_flag.furniture_count += 1;',
    replace: '    era_flag.painting_count += 1;',
    tests: ['event-museum'],
    must_mention: '十类展品各写正确名称与分类计数',
  },
  {
    desc: 'M6944 MUSEUM 录像标题：SUISEI_STR:A 丢失展品名',
    file: 'ere/event/event-museum.js',
    find: '  era_videoarchive.set(archive_slot_of(a), archive_title);',
    replace: "  era_videoarchive.set(archive_slot_of(a), '');",
    tests: ['event-museum'],
    must_mention: '家具化后记录展品',
  },
  {
    desc: 'M6945 MUSEUM 录像归档：漏调 VIDEO_MATURO',
    file: 'ere/event/event-museum.js',
    find: '  video_maturo(a);',
    replace: '  // 变异：漏调 VIDEO_MATURO',
    tests: ['event-museum'],
    must_mention: '家具化后记录展品',
  },
  // #785 审计返工：原 M6949（装备回收槽位置 -1 改 0、挂 event-museum）
  // 删除——与 execution 分片原 M7260 同型的链路守卫改由
  // test/chara-removal-scan.test.js 的白名单扫描统一守护，博物馆侧的
  // 槽位行为由 event-museum 的装备回收断言钉住
  {
    desc: 'M6946 MUSEUM 角色处置：漏掉 DELCHARA 等价调用',
    file: 'ere/event/event-museum.js',
    find: '  remove_character(a);',
    replace: '  // 变异：角色未除名',
    tests: ['event-museum'],
    must_mention: '家具化后记录展品',
  },
  {
    desc: 'M6947 MUSEUM 经验结算：漏加魔王战斗经验',
    file: 'ere/event/event-museum.js',
    find: '\n  EraChara.get(0).exp.set(80, EraChara.get(0).exp.get(80) + lv);',
    replace: '  // 变异：漏加战斗经验',
    tests: ['event-museum'],
    must_mention: '家具化后记录展品',
  },
  {
    desc: 'M6948 MUSEUM 造型王：60 日前边界错成 59 日前',
    file: 'ere/event/event-museum.js',
    find: 'era_flag.day_count < 60',
    replace: 'era_flag.day_count < 59',
    tests: ['event-museum'],
    must_mention: '家族末路、装备回收、威望与造型王实绩',
  },
  {
    desc: 'M6950 MUSEUM 的受理集上界写成两位数（越界选项 10 也能提交）',
    file: 'ere/event/event-museum.js',
    find: "{ rule: '(?:100|[0-9])' }",
    replace: "{ rule: '(?:100|[0-9]{1,2})' } // 变异：10 也进受理集",
    tests: ['event-museum'],
    must_mention: 'MUSEUM：范围外输入由引擎在输入框里拒收',
  },
  {
    desc: 'M6951 MUSEUM 口上分发：把性格处理器编号误写成角色 ID',
    file: 'ere/event/event-museum.js',
    find: '  await museum_koujo(a, result);',
    replace: '  await museum_koujo(result, result);',
    tests: ['event-museum'],
    must_mention: '口上收到展品编号',
  },
  {
    desc: 'M6952 MUSEUM PRINTFORM：家具变形片段被拆成独立行',
    file: 'ere/event/event-museum.js',
    find: '    await era.printAndWait(`${line}的样子。`);',
    replace: "    await era.printAndWait('的样子。');",
    tests: ['event-museum'],
    must_mention: '连续 PRINTFORM 片段必须留在同一输出行',
  },
  {
    desc: 'M6953 MUSEUM 宝石支：错误清空函数静态 LOCALS',
    file: 'ere/event/event-museum.js',
    find: '    era_flag.metal_statue_count_2 += 1;',
    replace: "    era_flag.metal_statue_count_2 += 1;\n    locals = '';",
    tests: ['event-museum'],
    must_mention: '保留 LOCALS 跨调用残值',
  },
  {
    desc: 'M6954 MUSEUM 的受理集漏掉未显示的 100（取消路径被 rule 拒收）',
    file: 'ere/event/event-museum.js',
    find: "{ rule: '(?:100|[0-9])' }",
    replace: "{ rule: '[0-9]' } // 变异：未显示的 100 被拒收",
    tests: ['event-museum'],
    must_mention: '100',
  },
  {
    desc: 'M6955 MUSEUM K2 口上：漏注册博物馆处理器',
    file: 'ere/kojo/kojo-k2-timid.js',
    find: '  async museum_koujo(...args) {\n    return museum_koujo_k2(...args);\n  }',
    replace:
      '  async museum_koujo() {\n    return 0; // 变异：博物馆处理器未接本体\n  }',
    tests: ['kojo-wiring'],
    must_mention: '定义了却没人转交',
  },
  {
    desc: 'M6956 MUSEUM K4 口上：漏注册博物馆处理器',
    file: 'ere/kojo/kojo-k4-stoic.js',
    find: '  async museum_koujo(event_no) {\n    return museum_koujo_k4(event_no);\n  }',
    replace:
      '  async museum_koujo() {\n    return 0; // 变异：博物馆处理器未接本体\n  }',
    tests: ['kojo-wiring'],
    must_mention: '定义了却没人转交',
  },
  {
    desc: 'M6957 MUSEUM 石像材质：ELSEIF 漏掉第二次 RAND',
    file: 'ere/event/event-museum.js',
    find: '    } else if (rand_n(3) === 1) {',
    replace: '    } else if (false) {',
    tests: ['event-museum'],
    must_mention: 'ELSEIF 会重新掷 RAND',
  },
  {
    desc: 'M6958 MUSEUM 隐藏输入：错误清空函数静态 MATURO',
    file: 'ere/event/event-museum.js',
    find: `  const target = a;
  const family_id = search_family(a);`,
    replace: `  const target = a;
  maturo = '';
  const family_id = search_family(a);`,
    tests: ['event-museum'],
    must_mention: '隐藏输入 100 继承 MATURO 静态残值',
  },
  {
    desc: 'M6959 共享装备回收：漏掉第二装饰槽（博物馆链验证）',
    file: 'ere/event/event-execution-common.js',
    find: '  for (const slot of [550, 551, 552]) {',
    replace: '  for (const slot of [550, 551]) {',
    tests: ['event-museum'],
    must_mention: '装饰2退回库存',
  },
  {
    desc: 'M6961 MUSEUM 反抗口上：反抗刻印 Lv3 错判为 Lv2',
    file: 'ere/event/event-museum.js',
    find: "        locals = '射精';\n\n        if (EraChara.get(a).talent.get(130)) {\n          await era.printAndWait(\n            `稍微一碰就会喷出母乳的${chara_name(a)}的乳首也被变换、从勃起的尖端喷出了水…`,\n          );\n          locals += '喷乳';\n        }\n\n        if (\n          EraChara.get(target).mark.get(3) === 3 &&",
    replace:
      "        locals = '射精';\n\n        if (EraChara.get(a).talent.get(130)) {\n          await era.printAndWait(\n            `稍微一碰就会喷出母乳的${chara_name(a)}的乳首也被变换、从勃起的尖端喷出了水…`,\n          );\n          locals += '喷乳';\n        }\n\n        if (\n          EraChara.get(target).mark.get(3) === 2 &&",
    tests: ['event-museum'],
    must_mention: '反抗刻印 3 与反抗素质进入叛逆口上',
  },
  {
    desc: 'M6962 MUSEUM 金属像：漏加装饰品总数',
    file: 'ere/event/event-museum.js',
    find: '  } else if (result === 7) {\n    era_flag.exhibit_count += 1;',
    replace:
      '  } else if (era_tflag.get(500) === 7) {\n    era_flag.exhibit_count += 0;',
    tests: ['event-museum'],
    must_mention: '金属像分支增加装饰品总数',
  },
  {
    desc: 'M7928 SABBATH：CFLAG:1（调教状态）检查条件改成恒假，非调教态角色也能触发',
    file: 'ere/event/event-sabbath.js',
    find: '  if (cflag(cid, 1) !== 0) {',
    replace: '  if (cflag(cid, 1) === 999) {',
    tests: ['event-sabbath'],
    must_mention: '非调教状态',
  },
  {
    desc: 'M7929 SABBATH：满月日期窗口右端多放一天（16 日也算满月）',
    file: 'ere/event/event-sabbath.js',
    find: '  if (era_flag.date <= 14 || era_flag.date >= 16) {',
    replace: '  if (era_flag.date <= 14 || era_flag.date >= 17) {',
    tests: ['event-sabbath'],
    must_mention: '非满月',
  },
  {
    desc: 'M7930 SABBATH_DAY：信仰值门槛 40 误写成 4',
    file: 'ere/event/event-sabbath.js',
    find: '  if (cflag(cid, 152) < 40) {',
    replace: '  if (cflag(cid, 152) < 4) {',
    tests: ['event-sabbath'],
    must_mention: '信仰值不足 40',
  },
  {
    desc: 'M7931 EVENT_CHARA_LEAVE：清空上次调教对象引用的条件被拆（FLAG:1 恒不清）',
    file: 'ere/event/event-chara-leave.js',
    find: '  if (era_flag.last_train_target === cid) {',
    replace: '  if (era_flag.last_train_target === -cid) {',
    tests: ['event-chara-leave'],
    must_mention: '清空上次调教对象',
  },
  {
    desc: 'M7932 EVENT_CHARA_RETURN：ST_UP 补级次数少算一级',
    file: 'ere/event/event-chara-leave.js',
    find: '    const times = setlv - level;',
    replace: '    const times = setlv - level - 1;',
    tests: ['event-chara-leave'],
    must_mention: '差 3 级，ST_UP 补足 3 次',
  },
  {
    desc: 'M7933 EVENT_CHARA_RETURN：身体数据生成存根检查条件取反',
    file: 'ere/event/event-chara-leave.js',
    find: '  if (EraChara.get(cid).cflag.get(451) === 0) {',
    replace: '  if (EraChara.get(cid).cflag.get(451) === 1) {',
    tests: ['event-chara-leave'],
    must_mention:
      'EVENT_CHARA_RETURN：身体数据未生成（CFLAG:451==0）时调真身生成（#385）',
  },
  {
    desc: 'M7934 APHRODISIAC_ADDICT：7 日一次的残留度衰减改成 8 日一次',
    file: 'ere/event/event-addict.js',
    find: '  if ((era_flag.day_count + 1) % 7 === 0) {',
    replace: '  if ((era_flag.day_count + 1) % 8 === 0) {',
    tests: ['event-addict'],
    must_mention: '第 7 日残留度 -1',
  },
  {
    desc: 'M7935 APHRODISIAC_ADDICT：媚药中毒取得普通门槛 12 误写成 13',
    file: 'ere/event/event-addict.js',
    find: `    ((talent(cid, 86) === 0 && cflag(cid, 31) >= 12) ||\n      (talent(cid, 72) && cflag(cid, 31) >= 9)) &&`,
    replace: `    ((talent(cid, 86) === 0 && cflag(cid, 31) >= 13) ||\n      (talent(cid, 72) && cflag(cid, 31) >= 9)) &&`,
    tests: ['event-addict'],
    must_mention: '取得媚药中毒——普通门槛 12',
  },
  {
    desc: 'M7936 PRECIPITATE_WITHDRAWAL：侵攻中无媚药退出分支条件改判 CFLAG:1 == 3',
    file: 'ere/event/event-addict.js',
    find: '  // 侵攻中角色：无媚药可用，独自捱过症状后退出本轮\n  if (cflag(cid, 1) === 2) {',
    replace:
      '  // 侵攻中角色：无媚药可用，独自捱过症状后退出本轮\n  if (cflag(cid, 1) === 3) {',
    tests: ['event-addict'],
    must_mention: '侵攻中角色（无媚药）独自捱过',
  },
  {
    desc: 'M7937 CHECK_SPECIALSKIL：cid 在场条件取反（不在场的反而放行）',
    file: 'ere/system/train/get-specialtalent.js',
    find: '  if (!era.getAddedCharacters().includes(cid)) {',
    replace: '  if (era.getAddedCharacters().includes(cid)) {',
    tests: ['event-get-specialtalent'],
    must_mention: 'cid 不在已加入角色列表时直接跳过',
  },
  {
    desc: 'M7938 CHECK_SPECIALSKIL：TALENT:9（崩坏）检查条件被拆（崩坏角色也跑 STEP1/STEP2）',
    file: 'ere/system/train/get-specialtalent.js',
    find: '  if (talent(cid, 9)) {',
    replace: '  if (false && talent(cid, 9)) {',
    tests: ['event-get-specialtalent'],
    must_mention: 'TALENT:9（崩坏）时只跑体变检查',
  },
  {
    desc: 'M7939 step1：顺从 Lv5 达成门槛 CFLAG:2>=2000 误写成 2001',
    file: 'ere/system/train/get-specialtalent.js',
    find: '    cflag(cid, 2) >= 2000 &&\n    cflag(cid, 0) < 2 &&',
    replace: '    cflag(cid, 2) >= 2001 &&\n    cflag(cid, 0) < 2 &&',
    tests: ['event-get-specialtalent'],
    must_mention: '且未助手化时顺从达 Lv5',
  },
  {
    desc: 'M7940 semen_liking：已持有喜欢精液的早退检查条件被拆（重复触发）',
    file: 'ere/system/train/get-specialtalent.js',
    find: '  if (talent(cid, 47) !== 0) {',
    replace: '  if (talent(cid, 47) === 0) {',
    tests: ['event-get-specialtalent'],
    must_mention: '已持有喜欢精液时不重复触发',
  },
  {
    desc: 'M7941 forced_semen_liking：TFLAG:110/seiin 双门条件被拆成恒真',
    file: 'ere/system/train/get-specialtalent.js',
    find: '  if (!seiin || !era_tflag.get(110) || talent(cid, 47) !== 0) {',
    replace: '  if (false) {',
    tests: ['event-get-specialtalent'],
    must_mention: 'TFLAG:110 为假时跳过',
  },

  // —— #404（N20）结局链：四条角色线状态机 + 65 个 end<n> 数据表 + 演出 ——
  {
    desc: 'M8196 endcheck_square 起步档：好感门槛 2000 误写成 2001',
    file: 'ere/system/ending/endcheck.js',
    find: '  const love = talent(85) === 1;\n  if (love && cflag(2) >= 2000 && stage < 10) {\n    era_exflag.route_22 = 10; // 起步',
    replace:
      '  const love = talent(85) === 1;\n  if (love && cflag(2) >= 2001 && stage < 10) {\n    era_exflag.route_22 = 10; // 起步',
    tests: ['page-ending'],
    must_mention: '恋慕阶梯',
  },
  {
    desc: 'M8197 endcheck_square 30→40 档：ABL 攻+敏门槛 14 误写成 15',
    file: 'ere/system/ending/endcheck.js',
    find: `    if (
      love &&
      EraChara.get(cid).abl.get(10) + EraChara.get(cid).abl.get(16) >= 14
    ) {
      era_exflag.route_22 = 40;`,
    replace: `    if (
      love &&
      EraChara.get(cid).abl.get(10) + EraChara.get(cid).abl.get(16) >= 15
    ) {
      era_exflag.route_22 = 40;`,
    tests: ['page-ending'],
    must_mention: '恋慕阶梯',
  },
  {
    desc: 'M8198 endcheck_square 300 档：RAND:5 命中条件 === 0 改成 === 1',
    file: 'ere/system/ending/endcheck.js',
    find: `    if (rand(5) === 0) {
      era_exflag.route_22 = era_exflag.route_22 + 10;`,
    replace: `    if (rand(5) === 1) {
      era_exflag.route_22 = era_exflag.route_22 + 10;`,
    tests: ['page-ending'],
    must_mention: '恋慕阶梯',
  },
  {
    desc: 'M8199 endcheck_square 40→50 档：计数器门槛 10 误写成 11',
    file: 'ere/system/ending/endcheck.js',
    find: '  } else if (stage >= 40 && stage < 50) {\n    if (love && cflag(515) >= 10) {\n      era_exflag.route_22 = 50;',
    replace:
      '  } else if (stage >= 40 && stage < 50) {\n    if (love && cflag(515) >= 11) {\n      era_exflag.route_22 = 50;',
    tests: ['page-ending'],
    must_mention: '恋慕阶梯',
  },
  {
    desc: 'M8200 endcheck_square 淫乱互换重置：300-310 区间上界改成 311',
    file: 'ere/system/ending/endcheck.js',
    find: '      (era_exflag.route_22 >= 300 && era_exflag.route_22 <= 310))',
    replace:
      '      (era_exflag.route_22 >= 300 && era_exflag.route_22 <= 311))',
    tests: ['page-ending'],
    must_mention: '素质互换重置',
  },
  {
    desc: 'M8201 endcheck_spade 乳业收入：门槛 151 误写成 152',
    file: 'ere/system/ending/endcheck.js',
    find: '  if (era_exflag.route_21 >= 151) {',
    replace: '  if (era_exflag.route_21 >= 152) {',
    tests: ['page-ending'],
    must_mention: '151 档乳业收入',
  },
  {
    desc: 'M8202 endcheck_spade 乳业收入：档位基数 140 误写成 141',
    file: 'ere/system/ending/endcheck.js',
    find: '      Math.trunc((era_exflag.route_21 - 140) / 10) * (rand(200) + 200);',
    replace:
      '      Math.trunc((era_exflag.route_21 - 141) / 10) * (rand(200) + 200);',
    tests: ['page-ending'],
    must_mention: '151 档乳业收入',
  },
  {
    desc: 'M8203 endcheck_spade 乳业收入：RAND:200 的上界改 201',
    file: 'ere/system/ending/endcheck.js',
    find: '      Math.trunc((era_exflag.route_21 - 140) / 10) * (rand(200) + 200);',
    replace:
      '      Math.trunc((era_exflag.route_21 - 140) / 10) * (rand(201) + 200);',
    tests: ['page-ending'],
    must_mention: '151 档乳业收入',
  },
  {
    desc: 'M8204 endcheck_spade 淫乱 120-130 档：计数器门槛 2 误写成 3',
    file: 'ere/system/ending/endcheck.js',
    find: '    if (cflag(515) >= 2) {',
    replace: '    if (cflag(515) >= 3) {',
    tests: ['page-ending'],
    must_mention: '双阶梯表驱动',
  },
  {
    desc: 'M8205 endcheck_spade 淫乱 140 档：ABL:1 == 10 放宽成 >= 10（四条件合取被拆）',
    file: 'ere/system/ending/endcheck.js',
    find: '      EraChara.get(cid).abl.get(1) === 10 &&',
    replace: '      EraChara.get(cid).abl.get(1) >= 10 &&',
    tests: ['page-ending'],
    must_mention: 'ABL:1/17',
  },
  {
    desc: 'M8206 endcheck_spade 恋慕 300 档：310 误写成 311',
    file: 'ere/system/ending/endcheck.js',
    find: '    if (love && cflag(515) >= 10) {\n      era_exflag.route_21 = 310;',
    replace:
      '    if (love && cflag(515) >= 10) {\n      era_exflag.route_21 = 311;',
    tests: ['page-ending'],
    must_mention: '双阶梯表驱动',
  },
  {
    desc: 'M8207 endcheck_princess 初次会面：线值 10 误写成 11',
    file: 'ere/system/ending/endcheck.js',
    find: `  if (get_chara(35) > 0 && era_exflag.route_35 === 0) {
    era_exflag.route_35 = 10;`,
    replace: `  if (get_chara(35) > 0 && era_exflag.route_35 === 0) {
    era_exflag.route_35 = 11;`,
    tests: ['page-ending'],
    must_mention: '初会与两阶梯',
  },
  {
    desc: 'M8208 endcheck_princess 崩坏态：线值 -10 误写成 -20',
    file: 'ere/system/ending/endcheck.js',
    find: '      era_exflag.route_35 = -10; // 崩坏态：当天分派 END7_-1（Bad Ending 占位段）',
    replace:
      '      era_exflag.route_35 = -20; // 崩坏态：当天分派 END7_-1（Bad Ending 占位段）',
    tests: ['page-ending'],
    must_mention: 'MARK:1/2',
  },
  {
    desc: 'M8209 endcheck_princess 婚礼门槛：CFLAG:601 == 901 误写成 902',
    file: 'ere/system/ending/endcheck.js',
    find: '    if (cflag(601) === 901) {',
    replace: '    if (cflag(601) === 902) {',
    tests: ['page-ending'],
    must_mention: '初会与两阶梯',
  },
  {
    desc: 'M8210 endcheck_godness 110-120 档：好感上界 <= 5000 误写成 <= 5001',
    file: 'ere/system/ending/endcheck.js',
    find: '    if (lust && cflag(2) <= 5000 && cflag(515) >= 70) {',
    replace: '      if (lust && cflag(2) <= 5001 && cflag(515) >= 70) {',
    tests: ['page-ending'],
    must_mention: '淫乱阶梯',
  },
  {
    desc: 'M8211 endcheck_godness 120-130 档：好感门槛 8000 误写成 8001',
    file: 'ere/system/ending/endcheck.js',
    find: '    if (lust && cflag(2) >= 8000) {',
    replace: '      if (lust && cflag(2) >= 8001) {',
    tests: ['page-ending'],
    must_mention: '淫乱阶梯',
  },
  {
    desc: 'M8212 endcheck_godness 140-150 档：计数器门槛 150 误写成 151',
    file: 'ere/system/ending/endcheck.js',
    find: '    // （计数器 >= 150 且 DAY:1 >= 350 且葵希罗在场）\n    if (lust && cflag(515) >= 150) {',
    replace:
      '    // （计数器 >= 150 且 DAY:1 >= 350 且葵希罗在场）\n    if (lust && cflag(515) >= 151) {',
    tests: ['page-ending'],
    must_mention: '淫乱阶梯',
  },
  {
    desc: 'M8213 endcheck_godness 140 档：DAY:1（月份）门槛 350 误写成 351',
    file: 'ere/system/ending/endcheck.js',
    find: '      if (era_flag.month >= 350 && get_chara(34)) {',
    replace: '      if (era_flag.month >= 351 && get_chara(34)) {',
    tests: ['page-ending'],
    must_mention: '淫乱阶梯',
  },
  {
    desc: 'M8216 ending_3 领域征服置位：FLAG:87 = 1 误写成 0（防重复触发的条件态丢了）',
    file: 'ere/system/ending/ending-screen.js',
    find: `  era_flag.elf_realm_conquered = 1;
  await char_gift(1, rand);
  era_flag.elf_realm_conquered = 2;`,
    replace: `  era_flag.elf_realm_conquered = 0;
  await char_gift(1, rand);
  era_flag.elf_realm_conquered = 2;`,
    tests: ['page-ending'],
    must_mention: 'ending_3/4/5',
  },
  {
    desc: 'M8217 ENDING_3 献上对象：char_gift(1) 误写成 char_gift(5)（圣女→龙族公主）',
    file: 'ere/system/ending/ending-screen.js',
    find: `  era_flag.elf_realm_conquered = 1;
  await char_gift(1, rand);`,
    replace: `  era_flag.elf_realm_conquered = 1;
  await char_gift(5, rand);`,
    tests: ['page-ending'],
    must_mention: 'ending_3/4/5',
  },
  {
    desc: 'M8218 ending_n 的 ending_input 分档：2801 + 1000 误写成 + 2000（分档错位）',
    file: 'ere/system/ending/ending-screen.js',
    find: '  return await ending_input(era_exflag.first_run_deadline + 1000);',
    replace:
      '  return await ending_input(era_exflag.first_run_deadline + 2000);',
    tests: ['endcheck'],
    must_mention: 'ending_n',
  },
  {
    desc: 'M8219 ending_input CASE 1 的继续分支：收尾文本被改写',
    file: 'ere/system/ending/ending-screen.js',
    find: "        era.print('魔王的传说，还将继续......'); // PRINTW",
    replace: "        era.print('魔王的传说，还没有结束。'); // PRINTW",
    tests: ['endcheck'],
    must_mention: '继续分支可见',
  },
  {
    desc: 'M8220 char_gift 性格档位表：第 0 档 160（慈爱）误写成 161（自信家）',
    file: 'ere/system/ending/ending-screen.js',
    find: 'const CHAR_GIFT_PERSONAL = [160, 161, 162, 163, 164, 166, 172, 173];',
    replace:
      'const CHAR_GIFT_PERSONAL = [161, 161, 162, 163, 164, 166, 172, 173];',
    tests: ['page-ending'],
    must_mention: 'char_gift 自选路线',
  },
  {
    desc: 'M8221 char_gift 发色受理集漏掉第 10 色（上界 10 误写成 9）',
    file: 'ere/system/ending/ending-screen.js',
    find: "{ rule: '(?:10|11|[1-9])' }",
    replace: "{ rule: '(?:11|[1-9])' } // 变异：第 10 色被拒",
    tests: ['page-ending'],
    must_mention: 'char_gift 自选路线',
  },
  {
    desc: 'M8222 char_gift 随机贡品：RAND(1, 17) 的下界偏一格（1..16 → 2..17）',
    file: 'ere/system/ending/ending-screen.js',
    find: '      const rand_chara = rand(16) + 1;',
    replace: '      const rand_chara = rand(16) + 2;',
    tests: ['page-ending'],
    must_mention: 'char_gift 自选路线',
  },
  {
    desc: 'M8223 char_gift 决定键：RESULT == 100 误写成 99（决定键失效，重问）',
    file: 'ere/system/ending/ending-screen.js',
    find: '    if (result !== GIFT_DECIDE_KEY) {\n      continue; // ELSE / GOTO INPUT_LOOP_2',
    replace:
      '    if (result !== 99) {\n      continue; // ELSE / GOTO INPUT_LOOP_2',
    tests: ['page-ending'],
    must_mention: 'char_gift 自选路线',
  },
  {
    desc: 'M8224 char_gift 的 ARG 检查：THROW INVALID ARGUMENT 被拆（任意 ARG 放行）',
    file: 'ere/system/ending/ending-screen.js',
    find: `  const gift = CHAR_GIFT_TABLE[arg];
  if (gift === undefined) {`,
    replace: `  const gift = CHAR_GIFT_TABLE[arg] ?? CHAR_GIFT_TABLE[1];
  if (false) {`,
    tests: ['page-ending'],
    must_mention: 'INVALID ARGUMENT',
  },
  {
    desc: 'M8225 end10_55 的嘉德线推进：+5 误写成 +6',
    file: 'ere/system/ending/ending-screen.js',
    find: '  era_exflag.route_33 = era_exflag.route_33 + 5;',
    replace: '  era_exflag.route_33 = era_exflag.route_33 + 6;',
    tests: ['page-ending'],
    must_mention: 'end10_55',
  },
  {
    desc: 'M8226 结局段插值：%SAVESTR:MASTER% 不替换（原样输出）',
    file: 'ere/system/ending/ending-family.js',
    find: "  return text.split('%SAVESTR:MASTER%').join(chara_name(0));",
    replace: '  return text;',
    tests: ['page-ending'],
    must_mention: '插值',
  },
  {
    desc: 'M8227 finish 步：< 99 的检查放宽成 <= 99（99 时也抬档）',
    file: 'ere/system/ending/ending-family.js',
    find: '  if (era_exflag.first_run_deadline < 99) {',
    replace: '  if (era_exflag.first_run_deadline <= 99) {',
    tests: ['page-ending'],
    must_mention: 'finish 步',
  },
  {
    desc: 'M8229 cflag_between 条件：左闭 >= 改成右开 >（区间下界被排除）',
    file: 'ere/system/ending/ending-family.js',
    find: '    return value >= c && value < d;',
    replace: '    return value > c && value < d;',
    tests: ['page-ending'],
    must_mention: 'END10_12 分岔',
  },
  {
    desc: 'M8230 leave 步：PARTY_CHAR_DEL 的实参从 EX_FLAG:2803 改成 cid',
    file: 'ere/system/ending/ending-family.js',
    find: '  party_char_del(era_exflag.runaway_slave_id);',
    replace: '  party_char_del(cid);',
    tests: ['page-ending'],
    must_mention: 'leave 步',
  },
  {
    desc: 'M8231 rampage 步：金库损失倍率 0.8 误写成 0.7',
    file: 'ere/system/ending/ending-family.js',
    find: '  const after = Math.trunc(before * 0.8);',
    replace: '  const after = Math.trunc(before * 0.7);',
    tests: ['page-ending'],
    must_mention: 'rampage 步',
  },
  {
    desc: 'M8232 rampage 步：库存下限 30 误写成 31',
    file: 'ere/system/ending/ending-family.js',
    find: '    if (stock <= 30 && monster < 190) {',
    replace: '    if (stock <= 31 && monster < 190) {',
    tests: ['page-ending'],
    must_mention: 'rampage 步',
  },
  {
    desc: 'M8233 rampage 步：190 号以下才保底的检查改成 191',
    file: 'ere/system/ending/ending-family.js',
    find: '    if (stock <= 30 && monster < 190) {',
    replace: '    if (stock <= 30 && monster < 191) {',
    tests: ['page-ending'],
    must_mention: 'rampage 步',
  },
  {
    desc: 'M8234 rampage 步：怪物库存的 FOR 下界 100 误写成 101',
    file: 'ere/system/ending/ending-family.js',
    find: '  for (let monster = 100; monster < 200; monster += 1) {',
    replace: '  for (let monster = 101; monster < 200; monster += 1) {',
    tests: ['page-ending'],
    must_mention: 'rampage 步',
  },
  {
    desc: 'M8235 数据表 END7_1 首行文本：改写一个字（文本逐字对照）',
    file: 'ere/data/ending-scripts-const.js',
    find: "          '菲娅在床上迷糊的看着四周……似乎还没有对自己身上发生的事情有所认知……',",
    replace:
      "          '菲娅在床上迷糊的看着周围……似乎还没有对自己身上发生的事情有所认知……',",
    tests: ['page-ending'],
    must_mention: 'END7_1 的首行文本',
  },
  {
    desc: 'M8236 数据表 END10_12 的 after 条件：CFLAG 下界 3000 误写成 3001',
    file: 'ere/data/ending-scripts-const.js',
    find: "                    ['cflag_between', 33, 2, 3000, 5000],",
    replace: "                    ['cflag_between', 33, 2, 3001, 5000],",
    tests: ['page-ending'],
    must_mention: 'END10_12 分岔',
  },
  {
    desc: 'M8237 数据表 END10_54 的对齐步：CENTER 误写成 LEFT',
    file: 'ere/data/ending-scripts-const.js',
    find: "        ['align', 'center'],",
    replace: "        ['align', 'left'],",
    tests: ['page-ending'],
    must_mention: 'ALIGNMENT',
  },
  {
    desc: 'M8238 数据表 END14_1 的收尾：EX_FLAG:2814 += 1 误写成 += 2',
    file: 'ere/data/ending-scripts-const.js',
    find: `        ['w', '看来真正信任她的日子并不像%SAVESTR:MASTER%想象的那么遥远'],
        ['exflag', 2814, 1],`,
    replace: `        ['w', '看来真正信任她的日子并不像%SAVESTR:MASTER%想象的那么遥远'],
        ['exflag', 2814, 2],`,
    tests: ['page-ending'],
    must_mention: '效果表驱动：每段收尾',
  },

  // —— #404 返工：四条 ENDCHECK 阶梯的**档位区间边界** ——
  {
    desc: 'M8239 endcheck_square 起步门区间：stage < 10 误写成 < 11（10 档被起步门抢走）',
    file: 'ere/system/ending/endcheck.js',
    find: '  if (love && cflag(2) >= 2000 && stage < 10) {\n    era_exflag.route_22 = 10; // 起步',
    replace:
      '  if (love && cflag(2) >= 2000 && stage < 11) {\n    era_exflag.route_22 = 10; // 起步',
    tests: ['page-ending'],
    must_mention: 'endcheck_square 档位区间',
  },
  {
    desc: 'M8240 endcheck_square 10-20 档下界：stage >= 10 误写成 >= 11（10 落空）',
    file: 'ere/system/ending/endcheck.js',
    find: `  } else if (stage >= 10 && stage < 20) {
    if (love && cflag(2) >= 5000) {
      era_exflag.route_22 = 20;`,
    replace: `  } else if (stage >= 11 && stage < 20) {
    if (love && cflag(2) >= 5000) {
      era_exflag.route_22 = 20;`,
    tests: ['page-ending'],
    must_mention: 'endcheck_square 档位区间',
  },
  {
    desc: 'M8241 endcheck_square 20-30 档上界：stage < 30 误写成 < 31（30 被上一档抢走）',
    file: 'ere/system/ending/endcheck.js',
    find: `  } else if (stage >= 20 && stage < 30) {
    if (love && cflag(2) >= 10000) {
      era_exflag.route_22 = 30;`,
    replace: `  } else if (stage >= 20 && stage < 31) {
    if (love && cflag(2) >= 10000) {
      era_exflag.route_22 = 30;`,
    tests: ['page-ending'],
    must_mention: 'endcheck_square 档位区间',
  },
  {
    desc: 'M8242 endcheck_square 30-40 档下界：stage >= 30 误写成 >= 31（30 落空、计数器不清零）',
    file: 'ere/system/ending/endcheck.js',
    find: '  } else if (stage >= 30 && stage < 40) {\n    // SIF 只护住本档的跳档，计数器清零在下一行、分支内',
    replace:
      '  } else if (stage >= 31 && stage < 40) {\n    // SIF 只护住本档的跳档，计数器清零在下一行、分支内',
    tests: ['page-ending'],
    must_mention: 'endcheck_square 档位区间',
  },
  {
    desc: 'M8243 endcheck_square 80-90 档上界：stage < 90 误写成 < 91（90 被上一档抢走）',
    file: 'ere/system/ending/endcheck.js',
    find: `  } else if (stage >= 80 && stage < 90) {
    if (love && cflag(515) >= 150) {
      era_exflag.route_22 = 90;`,
    replace: `  } else if (stage >= 80 && stage < 91) {
    if (love && cflag(515) >= 150) {
      era_exflag.route_22 = 90;`,
    tests: ['page-ending'],
    must_mention: 'endcheck_square 档位区间',
  },
  {
    desc: 'M8244 endcheck_square 300 档：stage === 300 误写成 === 301（299 与 300 都不动）',
    file: 'ere/system/ending/endcheck.js',
    find: '  } else if (stage === 300) {\n    // 300 档：1/5 概率推进到 310（无门槛，计数器不动）。',
    replace:
      '  } else if (stage === 301) {\n    // 300 档：1/5 概率推进到 310（无门槛，计数器不动）。',
    tests: ['page-ending'],
    must_mention: 'endcheck_square 档位区间',
  },
  {
    desc: 'M8245 endcheck_spade 恋慕起步门：stage < 10 误写成 < 11',
    file: 'ere/system/ending/endcheck.js',
    find: '  if (love && cflag(2) >= 2000 && stage < 10) {\n    era_exflag.route_21 = 10; // 起步',
    replace:
      '  if (love && cflag(2) >= 2000 && stage < 11) {\n    era_exflag.route_21 = 10; // 起步',
    tests: ['page-ending'],
    must_mention: 'endcheck_spade 档位区间',
  },
  {
    desc: 'M8246 endcheck_spade 恋慕 40-50 档下界：stage >= 40 误写成 >= 41',
    file: 'ere/system/ending/endcheck.js',
    find: `  } else if (stage >= 40 && stage < 50) {
    if (love && cflag(515) >= 10) {
      era_exflag.route_21 = 50;`,
    replace: `  } else if (stage >= 41 && stage < 50) {
    if (love && cflag(515) >= 10) {
      era_exflag.route_21 = 50;`,
    tests: ['page-ending'],
    must_mention: 'endcheck_spade 档位区间',
  },
  {
    desc: 'M8247 endcheck_spade 恋慕 80-90 档上界：stage < 90 误写成 < 91',
    file: 'ere/system/ending/endcheck.js',
    find: `  } else if (stage >= 80 && stage < 90) {
    if (love && cflag(515) >= 150) {
      era_exflag.route_21 = 90;`,
    replace: `  } else if (stage >= 80 && stage < 91) {
    if (love && cflag(515) >= 150) {
      era_exflag.route_21 = 90;`,
    tests: ['page-ending'],
    must_mention: 'endcheck_spade 档位区间',
  },
  {
    desc: 'M8248 endcheck_spade 淫乱起步门：lust_stage < 10 误写成 < 11',
    file: 'ere/system/ending/endcheck.js',
    find: '  if (lust && cflag(2) >= 2000 && lust_stage < 10) {\n    era_exflag.route_21 = 110; // 起步 11',
    replace:
      '  if (lust && cflag(2) >= 2000 && lust_stage < 11) {\n    era_exflag.route_21 = 110; // 起步 11',
    tests: ['page-ending'],
    must_mention: 'endcheck_spade 档位区间',
  },
  {
    desc: 'M8249 endcheck_spade 淫乱 110-120 档下界：>= 110 误写成 >= 111（110 落空）',
    file: 'ere/system/ending/endcheck.js',
    find: `  } else if (lust_stage >= 110 && lust_stage < 120) {
    if (lust && cflag(2) >= 5000) {`,
    replace: `  } else if (lust_stage >= 111 && lust_stage < 120) {
    if (lust && cflag(2) >= 5000) {`,
    tests: ['page-ending'],
    must_mention: 'endcheck_spade 档位区间',
  },
  {
    desc: 'M8250 endcheck_spade 淫乱 120-130 档上界：< 130 误写成 < 131（130 被上一档抢走）',
    file: 'ere/system/ending/endcheck.js',
    find: '  } else if (lust_stage >= 120 && lust_stage < 130) {',
    replace: '  } else if (lust_stage >= 120 && lust_stage < 131) {',
    tests: ['page-ending'],
    must_mention: 'endcheck_spade 档位区间',
  },
  {
    desc: 'M8251 endcheck_spade 淫乱 190-200 档下界：>= 190 误写成 >= 191',
    file: 'ere/system/ending/endcheck.js',
    find: '  } else if (lust_stage >= 190 && lust_stage < 200) {',
    replace: '  } else if (lust_stage >= 191 && lust_stage < 200) {',
    tests: ['page-ending'],
    must_mention: 'endcheck_spade 档位区间',
  },
  {
    desc: 'M8252 endcheck_princess 初会门：route_35 === 0 误写成 === 1',
    file: 'ere/system/ending/endcheck.js',
    find: `  if (get_chara(35) > 0 && era_exflag.route_35 === 0) {
    era_exflag.route_35 = 10;`,
    replace: `  if (get_chara(35) > 0 && era_exflag.route_35 === 1) {
    era_exflag.route_35 = 10;`,
    tests: ['page-ending'],
    must_mention: 'endcheck_princess 档位区间',
  },
  {
    desc: 'M8253 endcheck_princess 恋慕重置下界：route >= 130 误写成 >= 131',
    file: 'ere/system/ending/endcheck.js',
    find: '  if (talent(85) === 1 && era_exflag.route_35 >= 130) {',
    replace: '  if (talent(85) === 1 && era_exflag.route_35 >= 131) {',
    tests: ['page-ending'],
    must_mention: 'endcheck_princess 档位区间',
  },
  {
    desc: 'M8254 endcheck_princess 淫乱重置上界：<= 130 误写成 <= 131',
    file: 'ere/system/ending/endcheck.js',
    find: `    era_exflag.route_35 >= 30 &&
    era_exflag.route_35 <= 130`,
    replace: `    era_exflag.route_35 >= 30 &&
    era_exflag.route_35 <= 131`,
    tests: ['page-ending'],
    must_mention: 'endcheck_princess 档位区间',
  },
  {
    desc: 'M8255 endcheck_princess 10-20 档下界：stage >= 10 误写成 >= 11',
    file: 'ere/system/ending/endcheck.js',
    find: '  if (stage >= 10 && stage < 20) {',
    replace: '  if (stage >= 11 && stage < 20) {',
    tests: ['page-ending'],
    must_mention: 'endcheck_princess 档位区间',
  },
  {
    desc: 'M8256 endcheck_princess 130-140 档下界：stage >= 130 误写成 >= 131',
    file: 'ere/system/ending/endcheck.js',
    find: `  } else if (stage >= 130 && stage < 140) {
    if (cflag(2) >= 2000) {`,
    replace: `  } else if (stage >= 131 && stage < 140) {
    if (cflag(2) >= 2000) {`,
    tests: ['page-ending'],
    must_mention: 'endcheck_princess 档位区间',
  },
  {
    desc: 'M8257 endcheck_princess 80-90 档上界：stage < 90 误写成 < 91',
    file: 'ere/system/ending/endcheck.js',
    find: `  } else if (stage >= 80 && stage < 90) {
    if (cflag(515) < 30) {`,
    replace: `  } else if (stage >= 80 && stage < 91) {
    if (cflag(515) < 30) {`,
    tests: ['page-ending'],
    must_mention: 'endcheck_princess 档位区间',
  },
  {
    desc: 'M8258 endcheck_princess 110-120 档上界：stage < 120 误写成 < 121',
    file: 'ere/system/ending/endcheck.js',
    find: `  } else if (stage >= 110 && stage < 120) {
    if (cflag(515) < 150) {`,
    replace: `  } else if (stage >= 110 && stage < 121) {
    if (cflag(515) < 150) {`,
    tests: ['page-ending'],
    must_mention: 'endcheck_princess 档位区间',
  },
  {
    desc: 'M8259 endcheck_princess 180-190 档下界：stage >= 180 误写成 >= 181',
    file: 'ere/system/ending/endcheck.js',
    find: `  } else if (stage >= 180 && stage < 190) {
    if (cflag(515) < 30) {`,
    replace: `  } else if (stage >= 181 && stage < 190) {
    if (cflag(515) < 30) {`,
    tests: ['page-ending'],
    must_mention: 'endcheck_princess 档位区间',
  },
  {
    desc: 'M8260 endcheck_princess 210-220 档上界：stage < 220 误写成 < 221',
    file: 'ere/system/ending/endcheck.js',
    find: `  } else if (stage >= 210 && stage < 220) {
    if (cflag(515) < 150) {`,
    replace: `  } else if (stage >= 210 && stage < 221) {
    if (cflag(515) < 150) {`,
    tests: ['page-ending'],
    must_mention: 'endcheck_princess 档位区间',
  },
  {
    desc: 'M8261 endcheck_godness 起步门：stage < 10 误写成 < 11',
    file: 'ere/system/ending/endcheck.js',
    find: '  if (lust && cflag(2) >= 2000 && stage < 10) {\n    era_exflag.route_33 = 110; // 起步 11',
    replace:
      '  if (lust && cflag(2) >= 2000 && stage < 11) {\n    era_exflag.route_33 = 110; // 起步 11',
    tests: ['page-ending'],
    must_mention: 'endcheck_godness 档位区间',
  },
  {
    desc: 'M8262 endcheck_godness 110-120 档下界：stage >= 110 误写成 >= 111',
    file: 'ere/system/ending/endcheck.js',
    find: '  } else if (stage >= 110 && stage < 120) {\n    // （门槛：好感 <= 5000 且计数器 >= 70；本档起计数器无条件累加）',
    replace:
      '  } else if (stage >= 111 && stage < 120) {\n    // （门槛：好感 <= 5000 且计数器 >= 70；本档起计数器无条件累加）',
    tests: ['page-ending'],
    must_mention: 'endcheck_godness 档位区间',
  },
  {
    desc: 'M8263 endcheck_godness 120-130 档上界：stage < 130 误写成 < 131',
    file: 'ere/system/ending/endcheck.js',
    find: '  } else if (stage >= 110 && stage < 130) {',
    replace: '  } else if (stage >= 110 && stage < 131) {',
    tests: ['page-ending'],
    must_mention: 'endcheck_godness 档位区间',
  },
  {
    desc: 'M8264 endcheck_godness 170-180 档下界：stage >= 170 误写成 >= 171',
    file: 'ere/system/ending/endcheck.js',
    find: '  } else if (stage >= 170 && stage < 180) {\n    if (lust && cflag(515) >= 220) {',
    replace:
      '  } else if (stage >= 171 && stage < 180) {\n    if (lust && cflag(515) >= 220) {',
    tests: ['page-ending'],
    must_mention: 'endcheck_godness 档位区间',
  },
  {
    desc: 'M8265 endcheck_godness 180-190 档上界：stage < 190 误写成 < 191',
    file: 'ere/system/ending/endcheck.js',
    find: '  } else if (stage >= 180 && stage < 190) {\n    if (lust && cflag(515) >= 250) {',
    replace:
      '  } else if (stage >= 180 && stage < 191) {\n    if (lust && cflag(515) >= 250) {',
    tests: ['page-ending'],
    must_mention: 'endcheck_godness 档位区间',
  },
  {
    desc: 'M8266 endcheck_godness 淫乱重置 [30,100] 下界：>= 30 误写成 >= 31',
    file: 'ere/system/ending/endcheck.js',
    find: '    ((era_exflag.route_33 >= 30 && era_exflag.route_33 <= 100) ||',
    replace:
      '    ((era_exflag.route_33 >= 31 && era_exflag.route_33 <= 100) ||',
    tests: ['page-ending'],
    must_mention: 'endcheck_godness 档位区间',
  },
  {
    desc: 'M8267 endcheck_godness 淫乱重置 [300,310] 上界：<= 310 误写成 <= 311',
    file: 'ere/system/ending/endcheck.js',
    find: '      (era_exflag.route_33 >= 300 && era_exflag.route_33 <= 310))',
    replace:
      '      (era_exflag.route_33 >= 300 && era_exflag.route_33 <= 311))',
    tests: ['page-ending'],
    must_mention: 'endcheck_godness 档位区间',
  },

  // —— #404 返工（rebase 后）：char_gift 的种族年龄支接 RACE_AGE_GENERATE 真身 ——
  {
    desc: 'M8268 char_gift 种族年龄：落值槽位改成入参槽（CFLAG:452 → 451）',
    file: 'ere/system/ending/ending-screen.js',
    find: '      EraChara.get(a).cflag.set(\n        452,\n        race_age_generate(',
    replace:
      '      EraChara.get(a).cflag.set(\n        451,\n        race_age_generate(',
    tests: ['page-ending'],
    must_mention: '种族年龄支',
  },
  {
    desc: 'M8269 char_gift 种族年龄：入参取错槽（CFLAG:A:451 → 452）',
    file: 'ere/system/ending/ending-screen.js',
    find: '      EraChara.get(a).cflag.set(\n        452,\n        race_age_generate(\n          EraChara.get(a).cflag.get(451),',
    replace:
      '      EraChara.get(a).cflag.set(\n        452,\n        race_age_generate(\n          EraChara.get(a).cflag.get(452),',
    tests: ['page-ending'],
    must_mention: '种族年龄支',
  },
  {
    desc: 'M8270 char_gift 种族年龄：种族编号写死成 1（不读 TALENT:314）',
    file: 'ere/system/ending/ending-screen.js',
    find: `          EraChara.get(a).talent.get(314),
          rand,`,
    replace: `          1,
          rand,`,
    tests: ['page-ending'],
    must_mention: '种族年龄支',
  },
  {
    desc: 'M8271 char_gift 种族年龄：FLAG:5 的检查位 12 误写成位 14（位 12 不再触发）',
    file: 'ere/system/ending/ending-screen.js',
    find: `    if (
      (settings & SETTING_MASK.SHOW_AGE) !== 0 ||
      (settings & SETTING_MASK.RACE_AGE) !== 0
    ) {`,
    replace: `    if (
      (settings & SETTING_MASK.SHOW_HUMAN_AGE) !== 0 ||
      (settings & SETTING_MASK.RACE_AGE) !== 0
    ) {`,
    tests: ['page-ending'],
    must_mention: '种族年龄支',
  },
  {
    desc: 'M8272 char_gift 种族年龄：丢掉随机源透传（race_age_generate 落到真随机）',
    file: 'ere/system/ending/ending-screen.js',
    find: '          EraChara.get(a).talent.get(314),\n          rand,\n        ),\n      );',
    replace: '          EraChara.get(a).talent.get(314),\n        ),\n      );',
    tests: ['page-ending'],
    must_mention:
      'char_gift 的种族年龄支：FLAG:5 位 12/13 为真时把 race_age_generate 的返回值写进 CFLAG:452',
  },
  {
    desc: 'M8273 char_gift 种族年龄：实参顺序颠倒（人类年龄 ↔ 种族编号）',
    file: 'ere/system/ending/ending-screen.js',
    find: '      EraChara.get(a).cflag.set(\n        452,\n        race_age_generate(\n          EraChara.get(a).cflag.get(451),\n          EraChara.get(a).talent.get(314),',
    replace:
      '      EraChara.get(a).cflag.set(\n        452,\n        race_age_generate(\n          EraChara.get(a).talent.get(314),\n          EraChara.get(a).cflag.get(451),',
    tests: ['page-ending'],
    must_mention: '种族年龄支',
  },
  // —— #400（N16）日循环全路径：素质变化三事件 ——
  {
    desc: 'M8441 FUTA_F 接受支：不清【肉芽诅咒】（TALENT:326 该清而不清）',
    file: 'ere/event/event-nextday.js',
    find: '\n    EraChara.get(cid).talent.set(326, 0);\n    EraChara.get(cid).talent.set(121, 1);',
    replace: '      EraChara.get(cid).talent.set(121,  1);',
    tests: ['event-nextday'],
    must_mention: '【肉芽诅咒】清零',
  },
  {
    desc: 'M8442 FUTA_F 接受支：不给【扶她】（TALENT:121 该给而不给）',
    file: 'ere/event/event-nextday.js',
    find: '\n    EraChara.get(cid).talent.set(121, 1);\n    EraChara.get(cid).talent.set(1, 1);',
    replace: '      EraChara.get(cid).talent.set(1,  1);',
    tests: ['event-nextday'],
    must_mention: '获得【扶她】',
  },
  {
    desc: 'M8443 FUTA_F 拒绝支：不清【肉芽诅咒】（选 [1] 后 326 该清而不清）',
    file: 'ere/event/event-nextday.js',
    find: '\n    era.print(`${name}失去了【${talent_name(326)}】。`);\n    EraChara.get(cid).talent.set(326, 0);',
    replace: '    era.print(`${name}失去了【${talent_name(326)}】。`);',
    tests: ['event-nextday'],
    must_mention: '【肉芽诅咒】清零',
  },
  // M8444（FUTA_F 非法输入不再回到 INPUT 循环）随 #572 的按钮化删除：
  // 白名单＝本轮按钮（0/1），越界输入进不了函数，这条保底处理支结构性不可达、
  // 变异不再可观测；对应的行为检查换成 M12004（选项退回纯文本即红）。
  {
    desc: 'M8445 MORASI：【漏尿癖】写成 0（该给 1）',
    file: 'ere/event/event-nextday.js',
    find: '  EraChara.get(cid).talent.set(57, 1);\n  await era.waitAnyKey();',
    replace:
      '  EraChara.get(cid).talent.set(57, 0);\n  await era.waitAnyKey();',
    tests: ['event-nextday'],
    must_mention: '尿床',
  },
  {
    desc: 'M8446 YOUJI：【幼儿退行】写成 0（该给 1）',
    file: 'ere/event/event-nextday.js',
    find: '  EraChara.get(cid).talent.set(131, 1);',
    replace: '  EraChara.get(cid).talent.set(131, 0);',
    tests: ['event-nextday'],
    must_mention: '获得【幼儿退行】',
  },
  {
    desc: 'M8447 YOUJI 清理表：漏掉【调合知识】（55）一项',
    file: 'ere/event/event-nextday.js',
    find: `const YOUJI_CLEARED_TALENTS = [
  20, 21, 22, 24, 26, 27, 30, 32, 34, 35, 37, 55, 93,
];`,
    replace: `const YOUJI_CLEARED_TALENTS = [
  20, 21, 22, 24, 26, 27, 30, 32, 34, 35, 37, 93,
];`,
    tests: ['event-nextday'],
    must_mention: '素质 55 应被清零',
  },
  {
    desc: 'M8448 YOUJI 清理表：把 13 项之外的【接受快感】（70）也清了（表多一项）',
    file: 'ere/event/event-nextday.js',
    find: `const YOUJI_CLEARED_TALENTS = [
  20, 21, 22, 24, 26, 27, 30, 32, 34, 35, 37, 55, 93,
];`,
    replace: `const YOUJI_CLEARED_TALENTS = [
  20, 21, 22, 24, 26, 27, 30, 32, 34, 35, 37, 55, 70, 93,
];`,
    tests: ['event-nextday'],
    must_mention: '表外素质不得被清',
  },
  {
    desc: 'M8449 YOUJI：【漏尿癖】的检查取反（已持有也重写并播报）',
    file: 'ere/event/event-nextday.js',
    find: '  if (!(EraChara.get(cid).talent.get(57) || 0)) {\n    EraChara.get(cid).talent.set(57, 1);',
    replace:
      '  if (EraChara.get(cid).talent.get(57) || 0) {\n    EraChara.get(cid).talent.set(57, 1);',
    tests: ['event-nextday'],
    must_mention: '已持有【漏尿癖】时不重复给也不播报',
  },
  {
    desc: 'M8450 YOUJI：【反抗刻印】清零写成 1（MARK:3 = 0 的目标）',
    file: 'ere/event/event-nextday.js',
    find: '\n\n  EraChara.get(cid).mark.set(3, 0);',
    replace: '  EraChara.get(cid).mark.set(3,  1);',
    tests: ['event-nextday'],
    must_mention: '【反抗刻印】清零',
  },
  {
    desc: 'M8451 NEXTDAY 接入：放尿经验门槛 15 抬到 16（幼稚支不再触发）',
    file: 'ere/event/event-nextday.js',
    find: '        EraChara.get(cid).talent.get(132) &&\n        (EraChara.get(cid).exp.get(31) || 0) >= 15',
    replace:
      '        EraChara.get(cid).talent.get(132) &&\n        (EraChara.get(cid).exp.get(31) || 0) >= 16',
    tests: ['event-nextday'],
    must_mention: '素质变化三事件接入',
  },
  // —— #400（N16）event-nextday.js 全路径：魔族化 ——
  {
    desc: 'M8452 MAZOKU：【魂缚】的早退检查去掉（被缚者也改造）',
    file: 'ere/event/event-nextday.js',
    find: '  if (EraChara.get(cid).talent.get(274)) {\n    return; // SIF TALENT:魂缚 / RETURN\n  }',
    replace: '  // 变异：去掉魂缚检查',
    tests: ['event-nextday'],
    must_mention: '持有【魂缚】时不改造也不播报',
  },
  {
    desc: 'M8453 MAZOKU：原种族写成了改造后的种族（321 该取改造前的 314）',
    file: 'ere/event/event-nextday.js',
    find: '\n  EraChara.get(cid).talent.set(321, EraChara.get(cid).talent.get(314) || 0);',
    replace: '  EraChara.get(cid).talent.set(321,  9);',
    tests: ['event-nextday'],
    must_mention: '原种族 = 改造前的种族',
  },
  {
    desc: 'M8454 MAZOKU：欲望门槛 3 抬到 4（3 档误落小恶魔支）',
    file: 'ere/event/event-nextday.js',
    find: '  if ((EraChara.get(cid).abl.get(11) || 0) >= 3) {',
    replace: '  if ((EraChara.get(cid).abl.get(11) || 0) >= 4) {',
    tests: ['event-nextday'],
    must_mention: '的现种族',
  },
  {
    desc: 'M8455 MAZOKU：【淫乱】的选择取反（魅魔 ↔ 小恶魔）',
    file: 'ere/event/event-nextday.js',
    find: '    const race = EraChara.get(cid).talent.get(76) ? 152 : 132;',
    replace: '    const race = EraChara.get(cid).talent.get(76) ? 132 : 152;',
    tests: ['event-nextday'],
    must_mention: '的现种族',
  },
  {
    desc: 'M8456 MAZOKU：低欲望支的现种族 140 改成 141（表外种族）',
    file: 'ere/event/event-nextday.js',
    find: '\n    EraChara.get(cid).talent.set(322, 140); // インプ',
    replace: '    EraChara.get(cid).talent.set(322,  141); // インプ',
    tests: ['event-nextday'],
    must_mention: '的现种族',
  },
  {
    desc: 'M8457 MAZOKU：高欲望支的【诱惑】（481）写成了【混乱】（482）',
    file: 'ere/event/event-nextday.js',
    find: '\n    EraChara.get(cid).talent.set(481, 1);',
    replace: '    EraChara.get(cid).talent.set(482, 1);',
    tests: ['event-nextday'],
    must_mention: '诱惑',
  },
  // —— #400（N16）event-nextday.js 全路径：维持费 / 偶尔归来 ——
  {
    desc: 'M8458 RUNNING_COST：天数档 >31 抬成 >30（第 31 日提前加算）',
    file: 'ere/event/event-nextday.js',
    find: '  if (era_flag.day_count > 31) cost += 1000;',
    replace: '  if (era_flag.day_count > 30) cost += 1000;',
    tests: ['event-nextday'],
    must_mention: '天数三档边界',
  },
  {
    desc: 'M8459 RUNNING_COST：天数档 >51 抬成 >50（第 51 日提前加算）',
    file: 'ere/event/event-nextday.js',
    find: '  if (era_flag.day_count > 51) cost += 2000;',
    replace: '  if (era_flag.day_count > 50) cost += 2000;',
    tests: ['event-nextday'],
    must_mention: '天数三档边界',
  },
  {
    desc: 'M8460 RUNNING_COST 设施表：浴室的 500 改成 300',
    file: 'ere/event/event-nextday.js',
    find: `  [32, 500], // 浴室を拡張`,
    replace: `  [32, 300], // 浴室を拡張`,
    tests: ['event-nextday'],
    must_mention: '六位设施额',
  },
  {
    desc: 'M8461 RUNNING_COST：警备员的位 64 写成 32（与浴室位相撞）',
    file: 'ere/event/event-nextday.js',
    find: '  if (facilities & 64) cost += (era_flag.facility_headcount || 0) * 500;',
    replace:
      '  if (facilities & 32) cost += (era_flag.facility_headcount || 0) * 500;',
    tests: ['event-nextday'],
    must_mention: '六位设施额',
  },
  {
    desc: 'M8464 RUNNING_COST 生活费：EXTRA 档（FLAG:5==4）按 200 算（档位串了）',
    file: 'ere/event/event-nextday.js',
    find: '  else if (difficulty === 4)',
    replace: '  else if (difficulty === 3)',
    tests: ['event-nextday'],
    must_mention: '难度档 × 天数的表驱动',
  },
  {
    desc: 'M8465 RUNNING_COST：MASTER 折扣卷 -100 改成 -200',
    file: 'ere/event/event-nextday.js',
    find: '  cost -= 100; // MASTER の分は無料or割引',
    replace: '  cost -= 200; // MASTER の分は無料or割引',
    tests: ['event-nextday'],
    must_mention: '难度档 × 天数的表驱动',
  },
  {
    desc: 'M8466 RUNNING_COST：EASY 倍率 0.80 改成 0.90',
    file: 'ere/event/event-nextday.js',
    find: '    cost = times(cost, 0.8);',
    replace: '    cost = times(cost, 0.9);',
    tests: ['event-nextday'],
    must_mention: '难度档 × 天数的表驱动',
  },
  {
    desc: 'M8467 RUNNING_COST：HARD 的 41–60 日档 2.00 改成 3.00',
    file: 'ere/event/event-nextday.js',
    find: `    else if (era_flag.day_count <= 60) cost = times(cost, 2.0);`,
    replace: `    else if (era_flag.day_count <= 60) cost = times(cost, 3.0);`,
    tests: ['event-nextday'],
    must_mention: '难度档 × 天数的表驱动',
  },
  {
    desc: 'M8468 RUNNING_COST 发生门槛：NORMAL 以上从第 11 日起（抬一天）',
    file: 'ere/event/event-nextday.js',
    find: `      (difficulty >= 2 && era_flag.day_count >= 10);`,
    replace: `      (difficulty >= 2 && era_flag.day_count >= 11);`,
    tests: ['event-nextday'],
    must_mention: '天数三档边界',
  },
  {
    desc: 'M8469 RUNNING_COST 发生门槛：EASY 从第 21 日起（抬一天）',
    file: 'ere/event/event-nextday.js',
    find: `      (difficulty === 1 && era_flag.day_count >= 20) ||`,
    replace: `      (difficulty === 1 && era_flag.day_count >= 21) ||`,
    tests: ['event-nextday'],
    must_mention: '天数三档边界',
  },
  {
    desc: 'M8470 RUNNING_COST：TIMES 的截断改成四舍五入（Math.floor → Math.round；#792 起实现移到 ere/utils/numeric.js）',
    file: 'ere/utils/numeric.js',
    find: '  return Math.floor(value * multiplier);',
    replace: '  return Math.round(value * multiplier); // 变异：截断改四舍五入',
    tests: ['event-nextday'],
    must_mention: '两把梯子',
  },
  {
    desc: 'M8471 RUNNING_COST：最高难度档（FLAG:5 == 9）也参与扣款',
    file: 'ere/event/event-nextday.js',
    find: `  if (difficulty !== 9) {
    const due =`,
    replace: `  {
    const due =`,
    tests: ['event-nextday'],
    must_mention: '最高难度档',
  },
  {
    desc: 'M8472 偶尔归来：体力复位写成 MAXBASE:0 / 5（十分之一改成五分之一）',
    file: 'ere/event/event-nextday.js',
    find: '      EraChara.get(cid).base.set(\n        0,\n        Math.floor((EraChara.get(cid).maxbase.get(0) || 0) / 10),\n      );',
    replace:
      '      EraChara.get(cid).base.set(\n        0,\n        Math.floor((EraChara.get(cid).maxbase.get(0) || 0) / 5),\n      );',
    tests: ['event-nextday'],
    must_mention: '体力 = MAXBASE:0 / 10',
  },
  {
    desc: 'M8473 偶尔归来：气力错取 MAXBASE:0（该取 MAXBASE:1）',
    file: 'ere/event/event-nextday.js',
    find: '\n      EraChara.get(cid).base.set(1, EraChara.get(cid).maxbase.get(1) || 0);',
    replace:
      '      EraChara.get(cid).base.set(1,  EraChara.get(cid).maxbase.get(0) || 0);',
    tests: ['event-nextday'],
    must_mention: '气力 = MAXBASE:1',
  },
  {
    desc: 'M8474 偶尔归来：0 号位（魔王）不再跳过',
    file: 'ere/event/event-nextday.js',
    find: '    if (cid === 0) {\n      continue; // 主人公は判定から省く\n    }',
    replace: `    // 变异：魔王也参与判定`,
    tests: ['event-nextday'],
    must_mention: '魔王不参与判定',
  },
  {
    desc: 'M8475 偶尔归来：多人死亡时全部复位（丢掉「一度に一人ずつ」）',
    file: 'ere/event/event-nextday.js',
    find: '      await era.waitAnyKey(); // WAIT\n      return 1; // 一度に帰ってくるのは一人ずつ',
    replace:
      '      await era.waitAnyKey(); // WAIT\n      // 变异：不早退，继续扫下一个',
    tests: ['event-nextday'],
    must_mention: '一次只回一人',
  },
  // —— #400（N16）event-nextday.js 全路径：魔王候补确定与魔王替换 ——
  {
    desc: 'M8477 MAOU_KOUHO：第一个候补即收手（条件改成先到先得）',
    file: 'ere/event/event-nextday.js',
    find: '    if (EraChara.get(cid).ex_talent.get(3)) {\n      temp = cid;\n    }',
    replace:
      '    if (EraChara.get(cid).ex_talent.get(3)) {\n      temp = cid;\n      break; // 变异：先到先得\n    }',
    tests: ['event-nextday'],
    must_mention: '最后一名持有 EX_TALENT:3',
  },
  {
    desc: 'M8478 MAOU_TENSHIN 直接继位支：潜力转移 1/3 改成 1/2',
    file: 'ere/event/event-nextday.js',
    find: '    EraChara.get(candidate).maxbase.add(\n      0,\n      Math.floor((EraChara.get(0).maxbase.get(0) || 0) / 3),\n    );',
    replace:
      '    EraChara.get(candidate).maxbase.add(\n      1,\n      Math.floor((EraChara.get(0).maxbase.get(0) || 0) / 3),\n    );',
    tests: ['event-nextday'],
    must_mention: '90 + 300/3',
  },
  {
    desc: 'M8479 MAOU_TENSHIN 直接继位支：威望 -30 写成 -15',
    file: 'ere/event/event-nextday.js',
    find: '    era_exflag.prestige -= 30;',
    replace: '    era_exflag.prestige -= 15;',
    tests: ['event-nextday'],
    must_mention: '威望 -30',
  },
  {
    desc: 'M8480 MAOU_TENSHIN 直接继位支：魔王标记写到候补标记位（200 → 3）',
    file: 'ere/event/event-nextday.js',
    find: '    EraChara.get(0).ex_talent.set(200, 1); // 新魔王的【魔王】标记',
    replace: '    EraChara.get(0).ex_talent.set(3, 1); // 新魔王的【魔王】标记',
    tests: ['event-nextday'],
    must_mention: '新魔王带【魔王】标记',
  },
  {
    desc: 'M8481 MAOU_TENSHIN 直接继位支：丢掉身份互换（不 swap_chara）',
    file: 'ere/event/event-nextday.js',
    find: '    swap_chara(0, candidate); // MASTER = GETCHARA(17)',
    replace: `    // 变异：不互换身份`,
    tests: ['event-nextday'],
    must_mention: '90 + 300/3',
  },
  {
    desc: 'M8482 MAOU_TENSHIN 直接继位支：【上届魔王】写回字面的 0（剔错人）',
    file: 'ere/event/event-nextday.js',
    find: '    era_exflag.prev_maou = candidate; // （见文件头）',
    replace: '    era_exflag.prev_maou = 0; // （见文件头）',
    tests: ['event-nextday'],
    must_mention: '上届魔王指向旧魔王身体',
  },
  {
    desc: 'M8483 MAOU_TENSHIN 灵魂转移支：威望 -15 写成 -30',
    file: 'ere/event/event-nextday.js',
    find: '    era_exflag.prestige -= 15;',
    replace: '    era_exflag.prestige -= 30;',
    tests: ['event-nextday'],
    must_mention: '威望 -15（比直接继位少）',
  },
  {
    desc: 'M8484 MAOU_TENSHIN 灵魂转移支：丢掉 MODE=1（退回「先问一次确认」）',
    file: 'ere/event/event-nextday.js',
    find: '    await transfer_soul(candidate, 1, rand); // CALL TRANSFER_SOUL, EX_FLAG:3, 1',
    replace:
      '    await transfer_soul(candidate, 0, rand); // CALL TRANSFER_SOUL, EX_FLAG:3, 1',
    tests: ['event-nextday'],
    must_mention: '灵魂转移支',
  },
  {
    desc: 'M8485 MAOU_TENSHIN 直接继位支：【爱慕】的清理检查取反（只清没有的人）',
    file: 'ere/event/event-nextday.js',
    find: '\n      if (EraChara.get(cid).talent.get(85)) {\n        EraChara.get(cid).talent.set(85, 0);\n      }',
    replace:
      '      if (!EraChara.get(cid).talent.get(85)) {\n        EraChara.get(cid).talent.set(85,  0);\n      }',
    tests: ['event-nextday'],
    must_mention: '【爱慕】清零',
  },
  // —— #400（N16）四张跨边接入 ——
  {
    desc: 'M8486 接入：TAX_GET 真身不再调用（退回空转）',
    file: 'ere/event/event-nextday.js',
    find: `  await tax_get(); // #396 真身（system/stronghold/tax.js），#400 接入`,
    replace: `  // 变异：不调 tax_get`,
    tests: ['event-nextday'],
    must_mention: '收税日必须打真身的开场行',
  },
  {
    desc: 'M8487 接入：APHRODISIAC_ADDICT 真身不再调用',
    file: 'ere/event/event-nextday.js',
    find: `    await aphrodisiac_addict(cid);
    soul_dislocation(cid);`,
    replace: `    soul_dislocation(cid);`,
    tests: ['event-nextday'],
    must_mention: '残留度 -1',
  },
  {
    desc: 'M8488 接入：APHRODISIAC_ADDICT 传错角色（恒传 0 号位）',
    file: 'ere/event/event-nextday.js',
    find: `    await aphrodisiac_addict(cid);`,
    replace: `    await aphrodisiac_addict(0);`,
    tests: ['event-nextday'],
    must_mention: '残留度 -1',
  },
  {
    desc: 'M8489 接入：SABBATH 真身不再调用',
    file: 'ere/event/event-nextday.js',
    find: `    await sabbath(cid); // #405 真身（event-sabbath.js），#400 接入
    await sabbath_day(cid);`,
    replace: `    await sabbath_day(cid);`,
    tests: ['event-nextday'],
    must_mention: 'SABBATH 真身输出必须出现',
  },
  {
    desc: 'M8490 接入：SABBATH_DAY 真身不再调用',
    file: 'ere/event/event-nextday.js',
    find: `    await sabbath(cid); // #405 真身（event-sabbath.js），#400 接入
    await sabbath_day(cid);`,
    replace: `    await sabbath(cid); // #405 真身（event-sabbath.js），#400 接入`,
    tests: ['event-nextday'],
    must_mention: 'SABBATH_DAY 真身输出必须出现',
  },
  {
    desc: 'M8491 接入：SABBATH 传错角色（恒传 0 号位）',
    file: 'ere/event/event-nextday.js',
    find: `    await sabbath(cid); // #405 真身（event-sabbath.js），#400 接入`,
    replace: `    await sabbath(0); // #405 真身（event-sabbath.js），#400 接入`,
    tests: ['event-nextday'],
    must_mention: 'SABBATH 真身输出必须出现',
  },
  // —— #400（N16）event-nextday.js 全路径：おねしょ ——
  {
    desc: 'M8492 ONESHO 准入掷：`RAND:12 <= 门槛` 改成 `<`（压线不再触发）',
    file: 'ere/event/event-nextday.js',
    find: '      rand(12) >\n        Math.floor((EraChara.get(cid).exp.get(31) || 0) / 10) +',
    replace:
      '      rand(12) >=\n        Math.floor((EraChara.get(cid).exp.get(31) || 0) / 10) +',
    tests: ['event-nextday'],
    must_mention: '刚好压线（3 <= 3）',
  },
  {
    desc: 'M8493 ONESHO 准入掷：【幼稚】的倍率 2 改成 1',
    file: 'ere/event/event-nextday.js',
    find: '          (EraChara.get(cid).talent.get(132) || 0) * 2\n    ) {',
    replace: '          (EraChara.get(cid).talent.get(132) || 0) * 1\n    ) {',
    tests: ['event-nextday'],
    must_mention: '幼稚×2 抬到 5',
  },
  {
    desc: 'M8494 ONESHO 准入掷：放尿经验除以 10 改成除以 5',
    file: 'ere/event/event-nextday.js',
    find: '        Math.floor((EraChara.get(cid).exp.get(31) || 0) / 10) +',
    replace: '        Math.floor((EraChara.get(cid).exp.get(31) || 0) / 5) +',
    tests: ['event-nextday'],
    must_mention: '超一线（4 > 3）',
  },
  {
    desc: 'M8495 ONESHO：死者的检查去掉（体力 0 也走尿床）',
    file: 'ere/event/event-nextday.js',
    find: '    if ((EraChara.get(cid).base.get(0) || 0) <= 0) {\n      continue; // 死んでたらダメ\n    }',
    replace: '    // 变异：死者也参与',
    tests: ['event-nextday'],
    must_mention: '已死者不参与',
  },
  {
    desc: 'M8496 ONESHO 导管判定：服装 98 不再认（只剩 99）',
    file: 'ere/event/event-nextday.js',
    find: `      (special === 99 || special === 98) &&`,
    replace: `      special === 99 &&`,
    tests: ['event-nextday'],
    must_mention: '服装 98 同样认',
  },
  {
    desc: 'M8497 ONESHO 导管判定：CFLAG:40 的位 64 改成位 32',
    file: 'ere/event/event-nextday.js',
    find: '      (special === 99 || special === 98) &&\n      ((EraChara.get(cid).cflag.get(40) || 0) & CLOTH_BIT.SPECIAL) !== 0 &&',
    replace:
      '      (special === 99 || special === 98) &&\n      ((EraChara.get(cid).cflag.get(40) || 0) & 32) !== 0 &&',
    tests: ['event-nextday'],
    must_mention: '服装 99 + 位 64 + 着衣开',
  },
  {
    desc: 'M8498 ONESHO 导管判定：角色状态门槛 < 2 抬成 < 3',
    file: 'ere/event/event-nextday.js',
    find: '      (EraChara.get(cid).cflag.get(1) || 0) < 2;',
    replace: '      (EraChara.get(cid).cflag.get(1) || 0) < 3;',
    tests: ['event-nextday'],
    must_mention: '角色状态 ≥ 2',
  },
  {
    desc: 'M8499 ONESHO 一档：顺从门槛 < 3 抬成 < 4',
    file: 'ere/event/event-nextday.js',
    find: `      if (loyalty < 3) {`,
    replace: `      if (loyalty < 4) {`,
    tests: ['event-nextday'],
    must_mention: '导管二档',
  },
  {
    desc: 'M8500 ONESHO 二档：顺从门槛 < 6 抬成 < 7',
    file: 'ere/event/event-nextday.js',
    find: `      } else if (loyalty < 6) {`,
    replace: `      } else if (loyalty < 7) {`,
    tests: ['event-nextday'],
    must_mention: '顺从 ≥ 6 才走三档开场',
  },
  {
    desc: 'M8601 ONESHO 一档 RAND:4：第 1 档的珠值 20 写成 10（与第 0 档同值）',
    file: 'ere/event/event-nextday.js',
    find: '          case 1:\n            era.print(`${palam(8)}点数＋20`);\n            EraChara.get(0).jewel.add(8, 20);',
    replace:
      '          case 1:\n            era.print(`${palam(8)}点数＋20`);\n            EraChara.get(0).jewel.add(8, 10);',
    tests: ['event-nextday'],
    must_mention: 'RAND:4 = 1',
  },
  {
    desc: 'M8602 ONESHO 一档 RAND:4：第 2 档写成苦痛 20（与第 3 档同值）',
    file: 'ere/event/event-nextday.js',
    find: '            EraChara.get(0).jewel.add(9, 10);\n            break;',
    replace:
      '            EraChara.get(0).jewel.add(9, 20);\n            break;',
    tests: ['event-nextday'],
    must_mention: 'RAND:4 = 2',
  },
  {
    desc: 'M8603 ONESHO 三档追加素质表：漏掉【露出狂】（89）',
    file: 'ere/event/event-nextday.js',
    find: '          (EraChara.get(cid).talent.get(88) || 0) === 1 ||\n          (EraChara.get(cid).talent.get(89) || 0) === 1',
    replace: '          (EraChara.get(cid).talent.get(88) || 0) === 1',
    tests: ['event-nextday'],
    must_mention: '追加素质取【露出狂】',
  },
  {
    desc: 'M8604 ONESHO 三档：【容易自慰】的判定 60 写成 61',
    file: 'ere/event/event-nextday.js',
    find: '          if ((EraChara.get(cid).talent.get(60) || 0) === 1) {',
    replace: '          if ((EraChara.get(cid).talent.get(61) || 0) === 1) {',
    tests: ['event-nextday'],
    must_mention: '追加素质 + 【容易自慰】',
  },
  {
    desc: 'M8605 ONESHO 三档：自慰经验的珠值 800 写成 80',
    file: 'ere/event/event-nextday.js',
    find: '            EraChara.get(cid).jewel.add(5, 800);',
    replace: '            EraChara.get(cid).jewel.add(5, 80);',
    tests: ['event-nextday'],
    must_mention: '追加素质 + 【容易自慰】',
  },
  {
    desc: 'M8606 ONESHO 三档 RAND:3：第 1 档 20 写成 10',
    file: 'ere/event/event-nextday.js',
    find: '          case 1:\n            era.print(`${palam(4)}点数＋20`);\n            EraChara.get(0).jewel.add(4, 20);',
    replace:
      '          case 1:\n            era.print(`${palam(4)}点数＋20`);\n            EraChara.get(0).jewel.add(4, 10);',
    tests: ['event-nextday'],
    must_mention: 'RAND:3 = 1',
  },
  {
    desc: 'M8607 ONESHO 三档 RAND:3：第 2 档 30 写成 20',
    file: 'ere/event/event-nextday.js',
    find: '            EraChara.get(0).jewel.add(4, 30);',
    replace: '            EraChara.get(0).jewel.add(4, 20);',
    tests: ['event-nextday'],
    must_mention: 'RAND:3 = 2',
  },
  {
    desc: 'M8608 ONESHO 无导管支：放尿经验 +1 改成 +2',
    file: 'ere/event/event-nextday.js',
    find: '\n      EraChara.get(cid).exp.set(31, EraChara.get(cid).exp.get(31) + 1); // EXP:COUNT:31 += 1',
    replace:
      '      EraChara.get(cid).exp.set(31, EraChara.get(cid).exp.get(31) + ( 2)); // EXP:COUNT:31 += 1',
    tests: ['event-nextday'],
    must_mention: 'EXP:31 += 1',
  },
  {
    desc: 'M8609 ONESHO 无导管支：报告门槛「露 + 抖M ≥ 8」抬成 ≥ 9',
    file: 'ere/event/event-nextday.js',
    find: '\n        (EraChara.get(cid).abl.get(17) || 0) +\n          (EraChara.get(cid).abl.get(21) || 0) >=\n        8 // 露出 + 抖M气质',
    replace:
      '        (EraChara.get(cid).abl.get(17) || 0) + (EraChara.get(cid).abl.get(21) || 0) >=\n        9 // 露出 + 抖M气质',
    tests: ['event-nextday'],
    must_mention: '露+抖M = 8',
  },
  {
    desc: 'M8610 ONESHO 无导管支：报告的人数门槛 ≥ 3 抬成 ≥ 4',
    file: 'ere/event/event-nextday.js',
    find: `        if (era.getAddedCharacters().length >= 3) {`,
    replace: `        if (era.getAddedCharacters().length >= 4) {`,
    tests: ['event-nextday'],
    must_mention: 'CHARANUM ≥ 3 的文案',
  },
  {
    desc: 'M8611 ONESHO 无导管支：报告的珠值 1000 写成 100',
    file: 'ere/event/event-nextday.js',
    find: '        EraChara.get(cid).jewel.add(8, 1000);',
    replace: '        EraChara.get(cid).jewel.add(8, 100);',
    tests: ['event-nextday'],
    must_mention: '时的 JUEL:8',
  },
  {
    desc: 'M8612 ONESHO 无导管支：不在魔王房间的 continue 去掉',
    file: 'ere/event/event-nextday.js',
    find: '      if ((EraChara.get(cid).cflag.get(1) || 0) !== 0) {\n        continue; // 魔王部屋にいないとダメ\n      }',
    replace: '      // 变异：不检查是否在魔王房间',
    tests: ['event-nextday'],
    must_mention: '不在魔王房间时不得出现报告支',
  },
  {
    desc: 'M8613 ONESHO：返回值 1 改成 0（恒 RETURN 1）',
    file: 'ere/event/event-nextday.js',
    // #723 起函数收尾先过换屏确认等键（M14411 守它），find 随之带上等键行
    find: '  // 没人尿床的回合不等多余的键\n  await era.waitAnyKey();\n  return 1;',
    replace:
      '  // 没人尿床的回合不等多余的键\n  await era.waitAnyKey();\n  return 0;',
    tests: ['event-nextday'],
    must_mention: '恒返回 1',
  },
  // —— #400（N16）event-nextday.js 全路径：犬の散歩 ——
  {
    desc: 'M8614 DOG_WALK：道具持有检查去掉（没狗也遛）',
    file: 'ere/event/event-nextday.js',
    find: '  if (!has_item(22)) {\n    return 0; // いぬを持ってないとダメ\n  }',
    replace: `  // 变异：不检查道具`,
    tests: ['event-nextday'],
    must_mention: '无道具返回 0',
  },
  {
    desc: 'M8615 DOG_WALK：持有检查丢掉 NOITEM 支（只认 ITEM:22）',
    file: 'ere/event/event-nextday.js',
    find: '  return (item_of(i).count || 0) > 0 || NOITEM.value !== 0;',
    replace: '  return (item_of(i).count || 0) > 0;',
    tests: ['event-nextday'],
    must_mention: 'NOITEM 非 0 时不再早退',
  },
  {
    desc: 'M8616 DOG_WALK：当番上界写成 CHARANUM（最后一个角色也掷得到）',
    file: 'ere/event/event-nextday.js',
    find: '  let walking = list.length - 1; // DOG_WALKING = CHARANUM - 1（下标）',
    replace:
      '  let walking = list.length; // DOG_WALKING = CHARANUM - 1（下标）',
    tests: ['event-nextday'],
    must_mention: 'CHARANUM - 1 == 0 → 返回 0',
  },
  {
    desc: 'M8617 DOG_WALK：调整检查的并集改成交集（未陷落不再退回魔王）',
    file: 'ere/event/event-nextday.js',
    find: '    ((EraChara.get(picked()).cflag.get(1) || 0) !== 0 ||\n      (EraChara.get(picked()).cflag.get(0) || 0) === 0)',
    replace:
      '    ((EraChara.get(picked()).cflag.get(1) || 0) !== 0 &&\n      (EraChara.get(picked()).cflag.get(0) || 0) === 0)',
    tests: ['event-nextday'],
    must_mention: '未陷落（CFLAG:0 = 0）退回魔王',
  },
  {
    desc: 'M8618 DOG_WALK：牝犬的兴奋加成 2 改成 1',
    file: 'ere/event/event-nextday.js',
    find: '  if (EraChara.get(cid).talent.get(136)) play += 2; // 牝犬',
    replace: '  if (EraChara.get(cid).talent.get(136)) play += 1; // 牝犬',
    tests: ['event-nextday'],
    must_mention: 'JUEL:0 += 5*PLAY',
  },
  {
    desc: 'M8619 DOG_WALK：动物耳的 PLAY > 0 前置检查去掉',
    file: 'ere/event/event-nextday.js',
    find: '  if (EraChara.get(cid).talent.get(124) && play > 0) play += 1; // 動物耳',
    replace: '  if (EraChara.get(cid).talent.get(124)) play += 1; // 動物耳',
    tests: ['event-nextday'],
    must_mention: '只持动物耳',
  },
  {
    desc: 'M8620 DOG_WALK：【喜欢的东西】的判定 12 改成 13',
    file: 'ere/event/event-nextday.js',
    find: '  if ((EraChara.get(cid).talent.get(317) || 0) === 12 && play > 0) play += 1;',
    replace:
      '  if ((EraChara.get(cid).talent.get(317) || 0) === 13 && play > 0) play += 1;',
    tests: ['event-nextday'],
    must_mention: 'JUEL:0 += 5*PLAY',
  },
  {
    desc: 'M8621 DOG_WALK：露出基准值 -2 改成 0（无露出癖也会走耻情支）',
    file: 'ere/event/event-nextday.js',
    find: '  let open = -2; // 露出要素（若干の抵抗あり）',
    replace: '  let open = 0; // 露出要素（若干の抵抗あり）',
    tests: ['event-nextday'],
    must_mention: '是否写耻情珠',
  },
  {
    desc: 'M8622 DOG_WALK：露出狂的判定 89 改成 88',
    file: 'ere/event/event-nextday.js',
    find: '  if (EraChara.get(cid).talent.get(89)) open += 1; // 露出狂',
    replace: '  if (EraChara.get(cid).talent.get(88)) open += 1; // 露出狂',
    tests: ['event-nextday'],
    must_mention: '露出癖 2 + 露出狂',
  },
  {
    desc: 'M8623 DOG_WALK：目立ちたがり的判定 28 改成 27',
    file: 'ere/event/event-nextday.js',
    find: '  if (EraChara.get(cid).talent.get(28)) open += 1; // 目立ちたがり',
    replace:
      '  if (EraChara.get(cid).talent.get(27)) open += 1; // 目立ちたがり',
    tests: ['event-nextday'],
    must_mention: '露出癖 2 + 爱表现',
  },
  {
    desc: 'M8624 DOG_WALK：NO_SEX 的处女判定取成【童贞】（0 改成 1）',
    file: 'ere/event/event-nextday.js',
    find: '  if (EraChara.get(cid).talent.get(0)) {\n    no_sex = 1; // 処女\n  }',
    replace:
      '  if (EraChara.get(cid).talent.get(1)) {\n    no_sex = 1; // 処女\n  }',
    tests: ['event-nextday'],
    must_mention: '处女：口交经验 +1',
  },
  {
    desc: 'M8625 DOG_WALK：貞操帯的服装编号 79 改成 78',
    file: 'ere/event/event-nextday.js',
    find: '    (EraChara.get(cid).cflag.get(42) || 0) === 79 &&\n    ((EraChara.get(cid).cflag.get(40) || 0) & CLOTH_BIT.SPECIAL) !== 0 &&\n    era_flag.clothing_system',
    replace:
      '    (EraChara.get(cid).cflag.get(42) || 0) === 78 &&\n    ((EraChara.get(cid).cflag.get(40) || 0) & CLOTH_BIT.SPECIAL) !== 0 &&\n    era_flag.clothing_system',
    tests: ['event-nextday'],
    must_mention: '贞操带（42 == 79 且位 64 且着衣开）',
  },
  {
    desc: 'M8626 DOG_WALK 交尾支：私处珠的 4*PLAY 改成 5*PLAY',
    file: 'ere/event/event-nextday.js',
    find: '    EraChara.get(cid).jewel.add(1, 4 * play);',
    replace: '    EraChara.get(cid).jewel.add(1, 5 * play);',
    tests: ['event-nextday'],
    must_mention: 'JUEL:1 += 4*PLAY',
  },
  {
    desc: 'M8627 DOG_WALK 口交支：侍奉快乐的 5*PLAY 改成 4*PLAY',
    file: 'ere/event/event-nextday.js',
    find: "    EraChara.get(cid).jewel.add(5, 5 * play);\n    era.print(`${era.get('expname:22') ?? ''}+1`);",
    replace:
      "    EraChara.get(cid).jewel.add(5, 4 * play);\n    era.print(`${era.get('expname:22') ?? ''}+1`);",
    tests: ['event-nextday'],
    must_mention: '：JUEL:5 += 5*PLAY',
  },
  {
    desc: 'M8628 DOG_WALK：散步行丢掉服装串（PRINT_CLOTHTYPE 不再调用）',
    file: 'ere/event/event-nextday.js',
    find: `    era.print(\`\${clothtype_text(cid)}的\${name}\${collar}和野狗一起散了散步。\`);`,
    replace: `    era.print(\`\${name}\${collar}和野狗一起散了散步。\`);`,
    tests: ['event-nextday'],
    must_mention: '完整散步行',
  },
  {
    desc: 'M8629 DOG_WALK：TARGET 不还原（污染调用方指针）',
    file: 'ere/event/event-nextday.js',
    find: '  era_flag.target = save_target; // TARGET = SAVE_TARGET',
    replace: `  // 变异：不还原 TARGET`,
    tests: ['event-nextday'],
    must_mention: 'TARGET 还原为 SAVE_TARGET',
  },
  {
    desc: 'M8630 DOG_WALK：只有魔王时的散步行返回值 0 改成 1',
    file: 'ere/event/event-nextday.js',
    find: `    await era.printAndWait('你带了野狗去散步。'); // %SAVESTR:0% = 魔王
    return 0;`,
    replace: `    await era.printAndWait('你带了野狗去散步。'); // %SAVESTR:0% = 魔王
    return 1;`,
    tests: ['event-nextday'],
    must_mention: 'CHARANUM - 1 == 0 → 返回 0',
  },
  // —— #400（N16）event-nextday.js 全路径：处女献上 ——
  {
    desc: 'M8631 处女献上准入：禁止判定 `FLAG:38 <= -1` 抬成 `<= 0`',
    file: 'ere/event/event-nextday.js',
    find: '  if ((era_flag.virgin_conceded_mode || 0) <= -1) return true; // 処女献上禁止',
    replace:
      '  if ((era_flag.virgin_conceded_mode || 0) <= 0) return true; // 処女献上禁止',
    tests: ['event-nextday'],
    must_mention: '顺+欲+侍奉的门槛',
  },
  {
    desc: 'M8632 处女献上准入：非处女判定取反（`=== 0` 改成 `=== 1`）',
    file: 'ere/event/event-nextday.js',
    find: '  if (\n    (EraChara.get(cid).talent.get(0) || 0) === 0 ||\n    EraChara.get(cid).talent.get(122)\n  ) {',
    replace:
      '  if (\n    (EraChara.get(cid).talent.get(0) || 0) === 1 ||\n    EraChara.get(cid).talent.get(122)\n  ) {',
    tests: ['event-nextday'],
    must_mention: '十条准入检查逐条挡住',
  },
  {
    desc: 'M8633 处女献上准入：顺+欲+侍奉的门槛 10 抬成 11',
    file: 'ere/event/event-nextday.js',
    find: '      (EraChara.get(cid).abl.get(16) || 0) <=\n    10',
    replace: '      (EraChara.get(cid).abl.get(16) || 0) <=\n    11',
    tests: ['event-nextday'],
    must_mention: '顺+欲+侍奉的门槛',
  },
  {
    desc: 'M8634 处女献上准入：贞操带的服装编号 79 改成 78',
    file: 'ere/event/event-nextday.js',
    find: '    (EraChara.get(cid).cflag.get(42) || 0) === 79 &&\n    ((EraChara.get(cid).cflag.get(49) || 0) === 0 ||',
    replace:
      '    (EraChara.get(cid).cflag.get(42) || 0) === 78 &&\n    ((EraChara.get(cid).cflag.get(49) || 0) === 0 ||',
    tests: ['event-nextday'],
    must_mention: '十条准入检查逐条挡住',
  },
  {
    desc: 'M8635 处女献上准入：魔王部屋的状态白名单 {0,1} 改成 {0,2}',
    file: 'ere/event/event-nextday.js',
    find: `  if (status !== 0 && status !== 1) return true;`,
    replace: `  if (status !== 0 && status !== 2) return true;`,
    tests: ['event-nextday'],
    must_mention: '十条准入检查逐条挡住',
  },
  {
    desc: 'M8636 判定变量 S：起手 `-RAND:3` 丢掉负号',
    file: 'ere/event/event-nextday.js',
    find: '  let s = -rand(3); // S = (RAND:3 * -1)',
    replace: '  let s = rand(3); // S = (RAND:3 * -1)',
    tests: ['event-nextday'],
    must_mention: '判定变量 S 的叠加',
  },
  {
    desc: 'M8637 判定变量 S：爱行 6 档的 +3 改成 +2',
    file: 'ere/event/event-nextday.js',
    find: `    if (loyalty === 4) s += 1;
    else if (loyalty === 5) s += 2;
    else if (loyalty >= 6) s += 3;`,
    replace: `    if (loyalty === 4) s += 1;
    else if (loyalty === 5) s += 2;
    else if (loyalty >= 6) s += 2;`,
    tests: ['event-nextday'],
    must_mention: '快感/贞操/好奇/戒备的四项加减',
  },
  {
    desc: 'M8638 判定变量 S：淫乱行 5 档的 +2 改成 +3',
    file: 'ere/event/event-nextday.js',
    find: `    if (desire === 4) s += 1;
    else if (desire === 5) s += 2;
    else if (desire >= 6) s += 3;`,
    replace: `    if (desire === 4) s += 1;
    else if (desire === 5) s += 3;
    else if (desire >= 6) s += 3;`,
    tests: ['event-nextday'],
    must_mention: '与 -2 相抵',
  },
  {
    desc: 'M8639 判定变量 S：否定快感 -2 改成 -1',
    file: 'ere/event/event-nextday.js',
    find: '  else if (EraChara.get(cid).talent.get(71)) s -= 2; // 否定快感',
    replace: '  else if (EraChara.get(cid).talent.get(71)) s -= 1; // 否定快感',
    tests: ['event-nextday'],
    must_mention: '否定快感 -2 → S = 0 早退',
  },
  {
    desc: 'M8640 判定变量 S：看重贞操 -2 改成 -1',
    file: 'ere/event/event-nextday.js',
    find: '  if (EraChara.get(cid).talent.get(30))',
    replace: '  if (!EraChara.get(cid).talent.get(30))',
    tests: ['event-nextday'],
    must_mention: '看重贞操 -2 → S = 0 早退',
  },
  {
    desc: 'M8641 拒绝支：顺从扣减 -2 改成 -1',
    file: 'ere/event/event-nextday.js',
    find: '    EraChara.get(cid).abl.set(10, EraChara.get(cid).abl.get(10) + -2); // ABL:10 -= 2',
    replace:
      '    EraChara.get(cid).abl.set(10, EraChara.get(cid).abl.get(10) + -1); // ABL:10 -= 2',
    tests: ['event-nextday'],
    must_mention: '常规扣 2',
  },
  {
    desc: 'M8642 拒绝支：一次限定的发生済标记写成 0（下次还能再来）',
    file: 'ere/event/event-nextday.js',
    find: '      EraChara.get(cid).cflag.set(62, 1); // 発生済フラグ',
    replace: '      EraChara.get(cid).cflag.set(62, 0); // 発生済フラグ',
    tests: ['event-nextday'],
    must_mention: '一次性标记',
  },
  {
    desc: 'M8643 安全套二问：道具编号 24 改成 25（问错道具）',
    file: 'ere/event/event-nextday.js',
    find: '  if (era_item.condom.count) {\n    // 安全套二问',
    replace: '  if (era_item.lubricant.count) {\n    // 安全套二问',
    tests: ['event-nextday'],
    must_mention: '持有道具才问',
  },
  {
    desc: 'M8644 破处支：私处经验 +2 改成 +1',
    file: 'ere/event/event-nextday.js',
    find: '\n  EraChara.get(cid).exp.set(0, EraChara.get(cid).exp.get(0) + 2);',
    replace:
      '  EraChara.get(cid).exp.set(0, EraChara.get(cid).exp.get(0) + ( 1));',
    tests: ['event-nextday'],
    must_mention: 'EXP:0 += 2',
  },
  {
    desc: 'M8645 破处支：JUEL:1 的 S*400 改成 S*500',
    file: 'ere/event/event-nextday.js',
    find: '  EraChara.get(cid).jewel.add(1, s * 400);',
    replace: '  EraChara.get(cid).jewel.add(1, s * 500);',
    tests: ['event-nextday'],
    must_mention: 'JUEL:1 += S*400',
  },
  {
    desc: 'M8646 初体验编码表（目标侧）：关系 4 的男人支 306 写成 304',
    file: 'ere/event/event-nextday.js',
    find: `        [4, true, 306],`,
    replace: `        [4, true, 304],`,
    tests: ['event-nextday'],
    must_mention: '亲族关系 4 / 魔王是男人 1',
  },
  {
    desc: 'M8647 初体验编码表（魔王侧）：关系 3 的男人支 306 写成 307',
    file: 'ere/event/event-nextday.js',
    find: `        [3, false, 307],`,
    replace: `        [3, false, 306],`,
    tests: ['event-nextday'],
    must_mention: '魔王童贞丧失',
  },
  {
    desc: 'M8648 破处支：膣内射精的 CFLAG:101 写成 20（该 30）',
    file: 'ere/event/event-nextday.js',
    find: '\n    EraChara.get(cid).cflag.set(101, 30); // CFLAG:101 = 30',
    replace: '    EraChara.get(cid).cflag.set(101,  20); // CFLAG:101 = 30',
    tests: ['event-nextday'],
    must_mention:
      'NAKADASHI_CHECK 算掷骰上界时看到的 CFLAG:101 必须是写入的 30',
  },
  {
    desc: 'M8649 破处支尾部：着衣状态的位 64 扣减写成位 32',
    file: 'ere/event/event-nextday.js',
    find: '    EraChara.get(cid).cflag.set(40, EraChara.get(cid).cflag.get(40) + -64); // CFLAG:40 -= 64',
    replace:
      '    EraChara.get(cid).cflag.set(40, EraChara.get(cid).cflag.get(40) + -32); // CFLAG:40 -= 64',
    tests: ['event-nextday'],
    must_mention: '尾部清掉贞操带的位 64',
  },
  {
    desc: 'M8650 处女献上：破处支的返回值 1 改成 0',
    file: 'ere/event/event-nextday.js',
    find: '  return 1;\n}\n\n/**\n * 夜这い候选的过滤 + OK_FLAG（两个调用点共用同一段',
    replace:
      '  return 0;\n}\n\n/**\n * 夜这い候选的过滤 + OK_FLAG（两趟逐字相同的',
    tests: ['event-nextday'],
    must_mention: '破处支返回 1',
  },
  // —— #400（N16）event-nextday.js 全路径：夜这い ——
  {
    desc: 'M8651 夜这い准入：欲望门槛 4 抬成 5',
    file: 'ere/event/event-nextday.js',
    find: '    (EraChara.get(cid).abl.get(11) || 0) < 4 || // 欲望\n    (EraChara.get(cid).abl.get(30) || 0) < 1 // 性交中毒',
    replace:
      '    (EraChara.get(cid).abl.get(11) || 0) < 5 || // 欲望\n    (EraChara.get(cid).abl.get(30) || 0) < 1 // 性交中毒',
    tests: ['event-nextday'],
    must_mention: '十条排除检查逐条挡住',
  },
  {
    desc: 'M8652 夜这い准入：男人支的门槛 12 抬成 13',
    file: 'ere/event/event-nextday.js',
    find: '  if (EraChara.get(cid).talent.get(122) && sum(3) <= 12) return null;',
    replace:
      '  if (EraChara.get(cid).talent.get(122) && sum(3) <= 13) return null;',
    tests: ['event-nextday'],
    must_mention: '男人：顺+欲+肛感 13 过线',
  },
  {
    desc: 'M8653 夜这い准入：处女支的门槛 14 抬成 15',
    file: 'ere/event/event-nextday.js',
    find: '  if (EraChara.get(cid).talent.get(0) && sum(3) <= 14) return null;',
    replace:
      '  if (EraChara.get(cid).talent.get(0) && sum(3) <= 15) return null;',
    tests: ['event-nextday'],
    must_mention: '处女：顺+欲+肛感 15 过线',
  },
  {
    desc: 'M8654 夜这い准入：非男人支的 V 感门槛 12 抬成 13',
    file: 'ere/event/event-nextday.js',
    find: '    sum(2) <= 12 &&',
    replace: '    sum(2) <= 13 &&',
    tests: ['event-nextday'],
    must_mention: '双双压线',
  },
  {
    desc: 'M8655 夜这い准入：贞操带支的门槛 14 抬成 15',
    file: 'ere/event/event-nextday.js',
    find: '    ((EraChara.get(cid).cflag.get(40) || 0) & CLOTH_BIT.SPECIAL) !== 0 &&\n    sum(3) <= 14',
    replace:
      '    ((EraChara.get(cid).cflag.get(40) || 0) & CLOTH_BIT.SPECIAL) !== 0 &&\n    sum(3) <= 15',
    tests: ['event-nextday'],
    must_mention: '15 过线',
  },
  {
    desc: 'M8656 OK_FLAG：克制 −2 改成 −1',
    file: 'ere/event/event-nextday.js',
    find: '  if (EraChara.get(cid).talent.get(20)) ok -= 2; // 克制',
    replace: '  if (EraChara.get(cid).talent.get(20)) ok -= 1; // 克制',
    tests: ['event-nextday'],
    must_mention: '开放 +1 与克制 −2',
  },
  {
    desc: 'M8657 OK_FLAG：开放 +1 漏掉',
    file: 'ere/event/event-nextday.js',
    find: '  if (EraChara.get(cid).talent.get(33)) ok += 1; // 开放',
    replace: '  // 变异：开放不加值',
    tests: ['event-nextday'],
    must_mention: '抵掉克制',
  },
  {
    desc: 'M8658 OK_FLAG：【性爱狂】的处女检查反了（处女才加）',
    file: 'ere/event/event-nextday.js',
    find: '    (EraChara.get(cid).talent.get(0) || 0) === 0 &&\n    (EraChara.get(cid).abl.get(2) || 0) >= (EraChara.get(cid).abl.get(3) || 0)',
    replace:
      '    (EraChara.get(cid).talent.get(0) || 0) === 1 &&\n    (EraChara.get(cid).abl.get(2) || 0) >= (EraChara.get(cid).abl.get(3) || 0)',
    tests: ['event-nextday'],
    must_mention: '性爱狂 +1 把 0 抬过线',
  },
  {
    desc: 'M8659 OK_FLAG：尻穴狂的条件丢掉「A > V」一支',
    file: 'ere/event/event-nextday.js',
    find: '    (EraChara.get(cid).talent.get(0) ||\n      (EraChara.get(cid).abl.get(3) || 0) > (EraChara.get(cid).abl.get(2) || 0))',
    replace: '    EraChara.get(cid).talent.get(0)',
    tests: ['event-nextday'],
    must_mention: '尻穴狂 +1 把 0 抬过线',
  },
  {
    desc: 'M8660 夜这い：V 使用标志的贞操带支漏判',
    file: 'ere/event/event-nextday.js',
    find: '    (EraChara.get(target).cflag.get(42) || 0) === 79 &&\n    ((EraChara.get(target).cflag.get(40) || 0) & CLOTH_BIT.SPECIAL) !== 0\n  ) {\n    use_v = 0;\n  }',
    replace:
      '    (EraChara.get(target).cflag.get(42) || 0) === 79 &&\n    ((EraChara.get(target).cflag.get(40) || 0) & CLOTH_BIT.SPECIAL) !== 0\n  ) {\n    use_v = 1;\n  }',
    tests: ['event-nextday'],
    must_mention: '贞操带：肛门经验 += PLAY',
  },
  {
    desc: 'M8661 夜这い：PLAY 的感覚高档 ≥6 的 +4 改成 +3',
    file: 'ere/event/event-nextday.js',
    find: `  else if (sense_value >= 6) play += 4;`,
    replace: `  else if (sense_value >= 6) play += 3;`,
    tests: ['event-nextday'],
    must_mention: 'PLAY = 3 + 4',
  },
  {
    desc: 'M8662 夜这い：PLAY 的感覚中档 ==5 的 +2 改成 +1',
    file: 'ere/event/event-nextday.js',
    find: `  else if (sense_value === 5) play += 2;`,
    replace: `  else if (sense_value === 5) play += 1;`,
    tests: ['event-nextday'],
    must_mention: 'PLAY 的感覚三档',
  },
  {
    desc: 'M8663 夜这い V 支：PALAM:1 的 PLAY*400 改成 PLAY*300',
    file: 'ere/event/event-nextday.js',
    find: '    EraChara.get(target).jewel.add(1, play * 400);',
    replace: '    EraChara.get(target).jewel.add(1, play * 300);',
    tests: ['event-nextday'],
    must_mention: 'JUEL:1 += PLAY*400',
  },
  {
    desc: 'M8664 夜这い 肛门支：JUEL:2 的 PLAY*400 改成 PLAY*250',
    file: 'ere/event/event-nextday.js',
    find: '    EraChara.get(target).jewel.add(2, play * 400);',
    replace: '    EraChara.get(target).jewel.add(2, play * 250);',
    tests: ['event-nextday'],
    must_mention: 'JUEL:2 += PLAY*400',
  },
  {
    desc: 'M8665 夜这い：MODE 的事件码 5 写成 4',
    file: 'ere/event/event-nextday.js',
    find: '  await kojo_event.with_self_kojo_event(5, () =>\n    self_kojo(rand, undefined, true),\n  ); // TFLAG:13 = 5 / CALL SELF_KOJO',
    replace:
      '  await kojo_event.with_self_kojo_event(4, () =>\n    self_kojo(rand, undefined, true),\n  ); // TFLAG:13 = 5 / CALL SELF_KOJO',
    tests: ['event-nextday'],
    must_mention: 'TFLAG:13 = 5',
  },
  // —— #400（N16）pillory（ere/event/event-nextday-pillory.js）——
  {
    desc: 'M8666 示众台：状态门 8 改成 7（非示众台也走）',
    file: 'ere/event/event-nextday-pillory.js',
    find: '  if ((EraChara.get(cid).cflag.get(1) || 0) !== 8) {',
    replace: '  if ((EraChara.get(cid).cflag.get(1) || 0) !== 7) {',
    tests: ['event-nextday'],
    must_mention: '非示众台状态整场早退',
    engine: true,
  },
  {
    desc: 'M8667 示众台：出产当日的条件改成「前一天」',
    file: 'ere/event/event-nextday-pillory.js',
    find: 'cflag(110) === era_flag.day_count',
    replace: 'cflag(110) - 1 === era_flag.day_count',
    tests: ['event-nextday'],
    must_mention: '出产当日',
    engine: true,
  },
  {
    desc: 'M8668 示众台：围观姿态的第 2 档门槛 20 抬成 21',
    file: 'ere/event/event-nextday-pillory.js',
    find: 'cflag(661) + cflag(662) < 20',
    replace: 'cflag(661) + cflag(662) < 21',
    tests: ['event-nextday'],
    must_mention: '围观姿态按 CFLAG:661+662 的五档',
    engine: true,
  },
  {
    desc: 'M8669 示众台：普通涂鸦的 RAND:6 改成 RAND:5',
    file: 'ere/event/event-nextday-pillory.js',
    find: "    g_roll: rand(graffiti === 'plain' ? 6 : 3)",
    replace: "    g_roll: rand(graffiti === 'plain' ? 5 : 3)",
    tests: ['event-nextday'],
    must_mention: '涂鸦的三支表',
    engine: true,
  },
  {
    desc: 'M8670 示众台：处女支的 COUNT_A 上界 RAND:20+1 改成 RAND:20',
    file: 'ere/event/event-nextday-pillory.js',
    find: '    count_a += rand(20) + 1;\n    count_f += rand(10) + 1;\n    count_s += count_a + count_f + rand(10);\n  } else if (talent(273)) {',
    replace:
      '    count_a += rand(20);\n    count_f += rand(10) + 1;\n    count_s += count_a + count_f + rand(10);\n  } else if (talent(273)) {',
    tests: ['event-nextday'],
    must_mention: 'EXP:1 += COUNT_A',
    engine: true,
  },
  {
    desc: 'M8671 示众台：兽奸支的 COUNT_Z 错写成累加 COUNT_A',
    file: 'ere/event/event-nextday-pillory.js',
    find: '    count_z += count_s;',
    replace: '    count_z += count_a;',
    tests: ['event-nextday'],
    must_mention: 'EXP:56 += COUNT_Z',
    engine: true,
  },
  {
    desc: 'M8672 示众台：职业槽起点 200 改成 201（错位一格）',
    file: 'ere/event/event-nextday-pillory.js',
    find: '    const slot = i + 200;',
    replace: '    const slot = i + 201;',
    tests: ['event-nextday'],
    must_mention: '有项才掷、掷即打印',
    engine: true,
  },
  {
    desc: 'M8673 示众台：CFLAG:665 的算式漏掉 COUNT_V',
    file: 'ere/event/event-nextday-pillory.js',
    find: '  EraChara.get(cid).cflag.add(\n    665,\n    count_s - count_v - count_a - count_f - count_b,\n  );',
    replace:
      '  EraChara.get(cid).cflag.add(\n    665,\n    count_s - count_a - count_f - count_b,\n  );',
    tests: ['event-nextday'],
    must_mention: '使用次数掷的五支与结算数值',
    engine: true,
  },
  {
    desc: 'M8674 示众台：正字的除数 5 改成 4',
    file: 'ere/event/event-nextday-pillory.js',
    find: 'Math.floor(value / 5)',
    replace: 'Math.floor(value / 4)',
    tests: ['event-nextday'],
    must_mention: '正字除数 5',
    engine: true,
  },
  {
    desc: 'M8675 示众台：正字里程碑的第 1 档 >9 改成 >8',
    file: 'ere/kojo/event-nextday-pillory/pillory.kojo',
    find: '- if: d.c661 > 9\n    content: 『真的一个打十个！』',
    replace: '- if: d.c661 > 8\n    content: 『真的一个打十个！』',
    tests: ['event-nextday'],
    must_mention: '9 压线不出第一档里程碑',
    engine: true,
  },
  {
    desc: 'M8676 示众台：解放阈值 120 改成 130',
    file: 'ere/event/event-nextday-pillory.js',
    find: '> 120 + cflag(9) * 40',
    replace: '> 130 + cflag(9) * 40',
    tests: ['event-nextday'],
    must_mention: '解放播报',
    engine: true,
  },
  {
    desc: 'M8677 示众台：解放后的状态写回 8（没真正解放）',
    file: 'ere/event/event-nextday-pillory.js',
    find: '\n    EraChara.get(cid).cflag.set(1, 0); // CFLAG:1 = 0',
    replace: '    EraChara.get(cid).cflag.set(1,  8); // CFLAG:1 = 0',
    tests: ['event-nextday'],
    must_mention: '状态归 0',
    engine: true,
  },
  {
    desc: 'M8679 示众台：肛门珠写成私处珠（JUEL:2 → JUEL:1）',
    file: 'ere/event/event-nextday-pillory.js',
    find: 'EraChara.get(cid).jewel.add(2, count_a);',
    replace: 'EraChara.get(cid).jewel.add(1, count_a);',
    tests: ['event-nextday'],
    must_mention: 'JUEL:2 += COUNT_A',
    engine: true,
  },
  // —— #400（N16）二轮返工：随机上界（RAND:N 的 N）逐处钉住 ——
  {
    desc: 'M8680 处女献上：S 的 RAND:3 改成 RAND:4（上界不参与命中，只能靠探针守）',
    file: 'ere/event/event-nextday.js',
    find: 'let s = -rand(3);',
    replace: 'let s = rand(4);',
    tests: ['event-nextday'],
    must_mention: '处女献上：S = -RAND:3',
  },
  {
    desc: 'M8681 尿床准入：RAND:12 改成 RAND:11',
    file: 'ere/event/event-nextday.js',
    find: 'rand(12) >',
    replace: 'rand(11) >',
    tests: ['event-nextday'],
    must_mention: '尿床：准入 RAND:12',
  },
  {
    desc: 'M8682 尿床一档：RAND:4 改成 RAND:5',
    file: 'ere/event/event-nextday.js',
    find: 'switch (rand(4)) {',
    replace: 'switch (rand(5)) {',
    tests: ['event-nextday'],
    must_mention: '导管一档 RAND:4',
  },
  {
    desc: 'M8683 尿床三档：RAND:3 改成 RAND:4',
    file: 'ere/event/event-nextday.js',
    find: 'switch (rand(3)) {',
    replace: 'switch (rand(4)) {',
    tests: ['event-nextday'],
    must_mention: '导管三档 RAND:3',
  },
  {
    desc: 'M8684 夜这い：上界算错（rand(pool.length) 改小 1）',
    file: 'ere/event/event-nextday.js',
    find: 'let index = rand(pool.length);',
    replace: 'let index = rand(pool.length - 1);',
    tests: ['event-nextday'],
    must_mention: '夜这い：RAND:(合格人数 2)',
  },
  {
    desc: 'M8685 遛狗：上界算错（rand(walking) 改小 1）',
    file: 'ere/event/event-nextday.js',
    find: 'walking = rand(walking);',
    replace: 'walking = rand(walking - 1);',
    tests: ['event-nextday'],
    must_mention: '遛狗：RAND:(CHARANUM-1)',
  },
  {
    desc: 'M8686 朝フェラ：上界算错（rand(candidates.length) 改小 1）',
    file: 'ere/event/event-nextday.js',
    find: 'let e = rand(candidates.length);',
    replace: 'let e = rand(candidates.length - 1);',
    tests: ['event-nextday'],
    must_mention: '朝フェラ：E = RAND:F',
  },
  {
    desc: 'M8687 示众台：侵犯者 RAND:5 改成 RAND:4',
    file: 'ere/event/event-nextday-pillory.js',
    find: 'let user = rand(5) + 1;',
    replace: 'let user = rand(4) + 1;',
    tests: ['event-nextday'],
    must_mention: 'RAND:5（侵犯者）',
    engine: true,
  },
  {
    desc: 'M8688 示众台：通配涂鸦 RAND:6 改成 RAND:5',
    file: 'ere/event/event-nextday-pillory.js',
    find: "g_roll: rand(graffiti === 'plain' ? 6 : 3)",
    replace: "g_roll: rand(graffiti === 'plain' ? 5 : 3)",
    tests: ['event-nextday'],
    must_mention: 'RAND:6（涂鸦）',
    engine: true,
  },
  {
    desc: 'M8689 示众台：通用十四句 RAND:14 改成 RAND:13',
    file: 'ere/event/event-nextday-pillory.js',
    find: 'last_roll: rand(14)',
    replace: 'last_roll: rand(13)',
    tests: ['event-nextday'],
    must_mention: 'RAND:14（通用涂鸦）',
    engine: true,
  },
  {
    desc: 'M8690 示众台：处女支的 RAND:20 改成 RAND:19',
    file: 'ere/event/event-nextday-pillory.js',
    find: "    era.print('『处女』');\n    count_a += rand(20) + 1;",
    replace: "    era.print('『处女』');\n    count_a += rand(19) + 1;",
    tests: ['event-nextday'],
    must_mention: 'RAND:20/10/10（次数）',
    engine: true,
  },
  {
    desc: 'M9880 避孕套判定·主人侧：清位删（TEQUIP:35 不清零，下次判定会重复触发）',
    file: 'ere/system/train/source-check.js',
    find: `era.print('射在避孕套里');
      EraChara.get(cid).tequip.set(35, 0);
      clear_condom_ejac();
    } else if (`,
    replace: `      era.print('射在避孕套里');
      clear_condom_ejac(); // 变异：主人避孕套清位删
    } else if (`,
    tests: ['source-check'],
    must_mention: '避孕套',
  },
  {
    desc: 'M9881 避孕套判定：主人/助手分支的清位对象写反（TEQUIP:35/36 互换）',
    file: 'ere/system/train/source-check.js',
    find: `era_flag.assiplay === 0 &&
      EraChara.get(cid).tequip.get(35) &&
      condom_ejac_hit()
    ) {
      era.print('射在避孕套里');
      EraChara.get(cid).tequip.set(35, 0);`,
    replace: `      era_flag.assiplay === 0 &&
      EraChara.get(cid).tequip.get(36) && // 变异：主人侧误读助手位
      condom_ejac_hit()
    ) {
      era.print('射在避孕套里');
      EraChara.get(cid).tequip.set(36,  0);`,
    tests: ['source-check'],
    must_mention: '避孕套',
  },
  {
    desc: 'M10209 FIRST-SETTING QUE2MK 恒返回值错位（0 → 1）',
    file: 'ere/page/page-first-setting.js',
    find: 'function que2mk() {\n  return 0;\n}',
    replace: 'function que2mk() {\n  return 1;\n}',
    tests: ['event-first'],
    must_mention: 'QUE2MK 恒返回 0',
  },
  {
    desc: 'M10210 FIRST-SETTING 魔王性别男性支：童贞写入错位（1 → 0）',
    file: 'ere/page/page-first-setting.js',
    find: 'if (result === 0) {\n      EraChara.get(0).talent.set(1, 1);',
    replace: 'if (result === 0) {\n      EraChara.get(0).talent.set(1,  0);',
    tests: ['event-first'],
    must_mention: '四个分支各自的 TALENT/CFLAG 写入',
  },
  {
    desc: 'M10211 FIRST-SETTING 魔王性别女性支：男人写入错位（0 → 1）',
    file: 'ere/page/page-first-setting.js',
    find: '} else if (result === 1) {\n      EraChara.get(0).talent.set(1, 0);\n      EraChara.get(0).talent.set(122, 0);',
    replace:
      '} else if (result === 1) {\n      EraChara.get(0).talent.set(1,  0);\n      EraChara.get(0).talent.set(122,  1);',
    tests: ['event-first'],
    must_mention: '四个分支各自的 TALENT/CFLAG 写入',
  },
  {
    desc: 'M10212 FIRST-SETTING 魔王性别扶她支：扶她写入错位（1 → 0）',
    file: 'ere/page/page-first-setting.js',
    find: '} else if (result === 2) {\n      EraChara.get(0).talent.set(1, 1);\n      EraChara.get(0).talent.set(122, 0);\n      EraChara.get(0).talent.set(121, 1);',
    replace:
      '} else if (result === 2) {\n      EraChara.get(0).talent.set(1,  1);\n      EraChara.get(0).talent.set(122,  0);\n      EraChara.get(0).talent.set(121,  0);',
    tests: ['event-first'],
    must_mention: '四个分支各自的 TALENT/CFLAG 写入',
  },
  {
    desc: 'M10213 FIRST-SETTING 魔王性别少年支：未熟写入错位（1 → 0）',
    file: 'ere/page/page-first-setting.js',
    find: 'EraChara.get(0).talent.set(135, 1);',
    replace: 'EraChara.get(0).talent.set(135,  0);',
    tests: ['event-first'],
    must_mention: '四个分支各自的 TALENT/CFLAG 写入',
  },
  {
    desc: 'M10214 FIRST-SETTING 肉棒尺寸写入偏移（result → result+1）',
    file: 'ere/page/page-first-setting.js',
    find: 'EraChara.get(0).talent.set(318, result);\n      return result;',
    replace:
      'EraChara.get(0).talent.set(318,  result + 1);\n      return result;',
    tests: ['event-first'],
    must_mention: 'ask_penis_size 写 chara(0).chara.阴茎的状态',
  },
  {
    desc: 'M10215 FIRST-SETTING 狂王性别写入偏移（result → result+1）',
    file: 'ere/page/page-first-setting.js',
    find: 'era_flag.crazylord_gender = result;',
    replace: 'era_flag.crazylord_gender = result + 1;',
    tests: ['event-first'],
    must_mention: 'ask_kuangwang_sex 写 game.system.狂王性别',
  },
  {
    desc: 'M10216 FIRST-SETTING 跳过肉棒尺寸的条件写反（!== 1 → !== 0）',
    file: 'ere/page/page-first-setting.js',
    find: 'if (maou_sex !== 1) {',
    replace: 'if (maou_sex !== 0) {',
    tests: ['event-first'],
    must_mention: '跳过肉棒尺寸一问',
  },
  {
    desc: 'M10217 FIRST-SETTING 初吻对象初值写反（-1 → 1）',
    file: 'ere/page/page-first-setting.js',
    find: 'EraChara.get(0).cflag.set(16, -1);',
    replace: 'EraChara.get(0).cflag.set(16,  1);',
    tests: ['event-first'],
    must_mention: '开局直线赋值逐项一致',
  },
  // —— #502：sengen_video_de（侵略流程的每日衰减）与宣言数真读 ——
  {
    desc: 'M10744 流行度的骰子判定恒真（SIF RAND:3 改 if (true)，#502）',
    file: 'ere/event/event-nextday.js',
    find: '  if (rand(3)) {',
    replace: '  if (true) { // 变异：骰子恒真',
    tests: ['event-nextday'],
    must_mention: 'RAND:3 的上界',
  },
  {
    desc: 'M10745 过时倒计时的清零条件改坏（<= 0 改 <= -1，#502）',
    file: 'ere/event/event-nextday.js',
    find: '  if (era_exflag.crystal_ball_expire <= 0) {',
    replace:
      '  if (era_exflag.crystal_ball_expire <= -1) { // 变异：清零条件改坏',
    tests: ['event-nextday'],
    must_mention: '9013 落到 0 → 两段清零',
  },
  {
    desc: 'M10746 流行度的清零条件改坏（<= 0 改 === 0，负值不再清零，#502）',
    file: 'ere/event/event-nextday.js',
    find: '  if (era_exflag.crystal_ball_popularity <= 0) {',
    replace:
      '  if (era_exflag.crystal_ball_popularity === 0) { // 变异：负值漏过',
    tests: ['event-nextday'],
    must_mention: '9012 落到 -1 → 第二段清零',
  },
  {
    desc: 'M10747 宣言数退回硬编码 0（EX_FLAG:9012 真读删除，#502）',
    file: 'ere/event/event-turnend.js',
    find: '    const ex_flag_9012 = era_exflag.crystal_ball_popularity;',
    replace: '    const ex_flag_9012 = 0; // 变异：退回硬编码',
    tests: ['event-turnend'],
    must_mention: '流行度 6 → 当日衰减为 5',
  },
  // —— #508：自动调教三连的调教窗口与回合尾部结算接入 ——
  {
    desc: 'M11000 回合结算不开调教窗口（删 beginTrain——自动调教三连的 SOURCE/PALAM 写全被引擎静默丢弃；夹具里 tflag 二段写先炸）',
    file: 'ere/system/turnend-settle.js',
    find: '  era.beginTrain(...era.getAddedCharacters());',
    replace: '  // 变异：不开调教窗口',
    tests: ['event-turnend'],
    must_mention: 'key error in getter/setter! key (tflag:0)',
  },
  {
    desc: 'M11001 回合结算不关调教窗口（删 endTrain——调教域表不删）',
    file: 'ere/system/turnend-settle.js',
    find: '  era.endTrain();',
    replace: '  // 变异：不关窗口',
    tests: ['event-turnend'],
    must_mention: '开窗在关窗之前',
  },
  {
    desc: 'M11002 回合尾部不调 AUTOTRAIN（PALAM → 珠/能力的结算整段丢失）',
    file: 'ere/system/turnend-settle.js',
    find: '  await autotrain_mod.autotrain();',
    replace: '  // 变异：不调 AUTOTRAIN',
    tests: ['event-turnend'],
    must_mention: 'AUTOTRAIN 跑在调教窗口里',
  },
  {
    desc: 'M11003 FORMAT 循环不逐角色指 TARGET 指针（format_autotrain 写到旧指针上）',
    file: 'ere/system/turnend-settle.js',
    find: '    era_flag.target = cid;',
    replace: '    // 变异：不指 TARGET 指针',
    tests: ['event-turnend'],
    must_mention: '常时发情的 3000 起步必须落进 palam（窗口开着的直接证据）',
  },
  {
    desc: 'M11470 CHARADEAD_CHECK 存活条件取反（BASE:0 > 0 改成 >= 0：体力 0 也算存活，死亡判定整段不可达）',
    file: 'ere/event/event-aftertrain.js',
    find: '  if ((EraChara.get(target).base.get(0) || 0) > 0) {\n    return 0;\n  }',
    replace:
      '  if ((EraChara.get(target).base.get(0) || 0) >= 0) { // 变异：0 也算存活\n    return 0;\n  }',
    tests: ['event-charadead'],
    must_mention: '奴隶死亡',
  },
  {
    desc: 'M11471 CHARADEAD_CHECK 濒死自动结束的钳值 1 改成 2（FLAG:35 开关下体力应钳到 1）',
    file: 'ere/event/event-aftertrain.js',
    find: '\n      EraChara.get(target).base.set(0, 1);',
    replace: '      EraChara.get(target).base.set(0,  2); // 变异：钳值错',
    tests: ['event-charadead'],
    must_mention: '钳到 1',
  },
  {
    desc: 'M11472 CHARADEAD_CHECK 菲娅线条件取反（目标条件 target === GETCHARA(35) 改成 !==：非菲娅的调教也会被推线）',
    file: 'ere/event/event-aftertrain.js',
    find: '  if (route >= 160 && route < 170 && target === get_chara(35)) {',
    replace:
      '  if (route >= 160 && route < 170 && target !== get_chara(35)) { // 变异：条件取反',
    tests: ['event-charadead'],
    must_mention: '菲娅线推进',
  },
  {
    desc: 'M11473 CHARADEAD_CHECK 死亡旗写错段（FLAG:(NO+999) 改成 NO+199——与 eventend 的删除旗撞段）',
    file: 'ere/event/event-aftertrain.js',
    find: '    era_flag.set(target + 999, -2);',
    replace: '    era_flag.set(target + 199, -2); // 变异：段错',
    tests: ['event-charadead'],
    must_mention: 'FLAG:(31+999)',
  },
  {
    desc: 'M11474 CHARADEAD_CHECK 威压感门槛 >= 3 改成 >= 4（杀害数 3 不再授予）',
    file: 'ere/event/event-aftertrain.js',
    find: '  if (era_flag.kill_count >= 3 && !EraChara.get(0).talent.get(93)) {',
    replace:
      '  if (era_flag.kill_count >= 4 && !EraChara.get(0).talent.get(93)) {',
    tests: ['event-charadead'],
    must_mention: '威压感',
  },
  {
    desc: 'M11475 CHARADEAD_CHECK 威压感只播报不落素质（漏写 TALENT:MASTER:93 = 1）',
    file: 'ere/event/event-aftertrain.js',
    find: '    EraChara.get(0).talent.set(93, 1);',
    replace: '    // 变异：漏写威压感素质',
    tests: ['event-charadead'],
    must_mention: '威压感：杀害数累计到 3',
  },
  {
    desc: 'M11476 CHARADEAD_CHECK 魔王死亡无候补分支不回标题（GAMEOVER 后游戏继续）',
    file: 'ere/event/event-aftertrain.js',
    find: '      await era.input();\n      return begin(STATE.TITLE);',
    replace:
      '      await era.input();\n      // 变异：GAMEOVER 后不结束，游戏继续',
    tests: ['event-charadead'],
    must_mention: 'GAMEOVER 以 TITLE 转场离开',
  },
  {
    desc: 'M11477 EVENTEND 死亡删除分支漏调 party_char_del（队伍数据不复位就除名）',
    file: 'ere/system/train/train-end.js',
    find: '  party_char_del(cid);',
    replace: '  // 变异：漏调 party_char_del',
    tests: ['event-charadead'],
    must_mention: 'party_del 复位',
  },
  {
    desc: 'M11578 EVENTFIRST 的冒险者性别播种写成 0（旧引擎是 -1，#547）',
    file: 'ere/event/event-first.js',
    find: `  era_global.adventurer_gender = -1;`,
    replace: `  era_global.adventurer_gender = 0; // 变异：播种值错档`,
    tests: ['event-first'],
    must_mention: '初始化写入（随机）',
  },
  {
    desc: 'M11579 EVENTTURNEND 的反作弊闸门取反（开着检查、关了执行，#547）',
    file: 'ere/event/event-turnend.js',
    find: '  if (!era_modsave.anti_cheat) {\n    const checked = await debug_check();',
    replace:
      '  if (era_modsave.anti_cheat) {\n    const checked = await debug_check(); // 变异：闸门取反',
    tests: ['event-turnend'],
    must_mention: '反作弊 1 时跳过 DEBUG_CHECK',
  },
  {
    desc: 'M11580 EVENTTURNEND 的反作弊闸门删除（开关失效，恒执行 DEBUG_CHECK，#547）',
    file: 'ere/event/event-turnend.js',
    find: '  if (!era_modsave.anti_cheat) {\n    const checked = await debug_check();',
    replace:
      '  if (true) {\n    const checked = await debug_check(); // 变异：闸门删除',
    tests: ['event-turnend'],
    must_mention: '反作弊 1 时跳过 DEBUG_CHECK',
  },
  // —— #547 返工轮（验收第 3 条）：M11589 守 LOADGLOBAL 镜像 ——
  {
    desc: 'M11589 eventload 漏 LOADGLOBAL 镜像（global 表不回最近保存值，#547 返工 3）',
    file: 'ere/event/event-load.js',
    find: '  await era.loadGlobal();',
    replace: '  // 变异：漏 LOADGLOBAL 镜像',
    tests: ['event-load'],
    must_mention: '钩子链必须真的调用 era.loadGlobal',
  },
  // —— #814：读档与苏生共用的待机档归一 ——
  {
    desc: 'M15860 待机档归一变成空操作（0.1.0 存档里的状态 1 与苏生出来的角色都留在四个操作页之外，#814）',
    file: 'ere/system/chara/chara-init.js',
    find: '  if ((EraChara.get(cid).cflag.get(1) || 0) === 1) {\n    EraChara.get(cid).cflag.set(1, 0);\n  }',
    replace: '  // 变异：漏掉待机档归一',
    tests: ['event-load', 'page-shop-labo'],
    must_mention: '待机档归 0（在城里可操作）',
  },
  // —— #814：两个奴隶加入点直接给「在城里可操作」的状态 ——
  {
    desc: 'M15862 ENDING_1 漏写菲娅的状态（她停在角色文件的待机档，不读档的会话里四个操作页都不放行）',
    file: 'ere/system/ending/ending-screen.js',
    find: '  EraChara.get(35).cflag.set(1, 0);\n',
    replace: '  // 变异：删掉菲娅的状态写入\n',
    tests: ['page-ending'],
    test_name:
      '【验收 1】FLAG:81 满 10000：ending_1 演出一次、菲娅入队并初始化、FLAG:82 = 1、威望 +10',
    must_mention: '加入点直接给可操作状态',
  },
  {
    desc: 'M15863 char_gift 漏写贡品的状态（同 M15862，收下之后这一整个会话都不放行）',
    file: 'ere/system/ending/ending-screen.js',
    find: '      EraChara.get(a).cflag.set(1, 0);\n',
    replace: '      // 变异：删掉贡品的状态写入\n',
    tests: ['page-ending'],
    test_name:
      'ending_3/4/5：横幅 + char_gift(arg) 收下预设角色 → 领域 flag 走 1→2、威望 +10（表驱动三档）',
    must_mention: '加入点直接给可操作状态',
  },
  // —— #572：结局与日循环菜单的选项按钮化 ——
  {
    desc: 'M12000 char_gift 的 [0]/[1] 收下询问退回纯文本行',
    file: 'ere/system/ending/ending-screen.js',
    find: "      era.printButton('收下她吧', 0);",
    replace: "      era.print('[0] 收下她吧  [1] 另外挑选'); // 变异",
    tests: ['page-ending'],
    must_mention: '输入不合法！请输入以下值之一：',
  },
  {
    desc: 'M12001 char_gift 性格子菜单退回纯文本行（八档点不动）',
    file: 'ere/system/ending/ending-screen.js',
    find: "      era.printButton('- 慈爱', 0);",
    replace:
      "      era.print('[0] - 慈爱　　[1] - 自信家　[2] - 懦弱　　'); // 变异",
    tests: ['page-ending'],
    must_mention: '性格菜单',
  },
  {
    desc: 'M12002 char_gift 发色受理集漏掉未显示的 11 号色（rule 收紧到按钮集）',
    file: 'ere/system/ending/ending-screen.js',
    find: "{ rule: '(?:10|11|[1-9])' }",
    replace: "{ rule: '[1-9]|10' } // 变异：11 号色被拒",
    tests: ['page-ending'],
    must_mention: '未显示的 11 号色仍可键入',
  },
  {
    desc: 'M12003 char_gift 终局三项退回纯文本行',
    file: 'ere/system/ending/ending-screen.js',
    find: "    era.printButton('再换一个', 1);",
    replace: "    era.print('[1] 再换一个'); // 变异",
    tests: ['page-ending'],
    must_mention: '终局询问',
  },
  {
    desc: 'M12004 扶她化确认的两项退回纯文本行',
    file: 'ere/event/event-nextday.js',
    find: "  era.printButton('- 好的', 0);",
    replace: "  era.print('[0] - 好的'); // 变异",
    tests: ['event-nextday'],
    must_mention: '输入不合法！请输入以下值之一：',
  },
  {
    desc: 'M12005 处女献上确认的两项退回纯文本行',
    file: 'ere/event/event-nextday.js',
    find: "  era.printButton('- 等你很久了！', 0);",
    replace: "  era.print('[0] - 等你很久了！'); // 变异",
    tests: ['event-nextday'],
    must_mention: '输入不合法！请输入以下值之一：',
  },
  {
    desc: 'M12006 安全套确认的两项退回纯文本行',
    file: 'ere/event/event-nextday.js',
    find: "    era.printButton('- 安全第一！', 0);",
    replace: "    era.print('[0] - 安全第一！'); // 变异",
    tests: ['event-nextday'],
    must_mention: '输入不合法！请输入以下值之一：',
  },
  // —— #597：收尾的 PRINTL 只结束上一行、空源码行不产生输出（语义见
  //    CONTEXT.md「输出 API 的排版与对齐」）。四条各把空行补回去
  //    （旧形式），三条守住空行不许删 ——
  {
    desc: 'M12114 调教后性交的「回到床上做了…」之后补回空行（空源码行不产生输出，#597）',
    file: 'ere/event/event-aftertrain.js',
    find: '  // 上一行已结束当前行；空源码行不产生输出，这里不补空行（#597；',
    replace:
      "  era.print(''); // 变异：照「空源码行＝空行」翻译的旧形式\n  // 上一行已结束当前行；空源码行不产生输出，这里不补空行（#597；",
    tests: ['event-aftertrain'],
    must_mention: 'aftertrain_sex_check：这里不补空行',
  },
  {
    desc: 'M12115 调教后肛门性交的同款补回空行',
    file: 'ere/event/event-aftertrain.js',
    find: '  // （空源码行不产生输出）：上一行的 PRINTFORML',
    replace:
      "  era.print(''); // 变异：照「空源码行＝空行」翻译的旧形式\n  // （332 行是空源码行、333 行是 A 经验播报）：331 行的 PRINTFORML",
    tests: ['event-aftertrain'],
    must_mention: 'aftertrain_analsex_check：这里不补空行',
  },
  {
    desc: 'M12116 示众台涂鸦行与总结行之间补回空行（PRINTL 只收 PRINT 串那一行）',
    file: 'ere/event/event-nextday-pillory.js',
    file: 'ere/kojo/event-nextday-pillory/pillory.kojo',
    find: "  - '%TARGET%被各种侮辱的涂鸦写在身上了……'",
    replace:
      "  - content: '' # 变异：补一条空行\n  - '%TARGET%被各种侮辱的涂鸦写在身上了……'",
    tests: ['event-nextday'],
    must_mention: '里程碑行与总结行之间不夹空行（只收尾，#597）',
    engine: true,
  },
  {
    desc: 'M12117 安息日仪式播报之后补回空行（空源码行不产生输出，#597）',
    file: 'ere/event/event-sabbath.js',
    find: '  // 仪式播报之后是空源码行（没有换行输出），故不补空行',
    replace:
      '  era.println(); // 变异：照「空源码行＝空行」翻译的旧形式\n  // 仪式播报之后是空源码行（没有换行输出），故不补空行',
    tests: ['event-sabbath'],
    must_mention: '整段只有段首那一个空行',
  },
  {
    desc: 'M12118 魔族化 152 支的空行删除（前一句已收尾，空行由它来）',
    file: 'ere/event/event-nextday.js',
    find: "    era.print(''); // PRINTFORML（空行）\n  } else {",
    replace: '    // 变异：末句后的空行删除\n  } else {',
    tests: ['event-nextday'],
    must_mention: '末句的空行在末句之后（末尾恰有一个空行）',
  },
  {
    desc: 'M12119 魔族化 140 支的空行删除（前一句已收尾，空行由它来）',
    file: 'ere/event/event-nextday.js',
    find: "    era.print(''); // PRINTFORML（空行）\n  }\n",
    replace: '    // 变异：末句后的空行删除\n  }\n',
    tests: ['event-nextday'],
    must_mention: '末句的空行在末句之后（末尾恰有一个空行）',
  },
  {
    desc: 'M12120 取得疯狂播报之后的空行删除（播报已收尾，空行由它来）',
    file: 'ere/event/event-addict.js',
    find: '    era.println(); // 空行：三条播报之后隔一行\n    set_talent(cid, 123, 1);',
    replace:
      '    // 变异：取得疯狂播报之后的空行删除\n    set_talent(cid, 123, 1);',
    tests: ['event-addict'],
    must_mention: '取得播报之后紧跟一个空行',
  },
  // —— #597 返工：容易被误删的空行（这一批的代表处；同类分组成员见
  //    issue 的返工评论）——
  {
    desc: 'M12128 初调教开场的空行删除（开场句已收尾，空行由它来）',
    file: 'ere/event/event-beforetrain.js',
    find: "    era.print(''); // 空行：开场句已收尾，此行补空行",
    replace: '    // 变异：初调教开场的空行删除',
    tests: ['event-beforetrain'],
    must_mention: '初调教开场：这一行之后是真空行（不许删）',
    engine: true,
  },
  {
    desc: 'M12129 禁断症状结算的收尾空行删除（候选函数已收尾）',
    file: 'ere/event/event-addict.js',
    find: '  era.println(); // 空行：候选函数收尾之后隔一行',
    replace: '  // 变异：禁断症状结算的收尾空行删除',
    tests: ['event-addict'],
    must_mention: 'W < 5 废人支的收尾：末尾是真空行',
  },
  {
    // E 类（角色信息展示前后成对的两个空行）的代表处：前一行的空行先让出
    // 一行、后一行的再让一行，`show_chara_info` 之后收尾；只删其中一个即少一行
    desc: 'M12270 角色信息之前的空行删除（前后成对，删一个即少一行）',
    file: 'ere/event/enter-enemy.js',
    find: '    era.println(); // 空行：信息展示前隔一行',
    replace: '    // 变异：角色信息之前的空行删除',
    tests: ['enter-enemy'],
    must_mention: '角色信息之前的两个空行都在',
  },

  // —— #612：按钮正文的「- 」分隔符（全库普查，来源 #595 验收）——
  {
    desc: 'M12304 ending_1 的 [0] 继续丢掉「- 」',
    file: 'ere/system/ending/ending-screen.js',
    find: "era.printButton('- 世界这么大，我想再去看看！', 0);",
    replace:
      "era.printButton('世界这么大，我想再去看看！', 0); // 变异：丢掉「- 」",
    tests: ['page-ending'],
    must_mention: '正文带显示文本的「- 」',
  },

  // —— #615：print 正文的尾换行（first-setting.js 的狂王性别一问） ——
  {
    desc: 'M12249 狂王性别一问的两条 PRINTL 并回一次 print（内部 \\n——显示行数同、Row 数少一个）',
    file: 'ere/page/page-first-setting.js',
    find: "  era.print('狂王是支配这个地区的领主');\n  era.print('继承了曾经封印你的勇者的血统，打算把你再次封印');",
    replace:
      "  era.print(\n    '狂王是支配这个地区的领主\\n继承了曾经封印你的勇者的血统，打算把你再次封印',\n  ); // 变异：#615 之前的并法",
    tests: ['event-first'],
    must_mention: ':902 的首行',
  },

  {
    desc: 'M12904 EQUIP_COM 链不执行（source-check 装备持续效果循环被架空——眼罩/振动器位静默）',
    file: 'ere/system/train/source-check.js',
    find: '    await equip_com_family.call(com);',
    replace: '    // 变异：装备持续效果不执行',
    tests: ['com-sm'],
    must_mention: '眼罩位真身执行',
  },

  // —— #649（F3）：结局缺陷修复 ——
  {
    desc: 'M13050 endreset 嘉德清场检查回读银黑桃线值 2814（#649 改正的回退）',
    file: 'ere/system/ending/endcheck.js',
    find: '  if (get_chara(33) < 0 && era_exflag.route_33 < 500) {',
    replace: '  if (get_chara(33) < 0 && era_exflag.route_21 < 500) {',
    tests: ['endcheck'],
    must_mention: '嘉德 >= 500 不得清',
  },
  {
    desc: 'M13051 END31 死调用复活（#649 删除的回退：2803 非零时打印 END31）',
    file: 'ere/system/ending/endcheck.js',
    find: `  // 尾部无 END31 调用：EX_FLAG:2803（失控奴隶号）的消费者是 debug_check
  // （event-turnend.js），#649 删除了全库无定义的 END31 死引用
}`,
    replace: `  // 变异：END31 死调用复活
  if ((era.get('exflag:2803') || 0) !== 0) {
    era.print('END31');
  }
}`,
    tests: ['endcheck'],
    must_mention: 'END31 死调用已删',
  },
  {
    desc: "M13052 数据表 END713 的节号键回挪 '713'（#649 挪正的回退）",
    file: 'ere/data/ending-scripts-const.js',
    find: `    13: {
      steps: [],
    },`,
    replace: `    713: {
      steps: [],
    }`,
    tests: ['page-ending'],
    must_mention: '必须登记在节号 13',
  },
  {
    desc: 'M13053 END 分派循环混入无脚本的族 2（#649 缩圈的回退：族 2 调用抛空间外错）',
    file: 'ere/system/ending/endcheck.js',
    find: '    for (const family of [7, 10, 11, 14]) {',
    replace: '    for (const family of [2, 7, 10, 11, 14]) {',
    tests: ['endcheck'],
    must_mention: '不在声明的编号空间内',
  },
  {
    desc: 'M13054 ending_input 的 CASEELSE 复活（#649 删除的回退：写 FLAG 侧）',
    file: 'ere/system/ending/ending-screen.js',
    find: `    } else {
      // 未分档的线号（5/6/8-14 各角色线）：无活调用点，原 CASEELSE 整档已删
      // （#649）——落进来静默返回，不印文本、不写任何 flag 侧
    }`,
    replace: `    } else {
      // 变异：CASEELSE 复活
      if (result === 1) {
        era.print('此处剧情尚未做好');
        await era.waitAnyKey();
        const flag_no = 2800 + local;
        era.set(\`flag:\${flag_no}\`, (era.get(\`flag:\${flag_no}\`) || 0) + 100);
      }
    }`,
    tests: ['page-ending'],
    must_mention: 'FLAG 侧不得写入',
  },
  {
    desc: 'M13055 END 族声明空间扩回 2..15（#649 缩圈的回退：无脚本的族回到空间内）',
    file: 'ere/system/ending/ending-family.js',
    find: "const END_FAMILY = new DispatchFamily('END', [7, 10, 11, 14]);",
    replace:
      "const END_FAMILY = new DispatchFamily('END', [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);",
    tests: ['endcheck'],
    must_mention: '族 2（无脚本）必须在声明空间外',
  },
  {
    desc: 'M13056 菲娅线 Bad Ending 占位段的收尾 += 1 被拆（-10 重播检查消失）',
    file: 'ere/data/ending-scripts-const.js',
    find: `    '-1': {
      steps: [
        ['d'],
        ['w', '菲娅线 Bad Ending'],
        ['w', '此处剧情尚未做好'],
        ['exflag', 2807, 1],
      ],
    },`,
    replace: `    '-1': {
      steps: [
        ['d'],
        ['w', '菲娅线 Bad Ending'],
        ['w', '此处剧情尚未做好'],
      ],
    },`,
    tests: ['endcheck'],
    must_mention: '演出收尾 += 1 置个位',
  },
  {
    desc: 'M13057 END 分派循环丢族 7（菲娅线当天不再命中）',
    file: 'ere/system/ending/endcheck.js',
    find: '    for (const family of [7, 10, 11, 14]) {',
    replace: '    for (const family of [10, 11, 14]) {',
    tests: ['endcheck'],
    must_mention: '族 7 线值 20 必须以小节 2 命中',
  },
  {
    desc: 'M13058 END 分派循环丢族 10（嘉德线当天不再命中）',
    file: 'ere/system/ending/endcheck.js',
    find: '    for (const family of [7, 10, 11, 14]) {',
    replace: '    for (const family of [7, 11, 14]) {',
    tests: ['endcheck'],
    must_mention: '族 10 线值 510 必须以小节 51 命中',
  },
  {
    desc: 'M13059 END 分派循环丢族 11（黑方片线当天不再命中）',
    file: 'ere/system/ending/endcheck.js',
    find: '    for (const family of [7, 10, 11, 14]) {',
    replace: '    for (const family of [7, 10, 14]) {',
    tests: ['endcheck'],
    must_mention: '族 11 线值 20 必须以小节 2 命中',
  },
  {
    desc: 'M13060 END 分派循环丢族 14（银黑桃线当天不再命中）',
    file: 'ere/system/ending/endcheck.js',
    find: '    for (const family of [7, 10, 11, 14]) {',
    replace: '    for (const family of [7, 10, 11]) {',
    tests: ['endcheck'],
    must_mention: '族 14 线值 300 必须以小节 30 命中',
  },
  {
    desc: 'M13061 END 分派循环负线值检查（-10 不再分发，Bad Ending 播不出）',
    file: 'ere/system/ending/endcheck.js',
    find: '      if (stage % 10 === 0) {',
    replace: '      if (stage % 10 === 0 && stage >= 0) {',
    tests: ['endcheck'],
    must_mention: '演出收尾 += 1 置个位',
  },
  {
    desc: 'M13062 数据表 END7_-1 的占位标题被改写',
    file: 'ere/data/ending-scripts-const.js',
    find: "        ['w', '菲娅线 Bad Ending'],",
    replace: "        ['w', '菲娅线 坏结局'],",
    tests: ['endcheck'],
    must_mention: '当天分派必须命中 Bad Ending 占位演出（标题）',
  },
  {
    desc: "M13063 数据表 END7_-1 的节号键被挪走（'-1' → '-2'，分派查不到）",
    file: 'ere/data/ending-scripts-const.js',
    find: "    '-1': {",
    replace: "    '-2': {",
    tests: ['endcheck'],
    must_mention: '演出收尾 += 1 置个位',
  },
  // —— #650 F4 缺陷回归检查 ——
  {
    desc: 'M13102 ENTER_ENEMY：月末检查复活（每日来袭变月末才来）',
    file: 'ere/event/enter-enemy.js',
    find: `  // LOCAL = 10 写死（早退阈值用）：原月末检查要求 DAY:2 > LOCAL，该检查
  // 被注释掉的功能不恢复，每日来袭（#574 第 4 条）`,
    replace: `  const local_month = 10; // 变异：月末检查复活
  if (
    era_flag.date > local_month &&
    arg0 === 0 &&
    (era.get('flag:60') || 0) < 300
  ) {
    return 0;
  }`,
    tests: ['enter-enemy'],
    must_mention: '月末检查已删：日 28 仍每日来袭',
  },
  {
    desc: 'M13104 WITHDRAWAL：废人化生效素质回退成未声明的 19 号',
    file: 'ere/event/event-addict.js',
    find: `  await era.printAndWait(\`\${name}的精神【崩坏】了……\`);
  set_talent(cid, 9, 1);`,
    replace: `  await era.printAndWait(\`\${name}的精神【崩坏】了……\`);
  set_talent(cid, 19, 1);`,
    tests: ['event-addict'],
    must_mention: '播报【崩坏】必须实际写入 TALENT:9',
  },
  {
    desc: 'M13105 EVENTCOMEND：助手死亡代词回退成目标侧',
    file: 'ere/event/event-comend.js',
    find: '    era.print(`对${she(era_flag.assi)}做什么都不再有反应了……`);',
    replace:
      '    era.print(`对${she(era_flag.target)}做什么都不再有反应了……`);',
    tests: ['event-comend'],
    must_mention: '分支 3：助手体力 <= 0 → 助手死亡消息',
  },
  {
    desc: 'M13106 MUSEUM：造型王双倍回退成只翻显示值（实际入账不计双倍）',
    file: 'ere/event/event-museum.js',
    find: '  if (EraChara.get(0).talent.get(329)) lv *= 2;\n  EraChara.get(0).exp.set(80, EraChara.get(0).exp.get(80) + lv);',
    replace:
      '  EraChara.get(0).exp.set(80, EraChara.get(0).exp.get(80) + lv);\n  if (EraChara.get(0).talent.get(329)) lv *= 2;',
    tests: ['event-museum'],
    must_mention: '已有造型王双倍加成计入实际入账与显示',
  },
  {
    desc: 'M13107 SPECIALSKIL：嫉妒移除回退成打印 32 号（压抑）的名字',
    file: 'ere/system/train/get-specialtalent.js',
    find: '      line += `【${talent_name(84)}】`;',
    replace: '      line += `【${talent_name(32)}】`;',
    tests: ['event-get-specialtalent'],
    must_mention: '84 号（嫉妒）消失必须打印 84 号自身的名字',
  },
  {
    desc: 'M13103 BANISHMENT：选项 1 的男性条件被删（女性也拒绝复活）',
    file: 'ere/event/event-banishment.js',
    find: `    if (result === 1 && has(cid, 'talent', 122)) {`,
    replace: `    if (result === 1) {`,
    tests: ['event-execution'],
    must_mention: '施予男性化的诅咒',
  },
  {
    desc: 'M14150 source_check_up_b 胸围素质组乘算改回私处源（SOURCE:17 → SOURCE:1）',
    file: 'ere/system/train/source-check.js',
    find: `  if (busts) {
    for (const [t, rate] of busts) {
      if (tal(t)) {
        set_src(source, times(src(source), rate));
        break;
      }
    }
  }`,
    replace: `  if (busts) {
    for (const [t, rate] of busts) {
      if (tal(t)) {
        set_src(1, times(src(1), rate));
        break;
      }
    }
  }`,
    tests: ['source-check'],
    test_name:
      'source_check_up_b：胸围素质组八档乘算乳房快感的源（SOURCE:17，先于 local0 取值）',
    must_mention: '胸围素质 253 档乘算乳房源',
  },
  {
    desc: 'M14151 BUST_RATES 253 档倍率 2.5 改 2.6',
    file: 'ere/system/train/source-check.js',
    find: '  [253, 2.5],',
    replace: '  [253, 2.6],',
    tests: ['source-check'],
    test_name:
      'source_check_up_b：胸围素质组八档乘算乳房快感的源（SOURCE:17，先于 local0 取值）',
    must_mention: '胸围素质 253 档乘算乳房源',
  },
  {
    desc: 'M14152 BUST_RATES 119 档倍率 0.7 改 0.6',
    file: 'ere/system/train/source-check.js',
    find: '  [119, 0.7],',
    replace: '  [119, 0.6],',
    tests: ['source-check'],
    test_name:
      'source_check_up_b：胸围素质组八档乘算乳房快感的源（SOURCE:17，先于 local0 取值）',
    must_mention: '胸围素质 119 档乘算乳房源',
  },
  // —— #710：确认框的按钮化 ——
  {
    desc: 'M14246 precipitate_withdrawal 的喂药确认两枚键退回纯文本行',
    file: 'ere/event/event-addict.js',
    find: "    era.printButton('- 好的', 0);\n    era.printButton('- 不要', 1);",
    replace:
      "    era.print(' [0] - 好的'); // 变异：纯文本\n    era.print(' [1] - 不要');",
    tests: ['event-addict'],
    must_mention: '喂药确认是按钮',
  },
  {
    desc: 'M14248 offer_release_seal 的解封二选一退回纯文本行',
    file: 'ere/system/train/get-specialtalent.js',
    find: "    era.printButton('- 保留封印', 0);\n    era.printButton('- 解开封印', 1);",
    replace:
      "    era.print(' [0] - 保留封印'); // 变异：纯文本\n    era.print(' [1] - 解开封印');",
    tests: ['event-get-specialtalent'],
    must_mention: '解封二选一是按钮',
  },
  // —— #711：结局脚本与口上的纯文本选项改按钮 ——
  {
    desc: 'M14300 ending-family 的 btn 步退回纯文本（选项按钮没了编号）',
    file: 'ere/system/ending/ending-family.js',
    find: `      for (const [accelerator, content] of a) {
        era.printButton(content, accelerator);
      }`,
    replace: `      for (const [accelerator, content] of a) {
        era.print(interpolate(content)); // 变异：选项按钮退回纯文本
      }`,
    tests: ['page-ending'],
    must_mention: '选项行是按钮',
  },
  {
    desc: 'M14301 ending-family 的 btn 步在按钮之后夹一次等键（白名单被清空）',
    file: 'ere/system/ending/ending-family.js',
    find: `        era.printButton(content, accelerator);
      }
    } else if (op === 'f') {`,
    replace: `        era.printButton(content, accelerator);
      }
      await era.waitAnyKey(); // 变异：按钮与下一次 INPUT 之间夹了一次等键
    } else if (op === 'f') {`,
    tests: ['page-ending'],
    must_mention: '的越界输入必须被引擎拒收',
  },
  {
    desc: 'M14302 END7_2 的点头/摇头选项退回纯文本（按钮变回手写编号行）',
    file: 'ere/data/ending-scripts-const.js',
    find: `        [
          'btn',
          [
            [1, '点头'],
            [2, '摇头'],
          ],
        ],`,
    replace: `        ['w', '[1] 点头 [2] 摇头'],`,
    tests: ['page-ending'],
    must_mention: '选项行是按钮',
  },
  {
    desc: 'M14303 END7_2 的按钮之后夹一次 FORCEWAIT（白名单被清空）',
    file: 'ere/data/ending-scripts-const.js',
    find: `        [
          'btn',
          [
            [1, '点头'],
            [2, '摇头'],
          ],
        ],
        ['inconseq', 7],`,
    replace: `        [
          'btn',
          [
            [1, '点头'],
            [2, '摇头'],
          ],
        ],
        ['f'], // 变异：按钮与读输入的 inconseq 之间夹了一次等键
        ['inconseq', 7],`,
    tests: ['page-ending'],
    must_mention: '的越界输入必须被引擎拒收',
  },
  {
    desc: 'M14304 END7_12 的进入结局询问退回纯文本（按钮变回手写编号行）',
    file: 'ere/data/ending-scripts-const.js',
    find: `              ['l', '可以达成菲娅的魔界公主end，想要进入这个结局吗？'],
              [
                'btn',
                [
                  [1, '好的'],
                  [2, '唔，还是算了'],
                  [3, '明天再问我可以喵？'],
                ],
              ],`,
    replace: `              ['l', '可以达成菲娅的魔界公主end，想要进入这个结局吗？'],
              ['w', '[1]好的 [2]唔，还是算了 [3]明天再问我可以喵？'],`,
    tests: ['page-ending'],
    must_mention: '选项行是按钮',
  },
  {
    desc: 'M14305 END7_12 的询问按钮之后夹一次 FORCEWAIT（白名单被清空）',
    file: 'ere/data/ending-scripts-const.js',
    find: `              ['l', '可以达成菲娅的魔界公主end，想要进入这个结局吗？'],
              [
                'btn',
                [
                  [1, '好的'],
                  [2, '唔，还是算了'],
                  [3, '明天再问我可以喵？'],
                ],
              ],
            ],`,
    replace: `              ['l', '可以达成菲娅的魔界公主end，想要进入这个结局吗？'],
              [
                'btn',
                [
                  [1, '好的'],
                  [2, '唔，还是算了'],
                  [3, '明天再问我可以喵？'],
                ],
              ],
              ['f'], // 变异：按钮与读输入的 INPUT 之间夹了一次等键
            ],`,
    tests: ['page-ending'],
    must_mention: '的越界输入必须被引擎拒收',
  },
  {
    desc: 'M14306 END7_5 的按钮正文补上手写 [3] 前缀（显示成 [3] [3] 好吃！）',
    file: 'ere/data/ending-scripts-const.js',
    find: `            [3, '好吃！'],
            [4, '不怎么好吃'],`,
    replace: `            [3, '[3] 好吃！'],
            [4, '不怎么好吃'],`,
    tests: ['page-ending'],
    must_mention: '选项行是按钮',
  },
  {
    desc: 'M14307 ending_n 的结束/继续选项退回纯文本（手写编号行）',
    file: 'ere/system/ending/ending-screen.js',
    find: `  era.printButton('结束游戏', 1);
  era.printButton('继续游戏', 2);`,
    replace: `  era.print('[1] 结束游戏\\t\\t[2] 继续游戏'); // 变异：结尾选项退回纯文本`,
    tests: ['page-ending'],
    must_mention: '结尾选项是按钮',
  },
  {
    desc: 'M14308 ending_n 的按钮之后夹一次等键（白名单被清空）',
    file: 'ere/system/ending/ending-screen.js',
    find: `  era.printButton('结束游戏', 1);
  era.printButton('继续游戏', 2);
  // ending_input(EX_FLAG:2801 + 1000)`,
    replace: `  era.printButton('结束游戏', 1);
  era.printButton('继续游戏', 2);
  await era.waitAnyKey(); // 变异：按钮与 ending_input 之间夹了一次等键
  // ending_input(EX_FLAG:2801 + 1000)`,
    tests: ['page-ending'],
    must_mention: 'ending_n 的越界输入必须被引擎拒收',
  },
  {
    desc: 'M14309 ending_n 的按钮正文补上手写 [1] 前缀（显示成 [1] [1] 结束游戏）',
    file: 'ere/system/ending/ending-screen.js',
    find: `  era.printButton('结束游戏', 1);`,
    replace: `  era.printButton('[1] 结束游戏', 1);`,
    tests: ['page-ending'],
    must_mention: '结尾选项是按钮',
  },
  {
    desc: 'M14312 run_ask 的 again 判定反转（不命中直接落 else，不再重问）',
    file: 'ere/system/ending/ending-family.js',
    find: `    if (ask.again) {`,
    replace: `    if (!ask.again) {`,
    tests: ['page-ending'],
    must_mention: 'again 为真',
  },
  {
    desc: 'M14313 run_ask 的不命中兜底被拆（else 步列表不再执行）',
    file: 'ere/system/ending/ending-family.js',
    find: `    await run_steps(ask.else ?? [], ctx);`,
    replace: `    await run_steps([], ctx);`,
    tests: ['page-ending'],
    must_mention: 'again 不为真',
  },
  {
    desc: 'M14314 enter_enemy 的角色信息显示目标改回来袭模式 arg0（显示魔王/指定角色而非新勇者）',
    file: 'ere/event/enter-enemy.js',
    find: `    await show_chara_info(a, -1, rand); // （#390 真身）目标 = 刚来袭的新勇者`,
    replace: `    await show_chara_info(arg0, -1, rand); // 变异：目标改回来袭模式`,
    tests: ['enter-enemy'],
    must_mention: '信息标题应是新勇者 1 号',
  },
  {
    desc: 'M14371 SOURCE_CHECK 结算展示收尾等键删除（源一览/损耗条/参数变动未读即被下一轮换屏清掉）',
    file: 'ere/system/train/source-check.js',
    find: '  palam_up_check(ctx);\n\n  // 结算展示收尾等键（ADR-0009）：源一览、损耗条与参数变动行在上方\n  // 「‥×39」的读键之后打印，本回合的输出必须全部被玩家按键确认过，\n  // 下一轮换屏才会清掉它们——漏掉这一键，调教循环回到指令菜单的换屏\n  // 会抹掉玩家还没读的结算结果。\n  await era.waitAnyKey();\n}',
    replace: '  palam_up_check(ctx); // 变异：收尾等键删除\n}',
    tests: ['train-clear-screen-e2e'],
    must_mention: '整屏清空抹掉了未读输出',
  },
  {
    desc: 'M14600 苏生登记不检查上界（后代和近卫写入范围外旗标）',
    file: 'ere/event/event-aftertrain.js',
    find: '  if (target >= 1 && target <= 100) {',
    replace: '  if (target >= 1) {',
    tests: ['event-charadead'],
    must_mention: '死亡苏生标记：仅编号 1–100',
  },
  {
    desc: 'M14601 苏生登记下界改成 0（魔王写入未声明的苏生标记）',
    file: 'ere/event/event-aftertrain.js',
    find: '  if (target >= 1 && target <= 100) {',
    replace: '  if (target >= 0 && target <= 100) {',
    tests: ['event-charadead'],
    must_mention: '魔王不进入苏生名单',
  },
  {
    desc: 'M14602 苏生登记下界排除预设 1',
    file: 'ere/event/event-aftertrain.js',
    find: '  if (target >= 1 && target <= 100) {',
    replace: '  if (target > 1 && target <= 100) {',
    tests: ['event-charadead'],
    must_mention: '角色 1 的苏生登记范围',
  },
  {
    desc: 'M14603 苏生登记上界排除预设 100',
    file: 'ere/event/event-aftertrain.js',
    find: '  if (target >= 1 && target <= 100) {',
    replace: '  if (target >= 1 && target < 100) {',
    tests: ['event-charadead'],
    must_mention: '角色 100 的苏生登记范围',
  },
  {
    desc: 'M14604 苏生登记误用后代模板号（后代死亡变成模板预设可苏生）',
    file: 'ere/event/event-aftertrain.js',
    find: '  if (target >= 1 && target <= 100) {\n    era_flag.set(target + 999, -2);\n  }',
    replace:
      "  const death_id = require('#/system/chara/chara-pregnancy').template_no_of(target);\n  if (death_id >= 1 && death_id <= 100) {\n    era_flag.set(death_id + 999, -2);\n  }",
    tests: ['event-charadead'],
    must_mention: '苏生登记范围',
  },
  // —— #791：四条 SOURCE_CHECK_UP_* 的描述表化（M13721-M13760）——
  // 逐参数位打：描述表的每个字段各改错一次，四个变体都点名
  {
    desc: 'M13721 Ｃ 路读错源（SOURCE:0 改 SOURCE:17）',
    file: 'ere/system/train/source-check.js',
    find: '    source: 0,',
    replace: '    source: 17,',
    tests: ['source-check'],
    must_mention: 'Ｃ 快感源 = 源 ×0.5',
  },
  {
    desc: 'M13722 Ｖ 路读错源（SOURCE:1 改 SOURCE:0）',
    file: 'ere/system/train/source-check.js',
    find: '    source: 1,',
    replace: '    source: 0,',
    tests: ['source-check'],
    must_mention: 'Ｖ 快感源 = 源 ×0.3',
  },
  {
    desc: 'M13723 Ａ 路读错源（SOURCE:2 改 SOURCE:17）',
    file: 'ere/system/train/source-check.js',
    find: '    source: 2,',
    replace: '    source: 17,',
    tests: ['source-check'],
    must_mention: 'Ａ 快感源 = 源 ×0.6',
  },
  {
    desc: 'M13724 Ｂ 路读错源（SOURCE:17 改错位）',
    file: 'ere/system/train/source-check.js',
    find: '    source: 17,',
    replace: '    source: 1,',
    tests: ['source-check'],
    must_mention: 'Ｂ 快感源 = 源 ×0.5',
  },
  {
    desc: 'M13725 Ｃ 版敏感/钝感素质对错位（101/102 改 103/104）',
    file: 'ere/system/train/source-check.js',
    find: '    talents: [101, 102],',
    replace: '    talents: [103, 104],',
    tests: ['source-check'],
    must_mention: 'Ｃ 敏感 &1 位乘 0.5',
  },
  {
    desc: 'M13726 Ｖ 版敏感/钝感素质对错位（103/104 改 105/106）',
    file: 'ere/system/train/source-check.js',
    find: '    talents: [103, 104],',
    replace: '    talents: [105, 106],',
    tests: ['source-check'],
    must_mention: 'Ｖ 敏感 &1 位乘 0.5',
  },
  {
    desc: 'M13727 Ａ 版敏感/钝感素质对错位（105/106 改 107/108）',
    file: 'ere/system/train/source-check.js',
    find: '    talents: [105, 106],',
    replace: '    talents: [107, 108],',
    tests: ['source-check'],
    must_mention: 'Ａ 敏感 &1 位乘 0.5',
  },
  {
    desc: 'M13728 Ｂ 版敏感/钝感素质对错位（107/108 改 101/102）',
    file: 'ere/system/train/source-check.js',
    find: '    talents: [107, 108],',
    replace: '    talents: [101, 102],',
    tests: ['source-check'],
    must_mention: 'Ｂ 敏感 &1 位乘 0.5',
  },
  {
    desc: 'M13729 Ｃ 版欲情系数表换成 ＲATE_A',
    file: 'ere/system/train/source-check.js',
    find: '    rates: RATE_C,',
    replace: '    rates: RATE_A,',
    tests: ['source-check'],
    must_mention: 'Ｃ 快感源 = 源 ×0.5',
  },
  {
    desc: 'M13730 Ｖ 版欲情系数表换成 ＲATE_B',
    file: 'ere/system/train/source-check.js',
    find: '    rates: RATE_V,',
    replace: '    rates: RATE_B,',
    tests: ['source-check'],
    must_mention: 'Ｖ 快感源 = 源 ×0.3',
  },
  {
    desc: 'M13731 Ａ 版欲情系数表换成 ＲATE_C',
    file: 'ere/system/train/source-check.js',
    find: '    rates: RATE_A,',
    replace: '    rates: RATE_C,',
    tests: ['source-check'],
    must_mention: 'Ａ 快感源 = 源 ×0.6',
  },
  {
    desc: 'M13732 Ｂ 版欲情系数表换成 ＲATE_V',
    file: 'ere/system/train/source-check.js',
    find: '    rates: RATE_B,',
    replace: '    rates: RATE_V,',
    tests: ['source-check'],
    must_mention: 'Ｂ 快感源 = 源 ×0.5',
  },
  {
    desc: 'M13733 Ｃ 版欲望梯子换成 Ａ 版独立梯',
    file: 'ere/system/train/source-check.js',
    find: '    ladder: DESIRE_LADDER,\n    high_rate: 0.5,\n    domain_talent: 74,',
    replace:
      '    ladder: A_LADDER,\n    high_rate: 0.5,\n    domain_talent: 74,',
    tests: ['source-check'],
    must_mention: 'Ｃ 的欲情增量 = 源 ×0.1',
  },
  {
    desc: 'M13734 Ａ 版独立欲望梯被平均化（改回共用梯）',
    file: 'ere/system/train/source-check.js',
    find: '    ladder: A_LADDER,',
    replace: '    ladder: DESIRE_LADDER,',
    tests: ['source-check'],
    must_mention: 'Ａ 欲情增量 = 源 ×0.05',
  },
  {
    desc: 'M13735 Ａ 版欲望 ≥6 档的 2.0 封顶改 0.5',
    file: 'ere/system/train/source-check.js',
    find: '    high_rate: 2.0,',
    replace: '    high_rate: 0.5,',
    tests: ['source-check'],
    must_mention: 'Ａ 欲望 ≥6 档 = 源 ×2.0',
  },
  {
    desc: 'M13736 Ｃ 版欲望 ≥6 档的 0.5 改成 Ａ 版的 2.0',
    file: 'ere/system/train/source-check.js',
    find: '    high_rate: 0.5,\n    domain_talent: 74,',
    replace: '    high_rate: 2.0,\n    domain_talent: 74,',
    tests: ['source-check'],
    must_mention: 'Ｃ 欲望 ≥6 档 = 源 ×0.5',
  },
  {
    desc: 'M13737 Ｖ 版域特异素质错位（75 改 74）',
    file: 'ere/system/train/source-check.js',
    find: '    domain_talent: 75,',
    replace: '    domain_talent: 74,',
    tests: ['source-check'],
    must_mention: 'Ｖ 域特异素质放大 1.5',
  },
  {
    desc: 'M13738 Ｂ 版域特异素质错位（78 改 75）',
    file: 'ere/system/train/source-check.js',
    find: '    domain_talent: 78,',
    replace: '    domain_talent: 75,',
    tests: ['source-check'],
    must_mention: 'Ｂ 域特异素质放大 1.5',
  },
  {
    desc: 'M13739 Ｃ 版淫部位标记倍率 2.0 改 1.5',
    file: 'ere/system/train/source-check.js',
    find: '    lewd: [230, 2.0],',
    replace: '    lewd: [230, 1.5],',
    tests: ['source-check'],
    must_mention: 'Ｃ 淫部位标记 230 乘 2.0',
  },
  {
    desc: 'M13740 Ｖ 版淫部位标记倍率 1.5 改 2.0',
    file: 'ere/system/train/source-check.js',
    find: '    lewd: [232, 1.5],',
    replace: '    lewd: [232, 2.0],',
    tests: ['source-check'],
    must_mention: 'Ｖ 淫部位标记 232 乘 1.5',
  },
  {
    desc: 'M13741 Ａ 版淫部位标记错位（233 改 231）',
    file: 'ere/system/train/source-check.js',
    find: '    lewd: [233, 2.0],',
    replace: '    lewd: [231, 2.0],',
    tests: ['source-check'],
    must_mention: 'Ａ 淫部位标记 233 乘 2.0',
  },
  {
    desc: 'M13742 Ｂ 版淫部位标记错位（231 改 233）',
    file: 'ere/system/train/source-check.js',
    find: '    lewd: [231, 2.0],',
    replace: '    lewd: [233, 2.0],',
    tests: ['source-check'],
    must_mention: 'Ｂ 淫部位标记 231 乘 2.0',
  },
  {
    desc: 'M13743 Ｃ 版 ABL 门槛位错位（0 改 1）',
    file: 'ere/system/train/source-check.js',
    find: '    abl_index: 0,',
    replace: '    abl_index: 1,',
    tests: ['source-check'],
    must_mention: 'Ｃ ABL:0 > 5 的放大',
  },
  {
    desc: 'M13744 Ｖ 版 ABL 门槛位错位（2 改 1）',
    file: 'ere/system/train/source-check.js',
    find: '    abl_index: 2,',
    replace: '    abl_index: 1,',
    tests: ['source-check'],
    must_mention: 'Ｖ ABL:2 > 5 的放大',
  },
  {
    desc: 'M13745 Ａ 版 ABL 门槛位错位（3 改 2）',
    file: 'ere/system/train/source-check.js',
    find: '    abl_index: 3,',
    replace: '    abl_index: 2,',
    tests: ['source-check'],
    must_mention: 'Ａ ABL:3 > 5 的放大',
  },
  {
    desc: 'M13746 Ｂ 版 ABL 门槛位错位（1 改 0）',
    file: 'ere/system/train/source-check.js',
    find: '    abl_index: 1,',
    replace: '    abl_index: 0,',
    tests: ['source-check'],
    must_mention: 'Ｂ ABL:1 > 5 的放大',
  },
  {
    desc: 'M13747 Ｖ 版快感扇出错位（UP:1 改 UP:0）',
    file: 'ere/system/train/source-check.js',
    find: '      [1, 0], // PALAM:快Ｖ',
    replace: '      [0, 0], // PALAM:快Ｖ',
    tests: ['source-check'],
    must_mention: 'Ｖ 快感源 = 源 ×0.3',
  },
  {
    desc: 'M13748 Ａ 版快感扇出错位（UP:2 改 UP:1）',
    file: 'ere/system/train/source-check.js',
    find: '      [2, 0], // PALAM:快Ａ',
    replace: '      [1, 0], // PALAM:快Ａ',
    tests: ['source-check'],
    must_mention: 'Ａ 快感源 = 源 ×0.6',
  },
  {
    desc: 'M13749 Ｂ 版快感扇出错位（UP:14 改 UP:1）',
    file: 'ere/system/train/source-check.js',
    find: '      [14, 0], // PALAM:快Ｂ',
    replace: '      [1, 0], // PALAM:快Ｂ',
    tests: ['source-check'],
    must_mention: 'Ｂ 快感源 = 源 ×0.5',
  },
  {
    desc: 'M13750 Ｃ 版快感扇出错位（UP:0 改 UP:2）',
    file: 'ere/system/train/source-check.js',
    find: '      [0, 0], // PALAM:快Ｃ',
    replace: '      [2, 0], // PALAM:快Ｃ',
    tests: ['source-check'],
    must_mention: 'Ｃ 快感源 = 源 ×0.5',
  },
  {
    desc: 'M13751 Ｖ 版欲情双扇出少一处（UP:5 丢失）',
    file: 'ere/system/train/source-check.js',
    find: '      [4, 1], // PALAM:恭顺\n      [5, 1], // PALAM:欲情',
    replace: '      [4, 1], // PALAM:恭顺',
    tests: ['source-check'],
    must_mention: 'Ｖ 欲情增量同时进 UP:5',
  },
  {
    desc: 'M13752 Ａ 版欲情双扇出少一处（UP:6 丢失）',
    file: 'ere/system/train/source-check.js',
    find: '      [5, 1], // PALAM:欲情\n      [6, 1], // PALAM:屈服',
    replace: '      [5, 1], // PALAM:欲情',
    tests: ['source-check'],
    must_mention: 'Ａ 欲情增量同时进 UP:6',
  },
  {
    desc: 'M13753 Ｂ 版欲情扇出错位（UP:5 改 UP:4）',
    file: 'ere/system/train/source-check.js',
    find: '      [5, 1], // PALAM:欲情\n      [13, 2], // PALAM:抑鬱\n    ],\n  },\n};',
    replace:
      '      [4, 1], // PALAM:欲情\n      [13, 2], // PALAM:抑鬱\n    ],\n  },\n};',
    tests: ['source-check'],
    must_mention: 'Ｂ 的欲情增量 = 源 ×0.1',
  },
  {
    desc: 'M13754 否定抑鬱路的条件丢掉「抵抗」(tal(34) 不再是入口）',
    file: 'ere/system/train/source-check.js',
    find: '  if (tal(32) || tal(34) || tal(71)) {',
    replace: '  if (tal(32) || tal(71)) {',
    tests: ['source-check'],
    must_mention: 'Ｃ 抑鬱 0 档乘 1',
  },
  {
    desc: 'M13755 否定抑鬱路的条件丢掉「否定快感」(tal(71) 不再是入口）',
    file: 'ere/system/train/source-check.js',
    find: '  if (tal(32) || tal(34) || tal(71)) {',
    replace: '  if (tal(32) || tal(34)) {',
    tests: ['source-check'],
    must_mention: 'Ｃ 抑鬱路也认否定素质 71',
  },
  {
    desc: 'M13756 抑鬱的源除数错（/3 改 /4）',
    file: 'ere/system/train/source-check.js',
    find: '    local2 = idiv(src(source), 3);',
    replace: '    local2 = idiv(src(source), 4);',
    tests: ['source-check'],
    must_mention: 'Ｃ 抑鬱 0 档乘 1',
  },
  {
    desc: 'M13757 欲望 ≥6 档的抑鬱不再归零',
    file: 'ere/system/train/source-check.js',
    find: '    local2 = abl(11) >= 6 ? 0 : times(local2, DENY_LADDER[abl(11)][1]);',
    replace:
      '    local2 = abl(11) >= 6 ? local2 : times(local2, DENY_LADDER[abl(11)][1]);',
    tests: ['source-check'],
    must_mention: 'Ｃ 抑鬱在欲望 ≥6 档归零',
  },
  {
    desc: 'M13758 否定阶梯 1 档 0.85 改 0.8',
    file: 'ere/system/train/source-check.js',
    find: '  [1, 0.85],',
    replace: '  [1, 0.8],',
    tests: ['source-check'],
    must_mention: 'Ｃ 抑鬱 1 档乘 0.85',
  },
  {
    desc: 'M13759 域特异素质的三路放大 1.5 改 1.4',
    file: 'ere/system/train/source-check.js',
    find: '  if (tal(domain_talent)) {\n    local0 = times(local0, 1.5);',
    replace: '  if (tal(domain_talent)) {\n    local0 = times(local0, 1.4);',
    tests: ['source-check'],
    must_mention: 'Ｃ 域特异素质放大 1.5',
  },
  {
    desc: 'M13760 ABL 门槛放宽到 4 档（> 5 改 > 3）',
    file: 'ere/system/train/source-check.js',
    find: '  if (abl(abl_index) > 5) {',
    replace: '  if (abl(abl_index) > 3) {',
    tests: ['source-check'],
    must_mention: 'Ｃ ABL:0 = 4 不放大',
  },
  {
    desc: "M15400 媚药中毒陷落的赏金退回 era.add('money')（表不存在，钱没加上）",
    file: 'ere/event/event-addict.js',
    find: '        era_flag.money += 100 * cflag(cid, 9);',
    replace: "          era.add('money', 100 * cflag(cid, 9));",
    tests: ['event-addict'],
    must_mention: '所持金加上 100 × 等级',
  },
  {
    desc: "M15401 媚药中毒陷落的非作弊资金退回 era.add('ex_flag:4444')（表不存在）",
    file: 'ere/event/event-addict.js',
    find: '        era_exflag.legit_money += 100 * cflag(cid, 9);',
    replace: "          era.add('ex_flag:4444', 100 * cflag(cid, 9));",
    tests: ['event-addict'],
    must_mention: '非作弊资金同步增加',
  },
  {
    desc: 'M15402 AFTERTRAIN 自慰检查不再交出自慰次数（SELF_KOJO 读到 0）',
    file: 'ere/event/event-aftertrain.js',
    find: `  await self_kojo(undefined, q, false, { masturbation_count: a });`,
    replace: '  await self_kojo(undefined, q); // 变异：不交出自慰次数',
    tests: ['kojo-k10-club'],
    must_mention:
      '调教后自慰：按 AFTERTRAIN 自慰检查算出的次数选单数或复数措辞',
  },
  // —— #816：回合结算借来的调教窗口（异常/转场也关窗、中途加入的角色入列）——
  {
    desc: 'M15950 finally 不关窗（抛异常或中途转场时调教域表残留，下一次 beginTrain 不重建）',
    file: 'ere/system/turnend-settle.js',
    find: `    save_train_desire();
    era.endTrain();
  }`,
    replace: `    // 变异：不关窗
  }`,
    tests: ['event-turnend'],
    must_mention: '抛异常也要关窗（窗口用 try/finally）',
  },
  {
    desc: 'M15951 肉便器段之前不补名单（早段加入的角色带着空调教子表进循环）',
    file: 'ere/system/turnend-settle.js',
    find: '  enroll_joined_characters(); // 前面的迷宫段可能带人进来（#816）',
    replace: '  // 变异：早段加入的角色不补名单',
    tests: ['event-turnend'],
    must_mention:
      '早段加入的角色在肉便器段之前就入列（beginTrain 只给开窗时的角色建子表）',
  },
  {
    desc: 'M15952 尾部 AUTOTRAIN 之前不补名单（窗口内新加入的角色写不进 GOTJUEL）',
    file: 'ere/system/turnend-settle.js',
    find: '  enroll_joined_characters(); // 尾部这一轮要按名单写 GOTJUEL / PALAM（#816）',
    replace: '  // 变异：尾部不再补名单',
    tests: ['event-turnend'],
    must_mention: '中途加入的角色要补进调教名单',
  },
  {
    desc: 'M15953 关窗挪到尾段之后（自动存档跑在调教窗口里）',
    file: 'ere/system/turnend-settle.js',
    find: '    save_train_desire();\n    era.endTrain();\n  }\n\n  // 窗口深处的结局回了标题（#852）：调教窗口已由 finally 关掉，转场目标\n  // 原样上抛——尾部的 BEGIN SHOP 不再执行（世界已经结束）\n  if (is_state(settled)) {\n    return settled;\n  }\n\n  // 队伍结成——#172 起真身（ere/system/dungeon/；内含 PARTY_UNITE 复调）\n  await party_join();\n\n  // 2D 模式（FLAG:502 == 1）的地图重绘（#181 起真身，\n  // ere/system/dungeon/labo-map.js 的 geo_output_2）\n  if ((era_flag.map_2d_mode || 0) === 1) {\n    await geo_output_2();\n  }\n\n  // 翌朝的事件（日推进回合 TIME==0 时；#115 真身——影寿命段 +\n  // 晨间三事件真身 + 每日一次的 run_endcheck 调用点）。Normal End 选\n  // 「结束游戏」时它是回标题的转场目标（#852）：原样上抛，尾部不再执行\n  if (era_flag.time === 0) {\n    const newday = await run_event_newday();\n    if (is_state(newday)) {\n      return newday;\n    }\n  }\n',
    replace:
      '    // 变异：关窗挪到尾段之后\n  }\n\n  // 窗口深处的结局回了标题（#852）：调教窗口已由 finally 关掉，转场目标\n  // 原样上抛——尾部的 BEGIN SHOP 不再执行（世界已经结束）\n  if (is_state(settled)) {\n    return settled;\n  }\n\n  // 队伍结成——#172 起真身（ere/system/dungeon/；内含 PARTY_UNITE 复调）\n  await party_join();\n\n  // 2D 模式（FLAG:502 == 1）的地图重绘（#181 起真身，\n  // ere/system/dungeon/labo-map.js 的 geo_output_2）\n  if ((era_flag.map_2d_mode || 0) === 1) {\n    await geo_output_2();\n  }\n\n  // 翌朝的事件（日推进回合 TIME==0 时；#115 真身——影寿命段 +\n  // 晨间三事件真身 + 每日一次的 run_endcheck 调用点）。Normal End 选\n  // 「结束游戏」时它是回标题的转场目标（#852）：原样上抛，尾部不再执行\n  if (era_flag.time === 0) {\n    const newday = await run_event_newday();\n    if (is_state(newday)) {\n      return newday;\n    }\n  }\n  save_train_desire();\n  era.endTrain(); // 变异：自动存档之后才关窗\n',
    tests: ['event-turnend'],
    must_mention: '自动存档在关窗之后（调教域表不进存档，存了也不该留旧值）',
  },
  // —— #906：调教结束前的欲情快照与次日「献出初次」的两档欲情加分 ——
  {
    desc: 'M16201 借来的调教窗口关窗前不存欲情（窗口里的欲情随 endTrain 消失）',
    file: 'ere/system/turnend-settle.js',
    find: `    // 值（大多是 FORMAT_AUTOTRAIN 清过之后的 0，与旧引擎每回合清零等价）。
    save_train_desire();`,
    replace: `    // 值（大多是 FORMAT_AUTOTRAIN 清过之后的 0，与旧引擎每回合清零等价）。
    // 变异：关窗前不存欲情`,
    tests: ['event-turnend'],
    must_mention: '关窗前的快照读到了窗口里写的欲情（关窗后 PALAM 已删）',
  },
  {
    desc: 'M16202 次日评分的高档欲情读回 PALAM（调教外读不到，该档恒不命中）',
    file: 'ere/event/event-nextday.js',
    find: '    (EraChara.get(cid).abl.get(11) || 0) >= 5 &&\n    (EraChara.get(cid).abl.get(16) || 0) >= 5 &&\n    EraChara.get(cid).cflag.get(668) >= PALAMLV[4]',
    replace:
      '    (EraChara.get(cid).abl.get(11) || 0) >= 5 &&\n    (EraChara.get(cid).abl.get(16) || 0) >= 5 &&\n    (EraChara.get(cid).param.get(5) || 0) >= PALAMLV[4]',
    tests: ['event-nextday'],
    must_mention: '欲情满档且欲望/侍奉 5 档',
  },
  {
    desc: 'M16203 次日评分的低档欲情读回 PALAM（调教外读不到，该档恒不命中）',
    file: 'ere/event/event-nextday.js',
    find: '    (EraChara.get(cid).abl.get(11) || 0) >= 4 &&\n    (EraChara.get(cid).abl.get(16) || 0) >= 4 &&\n    EraChara.get(cid).cflag.get(668) >= PALAMLV[4]',
    replace:
      '    (EraChara.get(cid).abl.get(11) || 0) >= 4 &&\n    (EraChara.get(cid).abl.get(16) || 0) >= 4 &&\n    (EraChara.get(cid).param.get(5) || 0) >= PALAMLV[4]',
    tests: ['event-nextday'],
    must_mention: '欲情满档、欲望/侍奉 4 档',
  },
  // —— #870：星号/减号横幅改用引擎的分隔线 ——
  {
    desc: 'M16458 来袭演出的星框退回默认虚线（实线两侧框没了）',
    file: 'ere/event/enter-enemy.js',
    find: "    era.drawLine({ isSolid: true });\n    let head = '';",
    replace: "    era.drawLine(); // 变异：星框退回虚线\n    let head = '';",
    tests: ['enter-enemy'],
    must_mention: '播报行上下沿各一条实线分割线',
  },
  {
    desc: 'M16459 继任者的 GAMEOVER 横幅丢掉中央标签（只剩一条空线）',
    file: 'ere/event/event-aftertrain.js',
    find: "      era.drawLine({ content: 'GAMEOVER' });\n      era.drawLine();",
    replace:
      '      era.drawLine(); // 变异：GAMEOVER 标签丢\n      era.drawLine();',
    tests: ['event-charadead'],
    must_mention: '横幅五连',
  },
  {
    desc: 'M16604 读档链漏掉预设模板补填（旧档的后代永远带着 0）',
    file: 'ere/event/event-load.js',
    find: '  backfill_chara_templates();',
    replace: '  // 变异：读档不补填预设模板',
    tests: ['chara-template'],
    must_mention: 'EVENTLOAD 把后代补成来源预设号',
  },
  // —— #852 标题循环：各结局与 GAMEOVER 回标题的转场必须逐层上抛 ——
  {
    desc: 'M17310 EVENTTURNEND 的 DEBUG_CHECK 回标题被吞（魔王暴走 GAMEOVER 后回合结算照跑）',
    file: 'ere/event/event-turnend.js',
    find: '    const checked = await debug_check();\n    // 反作弊判定出游戏结束（魔王暴走 GAMEOVER）时它是回标题的转场目标\n    // （#852）：原样上抛，本档下方的 BEGIN SHOP 不再执行\n    if (is_state(checked)) {\n      return checked;\n    }',
    replace: '    await debug_check(); // 变异：回标题的转场被吞',
    tests: ['event-turnend'],
    must_mention: '整条链以 TITLE 离开',
  },
  {
    desc: 'M17311 EVENTEND 的 CHARADEAD 回标题被吞（魔王倒下后调教后结算照跑）',
    file: 'ere/event/event-end.js',
    find: '  const charadead_result = await charadead_check();\n  if (is_state(charadead_result)) {\n    return charadead_result;\n  }',
    replace:
      '  const charadead_result = await charadead_check(); // 变异：回标题的转场被吞',
    tests: ['event-end'],
    must_mention: 'GAMEOVER 以 TITLE 转场离开 run_aftertrain',
  },
  {
    desc: 'M17312 回合结算丢掉迷宫深处的转场（调教窗口里的结局被尾部 BEGIN SHOP 覆盖）',
    file: 'ere/system/turnend-settle.js',
    find: `  if (is_state(settled)) {
    return settled;
  }`,
    replace: `  // 变异：窗口里的转场被吞`,
    tests: ['event-turnend'],
    must_mention: '整条链以 TITLE 离开',
  },
  {
    desc: 'M17313 回合结算丢掉翌朝事件的转场（Normal End 的「结束游戏」被尾部 BEGIN SHOP 覆盖）',
    file: 'ere/system/turnend-settle.js',
    find: `    const newday = await run_event_newday();
    if (is_state(newday)) {
      return newday;
    }`,
    replace: `    await run_event_newday(); // 变异：翌朝事件的转场被吞`,
    tests: ['event-turnend'],
    must_mention: '整条链以 TITLE 离开',
  },
  {
    desc: 'M17314 run_event_newday 丢掉每日结局判定的转场（Normal End 的结束丢失）',
    file: 'ere/event/event-nextday.js',
    find: `  const over = await run_endcheck();
  if (is_state(over)) {
    return over;
  }`,
    replace: `  await run_endcheck(); // 变异：结局判定的转场被吞`,
    tests: ['event-nextday'],
    must_mention: '回标题的转场目标原样上抛',
  },
  // —— #991 维持费：人气（EXP:MASTER:91）与贡献度（EXP:MASTER:90）没有写点 ——
  {
    desc: 'M18505 RUNNING_COST 把人气乘率复辟（EXP:MASTER:91 ≥ 50 就 ×1.1；那一格全库无写点，从未生效）（#991）',
    file: 'ere/event/event-nextday.js',
    find: '  if (facilities & 64) cost += (era_flag.facility_headcount || 0) * 500;',
    replace:
      '  if (facilities & 64) cost += (era_flag.facility_headcount || 0) * 500;\n  if ((EraChara.get(0).exp.get(91) || 0) >= 50) cost = times(cost, 1.1);',
    tests: ['event-nextday'],
    must_mention: '不再影响金额',
  },
  // —— #1040 示众台普通涂鸦：掷到 5 是非男人限定 ——
  {
    desc: 'M18684 示众台普通涂鸦：掷到 5 的非男人限定去掉（男人也打印那句）（#1040）',
    file: 'ere/kojo/event-nextday-pillory/pillory.kojo',
    find: `  - if: "d.graffiti === 'plain' && d.g_roll === 5 && !d.male"`,
    replace: `  - if: "d.graffiti === 'plain' && d.g_roll === 5"`,
    tests: ['event-nextday'],
    must_mention: '男人命中 CASE 5 时不打印',
    engine: true,
  },
];
