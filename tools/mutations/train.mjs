// 变异条目表切片：ere/system/（回合循环、珠结算、指令判定、系统流转）。
// 字段与运行方式见 tools/mutation-check.mjs 头注释。desc 里的 M 编号不人工
// 分配，只作引用基准，但全表必须唯一（#295；M117 曾被两票撞号，已改正）
// ——重号由 gate_shape 随 --verify 秒级核对。
/** 本分片条数（门 1）：增删条目必须同步改它，理由见 tools/mutation-check.mjs 头注 */
export const COUNT = 1178; // #967 +7（M18510-M18516：com63_auto 的两条气力损耗同槽、达成感/屈从乘数、技巧不参与乘算、com3_auto 的私处/肛门快感恒 0）； #990 +1（M18422：精饮绝顶又把未登记的 EX:13 写回去——add 在 undefined 上加出 NaN，落档成 null）； #835 净 -1：+2（M18310/M18311：触手回合计数读到/写到退役槽 10029）、-1（M15711 旧档别名迁移随表删除）； #980 +4（M18306-M18309：5 号只写 NOWEX、EX:5 由结算折入——两处直写回潮、com-vaginasex 直写回潮、NOWEX 改成覆盖） // #973 +1（M18304：通常の射精不写 6 号 NOWEX——未登记序号在结算时加出 NaN） // #815 +3（M18300/M18302/M18303：回合开始的 NOWEX 清零——固定清 0 号、改读 Exp 名字表、指令之后重复清零） // #923 +9（M18200-M18208：com-caress 删掉 D 段后，自慰文案的 E 只由 A/B/C 合计——漏加 UP:2、五道档位边界、把 UP:17 / PALAM:17 加回来、UP:2 读错序号） // #876 净 +4：+6（M18102-M18107：自动调教复用手动调教——情爱漏加 B 档增量、取错列、取错表、AUTO_NUM_CHECK 不执行、自动路径退回手动全序、共用处理器默认开关），-2（M41/M42 改挂 ere/data/train-source-const.js，随表移入 data 分片）；#959 +2（M17956/M17957：相殺抽池的候选集、缺省随机源的折算基准） // #853 +3（M17810-M17812：直接调用的三个钩子调用点） // #875 净 +10：+11（M17550-M17560：结算交还引擎——当场写 base、损耗条读裸 base、AUTO 当场结算、当场加 juel、抵消写 juel、抵消行取错增量、窗口内外写错珠表、否定减半读裸 juel、结算表两处读裸 juel），-1（M24 删：结算尾部不再清零 gotjuel，双重结算由 M17553 守；M23 改指 GOTJUEL:3 死存储的写入守卫，M28/M29/M30 与 M9662/M9669/M13871/M9786 随代码改写重锚，条数不变）；#874 +6（M17400-M17403/M17405/M17407：结算交还引擎——当场写 palam、DOWN 折进 delta（完整版与静默版）、欲情快照、时常发情蓄积、参数状态短语）；#906 +2（M16200/M16204：调教结束前的欲情快照、快照名单按参与调教的角色）；#904 -1（M995 删：它守的是「CFLAG:44 经 stronghold 门面写」这条域检查要求，域检查已随 ADR-0010 删除，门面写与裸写落点相同，com-cloth 的落点断言两边都过）；#822 +4（M15706/M15707/M15710/M15711：指令名与能力名的显示文案、旧档别名迁移；M15705 随 #836 删——别名播种表改由指令常量派生，播种表不再另存一份名字）；#836：删 M15124（单一来源后跨表一致性不复存在）、增 7 条指令常量守护（M15650-M15656）、M703/M775 改挂常量写法；界面流程缺陷 +4（M15306–M15309：紧凑序号跳过调教画面子菜单号），M740/M741 改挂新写法，M1044 改由可用性表拦截；数据地址缺陷修复 +3（M15418-M15420：初体验对象改用角色 ID）；#792 净 -2（M1112/M1409 随 times 实现移到 ere/utils/numeric.js，改挂 numeric 分片）；#789 追补 +2（M13706/M13707：编号空间的守卫）；#789 +1（M13703：GET 版特别服装名的未知编号哨兵）；收尾生命周期收拢：新增 2 条登记冲账守护（M15100 重锚为 settle 形状、M15103；M15104 随入口清残留删除）；#782：新增 3 条调教死亡收尾守护（M15100-M15102）；#777：新增 12 条助手射精经验守护（M15047-M15058）；此前沿革见 git 历史。；#832 改锚 6 条（M765/M766/M769/M773/M1209/M1072：门面访问器写法改为开发套件访问器，语义不变）

export default [
  {
    desc: 'M15100 死亡目标在 endTrain 之前除名（重现引擎珠表崩溃）',
    file: 'ere/system/train/train-end.js',
    find: `  era.endTrain();
  await settle_train_death();`,
    replace: `  await settle_train_death();
  era.endTrain();`,
    tests: ['train-end-engine'],
    engine: true,
    must_mention: '死亡目标不获珠，幸存角色结算一次',
  },
  {
    desc: 'M15101 死亡目标待结算珠未清零（引擎收尾仍加珠）',
    file: 'ere/system/train/train-end.js',
    find: `  for (const key of era.get('palamkeys')) {
    EraChara.get(cid).gotjewel.set(key, 0);
  }`,
    replace: '  // 变异：保留死亡目标的待结算珠',
    tests: ['train-end-engine'],
    engine: true,
    must_mention: '死亡目标不获得珠',
  },
  {
    desc: 'M15102 死亡登记读记录目标而非事件恢复的目标',
    file: 'ere/event/event-end.js',
    find: '    defer_train_death(target);',
    replace:
      '    defer_train_death(era_flag.target_record); // 变异：登记错对象',
    tests: ['train-end-engine'],
    engine: true,
    must_mention: '死亡目标必须除名',
  },
  {
    desc: 'M15103 死亡机械清理照做但漏登记（收尾无人除名）',
    file: 'ere/system/train/train-end.js',
    find: '  pending_removal = cid;',
    replace: '  // 变异：漏登记',
    tests: ['train-end-engine'],
    engine: true,
    must_mention: '死亡目标必须除名',
  },
  // —— #836：调教指令常量（编号 / 名称 / 可直选性的唯一来源） ——
  {
    desc: 'M15650 可直选指令的编号改错（40 号与 39 号错位——存档里的指令号漂移）',
    file: 'ere/data/train-command-const.js',
    find: "  40: '打屁股',",
    replace: "  39: '打屁股', // 变异：编号改错",
    tests: ['train-command-const', 'com-dispatch'],
    must_mention: '可直选指令的编号与名称必须逐条一致',
  },
  {
    desc: 'M15651 指令名改错（0 号「爱抚」写成「爱护」——玩家看到的文本变了）',
    file: 'ere/data/train-command-const.js',
    find: "  0: '爱抚',",
    replace: "  0: '爱护', // 变异：名称改错",
    tests: ['train-command-const'],
    must_mention: '可直选指令的编号与名称必须逐条一致',
  },
  {
    desc: 'M15652 高级 COM 混进可直选表（84 同时出现在两张表——可用性分层失效）',
    file: 'ere/data/train-command-const.js',
    find: "  83: '两穴拳交',",
    replace:
      "  83: '两穴拳交',\n  84: '刺激Ｇ点', // 变异：高级 COM 混进可直选表",
    tests: ['train-command-const'],
    must_mention: '可直选指令的编号与名称必须逐条一致',
  },
  {
    desc: 'M15653 静态名不再转小写（显示口径丢失——玩家看到的指令名变成大写）',
    file: 'ere/data/train-command-const.js',
    find: "  return (TRAIN_COMMAND[id] ?? '').toLowerCase();",
    replace: "  return TRAIN_COMMAND[id] ?? ''; // 变异：不转小写",
    tests: ['train-command-const'],
    must_mention: '野外ｐｌａｙ',
  },
  {
    desc: 'M15654 150 号动态槽被静态名播种（别名槽丢掉「<癖好名>调教」的口上定制）',
    file: 'ere/system/train/train-name.js',
    find: '  if (name.length > 0 && Number(id) !== TRAIN_ALIAS_DYNAMIC_SLOT) {',
    replace: '  if (name.length > 0) { // 变异：150 也播静态名',
    tests: ['train-name'],
    must_mention: '150 是动态槽，不进播种表',
  },
  {
    desc: 'M15655 67 号的无名字槽被播种（别名表多出一条空串）',
    file: 'ere/system/train/train-name.js',
    find: '  if (name.length > 0 && Number(id) !== TRAIN_ALIAS_DYNAMIC_SLOT) {',
    replace:
      '  if (Number(id) !== TRAIN_ALIAS_DYNAMIC_SLOT) { // 变异：空名字也播',
    tests: ['train-name'],
    must_mention: '67 无名字，不得播种空串',
  },
  {
    desc: 'M15656 别名播种表也转小写（指令菜单自定义标签的显示口径被改）',
    file: 'ere/system/train/train-name.js',
    find: '    TRAIN_NAME_TABLE[id] = name;',
    replace:
      '    TRAIN_NAME_TABLE[id] = name.toLowerCase(); // 变异：别名层也转小写',
    tests: ['train-name'],
    must_mention: '全角拉丁维持原字',
  },
  // —— #565 已实现函数的存根调用点接入 ——
  {
    desc: 'M11616 juel-check 的 check_specialskil 接入删除（收尾三查缺一）',
    file: 'ere/system/train/juel-check.js',
    find: '  await check_specialskil(target, 1);',
    replace: '  // 变异：特殊技能获得检查接入删除',
    tests: ['juel-check'],
    must_mention: 'check_specialskil 真身必须真的被调到',
  },
  {
    desc: 'M11617 com-caress 的 紧缚/失神检查删除（仍出爱抚反应）',
    file: 'ere/system/train/com-caress.js',
    find: `  if (EraChara.get(target).tequip.get(44) || era_tflag.get(899) > 1) {
    return;
  }`,
    replace: '  // 变异：紧缚/失神检查删除（条件不满足时零输出）',
    tests: ['train-message'],
    must_mention: 'TEQUIP:44（紧缚）时不得输出爱抚反应',
  },
  {
    desc: 'M1 循环顺序：COM_ABLE 扫描挪到 SHOW_USERCOM 之后',
    file: 'ere/system/train/train-loop.js',
    find: `    // 5. 探测可执行性：可执行指令表（喂输入检查与指令菜单的按钮渲染
    // ——按钮随首条指令票 #45 挂载）
    const usable = await scan_usable_commands();

    // 6. 指令菜单（page/page-usercom.js，含 [999] 调教结束；可执行指令表
    // 透传给按钮渲染）
    await handle_show_usercom(usable);`,
    replace: `    // 6. 指令菜单（page/page-usercom.js，含 [999] 调教结束；可执行指令表
    // 透传给按钮渲染）
    await handle_show_usercom([]);

    // 5. 探测可执行性：可执行指令表（喂输入检查与指令菜单的按钮渲染
    // ——按钮随首条指令票 #45 挂载）
    const usable = await scan_usable_commands();`,
    tests: ['train-loop'],
    must_mention: '回调顺序',
  },
  {
    desc: 'M2 COM_ABLE 默认值：未定义改为不可执行（whenMissing 1 → 0）',
    file: 'ere/system/train/train-loop.js',
    find: 'const able = await com_able_family.call(id, { whenMissing: 1 });',
    replace: 'const able = await com_able_family.call(id, { whenMissing: 0 });',
    tests: ['train-loop'],
    must_mention: '未定义即视为可执行',
  },
  {
    desc: 'M13 回合循环：删掉全角色 NOWEX 清零（步骤 10）',
    file: 'ere/system/train/command-round.js',
    find: `  // 10. 全角色 NOWEX 清零
  clear_nowex_all();
  // 11. 指令执行前的旗标清理（event/event-com.js，只有一个处理者：旧
  // EVENTCOM 的机能，直接调用）`,
    replace: `  // 10. 变异：NOWEX 不清零
  // 11. 指令执行前的旗标清理（event/event-com.js，只有一个处理者：旧
  // EVENTCOM 的机能，直接调用）`,
    tests: ['train-loop'],
    must_mention: '回调顺序',
  },
  {
    desc: 'M14 SELECTCOM 来源：输入检查不再设定 SELECTCOM（步骤 9）',
    file: 'ere/system/train/train-loop.js',
    find: `      // 9. 输入检查通过 → SELECTCOM = L_I（紧凑序号经 com-index 映射；
      // 空间外编号（999 出口、子菜单号、乱数）在映射处得 undefined，
      // 转 USERCOM——「输入检查失败 → USERCOM」的对应语义）
      era_flag.selectcom = result;`,
    replace: `      // 9. 变异：不设 SELECTCOM`,
    tests: ['train-loop'],
    must_mention: '回调顺序',
  },
  {
    desc: 'M15 AFTERTRAIN 收尾：endTrain 挪到 EVENTEND 链之前',
    file: 'ere/system/train/train-end.js',
    find: `  const pending = await emit(EVENT.END);
  save_train_desire();
  era.endTrain();`,
    replace: `  save_train_desire();
  era.endTrain();
  const pending = await emit(EVENT.END);`,
    tests: ['train-loop'],
    must_mention: 'run_aftertrain',
  },
  {
    desc: 'M21 珠梯子：PALAMLV:3*2 档丢失乘数（3000 档直接给 100）',
    file: 'ere/system/train/juel-check.js',
    find: '  [PALAMLV[3] * 2, 100],',
    replace: '  [PALAMLV[3], 100],',
    tests: ['juel-check'],
    must_mention: '26 个边界',
  },
  {
    desc: 'M22 绝顶加成：EX:0 的 ×1000 改 ×100',
    file: 'ere/system/train/juel-check.js',
    find: 'EraChara.get(cid).gotjewel.set(\n        0,\n        gain + EraChara.get(cid).ex.get(0) * 1000,\n      );',
    replace:
      '      EraChara.get(cid).gotjewel.set(0, gain + EraChara.get(cid).ex.get(0) * 100);',
    tests: ['juel-check'],
    must_mention: '结算表第 0 行',
  },
  {
    desc: 'M23 死存储落笔：GOTJUEL:3（润滑）也写（引擎 endTrain 会把它加进 juel:3）',
    file: 'ere/system/train/juel-check.js',
    find: `      if (count !== 3) {
        EraChara.get(cid).gotjewel.set(count, gain);
      }`,
    replace: `      EraChara.get(cid).gotjewel.set(count, gain); // 变异：润滑也落笔`,
    tests: ['juel-check'],
    must_mention: 'GOTJUEL:3（润滑）是死存储，ere 侧不得写',
  },
  {
    desc: 'M25 相殺取量：否定余量减半改三分之一',
    file: 'ere/system/train/juel-check.js',
    find: '    let take = Math.floor(negative() / 2); // 扣减量 = JUEL:100 / 2',
    replace:
      '    let take = Math.floor(negative() / 3); // LOCAL:1 = JUEL:100 / 2',
    tests: ['juel-check'],
    must_mention: '逐轮减半',
  },
  {
    desc: 'M26 相殺钳制：池子里不够不再整池扣走',
    file: 'ere/system/train/juel-check.js',
    find: '    if (pool_value(pick) < take) {\n      take = pool_value(pick); // 池子里不够就整池扣走\n    }',
    replace: `    // 变异：不按池子现有钳制`,
    tests: ['juel-check'],
    must_mention: '池子里不够',
  },
  {
    desc: 'M27 相殺缺省处理：余量取半为 0 时改扣 2（正确扣 1）',
    file: 'ere/system/train/juel-check.js',
    find: '      take = 1; // 否定未清零时至少扣 1',
    replace: '      take = 2; // 否定未清零时至少扣 1',
    tests: ['juel-check'],
    must_mention: '改扣 1',
  },
  {
    desc: 'M17956 相殺抽池：候选集不跳空池（抽到空池 → take 折 0 → 原地空转）',
    file: 'ere/system/train/juel-check.js',
    find: '    const candidates = pools.filter((id) => pool_value(id) > 0);',
    replace:
      '    const candidates = pools.filter(() => true); // 变异：空池也进候选',
    tests: ['juel-check'],
    must_mention: '次仍未收敛',
  },
  {
    desc: 'M17957 相殺抽池：缺省随机源仍按池数折算（候选只剩一个时越出候选集）',
    file: 'ere/system/train/juel-check.js',
    find: '    const pick = candidates[rng ? rng() : default_rand(candidates.length)];',
    replace:
      '    const pick = candidates[rng ? rng() : default_rand(pools.length)];',
    tests: ['juel-check'],
    must_mention: '缺省随机源被抽',
  },
  {
    desc: 'M28 TFLAG 快照：槽位错一格（+51 改 +52）',
    file: 'ere/system/train/juel-check.js',
    find: '    era_tflag.set(count + 51, juel_settled(cid, count + 4));',
    replace: '    era_tflag.set(count + 52, juel_settled(cid, count + 4));',
    tests: ['juel-check'],
    must_mention: 'TFLAG 快照',
  },
  {
    desc: 'M29 TFLAG:58：否定快照读错槽（juel:100 改 juel:99）',
    file: 'ere/system/train/juel-check.js',
    find: '  era_tflag.set(58, juel_settled(cid, 100));',
    replace: '  era_tflag.set(58, juel_settled(cid, 99));',
    tests: ['juel-check'],
    must_mention: 'TFLAG 快照',
  },
  {
    desc: 'M30 相殺两组先后：LABEL_1/LABEL_2 对调',
    file: 'ere/system/train/juel-check.js',
    find: `  // 否定の珠による相殺（两个循环同构，参数化）：扣减写进 gotjuel 的负值
  offset_negative_group(cid, [4, 5, 6], rng); // 恭顺/欲情/屈服
  offset_negative_group(cid, [8, 9, 10], rng); // 耻情/苦痛/恐怖`,
    replace: `  offset_negative_group(cid, [8, 9, 10], rng); // $LABEL_1 恭顺/欲情/屈服
  offset_negative_group(cid, [4, 5, 6], rng); // $LABEL_2 耻情/苦痛/恐怖`,
    tests: ['juel-check'],
    must_mention: '两组先后',
  },
  {
    desc: 'M31 交互循环出口：999 改 998（退出键失效）',
    file: 'ere/system/train/juel-check.js',
    find: `    if (result === ABLUP_END_KEY) {
      break; // 能力值提高结束
    }`,
    replace:
      '    if (result === 998) {\n      break; // → $LABEL_EXIT（能力值提高结束）\n    }',
    tests: ['juel-check', 'train-loop'],
    must_mention: '选 999 退出',
  },
  {
    desc: 'M32 自动升级开关：按位取位的位 35 改 34',
    file: 'ere/system/train/juel-check.js',
    find: '    if (getbit(era_flag.game_settings, SETTING_BIT.AUTO_PROMOTE)) {',
    replace:
      '    if (getbit(era_flag.game_settings, SETTING_BIT.SHOW_ADVANCED_TRAIN)) {',
    tests: ['juel-check'],
    must_mention: '自动升级',
  },
  {
    desc: 'M33 基础行格式：) 与 = 之间的 12 空格少 2 格',
    file: 'ere/system/train/juel-check.js',
    find: '      { content: `)${NBSP.repeat(12)}= ` },',
    replace:
      '      { content: `)${NBSP.repeat(10)}= ` }, // 变异：少 2 格（只改格数）',
    tests: ['juel-check'],
    must_mention: '结算表第 0 行',
  },
  {
    desc: 'M34 FIGURE_INDENT：8 位右对齐改 7 位',
    file: 'ere/system/train/juel-check.js',
    find: 'const figure_indent = (n) => pad_left(String(n), 8);',
    replace: 'const figure_indent = (n) => pad_left(String(n), 7);',
    tests: ['juel-check'],
    must_mention: '结算表第 0 行',
  },
  {
    desc: 'M37 否定汇入：GOTJUEL:100 的累加改覆盖（反感/不快/抑郁只剩其一）',
    file: 'ere/system/train/juel-check.js',
    find: '      EraChara.get(cid).gotjewel.add(100, gain);',
    replace: '      EraChara.get(cid).gotjewel.set(100, gain);',
    tests: ['juel-check'],
    must_mention: '结算表第 11 行',
  },
  {
    desc: 'M39 able0 爱抚系过滤：FLAG:25 & 1 条件删掉',
    file: 'ere/system/train/com-caress.js',
    find: 'com_able_family.register(0, async () => {\n  if (era_flag.order_filter & 1) {\n    return 0;\n  }',
    replace: `com_able_family.register(0, async () => {
  // 变异：过滤条件删除`,
    tests: ['com-caress'],
    must_mention: '0 号可用性检查',
  },
  {
    desc: 'M40 able0 决斗中条件删掉（TEQUIP:55）',
    file: 'ere/system/train/com-caress.js',
    find: '  if (EraChara.get(era_flag.target).tequip.get(55)) {\n    return 0;\n  }\n  return 1;\n});',
    replace: `  return 1; // 变异：决斗条件删除
});`,
    tests: ['com-caress'],
    must_mention: '0 号可用性检查',
  },
  {
    desc: 'M43 初吻回避条件取反（CFLAG:16 === -1 改 !== -1）',
    file: 'ere/system/train/com-caress.js',
    find: '  if (EraChara.get(target).cflag.get(16) === -1) {\n    // 初吻未体验 → 回避接吻，效果减',
    replace:
      '  if (EraChara.get(target).cflag.get(16) !== -1) {\n    // 初吻未体验 → 回避接吻，效果减',
    tests: ['com-caress'],
    must_mention: '初吻未体验',
  },
  {
    desc: 'M44 爱慕的加倍删掉（SOURCE:3 × 2）',
    file: 'ere/system/train/com-caress.js',
    find: '      set(3, src(3) * 2); // 爱慕且主人亲自调教',
    replace: '      // 变异：加倍删除',
    tests: ['com-caress'],
    must_mention: '爱慕',
  },
  {
    desc: 'M45 百合经验的性别判定短路',
    file: 'ere/system/train/com-caress.js',
    find: '  if (!target_male && !player_male) {',
    replace: '  if (false) {',
    tests: ['com-caress'],
    must_mention: '百合经验',
  },
  {
    desc: 'M55 回合循环的 SOURCE_CHECK 槽位删掉',
    file: 'ere/system/train/command-round.js',
    find: `  // 12.5 源 → 参数换算、绝顶、刻印、结算展示（system/train/source-check.js，
  // 指令处理器之后、结算之前；只有一个处理者，直接调用）
  await handle_source_check();`,
    replace: '  // 变异：SOURCE_CHECK 槽位删除',
    tests: ['source-check'],
    must_mention: '端到端',
  },

  // —— #212（J2 调教回合骨架）：M700-M703 ——
  {
    desc: 'M700 回调顺序：EVENTCOM 与指令处理器分发对调（步骤 11↔12）',
    file: 'ere/system/train/command-round.js',
    find: `  await handle_com();
  // 12. 对应指令处理器；未实现 → 重新要求输入（见 train-loop.js 文件头）；
  // 返回 0 → 回合取消（不结算、不进 EVENTCOMEND、PREVCOM 不推——文件头第
  // 12 步的取消语义，子菜单指令全出口返回 0）
  // 三个会话指针在这里读一次后随指令传下去（#877）：一回合内它们不变，
  // 读一次与旧行为（每个指令函数各读一次）等价；指令函数只接收这份快照，
  // 不再自己读全局，指针的来源因此只有回合循环一处。
  const com_context = {
    target: era_flag.target,
    player: era_flag.player,
    assi: era_flag.assi,
  };
  const com_result = await com_family.call(result, {
    whenMissing: COM_MISSING,
    args: [com_context],
  });`,
    replace: `  // 11. 变异：COM 分发先于指令前的旗标清理
  const com_context = {
    target: era_flag.target,
    player: era_flag.player,
    assi: era_flag.assi,
  };
  const com_result = await com_family.call(result, {
    whenMissing: COM_MISSING,
    args: [com_context],
  });
  await handle_com();`,
    tests: ['com-register', 'train-loop'],
    must_mention: '序列执行',
  },
  {
    desc: 'M701 BEGIN TRAIN 清空 TSTR:90 删（#212：整族清空的手动镜像）',
    file: 'ere/system/train/train-loop.js',
    find: `  // TSTR:90（前回指令名）清空：ere 的 tstr 是持久普通表（yml/TStr.yml，
  // #212 探针定论——beginTrain/endTrain 的调教期表清单里没有 tstr），
  // 引擎不替调用方清它，此处手动清
  era_tstr.set(90, '');`,
    replace: `  // 变异：TSTR:90 不清（残留上一局的前回指令名）`,
    tests: ['train-loop'],
    must_mention: 'BEGIN TRAIN 必须清 TSTR:90',
  },
  {
    desc: 'M702 150 号动态槽的分支删（150 号槽落到名字表的空值上）',
    file: 'ere/system/train/train-name.js',
    find: '  if (id === TRAIN_ALIAS_DYNAMIC_SLOT) {',
    replace: '  if (false) { // 变异：动态槽分支删',
    tests: ['train-name'],
    must_mention: '150 号槽按目标的 CSTR:7 现算',
  },
  {
    desc: 'M703 150 号槽的字符串内插删（癖好名不进别名）',
    file: 'ere/system/train/train-name.js',
    find: "    return `${EraChara.get(era_flag.target).cstr.get(7) ?? ''}调教`;",
    replace: "    return '调教';",
    tests: ['train-name'],
    must_mention: '尾巴调教',
  },
  {
    desc: 'M704 read_train_name 的空串缺省删（名字表里没有的指令号回 undefined）',
    file: 'ere/system/train/train-name.js',
    find: "  return TRAIN_NAME_TABLE[id] ?? '';",
    replace: '  return TRAIN_NAME_TABLE[id];',
    tests: ['train-name'],
    must_mention: 'read_train_name',
  },
  // —— #213（J3 指令分发骨架）：121 段空间 / L_IDX 映射 / 升格 / 分发族 ——
  {
    desc: 'M740 反向变异（#213 必配）：映射层恒等化（com_index 返回 L_I 本身——train-loop.js:164 的旧行为）',
    file: 'ere/system/train/com-index.js',
    find: `function com_index(id) {
  return INDEX_BY_ID.get(id);
}`,
    replace: `function com_index(id) {
  // 变异：恒等映射（第一个空号 39 之后的指令全部错位）
  return Number.isInteger(id) ? id : undefined;
}`,
    tests: ['com-dispatch', 'page-usercom'],
    must_mention: '打屁股——恒等映射在此必红',
  },
  {
    desc: 'M741 输入侧映射的越界缺省处理改成 0（空间外输入被误当爱抚执行）',
    file: 'ere/system/train/com-index.js',
    find: `  return ID_BY_INDEX.get(idx);`,
    replace: `  return ID_BY_INDEX.get(idx) ?? 0; // 变异：越界回落 0（999 出口被当爱抚）`,
    tests: ['com-dispatch', 'train-loop'],
    // train-loop 侧的红形式是输入耗尽（999→0 进指令路径吃掉退出键），
    // com-dispatch 侧是越界断言——must_mention 取后者
    must_mention: '必须 undefined',
  },
  {
    desc: 'M742 train-loop 输入映射删（玩家输入直当 L_I——#211 查出的潜伏错误回潮）',
    file: 'ere/system/train/train-loop.js',
    find: `    const idx = await era.input();
    const result = com_id(idx);`,
    replace: `    const idx = await era.input();
    const result = idx; // 变异：映射层旁路`,
    tests: ['train-loop'],
    must_mention: 'L_IDX 39 必须分发到指令 40',
  },
  {
    desc: 'M743 COM_ABLE 扫描域换成 121 段分发空间（高级 COM 混进可直选菜单）',
    file: 'ere/system/train/train-loop.js',
    find: `  for (const id of DECLARED_TRAIN_IDS) {
    const able = await com_able_family.call(id, { whenMissing: 1 });`,
    replace: `  for (const id of com_able_family.declared) {
    // 变异：扫全分发空间（高级 COM 不可直选）
    const able = await com_able_family.call(id, { whenMissing: 1 });`,
    tests: ['train-loop'],
    must_mention: '可直选空间 101 个编号全可用',
  },
  {
    desc: 'M744 按钮编号印回 L_I（渲染侧映射删——方格与玩家输入错位）',
    file: 'ere/page/page-usercom.js',
    find: '    const adv = await get_adv_com(id); // 取升格号\n    items.push([com_index(id), command_button_label(adv, id)]);',
    replace:
      '    const adv = await get_adv_com(id); // 取升格号\n    items.push([id, command_button_label(adv, id)]); // 变异：印 L_I',
    tests: ['page-usercom'],
    must_mention: '编号必须是紧凑序号 L_IDX',
  },
  {
    desc: 'M745 按钮标签不升格（标签用升格前的号——%TRAIN_NAME:RESULT% 的 RESULT 被旁路）',
    file: 'ere/page/page-usercom.js',
    find: `function command_button_label(adv, id) {
  if (adv === 64 && id !== 64) {`,
    replace: `function command_button_label(adv, id) {
  // 变异：升格名旁路（恒用升格前的号取名）
  adv = id;
  if (adv === 64 && id !== 64) {`,
    tests: ['page-usercom'],
    must_mention: '标签换、编号不换',
  },
  {
    desc: 'M746 64 合成分支删（%TRAINNAME:64%・%TRAINNAME:L_I% 的合成标签不再成形）',
    file: 'ere/page/page-usercom.js',
    find: `  if (adv === 64 && id !== 64) {`,
    replace: `  if (false) {
    // 变异：合成分支删（64 合成时直接落 TRAIN_NAME）`,
    tests: ['page-usercom'],
    must_mention: '64 合成分支',
  },
  {
    desc: 'M747 get_adv_com 的缺失语义改 0（RETURN ARG 变 RETURN 0——无规则的指令被升格去 0 号）',
    file: 'ere/system/train/com-adv.js',
    find: `  return adv_com_family.call(id, { whenMissing: id, args: [rule_rand] });`,
    replace: `  return adv_com_family.call(id, { whenMissing: 0, args: [rule_rand] }); // 变异`,
    tests: ['com-dispatch'],
    must_mention: '无规则时',
  },
  {
    desc: 'M748 升格规则收不到随机源（get_adv_com 不注入缺省 rand——签名契约破）',
    file: 'ere/system/train/com-adv.js',
    find: `  const rule_rand = rand ?? default_rand;`,
    replace: `  const rule_rand = undefined; // 变异：随机源不注入`,
    tests: ['com-dispatch'],
    must_mention: 'rand 必须以函数形式注入规则',
  },
  {
    desc: 'M749 V_ABLE 的未成熟判定删（源注释与代码的出入处——照注释不照代码）',
    file: 'ere/system/train/v-able.js',
    find: `  if (EraChara.get(cid).talent.get(135)) {
    return 0; // 未成熟（「萨德豁免」不在判定内，见文件头）
  }`,
    replace: `  // 变异：未成熟判定删`,
    tests: ['com-dispatch'],
    must_mention: '未成熟不可',
  },
  {
    desc: 'M750 分发空间少一号（84 刺激Ｇ点从声明空间摘除——升格目标无处分发）',
    file: 'ere/data/train-command-const.js',
    find: "  84: '刺激Ｇ点',",
    replace: '  // 变异：84 摘除',
    tests: ['train-command-const', 'com-dispatch'],
    must_mention: '高级 COM 的编号与名称必须逐条一致',
  },
  {
    desc: 'M751 train_message_b 的缺号回落复辟占位行（#565 起缺号 = 零输出）',
    file: 'ere/system/train/train-message.js',
    find: `  await train_message_b_family.call(era_flag.selectcom, {
    args: [rand_source()],
  });`,
    replace: `  const branch = await train_message_b_family.call(era_flag.selectcom, {
    args: [rand_source()],
  });
  if (branch === 0) {
    // 变异：占位行复辟（缺号的 whenMissing 缺省值是 0）
    era.print('（情景描写尚未移植，此处为占位——TRAIN_MESSAGE_B。）');
  }`,
    tests: ['train-message'],
    must_mention: '未装载的号不得再出占位文案',
  },
  {
    desc: 'M752 TRAIN_MESSAGE_A 分发的空间外抛错被吞（越界 SELECTCOM 静默回落）',
    file: 'ere/system/train/train-message.js',
    find: `  // 同 B：#402 收尾后空间全数有主，缺失语义归为零输出（#565）
  await train_message_a_family.call(era_flag.selectcom, {
    args: [rand_source()],
  });`,
    replace: `  if (!train_message_a_family.declared.has(era_flag.selectcom)) {
    return; // 变异：空间外静默
  }
  await train_message_a_family.call(era_flag.selectcom, {
    args: [rand_source()],
  });`,
    tests: ['com-dispatch'],
    must_mention: '空间外显式抛错',
  },

  // —— #214（J4 指令序列与自定义菜单）：M760-M778 ——
  {
    desc: 'M760 SHOW_COMMENU 的 L_IDX 位次换成 L_I（升格前的号直印——位次映射在渲染处旁路）',
    file: 'ere/page/page-usercom.js',
    find: '    const adv = await get_adv_com(id); // 取升格号\n    items.push([com_index(id), command_button_label(adv, id)]);',
    replace:
      '    const adv = await get_adv_com(id); // 取升格号\n    items.push([id, command_button_label(adv, id)]); // 变异：印 L_I',
    tests: ['page-usercom'],
    must_mention: '编号必须是紧凑序号 L_IDX',
  },
  {
    desc: 'M761 位测试分流恒 OFF（自定义菜单分支删除——flag:5 开局态失灵）',
    file: 'ere/page/page-usercom.js',
    find: `  if (show_advanced_names()) {
    await show_commenu();
  } else {
    draw_builtin_comlist(usable);
  }`,
    replace: `  draw_builtin_comlist(usable); // 变异：恒内建分支`,
    tests: ['page-usercom'],
    must_mention: '自定义菜单，标签取 TRAIN_NAME',
  },
  {
    desc: 'M762 位测试分流恒 ON（内建分支删除——OFF 态走内建列表，不吃升格名）',
    file: 'ere/page/page-usercom.js',
    find: `  if (show_advanced_names()) {
    await show_commenu();
  } else {
    draw_builtin_comlist(usable);
  }`,
    replace: `  await show_commenu(); // 变异：恒自定义分支`,
    tests: ['page-usercom'],
    must_mention: '内建渲染路径',
  },
  {
    desc: 'M763 SHOW_COMMENU 的 COM_ABLE 过滤删（不可用指令也渲染）',
    file: 'ere/page/page-usercom.js',
    find: '    const able = await com_able_family.call(id, { whenMissing: 1 });\n    if (able === 0) {\n      continue; // SIF RESULT == 0 CONTINUE\n    }',
    replace: `    // 变异：不过滤`,
    tests: ['page-usercom'],
    must_mention: 'COM_ABLE=0 的指令不得渲染',
  },
  {
    desc: 'M764 子菜单按钮检查删（交代助手/对换调教恒显示）',
    file: 'ere/page/page-usercom.js',
    find: "  if (guards.can_handover) {\n    submenu.push([HANDOVER_KEY, '交代助手']); // （ASSI > 0 && ASSI:1 > 0）\n  }",
    replace: `  submenu.push([HANDOVER_KEY, '交代助手']); // 变异：无检查`,
    tests: ['page-usercom'],
    must_mention: '默认态 9 个按钮',
  },
  {
    desc: 'M765 FLAG:550 检查删（991/992 无菜单也显示）',
    file: 'ere/page/page-usercom.js',
    find: "  if (era_flag.order_menu_length > 0) {\n    footer.push([MENU_SHOW_KEY, '调教菜单表示']);\n    footer.push([MENU_RUN_KEY, '调教菜单实行']);\n  }",
    replace:
      "  footer.push([MENU_SHOW_KEY, '调教菜单表示']); // 变异：无检查\n  footer.push([MENU_RUN_KEY, '调教菜单实行']);",
    tests: ['page-usercom'],
    must_mention: '默认态 9 个按钮',
  },
  {
    desc: 'M766 过滤按钮染色删（SETCOLOR 的开/关色差丢失）',
    file: 'ere/page/page-usercom.js',
    find: '    const on = (era_flag.order_filter & mask) !== 0;\n    const off_color = FILTER_COLORS[acc];\n    filters.push([\n      acc,\n      label,\n      on\n        ? { color: FILTER_GRAY }\n        : off_color !== undefined\n          ? { color: off_color }\n          : undefined,\n    ]);',
    replace: '    filters.push([acc, label]); // 变异：不染色',
    tests: ['page-usercom'],
    must_mention: '开启位一律灰',
  },
  {
    desc: 'M767 交代助手分支一的视角翻转反了（PLAYER == TARGET:1 判定旁路）',
    file: 'ere/page/page-usercom.js',
    find: `      era_flag.player =
        era_flag.player === target_record ? assi_record : target_record;
      era_flag.assi = era_flag.player;`,
    replace: `      era_flag.player = target_record; // 变异：不判 PLAYER == TARGET:1
      era_flag.assi = era_flag.player;`,
    tests: ['page-usercom'],
    must_mention: '分支一命中 TARGET:1',
  },
  {
    desc: 'M768 对换调教的 SWAP 反转（TARGET 不动只改 PLAYER）',
    file: 'ere/page/page-usercom.js',
    find: `    era_flag.target = era_flag.player;
    era_flag.player = target; // SWAP TARGET, PLAYER`,
    replace: `    era_flag.player = target; // 变异：单边赋值`,
    tests: ['page-usercom'],
    must_mention: 'SWAP：TARGET ← 原 PLAYER',
  },
  {
    desc: 'M769 过滤位翻转的清位掩码换成全清（邻位被波及）',
    file: 'ere/page/page-usercom.js',
    find: '      if ((era_flag.order_filter & mask) !== 0) {\n        era_flag.order_filter &= 31 ^ mask;\n      } else {\n        era_flag.order_filter |= mask;\n      }',
    replace:
      '      if ((era_flag.order_filter & mask) !== 0) {\n        era_flag.order_filter = 0; // 变异：全清\n      } else {\n        era_flag.order_filter |= mask;\n      }',
    tests: ['page-usercom'],
    must_mention: '只清位 1，位 0/3 保留',
  },
  {
    desc: 'M770 102/112 的 ASSIPLAY 更新删（换视角后助手参与态不刷新）',
    file: 'ere/page/page-usercom.js',
    find: '    // ASSIPLAY = PLAYER != MASTER ? 1 : 0\n    era_flag.assiplay = era_flag.player !== MASTER ? 1 : 0;\n    return;\n  }\n  if (result === SWAP_TRAIN_KEY && guards.can_swap) {',
    replace: `    return;
  }
  if (result === SWAP_TRAIN_KEY && guards.can_swap) {`,
    tests: ['page-usercom'],
    must_mention: 'PLAYER != MASTER → ASSIPLAY = 1',
  },
  {
    desc: 'M772 multi_comable 的可直选表条件删（高级 COM 可登记）',
    file: 'ere/system/train/com-register.js',
    find: `  if (!DECLARED_TRAIN_IDS.includes(id)) {
    return 0;
  }`,
    replace: `  // 变异：不查可直选表`,
    tests: ['com-register'],
    must_mention: '高级 COM 84',
  },
  {
    desc: 'M773 multi_comable 的 TFLAG:224 包裹删（探测时索求抑制旗标不在场）',
    file: 'ere/system/train/com-register.js',
    find: '  era_tflag.set(224, COMSEQ_ACTIVE);\n  const able = await com_able_family.call(id, { whenMissing: 1 });\n  era_tflag.set(224, 0);\n  return able;',
    replace:
      '  const able = await com_able_family.call(id, { whenMissing: 1 });\n  return able; // 变异：无旗标包裹',
    tests: ['com-register'],
    must_mention: '探测时旗标必须是 555',
  },
  {
    desc: 'M774 comseq_show 的 ×n 折叠删（连续同指令逐条展开）',
    file: 'ere/system/train/com-register.js',
    find: `    let times = 1;
    while (count < length - 1) {
      const next_id = era_flag.get(SLOT_BASE + count + 1);
      if (next_id !== id) {
        break;
      }
      times += 1;
      count += 1;
    }
    if (times > 1) {
      era.print(\`×\${times}\`);
    }`,
    replace: `    const times = 1; // 变异：不折叠`,
    tests: ['com-register'],
    must_mention: '×3',
  },
  {
    desc: 'M775 comseq_show 的（不可用）分支换成直接印名字（不可用条目伪装可用）',
    file: 'ere/system/train/com-register.js',
    find: `    if (able) {
      era.print(train_command_name(id));
    } else {
      era.print('（不可用）');
    }`,
    replace: `    era.print(train_command_name(id)); // 变异：不分可用性`,
    tests: ['com-register'],
    must_mention: '（不可用）',
  },
  {
    desc: 'M776 comseq_register 的重复指令周期模板换成常数 0（填充段全复制首条）',
    file: 'ere/system/train/com-register.js',
    find: `        const template = era_flag.get(SLOT_BASE + (local0 % period));`,
    replace: `        const template = era_flag.get(SLOT_BASE); // 变异：恒取首槽`,
    tests: ['com-register'],
    must_mention: '0, 6, 0, 6',
  },
  {
    desc: 'M777 comseq_register 的满 10 条边界放宽（<= 9 改 < 9——第 10 条后仍重画要输入）',
    file: 'ere/system/train/com-register.js',
    find: `    local0 += 1;
    if (local0 <= 9) {
      continue; // GOTO REDRAW_LOOP
    }
    break; // COMPLETE`,
    replace: `    local0 += 1;
    if (local0 < 9) {
      continue; // 变异：边界错位
    }
    break; // COMPLETE`,
    tests: ['com-register'],
    must_mention: '<= 9 边界',
  },
  {
    desc: 'M778 重置菜单只清长度不清槽位（551-560 残留旧值）',
    file: 'ere/system/train/com-register.js',
    find: `      for (let slot = 550; slot <= 560; slot += 1) {
        era_flag.set(slot, 0);
      }`,
    replace: `      era_flag.order_menu_length = 0; // 变异：只清长度`,
    tests: ['com-register'],
    must_mention: '未清',
  },
  {
    desc: 'M779 comseq_train 的预检查删（不可用条目照样执行）',
    file: 'ere/system/train/com-register.js',
    find: `    const able =
      DECLARED_TRAIN_IDS.includes(id) &&
      (await com_able_family.call(id, { whenMissing: 1 })) !== 0;
    if (!able) {
      blocked = true; // LOCAL:1 = 1
      break;
    }`,
    replace: `    // 变异：不预检查`,
    tests: ['com-register'],
    must_mention: '任何一条不可用即整段拒绝',
  },
  {
    desc: 'M780 comseq_train 的 PREVCOM 保存/恢复删（调用方语境被序列污染）',
    file: 'ere/system/train/com-register.js',
    find: '  era_flag.prevcom = prevcom_saved; // PREVCOM 恢复\n  return pending;',
    replace: `  return pending; // 变异：不恢复`,
    tests: ['com-register'],
    must_mention: '序列后 prevcom 恢复原值',
  },
  {
    desc: 'M781 run_calltrain 尾部的 CALLTRAINEND 删（实行旗标不复位）',
    file: 'ere/system/train/com-register.js',
    find: `  calltrainend();
  return undefined;`,
    replace: `  return undefined; // 变异：不回调 CALLTRAINEND`,
    tests: ['com-register'],
    must_mention: 'calltrainend 复位',
  },
  {
    desc: 'M782 comseq_train 的预检查 PREVCOM 推进删（探测时看到进函数原值）',
    file: 'ere/system/train/com-register.js',
    find: '    sequence.push(id);\n    era_flag.prevcom = id;',
    replace: `    sequence.push(id); // 变异：不推进`,
    tests: ['com-register'],
    must_mention: '探测第 k 条时它是第 k-1 条',
  },
  {
    desc: 'M783 com_order 的百合条件反（双方皆女被当百合外）',
    file: 'ere/system/train/com-order.js',
    find: `  if (p_talent(122) === 0 && talent(122) === 0) {`,
    replace: `  if (p_talent(122) !== 0 || talent(122) !== 0) { // 变异：条件反`,
    tests: ['com-order'],
    must_mention: '百合气质LV2(6)',
  },
  {
    desc: 'M784 com_order 的刻印 T 系数恒 2（高姿态/低姿态的调节丢失）',
    file: 'ere/system/train/com-order.js',
    find: `  const t = talent(15) ? 4 : talent(17) ? 1 : 2;`,
    replace: `  const t = 2; // 变异：系数恒 2`,
    tests: ['com-order'],
    must_mention: 'T 系数 = 4',
  },
  {
    desc: 'M785 com_order 的相性正值前置条件删（值 0 的未登场关系被当最差档）',
    file: 'ere/system/train/com-order.js',
    find: `  if (relation > 0 && relation < 30) {`,
    replace: `  if (relation < 30) { // 变异：正值前置删除`,
    tests: ['com-order'],
    must_mention: '相性最差',
  },
  {
    desc: 'M786 com_order 的 a 初值透传删（调用方累计被重置）',
    file: 'ere/system/train/com-order.js',
    find: `async function com_order(a = 0, s = 0) {`,
    replace: `async function com_order(_a = 0, s = 0) {
  let a = 0; // 变异：不透传（合法形状，a 恒从 0 起）`,
    tests: ['com-order'],
    must_mention: 'a 初值透传累加',
  },
  {
    desc: 'M790 WEARING_CLOTH_ALL 裤装分支：101-200 段的位 16 改位 8（裙位）',
    file: 'ere/system/train/cloth.js',
    find: `    } else if (type >= 101 && type <= 200) {
      // ズボンタイプのツーピース
      bits |= CLOTH_BIT.UPPER;
      bits |= CLOTH_BIT.TROUSERS;
    }`,
    replace: `    } else if (type >= 101 && type <= 200) {
      // ズボンタイプのツーピース
      bits |= CLOTH_BIT.UPPER;
      bits |= CLOTH_BIT.SKIRT;
    }`,
    tests: ['cloth-func'],
    must_mention: '裤装两截（41=106 军服',
  },
  {
    desc: 'M791 WEARING_CLOTH_ALL 胸罩装着删（bits |= 2 失效）',
    file: 'ere/system/train/cloth.js',
    find: `      bits |= CLOTH_BIT.BRA;
    }
    const type = main_type(cid);`,
    replace: `    }
    const type = main_type(cid);`,
    tests: ['cloth-func'],
    must_mention: '裙装两截（41=5 紧身衣＆裙甲）',
  },
  {
    desc: 'M792 WEARING_CLOTH_ALL 和服/兔女郎免胸罩删（202/254 判恒假）',
    file: 'ere/system/train/cloth.js',
    find: 'if (bits & CLOTH_BIT.BRA && (type === 202 || type === 254)) {',
    replace: 'if (false) {',
    tests: ['cloth-func'],
    must_mention: '254 兔女郎装',
  },
  {
    desc: 'M793 WEARING_CLOTH_ALL 尿布免内裤删（42=69 判恒假）',
    file: 'ere/system/train/cloth.js',
    find: '    // オムツ着用時（CFLAG:42 == 69）のノーパン処理\n    if (bits & CLOTH_BIT.PANTY && special_type(cid) === 69) {\n      bits -= CLOTH_BIT.PANTY;\n    }',
    replace: '    // 变异：尿布免内裤处理删',
    tests: ['cloth-func'],
    must_mention: '尿布（42=69）→ 免内裤',
  },
  {
    desc: 'M794 WEARING_CLOTH_ABLE 下装双剥改单剥（46 的位 16 剥除删）',
    file: 'ere/system/train/cloth.js',
    find: `  if (EraChara.get(cid).cflag.get(46) !== 0) {
    bits -= bits & CLOTH_BIT.TROUSERS;
  }`,
    replace: `  if (EraChara.get(cid).cflag.get(46) !== 0) {
    // 变异：位 16 不剥
  }`,
    tests: ['cloth-func'],
    must_mention: '各部位洗濯/没收状态剥对应装位',
  },
  {
    desc: 'M795 AFTERTRAIN_CLOTH 特别服装丢弃不清类型（42 = 0 改 1）',
    file: 'ere/system/train/cloth.js',
    find: 'EraChara.get(cid).cflag.set(42, 0); // CFLAG:42 = 0',
    replace: 'EraChara.get(cid).cflag.set(42,  1); // CFLAG:42 = 0（变异）',
    tests: ['cloth-func'],
    must_mention: '特别服装类型清零',
  },
  {
    desc: 'M796 AFTERTRAIN_CLOTH 尿布换新不扣费（MONEY -= 50 删）',
    file: 'ere/system/train/cloth.js',
    find: '      era_flag.money -= 50;',
    replace: '// 变异：不扣费',
    tests: ['cloth-func'],
    must_mention: 'MONEY -= 50',
  },
  {
    desc: 'M797 AFTERTRAIN_CLOTH 下装废弃状态错（46 = -2 改 -1）',
    file: 'ere/system/train/cloth.js',
    find: 'EraChara.get(cid).cflag.set(46, -2); // ツーピースは下のみ廃棄',
    replace: 'EraChara.get(cid).cflag.set(46, -1); // （变异）',
    tests: ['cloth-func'],
    must_mention: '两截型下装废弃',
  },
  {
    desc: 'M799 AFTERTRAIN_CLOTH 上下俱废的类型消除删（45<0&&46<0 判恒假）',
    file: 'ere/system/train/cloth.js',
    find: `    if (
      EraChara.get(cid).cflag.get(45) < 0 &&
      EraChara.get(cid).cflag.get(46) < 0
    ) {
      EraChara.get(cid).cflag.set(41, 0);
    }`,
    replace: `    if (false) {
      EraChara.get(cid).cflag.set(41, 0);
    }`,
    tests: ['cloth-func'],
    must_mention: '上下俱废 → 类型 0',
  },
  {
    desc: 'M800 re_clothed 检查翻转（< 3 改 >= 3：露出癖高的反而穿回）',
    file: 'ere/system/train/cloth.js',
    find: 'if (obedience + exposure < 3) {',
    replace: 'if (obedience + exposure >= 3) {',
    tests: ['cloth-func'],
    must_mention: '≥3 维持脱衣',
  },
  {
    desc: 'M801 SOILING_CLOTH_NO1 内裤置位删（bit 1 不置）',
    file: 'ere/system/train/cloth.js',
    find: `  if (worn(cid) & CLOTH_BIT.PANTY) {
    era.print(\`《\${chara_name(cid)}的内衣沾满了尿》\`);
    mask = or_tflag45(mask, 1, in_train);
  }
  return mask;
}

/**
 * soiling_cloth_no2：調教中のおもらし処理（大）——脱糞，`,
    replace: `  if (worn(cid) & CLOTH_BIT.PANTY) {
    era.print(\`《\${chara_name(cid)}的内衣沾满了尿》\`);
  }
  return mask;
}

/**
 * soiling_cloth_no2：調教中のおもらし処理（大）——脱糞，`,
    tests: ['cloth-func'],
    must_mention: '特别服装（16）+ 下装（4）+ 内裤（1）',
  },
  {
    desc: 'M802 SOILING_CLOTH_NO2 特别服装废弃位删（bit 32 不置）',
    file: 'ere/system/train/cloth.js',
    find: 'mask = or_tflag45(mask, 32, in_train);',
    replace: '// 变异：废弃位不置',
    tests: ['cloth-func'],
    must_mention: '大小便全置',
  },
  {
    desc: 'M803 SOILING_CLOTH_NO1 尿布早退删（69 的 RETURN 拿掉）',
    file: 'ere/system/train/cloth.js',
    find: '    mask = or_tflag45(mask, 16, in_train);\n    // オムツ着用中なら他の衣類は無事\n    if (special_type(cid) === 69) {\n      return mask;\n    }\n  }\n  // 下装',
    replace:
      '    mask = or_tflag45(mask, 16, in_train);\n    // オムツ着用中なら他の衣類は無事（变异：不早退）\n  }\n  // 下装',
    tests: ['cloth-func'],
    must_mention: '只有尿布自身',
  },
  {
    desc: 'M804 train_message_b 服装前缀的基本服装支删（位 28 判恒假）',
    file: 'ere/system/train/com-caress.js',
    find: '  } else if ((cloth_bits & CLOTH_MASK.UPPER_OR_LOWER) !== 0) {',
    replace: '  } else if (false) {',
    tests: ['cloth-func'],
    must_mention: '基本服装前缀（get_clothtype_main2 取名）',
  },
  {
    desc: 'M805 train_message_b 触手支删（触手玩弄着 → 仔细爱抚着）',
    file: 'ere/system/train/com-caress.js',
    find: "    line += '触手玩弄着';",
    replace: "    line += ''; // （变异）",
    tests: ['cloth-func'],
    must_mention: '触手支',
  },
  {
    desc: 'M806 train_message_b 兽奸支删（狗的舌头舔舐着 → 空）',
    file: 'ere/system/train/com-caress.js',
    find: "    line += '狗的舌头舔舐着';",
    replace: "    line += ''; // （变异）",
    tests: ['cloth-func'],
    must_mention: '兽奸支',
  },
  {
    desc: 'M807 train_message_b 魔兽支的种族分支改走 ELSE（取不到凌辱类型）',
    file: 'ere/system/train/com-caress.js',
    find: '  } else if (teq(88)) {\n    const species = battle_column(BATTLE_COLUMN.MINION_A).rape_type;\n    const action =',
    replace:
      '  } else if (teq(88)) {\n    const species = -1; // 变异：种族判空\n    const action =',
    tests: ['cloth-func'],
    must_mention: '魔兽种族支（E:307 == 10',
  },
  {
    desc: 'M808 get_clothtype_main2 未知编号的默认值错（「服」改空串）',
    file: 'ere/system/cloth-lookup.js',
    find: "const name = MAIN2_TABLE[cloth_main_type(cid)] ?? '服';",
    replace: "const name = MAIN2_TABLE[cloth_main_type(cid)] ?? '';",
    tests: ['cloth-func'],
    must_mention: '未知编号取默认串',
  },
  {
    desc: 'M809 get_clothtype_special 的 98 号退回繁体残留（#60 简体锁的目标）',
    file: 'ere/system/cloth-lookup.js',
    find: "  98: '神秘的尿道导管',",
    replace: "  98: '神秘的導尿管',",
    tests: ['cloth-func'],
    must_mention: '98/99 按简体规则取名',
  },
  {
    desc: 'M13703 get_clothtype_special 的未知编号哨兵错（ERROR 改空串）',
    file: 'ere/system/cloth-lookup.js',
    find: "  return SPECIAL_TABLE[cloth_special_type(cid)] ?? 'ERROR';",
    replace: "  return SPECIAL_TABLE[cloth_special_type(cid)] ?? '';",
    tests: ['cloth-func'],
    must_mention: 'GET 版 special 的未知编号缺省是 ERROR 哨兵',
  },
  {
    desc: 'M13706 上衣名表删掉 -1 号（内衣）——编号集合变化不再有意',
    file: 'ere/system/cloth-lookup.js',
    find: "  [-1]: '内衣',\n",
    replace: '',
    tests: ['cloth-func'],
    must_mention: '上衣名表的编号数',
  },
  {
    desc: 'M13707 特别服装名表删掉 101 号（黑丝袜）——编号集合变化不再有意',
    file: 'ere/system/cloth-lookup.js',
    find: "  101: '黑丝袜',\n",
    replace: '',
    tests: ['cloth-func'],
    must_mention: '特别服装名表的编号数',
  },
  {
    desc: 'M830 run_benki 魔王除外检查删（arg == 0 不再提前返回）',
    file: 'ere/system/train/benki.js',
    find: `  if (arg === 0) {
    return false; // 魔王様は除外
  }`,
    replace: `  if (false) {
    return false; // 魔王様は除外
  }`,
    tests: ['benki'],
    must_mention: '魔王（角色 0）恒被除外',
  },
  {
    desc: 'M831 run_benki 肉便器素质门槛删（TALENT:204 == 0 也结算）',
    file: 'ere/system/train/benki.js',
    find: `  if (t(arg, 204) === 0) {
    return false; // 肉便器以外は除外（TALENT:204 肉便器）
  }`,
    replace: `  if (false) {
    return false; // 变异：肉便器素质门槛失效
  }`,
    tests: ['benki'],
    must_mention: '非肉便器角色（TALENT:204 == 0）直接返回',
  },
  {
    desc: 'M832 BENKI 体力门槛删（BASE:0 < 300 也结算）',
    file: 'ere/system/train/benki.js',
    find: `  if (EraChara.get(arg).base.get(0) < 300) {
    return false; // BASE:0 < 300
  }`,
    replace: `  if (false) {
    return false; // 变异：体力门槛失效
  }`,
    tests: ['benki'],
    must_mention: '体力 < 300 或气力 < 100 直接返回',
  },
  {
    desc: 'M833 BENKI 占用状态门槛删（CFLAG:1 != 0 也结算）',
    file: 'ere/system/train/benki.js',
    find: `  if (EraChara.get(arg).cflag.get(1) !== 0) {
    return false; // CFLAG:1 != 0（占用状态：待机 0/1 之外不结算）
  }`,
    replace: `  if (false) {
    return false; // 变异：占用状态门槛失效
  }`,
    tests: ['benki'],
    must_mention: '占用中（CFLAG:1 != 0）或育儿中不结算',
  },
  {
    desc: 'M834 BENKI 配信分派的行动号写坏（兽奸配信 7 改 8）',
    file: 'ere/system/train/benki.js',
    find: `      era_flag.benki_behavior = 7; // 兽奸配信`,
    replace: `      era_flag.benki_behavior = 8; // 变异：兽奸配信行动号改坏`,
    tests: ['benki'],
    must_mention: '兽奸配信说明',
  },
  {
    desc: 'M835 run_benki 奉仕分派的对方写坏（FLAG:64 最下層民 0 改 3）',
    file: 'ere/system/train/benki.js',
    find: `  era_flag.benki_behavior = 0; //
  era_flag.benki_service_target = 0; //

  let s = benki_pregnant_head(arg); //`,
    replace: `  era_flag.benki_behavior = 0; //
  era_flag.benki_service_target = 3; // 变异：相手写坏

  let s = benki_pregnant_head(arg); //`,
    tests: ['benki'],
    must_mention: '最下層民奉仕',
  },
  {
    desc: 'M836 BENKI 一般分派的行动号写坏（フェラ便器 6 改 5）',
    file: 'ere/system/train/benki.js',
    find: `    era_flag.benki_behavior = 6; // その他。フェラ便器
  }
}`,
    replace: `    era_flag.benki_behavior = 5; // 变异：フェラ便器行动号改坏
  }
}`,
    tests: ['benki'],
    must_mention: 'フェラ便器说明',
  },
  {
    desc: 'M837 BENKI 同性爱分派的对方写坏（淫魔 9 改 7）',
    file: 'ere/system/train/benki.js',
    find: `  era_flag.benki_behavior = 1; //
  if (t(arg, 142)) {
    era_flag.benki_service_target = 7; // 萝莉控 → 幼い奴隷少女
  } else {
    era_flag.benki_service_target = 9; // 淫魔
  }`,
    replace: `  era_flag.benki_behavior = 1; //
  if (t(arg, 142)) {
    era_flag.benki_service_target = 7; // 萝莉控 → 幼い奴隷少女
  } else {
    era_flag.benki_service_target = 7; // 变异：淫魔写坏
  }`,
    tests: ['benki'],
    must_mention: '淫魔相拥',
  },
  {
    desc: 'M838 BENKI 珠结算的欲情加算删（JUEL:5 不写）',
    file: 'ere/system/train/benki.js',
    find: `  EraChara.get(cid).jewel.set(0, EraChara.get(cid).jewel.get(0) + play * 10); //
  EraChara.get(cid).jewel.set(5, EraChara.get(cid).jewel.get(5) + play * 10); //`,
    replace: `  EraChara.get(cid).jewel.set(0, EraChara.get(cid).jewel.get(0) + play * 10); //
  // 变异：欲情珠加算删`,
    tests: ['benki'],
    must_mention: '欲情珠加算',
  },
  {
    desc: 'M839 SELECT_BENKI_MENU 的手淫分支概率改坏（技巧分支不命中）',
    file: 'ere/system/train/benki.js',
    find: `    if (abl(arg, 12) >= 2 && rand_n(dice) === 0) {
      answer = 30;`,
    replace: `    if (abl(arg, 12) >= 2 && false) {
      answer = 30; // 变异：手淫分支不命中`,
    tests: ['benki'],
    must_mention: '手淫（30）',
  },
  {
    desc: 'M840 select_benki_menu 的 v_able 接入删（处女也升正常位）',
    file: 'ere/system/train/benki.js',
    find: `    if (abl(arg, 2) >= 2 && v_able(arg) === 1 && rand_n(dice) === 0) {
      answer = 20;`,
    replace: `    if (abl(arg, 2) >= 2 && rand_n(dice) === 0) {
      answer = 20;`,
    tests: ['benki'],
    must_mention: '处女拦截正常位',
  },
  {
    desc: 'M841 NAME_BENKI_MENU 名字表改坏（正常位 20 改名）',
    file: 'ere/system/train/benki.js',
    find: `  20: '正常位',`,
    replace: `  20: '正常位（变异）',`,
    tests: ['benki'],
    must_mention: '指令号 → 名字表',
  },
  {
    desc: 'M842 GET_EXP_BENKI_MENU 的 281 门槛删（常识改变【战斗】= 0 也结算）',
    file: 'ere/system/train/benki.js',
    find: `  if (t(arg0, 281) === 0) {
    return 0; //
  }`,
    replace: `  if (false) {
    return 0; // 变异：281 门槛失效
  }`,
    tests: ['benki'],
    must_mention: '非肉便器或非常识改变【战斗】直接返回',
  },
  {
    desc: 'M843 GET_EXP_BENKI_MENU 的正常位私处经验删（EXP:0 不写）',
    file: 'ere/system/train/benki.js',
    find: `get_palam[7] += Math.floor(play / 3); // 正常位/後背位/対面座位/背面座位
      get_palam[1] += play;
      era.print(\`私处经验+\${Math.floor(play / 10)}\`);
      await era.waitAnyKey(); // 输出后等键
      EraChara.get(arg0).exp.set(
        0,
        EraChara.get(arg0).exp.get(0) + Math.floor(play / 10),
      );
      break;`,
    replace: `      get_palam[7] += Math.floor(play / 3); // 正常位/後背位/対面座位/背面座位
      get_palam[1] += play;
      era.print(\`私处经验+\${Math.floor(play / 10)}\`);
      await era.waitAnyKey(); // 输出后等键
      // 变异：私处经验写删
      break;`,
    tests: ['benki'],
    must_mention: '私处经验写',
  },
  {
    desc: 'M844 GET_EXP_BENKI_MENU 的 JUEL 加算删（juel 不写）',
    file: 'ere/system/train/benki.js',
    find: `EraChara.get(arg0).jewel.set(
      i,
      EraChara.get(arg0).jewel.get(i) + get_palam[i],
    );`,
    replace: `    // 变异：JUEL 加算删`,
    tests: ['benki'],
    must_mention: '私处点数珠',
  },
  {
    desc: 'M845 run_benki 的 FLAG:63 门面写删（game.dungeon.肉便器常识改写不写）',
    file: 'ere/system/train/benki.js',
    find: `  era_flag.benki_common_sense = 0; // FLAG:63 = 0
  if (t(arg, 283) > 0) {
    era_flag.benki_common_sense = 1; // 常識改変【日常】
  }`,
    replace: `  // 变异：FLAG:63 常識改変写删（两处门面写都不落）`,
    tests: ['benki'],
    must_mention: '经 game.dungeon 门面',
  },
  {
    desc: 'M846 BENKI_PLAYER_NAME 的对象表改坏（大型犬 2 改名）',
    file: 'ere/system/train/benki.js',
    find: `    2: '大型犬',`,
    replace: `    2: '大型犬（变异）',`,
    tests: ['benki'],
    must_mention: 'benki_player_name：读 FLAG:64 返回对象名',
  },

  // —— #216 J6 跨族共用子程序与失神、受精（定位串经脚本核唯一）——
  {
    desc: 'M871 confirm_condom 已戴检查删（重复消耗安全套）',
    file: 'ere/system/train/com-condom.js',
    find: `    const wearing_master = EraChara.get(cid).tequip.get(35);
    const wearing_assi = EraChara.get(cid).tequip.get(36);
    if (
      (!era_flag.assiplay && wearing_master) ||
      (era_flag.assiplay && wearing_assi)
    ) {
      return 1;
    }`,
    replace: `    // 变异：已戴检查删`,
    tests: ['com-condom'],
    must_mention: '不重复消耗',
  },
  {
    desc: 'M872 confirm_condom 每次问的 [0] 不消耗 ITEM:24',
    file: 'ere/system/train/com-condom.js',
    find: '      if (result === 0) {\n        era_item.condom.count -= 1;',
    replace: `      if (result === 0) {
        // 变异：不消耗`,
    tests: ['com-condom'],
    must_mention: '消耗一枚',
  },
  {
    desc: 'M873 tequip:35 写错位（35 → 36，event 门面位错）',
    file: 'ere/system/train/com-condom.js',
    find: 'era.print(`${player_name}戴着套。`);\n          EraChara.get(cid).tequip.set(35, 1); // （属主 event，走门面）',
    replace:
      '          era.print(`${player_name}戴着套。`);\n          EraChara.get(cid).tequip.set(36, 1); // 变异：位错',
    tests: ['com-condom'],
    must_mention: '消耗一枚、主人位 35',
  },
  {
    desc: 'M874 confirm_condom 的 RESTART 删（改设定后直接放行，不走自动用段）',
    file: 'ere/system/train/com-condom.js',
    find: "      if (result === 3) {\n        era.print('今后有套就用。');\n        EraChara.get(cid).cflag.set(61, 1);\n        continue; // RESTART\n      }",
    replace:
      "      if (result === 3) {\n        era.print('今后有套就用。');\n        EraChara.get(cid).cflag.set(61, 1);\n        return 1; // 变异：RESTART 删\n      }",
    tests: ['com-condom'],
    must_mention: '改设后重走自动用',
  },
  {
    desc: 'M875 笨魔王条款翻转（无套时技巧 < 5 也问）',
    file: 'ere/system/train/com-condom.js',
    find: `      if (Math.floor(EraChara.get(MASTER).abl.get(12)) > 4) {`,
    replace: `      if (Math.floor(EraChara.get(MASTER).abl.get(12)) < 5) {`,
    tests: ['com-condom'],
    must_mention: '直接插入（笨魔王条款',
  },
  {
    desc: 'M876 confirm_condom2 的主人设定写到 TARGET 行',
    file: 'ere/system/train/com-condom.js',
    find: '      } else if (result === 1) {\n        EraChara.get(MASTER).cflag.set(61, 2);',
    replace: `      } else if (result === 1) {
        EraChara.get(cid).cflag.set(61, 2); // 变异：行错`,
    tests: ['com-condom'],
    must_mention: 'MASTER 的 CFLAG:61 = 2',
  },
  {
    desc: 'M877 com20 的基础值表 SP 化（1500/1600/1800/2500/3200/4000）',
    file: 'ere/system/train/com-vaginasex.js',
    find: '  if (com === 20 || com === 21 || com === 90) {\n    // 正常位、背后位、乳内\n    skill_base(SKILL_BASE_HI);',
    replace:
      '  if (com === 20 || com === 21 || com === 90) {\n    // 正常位、背后位、乳内\n    skill_base(SKILL_BASE_SP);',
    tests: ['com-vaginasex'],
    must_mention: 'B = 1500',
  },
  {
    desc: 'M878 V 版润滑首档 0.6 改 0.4（A 版表错入）',
    file: 'ere/system/train/com-vaginasex.js',
    find: `  if (lube < PALAMLV[1]) {
    return 0.6;
  }`,
    replace: `  if (lube < PALAMLV[1]) {
    return 0.4;
  }`,
    tests: ['com-vaginasex'],
    must_mention: '× 0.6（润滑',
  },
  {
    desc: 'M879 EXP:0 阈值首档删（< EXPLV:1 不再 ×1.5）',
    file: 'ere/system/train/com-vaginasex.js',
    find: `  for (let i = 1; i < EXPLV.length; i += 1) {
    if (value < EXPLV[i]) {
      return rates[i - 1];
    }
  }
  return rates[rates.length - 1];
}`,
    replace: `  for (let i = 2; i < EXPLV.length; i += 1) {
    if (value < EXPLV[i]) {
      return rates[i - 1];
    }
  }
  return rates[rates.length - 1];
}`,
    tests: ['com-vaginasex'],
    must_mention: '数值例：COM20 全 ABL 0',
  },
  {
    desc: 'M880 V 版安全套减率 0.6 改 0.5（A 版值错入）',
    file: 'ere/system/train/com-vaginasex.js',
    find: `if (
    EraChara.get(cid).tequip.get(35) ||
    (era_flag.assiplay && tequip(cid, 36))
  ) {
    b = times(b, 0.6);
  }`,
    replace: `  if (EraChara.get(cid).tequip.get(35) || (era_flag.assiplay && tequip(cid, 36))) {
    b = times(b, 0.5);
  }`,
    tests: ['com-vaginasex'],
    must_mention: '数值例：COM20 全 ABL 0',
  },
  {
    desc: 'M881 射精结算 helper 的双倍档删（grade 2 并入 1）',
    file: 'ere/system/train/calc-ejaculation.js',
    find: '  const grade = total > max * 2 ? 2 : total > max ? 1 : 0;',
    replace: '  const grade = total > max ? 1 : 0; // 变异：大量档并入普通档',
    tests: ['com-vaginasex', 'train-ejaculation'],
    must_mention: '大量射精',
  },
  {
    desc: 'M15030 射精结算 helper 累积总量忽略本轮 amount',
    file: 'ere/system/train/calc-ejaculation.js',
    find: '  const total = (era.get(address) || 0) + amount;',
    replace: '  const total = era.get(address) || 0; // 变异：忽略本轮增量',
    tests: ['train-ejaculation'],
    must_mention: '使用合法槽值与本轮增量',
  },
  {
    desc: 'M15031 射精结算 helper 在分档前先把 total 封顶',
    file: 'ere/system/train/calc-ejaculation.js',
    find: `  const total = (era.get(address) || 0) + amount;
  const max = EraChara.get(cid).maxbase.get(index);`,
    replace: `  const max = EraChara.get(cid).maxbase.get(index);
  const total = Math.min((era.get(address) || 0) + amount, max); // 变异：分档前封顶`,
    tests: ['train-ejaculation'],
    must_mention: '满条后大量射精',
  },
  {
    desc: 'M15032 射精结算 helper 普通档边界从严格 > 改成 >=',
    file: 'ere/system/train/calc-ejaculation.js',
    find: `  const grade = total > max * 2 ? 2 : total > max ? 1 : 0;
  const remaining = grade`,
    replace: `  const grade = total > max * 2 ? 2 : total >= max ? 1 : 0;
  const remaining = grade`,
    tests: ['train-ejaculation'],
    must_mention: '使用合法槽值与本轮增量',
  },
  {
    desc: 'M15033 射精结算 helper 扣量忽略 grade（大量档只扣一份 max）',
    file: 'ere/system/train/calc-ejaculation.js',
    find: '    ? Math.min(Math.max(total - max * grade, 0), max - 1)',
    replace: '    ? Math.min(Math.max(total - max, 0), max - 1)',
    tests: ['train-ejaculation'],
    must_mention: '使用合法槽值与本轮增量',
  },
  {
    desc: 'M15034 射精结算 helper 忽略 index（BASE:4 错写魔王 BASE:2）',
    file: 'ere/system/train/calc-ejaculation.js',
    find: '  const address = `base:${cid}:${index}`;',
    replace: '  const address = `base:${cid}:2`; // 变异：忽略调用方指定的槽位',
    tests: ['train-ejaculation'],
    must_mention: '触手射精：只结算怪物槽，保留余量且不消耗魔王槽',
  },
  {
    desc: 'M882 膣内射精旗的置位条件反转（无套才漏标）',
    file: 'ere/system/train/com-vaginasex.js',
    find: '    if (!era_flag.assiplay && EraChara.get(cid).tequip.get(35) === 0) {\n      era_tflag.set(38, 2); // 阴道内射精（主人・无套）',
    replace: `    if (!era_flag.assiplay && EraChara.get(cid).tequip.get(35) !== 0) {
      era_tflag.set(38, 2); // 变异：条件反转`,
    tests: ['com-vaginasex'],
    must_mention: '膣内射精旗',
  },
  {
    desc: 'M883 膣内受精判定的 rand 命中改恒不写',
    file: 'ere/system/train/com-vaginasex.js',
    find: `      if (EraChara.get(cid).cflag.get(109)) {
        if (rand_n(heavy ? 2 : 3) === 0) {
          EraChara.get(cid).cflag.set(113, -1);
        }
      } else if (rand_n(heavy ? 3 : 5) === 0) {
        EraChara.get(cid).cflag.set(113, -1);
      }`,
    replace: `      // 变异：受精判定恒不写`,
    tests: ['com-vaginasex'],
    must_mention: 'CFLAG:113 = -1',
  },
  {
    desc: 'M885 童贞丧失的初体验记录删（CFLAG:PLAYER:15 / CSTR:3）',
    file: 'ere/system/train/com-vaginasex.js',
    find: '  if (tal(player, 1)) {\n    EraChara.get(player).talent.set(1, 0); // （属主 train）',
    replace: `  if (tal(player, 1) && false) {
    EraChara.get(player).talent.set(1, 0); // 变异：童贞丧失段死`,
    tests: ['com-vaginasex'],
    must_mention: '童贞丧失',
  },
  {
    desc: 'M886 EXTRA 的日文残留退回（性交经验＋１ → 性交経験＋１，#60 简体锁）',
    file: 'ere/system/train/com-vaginasex.js',
    find: "  era.print('性交经验＋１'); // 提示按 #60 使用简体",
    replace: `  era.print('性交経験＋１'); // 变异：退回日文`,
    tests: ['com-vaginasex'],
    must_mention: '归一简体',
  },
  {
    desc: 'M887 com27（背后位）错加顺从乘率（此位本无）',
    file: 'ere/system/train/com-analsex.js',
    find: '  } else if (com === 27) {\n    // 後背位肛交（技巧のみ——此位不乘顺从表）\n    skill_base([2700, 2800, 2900, 3100, 3200, 3300]);',
    replace:
      '  } else if (com === 27) {\n    // 後背位肛交\n    skill_base([2700, 2800, 2900, 3100, 3200, 3300]);\n    b = times(b, abl_rate(cid, 10, OBED_STRONG));',
    tests: ['com-analsex'],
    must_mention: 'COM27',
  },
  {
    desc: 'M888 A 版润滑表 V 版化（0.4 起步改 0.6）',
    file: 'ere/system/train/com-analsex.js',
    find: `    if (lube < PALAMLV[1]) {
      b = times(b, 0.4);
    } else if (lube < PALAMLV[2]) {`,
    replace: `    if (lube < PALAMLV[1]) {
      b = times(b, 0.6);
    } else if (lube < PALAMLV[2]) {`,
    tests: ['com-analsex'],
    must_mention: 'A 版润滑',
  },
  {
    desc: 'M889 肛内异常妊娠的 TALENT:340 条件删（恒置 3）',
    file: 'ere/system/train/com-analsex.js',
    find: `  const anal_pregnancy = (heavy) => {
    if (EraChara.get(cid).cflag.get(109)) {
      if (rand_n(heavy ? 3 : 5) === 0 && tal(cid, 340)) {
        EraChara.get(cid).cflag.set(113, 3);
      }
    } else if (rand_n(heavy ? 5 : 10) === 0 && tal(cid, 340)) {
      EraChara.get(cid).cflag.set(113, 3);
    }
  };`,
    replace: `  const anal_pregnancy = (heavy) => {
    if (rand_n(heavy ? 3 : 5) === 0) {
      EraChara.get(cid).cflag.set(113, 3);
    }
  };`,
    tests: ['com-analsex'],
    must_mention: '无 TALENT:340 时 rand 命中也不写',
  },
  {
    desc: 'M890 妊娠相手门面寻址错（102 → 103）',
    file: 'ere/system/train/com-analsex.js',
    find: 'EraChara.get(cid).cflag.set(102, 1); // 主人',
    replace: `      EraChara.get(cid).cflag.set(103, 1); // 变异：寻址错`,
    tests: ['com-analsex'],
    must_mention: '妊娠相手判定',
  },
  {
    desc: 'M891 爱情经验 26 档删（恒走其他 2）',
    file: 'ere/system/train/com-analsex.js',
    find: '  let e;\n  if (era_flag.selectcom === 26) {\n    e = 3;\n  } else if (era_flag.selectcom === 28) {\n    e = 4; // 対面座位\n  } else {\n    e = 2; // その他\n  }',
    replace: `  let e = 2; // 变异：档位表删`,
    tests: ['com-analsex'],
    must_mention: 'COM26 → 3',
  },
  {
    desc: 'M892 A 版润滑顶档 1.6 改 1.4（V 版值错入）',
    file: 'ere/system/train/com-analsex.js',
    find: `    } else {
      b = times(b, 1.6);
    }`,
    replace: `    } else {
      b = times(b, 1.4);
    }`,
    tests: ['com-analsex'],
    must_mention: 'COM28（対面座位）顺从强侧表',
  },
  {
    desc: 'M893 强绝顶首回的 rand<8 闸删（恒记相位）',
    file: 'ere/system/train/passout.js',
    find: `  if (z >= 16 && tflag(897) === 0 && tflag(899) < 1 && rand_n(10) < 8) {
    set_tflag(897, 1);`,
    replace: `  if (z >= 16 && tflag(897) === 0 && tflag(899) < 1) {
    set_tflag(897, 1);`,
    tests: ['passout'],
    must_mention: 'rand ≥ 8 时首回不记相位',
  },
  {
    desc: 'M894 失神支的 rand<6 闸改恒失神',
    file: 'ere/system/train/passout.js',
    find: `  } else if (z >= 16 && tflag(897) === 1 && tflag(899) < 1 && rand_n(10) < 6) {`,
    replace: `  } else if (
    z >= 16 &&
    tflag(897) === 1 &&
    tflag(899) < 1
  ) {`,
    tests: ['passout'],
    must_mention: '次回 rand ≥ 6 不失神',
  },
  {
    desc: 'M895 苦痛线阈值 7500 改 500',
    file: 'ere/system/train/passout.js',
    find: `  if (
    (up(cid, 9) >= 7500 || up(cid, 9) + a >= 15000) &&
    tflag(899) < 1 &&
    rand_n(10) < 5
  ) {`,
    replace: `  if ((up(cid, 9) >= 500 || up(cid, 9) + a >= 15000) && tflag(899) < 1 && rand_n(10) < 5) {`,
    tests: ['passout'],
    must_mention: 'UP:9 < 7500',
  },
  {
    desc: 'M896 TFLAG:899 计数块删（互斥检查的写路径断）',
    file: 'ere/system/train/passout.js',
    find: `  if (tflag(896) >= 2 || tflag(897) >= 2 || tflag(898) >= 2) {
    if (tflag(899) === 0) {
      set_tflag(899, 1);
    } else if (tflag(899) >= 1) {
      add_tflag(899, 1);
    }
  }`,
    replace: `  // 变异：899 计数删`,
    tests: ['passout'],
    must_mention: 'TFLAG:899',
  },
  {
    desc: 'M897 恢复判定的执行回数条件删（899 >= 4）',
    file: 'ere/system/train/passout.js',
    find: `    if (z >= 16 || (tflag(899) >= 2 && up(cid, 9) >= 5000) || tflag(899) >= 4) {`,
    replace: `    if (z >= 16 || (tflag(899) >= 2 && up(cid, 9) >= 5000)) {`,
    tests: ['passout'],
    must_mention: '执行 4 回',
  },
  {
    desc: 'M898 快照的绳值带入改恒 1（tequip:44 的值）',
    file: 'ere/system/train/passout.js',
    find: `    if (tequip(cid, 44)) {
      set_tflag(864, tequip(cid, 44)); // 绳（值 = 绳种）`,
    replace: `    if (tequip(cid, 44)) {
      set_tflag(864, 1); // 变异：值不带入`,
    tests: ['passout'],
    must_mention: '快照（899 == 1）',
  },
  {
    desc: 'M899 快照 else 分支的 -1 标记删（插入系）',
    file: 'ere/system/train/passout.js',
    find: `    if (tequip(cid, 11) === 1 && tflag(877) !== 1) {
      set_tflag(877, -1);
    }`,
    replace: `    // 变异：-1 标记删`,
    tests: ['passout'],
    must_mention: '标 -1',
  },
  {
    desc: 'M900 同回叠加（快感 + 苦痛 → 4）改回 2',
    file: 'ere/system/train/passout.js',
    find: '    } else if (tflag(895) === 1) {\n      // 快感失神叠加苦痛 → 4\n      set_tflag(895, 4);',
    replace: '    } else if (tflag(895) === 1) {\n      set_tflag(895, 2);',
    tests: ['passout'],
    must_mention: '895 = 4',
  },
  {
    desc: 'M901 PALAM_UP 的两路分配对调（恐怖屈服路走 100 - Z）',
    file: 'ere/system/train/passout.js',
    find: `  add_up(cid, 7, percent_floor(a, 100 - z));
  add_up(cid, 8, percent_floor(b, 100 - z));
  add_up(cid, 10, percent_floor(c, 100 - z));
  add_up(cid, 11, percent_floor(d, z));`,
    replace: `  add_up(cid, 7, percent_floor(a, z));
  add_up(cid, 8, percent_floor(b, z));
  add_up(cid, 10, percent_floor(c, z));
  add_up(cid, 11, percent_floor(d, 100 - z));`,
    tests: ['passout'],
    must_mention: '恐怖/屈服路',
  },
  {
    desc: 'M902 FLAG:72 系统开关检查删',
    file: 'ere/system/train/seiin.js',
    find: '  if (era_flag.semen_drink_disabled === 1) {\n    return; // 系统关闭（头注：全库零写点，恒开）\n  }',
    replace: `  // 变异：系统开关检查删`,
    tests: ['seiin'],
    must_mention: 'FLAG:72',
  },
  {
    desc: 'M903 失神抑制（TFLAG:899 > 0）删',
    file: 'ere/system/train/seiin.js',
    find: '  if (tflag(0) === 0 || tflag(899) > 0) {\n    return; // 未口内射精 / 失神中\n  }',
    replace: `  if (tflag(0) === 0) {
    return; // 变异：失神抑制删
  }`,
    tests: ['seiin'],
    must_mention: '失神中（TFLAG:899 ≥ 1）抑制',
  },
  {
    desc: 'M904 阈值表的淫乱 -20 删',
    file: 'ere/system/train/seiin.js',
    find: '  if (tal(76) === 1) {\n    p -= 20;\n  }\n  await seiin_compulsion_orgasm(p);',
    replace: `  await seiin_compulsion_orgasm(p); // 变异：淫乱修正删`,
    tests: ['seiin'],
    must_mention: '达阈值：获得旗 TFLAG:110',
  },
  {
    desc: 'M905 精液中毒直抬 LV3 删',
    file: 'ere/system/train/seiin.js',
    find: `  if (count >= p) {
    if (abl32() < 3) {
      era.print(\`\${chara_name(cid)}的精液中毒达到LV3了\`);
      EraChara.get(cid).abl.set(32, 3); // 属主 train
    }
  }`,
    replace: `  // 变异：LV3 直抬删`,
    tests: ['seiin'],
    must_mention: '直抬 LV3',
  },
  {
    desc: 'M906 LOST_VIRGIN_CHECK 早退检查的 TFLAG:19 条件删（恒早退）',
    file: 'ere/system/train/source-check.js',
    find: 'function lost_virgin_check() {\n  if (!tal(0) || tflag(19) === 0) {\n    return;\n  }',
    replace: `function lost_virgin_check() {
  if (!tal(0)) {
    return; // 变异：TFLAG:19 条件删（恒早退）
  }`,
    tests: ['source-check'],
    must_mention: 'TFLAG:19 = 0',
  },
  {
    desc: 'M907 TALENT:0 的清除删（经 chara 门面）',
    file: 'ere/system/train/source-check.js',
    find: "era.print('【处女丧失】');\n  EraChara.get(cid).talent.set(0, 0); // （talent:0 属主 chara 走门面）",
    replace: "  era.print('【处女丧失】');\n  // 变异：TALENT:0 清除删",
    tests: ['source-check'],
    must_mention: '丧失宣言、三面旗、初体验记录',
  },
  {
    desc: 'M908 摄影旗（tflag:32 |= 1 经 kojo 门面）删',
    file: 'ere/system/train/source-check.js',
    find: `if (EraChara.get(cid).tequip.get(53)) {
    era_tflag.set(32, era_tflag.get(32) | 1);
  }`,
    replace: `  // 变异：摄影旗删`,
    tests: ['source-check'],
    must_mention: 'TFLAG:32 |= 1',
  },
  {
    desc: 'M909 振动棒初体验覆盖码错（101 → 103）',
    file: 'ere/system/train/source-check.js',
    find: `if (era_flag.selectcom === 11) {
      EraChara.get(cid).cflag.set(15, 101); // 振动棒
    }`,
    replace: `    if (era_flag.selectcom === 11) {
      EraChara.get(cid).cflag.set(15,  103); // 变异：覆盖码错
    }`,
    tests: ['source-check'],
    must_mention: '101',
  },
  // —— #228 J18 着装脱衣（COM110/111）：ere/system/train/com-cloth.js ——
  {
    desc: 'M990 全裸分支漏保留贞操带位（42=79 且位 64 时 40=64 改 0）',
    file: 'ere/system/train/com-cloth.js',
    find: `        set_worn(target, CLOTH_BIT.SPECIAL);`,
    replace: `        set_worn(target, 0); // 变异：贞操带位不保留`,
    tests: ['com-cloth'],
    must_mention: '仅剩位 64',
  },
  {
    desc: 'M991 com110 的 [9] 移轨按钮退回纯文本（移动到[撕破衣服]）',
    file: 'ere/system/train/com-cloth.js',
    find: `      era.printButton('- 移动到[撕破衣服]', 9);`,
    replace: `      era.print(' [9] - 移动到[撕破衣服]'); // 变异：纯文本`,
    tests: ['com-cloth'],
    must_mention: 'com110：子菜单正文与动作输出',
  },
  {
    desc: 'M992 able2t 上装位条件错（位 4 改查位 8）',
    file: 'ere/system/train/com-cloth.js',
    find: `function com110_able2t(cid) {
  if (main_type(cid) >= 201) {
    return 0;
  }
  if ((worn(cid) & CLOTH_BIT.UPPER) === 0) {
    return 0;
  }`,
    replace: `function com110_able2t(cid) {
  if (main_type(cid) >= 201) {
    return 0;
  }
  if ((worn(cid) & CLOTH_BIT.SKIRT) === 0) {
    return 0; // 变异：条件错位
  }`,
    tests: ['com-cloth'],
    must_mention: 'W:2 动作行',
  },
  {
    desc: 'M993 W:1 的裙型位错（201-250 段落位 8 改位 16）',
    file: 'ere/system/train/com-cloth.js',
    find: `            main_type(target) <= 250 ? CLOTH_BIT.SKIRT : CLOTH_BIT.TROUSERS;`,
    replace: `            main_type(target) <= 250 ? CLOTH_BIT.TROUSERS : CLOTH_BIT.SKIRT;`,
    tests: ['com-cloth'],
    must_mention: '201-250 裙型 → 位 4+8',
  },
  {
    desc: 'M994 W:5 洗濯条件错（CFLAG:43 改查 44）',
    file: 'ere/system/train/com-cloth.js',
    find: `  if ((b & CLOTH_BIT.PANTY) === 0) {
    return 0;
  }
  if (laundry(cid, 43) !== 0) {
    return 0;
  }`,
    replace: `  if ((b & CLOTH_BIT.PANTY) === 0) {
    return 0;
  }
  if (laundry(cid, 44) !== 0) {
    return 0; // 变异：洗濯位错
  }`,
    tests: ['com-cloth'],
    must_mention: 'CFLAG:43 != 0 时 W:5 不出现',
  },
  {
    desc: 'M996 com111 史莱姆/贞操带徒手检查删（剥ぎ取れない支直落 L:0 撕破）',
    file: 'ere/system/train/com-cloth.js',
    find: `    if (
      result === 10 &&
      worn(target) & CLOTH_BIT.SPECIAL &&
      (special_type(target) === 11 || special_type(target) === 79)
    ) {
      era.print(\`\${clothtype_special_text(target)}被徒手撕破了。\`);
      await era.waitAnyKey();
      return 0;
    }`,
    replace: `    // 变异：徒手检查整块删（直落 L:0 撕破）`,
    tests: ['com-cloth'],
    must_mention: '撕不动直接退出',
  },
  {
    desc: 'M997 com111 撕完全裸收尾删（不退出改重绘菜单）',
    file: 'ere/system/train/com-cloth.js',
    find: `    if (worn(target) === 0) {
      era.print('（已经全裸，撕无可撕）');
      // 前一条提示已结束当前行，此处再输出一个空行（#595）
      era.print('');
      await era.waitAnyKey();
      return 0;
    }`,
    replace: `    // 变异：全裸收尾删`,
    tests: ['com-cloth'],
    must_mention: '撕完全裸 → RETURN 0',
  },
  {
    // #710：com111 的 [100] 行成了按钮（原「] 与 - 间无空格」排版字面量
    // 随按钮化删除），等价检查换成「结束键退回纯文本」。
    desc: 'M14243 com111 的 [100] 结束键退回纯文本（玩家点不了）',
    file: 'ere/system/train/com-cloth.js',
    find: "    era.printButton('- 返回[穿脱衣服]', 19);\n    era.printButton('- 算了', CLOTH_CANCEL_KEY);",
    replace:
      "    era.printButton('- 返回[穿脱衣服]', 19);\n    era.print(' [100]- 算了'); // 变异：结束键退回纯文本",
    tests: ['com-cloth'],
    must_mention: 'com111：[19] 返回穿脱',
  },
  {
    // #710：同上，com110 的菜单行对（原前导空格字面量）随按钮化删除
    desc: 'M14242 com110 的 [1] 上半身脱衣行退回纯文本（玩家点不了）',
    file: 'ere/system/train/com-cloth.js',
    find: '      era.printButton(`- ${clothtype_main2_text(target)}上半身脱掉`, 1);',
    replace:
      '      era.print(` [1] - ${clothtype_main2_text(target)}上半身脱掉`); // 变异：纯文本',
    tests: ['com-cloth'],
    must_mention: 'com110：子菜单正文与动作输出',
  },
  {
    desc: 'M14244 com-hardcore 穿环第一层的「装上环」退回纯文本（点不了）',
    file: 'ere/system/train/com-hardcore.js',
    find: "      era.printButton('- 装上环', 0);",
    replace: "      era.print(' [0] - 装上环'); // 变异：纯文本",
    tests: ['com-hardcore'],
    must_mention: 'com87：#710 三层穿环菜单都是按钮',
  },
  {
    desc: 'M14247 尿布换新确认的两枚按钮退回纯文本行',
    file: 'ere/system/train/cloth.js',
    find: "    era.printButton('- 好的', 0);\n    era.printButton('- 不要', 1);",
    replace:
      "    era.print(' [0] - 好的'); // 变异：纯文本\n    era.print(' [1] - 不要');",
    tests: ['cloth-func'],
    must_mention: '换尿布确认是按钮',
  },
  {
    desc: 'M1000 able110 的着衣设定条件删（FLAG:37）',
    file: 'ere/system/train/com-cloth.js',
    find: '  // 着衣設定を使ってない\n  if (era_flag.clothing_system === 0) {\n    return 0;\n  }',
    replace: `  // 变异：着衣設定条件删`,
    tests: ['com-cloth'],
    must_mention: '八条判断条件各挡一条',
  },
  {
    desc: 'M1001 able111 的全裸条件删',
    file: 'ere/system/train/com-cloth.js',
    find: '  // 全裸だとダメ\n  if (worn(era_flag.target) === 0) {\n    return 0;\n  }',
    replace: `  // 变异：全裸条件删`,
    tests: ['com-cloth'],
    must_mention: '全裸（CFLAG:40=0）不可',
  },
  {
    desc: 'M1002 T:3 裙型措辞条件对调（裙型 ↔ 非裙型）',
    file: 'ere/system/train/com-cloth.js',
    find: `          is_skirt(target) ? '的裙子脱掉' : '下半身脱掉'`,
    replace: `          is_skirt(target) ? '下半身脱掉' : '的裙子脱掉' // 变异：措辞对调`,
    tests: ['com-cloth'],
    must_mention: '非裙型措辞',
  },
  {
    desc: 'M1003 com111 特别服装撕破的废弃态写错（-3 改 -2）',
    file: 'ere/system/train/com-cloth.js',
    find: '      set_laundry(target, 47, -3); // CFLAG:47 = -3（破り取られている）',
    replace: `      set_laundry(target, 47, -2); // 变异：废弃态值错`,
    tests: ['com-cloth'],
    must_mention: '废弃态 -3',
  },
  {
    desc: 'M1004 able1w 上下两半检查删（洗涤中两半也可重穿整件）',
    file: 'ere/system/train/com-cloth.js',
    find: `  if (worn(cid) & CLOTH_BIT.UPPER || laundry(cid, 45) !== 0) {
    if (
      worn(cid) & (CLOTH_BIT.SKIRT | CLOTH_BIT.TROUSERS) ||
      laundry(cid, 46) !== 0
    ) {
      return 0;
    }
  }`,
    replace: `  // 变异：上下两半检查删`,
    tests: ['com-cloth'],
    must_mention: '上下两半都不可用时 W:1 不出现',
  },
  {
    desc: 'M1005 able5t 和服支删（202 下为裙也可脱内裤）',
    file: 'ere/system/train/com-cloth.js',
    find: `  if (main_type(cid) === 202 && worn(cid) & CLOTH_BIT.SKIRT) {
    return 0; // 和服下为裙时脱内裤不可
  }
  return 1;
}

/** com110_able5w：内裤穿衣 */`,
    replace: `  return 1;
}

/** com110_able5w：内裤穿衣 */`,
    tests: ['com-cloth'],
    must_mention: '202 && 位 8 → T:5 = 0',
  },
  {
    desc: 'M1006 贞操带钥匙分支条件坏（CFLAG:49 恒假，提示行不出现）',
    file: 'ere/system/train/com-cloth.js',
    find: `    if (result === 0 && laundry(target, 49)) {`,
    replace: `    if (result === 0 && false) {
      // 变异：钥匙分支条件坏`,
    tests: ['com-cloth'],
    must_mention: '提示行',
  },
  {
    desc: 'M1007 able0t 的标准装位判定错（未设定特别服装也放行）',
    file: 'ere/system/train/com-cloth.js',
    find: `function com110_able0t(cid) {
  if (special_type(cid) === 0) {
    return 0;
  }`,
    replace: `function com110_able0t(cid) {
  if (special_type(cid) === 999) {
    // 变异：未设定条件坏
    return 0;
  }`,
    tests: ['com-cloth'],
    must_mention: '类型未设定时 [0] 不出现',
  },
  {
    desc: 'M1008 W:0 拒绝句的弄脏位错（32/16 改 2/1）',
    file: 'ere/system/train/com-cloth.js',
    find: `      const unusable = soiled_unusable(mask, 32, 16);
      if (unusable) {
        era.print(unusable);
      } else {
        era.print(
          \`\${name}将\${clothtype_special_text(target)}\${`,
    replace: `      const unusable = soiled_unusable(mask, 2, 1);
      if (unusable) {
        era.print(unusable);
      } else {
        era.print(
          \`\${name}将\${clothtype_special_text(target)}\${`,
    tests: ['com-cloth'],
    must_mention: 'W:0 拒绝行',
  },
  {
    desc: 'M1009 B 探测不还原（标准装位残留，CFLAG:40 被探测覆写）',
    file: 'ere/system/train/com-cloth.js',
    find: `function standard_bits(cid) {
  const keep = worn(cid);
  wearing_cloth_all(cid);
  const bits = worn(cid);
  set_worn(cid, keep);
  return bits;
}`,
    replace: `function standard_bits(cid) {
  const keep = worn(cid);
  wearing_cloth_all(cid);
  const bits = worn(cid);
  return bits; // 变异：还原删（探测覆写残留）
}`,
    tests: ['com-cloth'],
    must_mention: 'A・B 探测后还原',
  },
  // —— #223（J13：SM 系指令族 40-49）——
  {
    desc: `M950 com40 苦痛档首档错（300 改 30——PAIN_LADDERS 的打屁股表）`,
    file: 'ere/system/train/com-sm.js',
    find: `  40: [300, 500, 800, 1200, 1800],`,
    replace: `  40: [30, 500, 800, 1200, 1800],`,
    tests: [`com-sm`],
    must_mention: `SOURCE:6 = 300`,
  },
  {
    desc: `M951 com40 LOSEBASE 体力扣错（80 改 8）`,
    file: 'ere/system/train/com-sm.js',
    find: `  add_lose(target, 0, 80);
  add_lose(target, 1, 40);`,
    replace: `  add_lose(target, 0, 8);
  add_lose(target, 1, 40);`,
    tests: [`com-sm`],
    must_mention: `-80`,
  },
  {
    desc: `M952 主人经验门槛错（ABL:21 >= maso_min 改 >= maso_min + 10）`,
    file: 'ere/system/train/com-sm.js',
    find: `  if (era_flag.assiplay === 0 && abl(cid, 21) >= maso_min) {`,
    replace: `  if (era_flag.assiplay === 0 && abl(cid, 21) >= maso_min + 10) {`,
    tests: [`com-sm`],
    must_mention: `TFLAG:30 += 1（主人亲自 + 抖M ≥ 1）`,
  },
  {
    desc: `M953 爱情经验的抖M/受虐狂检查删（40/41/42/44 的 maso_gate 恒真）`,
    file: 'ere/system/train/com-sm.js',
    find: `  const gate_ok = maso_gate ? abl(cid, 21) >= 3 || tal(cid, 88) !== 0 : true;`,
    replace: `  const gate_ok = true; // 变异：受虐狂检查删`,
    tests: [`com-sm`],
    must_mention: `com40：LOSEBASE、SOURCE:12/14`,
  },
  {
    desc: `M954 com43 的 S10 三连链：抖M 首档系数错（0.8 改 1）`,
    file: 'ere/system/train/com-sm.js',
    find: `function maso_factor(cid) {
  const m = abl(cid, 21);
  return m === 0
    ? 0.8`,
    replace: `function maso_factor(cid) {
  const m = abl(cid, 21);
  return m === 0
    ? 1`,
    tests: [`com-sm`],
    must_mention: `com43：欲情×顺从×抖M×倒错`,
  },
  {
    desc: `M955 com43 胆怯不翻倍（S14 的胆怯分支删）`,
    file: 'ere/system/train/com-sm.js',
    find: '  set_src(target, 14, tal(target, 10) ? times(500, 2) : 500);',
    replace: `  set_src(target, 14, 500); // 变异：胆怯分支删`,
    tests: [`com-sm`],
    must_mention: `胆怯翻倍 SOURCE:14`,
  },
  {
    desc: `M956 com44 触手紧缚不清触手计数（T:0 = 0 删）`,
    file: 'ere/system/train/com-sm.js',
    find: `  set_tq(target, 44, 1 - tq(target, 44));
  if (tq(target, 90)) {
    era_flag.tentacle_round = 0;
  }`,
    replace: `  set_tq(target, 44, 1 - tq(target, 44));`,
    tests: [`com-sm`],
    must_mention: `com44：S10 = 800×链`,
  },
  {
    desc: `M957 com45 六格直填错（S13 = 150 改 15）`,
    file: 'ere/system/train/com-sm.js',
    find: '  set_src(target, 13, 150); // SOURCE:13 屈从',
    replace: `  set_src(target, 13, 15); // 变异`,
    tests: [`com-sm`],
    must_mention: `com45：六格 SOURCE 直填`,
  },
  {
    desc: `M958 com46 的 ABL:21 整组覆写删（S13 保留 ABL:3 档的 1400）`,
    file: 'ere/system/train/com-sm.js',
    find: `  const wide = MASO_WIDE_LADDER[Math.min(abl(target, 21), 5)];
  set_src(target, 6, wide[0]);
  set_src(target, 8, wide[1]);
  set_src(target, 13, wide[2]);`,
    replace: `  const wide = MASO_WIDE_LADDER[Math.min(abl(target, 21), 5)];
  set_src(target, 6, wide[0]);
  set_src(target, 8, wide[1]); // 变异：S13/S14/S15 不覆写`,
    tests: [`com-sm`],
    must_mention: `S13 被 ABL:21 档覆写`,
  },
  {
    desc: `M959 com46 润滑档的 S6 += 删（80/500/300/120/100 加算不发生）`,
    file: 'ere/system/train/com-sm.js',
    find: '    src(target, 6) +\n      (palam_below(target, 3, 1)\n        ? 800\n        : palam_below(target, 3, 2)\n          ? 500\n          : palam_below(target, 3, 3)\n            ? 300\n            : palam_below(target, 3, 4)\n              ? 120\n              : 100),\n  );\n\n  // S2 再乘欲情 × 顺从（肛门系表）\n  set_src(target, 2, times(src(target, 2), lust_factor(target)));\n  set_src(target, 2, times(src(target, 2), anal_obey_factor(target)));\n\n  // 体型三连（S6）\n',
    replace:
      '    src(target, 6) + 0),\n  );\n\n  // S2 再乘欲情 × 顺从（肛门系表）\n  set_src(target, 2, times(src(target, 2), lust_factor(target)));\n  set_src(target, 2, times(src(target, 2), anal_obey_factor(target)));\n\n  // 体型三连（S6）\n',
    tests: [`com-sm`],
    must_mention: `ABL:3 档 → S2/S13 基础`,
  },
  {
    desc: `M960 com46 肛门钝感不乘（anal_sense_factor 直通）`,
    file: 'ere/system/train/com-sm.js',
    find: `function anal_sense_factor(cid, v) {
  if (tal(cid, 105)) {
    return times(v, 1.5);
  }`,
    replace: `function anal_sense_factor(cid, v) {
  if (false) {
    return times(v, 1.5);
  }`,
    tests: [`com-sm`],
    must_mention: `com46：润滑档`,
  },
  {
    desc: `M961 com46 重贞操的 S13/3 删`,
    file: 'ere/system/train/com-sm.js',
    find: '  // 肛门钝感/敏感（S6/S13/S14 三格共乘）\n  set_src(target, 6, anal_sense_factor(target, src(target, 6)));\n  set_src(target, 13, anal_sense_factor(target, src(target, 13)));\n  set_src(target, 14, anal_sense_factor(target, src(target, 14)));\n\n  // 看重贞操的处女（EXP:0 == 0 && TALENT:30）→ S13 /= 3\n  if (EraChara.get(target).exp.get(0) === 0 && tal(target, 30)) {\n    set_src(target, 13, Math.floor(src(target, 13) / 3));\n  }\n\n  // —— 经验上升 ——',
    replace: `  // 肛门钝感/敏感（S6/S13/S14 三格共乘）
  set_src(target, 6, anal_sense_factor(target, src(target, 6)));
  set_src(target, 13, anal_sense_factor(target, src(target, 13)));
  set_src(target, 14, anal_sense_factor(target, src(target, 14)));

  // 变异：重贞操删

  // —— 经验上升 ——`,
    tests: [`com-sm`],
    must_mention: `com46：润滑档`,
  },
  {
    desc: `M962 com46 初次排泄条件错（CFLAG:4 == 0 改 == 9）`,
    file: 'ere/system/train/com-sm.js',
    find: '  if (tq(target, 46) && EraChara.get(target).cflag.get(4) === 0) {',
    replace:
      '  if (tq(target, 46) && EraChara.get(target).cflag.get(4) === 9) {',
    tests: [`com-sm`],
    must_mention: `初次 +1`,
  },
  {
    desc: `M963 com46 触手插入的 A 口污垢置位删`,
    file: 'ere/system/train/com-sm.js',
    find: 'if (tq(target, 46) === 0 && tq(target, 90)) {\n    EraChara.get(target).stain.set(\n      4,\n      EraChara.get(target).stain.get(4) | 2 | 4,\n    );\n  }',
    replace: `  // 变异：污垢置位删`,
    tests: [`com-sm`],
    must_mention: `插入回合 + 触手`,
  },
  {
    desc: `M964 com46 着衣弄脏调用删（soiling_cloth_no2 不再发生）`,
    file: 'ere/system/train/com-sm.js',
    find: `  if (tq(target, 46) && era_flag.clothing_system) {
    await soiling_cloth_no2(target);
  }`,
    replace: `  // 变异：弄脏调用删`,
    tests: [`com-sm`],
    must_mention: `弄脏位 &1|&2（内裤洗濯+处理）`,
  },
  {
    desc: `M965 com47 解除无修正的提前返回删（脱衣回合也吃气力扣）`,
    file: 'ere/system/train/com-sm.js',
    find: `  if (tq(target, 47)) {
    set_tq(target, 47, 0);
    return 1;
  }`,
    replace: `  if (tq(target, 47)) {
    set_tq(target, 47, 0);
  } // 变异：提前返回删`,
    tests: [`com-sm`],
    must_mention: `com47：已穿着`,
  },
  {
    desc: `M966 com48 抖M配对链 S0 系数错（1.2 改 1）`,
    file: 'ere/system/train/com-sm.js',
    find: `const MASO_PAIR_LADDER = [
  [1, 1],
  [1.2, 0.8],`,
    replace: `const MASO_PAIR_LADDER = [
  [1, 1],
  [1, 0.8],`,
    tests: [`com-sm`],
    must_mention: `com48：ABL:0 档与抖M配对链`,
  },
  {
    desc: `M967 com48 被虐快乐首档错（+3 落到 +1）`,
    file: 'ere/system/train/com-sm.js',
    find: "if (tal(target, 88) === 1 || (abl(target, 11) >= 3 && abl(target, 21) >= 3)) {\n    era.print('被虐快乐经验+3'); // PRINTFORML %EXPNAME:30%+3\n    EraChara.get(target).exp.set(30, EraChara.get(target).exp.get(30) + 3);\n  } else if",
    replace: `  if (false) {
    era.print('被虐快乐经验+3');
    EraChara.get(target).exp.set(30, EraChara.get(target).exp.get(30) +  3);
  } else if`,
    tests: [`com-sm`],
    must_mention: `com48：ABL:0 档与抖M配对链`,
  },
  {
    desc: `M968 精通的关系门槛错（150 改 1500）`,
    file: 'ere/system/train/com-sm.js',
    find: '  if ((EraChara.get(target).relation_to(player) || 0) < 150) {',
    replace: '  if ((EraChara.get(target).relation_to(player) || 0) < 1500) {',
    tests: [`com-sm`],
    must_mention: `未熟解除`,
  },
  {
    desc: `M969 com49 本体的经验档整阈值化（EXPLV[3]/2 改 EXPLV[3]——半阈值是原写法）`,
    file: 'ere/system/train/com-sm.js',
    find: `  const e = EraChara.get(target).exp.get(1);
  const exp_idx =
    e < EXPLV[1]
      ? 0
      : e < EXPLV[2] / 2
        ? 1
        : e < EXPLV[3] / 2
          ? 2
          : e < EXPLV[4] / 2
            ? 3
            : e < EXPLV[5] / 2
              ? 4
              : 5;
  set_src(target, 2, times(src(target, 2), ANAL_EXP_LADDER[exp_idx][0]));
  set_src(target, 6, ANAL_EXP_LADDER[exp_idx][1]);`,
    replace: `  const e = EraChara.get(target).exp.get(1);
  const exp_idx =
    e < EXPLV[1]
      ? 0
      : e < EXPLV[2]
        ? 1
        : e < EXPLV[3]
          ? 2
          : e < EXPLV[4]
            ? 3
            : e < EXPLV[5]
              ? 4
              : 5;
  set_src(target, 2, times(src(target, 2), ANAL_EXP_LADDER[exp_idx][0]));
  set_src(target, 6, ANAL_EXP_LADDER[exp_idx][1]);`,
    tests: [`com-sm`],
    must_mention: `com49：ABL:3/EXP:1 双梯`,
  },
  {
    desc: `M970 SM 系过滤位错（FLAG:25 & 16 改 & 1）`,
    file: 'ere/system/train/com-sm.js',
    find: `const sm_filtered = () => (era_flag.order_filter & 16) !== 0;`,
    replace: `const sm_filtered = () => (era_flag.order_filter & 1) !== 0;`,
    tests: [`com-sm`],
    must_mention: `SM 过滤`,
  },
  {
    desc: `M971 鞭的道具持有检查删（无鞭也可执行）`,
    file: 'ere/system/train/com-sm.js',
    find: '  if (!has_item(10)) {\n    return 0;\n  }',
    replace: `  // 变异：持有检查删`,
    tests: [`com-sm`],
    must_mention: `无鞭（ITEM:10 == 0）`,
  },
  {
    desc: `M972 眼罩解除不随时（已装着仍要求道具）`,
    file: 'ere/system/train/com-sm.js',
    find: '  if (tq(cid, 43)) {\n    return 1; // 解除はいつでも可能\n  }',
    replace: `  // 变异：解除随时删`,
    tests: [`com-sm`],
    must_mention: `失神挡、解除随时、要 ITEM:5`,
  },
  {
    desc: `M973 绳子的调教者技巧检查删（技巧 0 也可绑）`,
    file: 'ere/system/train/com-sm.js',
    find: '  if (abl(era_flag.player, 12) <= 2) {\n    return 0; // 調教者の技巧\n  }',
    replace: `  // 变异：技巧检查删`,
    tests: [`com-sm`],
    must_mention: `技巧不足（ABL:PLAYER:12 = 0）`,
  },
  {
    desc: `M974 口塞的触手口辱挡删`,
    file: 'ere/system/train/com-sm.js',
    find: '  if (tq(cid, 98)) {\n    return 0; // 触手口辱中\n  }',
    replace: `  // 变异：触手口辱挡删`,
    tests: [`com-sm`],
    must_mention: `45 号可用性检查`,
  },
  {
    desc: `M975 灌肠的肛门经验门槛错（<= 25 改 <= 0）`,
    file: 'ere/system/train/com-sm.js',
    find: '  if (EraChara.get(cid).exp.get(1) <= 25) {\n    return 0; // 肛门经验 > 25\n  }',
    replace: '  if (EraChara.get(cid).exp.get(1) <= 0) {\n    return 0;\n  }',
    tests: [`com-sm`],
    must_mention: `EXP:1 = 25 不可（要 > 25）`,
  },
  {
    desc: `M976 拘束衣的助手限定检查删（主人也可穿）`,
    file: 'ere/system/train/com-sm.js',
    find: '  if (era_flag.assiplay === 0 || era_flag.assi < 1) {\n    return 0; // 助手じゃなきゃダメ\n  }',
    replace: `  // 变异：助手限定删`,
    tests: [`com-sm`],
    must_mention: `47 号可用性检查：只能助手穿`,
  },
  {
    desc: `M977 践踏的对象性别检查删（女性也可被踩）`,
    file: 'ere/system/train/com-sm.js',
    find: '  if (!tal(cid, 121) && !tal(cid, 122)) {\n    return 0; // 対象が男人か扶她\n  }',
    replace: `  // 变异：性别检查删`,
    tests: [`com-sm`],
    must_mention: `温妮（女）不可`,
  },
  {
    desc: `M978 电极的浴室挡删`,
    file: 'ere/system/train/com-sm.js',
    find: '  if (tq(cid, 58)) {\n    return 0; // 浴室\n  }',
    replace: `  // 变异：浴室挡删`,
    tests: [`com-sm`],
    must_mention: `浴室中不可插电极`,
  },
  {
    desc: `M979 电极的肛具互斥删（灌肠使用中也可插电极）`,
    file: 'ere/system/train/com-sm.js',
    find: '  if (tq(cid, 13) || tq(cid, 19) || tq(cid, 46)) {\n    return 0; // 肛门振动棒/肛珠/普通の浣腸使用中\n  }',
    replace: `  // 变异：互斥删`,
    tests: [`com-sm`],
    must_mention: `49 号可用性检查：要 ITEM:21`,
  },
  {
    desc: `M980 B40 着ぐるみ支删（永远走普通支）`,
    file: 'ere/system/train/com-sm.js',
    find:
      '  let line = ' +
      '`' +
      '${player_name}在' +
      '`' +
      ';\n  if (in_zooko()) {',
    replace:
      '  let line = ' + '`' + '${player_name}在' + '`' + ';\n  if (false) {',
    tests: [`com-sm`],
    must_mention: `着ぐるみ支`,
  },
  {
    desc: `M981 B46 失神中仍打抖M档（TFLAG:899 检查删）`,
    file: 'ere/system/train/com-sm.js',
    find: '    era.print(`${tname}的肛塞被拔掉了、里面的污物随之喷出肛门、飞散一地。`);\n    if (era_tflag.get(899) === 0) {',
    replace:
      '    era.print(' +
      '`' +
      '${tname}的肛塞被拔掉了、里面的污物随之喷出肛门、飞散一地。' +
      '`' +
      ');\n    if (true) {',
    tests: [`com-sm`],
    must_mention: `失神中无抖M档文本`,
  },
  {
    desc: `M982 A40-42 的失神检查删（&&/|| 同优先级的三指令共钳被破坏）`,
    file: 'ere/system/train/com-sm.js',
    find: '  // TFLAG:899 > 1 时跳过整个反应分支，\n  // 40/41/42 三条指令共用这一失神检查。\n  if (era_tflag.get(899) > 1) {\n    return;\n  }',
    replace: `  // 变异：失神检查删`,
    tests: [`com-sm`],
    must_mention: `selectcom = 40 失神中无反应文本`,
  },
  {
    desc: `M983 A40-42 的灌肠塞排泄段删`,
    file: 'ere/system/train/com-sm.js',
    find: `  if (tq(target, 46) && era_tflag.get(899) <= 1) {
    era.print(
      \`\${tname}的菊花被灌入大量的灌肠液后还用肛门塞封起来了、侵犯还在继续。\`,
    );
    const m = abl(target, 21);`,
    replace:
      `  if (false) {
    era.print(
      ` +
      '`' +
      `\${tname}的菊花被灌入大量的灌肠液后还用肛门塞封起来了、侵犯还在继续。` +
      '`' +
      `,
    );
    const m = abl(target, 21);`,
    tests: [`com-sm`],
    must_mention: `装着灌肠塞时的排泄段`,
  },
  {
    desc: `M984 CASE 40 同调教者检查删（换人也升格）`,
    file: 'ere/system/train/com-sm.js',
    find: `  const same_trainer =
    (era_flag.assiplay && era_tflag.get(50)) ||
    (!era_flag.assiplay && era_tflag.get(50) === 0);
  if (!same_trainer) {
    return 40; // 未命中 → RETURN ARG
  }`,
    replace: `  // 变异：同调教者检查删`,
    tests: [`com-sm`],
    must_mention: `调教者换了人 → 不升格`,
  },
  {
    desc: `M985 CASE 40 第二分支删（上上回合 + 挿入Ｇスポ/子宮口 不再升格）`,
    file: 'ere/system/train/com-sm.js',
    find: `  const hit =
    [21, 131, 133, 134].includes(prev) ||
    ([21, 131, 132, 133, 134].includes(prev2) &&
      (prev === 120 || prev === 121));`,
    replace: `  const hit = [21, 131, 133, 134].includes(prev);`,
    tests: [`com-sm`],
    must_mention: `同调教者 + 上回合后背位族`,
  },
  {
    desc: `M987 equip_com43 的 UP:10 直写删`,
    file: 'ere/system/train/com-sm.js',
    find: `  add_up(target, 5, a);
  add_up(target, 10, src(target, 14));`,
    replace: `  add_up(target, 5, a); // 变异：UP:10 删`,
    tests: [`com-sm`],
    must_mention: `UP:10 += SOURCE:14（累加后）`,
  },
  {
    desc: `M988 equip_com46 的 S14 += B 改 += C（这格的 B 与累加格有意互异）`,
    file: 'ere/system/train/com-sm.js',
    find: `  set_src(target, 2, src(target, 2) + a);
  set_src(target, 13, src(target, 13) + b_base);
  set_src(target, 6, src(target, 6) + c);
  set_src(target, 14, src(target, 14) + b_base);`,
    replace: `  set_src(target, 2, src(target, 2) + a);
  set_src(target, 13, src(target, 13) + b_base);
  set_src(target, 6, src(target, 6) + c);
  set_src(target, 14, src(target, 14) + c);`,
    tests: [`com-sm`],
    must_mention: `equip_com46：EXP:1 半阈值档`,
  },
  {
    desc: `M989 equip_com49 的经验档半阈值化（整阈值是全库唯一一处原写法）`,
    file: 'ere/system/train/com-sm.js',
    find: `  const exp_idx =
    e < EXPLV[1]
      ? 0
      : e < EXPLV[2]
        ? 1
        : e < EXPLV[3]
          ? 2
          : e < EXPLV[4]
            ? 3
            : e < EXPLV[5]
              ? 4
              : 5;`,
    replace: `  const exp_idx =
    e < EXPLV[1]
      ? 0
      : e < EXPLV[2] / 2
        ? 1
        : e < EXPLV[3] / 2
          ? 2
          : e < EXPLV[4] / 2
            ? 3
            : e < EXPLV[5] / 2
              ? 4
              : 5;`,
    tests: [`com-sm`],
    must_mention: `整阈值 EXP 档`,
  },
  {
    desc: 'M1010 able200 的观战券检查删（无券也放行）',
    file: 'ere/system/train/com-colosseum.js',
    find: "  // 无观战券（ITEM:35）不可\n  if ((era.get('item:35') || 0) === 0) {\n    return 0;\n  }",
    replace: '  // 变异：观战券检查删',
    tests: ['com-colosseum'],
    must_mention: '无观战券不可',
  },
  {
    desc: 'M1011 able200 的互斥位检查删除（死斗场中触手也可开）',
    file: 'ere/system/train/com-colosseum.js',
    find: '  if (tequip(90)) {\n    return 0;\n  }',
    replace: '  // 变异：触手互斥删',
    tests: ['com-colosseum'],
    must_mention: '死斗场中与触手互斥',
  },
  {
    desc: 'M1012 able201 的助手亲自出战判定翻转',
    file: 'ere/system/train/com-colosseum.js',
    find: '  // 助手亲自出战才有\n  if (era_flag.player !== era_flag.assi) {\n    return 0;\n  }',
    replace: '  // 变异：助手出战判定删',
    tests: ['com-colosseum'],
    must_mention: '主人调教',
  },
  {
    desc: 'M1013 able 等级门槛的 < 改 <=（恰在门槛也拒绝）',
    file: 'ere/system/train/com-colosseum.js',
    find: '    if (EraChara.get(era_flag.player).cflag.get(9) < min_level) {',
    replace:
      '    if (EraChara.get(era_flag.player).cflag.get(9) <= min_level) {',
    tests: ['com-colosseum'],
    must_mention: '等级恰在门槛',
  },
  {
    desc: 'M1014 com200 进入支的胆怯/感情淡薄缩放删',
    file: 'ere/system/train/com-colosseum.js',
    find: '    let a = 100; // A = 100\n    if (EraChara.get(target).talent.get(10)) {\n      a = times(a, 2.0); // 胆怯\n    }\n    if (EraChara.get(target).talent.get(22)) {\n      a = times(a, 0.6); // 感情淡薄\n    }',
    replace: '    let a = 100; // 变异：素质缩放删',
    tests: ['com-colosseum'],
    must_mention: '×2 / 感情淡薄 ×0.6',
  },
  {
    desc: 'M1015 com200 的 UP:10（恐怖）写删',
    file: 'ere/system/train/com-colosseum.js',
    find: '  EraChara.get(target).delta.add(10, a * 20); // UP:10（恐怖）',
    replace: '  // 变异：UP:10 写删',
    tests: ['com-colosseum'],
    must_mention: 'UP:10（恐怖）',
  },
  {
    desc: 'M1016 com200 退出支的观战券扣减删',
    file: 'ere/system/train/com-colosseum.js',
    find: "    era.add('item:35', -1); // item 表 34-35 属主 train，直写",
    replace: '    // 变异：观战券不扣',
    tests: ['com-colosseum'],
    must_mention: 'ITEM:35 -= 1',
  },
  {
    desc: 'M1017 B 的 200 分支进入支删（落到无操作也不出文本）',
    file: 'ere/system/train/com-colosseum.js',
    find: "    prefix = '全裸的';",
    replace: "    prefix = '赤裸的'; // 变异：全裸前缀改坏",
    tests: ['com-colosseum'],
    must_mention: '进入支的完整文本序列',
  },
  {
    desc: 'M1018 B/A 对 201-207 的无操作注册删（占位行复辟）',
    file: 'ere/system/train/com-colosseum.js',
    find: 'const noop_branch = async () => {};',
    replace:
      'const noop_branch = undefined; // 变异：无操作注册废（register 会炸）',
    tests: ['com-colosseum'],
    must_mention: 'B/A 对 201-207 注册显式无操作：无消息分支',
  },
  {
    desc: 'M1019 A 公共头 TFLAG:15 死斗场两分支删',
    file: 'ere/system/train/train-message.js',
    find: '  if (tflag15 > 0 && tequip55) {',
    replace: '  if (false) { // 变异：TFLAG:15 死斗场两分支删',
    tests: ['com-colosseum'],
    must_mention: '死斗场 ==1 分支',
  },
  {
    desc: 'M1020 A 公共头两分支的 SELECTCOM 三支过滤删（206 也灌精）',
    file: 'ere/system/train/train-message.js',
    find: '    const site = com_site[era_flag.selectcom];',
    replace:
      "    const site = com_site[era_flag.selectcom] ?? '嘴里'; // 变异：三支过滤删",
    tests: ['com-colosseum'],
    must_mention: 'SELECTCOM 206 无新增',
  },
  {
    desc: 'M1021 com201 的非助手出战双保险删',
    file: 'ere/system/train/com-colosseum.js',
    find: '  // 非助手亲自出战不可执行，与 201 号可用性检查共同限制\n  if (assi !== player) {\n    return 0;\n  }',
    replace: '  // 变异：双保险删',
    tests: ['com-colosseum'],
    must_mention: '双保险',
  },
  {
    desc: 'M1022 com201 反击支的助手气力扣减删（门面写不落）',
    file: 'ere/system/train/com-colosseum.js',
    find: '    EraChara.get(assi).base.set(\n      0,\n      EraChara.get(assi).base.get(0) - slave_point,\n    );\n    EraChara.get(assi).base.set(\n      1,\n      EraChara.get(assi).base.get(1) - slave_point * 10,\n    );',
    replace: '    // 变异：助手体力气力不扣',
    tests: ['com-colosseum'],
    must_mention: '直接扣助手体力气力',
  },
  {
    desc: 'M1023 com201 的助手退却气力线（1/5）改 1/6',
    file: 'ere/system/train/com-colosseum.js',
    find: '      idiv(EraChara.get(assi).maxbase.get(1), 5)',
    replace: '      idiv(EraChara.get(assi).maxbase.get(1), 6)',
    tests: ['com-colosseum'],
    must_mention: '助手退却后暂时放过（RETURN 1），不再进入凌辱菜单',
  },
  {
    desc: 'M1024 com201 凌辱收入算式的 ×5 改 ×4',
    file: 'ere/system/train/com-colosseum.js',
    find: '      era_tflag.add(402, lose_base(target, 0) * 5 + rand(com_result));\n    } else if (result === 2 && can_vagina) {',
    replace:
      '      era_tflag.add(402, lose_base(target, 0) * 4 + rand(com_result));\n    } else if (result === 2 && can_vagina) {',
    tests: ['com-colosseum'],
    must_mention: '收入 = LOSEBASE:0 × 5',
  },
  {
    desc: 'M1025 com201 的 999 暂时放过改 RETURN 1',
    file: 'ere/system/train/com-colosseum.js',
    find: '      await era.waitAnyKey();\n      return 0;\n    } else {\n      continue;',
    replace:
      '      await era.waitAnyKey();\n      return 1; // 变异：放过不作废回合\n    } else {\n      continue;',
    tests: ['com-colosseum'],
    must_mention: '暂时放过 RETURN 0',
  },
  {
    desc: 'M1026 怪物开战损耗的等级缩放删（203 的 level 倍率）',
    file: 'ere/system/train/com-colosseum.js',
    find: '    open_lose0: (level, weak) => monster_lose0(level, weak),',
    replace: '    open_lose0: () => 5, // 变异：等级缩放删',
    tests: ['com-colosseum'],
    must_mention: '霉菌犬',
  },
  {
    desc: 'M1027 怪物体力枯竭的 /=4 折减删',
    file: 'ere/system/train/com-colosseum.js',
    find: 'function monster_lose0(base_value, weak) {\n  return weak ? idiv(base_value, 4) : base_value;\n}',
    replace:
      'function monster_lose0(base_value, weak) {\n  return base_value; // 变异：/=4 折减删\n}',
    tests: ['com-colosseum'],
    must_mention: '/=4 折减',
  },
  {
    desc: 'M1028 怪物败北线翻转（< 改 <=：点恰等也判胜）',
    file: 'ere/system/train/com-colosseum.js',
    find: '  if (slave_point < cfg.threshold(level) || fainted) {',
    replace: '  if (slave_point <= cfg.threshold(level) || fainted) {',
    tests: ['com-colosseum'],
    must_mention: '胜利支',
  },
  {
    desc: 'M1029 怪物失神判定删（899 不再强制败北）',
    file: 'ere/system/train/com-colosseum.js',
    find: '  const fainted = era_tflag.get(899) > 0; // 失神中',
    replace: '  const fainted = false; // 变异：失神判定删',
    tests: ['com-colosseum'],
    must_mention: 'TFLAG:899',
  },
  {
    desc: 'M1030 怪物收入倍率表改坏（巨魔 ×5 改 ×4）',
    file: 'ere/system/train/com-colosseum.js',
    find: '    income: (lose0) => lose0 * 5,',
    replace: '    income: (lose0) => lose0 * 4,',
    tests: ['com-colosseum'],
    must_mention: '死亡斗场收入 × 5',
  },
  {
    desc: 'M1032 com206 扩张经验的初回异常经验条件删',
    file: 'ere/system/train/com-colosseum.js',
    find: '    if (EraChara.get(target).exp.get(52) === 0 && era_flag.selectcom === 21) {',
    replace: '    if (false && era_flag.selectcom === 21) {',
    tests: ['com-colosseum'],
    must_mention: '首次异常经验各 +1',
  },
  {
    desc: 'M1033 射精量的技巧分档表改坏（档 2 值 1600 改 1500）',
    file: 'ere/system/train/com-colosseum.js',
    find: '  b = [450, 1000, 1600, 2200, 2700, 3200][abl12];',
    replace: '  b = [450, 1000, 1500, 2200, 2700, 3200][abl12];',
    tests: ['com-colosseum'],
    must_mention: '射精量 = 技巧档 × 顺从 × 欲情 × 体位',
  },
  {
    desc: 'M1034 射精结算 helper 丢失真实余量（退回固定 max-1）',
    file: 'ere/system/train/calc-ejaculation.js',
    find: `  const remaining = grade
    ? Math.min(Math.max(total - max * grade, 0), max - 1)
    : total;`,
    replace:
      '  const remaining = grade ? max - 1 : total; // 变异：余量退回旧式固定值',
    tests: ['com-colosseum', 'train-ejaculation'],
    must_mention: '保留封顶前的余量',
  },
  {
    desc: 'M1035 大量射精的 EXP:20 加算删（门面写不落）',
    file: 'ere/system/train/com-colosseum.js',
    find: 'EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) + 3); // EXP:20（属主 dungeon，门面）',
    replace: '    // 变异：EXP:20 +3 删',
    tests: ['com-colosseum'],
    must_mention: '大量射精',
  },
  {
    desc: 'M1036 汚れ位的按位或改赋值（口位 |= 2|4 改 = 2）',
    file: 'ere/system/train/com-colosseum.js',
    find: 'const stain_or = (idx, bit) =>\n    EraChara.get(target).stain.set(\n      idx,\n      EraChara.get(target).stain.get(idx) | bit,\n    );',
    replace:
      '  const stain_or = (idx, bit) => EraChara.get(target).stain.set(idx, bit);',
    tests: ['com-colosseum'],
    must_mention: '口位 STAIN:0 |= 2 | 4',
  },
  {
    desc: 'M1037 TFLAG:15（怪物射精旗标）写删',
    file: 'ere/system/train/com-colosseum.js',
    find: '  era_tflag.set(15, e); // 死斗场怪物が射精フラグ（source-check/A 头消费）',
    replace: '  // 变异：TFLAG:15 写删',
    tests: ['com-colosseum'],
    must_mention: 'E = 0 也要把 TFLAG:15 写下来（写 0 ≠ 不写）',
  },
  {
    desc: 'M1038 com207 的 JUMP com51 尾调用改不设 SELECTCOM',
    file: 'ere/system/train/com-colosseum.js',
    find: 'function call_insult_com(com_context, com) {\n  era_flag.selectcom = com;\n  return com_family.call(com, { whenMissing: 0, args: [com_context] });\n}',
    replace:
      'function call_insult_com(com_context, com) {\n  return com_family.call(com, { whenMissing: 0, args: [com_context] }); // 变异：SELECTCOM 不设\n}',
    tests: ['com-colosseum'],
    must_mention: 'SELECTCOM = 51',
  },
  {
    desc: 'M1040 COM_AFTER_ARENA 的胜利线改（> 0 改 > 1：気力 1 也判陷落）',
    file: 'ere/system/train/com-colosseum.js',
    find: '  if (EraChara.get(target).base.get(1) > 0) {',
    replace: '  if (EraChara.get(target).base.get(1) > 1) {',
    tests: ['com-colosseum'],
    must_mention: '气力有余（1 > 0）→ 胜利 0',
  },
  {
    desc: 'M1041 arena_slave_point 的気力折减删（点数不随気力降）',
    file: 'ere/system/train/com-colosseum.js',
    find: '  b *= EraChara.get(a).base.get(1);\n  b = idiv(b, EraChara.get(a).maxbase.get(1));',
    replace: '  // 变异：気力折减删',
    tests: ['com-colosseum'],
    must_mention: '按气力比例折减',
  },
  {
    desc: 'M1042 train-loop 的 RETURN 0 分支删（作废回合照结算）',
    file: 'ere/system/train/command-round.js',
    find: '  if (com_result === 0) {\n    return { missing: false, cancelled: true };\n  }',
    replace: '  // 变异：RETURN 0 分支删',
    tests: ['com-colosseum', 'com-cloth'],
    must_mention: '作废不执行 source-check 结算',
  },
  {
    desc: 'M1043 SHOW_EQUIP_2 整段调用删（#390 起真身在 chara-equip-status.js）',
    file: 'ere/page/page-train.js',
    find: '  show_equip_2(target);',
    replace: '  // 变异：装备显示整段删',
    tests: ['com-colosseum', 'com-special'],
    must_mention: '[死斗场决斗中]',
  },
  {
    desc: 'M1044 202-207 共用的死斗场检查删（不在死斗场也可用）',
    file: 'ere/system/train/com-colosseum.js',
    find: '    if (EraChara.get(era_flag.target).tequip.get(55) === 0) {\n      return 0; // 死斗场判定\n    }',
    replace: '    // 变异：死斗场检查删',
    tests: ['com-colosseum'],
    must_mention: '不在死斗场',
  },

  {
    desc: 'M910 able1 的下装着衣条件删（位 16 + FLAG:37）',
    file: 'ere/system/train/com-caress.js',
    find: '  if (cloth_blocked(target, 17)) {\n    return 0; // 内裤或下装\n  }',
    replace: '  // 变异：着衣条件删除',
    tests: ['com-caress'],
    must_mention: '内裤/下装在身',
  },
  {
    desc: 'M911 able2 助手双高放行删（顺从 ≥4 且百合 ≥4 → 直接 RETURN 1）',
    file: 'ere/system/train/com-caress.js',
    find: '    if (\n      EraChara.get(assi).abl.get(10) >= 4 &&\n      EraChara.get(assi).abl.get(22) >= 4\n    ) {\n      return 1;\n    }',
    replace: '    // 变异：双高放行删除',
    tests: ['com-caress'],
    must_mention: '双 4 放行',
  },
  {
    desc: 'M912 com3 判定不过仍进 B 文（A < V 的 RETURN 0 删）',
    file: 'ere/system/train/com-caress.js',
    find: '  if (state.a < v) return 0; // 不可执行',
    replace: '  if (false) return 0; // 变异：判定不过仍进 B 文',
    tests: ['com-caress'],
    must_mention: 'RETURN 0 且不进 B 文',
  },
  {
    desc: 'M913 com4 调教者经验写删（CFLAG:22 += 1）',
    file: 'ere/system/train/com-caress.js',
    find: '  EraChara.get(player).cflag.add(22, 1); // 调教者的经验',
    replace: '  // 变异：经验写删除',
    tests: ['com-caress'],
    must_mention: 'ABL:0 分档',
  },
  {
    desc: 'M914 com6 兽奸判定修正删（A -= 15 的数值怪癖，打印值仍 (10)）',
    file: 'ere/system/train/com-caress.js',
    find: '    if (tequip(target, 89) && !talent(136)) {\n      add_item_check(parts, state, 22, -15, 10);',
    replace:
      '    if (tequip(target, 89) && !talent(136)) {\n      add_item_check(parts, state, 22, 0, 10); // 变异：修正删除',
    tests: ['com-caress'],
    must_mention: '兽奸',
  },
  {
    desc: 'M915 com7 处女罚则删（A -= 20 → 判定恒过）',
    file: 'ere/system/train/com-caress.js',
    find: '  if (talent(0)) {\n    add_talent_check(parts, state, target, 0, -20);',
    replace:
      "  if (talent(0)) {\n    add_label_check(parts, state, name_of('talentname', 0), 0, 20); // 变异：罚则删除",
    tests: ['com-caress'],
    must_mention: '-20 使判定不过',
  },
  {
    desc: 'M916 com8 最末档乘法对象改 S1（乘 SOURCE:2 的逐字怪癖）',
    file: 'ere/system/train/com-caress.js',
    find: '  } else {\n    set(2, times(src(2), 1.8));\n    set(13, times(src(13), 1.5));\n    set(6, 0);\n  }',
    replace:
      '  } else {\n    set(1, times(src(1), 1.8));\n    set(13, times(src(13), 1.5));\n    set(6, 0);\n  }',
    tests: ['com-caress'],
    must_mention: '乘 SOURCE:2 而非 SOURCE:1',
  },
  {
    desc: 'M917 com9 深入档条件删（EXP:1 ≥ 50 且 ABL:3/欲情双门槛）',
    file: 'ere/system/train/com-caress.js',
    find: "${exp_a >= 50 && deep ? '、舌头伸入到洞里去、有节奏地搅动' : ''}",
    replace: "${deep ? '、舌头伸入到洞里去、有节奏地搅动' : ''}",
    tests: ['com-caress'],
    must_mention: '深入搅动句',
  },
  {
    desc: 'M918 升格 CASE 8 直跳删（PREVCOM == 8 且技巧 3+ 仍回原号）',
    file: 'ere/system/train/com-caress.js',
    find: '  if (\n    era_flag.prevcom === 8 &&\n    EraChara.get(era_flag.player).abl.get(12) >= 3\n  ) {\n    return 84;\n  }',
    replace: '  // 变异：直跳删除',
    tests: ['com-caress'],
    must_mention: 'PREVCOM == 8 且技巧 3+ 直跳',
  },
  {
    desc: 'M919 升格 CASE 6 的 TFLAG:59 分岔删（G 点系前前回合不再定向 128）',
    file: 'ere/system/train/com-caress.js',
    find: '    if (\n      [20, 128, 129, 130].includes(prev2) &&\n      [120, 121].includes(prev) &&\n      (await adv_target_able(128)) === 1\n    ) {\n      return 128;\n    }',
    replace: '    // 变异：prev2 分岔删除',
    tests: ['com-caress'],
    must_mention: 'TFLAG:59 分岔',
  },
  {
    desc: 'M920 B 分发的 rand 注入改恒 0（rand(3) === 0 永真）',
    file: 'ere/system/train/train-message.js',
    find: '  await train_message_b_family.call(era_flag.selectcom, {\n    args: [rand_source()],\n  });',
    replace:
      '  await train_message_b_family.call(era_flag.selectcom, {\n    args: [() => 0],\n  });',
    tests: ['com-caress'],
    must_mention: 'rand(3)==0 走阴茎支',
  },
  {
    desc: 'M921 A 空支 4/6/7/8/9 改落占位行（no-op 注册改占位输出）',
    file: 'ere/system/train/com-caress.js',
    find: 'for (const id of [4, 6, 7, 8, 9]) {\n  train_message_a_family.register(id, async () => 0);\n}',
    replace:
      'for (const id of [4, 6, 7, 8, 9]) {\n  train_message_a_family.register(id, () => {\n    era.print(`TRAIN_MESSAGE_A ${id}（变异：占位行）`);\n    return 0;\n  });\n}',
    tests: ['com-caress'],
    must_mention: '只画点线',
  },
  // —— #218 J8 调教前后事件、自动调教与 E2E 测试 ——
  {
    desc: 'M1050 BEFORETRAIN: 初调教判断错位（train_count === 1 改 !== 1）',
    file: 'ere/event/event-beforetrain.js',
    find: '  if (train_count === 1) {',
    replace: '  if (train_count !== 1) {',
    tests: ['event-beforetrain'],
    must_mention: '初调教与省略设定',
  },
  {
    desc: 'M1051 AFTERTRAIN: 淫乱加成错位（talent:76 漏加）',
    file: 'ere/event/event-aftertrain.js',
    find: '  if (EraChara.get(target).talent.get(76)) s += 1; // 淫乱',
    replace: '  // 变异：淫乱漏加',
    tests: ['event-aftertrain'],
    must_mention: 'aftertrain_sex_check',
  },
  {
    desc: 'M1052 AFTERTRAIN: 自慰判定忽略欲望门槛（abl:11 < 2 漏判）',
    file: 'ere/event/event-aftertrain.js',
    find: '  if (\n    (EraChara.get(target).abl.get(0) || 0) < 3 ||\n    (EraChara.get(target).abl.get(11) || 0) < 2\n  )\n    return 0;',
    replace:
      '  if (\n    (EraChara.get(target).abl.get(0) || 0) < 3\n  )\n    return 0;',
    tests: ['event-aftertrain'],
    must_mention: 'aftertrain_masturbation_check 自慰检查',
  },
  {
    desc: 'M1053 AUTOTRAIN: 常时发情（talent:271）欲情润滑初值赋错（3000 改 0）',
    file: 'ere/system/train/autotrain.js',
    find: `if (EraChara.get(target).talent.get(271)) {
    EraChara.get(target).param.set(3, 3000);
    EraChara.get(target).param.set(5, 3000);
  }`,
    replace: `  if (EraChara.get(target).talent.get(271)) {
    EraChara.get(target).param.set(3,  0);
    EraChara.get(target).param.set(5,  0);
  }`,
    tests: ['autotrain'],
    must_mention: 'format_autotrain & before_autotrain',
  },
  {
    desc: 'M1054 AUTOTRAIN: COM3_AUTO 自慰经验不递增',
    file: 'ere/system/train/autotrain.js',
    find: `EraChara.get(target).exp.set(10, EraChara.get(target).exp.get(10) + 1);
  era.print('自慰经验＋１');`,
    replace: `  // 变异：自慰经验不加
  era.print('自慰经验＋１');`,
    tests: ['autotrain'],
    must_mention: 'COM3',
  },
  // 回路四环反向变异（M1055-M1058，打在结算/推进公共模块）：
  {
    desc: 'M1055 E2E: 回路第 1 环破环——参数上升切断（UP:0 快C 不写入 delta，使参数无法上升）',
    file: 'ere/system/train/source-check.js',
    find: '      [0, 0], // PALAM:快Ｃ',
    replace: '      // 变异：不累加快C',
    tests: ['event-corrupt-e2e', 'source-check'],
    must_mention: '角色堕落长跑',
  },
  {
    desc: 'M1056 E2E: 回路第 2 环破环——刻印变化切断（快感达标不授予快乐刻印）',
    file: 'ere/system/train/source-check.js',
    find: 'EraChara.get(cid).mark.set(1, 1);',
    replace: '    // 变异：快乐刻印不赋值',
    tests: ['event-corrupt-e2e', 'source-check'],
    must_mention: '角色堕落长跑',
  },
  {
    desc: 'M1057 E2E: 回路第 3 环破环——able 放行切断（灌肠判定顺从欲望露出门槛改高到 999 永不放行）',
    file: 'ere/system/train/com-sm.js',
    find: '  if (abl(cid, 10) + abl(cid, 11) + abl(cid, 17) < 10) {',
    replace: '  if (abl(cid, 10) + abl(cid, 11) + abl(cid, 17) < 999) {',
    tests: ['event-corrupt-e2e', 'com-sm'],
    must_mention: '角色堕落长跑',
  },
  {
    desc: 'M1058 E2E: 回路第 4 环破环——回合推进切断（调教前不累加调教回数 CFLAG:10）',
    file: 'ere/event/event-beforetrain.js',
    find: '\n  EraChara.get(target).cflag.set(10, EraChara.get(target).cflag.get(10) + 1);',
    replace: '  // 变异：调教回数不加',
    tests: ['event-corrupt-e2e', 'event-beforetrain'],
    must_mention: '角色堕落长跑',
  },
  // —— #221 J11：COM20–29 性交系 ——
  {
    desc: 'M1103 com22 爱慕三格乘数漏乘（SOURCE:7/16 不翻倍）（#221）',
    file: 'ere/system/train/com-sex.js',
    find: `  const extra = player_skill_source(com_context, cid, false);
  // EXPLV 槽零 >= 3：读数组槽零（0），恒不成立，保留。
  if (EXPLV[0] >= 3) add_src(cid, 1, extra);
  if (tal(cid, 85))
    multiply_source(cid, [
      [3, 3],
      [7, 2],
      [16, 2],
    ]);`,
    replace: `  const extra = player_skill_source(com_context, cid, false);
  // EXPLV 槽零 >= 3：读数组槽零（0），恒不成立，保留。
  if (EXPLV[0] >= 3) add_src(cid, 1, extra);
  if (tal(cid, 85))
    multiply_source(cid, [
      [3, 3],
      // 变异：漏掉 SOURCE:7/16 的爱慕倍率
    ]);`,
    tests: ['com-sex'],
    must_mention: '成瘾与恭顺不能漏乘',
  },
  {
    desc: 'M1104 com26–28 欲情段错乘情爱格（SOURCE:3）（#221）',
    file: 'ere/system/train/com-sex.js',
    find: '    set_src(cid, 13, times(src(cid, 13), row[1]));',
    replace: '    set_src(cid, 3, times(src(cid, 3), row[1]));',
    tests: ['com-sex'],
    must_mention: '欲情段乘肛门快感与屈从格',
  },
  {
    desc: 'M1105 com29 顺从段错用非肛交两列倍率（#221）',
    file: 'ere/system/train/com-sex.js',
    find: `  if (anal) {
    set_src(cid, 2, times(src(cid, 2), row[0]));
    set_src(cid, 3, times(src(cid, 3), row[1]));
    set_src(cid, 15, times(src(cid, 15), row[2]));`,
    replace: `  if (anal) {
    set_src(cid, 3, times(src(cid, 3), row[0]));
    set_src(cid, 15, times(src(cid, 15), row[1]));`,
    tests: ['com-sex'],
    must_mention: '顺从段三格各取独立倍率',
  },
  {
    desc: 'M1107 get_adv_com CASE20 SP 命中时提前清 TFLAG:42（#221）',
    file: 'ere/system/train/com-sex.js',
    find: `  if (
    same_trainer() &&
    ((prev2 === 128 && prev === 129) ||
      (prev2 === 129 && prev === 128) ||
      (prev2 === 130 && (prev === 128 || prev === 129)))
  ) {
    if ((await com_able_family.call(130, { whenMissing: 1 })) === 1) return 130;
  }
  set('tflag:42', 0);`,
    replace: `  set('tflag:42', 0); // 变异：SP 分支前清旗
  if (
    same_trainer() &&
    ((prev2 === 128 && prev === 129) ||
      (prev2 === 129 && prev === 128) ||
      (prev2 === 130 && (prev === 128 || prev === 129)))
  ) {
    if ((await com_able_family.call(130, { whenMissing: 1 })) === 1) return 130;
  }`,
    tests: ['com-sex'],
    must_mention: 'SP 保留旗',
  },
  {
    desc: 'M1108 com24 低欲情档错作 LV1 放行（#221）',
    file: 'ere/system/train/com-sex.js',
    find: `  return below(cid, 5, 1)
    ? 0
    : below(cid, 5, 2)`,
    replace: `  return below(cid, 5, 1)
    ? 1 // 变异：低档错作 LV1
    : below(cid, 5, 2)`,
    tests: ['com-sex'],
    must_mention: '低欲情档不能放行 COM24',
  },
  {
    desc: 'M1109 主启动图删性交系注册（COM20/COM_ABLE20 不进实际运行图）（#221）',
    file: 'ere/system/flow/startup.js',
    find: "require('#/system/train/com-sex');",
    replace: '// 变异：性交系不在主启动图注册',
    tests: ['main-loop'],
    must_mention: '主启动图注册性交系',
  },

  {
    desc: 'M1270 AFTERTRAIN: self_check 失神检查失效（tflag:899 不再拦截）（#218）',
    file: 'ere/event/event-aftertrain.js',
    find: '  // 失神中に調教終了したらスルー\n  if ((era_tflag.get(899) || 0) >= 1) {\n    return 0;\n  }',
    replace: '  // 变异：失神检查删除\n  if (false) {\n    return 0;\n  }',
    tests: ['event-aftertrain'],
    must_mention: '失神跳过检查',
  },
  {
    desc: 'M1271 AFTERTRAIN: sex_check 未成熟闸失效（TALENT:135 放行）（#218）',
    file: 'ere/event/event-aftertrain.js',
    find: 'async function aftertrain_sex_check() {\n  const target = era_flag.target;\n  if (target < 0) return 0;\n  if (EraChara.get(target).talent.get(135)) return 0; // 未成熟',
    replace:
      'async function aftertrain_sex_check() {\n  const target = era_flag.target;\n  if (target < 0) return 0;',
    tests: ['event-aftertrain'],
    must_mention: '未成熟',
  },
  {
    desc: 'M1272 AFTERTRAIN: sex_check 处女/男人闸失效（TALENT:0/122 放行）（#218）',
    file: 'ere/event/event-aftertrain.js',
    find: '  if ((EraChara.get(target).exp.get(5) || 0) < 30) return 0; // 性交经验 >= 30\n  if (\n    EraChara.get(target).talent.get(0) ||\n    EraChara.get(target).talent.get(122)\n  )\n    return 0; // 处女 / 男性\n',
    replace:
      '  if ((EraChara.get(target).exp.get(5) || 0) < 30) return 0; // 性交经验 >= 30\n',
    tests: ['event-aftertrain'],
    must_mention: '处女',
  },
  {
    desc: 'M1273 AFTERTRAIN: sex_check 濒死闸失效（BASE<500 放行）（#218）',
    file: 'ere/event/event-aftertrain.js',
    find: '\n\n  // 主人为男性或扶她\n  if (!EraChara.get(0).talent.get(122) && !EraChara.get(0).talent.get(121))\n    return 0;\n  if ((EraChara.get(target).base.get(0) || 0) < 500) return 0; // 濒死',
    replace:
      '  // 主人为男性或扶她\n  if (!EraChara.get(0).talent.get(122) && !EraChara.get(0).talent.get(121)) return 0;\n  // 变异：濒死闸删除',
    tests: ['event-aftertrain'],
    must_mention: '濒死',
  },
  {
    desc: 'M1274 AFTERTRAIN: self_check 派发优先——男人不再恒走肛门（#218）',
    file: 'ere/event/event-aftertrain.js',
    find: `  if (
    is_male(target) ||
    (!is_male(target) && abl2 < abl3) ||
    (is_virgin(target) && abl3 >= 3)
  ) {
    s = await aftertrain_analsex_check();
  } else {
    s = await aftertrain_sex_check();
  }`,
    replace: `  if (
    (!is_male(target) && abl2 < abl3) ||
    (is_virgin(target) && abl3 >= 3)
  ) {
    s = await aftertrain_analsex_check();
  } else {
    s = await aftertrain_sex_check();
  }`,
    tests: ['event-aftertrain'],
    must_mention: '男人必须走肛门分支',
  },
  {
    desc: 'M1275 AFTERTRAIN: self_check 派发——处女且 A≥3 不再恒走肛门（#218）',
    file: 'ere/event/event-aftertrain.js',
    find: `  if (
    is_male(target) ||
    (!is_male(target) && abl2 < abl3) ||
    (is_virgin(target) && abl3 >= 3)
  ) {
    s = await aftertrain_analsex_check();
  } else {
    s = await aftertrain_sex_check();
  }`,
    replace: `  if (
    is_male(target) ||
    (!is_male(target) && abl2 < abl3) ||
    false
  ) {
    s = await aftertrain_analsex_check();
  } else {
    s = await aftertrain_sex_check();
  }`,
    tests: ['event-aftertrain'],
    must_mention: '处女且 A感觉≥3 → 肛门',
  },
  {
    desc: 'M1276 AFTERTRAIN: lesbian 四项素质门槛之一失效（百合气质<2 放行）（#218）',
    file: 'ere/event/event-aftertrain.js',
    find: `  if (abl22 < 2 || abl0 < 3 || abl10 < 2 || abl11 < 2) return 0;`,
    replace: `  if (abl0 < 3 || abl10 < 2 || abl11 < 2) return 0; // 变异：百合气质门槛删`,
    tests: ['event-aftertrain'],
    must_mention: '百合气质',
  },
  {
    desc: 'M1277 AFTERTRAIN: masturbation 从不自慰闸失效（TALENT:150 放行）（#218）',
    file: 'ere/event/event-aftertrain.js',
    find: '  if (EraChara.get(target).talent.get(150)) return 0; // 从不自慰',
    replace: '  // 变异：从不自慰闸删除',
    tests: ['event-aftertrain'],
    must_mention: '从不自慰',
  },
  {
    desc: 'M1278 AFTERTRAIN: beast 无野狗闸失效（ITEM:22==0 放行）（#218）',
    file: 'ere/event/event-aftertrain.js',
    find: '  if ((era_item.stray_dog.count || 0) === 0) return 0;',
    replace: '  // 变异：无野狗闸删除',
    tests: ['event-aftertrain'],
    must_mention: '无野狗',
  },
  {
    desc: 'M1279 BEFORETRAIN: 省略设定早退失效（FLAG:6&1 不再返回 0）（#218）',
    file: 'ere/event/event-beforetrain.js',
    find: '  // 調教テキスト省略設定の場合 (FLAG:6 & 1)\n  if ((era_flag.train_text_omitted || 0) & 1) {\n    era.print(`${target_name}的第${train_count}次调教开始了。`);\n    await era.waitAnyKey();\n    return 0;\n  }',
    replace:
      '  // 变异：省略设定不早退\n  if ((era_flag.train_text_omitted || 0) & 1) {\n    era.print(`${target_name}的第${train_count}次调教开始了。`);\n    await era.waitAnyKey();\n  }',
    tests: ['event-beforetrain'],
    must_mention: '省略设定（FLAG:6 & 1）只输出一句并返回 0',
  },
  {
    desc: 'M1280 BEFORETRAIN: 第N次调教崩坏分支失效（TALENT:9 不再特殊叙述）（#218）',
    file: 'ere/event/event-beforetrain.js',
    find: '  // 崩坏している場合\n  if (EraChara.get(target).talent.get(9)) {',
    replace: '  // 变异：崩坏分支删除\n  if (false) {',
    tests: ['event-beforetrain'],
    must_mention: '第 N 次调教——崩坏分支',
  },
  {
    desc: 'M1281 BEFORETRAIN: noclothes 反抗心分支失效（TALENT:11 落保底处理）（#218）',
    file: 'ere/event/event-beforetrain.js',
    find: '  } else if (EraChara.get(target).talent.get(11)) {\n    // 反抗心\n    era.print(`${master_name}伸手粗暴地将${name}剥光。`);',
    replace:
      '  } else if (false) {\n    // 变异：反抗心分支删除\n    era.print(`${master_name}伸手粗暴地将${name}剥光。`);',
    tests: ['event-beforetrain'],
    must_mention: '伸手粗暴地将玛奥剥光',
  },
  {
    desc: 'M1282 AUTOTRAIN: com13 体力门槛失效（BASE:0<500 放行）（#218）',
    file: 'ere/system/train/autotrain.js',
    find: `  const target = era_flag.target;
  if (EraChara.get(target).base.get(0) < 500) return 0;
  if (EraChara.get(target).base.get(1) < 300) return 0;`,
    replace: `  const target = era_flag.target;
  // 变异：体力门槛删除
  if (EraChara.get(target).base.get(1) < 300) return 0;`,
    tests: ['autotrain'],
    must_mention: '体力<500 必须拦下',
  },
  {
    desc: 'M1283 AUTOTRAIN: com13 气力门槛失效（BASE:1<300 放行）（#218）',
    file: 'ere/system/train/autotrain.js',
    find: `  if (EraChara.get(target).base.get(0) < 500) return 0;
  if (EraChara.get(target).base.get(1) < 300) return 0;`,
    replace: `  if (EraChara.get(target).base.get(0) < 500) return 0;
  // 变异：气力门槛删除`,
    tests: ['autotrain'],
    must_mention: '气力<300 必须拦下',
  },
  {
    desc: 'M1284 AUTOTRAIN: after_autotrain 常时发情蓄积闸失效（flag:75==0 恒蓄积）（#218）',
    file: 'ere/system/train/autotrain.js',
    find: `// 常时发情
  if (
    era_flag.always_aroused_disabled === 0 &&
    !EraChara.get(target).talent.get(271)
  ) {`,
    replace: `  // 变异：常时发情闸删除
  if (true && !EraChara.get(target).talent.get(271)) {`,
    tests: ['autotrain'],
    must_mention:
      'after_autotrain 常时发情蓄积（flag:75 与 TALENT:271 两道闸）',
  },
  {
    desc: 'M1285 AUTOTRAIN: autotrain 遍历跳过 cflag:666==0 失效（#218）',
    file: 'ere/system/train/autotrain.js',
    find: `    if (EraChara.get(target).cflag.get(666) === 0) {
      continue;
    }`,
    replace: `    // 变异：跳过逻辑删除
    if (false) {
      continue;
    }`,
    tests: ['autotrain'],
    must_mention: 'cflag:666==0 的角色必须跳过',
  },
  {
    desc: 'M1230 able80 调教者男性器判定删除（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: '  if (!tal(player, 121) && !tal(player, 122)) return 0; // 调教者需男人/扶她\n  if (tequip(target, 45)) return 0; // 口枷使用中',
    replace:
      '  if (tequip(target, 45)) return 0; // 变异：调教者男性器判定删除',
    tests: ['com-hardcore'],
    must_mention: '调教者未配男性器',
  },
  {
    desc: 'M1231 able85 利尿剂/漏尿癖改判为需同时具备（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: '  if (!tequip(target, 22) && !tal(target, 57)) return 0; // 需利尿剂或漏尿癖',
    replace:
      '  if (!tequip(target, 22) || !tal(target, 57)) return 0; // 变异：改判为需同时具备',
    tests: ['com-hardcore'],
    must_mention: '需利尿剂或漏尿癖',
  },
  {
    desc: 'M1232 able87 顺从门槛 3 误抄为 2（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: '  if (abl(target, 10) < 3) return 0;\n  if (tequip(target, 11)) return 0;',
    replace:
      '  if (abl(target, 10) < 2) return 0; // 变异：门槛误抄为 2\n  if (tequip(target, 11)) return 0;',
    tests: ['com-hardcore'],
    must_mention: '顺从不足 3',
  },
  {
    desc: 'M1233 able90 需超乳判定删除（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: '  if (!tal(target, 119)) return 0; // 需超乳\n  return 1;\n}',
    replace: '  return 1; // 变异：需超乳判定删除\n}',
    tests: ['com-hardcore'],
    must_mention: '需超乳',
  },
  {
    desc: 'M1234 com80 死判定块的 SOURCE:8 汚れ常量 100 误改 200（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: '  set(8, 100);\n  if (abl(target, 16) === 0) {',
    replace:
      '  set(8, 200); // 变异：汚れ常量误改 200\n  if (abl(target, 16) === 0) {',
    tests: ['com-hardcore'],
    must_mention: 'SOURCE:8 简化为 100',
  },
  {
    desc: 'M1235 com81 私处经验增量 25 误抄为 10（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: "if (tal(target, 99)) set(6, src(6) * 0.8); // 魁梧\n  if (tal(target, 100)) set(6, src(6) * 2.0); // 小柄体形\n  if (tal(target, 135)) set(6, src(6) * 4.0); // 未熟\n\n  if (!tal(target, 122) && !tal(player, 122)) {\n    era.print(`${name_of('expname', 40)}+1`);\n    EraChara.get(target).exp.add(40, 1);\n  } else if (tal(target, 122) && tal(player, 122)) {\n    era.print(`${name_of('expname', 41)}+1`);\n    EraChara.get(target).exp.add(41, 1);\n  }\n\n  EraChara.get(target).exp.set(0, EraChara.get(target).exp.get(0) + 25);",
    replace:
      "  if (tal(target, 99)) set(6, src(6) * 0.8); // 魁梧\n  if (tal(target, 100)) set(6, src(6) * 2.0); // 小柄体形\n  if (tal(target, 135)) set(6, src(6) * 4.0); // 未熟\n\n  if (!tal(target, 122) && !tal(player, 122)) {\n    era.print(`${name_of('expname', 40)}+1`);\n    EraChara.get(target).exp.add(40, 1);\n  } else if (tal(target, 122) && tal(player, 122)) {\n    era.print(`${name_of('expname', 41)}+1`);\n    EraChara.get(target).exp.add(41, 1);\n  }\n\n  EraChara.get(target).exp.set(0, EraChara.get(target).exp.get(0) +  10); // 变异：增量误抄为 10",
    tests: ['com-hardcore'],
    must_mention: '拳交，私处经验',
  },
  {
    desc: 'M1236 com83 肛门扩张经验（EXP:53）累加行删除（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: "EraChara.get(target).exp.set(53, EraChara.get(target).exp.get(53) + 3);\n  era.print('肛门扩张经验＋3');",
    replace: "  era.print('肛门扩张经验＋3'); // 变异：EXP:53 累加行删除",
    tests: ['com-hardcore'],
    must_mention: '肛门扩张经验',
  },
  {
    desc: 'M1237 able83 男人判定挡删除（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: '  if (tal(target, 122)) return 0;\n  if (exp(target, 0) < 150 || exp(target, 1) < 150) return 0;',
    replace:
      '  if (exp(target, 0) < 150 || exp(target, 1) < 150) return 0; // 变异：男人判定挡删除',
    tests: ['com-hardcore'],
    must_mention: '男人挡',
  },
  {
    desc: 'M1238 com84 显式回填 SELECTCOM=84 删除（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: "  era.print('刺激Ｇ点');\n  era_flag.selectcom = 84; // 升格抵达时回填号位",
    replace: "  era.print('刺激Ｇ点'); // 变异：显式回填删除",
    tests: ['com-hardcore'],
    must_mention: '显式回填 selectcom',
  },
  {
    desc: 'M1239 com85 放尿经验增量 2 误抄为 1（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: "era.print(`${name_of('expname', 31)}＋２`);\n  EraChara.get(target).exp.set(31, EraChara.get(target).exp.get(31) + 2);",
    replace:
      "  era.print(`${name_of('expname', 31)}＋２`);\n  EraChara.get(target).exp.set(31, EraChara.get(target).exp.get(31) +  1); // 变异：增量误抄为 1",
    tests: ['com-hardcore'],
    must_mention: '放尿经验经',
  },
  {
    desc: 'M1240 com87 取环位运算 cflag7 - p 误写为 cflag7 | p（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: '  if (cflag7 & p) {\n    EraChara.get(target).cflag.set(7, cflag7 - p);',
    replace:
      '  if (cflag7 & p) {\n    EraChara.get(target).cflag.set(7, cflag7 | p); // 变异：应减位却或位',
    tests: ['com-hardcore'],
    must_mention: '乳头位已清',
  },
  {
    desc: 'M1241 com88 使役 PLAY 开关切换判定反转（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: '  if (tequip(target, 88)) {\n    EraChara.get(target).tequip.set(88, 0);\n  } else {\n    EraChara.get(target).tequip.set(88, 1);\n  }',
    replace:
      '  if (!tequip(target, 88)) {\n    // 变异：判定反转\n    EraChara.get(target).tequip.set(88, 0);\n  } else {\n    EraChara.get(target).tequip.set(88, 1);\n  }',
    tests: ['com-hardcore'],
    must_mention: '开关切换',
  },
  {
    desc: 'M1242 com90 乳内插入旗标（CFLAG:113）赋值删除（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: '  EraChara.get(target).cflag.set(113, 1); // 乳房挿入フラグ\n  await com_ejac_player_sex();',
    replace: '  await com_ejac_player_sex(); // 变异：乳房插入旗标赋值删除',
    tests: ['com-hardcore'],
    must_mention: '乳房插入旗标',
  },
  {
    desc: 'M1243 equip_com89 尾段 T 收尾清零删除，跨回合残留（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: 'EraChara.get(target).exp.set(56, EraChara.get(target).exp.get(56) + t_final);\n  era_flag.tentacle_round = 0;',
    replace:
      '  EraChara.get(target).exp.set(56, EraChara.get(target).exp.get(56) +  t_final); // 变异：T 收尾清零删除',
    tests: ['com-hardcore'],
    must_mention: '尾段清零共享变量',
  },
  {
    desc: 'M1244 equip_com89 共同尾段默认 E 误设为 1（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: '  let e = 0;\n  if (EraChara.get(player_master).maxbase.get(4) !== 0) {',
    replace:
      '  let e = 1; // 变异：GOTO 命中默认值误设为 1\n  if (EraChara.get(player_master).maxbase.get(4) !== 0) {',
    tests: ['com-hardcore'],
    must_mention: 'E 停在缺省 0',
  },
  {
    desc: 'M1245 equip_com89 射精路径误跳过 TFLAG:16 尾段写入（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: 'era_tflag.set(16, e);\n  const t_final = era_flag.tentacle_round;',
    replace:
      '  if (EraChara.get(player_master).maxbase.get(4) !== 0)\n    era_tflag.set(16,  e); // 变异：GOTO 命中时误跳过\n  const t_final = era_flag.tentacle_round;',
    tests: ['com-hardcore'],
    must_mention:
      '尾段无条件写下 TFLAG:16（E = 0 也要写，跳过射精检查不等于跳过它）',
  },
  {
    desc: 'M1246 get_adv_com CASE 80 上回合是 3P 条件删除（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: '  const prev = era_flag.prevcom;\n  if (prev === 64) {',
    replace:
      '  const prev = era_flag.prevcom;\n  if (false) {\n    // 变异：3P 条件删除',
    tests: ['com-hardcore'],
    must_mention: '上回合是 3P',
  },
  {
    desc: 'M1247 train_message_b90 从真实无输出改为打印文本（#226）',
    file: 'ere/system/train/com-hardcore.js',
    find: 'train_message_b_family.register(90, async () => 0);',
    replace:
      "train_message_b_family.register(90, async () => era.print('变异：90 不应有输出'));",
    tests: ['com-hardcore'],
    must_mention: '真实无输出',
  },
  {
    desc: 'M1249 主启动图删重度调教系注册（COM80/COM_ABLE80 不进实际运行图）（#226）',
    file: 'ere/system/flow/startup.js',
    find: "require('#/system/train/com-hardcore');",
    replace: '// 变异：重度调教系不在主启动图注册',
    tests: ['main-loop'],
    must_mention: '主启动图注册重度调教系',
  },
  {
    desc: 'M1190 com51 药物经验五档首档偏移（EXP:57=0 错落下一档）',
    file: 'ere/system/train/com-special.js',
    find: `function drug_exp_level(value) {
  if (value < EXPLV[1]) return 0;`,
    replace: `function drug_exp_level(value) {
  if (value < EXPLV[1] - 1) return 0;`,
    tests: ['com-special'],
    must_mention: '调合知识、药物经验与成瘾状态',
  },
  {
    desc: 'M1191 equip_com53 首 tick 改为直接录帧',
    file: 'ere/system/train/com-special.js',
    find: 'if (frame === 0) {\n    EraChara.get(cid).cflag.set(491, EraChara.get(cid).cflag.get(491) + 1); // 首 tick 不记入录像\n  } else if (frame <= video_max) {',
    replace: `  if (frame === 0) {
    EraChara.get(cid).cflag.set(491, EraChara.get(cid).cflag.get(491) +  1);
    set_video_record(cid, frame, era_flag.selectcom); // 变异：首 tick 录帧
  } else if (frame <= video_max) {`,
    tests: ['com-special'],
    must_mention: '首个持续 tick 不录帧',
  },
  {
    desc: 'M1192 equip_com53 充能上限 5 改 6（第六次不关机）',
    file: 'ere/system/train/com-special.js',
    find: '      if (EraChara.get(cid).cflag.get(499) <= 5) {',
    replace: '      if (EraChara.get(cid).cflag.get(499) <= 6) {',
    tests: ['com-special'],
    must_mention: '充能先注册按钮，成功时双扣资金，选择停止时清充能',
  },
  {
    desc: 'M1193 com54 野外露出经验标志检查删（重复取得异常经验）',
    file: 'ere/system/train/com-special.js',
    find: `  if (!EraChara.get(cid).cflag.get(5)) {
    era.print('异常经验＋１');`,
    replace: `  if (true) {
    era.print('异常经验＋１');`,
    tests: ['com-special'],
    must_mention: '首次开启记录野外露出经验',
  },
  {
    desc: 'M1194 com55 气力损耗 10 改为 0',
    file: 'ere/system/train/com-special.js',
    find: `  era.print('什么都不做');
  add_lose(cid, 1, 10);`,
    replace: `  era.print('什么都不做');
  add_lose(cid, 1, 0);`,
    tests: ['com-special'],
    must_mention: '放置PLAY',
  },
  {
    desc: 'M1196 com57 爱情经验露出门槛 3 降为 2',
    file: 'ere/system/train/com-special.js',
    find: '    abl(cid, 17) >= 3 &&',
    replace: '    abl(cid, 17) >= 2 &&',
    tests: ['com-special'],
    must_mention: 'com57：开关、爱情经验与持续效果',
  },
  {
    desc: 'M14100 com56 歌唱经验实加值改回比显示少 1（-2 → -3）',
    file: 'ere/system/train/com-special.js',
    find: 'EraChara.get(cid).exp.set(\n      71,\n      EraChara.get(cid).exp.get(71) + (gain + abl(cid, 71) - 2),\n    );',
    replace:
      '    EraChara.get(cid).exp.set(71, EraChara.get(cid).exp.get(71) + ( gain + abl(cid, 71) - 3));',
    tests: ['com-special'],
    must_mention: '显示 +6，实际加 E+ABL-2 = 6',
  },
  {
    desc: 'M14101 com56 舞蹈经验实加值改回比显示少 1（-2 → -3）',
    file: 'ere/system/train/com-special.js',
    find: 'EraChara.get(cid).exp.set(\n      72,\n      EraChara.get(cid).exp.get(72) + (gain + abl(cid, 72) - 2),\n    );',
    replace:
      '    EraChara.get(cid).exp.set(72, EraChara.get(cid).exp.get(72) + ( gain + abl(cid, 72) - 3));',
    tests: ['com-special'],
    must_mention: '舞蹈与歌唱同式，E+ABL-2 = 6',
  },
  {
    desc: 'M14102 com66 助手通常射精旗改回 2（同族写法是大量 2、通常 1）',
    file: 'ere/system/train/com-assistant.js',
    find: "era.print('射精（助手）');\n    EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) + 1);\n    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) + 1);\n    era.print('精液经验＋１');\n    mark_penis_stain(assi);\n    era_tflag.set(6, 1);",
    replace:
      "    era.print('射精（助手）');\n    EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) +  1);\n    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) +  1);\n    era.print('精液经验＋１');\n    mark_penis_stain(assi);\n    era_tflag.set(6, 2);",
    tests: ['com-assistant'],
    must_mention: '助手通常射精旗为 1',
  },
  {
    desc: 'M14103 able27 肛门电极检查删（COM26/28/29 都有）',
    file: 'ere/system/train/com-sex.js',
    find: '  if (tq(cid, 46)) return 0;\n  if (tq(cid, 49)) return 0;\n  if (!tal(player, 121) && !tal(player, 122) && !has_pband() && !tq(cid, 89))',
    replace:
      '  if (tq(cid, 46)) return 0;\n  if (!tal(player, 121) && !tal(player, 122) && !has_pband() && !tq(cid, 89))',
    tests: ['com-sex'],
    must_mention: 'COM27 电极使用中挡',
  },
  {
    desc: 'M14104 equip_com49 看重贞操的 S13/=3 再叠一次（同条件重复执行）',
    file: 'ere/system/train/com-sm.js',
    find: "// 看重贞操的处女 → S13 /= 3\n  if (EraChara.get(target).exp.get(0) === 0 && tal(target, 30)) {\n    set_src(target, 13, Math.floor(src(target, 13) / 3));\n  }\n\n  // —— 经验上升 ——\n  EraChara.get(target).exp.set(1, EraChara.get(target).exp.get(1) + 5);\n  era.print('肛门经验＋５');\n  same_sex_exp(target, player, 1);",
    replace:
      "  // 看重贞操的处女 → S13 /= 3\n  if (EraChara.get(target).exp.get(0) === 0 && tal(target, 30)) {\n    set_src(target, 13, Math.floor(src(target, 13) / 3));\n  }\n\n  // 看重贞操的处女 → S13 /= 3\n  if (EraChara.get(target).exp.get(0) === 0 && tal(target, 30)) {\n    set_src(target, 13, Math.floor(src(target, 13) / 3));\n  }\n\n  // —— 经验上升 ——\n  EraChara.get(target).exp.set(1, EraChara.get(target).exp.get(1) +  5);\n  era.print('肛门经验＋５');\n  same_sex_exp(target, player, 1);",
    tests: ['com-sm'],
    must_mention: 'floor(2000/3) 一次；重复执行会是 222',
  },
  {
    desc: 'M14105 精巢射精文案通常支加回悬空的「的」',
    file: 'ere/system/train/com-vaginasex.js',
    find: "`${chara_name(cid)}的精巢似乎感受到了${heavy ? '强烈的' : ''}冲击`",
    replace:
      "`${chara_name(cid)}的精巢似乎感受到了${heavy ? '强烈的' : '的'}冲击`",
    tests: ['com-vaginasex'],
    must_mention: '通常射精读得通',
  },
  {
    desc: 'M14106 able2 助手双高放行改回双低放行（≥4 → ≤3）',
    file: 'ere/system/train/com-caress.js',
    find: '    if (\n      EraChara.get(assi).abl.get(10) >= 4 &&\n      EraChara.get(assi).abl.get(22) >= 4\n    ) {\n      return 1;\n    }',
    replace:
      '    if (\n      EraChara.get(assi).abl.get(10) <= 3 &&\n      EraChara.get(assi).abl.get(22) <= 3\n    ) {\n      return 1;\n    }',
    tests: ['com-caress'],
    must_mention: '双 3 仍挡',
  },
  {
    desc: 'M14110 able2 助手双高放行从且改成或（单项达标即放行）',
    file: 'ere/system/train/com-caress.js',
    find: '    if (\n      EraChara.get(assi).abl.get(10) >= 4 &&\n      EraChara.get(assi).abl.get(22) >= 4\n    ) {\n      return 1;\n    }',
    replace:
      '    if (\n      EraChara.get(assi).abl.get(10) >= 4 ||\n      EraChara.get(assi).abl.get(22) >= 4\n    ) {\n      return 1;\n    }',
    tests: ['com-caress'],
    must_mention: '顺从 4、百合 3 不满足双 ≥4',
  },
  {
    desc: 'M1197 com58 关闭时先清浴室再清淋浴',
    file: 'ere/system/train/com-special.js',
    find: 'if (EraChara.get(cid).tequip.get(58)) {\n    if (EraChara.get(cid).tequip.get(18)) EraChara.get(cid).tequip.set(18, 0); // 必须先清淋浴\n    EraChara.get(cid).tequip.set(58, 0);',
    replace: `  if (EraChara.get(cid).tequip.get(58)) {
    EraChara.get(cid).tequip.set(58,  0);
    if (EraChara.get(cid).tequip.get(18)) EraChara.get(cid).tequip.set(18,  0);`,
    tests: ['com-special'],
    must_mention: '关闭时必须先清淋浴，再清浴室位',
  },
  {
    desc: 'M1198 com59 新妻主人经验的爱慕条件删',
    file: 'ere/system/train/com-special.js',
    find: 'if (tal(cid, 85)) era_tflag.set(30, era_tflag.get(30) + 20);',
    replace: '  // 变异：爱慕条件删',
    tests: ['com-special'],
    must_mention: '主人经验四条件',
  },
  {
    desc: 'M1199 able50 器具过滤检查删',
    file: 'ere/system/train/com-special.js',
    find: '    era_flag.order_filter & 2 ||',
    replace: '    false ||',
    tests: ['com-special'],
    must_mention: '器具过滤、药物抗性、连续利尿各自拦截',
  },
  {
    desc: 'M1200 able51 抗药性检查删',
    file: 'ere/system/train/com-special.js',
    find: '  if (tal(cid, 56) || tq(cid, 55)) return 0;',
    replace: '  if (tq(cid, 55)) return 0;',
    tests: ['com-special'],
    must_mention: '器具过滤、药物抗性、连续利尿各自拦截',
  },
  {
    desc: 'M1201 able52 连续利尿剂检查删',
    file: 'ere/system/train/com-special.js',
    find: '  if (EraChara.get(cid).tequip.get(22) || tq(cid, 59) || tq(cid, 55)) return 0;',
    replace: '  if (tq(cid, 59) || tq(cid, 55)) return 0;',
    tests: ['com-special'],
    must_mention: '器具过滤、药物抗性、连续利尿各自拦截',
  },
  {
    desc: 'M1202 able53 索求口上抑制检查删',
    file: 'ere/system/train/com-special.js',
    find: '  if (era_tflag.get(224) === 555) return 0;',
    replace: '  // 变异：索求口上抑制检查删',
    tests: ['com-special'],
    must_mention: '53–56 号可用性检查',
  },
  {
    desc: 'M1203 able54 顺从抖M双门槛降为 2',
    file: 'ere/system/train/com-special.js',
    find: '(abl(cid, 10) <= 2 && abl(cid, 21) <= 2)',
    replace: '(abl(cid, 10) <= 1 && abl(cid, 21) <= 1)',
    tests: ['com-special'],
    must_mention: '53–56 号可用性检查',
  },
  {
    desc: 'M1204 able57 镜子道具检查删',
    file: 'ere/system/train/com-special.js',
    find: '  if (!has_item(16) || abl(cid, 10) <= 1) return 0;',
    replace: '  if (abl(cid, 10) <= 1) return 0;',
    tests: ['com-special'],
    must_mention: '镜子、浴室及新妻的关键门槛',
  },
  {
    desc: 'M1205 able58 着衣检查删',
    file: 'ere/system/train/com-special.js',
    find: `  if (
    worn &&
    era_flag.clothing_system &&
    (worn !== CLOTH_BIT.SPECIAL || EraChara.get(cid).cflag.get(42) <= 70)
  )
    return 0;`,
    replace: '  // 变异：着衣检查删',
    tests: ['com-special'],
    must_mention: '镜子、浴室及新妻的关键门槛',
  },
  {
    desc: 'M1206 able59 助手检查删',
    file: 'ere/system/train/com-special.js',
    find: '  if (!has_item(19) || era_flag.assiplay || abl(cid, 0) <= 2) return 0;',
    replace: '  if (!has_item(19) || abl(cid, 0) <= 2) return 0;',
    tests: ['com-special'],
    must_mention: '镜子、浴室及新妻的关键门槛',
  },
  {
    desc: 'M1207 able59 着衣检查删',
    file: 'ere/system/train/com-special.js',
    find: '  return EraChara.get(cid).cflag.get(40) && era_flag.clothing_system ? 0 : 1;',
    replace: '  return 1; // 变异：着衣检查删',
    tests: ['com-special'],
    must_mention: '镜子、浴室及新妻的关键门槛',
  },
  {
    desc: 'M1208 able58 助手动物耳朵门槛删',
    file: 'ere/system/train/com-special.js',
    find: `  if (
    era_flag.assi > 0 &&
    tal(era_flag.assi, 124) &&
    abl(era_flag.assi, 10) <= 2
  )
    return 0;`,
    replace: '  // 变异：助手动物耳朵门槛删',
    tests: ['com-special'],
    must_mention: '镜子、浴室及新妻的关键门槛',
  },
  {
    desc: 'M1209 train_message_b53 启停文案反转',
    file: 'ere/system/train/com-special.js',
    find: "    EraChara.get(target_id()).tequip.get(53)\n      ? '★★★录像摄影结束★★★'\n      : '★★★录像摄影开始★★★',",
    replace:
      "    EraChara.get(target_id()).tequip.get(53)\n      ? '★★★录像摄影开始★★★'\n      : '★★★录像摄影结束★★★',",
    tests: ['com-special'],
    must_mention: '启动只清 480–489',
  },
  {
    desc: 'M1210 train_message_b54 返回房间文案删',
    file: 'ere/system/train/com-special.js',
    find: `  if (EraChara.get(cid).tequip.get(54)) {
    era.print('回到了房间……');
    return;
  }`,
    replace: `  if (EraChara.get(cid).tequip.get(54)) {
    return;
  }`,
    tests: ['com-special'],
    must_mention: '首次开启记录野外露出经验',
  },
  {
    desc: 'M1212 com57 将 TALENT:80 后无条件的 B 倍率误并入条件',
    file: 'ere/system/train/com-special.js',
    find: '  if (tal(cid, 80)) a = percent_floor(a, 150);\n  b = percent_floor(b, 120);',
    replace:
      '  if (tal(cid, 80)) {\n    a = percent_floor(a, 150);\n    b = percent_floor(b, 120);\n  }',
    tests: ['com-special'],
    must_mention: '单行条件只约束下一条语句',
  },
  {
    desc: 'M1213 com57 将 TALENT:113 后无条件效果误并入条件',
    file: 'ere/system/train/com-special.js',
    find: `  if (tal(cid, 113)) add_src(cid, 3, 500);
  add_src(cid, 16, 500);
  a = percent_floor(a, 150);
  b = percent_floor(b, 120);`,
    replace: `  if (tal(cid, 113)) {
    add_src(cid, 3, 500);
    add_src(cid, 16, 500);
    a = percent_floor(a, 150);
    b = percent_floor(b, 120);
  }`,
    tests: ['com-special'],
    must_mention: '单行条件只约束下一条语句',
  },
  {
    desc: 'M1214 主启动图删特殊系注册（COM50/COM_ABLE50 不进实际运行图）（#224）',
    file: 'ere/system/flow/startup.js',
    find: "require('#/system/train/com-special');",
    replace: '// 变异：特殊系不在主启动图注册',
    tests: ['main-loop'],
    must_mention: '主启动图注册特殊系',
  },
  {
    desc: 'M1211 train_message_a 的 55 支欲情输出阈值反转（#402 起挪到链末支）',
    file: 'ere/system/train/train-message.js',
    find: '  if (palam(target, 5) < PALAMLV[3]) {\n    return;\n  }',
    replace: '  if (palam(target, 5) >= PALAMLV[3]) {\n    return;\n  }',
    tests: ['com-special', 'train-message'],
    must_mention: 'source-check 结算时输出反应文本',
  },
  {
    desc: 'M1310 AFTERTRAIN: sex_check 经验落点改回肛门（exp:0 → exp:1）（#270）',
    file: 'ere/event/event-aftertrain.js',
    find: '\n\n  EraChara.get(target).exp.set(0, EraChara.get(target).exp.get(0) + s);',
    replace:
      '  EraChara.get(target).exp.set(1, EraChara.get(target).exp.get(1) + ( s)); // 变异：落点改回肛门',
    tests: ['event-aftertrain'],
    must_mention: 'aftertrain_sex_check 通常性交与 ABL 判定',
  },
  {
    desc: 'M1311 AFTERTRAIN: sex_check 缺 TFLAG:13=4 与 SELF_KOJO（#270）',
    file: 'ere/event/event-aftertrain.js',
    find: `  // 口上事件码 TFLAG:13 = 4 后调 SELF_KOJO（在私处经验播报之前）；
  // 加做次数作为显式参数传给口上（#860）
  era_tflag.set(13, 4);
  await self_kojo(undefined, undefined, false, { s });`,
    replace: '  // 变异：性交分支不设 tflag:13、不调 self_kojo',
    tests: ['event-aftertrain'],
    must_mention: 'aftertrain_sex_check 通常性交与 ABL 判定',
  },
  {
    desc: 'M1312 AFTERTRAIN: lesbian 分支漏设 tflag:13=2（#270）',
    file: 'ere/event/event-aftertrain.js',
    find: '\n  // TFLAG:13 = 2; CALL SELF_KOJO（百合回数作为显式参数）\n  era_tflag.set(13, 2);',
    replace: '\n  // 变异：百合分支不设 tflag:13',
    tests: ['event-aftertrain'],
    must_mention: 'aftertrain_lesbiansex_check 百合性交',
  },
  {
    desc: 'M1313 AFTERTRAIN: masturbation 分支漏设 tflag:13=1（#270）',
    file: 'ere/event/event-aftertrain.js',
    find: '\n  // TFLAG:13 = 1; CALL SELF_KOJO（妄想对象与自慰次数作为显式参数，#860）\n  era_tflag.set(13, 1);',
    replace: '\n  // 变异：自慰分支不设 tflag:13',
    tests: ['event-aftertrain'],
    must_mention: 'aftertrain_masturbation_check 自慰检查',
  },

  // —— #222 J12：COM30–38 奉仕系 ——
  {
    desc: 'M1110 com34/36 骑乘位衣物判定把目标号漏传（#222）',
    file: 'ere/system/train/com-service.js',
    find: `  if (costume_blocked(target, 17)) return 0;
  if (
    special(target) === 79 &&
    worn(target) & CLOTH_BIT.SPECIAL &&
    clothes_on()
  )`,
    replace: `  if (costume_blocked(17)) return 0; // 变异：误把位掩码当目标号
  if (
    special(target) === 79 &&
    worn(target) & CLOTH_BIT.SPECIAL &&
    clothes_on()
  )`,
    tests: ['com-service'],
    must_mention: '30-38 号可用性检查',
  },
  {
    desc: 'M1111 com34/36 骑乘反应去掉「未射精才追加」的阻断性检查（#222；#402 起目标位置挪到 riding 尾段）',
    file: 'ere/system/train/com-service.js',
    find: '  if (era_tflag.get(2) === 0) train_message_a_riding_reaction();',
    replace:
      '  train_message_a_riding_reaction(); // 变异：射精时也追加 UP:2 反应',
    tests: ['com-service'],
    must_mention: 'COM34/36 复用性交尾段',
  },
  // M1112（严格 TIMES 退回浮点向下取整，#222）随实现移到 ere/utils/numeric.js，
  // 条目改挂 numeric 分片（本文件的 times 导出改为转发该实现）。
  {
    desc: 'M1113 B 文公共尾部不把 TFLAG:31 的连续态归一（#222）',
    file: 'ere/system/train/train-message.js',
    find: 'era_tflag.set(31, virgin_blood === 2 ? 1 : 0);',
    replace: '  era_tflag.set(31,  0); // 变异：连续插入也清零',
    tests: ['com-service'],
    must_mention: '正常末尾归一 TFLAG:31',
  },
  {
    desc: 'M1115 com35 玩家执行时把标准污渍误写固定 0 号（#222）',
    file: 'ere/system/train/com-service.js',
    find: '  set_standard_stain(era_flag.assiplay ? assi : player);',
    replace: '  set_standard_stain(era_flag.assiplay ? assi : 0);',
    tests: ['com-service'],
    must_mention: 'COM35：玩家执行时重置玩家',
  },
  {
    desc: 'M1116 升格回合把 PREVCOM 错存执行入口而非 SELECTCOM（#222）',
    file: 'ere/system/train/command-round.js',
    find: '  era_flag.prevcom = era_flag.selectcom;',
    replace: '  era_flag.prevcom = result; // 变异：丢掉高级 COM 回填号',
    tests: ['train-loop'],
    must_mention: '升格回合：COM8 跳到 COM84 后 PREVCOM 保留回填的 SELECTCOM',
  },
  {
    desc: 'M1114 主启动图删奉仕系注册（COM30/COM_ABLE30 不进实际运行图）（#222）',
    file: 'ere/system/flow/startup.js',
    find: "require('#/system/train/com-service');",
    replace: '// 变异：奉仕系不在主启动图注册',
    tests: ['main-loop'],
    must_mention: '主启动图注册奉仕系',
  },
  {
    desc: 'M1400 主启动图删助手与蕾丝系注册（COM60/COM_ABLE60 不进实际运行图）（#225）',
    file: 'ere/system/flow/startup.js',
    find: "require('#/system/train/com-assistant');",
    replace: '// 变异：助手与蕾丝系不在主启动图注册',
    tests: ['main-loop'],
    must_mention: '主启动图注册助手与蕾丝系',
  },
  {
    desc: 'M1401 able60 主人当调教者也放行（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: '  if (era_flag.player !== era_flag.assi) return 0;',
    replace: '  // 变异：主人当调教者也放行',
    tests: ['com-assistant'],
    must_mention: 'able60：必须是助手在调教',
  },
  {
    desc: 'M1402 able61 调教者是男人也放行（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: '  if (tal(era_flag.player, 122)) return 0;',
    replace: '  // 变异：调教者是男人也放行',
    tests: ['com-assistant'],
    must_mention: '调教者是男人',
  },
  {
    desc: 'M1403 able62 助手调教中也放行（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: `  if (assi < 1) return 0;
  if (era_flag.assiplay) return 0;`,
    replace: `  if (assi < 1) return 0;
  // 变异：助手调教中也放行`,
    tests: ['com-assistant'],
    must_mention: '助手调教中',
  },
  {
    desc: 'M1404 able64 假阳具不再补第二根（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: '  if (rods + item(PBAND) < 2) return 0;',
    replace: '  if (rods < 2) return 0; // 变异：假阳具不算第二根',
    tests: ['com-assistant'],
    must_mention: '假阳具补第二根',
  },
  {
    desc: 'M1405 able65 主人当调教者也放行（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: '  if (player !== era_flag.assi) return 0;',
    replace: '  // 变异：主人当调教者也放行',
    tests: ['com-assistant'],
    must_mention: 'able65：必须是助手在调教',
  },
  {
    desc: 'M1406 给 able67 建壳并恒返回 0（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: 'com_able_family.register(66, able66);',
    replace:
      'com_able_family.register(66, able66);\ncom_able_family.register(67, async () => 0); // 变异：源侧无定义的 67 被建成不可执行',
    tests: ['com-assistant'],
    must_mention: 'able67 无注册',
  },
  {
    desc: 'M1407 able72 阴毛过短也放行（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: '  if (tal(target, 310) <= 20) return 0;',
    replace: '  // 变异：阴毛过短也放行',
    tests: ['com-assistant'],
    must_mention: '阴毛状态 ≤ 20',
  },
  {
    desc: 'M1408 able73 自动调教旗不挡（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: '  if (era_tflag.get(224) === 555) return 0;',
    replace: '  // 变异：自动调教旗不挡',
    tests: ['com-assistant'],
    must_mention: '自动调教不可',
  },
  // M1409（严格 TIMES 退回浮点向下取整，#225）随实现移到 ere/utils/numeric.js，
  // 条目改挂 numeric 分片（本文件的 times 导出改为转发该实现）。
  {
    desc: 'M1410 CASE 61 上回合舔阴不升格（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: '    [1, 4, 69].includes(era_flag.prevcom) &&',
    replace:
      '    [4, 69].includes(era_flag.prevcom) && // 变异：上回合舔阴不升格',
    tests: ['com-assistant'],
    must_mention: '上回合舔阴/口交/六九式且同调教者 → 升格 69',
  },
  {
    desc: 'M1411 com60 情爱源写成 0（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: `  src.set(13, 100);
  src.set(14, 10);`,
    replace: `  src.set(13, 0); // 变异：情爱源不写
  src.set(14, 10);`,
    tests: ['com-assistant'],
    must_mention: 'COM60：实行通过后写入情爱/屈从源',
  },
  {
    desc: 'M1412 com64 升格路径把本次部位写给助手（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: `      era_tflag.set(40, now);
      era_tflag.set(41, prev);`,
    replace: `      era_tflag.set(40, prev); // 变异：主助部位对调
      era_tflag.set(41, now);`,
    tests: ['com-assistant'],
    must_mention: 'COM64：升格路径按本次/上次指令分配部位并回填 SELECTCOM',
  },
  {
    desc: 'M1413 com65 助手处女选不要仍继续（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: '    if ((await era.input()) === 1) return 0;',
    replace: '    await era.input(); // 变异：选不要也不取消',
    tests: ['com-assistant'],
    must_mention: '助手处女选「不要」则取消回合',
  },
  {
    desc: 'M1414 com72 刮后阴毛状态不置 1（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: 'EraChara.get(target).talent.set(310, 1);',
    replace: '  // 变异：刮完不改阴毛状态',
    tests: ['com-assistant'],
    must_mention: 'COM72：刮后阴毛状态置 1',
  },
  {
    desc: 'M1415 com72 本体误调 train_message_b（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: '  era.print(`${chara_name(player)}将${chara_name(target)}的阴毛漂亮地刮掉了。`);',
    replace:
      '  await train_message_b(); // 变异：源侧 COM72 不调 B\n  era.print(`${chara_name(player)}将${chara_name(target)}的阴毛漂亮地刮掉了。`);',
    tests: ['com-assistant'],
    must_mention: 'COM72 本体不得再调 B72',
  },
  {
    desc: 'M1416 com73 发型按钮手写编号前缀（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: "    era.printButton('---自然', 1);",
    replace: "    era.printButton('[1] ---自然', 1); // 变异：手写编号前缀",
    tests: ['com-assistant'],
    must_mention: '按钮无手写编号前缀',
  },
  {
    desc: 'M1418 com69 亲族路径不调 incest（#225）',
    file: 'ere/system/train/com-assistant.js',
    find: '  incest(target, player);\n  const prefix = incest_prefix(target, player);',
    replace:
      '  // 变异：不调 INCEST 真身\n  const prefix = incest_prefix(target, player);',
    tests: ['com-assistant'],
    must_mention: '目标是 PLAYER 的亲族则出前缀',
  },
  {
    desc: 'M1450 able120 的 FLAG:71==1 检查删（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  if (era_flag.free_train_jump === 1) return 0; // 追加指令未许可\n  if (skill) return 0;',
    replace: '  if (skill) return 0; // 变异：FLAG:71 检查删除',
    tests: ['com-advanced'],
    must_mention: 'FLAG:71==1 追加未许可',
  },
  {
    desc: 'M1451 com120 显式回填 SELECTCOM=120 删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  era_flag.selectcom = 120; // 升格抵达时回填号位',
    replace: '  // 变异：SELECTCOM 回填删除',
    tests: ['com-advanced'],
    must_mention: '显式回填 selectcom = 120',
  },
  {
    desc: 'M1452 get_adv_com CASE 135 口交 PREVCOM 条件删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '    [31, 123, 124, 126, 127].includes(era_flag.prevcom) &&',
    replace: '    true && // 变异：PREVCOM 口交系条件删除',
    tests: ['com-advanced'],
    must_mention: 'PREVCOM 口交系且 able125 通过',
  },
  {
    desc: 'M1453 主启动图删追加与高级系注册（COM122/COM_ABLE122 不进实际运行图）（#229）',
    file: 'ere/system/flow/startup.js',
    find: "require('#/system/train/com-advanced');",
    replace: '// 变异：追加与高级系不在主启动图注册',
    tests: ['main-loop'],
    must_mention: '主启动图注册追加与高级系',
  },
  {
    desc: 'M1454 com120 默认档 SOURCE:1 截断链改成不乘顺从（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  times_src(cid, 1, obey[0]);\n  times_src(cid, 3, obey[1]);\n  times_src(cid, 15, obey[2]);\n\n  if (prev === 34) {',
    replace:
      '  // 变异：顺从乘算删除\n  times_src(cid, 3, obey[1]);\n  times_src(cid, 15, obey[2]);\n\n  if (prev === 34) {',
    tests: ['com-advanced'],
    must_mention: '默认档 SOURCE',
  },
  {
    desc: 'M1455 com121 默认档 SOURCE:1 截断链改成不乘顺从（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  times_src(cid, 1, obey[1]);',
    replace: '  // 变异：COM121 顺从乘算删除',
    tests: ['com-advanced'],
    must_mention: 'com121：插入子宫口蹂躏，回填 SELECTCOM 与默认 SOURCE',
  },
  {
    desc: 'M1456 com122 默认档润滑乘算删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  times_src(cid, 0, [0.5, 0.75, 1, 1.5, 2, 2.5][lube]);',
    replace: '  // 变异：COM122 润滑乘算删除',
    tests: ['com-advanced'],
    must_mention: 'com122：默认档 SOURCE / TFLAG',
  },
  {
    desc: 'M1457 com123 默认档侍奉精神 SOURCE:4 删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  set_src(cid, 4, service[0]);\n  set_src(cid, 5, service[1]);\n  times_src(cid, 8, service[2]);\n  let breast = [100, 200, 400, 800, 1200, 1500][Math.min(abl(cid, 1), 5)];',
    replace:
      '  // 变异：COM123 侍奉精神 SOURCE:4 删除\n  set_src(cid, 5, service[1]);\n  times_src(cid, 8, service[2]);\n  let breast = [100, 200, 400, 800, 1200, 1500][Math.min(abl(cid, 1), 5)];',
    tests: ['com-advanced'],
    must_mention: 'com123：乳夹口交，回填 SELECTCOM 与默认 SOURCE',
  },
  {
    desc: 'M1458 com124 默认档苦痛 SOURCE:6 删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  set_src(cid, 6, 200);',
    replace: '  // 变异：COM124 苦痛 SOURCE:6 删除',
    tests: ['com-advanced'],
    must_mention: 'com124：深喉，回填 SELECTCOM 与默认 SOURCE',
  },
  {
    desc: 'M1459 com125 默认档剃毛 SOURCE:12 加倍删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  if (!tal(cid, 125) && tal(cid, 310) <= 20) times_src(cid, 12, 2);',
    replace: '  // 变异：COM125 剃毛 SOURCE:12 加倍删除',
    tests: ['com-advanced'],
    must_mention: 'com125：默认档 SOURCE / TFLAG',
  },
  {
    desc: 'M1460 com126 默认档技巧 SOURCE:4 乘算删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  times_src(cid, 4, [0.8, 1, 1.2, 1.5, 1.8, 2.4][skill]);',
    replace: '  // 变异：COM126 技巧 SOURCE:4 乘算删除',
    tests: ['com-advanced'],
    must_mention: 'com126：手搓口交，回填 SELECTCOM 与默认 SOURCE',
  },
  {
    desc: 'M1461 com127 显式回填 SELECTCOM=127 删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  era_flag.selectcom = 127; // 升格抵达时回填号位',
    replace: '  // 变异：COM127 回填号删除',
    tests: ['com-advanced'],
    must_mention: '显式回填 selectcom = 127',
  },
  {
    desc: 'M1462 com128 默认档情爱 SOURCE:3 恒乘删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  times_src(cid, 3, 2); // 恒乘，不在任何条件分支内',
    tests: ['com-advanced'],
    replace: '  // 变异：COM128 情爱恒乘删除',
    must_mention: 'com128：正常位・接吻，回填 SELECTCOM 与默认 SOURCE',
  },
  {
    desc: 'M1463 com129 默认档乳房 SOURCE:17 删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '    [1800, 700],\n  ][Math.min(abl(cid, 1), 5)];\n  set_src(cid, 17, breast[0]);\n  add_src(cid, 3, breast[1]);\n  const lube = palam(cid, 3);\n  if (lube < PALAMLV[1]) {\n    times_src(cid, 1, 0.1);\n    add_src(cid, 6, 1000);',
    replace:
      '    [1800, 700],\n  ][Math.min(abl(cid, 1), 5)];\n  // 变异：COM129 乳房 SOURCE:17 删除\n  add_src(cid, 3, breast[1]);\n  const lube = palam(cid, 3);\n  if (lube < PALAMLV[1]) {\n    times_src(cid, 1, 0.1);\n    add_src(cid, 6, 1000);',
    tests: ['com-advanced'],
    must_mention: 'com129：正常位・胸爱抚，回填 SELECTCOM 与默认 SOURCE',
  },
  {
    desc: 'M1464 com130 默认档乳房覆写情爱 SOURCE:3 删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  set_src(cid, 3, breast[1]); // 覆写情爱，不是加算',
    replace: '  // 变异：COM130 情爱覆写删除',
    tests: ['com-advanced'],
    must_mention: 'com130：正常位ＳＰ，回填 SELECTCOM 与默认 SOURCE',
  },
  {
    desc: 'M1465 com131 默认档 EXP 档疼痛 SOURCE:6 删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '    set_src(cid, 6, 30);\n  } else if (e0 < EXPLV[4]) {\n    times_src(cid, 1, 1.2);\n    set_src(cid, 6, 5);\n  } else if (e0 < EXPLV[5]) {\n    times_src(cid, 1, 1.3);\n    set_src(cid, 6, 0);\n  } else {\n    times_src(cid, 1, 1.8);\n    set_src(cid, 6, 0);\n  }\n  const breast = [\n    [20, 50],\n    [100, 100],\n    [500, 160],',
    replace:
      '    // 变异：COM131 EXP 档疼痛删除\n  } else if (e0 < EXPLV[4]) {\n    times_src(cid, 1, 1.2);\n    set_src(cid, 6, 5);\n  } else if (e0 < EXPLV[5]) {\n    times_src(cid, 1, 1.3);\n    set_src(cid, 6, 0);\n  } else {\n    times_src(cid, 1, 1.8);\n    set_src(cid, 6, 0);\n  }\n  const breast = [\n    [20, 50],\n    [100, 100],\n    [500, 160],',
    tests: ['com-advanced'],
    must_mention: 'com131：背后位・胸爱抚，回填 SELECTCOM 与默认 SOURCE',
  },
  {
    desc: 'M1466 com132 默认档 PALAM:9 覆写疼痛 SOURCE:6 删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  if (pain < PALAMLV[1]) set_src(cid, 6, 300);',
    replace: '  // 变异：COM132 PALAM:9 疼痛覆写删除',
    tests: ['com-advanced'],
    must_mention: 'com132：背后位・打屁股，回填 SELECTCOM 与默认 SOURCE',
  },
  {
    desc: 'M1467 com133 默认档情爱 SOURCE:3 恒乘删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '  times_src(cid, 3, 1.5); // 恒乘，不在任何条件分支内',
    replace: '  // 变异：COM133 情爱恒乘删除',
    tests: ['com-advanced'],
    must_mention: 'com133：站立背后位，回填 SELECTCOM 与默认 SOURCE',
  },
  {
    desc: 'M1468 com134 默认档乳房 SOURCE:17 删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '    [3200, 1000],\n  ][Math.min(abl(cid, 1), 5)];\n  set_src(cid, 17, breast[0]);',
    replace:
      '    [3200, 1000],\n  ][Math.min(abl(cid, 1), 5)];\n  // 变异：COM134 乳房 SOURCE:17 删除',
    tests: ['com-advanced'],
    must_mention: 'com134：背后位ＳＰ，回填 SELECTCOM 与默认 SOURCE',
  },
  {
    desc: 'M1469 com135 默认档剃毛 SOURCE:12 加倍删除（#229）',
    file: 'ere/system/train/com-advanced.js',
    find: '    times_src(cid, 12, 2); // 未剃毛且毛量 ≤ 20 时加倍',
    replace: '    // 变异：COM135 剃毛加倍删除',
    tests: ['com-advanced'],
    must_mention: 'com135：默认档 SOURCE 与自慰经验',
  },

  // —— #220 J10：COM10–19 道具使用 ——
  {
    desc: 'M1060 able10 器具过滤检查失效（FLAG:25&2 仍放行）（#220）',
    file: 'ere/system/train/com-toy.js',
    find: `com_able_family.register(10, async () => {
  const cid = era_flag.target;
  return tool_filtered() ||`,
    replace: `com_able_family.register(10, async () => {
  const cid = era_flag.target;
  return false || // 变异：器具过滤门失效`,
    tests: ['com-toy'],
    must_mention: '10 号可用性检查：器具过滤、无道具和下装各阻止执行',
  },
  {
    desc: 'M1061 able11 贞操带检查失效（#220）',
    file: 'ere/system/train/com-toy.js',
    find: '    chastity_belt_worn(cid) ||',
    replace: '    false || // 变异：贞操带不再阻止',
    tests: ['com-toy'],
    must_mention: '贞操带挡',
  },
  {
    desc: 'M1062 able12 低技巧助手检查失效（#220）',
    file: 'ere/system/train/com-toy.js',
    find: '    assi_skill_without_sadist_blocked() ||',
    replace: '    false || // 变异：低技巧助手不再阻止',
    tests: ['com-toy'],
    must_mention: '12 号可用性检查：低技巧助手可由施虐狂豁免',
  },
  {
    desc: 'M1063 able18 兽奸场景检查失效（#220）',
    file: 'ere/system/train/com-toy.js',
    find: '    tq(cid, 89) ||',
    replace: '    false || // 变异：兽奸场景不再阻止',
    tests: ['com-toy'],
    must_mention: 'TEQUIP:89 阻止 COM18',
  },
  {
    desc: 'M1064 equip_com11 未注册，SOURCE_CHECK 链不再消费蠕虫持续效果（#220）',
    file: 'ere/system/train/com-toy.js',
    find: 'equip_com_family.register(11, equip_com11);',
    replace: '// 变异：EQUIP_COM11 不注册',
    tests: ['com-toy'],
    must_mention: '八个装备位的持续效果横幅必须在场',
  },
  {
    desc: 'M1065 equip_com13 未注册，SOURCE_CHECK 链不再消费肛门虫持续效果（#220）',
    file: 'ere/system/train/com-toy.js',
    find: 'equip_com_family.register(13, equip_com13);',
    replace: '// 变异：EQUIP_COM13 不注册',
    tests: ['com-toy'],
    must_mention: '八个装备位的持续效果横幅必须在场',
  },
  {
    desc: 'M1066 equip_com14 未注册，SOURCE_CHECK 链不再消费阴蒂夹持续效果（#220）',
    file: 'ere/system/train/com-toy.js',
    find: 'equip_com_family.register(14, equip_com14);',
    replace: '// 变异：EQUIP_COM14 不注册',
    tests: ['com-toy'],
    must_mention: '八个装备位的持续效果横幅必须在场',
  },
  {
    desc: 'M1067 equip_com15 未注册，SOURCE_CHECK 链不再消费乳头夹持续效果（#220）',
    file: 'ere/system/train/com-toy.js',
    find: 'equip_com_family.register(15, equip_com15);',
    replace: '// 变异：EQUIP_COM15 不注册',
    tests: ['com-toy'],
    must_mention: '八个装备位的持续效果横幅必须在场',
  },
  {
    desc: 'M1068 equip_com16 未注册，SOURCE_CHECK 链不再消费榨乳器持续效果（#220）',
    file: 'ere/system/train/com-toy.js',
    find: 'equip_com_family.register(16, equip_com16);',
    replace: '// 变异：EQUIP_COM16 不注册',
    tests: ['com-toy'],
    must_mention: '八个装备位的持续效果横幅必须在场',
  },
  {
    desc: 'M1069 equip_com17 未注册，SOURCE_CHECK 链不再消费飞机杯持续效果（#220）',
    file: 'ere/system/train/com-toy.js',
    find: 'equip_com_family.register(17, equip_com17);',
    replace: '// 变异：EQUIP_COM17 不注册',
    tests: ['com-toy'],
    must_mention: '八个装备位的持续效果横幅必须在场',
  },
  {
    desc: 'M1070 equip_com18 未注册，SOURCE_CHECK 链不再消费淋浴持续效果（#220）',
    file: 'ere/system/train/com-toy.js',
    find: 'equip_com_family.register(18, equip_com18);',
    replace: '// 变异：EQUIP_COM18 不注册',
    tests: ['com-toy'],
    must_mention: '八个装备位的持续效果横幅必须在场',
  },
  {
    desc: 'M1071 equip_com19 未注册，SOURCE_CHECK 链不再消费肛珠持续效果（#220）',
    file: 'ere/system/train/com-toy.js',
    find: 'equip_com_family.register(19, equip_com19);',
    replace: '// 变异：EQUIP_COM19 不注册',
    tests: ['com-toy'],
    must_mention: '八个装备位的持续效果横幅必须在场',
  },
  {
    desc: 'M1072 INCEST 无亲族路径误输出（#220）',
    file: 'ere/system/train/incest.js',
    find: '  kojo_event.relation_event = 0;',
    replace:
      "  kojo_event.relation_event = 0;\n  era.print('变异：无亲族相奸');",
    tests: ['source-check'],
    must_mention: 'INCEST：无亲族普通路径静默',
  },
  {
    desc: 'M1073 TRAIN_MESSAGE_A 公共绝顶段挪到专属分支之后（#220）',
    file: 'ere/system/train/train-message.js',
    find: `    line +=
      orgasms < 12
        ? '全身哆嗦着、颤动到了极点。'
        : '露出快乐又淫媚的神色、绝顶高潮了……';
    era.print(line);`,
    replace: `    line +=
      orgasms < 12
        ? '全身哆嗦着、颤动到了极点。'
        : '露出快乐又淫媚的神色、绝顶高潮了……';
    era.set('str:0', line); // 变异：公共绝顶段不落行（它在专属分支之前）`,
    tests: ['train-message'],
    must_mention: 'A 公共绝顶：TFLAG:29 在 COM12 专属反应之前输出同一行',
  },
  {
    desc: 'M1074 主启动图删道具系注册（COM10/COM_ABLE10 不进实际运行图）（#220）',
    file: 'ere/system/flow/startup.js',
    find: "require('#/system/train/com-toy');",
    replace: '// 变异：道具系不在主启动图注册',
    tests: ['main-loop'],
    must_mention: 'COM10 必须经主启动图注册',
  },
  {
    desc: 'M1370 主启动图删着装脱衣系注册（COM110/111 不进实际运行图）（#274）',
    file: 'ere/system/flow/startup.js',
    find: "require('#/system/train/com-cloth');",
    replace: '// 变异：着装脱衣系不在主启动图注册',
    tests: ['com-family-wiring'],
    must_mention: '主启动图漏装：com-cloth',
  },
  {
    desc: 'M1520 主启动图删 K3 高貴口上注册（KOJO 3 不进实际运行图）（#282）',
    file: 'ere/system/flow/startup.js',
    find: "require('#/kojo/kojo-k3-noble');\n",
    replace: '',
    tests: ['kojo-wiring'],
    must_mention: '工厂里的口上编号与源码声明不一致',
  },
  {
    desc: 'M1521 主启动图删 K5 マオ口上注册（KOJO 5 不进实际运行图）（#282）',
    file: 'ere/system/flow/startup.js',
    find: "require('#/kojo/kojo-k5-mao');\n",
    replace: '',
    tests: ['kojo-wiring'],
    must_mention: '工厂里的口上编号与源码声明不一致',
  },
  {
    desc: 'M1330 able100 秘密知识检查删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (tal(player, 325) === 0) return 0; // 调教者须秘密知识',
    replace: '  // 变异：秘密知识检查删',
    tests: ['com-tentacle'],
    must_mention: '缺秘密知识',
  },
  {
    desc: 'M1331 able100 道具持有检查删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (tal(player, 325) === 0) return 0; // 调教者须秘密知识\n  if (!has_item(90)) return 0;',
    replace:
      '  if (tal(player, 325) === 0) return 0; // 调教者须秘密知识\n  // 变异：道具持有检查删',
    tests: ['com-tentacle'],
    must_mention: '缺 ITEM:90',
  },
  {
    desc: 'M1332 able100 浴室 PLAY 检查删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (tequip(target, 58)) return 0; // 浴室',
    replace: '  // 变异：浴室 PLAY 检查删',
    tests: ['com-tentacle'],
    must_mention: '浴室 PLAY',
  },
  {
    desc: 'M1333 able100 决斗检查删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (tequip(target, 55)) return 0; // 决斗',
    replace: '  // 变异：决斗检查删',
    tests: ['com-tentacle'],
    must_mention: '决斗中',
  },
  {
    desc: 'M1334 able101 贞操带判定删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '    EraChara.get(target).cflag.get(42) === 79 &&',
    replace:
      '    EraChara.get(target).cflag.get(42) === 0 && // 变异：贞操带编号改坏',
    tests: ['com-tentacle'],
    must_mention: '101 贞操带',
  },
  {
    desc: 'M1335 able101 贞操封印检查删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (tal(target, 273)) return 0; // 贞操封印',
    replace: '  // 变异：贞操封印检查删',
    tests: ['com-tentacle'],
    must_mention: '101 贞操封印',
  },
  {
    desc: 'M1336 able102 灌肠互斥删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (tequip(target, 90) === 0) return 0;\n  if (tequip(target, 46)) return 0;\n  return 1;',
    replace:
      '  if (tequip(target, 90) === 0) return 0;\n  // 变异：灌肠互斥删\n  return 1;',
    tests: ['com-tentacle'],
    must_mention: '102 灌肠中',
  },
  {
    desc: 'M1337 able108 口塞互斥删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (tequip(target, 45)) return 0;',
    replace: '  // 变异：口塞互斥删',
    tests: ['com-tentacle'],
    must_mention: '108 口塞中',
  },
  {
    desc: 'M1338 able109 男人/扶她门槛删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (tal(target, 121) === 0 && tal(target, 122) === 0) return 0;',
    replace: '  // 变异：男人/扶她门槛删',
    tests: ['com-tentacle'],
    must_mention: '109 需男人或扶她',
  },
  {
    desc: 'M1339 able150 顺从+欲望合计门槛改 5（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (abl(target, 10) + abl(target, 11) < 6) return 0;',
    replace:
      '  if (abl(target, 10) + abl(target, 11) < 5) return 0; // 变异：门槛改 5',
    tests: ['com-tentacle'],
    must_mention: '合计 5 < 6',
  },
  {
    desc: 'M1340 able150 癖好未设定检查删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: "  if (fetish(target) === '') return 0;",
    replace: '  // 变异：癖好未设定检查删',
    tests: ['com-tentacle'],
    must_mention: '癖好未设定',
  },
  {
    desc: 'M1341 able208 死斗场检查删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (tequip(target, 55) === 0) return 0;',
    replace: '  // 变异：死斗场检查删',
    tests: ['com-tentacle'],
    must_mention: '不在死斗场',
  },
  {
    desc: 'M1342 able208 助手调教检查删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (era_flag.assiplay) return 0;',
    replace: '  // 变异：助手调教检查删',
    tests: ['com-tentacle'],
    must_mention: '助手调教不可',
  },
  {
    desc: 'M1343 com100 train_message_b 挪到翻转之后（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: "  era.print('召唤触手');\n  await train_message_b(); // —— 翻转之前",
    replace: "  era.print('召唤触手');\n  // 变异：B 挪到翻转之后",
    tests: ['com-tentacle'],
    must_mention: 'B 读翻转前',
  },
  {
    desc: 'M1344 com100 半阈值缩放改走整档 EXPLV（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '    let a = scale_a_by_half_explv(target, 100);',
    replace: '    let a = scale_a_by_explv(target, 100); // 变异：半阈值改整档',
    tests: ['com-tentacle'],
    must_mention: 'deltabase:31:0',
  },
  {
    desc: 'M1345 com100 胆怯 ×2 缩放删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (tal(cid, 10)) a = times(a, 2.0); // 胆怯',
    replace: '  // 变异：胆怯缩放删',
    tests: ['com-tentacle'],
    must_mention: '胆怯 ×2',
  },
  {
    desc: 'M1346 com100 退出支清位表删 98（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '    for (const bit of [11, 13, 14, 15, 16, 17, 44, 46, 98]) {',
    replace:
      '    for (const bit of [11, 13, 14, 15, 16, 17, 44, 46]) { // 变异：漏清 98',
    tests: ['com-tentacle'],
    must_mention: '清 TEQUIP:98',
  },
  {
    desc: 'M1347 com101 跳转改写 SELECTCOM（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  return jump_com(com_context, 11);',
    replace:
      '  return jump_com(com_context, 11, { rewrite_selectcom: true }); // 变异：改写 SELECTCOM',
    tests: ['com-tentacle'],
    must_mention: '跳转 COM11 且不改写 selectcom',
  },
  {
    desc: 'M1348 com106 跳转目标改 45（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  return jump_com(com_context, 44);',
    replace: '  return jump_com(com_context, 45); // 变异：JUMP 目标改 45',
    tests: ['com-tentacle'],
    must_mention: '目标看到的 selectcom 仍是触手指令号',
  },
  {
    desc: 'M1349 com108 初吻判定改走会吞 -1 的门面（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (EraChara.get(target).cflag.get(16) === -1) {',
    replace:
      '  if (EraChara.get(target).cflag.get(16) === -2) { // 变异：初吻判定改错',
    tests: ['com-tentacle'],
    must_mention: '初吻直写',
  },
  {
    desc: 'M1350 com108 STAIN:0 |= 2|4 删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: 'EraChara.get(target).stain.set(\n      0,\n      EraChara.get(target).stain.get(0) | 2 | 4,\n    );',
    replace:
      '    EraChara.get(target).stain.set(0, EraChara.get(target).stain.get(0), /*变异：污垢位运算删 */);',
    tests: ['com-tentacle'],
    must_mention: 'STAIN:0 |= 2|4',
  },
  {
    desc: 'M1351 com150 百合经验增量 5 改 1（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: 'EraChara.get(target).exp.set(40, EraChara.get(target).exp.get(40) + 5); // EXP:40',
    replace:
      '    EraChara.get(target).exp.set(40, EraChara.get(target).exp.get(40) +  1); // 变异：增量改 1',
    tests: ['com-tentacle'],
    must_mention: '百合经验+5',
  },
  {
    desc: 'M1352 com150 断背经验增量 5 改 1（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: 'EraChara.get(target).exp.set(41, EraChara.get(target).exp.get(41) + 5); // EXP:41',
    replace:
      '    EraChara.get(target).exp.set(41, EraChara.get(target).exp.get(41) +  1); // 变异：增量改 1',
    tests: ['com-tentacle'],
    must_mention: '断背经验+5',
  },
  {
    desc: 'M1353 com208 跳向 com31 不改写 SELECTCOM（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '      return jump_com({ target, player, assi }, 31, {\n        rewrite_selectcom: true,\n      });',
    replace:
      '      return jump_com({ target, player, assi }, 31); // 变异：不改写 SELECTCOM',
    tests: ['com-tentacle'],
    must_mention: '跳转前改写 selectcom',
  },
  {
    desc: 'M1354 com208 男人仍显示私处按钮（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: "    if (tal(target, 122) === 0) {\n      era.printButton('- 私处', 2);",
    replace:
      "    if (true) {\n      era.printButton('- 私处', 2); // 变异：男人仍显示私处",
    tests: ['com-tentacle'],
    must_mention: '男人不显示私处',
  },
  {
    desc: 'M1355 com208 暂时放过改 RETURN 0（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '    if (result === 999) {\n      return 1; // 暂时放过落空后 RETURN 1',
    replace:
      '    if (result === 999) {\n      return 0; // 变异：暂时放过改 RETURN 0',
    tests: ['com-tentacle'],
    must_mention: '暂时放过返回 1',
  },
  {
    desc: 'M1356 equip_com100 TFLAG:15 写入删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: 'era_tflag.set(15, e); // TFLAG:15',
    replace: '    // 变异：TFLAG:15 写入删',
    tests: ['com-tentacle'],
    must_mention: 'tflag:15',
  },
  {
    desc: 'M1357 equip_com100 触手经验收尾改只 +1（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: 'EraChara.get(target).exp.set(55, EraChara.get(target).exp.get(55) + t_final); // EXP:55',
    replace:
      '  EraChara.get(target).exp.set(55, EraChara.get(target).exp.get(55) +  1); // 变异：不按 T 累加',
    tests: ['com-tentacle'],
    must_mention: 'T+=1 后 EXP:55 += T',
  },
  {
    desc: 'M1358 equip_com108 尾段误清 T（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  era_flag.tentacle_round += 1;\n  return 1;',
    replace:
      '  era_flag.tentacle_round += 1;\n  era_flag.tentacle_round = 0; // 变异：误清 T\n  return 1;',
    tests: ['com-tentacle'],
    must_mention: '只累加 T，不清零',
  },
  {
    // 10029 是退役的购入品指针（v0.1.0–v0.1.5 在写），复用会让旧档读出陈旧值
    desc: 'M18310 触手回合计数读到退役槽 10029（旧购入品指针的残留值被当成回合计数）',
    file: 'ere/era-utils/era-flag.js',
    find: "    return era['raw']().data['flag'][10030];",
    replace: "    return era['raw']().data['flag'][10029]; // 变异：读退役槽",
    tests: ['com-tentacle'],
    must_mention: '读侧同样钉在 10030',
  },
  {
    desc: 'M18311 触手回合计数写到退役槽 10029（新计数污染旧档的购入品指针）',
    file: 'ere/era-utils/era-flag.js',
    find: "    era['raw']().data['flag'][10030] = v;",
    replace: "    era['raw']().data['flag'][10029] = v; // 变异：写退役槽",
    tests: ['com-tentacle'],
    must_mention: '触手回合计数落在 flag:10030',
  },
  {
    desc: 'M1359 train_message_b100 zooko 前缀改走「将身体」（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (in_zooko_msg(target)) {\n    line += clothtype_special_text(target);',
    replace:
      '  if (false) {\n    line += clothtype_special_text(target); // 变异：zooko 前缀删',
    tests: ['com-tentacle'],
    must_mention: 'zooko 前缀拼进同一行',
  },
  {
    desc: 'M1360 train_message_b150 嗅觉支改走其它（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: "  if (f === '嗅觉') {",
    replace: "  if (f === '变异嗅觉') { // 变异：嗅觉支失效",
    tests: ['com-tentacle'],
    must_mention: '你向温妮坚持不懈地熏陶着那个味道',
  },
  {
    desc: 'M1361 train_message_a150 中毒 5 档门槛改 6（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (addict >= 5) {',
    replace: '  if (addict >= 6) { // 变异：中毒 5 档门槛改 6',
    tests: ['com-tentacle'],
    must_mention: '口水不断的从嘴角流了出来',
  },
  {
    desc: 'M1362 A 公共头非死斗场触手分支删（#227）',
    file: 'ere/system/train/train-message.js',
    find: '  if (tflag15 === 1 && tequip55 !== 1) {',
    replace: '  if (false) { // 变异：非死斗场触手分支删',
    tests: ['com-tentacle'],
    must_mention: 'SIF 与 ELSEIF 各打一次',
  },
  {
    desc: 'M1363 syokusyu_milk 母乳体质获得删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: 'EraChara.get(target).talent.set(130, 1);',
    replace: '    // 变异：母乳体质获得删',
    tests: ['com-tentacle'],
    must_mention: 'talent:31:130',
  },
  {
    desc: 'M1364 主启动图删触手系注册（#227）',
    file: 'ere/system/flow/startup.js',
    find: "require('#/system/train/com-tentacle');",
    replace: '// 变异：触手系不在主启动图注册',
    tests: ['main-loop'],
    must_mention: '主启动图注册触手系',
  },
  {
    desc: 'M1365 able105 凌辱乳头互斥删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (tequip(target, 15)) return 0;',
    replace: '  // 变异：凌辱乳头互斥删',
    tests: ['com-tentacle'],
    must_mention: '105 凌辱乳头中',
  },
  {
    desc: 'M1366 able107 肛交触手互斥删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  if (tequip(target, 13)) return 0;',
    replace: '  // 变异：肛交触手互斥删',
    tests: ['com-tentacle'],
    must_mention: '107 肛交触手中',
  },
  {
    desc: 'M1367 com100 尾段 T = 0 删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  }\n  era_flag.tentacle_round = 0;\n  return 1;',
    replace: '  }\n  // 变异：尾段 T = 0 删\n  return 1;',
    tests: ['com-tentacle'],
    must_mention: '尾段 T = 0',
  },
  {
    desc: 'M1368 equip_com100 大量射精文本删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: "      era.print('触手大量射精');",
    replace: '      // 变异：大量射精文本删',
    tests: ['com-tentacle'],
    must_mention: '触手大量射精',
  },
  {
    desc: 'M1369 train_message_a 100-109/208 显式无操作注册删（#227）',
    file: 'ere/system/train/com-tentacle.js',
    find: 'for (const id of [100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 208]) {',
    replace: 'for (const id of []) { // 变异：显式无操作注册删',
    tests: ['com-tentacle'],
    // #549 全量变异更新：检查仍在（红=true），守护用例随 #565 改名后旧
    // must_mention 失配——改取现行用例标题（注册 100-109/150/208：…全部进族）
    must_mention: 'B/A 全部进族；equip 100/108 进链',
  },
  {
    desc: 'M1544 主启动图删 K2 口上注册（#233）',
    file: 'ere/system/flow/startup.js',
    find: "require('#/kojo/kojo-k2-timid');\n",
    replace: '',
    tests: ['kojo-wiring'],
    must_mention: '工厂里的口上编号与源码声明不一致',
  },
  {
    desc: 'M1545 AFTERTRAIN 自慰妄想对象不传给 SELF_KOJO（#233）',
    file: 'ere/event/event-aftertrain.js',
    find: '  await self_kojo(undefined, q, false, { masturbation_count: a });',
    replace:
      '  await self_kojo(undefined, 0, false, { masturbation_count: a }); // 变异：不传妄想对象',
    tests: ['event-aftertrain'],
    must_mention: 'q=1 助手分支作为参数对象传入',
  },
  {
    desc: 'M2135 AFTERTRAIN 加做次数不传给 SELF_KOJO（#237）',
    file: 'ere/event/event-aftertrain.js',
    find: '  await self_kojo(undefined, undefined, false, { s });',
    replace:
      '  await self_kojo(undefined, undefined, false, { s: 0 }); // 变异：不传回数',
    tests: ['event-aftertrain', 'kojo-k6-wicked'],
    must_mention: 'S=3 作为参数对象传入',
  },
  // —— #402（N18 调教消息 A/B）：A 的公共段（train-message.js）——
  {
    desc: 'M8116 A 股间射精 0 分支：TFLAG:10 ≥ 1 检查删（对象没射也说话）',
    file: 'ere/system/train/train-message.js',
    find: `    if (tflag10 < 1) {
      return;
    }
    const head = \`\${target_name}射精出的`,
    replace: `    const head = \`\${target_name}射精出的`,
    tests: ['train-message'],
    must_mention: 'TFLAG:10 == 0 → 整段静默',
  },
  {
    desc: 'M8117 A 股间射精 0 分支：「大量」的档界 2 抬到 3',
    file: 'ere/system/train/train-message.js',
    find: `\${tflag10 >= 2 ? '大量' : ''}`,
    replace: `\${tflag10 >= 3 ? '大量' : ''}`,
    tests: ['train-message'],
    must_mention: '对象大量射精',
  },
  {
    desc: 'M8118 A 股间射精 0 分支：122 支改判 121（阴茎互捅支失守）',
    file: 'ere/system/train/train-message.js',
    find: '    if (selectcom === 122) {\n      era.print(`${head}精液、将${chara_name(player)}的阴茎用精液一吐为快了…`);',
    replace:
      '    if (selectcom === 121) {\n      era.print(`${head}精液、将${chara_name(player)}的阴茎用精液一吐为快了…`);',
    tests: ['train-message'],
    must_mention: '0 分支 · 122 · 对象普通射精',
  },
  {
    desc: 'M8119 A 股间射精 0 分支：33 支丢「精液、把〈主人〉的」前缀（与 62 支合流）',
    file: 'ere/system/train/train-message.js',
    find: '      const line =\n        selectcom === 33 ? `${head}精液、把${chara_name(player)}的` : head;',
    replace: '      const line = head; // 变异：33 支的前缀删',
    tests: ['train-message'],
    must_mention: '0 分支 · 33 · 恶魔肌肤',
  },
  {
    desc: 'M8120 A 公共段肌肤色：恶魔肌肤的色名 蓝色 → 青色',
    file: 'ere/system/train/train-message.js',
    find: `  if (tal(cid, 244)) {
    return '蓝色';
  }`,
    replace: `  if (tal(cid, 244)) {
    return '青色';
  }`,
    tests: ['train-message'],
    must_mention: '0 分支 · 33 · 恶魔肌肤',
  },
  {
    desc: 'M8121 A 股间射精 0 分支：色名链无 ELSE 的断句残留被补字',
    file: 'ere/system/train/train-message.js',
    find: `      if (color === undefined) {
        era.print(line); // 断句残留：色名链无 ELSE`,
    replace: `      if (color === undefined) {
        era.print(\`\${line}肌肤弄脏了…\`); // 变异：补字`,
    tests: ['train-message'],
    must_mention: '0 分支 · 33 · 无肌肤素质',
  },
  {
    desc: 'M8122 A 股间射精 1/2 分支：「双方同时射精」丢掉 TFLAG:10 ≥ 1 条件',
    file: 'ere/system/train/train-message.js',
    find: '    const both = tflag10 >= 1 && (tal(player, 122) || tal(player, 121));',
    replace:
      '    const both = (tal(player, 122) || tal(player, 121)) > 0; // 变异：丢掉 TFLAG:10 条件',
    tests: ['train-message'],
    must_mention: '1 分支 · 122 · TFLAG:10 == 0',
  },
  {
    desc: 'M8123 A 股间射精 2 分支：同时射精文案的「大量」删',
    file: 'ere/system/train/train-message.js',
    find: "          ? '两人同时射精、对彼此的阴茎用大量的精液一吐为快…'",
    replace: "          ? '两人同时射精、对彼此的阴茎用精液一吐为快…'",
    tests: ['train-message'],
    must_mention: '2 分支 · 122 · 主人是扶她',
  },
  {
    desc: 'M8124 A 股间射精 1/2 分支：33 支缺色名时补「黑色」（改变无素质语义）',
    file: 'ere/system/train/train-message.js',
    find: "    const color = skin_color(target) ?? ''; // 色名链无 ELSE，缺色即空串",
    replace:
      "    const color = skin_color(target) ?? '黑色'; // 变异：缺色补字",
    tests: ['train-message'],
    must_mention: '1 分支 · 33 · 无肌肤素质',
  },
  {
    desc: 'M8125 A 股间射精 2 分支：62 支文案的「射出的大量精液」改序',
    file: 'ere/system/train/train-message.js',
    find: "        ? '两人的身体被射出的大量精液沾满了…'",
    replace: "        ? '两人的身体被射出的大量精液沾满…'",
    tests: ['train-message'],
    must_mention: '2 分支 · 62 · 双人股间',
  },
  {
    desc: 'M8126 A 狗射精：34（骑乘位）支删，只留 21',
    file: 'ere/system/train/train-message.js',
    find: '  if (selectcom === 21 || selectcom === 34) {',
    replace: '  if (selectcom === 21) {',
    tests: ['train-message'],
    must_mention: 'TFLAG:16 狗射精：SELECTCOM 34',
  },
  {
    desc: 'M8127 A 狗射精：直肠支的条件 27 改 28（直肠行失守）',
    file: 'ere/system/train/train-message.js',
    find: '  } else if (selectcom === 27) {',
    replace: '  } else if (selectcom === 28) {',
    tests: ['train-message'],
    must_mention: 'TFLAG:16 狗射精：SELECTCOM 27',
  },
  {
    desc: 'M8128 A 狗射精：嘴部行文案改字（嘴里 → 喉咙里）',
    file: 'ere/system/train/train-message.js',
    find: '    era.print(`${target_name}的嘴里、被狗灌入了那又臭又热的精液…`);',
    replace:
      '    era.print(`${target_name}的喉咙里、被狗灌入了那又臭又热的精液…`);',
    tests: ['train-message'],
    must_mention: 'TFLAG:16 狗射精：SELECTCOM 31',
  },
  {
    desc: 'M8129 A 狗射精：手部支的收尾句换成其余三支的句式',
    file: 'ere/system/train/train-message.js',
    find: '    era.print(`${target_name}的手上、沾满了狗那又臭又热的精液…`);',
    replace:
      '    era.print(`${target_name}的手上、被狗灌入了那又臭又热的精液…`);',
    tests: ['train-message'],
    must_mention: 'TFLAG:16 狗射精：SELECTCOM 30',
  },
  {
    desc: 'M8130 A 狗射精：TFLAG:16 的门 < 0，旗标 0 也说话',
    file: 'ere/system/train/train-message.js',
    find: '  if (tflag(16) <= 0) {',
    replace: '  if (tflag(16) < 0) {',
    tests: ['train-message'],
    must_mention: 'TFLAG:16：旗标为 0 时整段静默',
  },
  {
    desc: 'M8131 A 助手射精：羡慕句的 ABL 两项从「或」改「且」',
    file: 'ere/system/train/train-message.js',
    find: '    (abl(era_flag.target, 11) > 3 || abl(era_flag.target, 32) > 2) &&',
    replace:
      '    (abl(era_flag.target, 11) > 3 && abl(era_flag.target, 32) > 2) &&',
    tests: ['train-message'],
    must_mention: '羡慕句的门',
  },
  {
    desc: 'M8132 A 助手射精：TFLAG:7 的门 < 0，旗标 0 也落羡慕句',
    file: 'ere/system/train/train-message.js',
    find: '  const flag = tflag(7);\n  if (flag <= 0) {',
    replace: '  const flag = tflag(7);\n  if (flag < 0) {',
    tests: ['train-message'],
    must_mention: 'TFLAG:7 == 0 → 整段静默',
  },
  {
    desc: 'M8133 A 助手射精：1 支文案的「精液」加成「大量精液」',
    file: 'ere/system/train/train-message.js',
    find: '    era.print(`当着${target_name}的面、在${assi_name}的体内深处射出了精液…`);',
    replace:
      '    era.print(`当着${target_name}的面、在${assi_name}的体内深处射出了大量精液…`);',
    tests: ['train-message'],
    must_mention: 'TFLAG:7 助手射精：两支文案',
  },
  {
    desc: 'M8134 A 射精链口分支：125（自慰口交）支删，只留 31',
    file: 'ere/system/train/train-message.js',
    find: '  if (selectcom === 31 || selectcom === 125) {',
    replace: '  if (selectcom === 31) {',
    tests: ['train-message'],
    must_mention: 'TFLAG:0-1 · 指令 125 的公共段输出',
  },
  {
    desc: 'M8135 A 射精链口分支：精液中毒条件 ABL:32 ≥ 3 抬到 ≥ 4',
    file: 'ere/system/train/train-message.js',
    find: '  const addicted = abl(target, 32) >= 3; // 精液中毒',
    replace: '  const addicted = abl(target, 32) >= 4; // 精液中毒',
    tests: ['train-message'],
    must_mention: 'TFLAG:0-1 · 指令 31 的公共段输出',
  },
  {
    desc: 'M8136 A 射精链口分支：乳交的豪乳条件 110 改 111',
    file: 'ere/system/train/train-message.js',
    find: '    } else if (tal(target, 110) || tal(target, 114)) {',
    replace: '    } else if (tal(target, 111) || tal(target, 114)) {',
    tests: ['train-message'],
    must_mention: 'TFLAG:0-1 · 指令 32 的公共段输出',
  },
  {
    desc: 'M8137 A 射精链口分支：豪乳积存文案改字',
    file: 'ere/system/train/train-message.js',
    find: '      era.print(`${name}${tint}圆润挺拔的诱惑豪乳之间、积存着精液…`);',
    replace:
      '      era.print(`${name}${tint}圆润挺拔的诱惑双峰之间、积存着精液…`);',
    tests: ['train-message'],
    must_mention: 'TFLAG:0-1 · 指令 32 的公共段输出',
  },
  {
    desc: 'M8138 A 射精链口分支：强制口交的失神条件 ≥ 2 抬到 ≥ 3',
    file: 'ere/system/train/train-message.js',
    find: '    if (tflag(899) >= 2) {',
    replace: '    if (tflag(899) >= 3) {',
    tests: ['train-message'],
    must_mention: 'TFLAG:0-2 · 指令 80 的公共段输出',
  },
  {
    desc: 'M8139 A 射精链口分支（大量）：123 支的第二行删',
    file: 'ere/system/train/train-message.js',
    find: "    if (heavy) {\n      era.print('从嘴里溢出来的精液、把阴茎和胸部都染成白色了…');\n    }",
    replace: '    // 变异：123 支的第二行删',
    tests: ['train-message'],
    must_mention: 'TFLAG:0-2 · 指令 123 的公共段输出',
  },
  {
    desc: 'M8140 A 射精链口分支：126 支主人扶她句的素质 122 改 121',
    file: 'ere/system/train/train-message.js',
    find: '    if (addicted && tal(era_flag.player, 122)) {',
    replace: '    if (addicted && !tal(era_flag.player, 122)) {',
    tests: ['train-message'],
    must_mention: 'TFLAG:0-1 · 指令 126 的公共段输出',
  },
  {
    desc: 'M8141 A 射精链手分支：初次精液经验条件 EXP:20 == 0 改 == 1',
    file: 'ere/system/train/train-message.js',
    find: '  if (exp(target, 20) === 0 && tflag(899) <= 1) {',
    replace: '  if (exp(target, 20) === 1 && tflag(899) <= 1) {',
    tests: ['train-message'],
    must_mention: 'TFLAG:1-1 · 指令 0 的公共段输出',
  },
  {
    desc: 'M8142 A 射精链足分支：轻蔑条件的爱与施虐两项从「且」改「或」',
    file: 'ere/system/train/train-message.js',
    find: '  if ((tal(target, 83) || abl(target, 20) > 2) && tal(target, 85) === 0) {',
    replace:
      '  if (tal(target, 83) || abl(target, 20) > 2 || tal(target, 85) === 0) {',
    tests: ['train-message'],
    must_mention: 'TFLAG:18-1 · 指令 0 的公共段输出',
  },
  {
    desc: 'M8143 A 射精链足分支（大量）：文案的「大量」删',
    file: 'ere/system/train/train-message.js',
    find: "    ? '看着你将大量热乎乎的精液射到她的脚上了…'",
    replace: "    ? '看着你将热乎乎的精液射到她的脚上了…'",
    tests: ['train-message'],
    must_mention: 'TFLAG:18-2 · 指令 0 的公共段输出',
  },
  {
    desc: 'M8144 A 放置 PLAY：目光档的 PALAMLV[5] 门降到 [4]',
    file: 'ere/system/train/train-message.js',
    find: "  if (palam(target, 5) >= PALAMLV[5]) {\n    line += '、用炽热地目光看向你';",
    replace:
      "  if (palam(target, 5) >= PALAMLV[4]) {\n    line += '、用炽热地目光看向你';",
    tests: ['train-message'],
    must_mention: '放置 PLAY（指令 55）：欲情四档逐档取件',
  },
  {
    desc: 'M8145 A 放置 PLAY：收尾的省略号删（行尾「……」）',
    file: 'ere/system/train/train-message.js',
    find: '  era.print(`${line}……`);',
    replace: '  era.print(line);',
    tests: ['train-message'],
    must_mention: '放置 PLAY（指令 55）：欲情四档逐档取件',
  },
  {
    desc: 'M8146 A 放置 PLAY：TEQUIP:21 条件删（未插道具也追加颤抖句）',
    file: 'ere/system/train/train-message.js',
    find: '  if (palam(target, 5) >= PALAMLV[3] && tq(target, 21)) {',
    replace: '  if (palam(target, 5) >= PALAMLV[3]) {',
    tests: ['train-message'],
    must_mention: '放置 PLAY（指令 55）：欲情四档逐档取件',
  },
  {
    desc: 'M8149 A 性交射精链：抽出/插着分界的 PALAMLV[4] 抬到 [5]',
    file: 'ere/system/train/train-message.js',
    find: '  if (palam(target, 5) < PALAMLV[4] || blood) {',
    replace: '  if (palam(target, 5) < PALAMLV[5] || blood) {',
    tests: ['train-message'],
    must_mention: 'TFLAG:2 == 1 · 插着 · 指令 0',
  },
  {
    desc: 'M8150 A 性交射精链：抽出分支的落红改写句改字',
    file: 'ere/system/train/train-message.js',
    find: '      blood ? `${text}渗出了处女的落红、混合着` : text;',
    replace: '      blood ? `${text}渗出了处女的落红、混杂着` : text;',
    tests: ['train-message'],
    must_mention: '抽出分支的落红改写',
  },
  {
    desc: 'M8151 A 性交射精链：乳内 1 分支的 SELECTCOM == 90 条件删',
    file: 'ere/system/train/train-message.js',
    find: '  if (level === 1 && milk_inside && selectcom === 90) {',
    replace: '  if (level === 1 && milk_inside) {',
    tests: ['train-message'],
    must_mention: '1 分支还要求指令 90',
  },
  {
    desc: 'M8152 A 性交射精链：乳内 2 分支的档位条件 2 改 3（大量乳内失守）',
    file: 'ere/system/train/train-message.js',
    find: '  if (level === 2 && milk_inside) {',
    replace: '  if (level === 3 && milk_inside) {',
    tests: ['train-message'],
    must_mention: '乳内射精（CFLAG:113）两支',
  },
  {
    desc: 'M8153 A 性交射精链：背后位支的收尾句「精液滴出来了」改成渗出',
    file: 'ere/system/train/train-message.js',
    find: "          : `${with_blood('阴茎拔出后、阴部处')}精液滴出来了…`,",
    replace: "          : `${with_blood('阴茎拔出后、阴部处')}精液渗出来了…`,",
    tests: ['train-message'],
    must_mention: 'TFLAG:2 == 1 · 抽出 · 指令 21',
  },
  {
    desc: 'M8157 A 性交射精链：余韵 3 档的文案改字（气息慌乱）',
    file: 'ere/system/train/train-message.js',
    find: '    era.print(`${name}气息慌乱、沉浸在绝顶高潮的余韵之中…`);',
    replace: '    era.print(`${name}气息紊乱、沉浸在绝顶高潮的余韵之中…`);',
    tests: ['train-message'],
    must_mention: 'ELSE 支：绝顶余韵的五档',
  },
  {
    desc: 'M8156 A 性交射精链：余韵「滴液」支丢掉未穿衣条件（CFLAG:40 位判）',
    file: 'ere/system/train/train-message.js',
    find: '  const dripping = tflag(19) && (tq(target, 11) || tflag(60)) && uncovered;',
    replace: '  const dripping = tflag(19) && (tq(target, 11) || tflag(60));',
    tests: ['train-message'],
    must_mention: 'ELSE 支：绝顶余韵的五档',
  },
  {
    desc: 'M8159 A 性交射精链：抽出分支的 TFLAG:31 归零删',
    file: 'ere/system/train/train-message.js',
    find: 'era_tflag.set(31, 0);\n    era_tflag.set(60, 0);',
    replace: '    era_tflag.set(60,  0); // 变异：TFLAG:31 不归零',
    tests: ['train-message'],
    must_mention: '抽出分支的落红改写',
  },
  {
    desc: 'M8160 A 性交射精链：大量抽出分支的 121 支文案丢「大量」',
    file: 'ere/system/train/train-message.js',
    find: '          ? `直接对${name}的子宫、注入了大量热乎乎的精液…`',
    replace: '          ? `直接对${name}的子宫、注入了热乎乎的精液…`',
    tests: ['train-message'],
    must_mention: 'TFLAG:2 == 2 · 抽出 · 指令 121',
  },
  {
    desc: 'M8161 A 失禁段：失神放尿的 TFLAG:29 ≥ 3 抬到 ≥ 4',
    file: 'ere/system/train/train-message.js',
    find: '  if (tflag(899) >= 2 && orgasms >= 3 && urine) {',
    replace: '  if (tflag(899) >= 2 && orgasms >= 4 && urine) {',
    tests: ['train-message'],
    must_mention: '失神放尿（899 ≥ 2 · 29 ≥ 3 · 利尿剂）',
  },
  {
    desc: 'M8162 A 失禁段：失神失禁的 TFLAG:29 ≥ 1 抬到 ≥ 2',
    file: 'ere/system/train/train-message.js',
    find: '  if (tflag(899) >= 2 && orgasms >= 1 && urine) {',
    replace: '  if (tflag(899) >= 2 && orgasms >= 2 && urine) {',
    tests: ['train-message'],
    must_mention: '失神失禁（899 ≥ 2 · 29 ≥ 1 · 漏尿癖）',
  },
  {
    desc: 'M8163 A 失禁段：尿布形式的 CFLAG:42 条件 69 改 68',
    file: 'ere/system/train/train-message.js',
    find: '  if (cflag42 === 69 && doll_bit && burst) {',
    replace: '  if (cflag42 === 68 && doll_bit && burst) {',
    tests: ['train-message'],
    must_mention: '尿布放尿（42 == 69',
  },
  {
    desc: 'M8164 A 失禁段：着ぐるみ形式的 CFLAG:42 条件 11 改 12',
    file: 'ere/system/train/train-message.js',
    find: '  if (cflag42 === 11 && doll_bit && leak) {',
    replace: '  if (cflag42 === 12 && doll_bit && leak) {',
    tests: ['train-message'],
    must_mention: '着ぐるみ失禁',
  },
  {
    desc: 'M8165 A 失禁段：着ぐるみ放尿的第二句改字',
    file: 'ere/system/train/train-message.js',
    find: '    era.print(`看来是太过兴奋、尿到${clothtype_special_text(target)}里去了…`);',
    replace:
      '    era.print(`看来是太过兴奋、尿在${clothtype_special_text(target)}里了…`);',
    tests: ['train-message'],
    must_mention: '着ぐるみ放尿',
  },
  {
    desc: 'M8166 A 失禁段：服形式的位条件 CFLAG:40 & 16 改 & 32',
    file: 'ere/system/train/train-message.js',
    find: '  if (cflag40 & CLOTH_BIT.TROUSERS && burst) {',
    replace: '  if (cflag40 & 32 && burst) {',
    tests: ['train-message'],
    must_mention: '服放尿（40 & 16',
  },
  {
    desc: 'M8167 A 失禁段：内裤失禁的收尾句改字（水迹 → 尿迹）',
    file: 'ere/system/train/train-message.js',
    find: '    era.print(`${name}的内裤冒起了热气、有黄色水迹在扩散………`);',
    replace: '    era.print(`${name}的内裤冒起了热气、有黄色尿迹在扩散………`);',
    tests: ['train-message'],
    must_mention: '内裤失禁',
  },
  {
    desc: 'M8168 A 失禁段：裸身 29 ≥ 7 · 痉挛改成抽搐（三态各一支）',
    file: 'ere/system/train/train-message.js',
    find: '    era.print(`痉挛中的${name}喷泉一样喷尿出来了…`);',
    replace: '    era.print(`抽搐中的${name}喷泉一样喷尿出来了…`);',
    tests: ['train-message'],
    must_mention: '裸身 29 ≥ 7 · 只利尿剂',
  },
  {
    desc: 'M8169 A 失禁段：裸身 29 ≥ 3 · 只利尿剂支的「震颤抖中」改字',
    file: 'ere/system/train/train-message.js',
    find: '    era.print(`震颤抖中的${name}不断滴尿、形成了个小水坑…`);',
    replace: '    era.print(`颤抖中的${name}不断滴尿、形成了个小水坑…`);',
    tests: ['train-message'],
    must_mention: '裸身 29 ≥ 3 · 只利尿剂',
  },
  {
    desc: 'M8170 A 失禁段：裸身 29 ≥ 5 · 只漏尿癖支的水坑句改字',
    file: 'ere/system/train/train-message.js',
    find: '    era.print(`筋疲力尽的${name}不断滴尿、形成了个小水坑…`);',
    replace: '    era.print(`筋疲力尽的${name}不断滴尿、积成了个小水坑…`);',
    tests: ['train-message'],
    must_mention: '裸身 29 ≥ 5 · 只漏尿癖',
  },
  {
    desc: 'M8171 A 处女丧失段：触手夺处的旗标值 1 改 2',
    file: 'ere/system/train/train-message.js',
    find: '  if (tflag(15) === 1 && virgin) {',
    replace: '  if (tflag(15) === 2 && virgin) {',
    tests: ['train-message'],
    must_mention: '触手夺处（TFLAG:15 == 1）',
  },
  {
    desc: 'M8172 A 处女丧失段：无射精夺处丢掉「触手未登场」条件',
    file: 'ere/system/train/train-message.js',
    find: '  if (tflag(2) === 0 && tflag(15) === 0 && virgin) {',
    replace: '  if (tflag(2) === 0 && virgin) {',
    tests: ['train-message'],
    must_mention: '触手夺处（TFLAG:15 == 1）',
  },
  {
    desc: 'M8173 A 处女丧失段：近亲称谓的主人性别两项对调',
    file: 'ere/system/train/train-message.js',
    find: '    const kin = tal(era_flag.player, 122) ? titles[0] : titles[1];',
    replace:
      '    const kin = tal(era_flag.player, 122) ? titles[1] : titles[0];',
    tests: ['train-message'],
    must_mention: '近亲夺处十支',
  },
  {
    desc: 'M8174 A 处女丧失段：近亲表的表亲档 6 改 5',
    file: 'ere/system/train/train-message.js',
    find: "  6: ['表弟', '表妹'],",
    replace: "  5: ['表弟', '表妹'],",
    tests: ['train-message'],
    must_mention: '近亲夺处十支',
  },
  {
    desc: 'M8175 A 处女丧失段：近亲链丢掉「野狗未登场」门',
    file: 'ere/system/train/train-message.js',
    find: '    tq(target, 89) === 0 &&\n    tq(target, 90) === 0 &&',
    replace: '    tq(target, 90) === 0 &&',
    tests: ['train-message'],
    must_mention: '近亲链的四道门',
  },
  {
    desc: 'M8176 A 处女丧失段：野狗句的收尾改字',
    file: 'ere/system/train/train-message.js',
    find: '    era.print(`${name}把处女奉献给野狗了。`);',
    replace: '    era.print(`${name}把处女献给野狗了。`);',
    tests: ['train-message'],
    must_mention: '野狗夺处',
  },
  {
    desc: 'M8177 A 口交清洁段：双人口交支的助手射精旗标 6 改 5',
    file: 'ere/system/train/train-message.js',
    find: '  if (tflag(0) && tflag(6)) {',
    replace: '  if (tflag(0) && tflag(5)) {',
    tests: ['train-message'],
    must_mention: '双人口交支与普通支的四档拼法',
  },
  {
    desc: 'M8178 A 口交清洁段：顺从门槛 ABL:10 ≥ 3 抬到 ≥ 4',
    file: 'ere/system/train/train-message.js',
    find: '    if (abl(target, 10) >= 3) {',
    replace: '    if (abl(target, 10) >= 4) {',
    tests: ['train-message'],
    must_mention: '双人口交支与普通支的四档拼法',
  },
  {
    desc: 'M8179 A 口交清洁段：「助手和」的档界 ≥ 2 抬到 ≥ 3',
    file: 'ere/system/train/train-message.js',
    find: '    if (fellatio >= 2) {',
    replace: '    if (fellatio >= 3) {',
    tests: ['train-message'],
    must_mention: '双人口交支与普通支的四档拼法',
  },
  {
    desc: 'M8180 A 口交清洁段：收尾句的旗标 3 改 2',
    file: 'ere/system/train/train-message.js',
    find: '  if (fellatio === 3) {',
    replace: '  if (fellatio === 2) {',
    tests: ['train-message'],
    must_mention: '双人口交支与普通支的四档拼法',
  },
  {
    desc: 'M8181 A 绝顶子链：逆肛交大量支的「大量」删',
    file: 'ere/system/train/train-message.js',
    find: "            ? '阴茎从肛门里拔出后、大量漏出来的精液沿着股沟向下流…'",
    replace: "            ? '阴茎从肛门里拔出后、漏出来的精液沿着股沟向下流…'",
    tests: ['train-message'],
    must_mention: '逆强奸/逆肛交/口交',
  },
  {
    desc: 'M8182 A 绝顶子链：24 支的落红前缀删',
    file: 'ere/system/train/train-message.js',
    find: "`阴茎拔出后、阴部处${blood ? '渗出了处女的落红、混合着' : ''}${ejaculates === 2 ? '大量的' : ''}精液渗出来了…`",
    replace:
      "`阴茎拔出后、阴部处${ejaculates === 2 ? '大量的' : ''}精液渗出来了…`",
    tests: ['train-message'],
    must_mention: '逆强奸/逆肛交/口交',
  },
  {
    desc: 'M8183 A 绝顶子链：整支的 TFLAG:10 ≥ 1 门抬到 ≥ 2',
    file: 'ere/system/train/train-message.js',
    find: '    if (ejaculates >= 1) {',
    replace: '    if (ejaculates >= 2) {',
    tests: ['train-message'],
    must_mention: '逆强奸/逆肛交/口交',
  },
  {
    desc: 'M8184 A 射精链手分支：初次精液经验的失神条件 <= 1 收窄成 < 1',
    file: 'ere/system/train/train-message.js',
    find: '  if (exp(target, 20) === 0 && tflag(899) <= 1) {',
    replace: '  if (exp(target, 20) === 0 && tflag(899) < 1) {',
    tests: ['train-message'],
    must_mention: 'TFLAG:1-1 · 指令 0 的公共段输出',
  },
  {
    desc: 'M9589 TARGET_EJAC_CHECK 早退检查的 TALENT:122 条件删（只剩 121）',
    file: 'ere/system/train/source-check.js',
    find: `function target_ejac_check() {
  if (!tal(121) && !tal(122)) {
    return;
  }`,
    replace: `function target_ejac_check() {
  if (!tal(121)) {
    return; // 变异：TALENT:122 条件删
  }`,
    tests: ['source-check'],
    must_mention: '检查（TALENT:121/122 均 0）',
  },
  {
    desc: 'M9590 TARGET_EJAC_CHECK 未熟随机修正 tal(135) 条件焊死为恒假',
    file: 'ere/system/train/source-check.js',
    find: `  const is_mijyuku = !!tal(135);
  const mijyuku = is_mijyuku ? default_rand(700) - default_rand(800) + 400 : 0;`,
    replace: `  const is_mijyuku = false; // 变异：tal(135) 焊死为恒假
  const mijyuku = is_mijyuku ? default_rand(700) - default_rand(800) + 400 : 0;`,
    tests: ['source-check'],
    must_mention: '未熟（TALENT:135）BASE:2 < 2000',
  },
  {
    desc: 'M9591 TARGET_EJAC_CHECK 克制系数 idiv(local,2) 删',
    file: 'ere/system/train/source-check.js',
    find: `  const mijyuku_kenkai = EraChara.get(cid).base.get(2); // BASE:2 早期快照，用于未熟钳制判定

  let local = up(0) + up(1) + up(2) + up(14);
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }
  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }`,
    replace: `  const mijyuku_kenkai = EraChara.get(cid).base.get(2); // BASE:2 早期快照，用于未熟钳制判定

  let local = up(0) + up(1) + up(2) + up(14);
  if (tal(20)) {
    // 变异：克制折减删
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }
  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }`,
    tests: ['source-check'],
    must_mention: '克制/接受快感/淫乱化/否定快感/媚药/利尿剂/安全套',
  },
  {
    desc: 'M9592 TARGET_EJAC_CHECK 接受快感系数 1.2 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `  const mijyuku_kenkai = EraChara.get(cid).base.get(2); // BASE:2 早期快照，用于未熟钳制判定

  let local = up(0) + up(1) + up(2) + up(14);
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }`,
    replace: `  const mijyuku_kenkai = EraChara.get(cid).base.get(2); // BASE:2 早期快照，用于未熟钳制判定

  let local = up(0) + up(1) + up(2) + up(14);
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感（变异：系数错改 1.0）
    local = times(local, 1.0);
  }`,
    tests: ['source-check'],
    must_mention: '克制/接受快感/淫乱化/否定快感/媚药/利尿剂/安全套',
  },
  {
    desc: 'M9593 TARGET_EJAC_CHECK 淫乱化系数 1.1 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `  const mijyuku_kenkai = EraChara.get(cid).base.get(2); // BASE:2 早期快照，用于未熟钳制判定

  let local = up(0) + up(1) + up(2) + up(14);
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }`,
    replace: `  const mijyuku_kenkai = EraChara.get(cid).base.get(2); // BASE:2 早期快照，用于未熟钳制判定

  let local = up(0) + up(1) + up(2) + up(14);
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化（变异：系数错改 1.0）
    local = times(local, 1.0);
  }`,
    tests: ['source-check'],
    must_mention: '克制/接受快感/淫乱化/否定快感/媚药/利尿剂/安全套',
  },
  {
    desc: 'M9594 TARGET_EJAC_CHECK 否定快感系数 0.8 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `  const mijyuku_kenkai = EraChara.get(cid).base.get(2); // BASE:2 早期快照，用于未熟钳制判定

  let local = up(0) + up(1) + up(2) + up(14);
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }
  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }`,
    replace: `  const mijyuku_kenkai = EraChara.get(cid).base.get(2); // BASE:2 早期快照，用于未熟钳制判定

  let local = up(0) + up(1) + up(2) + up(14);
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }
  if (tal(71)) {
    // 否定快感（变异：系数错改 1.0）
    local = times(local, 1.0);
  }`,
    tests: ['source-check'],
    must_mention: '克制/接受快感/淫乱化/否定快感/媚药/利尿剂/安全套',
  },
  {
    desc: 'M9595 TARGET_EJAC_CHECK 媚药系数 *2 错改 *1',
    file: 'ere/system/train/source-check.js',
    find: `  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }
  if (EraChara.get(cid).tequip.get(22)) {
    // 利尿剂
    local = idiv(local, 2);
  }
  if (EraChara.get(cid).tequip.get(37)) {`,
    replace: `  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药（变异：系数错改 *1）
    local *= 1;
  }
  if (EraChara.get(cid).tequip.get(22)) {
    // 利尿剂
    local = idiv(local, 2);
  }
  if (EraChara.get(cid).tequip.get(37)) {`,
    tests: ['source-check'],
    must_mention: '克制/接受快感/淫乱化/否定快感/媚药/利尿剂/安全套',
  },
  {
    desc: 'M9596 TARGET_EJAC_CHECK 利尿剂折减删',
    file: 'ere/system/train/source-check.js',
    find: `  if (EraChara.get(cid).tequip.get(22)) {
    // 利尿剂
    local = idiv(local, 2);
  }
  if (EraChara.get(cid).tequip.get(37)) {
    // 调教对象安全套装着
    local = idiv(local, 2);
  }`,
    replace: `  if (EraChara.get(cid).tequip.get(22)) {
    // 变异：利尿剂折减删
  }
  if (EraChara.get(cid).tequip.get(37)) {
    // 调教对象安全套装着
    local = idiv(local, 2);
  }`,
    tests: ['source-check'],
    must_mention: '克制/接受快感/淫乱化/否定快感/媚药/利尿剂/安全套',
  },
  {
    desc: 'M9597 TARGET_EJAC_CHECK 安全套折减删',
    file: 'ere/system/train/source-check.js',
    find: `  if (EraChara.get(cid).tequip.get(37)) {
    // 调教对象安全套装着
    local = idiv(local, 2);
  }
  if (is_mijyuku) {
    local -= mijyuku;
  }`,
    replace: `  if (EraChara.get(cid).tequip.get(37)) {
    // 变异：安全套折减删
  }
  if (is_mijyuku) {
    local -= mijyuku;
  }`,
    tests: ['source-check'],
    must_mention: '克制/接受快感/淫乱化/否定快感/媚药/利尿剂/安全套',
  },
  {
    desc: 'M9599 TARGET_EJAC_CHECK 大量射精档 EXPLV 最低档条件删',
    file: 'ere/system/train/source-check.js',
    find: `  const grade = settle_ejaculation_gauge(cid, total - mijyuku_kenkai);
  if (grade === 0) {
    return;
  }

  const callname = EraChara.get(cid).name ?? '';
  const exp3 = EraChara.get(cid).exp.get(3);
  if (grade === 2) {
    add_lose(0, 20);
    add_lose(1, 100);
    if (exp3 < EXPLV[1]) {`,
    replace: `  const grade = settle_ejaculation_gauge(cid, total - mijyuku_kenkai);
  if (grade === 0) {
    return;
  }

  const callname = EraChara.get(cid).name ?? '';
  const exp3 = EraChara.get(cid).exp.get(3);
  if (grade === 2) {
    add_lose(0, 20);
    add_lose(1, 100);
    if (false) {
      // 变异：EXPLV[1] 条件删`,
    tests: ['source-check'],
    must_mention: '大量射精档（BASE:2 > EJAC*2）',
  },
  {
    desc: 'M9600 TARGET_EJAC_CHECK 异常经验条件的 TALENT:122 条件删',
    file: 'ere/system/train/source-check.js',
    find: `era.print(\`\${callname}大量射精\`);
    era.print('精液经验+1');
    era.print('射精经验+2');
    if (exp3 === 0 && !tal(122)) {
      EraChara.get(cid).exp.set(50, EraChara.get(cid).exp.get(50) + 1);
      era.print('异常经验+1');
    }`,
    replace: `    era.print(\`\${callname}大量射精\`);
    era.print('精液经验+1');
    era.print('射精经验+2');
    if (exp3 === 0) {
      // 变异：!tal(122) 条件删
      EraChara.get(cid).exp.set(50, EraChara.get(cid).exp.get(50) +  1);
      era.print('异常经验+1');
    }`,
    tests: ['source-check'],
    must_mention: '大量射精档 + 男人 → 不加异常经验',
  },
  {
    desc: 'M9601 TARGET_EJAC_CHECK 未熟体力上限下限 600 钳制删',
    file: 'ere/system/train/source-check.js',
    find: `if (EraChara.get(cid).maxbase.get(0) < 600) {
        EraChara.get(cid).maxbase.set(0, 600);
      }
      if (EraChara.get(cid).maxbase.get(1) < 100) {
        EraChara.get(cid).maxbase.set(1, 100);
      }`,
    replace: `      // 变异：体力上限下限 600 钳制删
      if (EraChara.get(cid).maxbase.get(1) < 100) {
        EraChara.get(cid).maxbase.set(1,  100);
      }`,
    tests: ['source-check'],
    must_mention: '钳制下限 600/100',
  },
  {
    desc: 'M9602 TARGET_EJAC_CHECK 大量射精档阴茎污渍位 4 错改 8',
    file: 'ere/system/train/source-check.js',
    find: `EraChara.get(cid).stain.set(2, EraChara.get(cid).stain.get(2) | 4);

    era_tflag.set(10, 2);`,
    replace: `    EraChara.get(cid).stain.set(2, EraChara.get(cid).stain.get(2) |  8); // 变异：位 4 错改 8

    era_tflag.set(10,  2);`,
    tests: ['source-check'],
    must_mention: '扶她非男人 → 异常经验+1',
  },
  {
    desc: 'M9603 TARGET_WORMBABY_CHECK 早退检查的 TALENT:191 条件删（只剩 190）',
    file: 'ere/system/train/source-check.js',
    find: `async function target_wormbaby_check() {
  if (!tal(190) && !tal(191)) {
    return;
  }`,
    replace: `async function target_wormbaby_check() {
  if (!tal(190)) {
    return; // 变异：TALENT:191 条件删
  }`,
    tests: ['source-check'],
    must_mention: '检查（TALENT:190/191 均 0）',
  },
  {
    desc: 'M9604 TARGET_WORMBABY_CHECK 大量出产档阈值 25000 错改 30000',
    file: 'ere/system/train/source-check.js',
    find: `  let grade;
  if (local > 25000) {
    grade = 2;
  } else if (local > 10000) {`,
    replace: `  let grade;
  if (local > 30000) {
    // 变异：大量出产阈值错改为 30000
    grade = 2;
  } else if (local > 10000) {`,
    tests: ['source-check'],
    must_mention: '大量出产档（LOCAL > 25000）',
  },
  {
    desc: 'M9605 TARGET_WORMBABY_CHECK 普通出产档阈值 10000 错改 20000',
    file: 'ere/system/train/source-check.js',
    find: `  if (local > 25000) {
    grade = 2;
  } else if (local > 10000) {
    grade = 1;
  } else {
    grade = 0;
  }`,
    replace: `  if (local > 25000) {
    grade = 2;
  } else if (local > 20000) {
    // 变异：普通出产阈值错改为 20000
    grade = 1;
  } else {
    grade = 0;
  }`,
    tests: ['source-check'],
    must_mention: '普通出产档（10000 < LOCAL ≤ 25000）',
  },
  {
    desc: 'M9606 TARGET_WORMBABY_CHECK 克制系数 idiv(local,2) 删',
    file: 'ere/system/train/source-check.js',
    find: `  let local = up(0) + up(1) + up(2) + up(14);
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }
  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }

  let grade;
  if (local > 25000) {`,
    replace: `  let local = up(0) + up(1) + up(2) + up(14);
  if (tal(20)) {
    // 变异：克制折减删
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }
  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }

  let grade;
  if (local > 25000) {`,
    tests: ['source-check'],
    must_mention: '克制/接受快感/淫乱化/否定快感/媚药',
  },
  {
    desc: 'M9607 TARGET_WORMBABY_CHECK 接受快感系数 1.2 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }
  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }

  let grade;
  if (local > 25000) {`,
    replace: `  if (tal(70)) {
    // 接受快感（变异：系数错改 1.0）
    local = times(local, 1.0);
  }
  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }
  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }

  let grade;
  if (local > 25000) {`,
    tests: ['source-check'],
    must_mention: '克制/接受快感/淫乱化/否定快感/媚药',
  },
  {
    desc: 'M9608 TARGET_WORMBABY_CHECK 淫乱化系数 1.1 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }
  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }

  let grade;
  if (local > 25000) {`,
    replace: `  if (tal(76)) {
    // 淫乱化（变异：系数错改 1.0）
    local = times(local, 1.0);
  }
  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }

  let grade;
  if (local > 25000) {`,
    tests: ['source-check'],
    must_mention: '克制/接受快感/淫乱化/否定快感/媚药',
  },
  {
    desc: 'M9609 TARGET_WORMBABY_CHECK 否定快感系数 0.8 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }

  let grade;
  if (local > 25000) {`,
    replace: `  if (tal(71)) {
    // 否定快感（变异：系数错改 1.0）
    local = times(local, 1.0);
  }
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }

  let grade;
  if (local > 25000) {`,
    tests: ['source-check'],
    must_mention: '克制/接受快感/淫乱化/否定快感/媚药',
  },
  {
    desc: 'M9610 TARGET_WORMBABY_CHECK 媚药系数 *2 错改 *1',
    file: 'ere/system/train/source-check.js',
    find: `  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }

  let grade;
  if (local > 25000) {`,
    replace: `  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药（变异：系数错改 *1）
    local *= 1;
  }

  let grade;
  if (local > 25000) {`,
    tests: ['source-check'],
    must_mention: '克制/接受快感/淫乱化/否定快感/媚药',
  },
  {
    desc: 'M9611 TARGET_WORMBABY_CHECK 输出部位文案 both 分支条件删',
    file: 'ere/system/train/source-check.js',
    find: `  const site = tal(190) && tal(191) ? '膣内和直肠' : tal(190) ? '膣内' : '直肠';`,
    replace: `  const site = tal(190) ? '膣内' : '直肠'; // 变异：both 分支条件删`,
    tests: ['source-check'],
    must_mention: '私处+直肠同时产卵',
  },
  {
    desc: 'M9612 TARGET_WORMBABY_CHECK 大量出产档 EXPLV 最低档条件删',
    file: 'ere/system/train/source-check.js',
    find: `  if (grade === 2) {
    add_lose(0, 20);
    add_lose(1, 100);
    if (exp3 < EXPLV[1]) {
      set_src(12, src(12) + 20000);
      set_src(13, src(13) + 10000);
    } else if (exp3 < EXPLV[2]) {
      set_src(12, src(12) + 10000);
      set_src(13, src(13) + 8000);
    } else if (exp3 < EXPLV[3]) {
      set_src(12, src(12) + 7000);
      set_src(13, src(13) + 6000);
    } else if (exp3 < EXPLV[4]) {
      set_src(12, src(12) + 5000);
      set_src(13, src(13) + 4000);
    } else if (exp3 < EXPLV[5]) {
      set_src(12, src(12) + 3000);
      set_src(13, src(13) + 2000);
    } else {
      set_src(12, src(12) + 1800);
      set_src(13, src(13) + 1200);
    }

    era.print(\`\${callname}的\`);
    await era.printAndWait(\`\${site}排出了大量的蠕虫幼虫\`);`,
    replace: `  if (grade === 2) {
    add_lose(0, 20);
    add_lose(1, 100);
    if (false) {
      // 变异：EXPLV[1] 条件删
      set_src(12, src(12) + 20000);
      set_src(13, src(13) + 10000);
    } else if (exp3 < EXPLV[2]) {
      set_src(12, src(12) + 10000);
      set_src(13, src(13) + 8000);
    } else if (exp3 < EXPLV[3]) {
      set_src(12, src(12) + 7000);
      set_src(13, src(13) + 6000);
    } else if (exp3 < EXPLV[4]) {
      set_src(12, src(12) + 5000);
      set_src(13, src(13) + 4000);
    } else if (exp3 < EXPLV[5]) {
      set_src(12, src(12) + 3000);
      set_src(13, src(13) + 2000);
    } else {
      set_src(12, src(12) + 1800);
      set_src(13, src(13) + 1200);
    }

    era.print(\`\${callname}的\`);
    await era.printAndWait(\`\${site}排出了大量的蠕虫幼虫\`);`,
    tests: ['source-check'],
    must_mention: '大量出产档（LOCAL > 25000）',
  },
  {
    desc: 'M9613 TARGET_WORMBABY_CHECK 大量出产档生育经验 +=2 错改 +=1',
    file: 'ere/system/train/source-check.js',
    find: `era.print(\`\${callname}的\`);
    await era.printAndWait(\`\${site}排出了大量的蠕虫幼虫\`);
    era.print('生育经验+2');
    EraChara.get(cid).exp.set(60, EraChara.get(cid).exp.get(60) + 2);`,
    replace: `    era.print(\`\${callname}的\`);
    await era.printAndWait(\`\${site}排出了大量的蠕虫幼虫\`);
    era.print('生育经验+2');
    EraChara.get(cid).exp.set(60, EraChara.get(cid).exp.get(60) +  1); // 变异：+=2 错改 +=1`,
    tests: ['source-check'],
    must_mention: '大量出产档（LOCAL > 25000）',
  },
  {
    desc: 'M9614 TARGET_WORMBABY_CHECK TFLAG:120/121 双写的 both 分支条件删',
    file: 'ere/system/train/source-check.js',
    find: `if (tal(190) && tal(191)) {
    era_tflag.set(120, grade);
    era_tflag.set(121, grade);
  } else if (tal(190)) {
    era_tflag.set(120, grade);
  } else {
    era_tflag.set(121, grade);
  }`,
    replace: `  if (tal(190)) {
    // 变异：both 分支条件删，TALENT:191 单独分支不再写 A 虫产卵
    era_tflag.set(120,  grade);
  } else {
    era_tflag.set(121,  grade);
  }`,
    tests: ['source-check'],
    must_mention: '私处+直肠同时产卵',
  },
  {
    desc: 'M9615 PISSING_ECST_CHECK 检查 grade===0 早退条件改错（漏尿经验恒记 0 档）',
    file: 'ere/system/train/source-check.js',
    find: `  } else if ((t29 >= 3 && tal57) || (t29 >= 1 && tequip22)) {
    grade = 1;
  }
  if (grade === 0) {
    return;
  }`,
    replace: `  } else if ((t29 >= 3 && tal57) || (t29 >= 1 && tequip22)) {
    grade = 1;
  }
  if (grade < 0) {
    // 变异：grade===0 早退条件改为恒假（grade 从不为负）
    return;
  }`,
    tests: ['source-check'],
    must_mention: '检查（TFLAG:29=0）',
  },
  {
    desc: 'M9616 PISSING_ECST_CHECK grade5 的 TALENT:57 条件删',
    file: 'ere/system/train/source-check.js',
    find: `  let grade = 0;
  if (t29 >= 7 && tequip22 && tal57) {
    grade = 5;
  } else if ((t29 >= 7 && tequip22) || (t29 >= 5 && tequip22 && tal57)) {`,
    replace: `  let grade = 0;
  if (t29 >= 7 && tequip22) {
    // 变异：TALENT:57 条件删，grade5 与 grade4 分支重叠
    grade = 5;
  } else if ((t29 >= 7 && tequip22) || (t29 >= 5 && tequip22 && tal57)) {`,
    tests: ['source-check'],
    must_mention: '五档级联按条件优先级依次命中',
  },
  {
    desc: 'M9617 PISSING_ECST_CHECK grade4 的 TFLAG:29≥7 门槛错改 ≥10',
    file: 'ere/system/train/source-check.js',
    find: `  } else if ((t29 >= 7 && tequip22) || (t29 >= 5 && tequip22 && tal57)) {
    grade = 4;
  } else if (
    (t29 >= 7 && tal57) ||`,
    replace: `  } else if ((t29 >= 10 && tequip22) || (t29 >= 5 && tequip22 && tal57)) {
    // 变异：门槛 ≥7 错改 ≥10
    grade = 4;
  } else if (
    (t29 >= 7 && tal57) ||`,
    tests: ['source-check'],
    must_mention: '五档级联按条件优先级依次命中',
  },
  {
    desc: 'M9618 PISSING_ECST_CHECK grade3 的 (t29≥7&&tal57) 分支删',
    file: 'ere/system/train/source-check.js',
    find: `  } else if (
    (t29 >= 7 && tal57) ||
    (t29 >= 5 && tequip22) ||
    (t29 >= 3 && tequip22 && tal57)
  ) {
    grade = 3;`,
    replace: `  } else if (
    (t29 >= 5 && tequip22) ||
    (t29 >= 3 && tequip22 && tal57)
  ) {
    // 变异：(t29≥7&&tal57) 分支删
    grade = 3;`,
    tests: ['source-check'],
    must_mention: '五档级联按条件优先级依次命中',
  },
  {
    desc: 'M9619 PISSING_ECST_CHECK grade2 的 (t29≥3&&tequip22) 分支删',
    file: 'ere/system/train/source-check.js',
    find: `  } else if (
    (t29 >= 5 && tal57) ||
    (t29 >= 3 && tequip22) ||
    (t29 >= 1 && tequip22 && tal57)
  ) {
    grade = 2;`,
    replace: `  } else if (
    (t29 >= 5 && tal57) ||
    (t29 >= 1 && tequip22 && tal57)
  ) {
    // 变异：(t29≥3&&tequip22) 分支删
    grade = 2;`,
    tests: ['source-check'],
    must_mention: '五档级联按条件优先级依次命中',
  },
  {
    desc: 'M9620 PISSING_ECST_CHECK grade1 的 (t29≥3&&tal57) 分支删',
    file: 'ere/system/train/source-check.js',
    find: `  } else if ((t29 >= 3 && tal57) || (t29 >= 1 && tequip22)) {
    grade = 1;
  }
  if (grade === 0) {
    return;
  }`,
    replace: `  } else if (t29 >= 1 && tequip22) {
    // 变异：(t29≥3&&tal57) 分支删
    grade = 1;
  }
  if (grade === 0) {
    return;
  }`,
    tests: ['source-check'],
    must_mention: '五档级联按条件优先级依次命中',
  },
  {
    desc: 'M9621 PISSING_ECST_CHECK 放尿经验累加 +=grade 错改固定 +=1',
    file: 'ere/system/train/source-check.js',
    find: `era.print(\`放尿经验+\${grade}\`);
  EraChara.get(cid).exp.set(31, EraChara.get(cid).exp.get(31) + grade);`,
    replace: `  era.print(\`放尿经验+\${grade}\`);
  EraChara.get(cid).exp.set(31, EraChara.get(cid).exp.get(31) +  1); // 变异：+=grade 错改固定 +=1`,
    tests: ['source-check'],
    must_mention: '五档级联按条件优先级依次命中',
  },
  {
    desc: 'M9622 PISSING_ECST_CHECK TEQUIP:22 清零规则 grade≥3 门槛错改 ≥4',
    file: 'ere/system/train/source-check.js',
    find: `if (grade >= 3 || (grade === 2 && !tal57)) {
    EraChara.get(cid).tequip.set(22, 0);
  }`,
    replace: `  if (grade >= 4 || (grade === 2 && !tal57)) {
    // 变异：grade≥3 门槛错改 ≥4
    EraChara.get(cid).tequip.set(22,  0);
  }`,
    tests: ['source-check'],
    must_mention: 'TEQUIP:22 清零规则',
  },
  {
    desc: 'M9623 PISSING_ECST_CHECK TEQUIP:22 清零规则 grade===2 分支的 !TALENT:57 条件删',
    file: 'ere/system/train/source-check.js',
    find: `if (grade >= 3 || (grade === 2 && !tal57)) {
    EraChara.get(cid).tequip.set(22, 0);
  }
  EraChara.get(cid).stain.set(2, EraChara.get(cid).stain.get(2) | 32);`,
    replace: `  if (grade >= 3 || grade === 2) {
    // 变异：!TALENT:57 条件删
    EraChara.get(cid).tequip.set(22,  0);
  }
  EraChara.get(cid).stain.set(2, EraChara.get(cid).stain.get(2) |  32);`,
    tests: ['source-check'],
    must_mention: 'TEQUIP:22 清零规则',
  },
  {
    desc: 'M9624 PISSING_ECST_CHECK 阴茎污渍位 32 错改 16',
    file: 'ere/system/train/source-check.js',
    find: `EraChara.get(cid).stain.set(2, EraChara.get(cid).stain.get(2) | 32);
  EraChara.get(cid).stain.set(3, EraChara.get(cid).stain.get(3) | 32);
  if (grade >= 2) {
    await soiling_cloth_no1(cid);
  }`,
    replace: `  EraChara.get(cid).stain.set(2, EraChara.get(cid).stain.get(2) |  16); // 变异：位 32 错改 16
  EraChara.get(cid).stain.set(3, EraChara.get(cid).stain.get(3) |  32);
  if (grade >= 2) {
    await soiling_cloth_no1(cid);
  }`,
    tests: ['source-check'],
    must_mention: 'STAIN:2/3 弄脏标记（阴茎/阴道污渍位 32）',
  },
  {
    desc: 'M9625 PISSING_ECST_CHECK 阴道污渍位 32 错改 16',
    file: 'ere/system/train/source-check.js',
    find: `EraChara.get(cid).stain.set(2, EraChara.get(cid).stain.get(2) | 32);
  EraChara.get(cid).stain.set(3, EraChara.get(cid).stain.get(3) | 32);
  if (grade >= 2) {
    await soiling_cloth_no1(cid);
  }
}

// exp_got_check`,
    replace: `  EraChara.get(cid).stain.set(2, EraChara.get(cid).stain.get(2) |  32);
  EraChara.get(cid).stain.set(3, EraChara.get(cid).stain.get(3) |  16); // 变异：位 32 错改 16
  if (grade >= 2) {
    await soiling_cloth_no1(cid);
  }
}

// exp_got_check`,
    tests: ['source-check'],
    must_mention: 'STAIN:2/3 弄脏标记（阴茎/阴道污渍位 32）',
  },
  {
    desc: 'M9626 PISSING_ECST_CHECK STAIN 弄脏两行被误套上 grade≥2 条件（1 档不该受限）',
    file: 'ere/system/train/source-check.js',
    find: `EraChara.get(cid).stain.set(2, EraChara.get(cid).stain.get(2) | 32);
  EraChara.get(cid).stain.set(3, EraChara.get(cid).stain.get(3) | 32);
  if (grade >= 2) {
    await soiling_cloth_no1(cid);
  }
}`,
    replace: `  if (grade >= 2) {
    // 变异：STAIN 弄脏两行误套上 grade≥2 条件，1 档不再弄脏
    EraChara.get(cid).stain.set(2, EraChara.get(cid).stain.get(2) |  32);
    EraChara.get(cid).stain.set(3, EraChara.get(cid).stain.get(3) |  32);
    await soiling_cloth_no1(cid);
  }
}`,
    tests: ['source-check'],
    must_mention: 'STAIN:2/3 弄脏标记（阴茎/阴道污渍位 32）',
  },
  {
    desc: 'M9627 EXP_GOT_CHECK 段 1 的 UP:7<100 强制归零条件删',
    file: 'ere/system/train/source-check.js',
    find: `    let local = up(0) + up(1) + up(2) + up(14);
    const up7 = up(7);
    if (up7 < 100) {
      local = 0;
    } else if (up7 < 300) {`,
    replace: `    let local = up(0) + up(1) + up(2) + up(14);
    const up7 = up(7);
    if (false) {
      // 变异：UP:7<100 强制归零条件删
      local = 0;
    } else if (up7 < 300) {`,
    tests: ['source-check'],
    must_mention: '检查（TFLAG:100=0）与 UP:7<100 强制 LOCAL=0',
  },
  {
    desc: 'M9628 EXP_GOT_CHECK 段 1 的 TFLAG:100 检查条件删',
    file: 'ere/system/train/source-check.js',
    find: `    if (tflag(100)) {
      let grade = 0;
      if (local >= 12000) {
        grade = 16;
        set_up(11, times(up(11), 0.65));
        set_up(12, times(up(12), 0.3));`,
    replace: `    if (true) {
      // 变异：TFLAG:100 检查条件删
      let grade = 0;
      if (local >= 12000) {
        grade = 16;
        set_up(11, times(up(11), 0.65));
        set_up(12, times(up(12), 0.3));`,
    tests: ['source-check'],
    must_mention: '检查（TFLAG:100=0）与 UP:7<100 强制 LOCAL=0',
  },
  {
    desc: 'M9629 EXP_GOT_CHECK 段 1 最低档阈值 1000 错改 2500',
    file: 'ere/system/train/source-check.js',
    find: `      } else if (local >= 2000) {
        grade = 2;
        set_up(11, times(up(11), 0.85));
        set_up(12, times(up(12), 0.7));
      } else if (local >= 1000) {
        grade = 1;
        set_up(11, times(up(11), 0.9));
        set_up(12, times(up(12), 0.8));
      }
      if (EraChara.get(cid).tequip.get(88) && grade) {`,
    replace: `      } else if (local >= 2000) {
        grade = 2;
        set_up(11, times(up(11), 0.85));
        set_up(12, times(up(12), 0.7));
      } else if (local >= 2500) {
        // 变异：最低档阈值 1000 错改 2500
        grade = 1;
        set_up(11, times(up(11), 0.9));
        set_up(12, times(up(12), 0.8));
      }
      if (EraChara.get(cid).tequip.get(88) && grade) {`,
    tests: ['source-check'],
    must_mention: '最低/最高档级联，UP:11/UP:12 各自折减',
  },
  {
    desc: 'M9630 EXP_GOT_CHECK 段 1 最高档 UP:11 折减系数 0.65 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `      if (local >= 12000) {
        grade = 16;
        set_up(11, times(up(11), 0.65));
        set_up(12, times(up(12), 0.3));
      } else if (local >= 8000) {`,
    replace: `      if (local >= 12000) {
        grade = 16;
        set_up(11, times(up(11), 1.0)); // 变异：折减系数 0.65 错改 1.0
        set_up(12, times(up(12), 0.3));
      } else if (local >= 8000) {`,
    tests: ['source-check'],
    must_mention: '最低/最高档级联，UP:11/UP:12 各自折减',
  },
  {
    desc: 'M9631 EXP_GOT_CHECK 段 1 主从爱情经验的 TEQUIP:88 条件删',
    file: 'ere/system/train/source-check.js',
    find: `if (EraChara.get(cid).tequip.get(88) && grade) {
        era.print(\`主从爱情经验+\${grade}\`);
        EraChara.get(cid).exp.set(64, EraChara.get(cid).exp.get(64) + grade);
      }
      if (grade) {
        era.print(\`侍奉快乐经验+\${grade}\`);`,
    replace: `      if (grade) {
        // 变异：TEQUIP:88 条件删，主从爱情经验恒随 grade 触发
        era.print(\`主从爱情经验+\${grade}\`);
        EraChara.get(cid).exp.set(64, EraChara.get(cid).exp.get(64) +  grade);
      }
      if (grade) {
        era.print(\`侍奉快乐经验+\${grade}\`);`,
    tests: ['source-check'],
    must_mention: 'TEQUIP:88（驯兽陪玩）联动主从爱情经验',
  },
  {
    desc: 'M9632 EXP_GOT_CHECK 段 2 的 UP:2<5000 系数 ×2 错改 ×1',
    file: 'ere/system/train/source-check.js',
    find: `    } else if (up(2) < 1000) {
      local *= 1;
    } else if (up(2) < 5000) {
      local *= 2;
    } else if (up(2) < 10000) {`,
    replace: `    } else if (up(2) < 1000) {
      local *= 1;
    } else if (up(2) < 5000) {
      local *= 1; // 变异：系数 ×2 错改 ×1
    } else if (up(2) < 10000) {`,
    tests: ['source-check'],
    must_mention: 'UP:2<300 强制 LOCAL=0；UP:11/12/6 三项折减',
  },
  {
    desc: 'M9633 EXP_GOT_CHECK 段 2 grade4 判定阈值 3000 错改 5000',
    file: 'ere/system/train/source-check.js',
    find: `    } else if (local >= 3000) {
      grade = 4;
      set_up(11, times(up(11), 0.9));
      set_up(12, times(up(12), 0.95));
      set_up(6, times(up(6), 1.05));
    } else if (local >= 2000) {
      grade = 2;
      set_up(11, times(up(11), 0.9));
      set_up(12, times(up(12), 1.0));
      set_up(6, times(up(6), 1.0));
    } else if (local >= 1000) {
      grade = 1;
      set_up(11, times(up(11), 0.95));
      set_up(12, times(up(12), 1.0));
      set_up(6, times(up(6), 1.0));
    }
    if (grade) {
      era.print(\`肛门快乐经验+\${grade}\`);`,
    replace: `    } else if (local >= 5000) {
      // 变异：grade4 阈值 3000 错改 5000
      grade = 4;
      set_up(11, times(up(11), 0.9));
      set_up(12, times(up(12), 0.95));
      set_up(6, times(up(6), 1.05));
    } else if (local >= 2000) {
      grade = 2;
      set_up(11, times(up(11), 0.9));
      set_up(12, times(up(12), 1.0));
      set_up(6, times(up(6), 1.0));
    } else if (local >= 1000) {
      grade = 1;
      set_up(11, times(up(11), 0.95));
      set_up(12, times(up(12), 1.0));
      set_up(6, times(up(6), 1.0));
    }
    if (grade) {
      era.print(\`肛门快乐经验+\${grade}\`);`,
    tests: ['source-check'],
    must_mention: 'UP:2<300 强制 LOCAL=0；UP:11/12/6 三项折减',
  },
  {
    desc: 'M9634 EXP_GOT_CHECK 段 2 最高档 UP:6 折减系数 1.2 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `    if (local >= 12000) {
      grade = 16;
      set_up(11, times(up(11), 0.8));
      set_up(12, times(up(12), 0.9));
      set_up(6, times(up(6), 1.2));
    } else if (local >= 8000) {`,
    replace: `    if (local >= 12000) {
      grade = 16;
      set_up(11, times(up(11), 0.8));
      set_up(12, times(up(12), 0.9));
      set_up(6, times(up(6), 1.0)); // 变异：折减系数 1.2 错改 1.0
    } else if (local >= 8000) {`,
    tests: ['source-check'],
    must_mention: 'UP:2<300 强制 LOCAL=0；UP:11/12/6 三项折减',
  },
  {
    desc: 'M9635 EXP_GOT_CHECK 段 2 肛门快乐经验累加 +=grade 错改固定 +=1',
    file: 'ere/system/train/source-check.js',
    find: `if (grade) {
      era.print(\`肛门快乐经验+\${grade}\`);
      EraChara.get(cid).exp.set(32, EraChara.get(cid).exp.get(32) + grade);
      era_tflag.set(28, grade);
    }`,
    replace: `    if (grade) {
      era.print(\`肛门快乐经验+\${grade}\`);
      EraChara.get(cid).exp.set(32, EraChara.get(cid).exp.get(32) +  1); // 变异：+=grade 错改固定 +=1
      era_tflag.set(28,  grade);
    }`,
    tests: ['source-check'],
    must_mention: 'UP:2<300 强制 LOCAL=0；UP:11/12/6 三项折减',
  },
  {
    desc: 'M9636 EXP_GOT_CHECK 段 3 快乐 UP 总和为 0 时回退 UP:5 条件删',
    file: 'ere/system/train/source-check.js',
    find: `    let local = up(0) + up(1) + up(2) + up(14);
    if (local === 0) {
      local = up(5);
    }
    const up9 = up(9);`,
    replace: `    let local = up(0) + up(1) + up(2) + up(14);
    // 变异：回退 UP:5 条件删
    const up9 = up(9);`,
    tests: ['source-check'],
    must_mention: '快乐 UP 总和为 0 时回退 UP:5',
  },
  {
    desc: 'M9637 EXP_GOT_CHECK 段 3 最低档的 UP:9 双阈值条件删',
    file: 'ere/system/train/source-check.js',
    find: `    } else if (local >= 600 && up9 >= 300) {
      grade = 2;
      set_up(11, times(up(11), 0.85));
    } else if (local >= 300 && up9 >= 100) {
      grade = 1;
      set_up(11, times(up(11), 0.9));
    }`,
    replace: `    } else if (local >= 600 && up9 >= 300) {
      grade = 2;
      set_up(11, times(up(11), 0.85));
    } else if (local >= 300) {
      // 变异：UP:9 双阈值条件删（up9 >= 100 不再要求）
      grade = 1;
      set_up(11, times(up(11), 0.9));
    }`,
    tests: ['source-check'],
    must_mention: '快乐 UP 总和为 0 时回退 UP:5',
  },
  {
    desc: 'M9638 EXP_GOT_CHECK 段 3 从属快乐经验的 TEQUIP:88 条件删',
    file: 'ere/system/train/source-check.js',
    find: `if (grade) {
      if (EraChara.get(cid).tequip.get(88)) {
        era.print(\`从属快乐经验+\${grade}\`);
        EraChara.get(cid).exp.set(63, EraChara.get(cid).exp.get(63) + grade);
      }
      era.print(\`被虐快乐经验+\${grade}\`);`,
    replace: `    if (grade) {
      // 变异：TEQUIP:88 条件删，从属快乐经验恒随 grade 触发
      era.print(\`从属快乐经验+\${grade}\`);
      EraChara.get(cid).exp.set(63, EraChara.get(cid).exp.get(63) +  grade);
      era.print(\`被虐快乐经验+\${grade}\`);`,
    tests: ['source-check'],
    must_mention: 'TEQUIP:88（驯兽陪玩）联动从属快乐经验',
  },
  {
    desc: 'M9639 EXP_GOT_CHECK 助手折算 assi_grade===0 分支的归零改错为 ×0.5',
    file: 'ere/system/train/source-check.js',
    find: `        let local1 = grade;
        let local2 = 0;
        if (assi_grade === 0) {
          local1 = times(local1, 0);
        } else if (assi_grade === 1) {
          local1 = times(local1, 0.5);
        }`,
    replace: `        let local1 = grade;
        let local2 = 0;
        if (assi_grade === 0) {
          local1 = times(local1, 0.5); // 变异：归零改错为 ×0.5
        } else if (assi_grade === 1) {
          local1 = times(local1, 0.5);
        }`,
    tests: ['source-check'],
    must_mention: '助手侧按 ABL:20+TEQUIP:47 六档二次折算',
  },
  {
    desc: 'M9640 EXP_GOT_CHECK 助手折算 assi_grade===2 分支的 idiv(local1,2) 错改 idiv(local1,4)',
    file: 'ere/system/train/source-check.js',
    find: `        } else if (assi_grade === 2) {
          local1 = times(local1, 1.0);
          local2 = idiv(local1, 2);
        } else if (assi_grade === 3) {`,
    replace: `        } else if (assi_grade === 2) {
          local1 = times(local1, 1.0);
          local2 = idiv(local1, 4); // 变异：idiv(,2) 错改 idiv(,4)
        } else if (assi_grade === 3) {`,
    tests: ['source-check'],
    must_mention: '助手侧按 ABL:20+TEQUIP:47 六档二次折算',
  },
  {
    desc: 'M9641 EXP_GOT_CHECK 助手折算 assi_grade===3 分支的 *2 错改 *3',
    file: 'ere/system/train/source-check.js',
    find: `        } else if (assi_grade === 3) {
          local2 = local1 * 2;
        } else if (assi_grade === 4) {
          local2 = local1 * 10;`,
    replace: `        } else if (assi_grade === 3) {
          local2 = local1 * 3; // 变异：*2 错改 *3
        } else if (assi_grade === 4) {
          local2 = local1 * 10;`,
    tests: ['source-check'],
    must_mention: '助手侧按 ABL:20+TEQUIP:47 六档二次折算',
  },
  {
    desc: 'M9642 EXP_GOT_CHECK 助手折算 assi_grade===4 分支的 *10 错改 *20',
    file: 'ere/system/train/source-check.js',
    find: `        } else if (assi_grade === 4) {
          local2 = local1 * 10;
        } else if (assi_grade >= 5) {
          local2 = local1 * 50;
        }`,
    replace: `        } else if (assi_grade === 4) {
          local2 = local1 * 20; // 变异：*10 错改 *20
        } else if (assi_grade >= 5) {
          local2 = local1 * 50;
        }`,
    tests: ['source-check'],
    must_mention: '助手侧按 ABL:20+TEQUIP:47 六档二次折算',
  },
  {
    desc: 'M9643 AUTO_NUM_CHECK 跳过条件 i>=11 错改 i>=12（下标 11 不再跳过）',
    file: 'ere/system/train/source-check.js',
    find: `  for (let i = 0; i <= 16; i += 1) {
    if (i >= 11 && i !== 14) {
      continue;
    }`,
    replace: `  for (let i = 0; i <= 16; i += 1) {
    if (i >= 12 && i !== 14) {
      // 变异：跳过条件 i>=11 错改 i>=12
      continue;
    }`,
    tests: ['source-check'],
    must_mention: '跳过边界 LOCAL≥11 && LOCAL!=14',
  },
  {
    desc: 'M9644 AUTO_NUM_CHECK 例外条件 i!==14 条件删（下标 14 被误跳过）',
    file: 'ere/system/train/source-check.js',
    find: `  for (let i = 0; i <= 16; i += 1) {
    if (i >= 11 && i !== 14) {
      continue;
    }
    EraChara.get(target).delta.set(
      i,`,
    replace: `  for (let i = 0; i <= 16; i += 1) {
    if (i >= 11) {
      // 变异：i!==14 例外条件删
      continue;
    }
    EraChara.get(target).delta.set(
      i,`,
    tests: ['source-check'],
    must_mention: '跳过边界 LOCAL≥11 && LOCAL!=14',
  },
  {
    desc: 'M9645 AUTO_NUM_CHECK CFLAG:667 阈值 5 档条件改错为 6',
    file: 'ere/system/train/source-check.js',
    find: `  const rate = EraChara.get(target).cflag.get(667);
  let m;
  if (rate < 5) {
    m = 1.25;
  } else if (rate < 10) {`,
    replace: `  const rate = EraChara.get(target).cflag.get(667);
  let m;
  if (rate < 6) {
    // 变异：阈值 5 错改 6
    m = 1.25;
  } else if (rate < 10) {`,
    tests: ['source-check'],
    must_mention: 'CFLAG:667（自动调教回数）八档阈值',
  },
  {
    desc: 'M9646 AUTO_NUM_CHECK CFLAG:667 阈值 10 档系数 1.5 错改 1.25',
    file: 'ere/system/train/source-check.js',
    find: `  } else if (rate < 10) {
    m = 1.5;
  } else if (rate < 15) {`,
    replace: `  } else if (rate < 10) {
    m = 1.25; // 变异：系数 1.5 错改 1.25（与前一档相同）
  } else if (rate < 15) {`,
    tests: ['source-check'],
    must_mention: 'CFLAG:667（自动调教回数）八档阈值',
  },
  {
    desc: 'M9647 AUTO_NUM_CHECK CFLAG:667 阈值 40 档系数 7.25 错改 5.3',
    file: 'ere/system/train/source-check.js',
    find: `  } else if (rate < 40) {
    m = 7.25;
  } else {
    m = 9.9;
  }`,
    replace: `  } else if (rate < 40) {
    m = 5.3; // 变异：系数 7.25 错改 5.3（与前一档相同）
  } else {
    m = 9.9;
  }`,
    tests: ['source-check'],
    must_mention: 'CFLAG:667（自动调教回数）八档阈值',
  },
  {
    desc: 'M9648 AUTO_NUM_CHECK 循环上界 i<=16 错改 i<=10（下标 14 不再处理）',
    file: 'ere/system/train/source-check.js',
    find: `for (let i = 0; i <= 16; i += 1) {
    if (i >= 11 && i !== 14) {
      continue;
    }
    EraChara.get(target).delta.set(
      i,`,
    replace: `  for (let i = 0; i <= 10; i += 1) {
    // 变异：循环上界 i<=16 错改 i<=10，下标 14 不再处理
    if (i >= 11 && i !== 14) {
      continue;
    }
    EraChara.get(target).delta.set(i, `,
    tests: ['source-check'],
    must_mention: '跳过边界 LOCAL≥11 && LOCAL!=14',
  },
  {
    desc: 'M9649 get_ablup_state：ARG&1 文案',
    file: 'ere/system/train/ablup.js',
    find: "const STATE_PARTS = [\n  [1, '点数不足 '],",
    replace: "const STATE_PARTS = [\n  [1, '分数不足 '],",
    tests: ['ablup'],
    must_mention: 'get_ablup_state',
  },
  {
    desc: 'M9650 get_ablup_state：ARG&4 文案',
    file: 'ere/system/train/ablup.js',
    find: "const STATE_PARTS = [\n  [1, '点数不足 '],\n  [2, '经验不足 '],\n  [4, '能力不足'],\n];",
    replace:
      "const STATE_PARTS = [\n  [1, '点数不足 '],\n  [2, '经验不足 '],\n  [4, '实力不足'],\n];",
    tests: ['ablup'],
    must_mention: 'get_ablup_state',
  },
  {
    desc: 'M9651 ablup0：Lv5+ 门槛越界值',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) => c.lv >= 5 && c.talent(74) === 0,',
    replace: '        when: (c) => c.lv > 5 && c.talent(74) === 0,',
    tests: ['ablup'],
    must_mention: 'ablup0：三档终止判定',
  },
  {
    desc: 'M9652 ablup0：已达最高级门槛',
    file: 'ere/system/train/ablup.js',
    find: "      {\n        reason: 'locked',\n        when: (c) => (c.talent(101) & 2) !== 0,\n        lines: (c) => `${clitoris_part(c)}感觉已经被封锁了`,\n      },\n      {\n        reason: 'max',\n        when: (c) => c.lv >= c.seal * 5 + 10,\n        lines: '已达最高级',\n      },",
    replace:
      "      {\n        reason: 'locked',\n        when: (c) => (c.talent(101) & 2) !== 0,\n        lines: (c) => `${clitoris_part(c)}感觉已经被封锁了`,\n      },\n      {\n        reason: 'max',\n        when: (c) => c.lv >= c.seal * 5 + 11,\n        lines: '已达最高级',\n      },",
    tests: ['ablup'],
    must_mention: 'ablup0：已达最高级',
  },
  {
    desc: 'M9653 ablup0：阴蒂钝感倍率',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 101, factor: { a: 1.2 } }, // 阴蒂钝感',
    replace: '      { talent: 101, factor: { a: 1.3 } }, // 阴蒂钝感',
    tests: ['ablup'],
    must_mention: '阴蒂钝感',
  },
  {
    desc: 'M9654 ablup0：阴蒂敏感倍率',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 102, factor: { a: 0.8 } }, // 阴蒂敏感',
    replace: '      { talent: 102, factor: { a: 0.7 } }, // 阴蒂敏感',
    tests: ['ablup'],
    must_mention: '阴蒂钝感',
  },
  {
    desc: 'M9655 ablup0：其他部位封锁折扣分母（第一档）',
    file: 'ere/system/train/ablup.js',
    find: '  share: { a: { num: 15, denom: 15 } },',
    replace: '  share: { a: { num: 15, denom: 14 } },',
    tests: ['ablup'],
    must_mention: '其他部位封锁折扣——三个区间分母恒为 15',
  },
  {
    desc: 'M9656 ablup0：自慰狂折扣倍率',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 74, factor: { a: 0.8 } }, // 自慰狂',
    replace: '      { talent: 74, factor: { a: 0.9 } }, // 自慰狂',
    tests: ['ablup'],
    must_mention: 'ablup0：Lv5-9 梯子字面值',
  },
  {
    desc: 'M9657 ablup1：Lv5+ 门槛越界值',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) => c.lv >= 5 && c.talent(78) === 0,',
    replace: '        when: (c) => c.lv > 5 && c.talent(78) === 0,',
    tests: ['ablup'],
    must_mention: 'ablup1：三档终止判定',
  },
  {
    desc: 'M9658 ablup1：巨乳倍率',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 110, factor: { a: 1.1 } }, // 巨乳',
    replace: '      { talent: 110, factor: { a: 1.2 } }, // 巨乳',
    tests: ['ablup'],
    must_mention: 'B钝感×1.20',
  },
  {
    desc: 'M9659 ablup1：绝壁倍率',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 116, factor: { a: 0.65 } }, // 绝壁',
    replace: '      { talent: 116, factor: { a: 0.6 } }, // 绝壁',
    tests: ['ablup'],
    must_mention: 'B钝感×1.20',
  },
  {
    desc: 'M9660 ablup1：贫乳倍率',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 109, factor: { a: 0.8 } }, // 贫乳',
    replace: '      { talent: 109, factor: { a: 0.7 } }, // 贫乳',
    tests: ['ablup'],
    must_mention: 'B钝感×1.20',
  },
  {
    desc: 'M9661 ablup1：点数不足位判定',
    file: 'ere/system/train/ablup.js',
    find: "        gates: [{ ref: ['juel', 14], below: 'a', bit: 1 }],",
    replace: "        gates: [{ ref: ['juel', 14], below: 2, bit: 1 }],",
    tests: ['ablup'],
    must_mention: 'ablup1：三档终止判定',
  },
  {
    desc: 'M9662 ablup1：成功购买扣珠额',
    file: 'ere/system/train/ablup.js',
    find: '    const delta = -below_value(amount, state, ctx);',
    replace:
      '    const delta = -(below_value(amount, state, ctx) + 1); // 变异：多扣 1',
    tests: ['ablup'],
    must_mention: 'ablup1：三档终止判定',
  },
  {
    desc: 'M9663 ablup2：男人却下检查',
    file: 'ere/system/train/ablup.js',
    find: "      // 男人在判定里同样直接拦下，且不输出任何内容（分隔线之前）\n      { reason: 'male', when: (c) => c.talent(122) !== 0, silent: true },",
    replace:
      "      // 男人在判定里同样直接拦下，且不输出任何内容（分隔线之前）\n      { reason: 'male', when: (c) => c.talent(121) !== 0, silent: true },",
    tests: ['ablup'],
    must_mention: 'ablup2：男人完全无法访问',
  },
  {
    desc: 'M9664 ablup2：私处钝感 A 倍率',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 103, factor: { a: 1.2, b: 1.1 } }, // 私处钝感：a/b 加成率不同',
    replace:
      '      { talent: 103, factor: { a: 1.3, b: 1.1 } }, // 私处钝感：a/b 加成率不同',
    tests: ['ablup'],
    must_mention: '私处钝感 A×1.20',
  },
  {
    desc: 'M9665 ablup2：私处钝感 B 倍率',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 103, factor: { a: 1.2, b: 1.1 } }, // 私处钝感：a/b 加成率不同',
    replace:
      '      { talent: 103, factor: { a: 1.2, b: 1.2 } }, // 私处钝感：a/b 加成率不同',
    tests: ['ablup'],
    must_mention: '私处钝感 A×1.20',
  },
  {
    desc: 'M9666 ablup2：性交经验不足位',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['exp', 0], below: 'b', bit: 2 },",
    replace: "          { ref: ['exp', 0], below: 'b', bit: 1 },",
    tests: ['ablup'],
    must_mention: '私处经验不足单独计为经验不足位',
  },
  {
    desc: 'M9667 ablup2：性爱狂折扣',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 75, factor: { a: 0.8, b: 0.8 } }, // 性爱狂',
    replace: '      { talent: 75, factor: { a: 0.9, b: 0.8 } }, // 性爱狂',
    tests: ['ablup'],
    must_mention: '私处钝感 A×1.20',
  },
  {
    desc: 'M9668 ablup2：B 复利率（10-14 档）',
    file: 'ere/system/train/ablup.js',
    find: '    { from: 10, to: 14, base: 600, rate: 115 },',
    replace: '    { from: 10, to: 14, base: 600, rate: 116 },',
    tests: ['ablup'],
    must_mention: 'Lv10 复利梯子首级（A/B 各自复利率不对称）',
  },
  {
    desc: 'M9669 ablup2：结算成功扣珠額',
    file: 'ere/system/train/ablup.js',
    find: '    const delta = -below_value(amount, state, ctx);',
    replace:
      '    const delta = -(below_value(amount, state, ctx) + 1); // 变异：多扣 1',
    tests: ['ablup'],
    must_mention: 'ablup2：三档终止判定',
  },
  {
    desc: 'M9670 ablup3：Lv5+ 门槛越界值',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) => c.lv >= 5 && c.talent(77) === 0,',
    replace: '        when: (c) => c.lv > 5 && c.talent(77) === 0,',
    tests: ['ablup'],
    must_mention: 'ablup3：三档终止判定',
  },
  {
    desc: 'M9671 ablup3：A钝感 B 倍率',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 105, factor: { a: 1.2, b: 1.1 } }, // A钝感',
    replace: '      { talent: 105, factor: { a: 1.2, b: 1.2 } }, // A钝感',
    tests: ['ablup'],
    must_mention: 'A钝感 A×1.20',
  },
  {
    desc: 'M9672 ablup3：尻穴狂折扣',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 77, factor: { a: 0.8, b: 0.8 } }, // 尻穴狂',
    replace: '      { talent: 77, factor: { a: 0.7, b: 0.8 } }, // 尻穴狂',
    tests: ['ablup'],
    must_mention: 'A钝感 A×1.20',
  },
  {
    desc: 'M9673 ablup3：肛门经验不足位',
    file: 'ere/system/train/ablup.js',
    find: "        gates: [\n          { ref: ['juel', 2], below: 'a', bit: 1 },\n          { ref: ['exp', 1], below: 'b', bit: 2 },\n        ],\n        deduct: [[['juel', 2], 'a']],\n        label: (s) =>\n          `- ${era.get('palamname:2')}点数×${s.juel}/${s.a} ……${get_ablup_state(s.i)}`,",
    replace:
      "        gates: [\n          { ref: ['juel', 2], below: 'a', bit: 1 },\n          { ref: ['exp', 1], below: 3, bit: 2 },\n        ],\n        deduct: [[['juel', 2], 'a']],\n        label: (s) =>\n          `- ${era.get('palamname:2')}点数×${s.juel}/${s.a} ……${get_ablup_state(s.i)}`,",
    tests: ['ablup'],
    must_mention: 'ablup3：三档终止判定',
  },
  {
    desc: 'M9674 ablup3：其他部位封锁折扣 B 分母',
    file: 'ere/system/train/ablup.js',
    find: 'const SEAL_DISCOUNT_AB = {\n  lv_min: 6,\n  lv_max: 10,\n  when: (c) => c.seal > 0,\n  share: { a: { num: 15, denom: 15 }, b: { num: 20, denom: 20 } },',
    replace:
      'const SEAL_DISCOUNT_AB = {\n  lv_min: 6,\n  lv_max: 10,\n  when: (c) => c.seal > 0,\n  share: { a: { num: 15, denom: 15 }, b: { num: 19, denom: 20 } },',
    tests: ['ablup'],
    must_mention: '其他部位封锁折扣——A分母15、B分母20不对称',
  },
  {
    desc: 'M9675 ablup4：Lv2 梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '    tracks: { a: { table: [1, 50, 600, 7000, 45000] } },',
    replace: '    tracks: { a: { table: [1, 50, 601, 7000, 45000] } },',
    tests: ['ablup'],
    must_mention: 'ablup4：Lv0-4 梯子字面值',
  },
  {
    desc: 'M9676 ablup4：Lv3 戒备森严倍率',
    file: 'ere/system/train/ablup.js',
    find: '      // 戒备森严只在 Lv3→2.00、Lv4→3.00 两档\n      { talent: 27, lv: 3, factor: { a: 2.0 } },',
    replace:
      '      // 戒备森严只在 Lv3→2.00、Lv4→3.00 两档\n      { talent: 27, lv: 3, factor: { a: 2.1 } },',
    tests: ['ablup'],
    must_mention: 'ablup4：Lv0-4 梯子字面值',
  },
  {
    desc: 'M9677 ablup4：Lv4 戒备森严倍率',
    file: 'ere/system/train/ablup.js',
    find: '      // 戒备森严只在 Lv3→2.00、Lv4→3.00 两档\n      { talent: 27, lv: 3, factor: { a: 2.0 } },\n      { talent: 27, lv: 4, factor: { a: 3.0 } },',
    replace:
      '      // 戒备森严只在 Lv3→2.00、Lv4→3.00 两档\n      { talent: 27, lv: 3, factor: { a: 2.0 } },\n      { talent: 27, lv: 4, factor: { a: 3.1 } },',
    tests: ['ablup'],
    must_mention: 'ablup4：Lv0-4 梯子字面值',
  },
  {
    desc: 'M9678 ablup4：状态文案尾随空格',
    file: 'ere/system/train/ablup.js',
    find: "const POINT_EXP_PARTS = [\n  [1, '点数不足 '],\n  [2, '经验不足'],\n];",
    replace:
      "const POINT_EXP_PARTS = [\n  [1, '点数不足'],\n  [2, '经验不足'],\n];",
    tests: ['ablup'],
    must_mention: 'ablup4：状态文案手写拼接',
  },
  {
    desc: 'M9679 ablup4：不满足重试文案',
    file: 'ere/system/train/ablup.js',
    find: "          `- ${era.get('palamname:15')}点数×${s.a}……${ablup4_status(s.i)}`,\n        blocked_text: '条件不足。',",
    replace:
      "          `- ${era.get('palamname:15')}点数×${s.a}……${ablup4_status(s.i)}`,\n        blocked_text: '条件足够。',",
    tests: ['ablup'],
    must_mention: 'ablup4：点数不足重试提示',
  },
  {
    desc: 'M9680 ablup5：Lv1 EXPLV 阈值索引',
    file: 'ere/system/train/ablup.js',
    find: '        [exp1 >= EXPLV[3] ? 20 : 50, 10],',
    replace: '        [exp1 >= EXPLV[4] ? 20 : 50, 10],',
    tests: ['ablup'],
    must_mention: 'EXPLV 阈值覆盖仅作用于 A',
  },
  {
    desc: 'M9681 ablup5：Lv1 覆盖后价格',
    file: 'ere/system/train/ablup.js',
    find: '        [exp1 >= EXPLV[3] ? 20 : 50, 10],',
    replace: '        [exp1 >= EXPLV[3] ? 21 : 50, 10],',
    tests: ['ablup'],
    must_mention: 'EXPLV 阈值覆盖仅作用于 A',
  },
  {
    desc: 'M9682 ablup5：Lv2 未达阈值价格',
    file: 'ere/system/train/ablup.js',
    find: '        [exp1 >= EXPLV[4] ? 100 : 600, 30],',
    replace: '        [exp1 >= EXPLV[4] ? 100 : 601, 30],',
    tests: ['ablup'],
    must_mention: 'EXPLV 阈值覆盖仅作用于 A',
  },
  {
    desc: 'M9683 ablup5：Lv3 覆盖后价格',
    file: 'ere/system/train/ablup.js',
    find: '        [exp1 >= EXPLV[5] ? 500 : 7000, 150],',
    replace: '        [exp1 >= EXPLV[5] ? 501 : 7000, 150],',
    tests: ['ablup'],
    must_mention: 'EXPLV 阈值覆盖仅作用于 A',
  },
  {
    desc: 'M9684 ablup5：Lv4 B 门槛',
    file: 'ere/system/train/ablup.js',
    find: '        [exp1 >= EXPLV[5] ? 8000 : 45000, 300],',
    replace: '        [exp1 >= EXPLV[5] ? 8000 : 45000, 301],',
    tests: ['ablup'],
    must_mention: '戒备森严在 Lv3/4 对 A、B 同时加成',
  },
  {
    desc: 'M9685 ablup5：Lv4 戒备森严倍率',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 27, lv_min: 4, factor: { a: 3.0, b: 3.0 } },',
    replace: '      { talent: 27, lv_min: 4, factor: { a: 3.1, b: 3.0 } },',
    tests: ['ablup'],
    must_mention: '戒备森严在 Lv3/4 对 A、B 同时加成',
  },
  {
    desc: 'M9686 ablup6：Lv0 C 梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '      c: { table: [100, 0, 0, 0, 0] },',
    replace: '      c: { table: [101, 0, 0, 0, 0] },',
    tests: ['ablup'],
    must_mention: 'Lv0 梯子字面值，三个选项各自的按钮文案',
  },
  {
    desc: 'M9687 ablup6：倒错的折扣误加到 E',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 80, factor: { a: 0.75, b: 0.75, c: 0.75, d: 0.75 } }, // 倒错的：不含 e',
    replace:
      '      { talent: 80, factor: { a: 0.75, b: 0.75, c: 0.75, d: 0.75, e: 0.75 } }, // 倒错的：不含 e',
    tests: ['ablup'],
    must_mention: '倒错的×0.75 同时折扣 A/B/C/D，唯独不动 E',
  },
  {
    desc: 'M9688 ablup6：顺从门槛公式',
    file: 'ere/system/train/ablup.js',
    find: "      // 门槛读 ABL:0（阴蒂感觉），需达到本次升级后等级+1，三个选项共享\n      { ref: ['abl', 0], below: 'lv+1', bit: 4 },",
    replace:
      "      // 门槛读 ABL:0（阴蒂感觉），需达到本次升级后等级+1，三个选项共享\n      { ref: ['abl', 0], below: 'lv+2', bit: 4 },",
    tests: ['ablup'],
    must_mention: 'ablup6：Lv0 梯子字面值',
  },
  {
    desc: 'M9689 ablup6：异常经验门槛错套到 Lv0',
    file: 'ere/system/train/ablup.js',
    find: "      {\n        ref: ['exp', 50],\n        below: 1,\n        bit: 2,\n        when: (s, c) => c.lv === 3 && c.talent(86) === 0,\n      },",
    replace:
      "      {\n        ref: ['exp', 50],\n        below: 1,\n        bit: 2,\n        when: (s, c) => c.lv === 0 && c.talent(86) === 0,\n      },",
    tests: ['ablup'],
    must_mention: 'Lv0 梯子字面值，三个选项各自的按钮文案',
  },
  {
    desc: 'M9690 ablup6：选项0 精液经验门槛位',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['exp', 20], below: 'e', bit: 2 }, // 精液经验（同一个 bit）",
    replace:
      "          { ref: ['exp', 20], below: 0, bit: 2 }, // 精液经验（同一个 bit）",
    tests: ['ablup'],
    must_mention: '选项0 的绝顶/精液经验双门槛各自独立触发经验不足',
  },
  {
    desc: 'M9691 ablup6：Lv3 E 梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '      e: { table: [1, 3, 6, 10, 20] },',
    replace: '      e: { table: [1, 3, 6, 11, 20] },',
    tests: ['ablup'],
    must_mention: '戒备森严在 Lv3/4 对 A/B/D 三级加成',
  },
  {
    desc: 'M9692 ablup6：Lv4 D 梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '      d: { table: [1, 1, 20, 20, 100] },',
    replace: '      d: { table: [1, 1, 20, 20, 101] },',
    tests: ['ablup'],
    must_mention: 'Lv4 奉仕快乐经验门槛正好等于 D=100 时判定为充足',
  },
  {
    desc: 'M9693 ablup6：三个选项越界重试文案',
    file: 'ere/system/train/ablup.js',
    find: "        deduct: [[['juel', 6], 'a']],\n        blocked_text: '条件不足。请重新输入。',",
    replace:
      "        deduct: [[['juel', 6], 'a']],\n        blocked_text: '条件足够。请重新输入。',",
    tests: ['ablup'],
    must_mention: '三个选项各自的"条件不足。请重新输入。"重试文案',
  },
  {
    desc: 'M9694 ablup7：Lv2 梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '      a: { table: [100, 1000, 5000, 15000, 35000] },',
    replace: '      a: { table: [100, 1000, 5001, 15000, 35000] },',
    tests: ['ablup'],
    must_mention: 'ablup7：Lv0-4 梯子字面值',
  },
  {
    desc: 'M9696 ablup7：始终生效经验门槛分档',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['exp', 2], below: 1, bit: 2, when: (s) => s.lv < 2 },",
    replace:
      "          { ref: ['exp', 2], below: 1, bit: 2, when: (s) => s.lv > 2 },",
    tests: ['ablup'],
    must_mention: '始终生效的第二条经验门槛',
  },
  {
    desc: 'M9697 ablup7：欲望门槛公式',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['abl', 1], below: 'lv+1', bit: 4 }, // 乳房感觉门槛",
    replace:
      "          { ref: ['abl', 1], below: 'lv+2', bit: 4 }, // 乳房感觉门槛",
    tests: ['ablup'],
    must_mention: '始终生效的第二条经验门槛',
  },
  {
    desc: 'M9698 ablup7：不满足重试文案',
    file: 'ere/system/train/ablup.js',
    find: "        blocked_text: '条件不满足。',",
    replace: "        blocked_text: '条件已满足。',",
    tests: ['ablup'],
    must_mention: '点数不足重试提示"条件不满足。"',
  },
  {
    desc: 'M9699 ablup8：Lv1 梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '      d: { table: [100, 500, 1500, 3000, 5000] },',
    replace: '      d: { table: [100, 501, 1500, 3000, 5000] },',
    tests: ['ablup'],
    must_mention: 'ablup8：Lv1 梯子字面值',
  },
  {
    desc: 'M9700 ablup8：开放折扣倍率',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 33, factor: { a: 0.5, b: 0.5, c: 0.5, d: 0.5, e: 0.5 } }, // 开放（先于倒错的）',
    replace:
      '      { talent: 33, factor: { a: 0.6, b: 0.5, c: 0.5, d: 0.5, e: 0.5 } }, // 开放（先于倒错的）',
    tests: ['ablup'],
    must_mention: '开放×0.50 先于倒错的×0.75',
  },
  {
    desc: 'M9701 ablup8：选项0 渲染条件 b>0 被改坏（无哨兵的检查）',
    file: 'ere/system/train/ablup.js',
    find: "        need: 'b',\n        hide: 'keep', // b===0 时 [0] 不渲染也不设哨兵，位保持共享位",
    replace:
      "        need: 'c',\n        hide: 'keep', // b===0 时 [0] 不渲染也不设哨兵，位保持共享位",
    tests: ['ablup'],
    must_mention: 'B=0 时选项0 不渲染，结构上不可能被选中',
  },
  {
    desc: 'M9702 ablup8：Lv3 E 梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '      e: { table: [100, 300, 1000, 6000, 12000] },',
    replace: '      e: { table: [100, 300, 1000, 6001, 12000] },',
    tests: ['ablup'],
    must_mention: 'Lv3 起选项0（B=0）不再渲染',
  },
  {
    desc: 'M9703 ablup8：选项1 绝顶经验门槛',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['exp', 30], below: 'c', bit: 2 },\n          { ref: ['exp', 2], below: 1, bit: 2 },",
    replace:
      "          { ref: ['exp', 30], below: 'c', bit: 2 },\n          { ref: ['exp', 2], below: 2, bit: 2 },",
    tests: ['ablup'],
    must_mention: '选项1 绝顶经验门槛正好等于 1 时判定为充足',
  },
  {
    desc: 'M9704 ablup9：Lv1 梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '      a: { table: [200, 1000, 3000, 8000, 20000] },',
    replace: '      a: { table: [200, 1001, 3000, 8000, 20000] },',
    tests: ['ablup'],
    must_mention: 'ablup9：Lv1 梯子字面值',
  },
  {
    desc: 'M9705 ablup9：双性恋折扣倍率',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 81, factor: { a: 0.25, b: 0.25, c: 0.25, d: 0.25 } }, // 双性恋（先于倒错的）',
    replace:
      '      { talent: 81, factor: { a: 0.3, b: 0.25, c: 0.25, d: 0.25 } }, // 双性恋（先于倒错的）',
    tests: ['ablup'],
    must_mention: '双性恋×0.25 先于倒错的×0.75',
  },
  {
    desc: 'M9706 ablup9：选项1 隐藏门槛',
    file: 'ere/system/train/ablup.js',
    find: "        id: 1,\n        need: 'd',\n        gates: [\n          { ref: ['juel', 0], below: 'd', bit: 1 },\n          { ref: ['exp', 40], below: 'b', bit: 2 },\n        ],",
    replace:
      "        id: 1,\n        need: 'c',\n        gates: [\n          { ref: ['juel', 0], below: 'd', bit: 1 },\n          { ref: ['exp', 40], below: 'b', bit: 2 },\n        ],",
    tests: ['ablup'],
    must_mention: '隐藏选项(D=0)结构上不可选中',
  },
  {
    desc: 'M9707 ablup9：选项0 屈服点数判定',
    file: 'ere/system/train/ablup.js',
    find: "            when: (s, c) => c.lv === 4 && c.talent(81) === 0,\n          },\n          { ref: ['juel', 5], below: 'a', bit: 1 },\n          { ref: ['juel', 6], below: 'c', bit: 1 },",
    replace:
      "            when: (s, c) => c.lv === 4 && c.talent(81) === 0,\n          },\n          { ref: ['juel', 5], below: 'a', bit: 1 },\n          { ref: ['juel', 6], below: 'c', bit: 2 },",
    tests: ['ablup'],
    must_mention: 'ablup9：Lv2 起选项0 显示屈服点数门槛',
  },
  {
    desc: 'M9708 ablup9：成功购买结算文案',
    file: 'ere/system/train/ablup.js',
    find: "      } else if (c.lv === 4 && c.talent(81) === 0) {\n        era.print(`${era.get('expname:50')}2以上`);\n      }\n    },\n    success: (lv) => `变为LV${lv}。`, // （等待）",
    replace:
      "      } else if (c.lv === 4 && c.talent(81) === 0) {\n        era.print(`${era.get('expname:50')}2以上`);\n      }\n    },\n    success: (lv) => `升级到LV${lv}。`, // （等待）",
    tests: ['ablup'],
    must_mention: '两个成功购买路径各自扣对应珠、升级、等待按键后显示变为LV',
  },

  // —— SOKUOCHI_CHECK（#462）——
  {
    desc: 'M9836 SOKUOCHI_CHECK 早退检查删除（TALENT:73=0 时也会执行 12 组升级）',
    file: 'ere/system/train/source-check.js',
    find: `function sokuochi_check() {
  if (!tal(73)) {
    return;
  }`,
    replace: `function sokuochi_check() {
  // 变异：容易陷落检查被删
  if (false) {
    return;
  }`,
    tests: ['source-check'],
    must_mention: 'SOKUOCHI_CHECK：检查（TALENT:73=0）→ 早退，ABL 不变',
  },
  {
    desc: 'M9837 SOKUOCHI_CHECK TIERS LV1 门槛 1 错改 2',
    file: 'ere/system/train/source-check.js',
    find: `  const TIERS = [1, 30, 60, 200, 1000];`,
    replace: `  const TIERS = [2, 30, 60, 200, 1000]; // 变异：LV1 门槛 1 错改 2`,
    tests: ['source-check'],
    must_mention: 'SOKUOCHI_CHECK：12 组各自驱动升到 LV1',
  },
  {
    desc: 'M9838 SOKUOCHI_CHECK TIERS LV2 门槛 30 错改 60',
    file: 'ere/system/train/source-check.js',
    find: `  const TIERS = [1, 30, 60, 200, 1000];`,
    replace: `  const TIERS = [1, 60, 60, 200, 1000]; // 变异：LV2 门槛 30 错改 60`,
    tests: ['source-check'],
    must_mention: 'SOKUOCHI_CHECK：UP 阈值表与 EXP 阈值表不同',
  },
  {
    desc: 'M9839 SOKUOCHI_CHECK EXP_TIERS LV3 门槛 20 错改 40',
    file: 'ere/system/train/source-check.js',
    find: `  const EXP_TIERS = [1, 5, 20, 40, 100];`,
    replace: `  const EXP_TIERS = [1, 5, 40, 40, 100]; // 变异：LV3 门槛 20 错改 40`,
    tests: ['source-check'],
    must_mention: 'SOKUOCHI_CHECK：UP 阈值表与 EXP 阈值表不同',
  },
  {
    desc: 'M9840 SOKUOCHI_CHECK 阴蒂钝感封印位 &2 错改 &1',
    file: 'ere/system/train/source-check.js',
    find: `  if (!((tal(101) || 0) & 2)) {
    const lv = bump(EraChara.get(cid).abl, 0, up(0), TIERS);`,
    replace: `  if (!((tal(101) || 0) & 1)) {
    // 变异：钝感封印位 &2 错改 &1
    const lv = bump(sys, '阴蒂感觉', up(0), TIERS);`,
    tests: ['source-check'],
    must_mention:
      'SOKUOCHI_CHECK：钝感封印（TALENT:101/103/105/107 的 &2 位）逐组阻断自身升级',
  },
  {
    desc: 'M9841 SOKUOCHI_CHECK 前置门槛 >=lv 错改 >lv',
    file: 'ere/system/train/source-check.js',
    find: `        (!gate || gate() >= lv)`,
    replace: `        (!gate || gate() > lv) // 变异：前置门槛 >=lv 错改 >lv`,
    tests: ['source-check'],
    must_mention: 'SOKUOCHI_CHECK：12 组各自驱动升到 LV1',
  },
  {
    desc: 'M9842 SOKUOCHI_CHECK 当前档位比较 <lv 错改 <=lv（ELSEIF 链跳档）',
    file: 'ere/system/train/source-check.js',
    find: `      if (
        value > tiers[lv - 1] &&
        view.get(id) < lv &&`,
    replace: `      if (
        value > tiers[lv - 1] &&
        domain[prop] <= lv && // 变异：< 错改 <=`,
    tests: ['source-check'],
    must_mention: 'SOKUOCHI_CHECK：ELSEIF 链每轮只前进一档',
  },
  {
    desc: 'M9843 SOKUOCHI_CHECK 阈值比较 >tiers 错改 >=tiers（含等号）',
    file: 'ere/system/train/source-check.js',
    find: `      if (
        value > tiers[lv - 1] &&`,
    replace: `      if (
        value >= tiers[lv - 1] && // 变异：> 错改 >=`,
    tests: ['source-check'],
    must_mention: 'SOKUOCHI_CHECK：阈值不含等号',
  },
  {
    desc: 'M9844 SOKUOCHI_CHECK 性别标签漏判 TALENT:121（扶她分支）',
    file: 'ere/system/train/source-check.js',
    find: `      const label = tal(122) || tal(121) ? '阴茎感觉' : ablname(0);`,
    replace: `      const label = tal(122) ? '阴茎感觉' : ablname(0); // 变异：漏判 TALENT:121`,
    tests: ['source-check'],
    must_mention: 'SOKUOCHI_CHECK：ABL:0 性别专属文案',
  },
  {
    desc: 'M9845 SOKUOCHI_CHECK ABL:2 驱动下标读错（up(1) 错改 up(0)）',
    file: 'ere/system/train/source-check.js',
    find: `    const lv = bump(EraChara.get(cid).abl, 2, up(1), TIERS);`,
    replace: `    const lv = bump(sys, '私处感觉', up(0), TIERS); // 变异：驱动下标 1 错改 0`,
    tests: ['source-check'],
    must_mention: 'SOKUOCHI_CHECK：驱动下标不与相邻组混淆',
  },
  {
    desc: 'M9846 SOKUOCHI_CHECK ABL:21 驱动下标读错（up(9) 错改 up(8)）',
    file: 'ere/system/train/source-check.js',
    find: `    const lv = bump(EraChara.get(cid).abl, 21, up(9), TIERS, () =>
      EraChara.get(cid).abl.get(11),
    );`,
    replace: `    const lv = bump(sys, '抖Ｍ气质', up(8), TIERS, () => sys.欲望); // 变异：驱动下标 9 错改 8`,
    tests: ['source-check'],
    must_mention: 'SOKUOCHI_CHECK：驱动下标不与相邻组混淆',
  },
  {
    desc: 'M9847 SOKUOCHI_CHECK ABL:12 误用 EXP_TIERS（应为 TIERS）',
    file: 'ere/system/train/source-check.js',
    find: `    const lv = bump(EraChara.get(cid).abl, 12, up(7), TIERS);`,
    replace: `    const lv = bump(sys, '技巧', up(7), EXP_TIERS); // 变异：误用 EXP_TIERS`,
    tests: ['source-check'],
    must_mention: 'SOKUOCHI_CHECK：ABL:12（技巧）用 UP 阈值表',
  },
  {
    desc: 'M9848 SOKUOCHI_CHECK ABL:17 门槛来源读错（乳房感觉错改欲望）',
    file: 'ere/system/train/source-check.js',
    find: `    const lv = bump(EraChara.get(cid).abl, 17, up(8), TIERS, () =>
      EraChara.get(cid).abl.get(1),
    );`,
    replace: `    const lv = bump(EraChara.get(cid).abl, 17, up(8), TIERS, () =>
      EraChara.get(cid).abl.get(11),
    ); // 变异：门槛来源读错`,
    tests: ['source-check'],
    must_mention: 'SOKUOCHI_CHECK：ABL:17（露出癖）门槛来源',
  },

  // —— TARGET_MILK_CHECK（#462，验收返工）——
  {
    desc: 'M9849 TARGET_MILK_CHECK 早退检查删除（TALENT:130=0 时也会执行喷乳结算）',
    file: 'ere/system/train/source-check.js',
    find: `function target_milk_check() {
  if (!EraChara.get(cid).talent.get(130)) {
    return;
  }`,
    replace: `function target_milk_check() {
  // 变异：容易陷落式检查被删
  if (false) {
    return;
  }`,
    tests: ['source-check'],
    must_mention: 'TARGET_MILK_CHECK：检查（TALENT:130=0）→ 早退，无喷乳结算',
  },
  {
    desc: 'M9850 TARGET_MILK_CHECK 克制折减删',
    file: 'ere/system/train/source-check.js',
    find: `  let local = idiv(up(0), 5) + idiv(up(1), 5) + idiv(up(2), 5) + up(14) * 3;
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }`,
    replace: `  let local = idiv(up(0), 5) + idiv(up(1), 5) + idiv(up(2), 5) + up(14) * 3;
  if (tal(20)) {
    // 变异：克制折减删
  }`,
    tests: ['source-check'],
    must_mention: '十一项乘算系数各自方向正确',
  },
  {
    desc: 'M9851 TARGET_MILK_CHECK 接受快感系数 1.2 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `  let local = idiv(up(0), 5) + idiv(up(1), 5) + idiv(up(2), 5) + up(14) * 3;
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }`,
    replace: `  let local = idiv(up(0), 5) + idiv(up(1), 5) + idiv(up(2), 5) + up(14) * 3;
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感（变异：系数错改 1.0）
    local = times(local, 1.0);
  }`,
    tests: ['source-check'],
    must_mention: '十一项乘算系数各自方向正确',
  },
  {
    desc: 'M9852 TARGET_MILK_CHECK 淫乱化系数 1.1 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `  let local = idiv(up(0), 5) + idiv(up(1), 5) + idiv(up(2), 5) + up(14) * 3;
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化
    local = times(local, 1.1);
  }`,
    replace: `  let local = idiv(up(0), 5) + idiv(up(1), 5) + idiv(up(2), 5) + up(14) * 3;
  if (tal(20)) {
    // 克制
    local = idiv(local, 2);
  }
  if (tal(70)) {
    // 接受快感
    local = times(local, 1.2);
  }
  if (tal(76)) {
    // 淫乱化（变异：系数错改 1.0）
    local = times(local, 1.0);
  }`,
    tests: ['source-check'],
    must_mention: '十一项乘算系数各自方向正确',
  },
  {
    desc: 'M9853 TARGET_MILK_CHECK 否定快感系数 0.8 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `  if (tal(71)) {
    // 否定快感
    local = times(local, 0.8);
  }
  if (tal(108)) {
    // 乳房敏感`,
    replace: `  if (tal(71)) {
    // 否定快感（变异：系数错改 1.0）
    local = times(local, 1.0);
  }
  if (tal(108)) {
    // 乳房敏感`,
    tests: ['source-check'],
    must_mention: '十一项乘算系数各自方向正确',
  },
  {
    desc: 'M9854 TARGET_MILK_CHECK 乳房敏感系数 1.5 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `  if (tal(108)) {
    // 乳房敏感
    local = times(local, 1.5);
  }`,
    replace: `  if (tal(108)) {
    // 乳房敏感（变异：系数错改 1.0）
    local = times(local, 1.0);
  }`,
    tests: ['source-check'],
    must_mention: '十一项乘算系数各自方向正确',
  },
  {
    desc: 'M9855 TARGET_MILK_CHECK 媚药系数 *2 错改 *1',
    file: 'ere/system/train/source-check.js',
    find: `  if (tal(108)) {
    // 乳房敏感
    local = times(local, 1.5);
  }
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药
    local *= 2;
  }`,
    replace: `  if (tal(108)) {
    // 乳房敏感
    local = times(local, 1.5);
  }
  if (EraChara.get(cid).tequip.get(21)) {
    // 媚药（变异：系数错改 *1）
    local *= 1;
  }`,
    tests: ['source-check'],
    must_mention: '十一项乘算系数各自方向正确',
  },
  {
    desc: 'M9856 TARGET_MILK_CHECK 利尿剂折减删',
    file: 'ere/system/train/source-check.js',
    find: `  if (EraChara.get(cid).tequip.get(22)) {
    // 利尿剂
    local = idiv(local, 2);
  }
  if (EraChara.get(era_flag.player).talent.get(131)) {
    // 调教者幼儿退行`,
    replace: `  if (EraChara.get(cid).tequip.get(22)) {
    // 变异：利尿剂折减删
  }
  if (EraChara.get(era_flag.player).talent.get(131)) {
    // 调教者幼儿退行`,
    tests: ['source-check'],
    must_mention: '十一项乘算系数各自方向正确',
  },
  {
    desc: 'M9857 TARGET_MILK_CHECK 调教者幼儿退行系数 *2 错改 *1',
    file: 'ere/system/train/source-check.js',
    find: `  if (EraChara.get(era_flag.player).talent.get(131)) {
    // 调教者幼儿退行
    local *= 2;
  }`,
    replace: `  if (EraChara.get(era_flag.player).talent.get(131)) {
    // 调教者幼儿退行（变异：系数错改 *1）
    local *= 1;
  }`,
    tests: ['source-check'],
    must_mention: '十一项乘算系数各自方向正确',
  },
  {
    desc: 'M9858 TARGET_MILK_CHECK 调教者幼稚系数 *2 错改 *1',
    file: 'ere/system/train/source-check.js',
    find: `  if (EraChara.get(era_flag.player).talent.get(132)) {
    // 调教者幼稚
    local *= 2;
  }`,
    replace: `  if (EraChara.get(era_flag.player).talent.get(132)) {
    // 调教者幼稚（变异：系数错改 *1）
    local *= 1;
  }`,
    tests: ['source-check'],
    must_mention: '十一项乘算系数各自方向正确',
  },
  {
    desc: 'M9859 TARGET_MILK_CHECK 贫乳系数 0.5 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `  if (tal(109)) {
    // 贫乳
    local = times(local, 0.5);
  }`,
    replace: `  if (tal(109)) {
    // 贫乳（变异：系数错改 1.0）
    local = times(local, 1.0);
  }`,
    tests: ['source-check'],
    must_mention: '十一项乘算系数各自方向正确',
  },
  {
    desc: 'M9860 TARGET_MILK_CHECK 绝壁系数 0.2 错改 1.0',
    file: 'ere/system/train/source-check.js',
    find: `  if (tal(116)) {
    // 绝壁
    local = times(local, 0.2);
  }`,
    replace: `  if (tal(116)) {
    // 绝壁（变异：系数错改 1.0）
    local = times(local, 1.0);
  }`,
    tests: ['source-check'],
    must_mention: '十一项乘算系数各自方向正确',
  },
  {
    desc: 'M9861 TARGET_MILK_CHECK 三档判定 > ejac*2 错改 >= ejac*2',
    file: 'ere/system/train/source-check.js',
    find: '  if (total > ejac * 2) {',
    replace: '  if (total >= ejac * 2) {',
    tests: ['source-check'],
    must_mention: 'TARGET_MILK_CHECK：三档判定边界',
  },
  {
    desc: 'M9862 TARGET_MILK_CHECK 大量档 EXPLV 最低档条件删',
    file: 'ere/system/train/source-check.js',
    find: `  if (grade === 2) {
    add_lose(0, 20);
    add_lose(1, 100);
    if (exp54 < EXPLV[1]) {`,
    replace: `  if (grade === 2) {
    add_lose(0, 20);
    add_lose(1, 100);
    if (false) {`,
    tests: ['source-check'],
    must_mention: '恒加异常经验',
  },
  {
    desc: 'M9863 TARGET_MILK_CHECK 异常经验条件误加性别门槛（应恒不带门槛，区别于 TARGET_EJAC_CHECK）',
    file: 'ere/system/train/source-check.js',
    find: `    era.print(\`\${callname}的乳头喷出了大量的母乳。\`);
    era.print('喷奶经验+2');
    if (exp54 === 0) {`,
    replace: `    era.print(\`\${callname}的乳头喷出了大量的母乳。\`);
    era.print('喷奶经验+2');
    if (exp54 === 0 && !tal(122)) {`,
    tests: ['source-check'],
    must_mention: '恒加异常经验',
  },
  {
    desc: 'M9864 TARGET_MILK_CHECK 普通档胸部污渍位 16 错改 32',
    file: 'ere/system/train/source-check.js',
    find: `EraChara.get(cid).exp.set(54, EraChara.get(cid).exp.get(54) + 1);
    EraChara.get(cid).stain.set(5, EraChara.get(cid).stain.get(5) | 16);`,
    replace: `    EraChara.get(cid).exp.set(54, EraChara.get(cid).exp.get(54) +  1);
    EraChara.get(cid).stain.set(5, EraChara.get(cid).stain.get(5) |  32);`,
    tests: ['source-check'],
    must_mention: 'TARGET_MILK_CHECK：普通档',
  },
  {
    desc: 'M9865 TARGET_MILK_CHECK 大量档喷奶经验 += 2 错改 += 1',
    file: 'ere/system/train/source-check.js',
    find: `EraChara.get(cid).exp.set(54, EraChara.get(cid).exp.get(54) + 2);
    EraChara.get(cid).stain.set(5, EraChara.get(cid).stain.get(5) | 16);`,
    replace: `    EraChara.get(cid).exp.set(54, EraChara.get(cid).exp.get(54) +  1);
    EraChara.get(cid).stain.set(5, EraChara.get(cid).stain.get(5) |  16);`,
    tests: ['source-check'],
    must_mention: 'TARGET_MILK_CHECK：大量档（BASE:3 > EJAC*2）',
  },
  {
    desc: 'M9866 TARGET_MILK_CHECK 搾乳器检查 TEQUIP:90 条件删（覆盖时仍会累加）',
    file: 'ere/system/train/source-check.js',
    find: `era_tflag.set(11, era_tflag.get(11) + 1);
    if (EraChara.get(cid).tequip.get(16) && !EraChara.get(cid).tequip.get(90)) {
      era_tflag.set(35, era_tflag.get(35) + 1);
    }`,
    replace: `    era_tflag.set(11, era_tflag.get(11) +  1);
    if (EraChara.get(cid).tequip.get(16)) {
      era_tflag.set(35, era_tflag.get(35) +  1);
    }`,
    tests: ['source-check'],
    must_mention: '搾乳器检查',
  },
  {
    desc: 'M9867 TARGET_MILK_CHECK 大量档对象喷乳 TFLAG:11 += 2 错改 += 1',
    file: 'ere/system/train/source-check.js',
    find: 'era_tflag.set(11, era_tflag.get(11) + 2);',
    replace: '    era_tflag.set(11, era_tflag.get(11) +  1);',
    tests: ['source-check'],
    must_mention: 'TARGET_MILK_CHECK：大量档（BASE:3 > EJAC*2）',
  },

  // —— #459（COMF3_自慰 头部升格跳转补齐）——
  {
    desc: 'M9529 com3 头部升格跳转删除（jump_advanced(3) 整段拿掉，PREVCOM 升格条件失效）',
    file: 'ere/system/train/com-caress.js',
    find: 'async function com3(com_context) {\n  // 头部升格跳转（LOCAL = 3 → CASE 3：自慰 → 口交时自慰 → 125）\n  const jumped = await jump_advanced(3, com_context);\n  if (jumped !== false) {\n    return jumped;\n  }\n\n  const { target, player } = com_context;',
    replace: `async function com3(com_context) {
  // 变异：升格跳转整段删除
  const { target, player } = com_context;`,
    tests: ['com-caress'],
    must_mention: '升格跳转：PREVCOM ∈ {31,123,124,126,127}',
  },

  // —— #461（SOURCE_CHECK_AUTO 新逻辑 + EQUIP_COM 接入核实）——
  {
    desc: 'M9769 AUTO ANTI/LIKE 门槛：source_check_up_anti() 调用删（专属门槛失去 ANTI 分支）',
    file: 'ere/system/train/source-check.js',
    find: `      source_check_up_anti();
      source_check_up_like();`,
    replace: `      source_check_up_like();`,
    tests: ['source-check'],
    must_mention: 'AUTO 专属门槛',
  },
  {
    desc: 'M9770 AUTO ANTI/LIKE 门槛：PLAYER==MASTER 条件删（助手调教也能结算 ANTI/LIKE）',
    file: 'ere/system/train/source-check.js',
    find: `  if (EraChara.get(cid).cflag.get(1) === 0 && player === MASTER) {`,
    replace: `  if (EraChara.get(cid).cflag.get(1) === 0) {`,
    tests: ['source-check'],
    must_mention: 'AUTO 专属门槛',
  },
  {
    desc: 'M9771 AUTO ANTI/LIKE 门槛：CFLAG:1==0 条件取反（反抗刻印生效时反而结算）',
    file: 'ere/system/train/source-check.js',
    find: `  if (EraChara.get(cid).cflag.get(1) === 0 && player === MASTER) {`,
    replace: `  if (EraChara.get(cid).cflag.get(1) !== 0 && player === MASTER) {`,
    tests: ['source-check'],
    must_mention: 'AUTO 专属门槛',
  },
  {
    desc: 'M9772 SOURCE_CHECK_UP_ANTI：反感追加写入的 UP id 错（11 → 12）',
    file: 'ere/system/train/source-check.js',
    find: '  add_up(11, src(15)); // 反感追加 → 反感',
    replace: '  add_up(12, src(15)); // 变异：UP id 误写',
    tests: ['source-check'],
    must_mention: 'AUTO 专属门槛',
  },
  {
    desc: 'M9773 AUTO_NUM_CHECK 倍率表：第 1 档 1.25 → 1.3',
    file: 'ere/system/train/source-check.js',
    find: '    m = 1.25;',
    replace: '    m = 1.3;',
    tests: ['source-check'],
    must_mention: '八档倍率表',
  },
  {
    desc: 'M9774 AUTO_NUM_CHECK 倍率表：第 2 档 1.5 → 1.6',
    file: 'ere/system/train/source-check.js',
    find: '    m = 1.5;',
    replace: '    m = 1.6;',
    tests: ['source-check'],
    must_mention: '八档倍率表',
  },
  {
    desc: 'M9775 AUTO_NUM_CHECK 倍率表：第 3 档门槛 < 15 抬到 < 16',
    file: 'ere/system/train/source-check.js',
    find: '  } else if (rate < 15) {',
    replace: '  } else if (rate < 16) {',
    tests: ['source-check'],
    must_mention: '八档倍率表',
  },
  {
    desc: 'M9776 AUTO_NUM_CHECK 倍率表：末档 9.9 → 9.5',
    file: 'ere/system/train/source-check.js',
    find: '    m = 9.9;',
    replace: '    m = 9.5;',
    tests: ['source-check'],
    must_mention: '八档倍率表',
  },
  {
    desc: 'M9777 AUTO_NUM_CHECK 跳过逻辑：UP:14 例外删（14 也被当作跳过处理）',
    file: 'ere/system/train/source-check.js',
    find: '    if (i >= 11 && i !== 14) {',
    replace: '    if (i >= 11) {',
    tests: ['source-check'],
    must_mention: 'UP:14 是例外不跳',
  },
  {
    desc: 'M9778 AUTO_NUM_CHECK 跳过逻辑：跳过起点 >= 11 收窄成 > 11（UP:11 不再跳过）',
    file: 'ere/system/train/source-check.js',
    find: '    if (i >= 11 && i !== 14) {',
    replace: '    if (i > 11 && i !== 14) {',
    tests: ['source-check'],
    must_mention: 'UP:14 是例外不跳',
  },
  {
    desc: 'M9779 AUTO handler Block A：UP:0 减半行删（气力 0 时快乐不再减半）',
    file: 'ere/system/train/source-check.js',
    find: '  // 气力 0 的快乐减半（TFLAG:201 豁免）\n  if (EraChara.get(cid).base.get(1) <= 0 && tflag(201) !== 1) {\n    set_up(0, idiv(up(0), 2));\n    set_up(1, idiv(up(1), 2));\n    set_up(2, idiv(up(2), 2));\n    set_up(14, idiv(up(14), 2));\n  }',
    replace:
      '  // 气力 0 的快乐减半（TFLAG:201 豁免）\n  if (EraChara.get(cid).base.get(1) <= 0 && tflag(201) !== 1) {\n    set_up(1, idiv(up(1), 2));\n    set_up(2, idiv(up(2), 2));\n    set_up(14, idiv(up(14), 2));\n  }',
    tests: ['source-check'],
    must_mention: '两处气力 0 减半块',
  },
  {
    desc: 'M9780 AUTO handler Block A：BASE:1 <= 0 边界收窄成 < 0（气力恰为 0 时不再减半）',
    file: 'ere/system/train/source-check.js',
    find: '  // 气力 0 的快乐减半（TFLAG:201 豁免）\n  if (EraChara.get(cid).base.get(1) <= 0 && tflag(201) !== 1) {',
    replace:
      '  // 气力 0 的快乐减半（TFLAG:201 豁免）\n  if (EraChara.get(cid).base.get(1) < 0 && tflag(201) !== 1) {',
    tests: ['source-check'],
    must_mention: '两处气力 0 减半块',
  },
  {
    desc: 'M9781 AUTO handler Block B：减半数组漏 UP:9（AUTO_NUM_CHECK 放大后不再减半）',
    file: 'ere/system/train/source-check.js',
    find: '  // 气力 0 的感情减半与损耗加倍（手动路径与 AUTO 同款，AUTO 侧照写没有\n  // TFLAG:201 豁免）\n  if (EraChara.get(cid).base.get(1) <= 0) {\n    for (const k of [3, 4, 5, 7, 9, 13]) {',
    replace:
      '  // 气力 0 的感情减半与损耗加倍（手动路径与 AUTO 同款，AUTO 侧照写没有\n  // TFLAG:201 豁免）\n  if (EraChara.get(cid).base.get(1) <= 0) {\n    for (const k of [3, 4, 5, 7, 13]) {',
    tests: ['source-check'],
    must_mention: '两处气力 0 减半块',
  },
  {
    desc: 'M9782 AUTO handler Block B：BASE:1 <= 0 边界收窄成 < 0（气力恰为 0 时不再减半加倍）',
    file: 'ere/system/train/source-check.js',
    find: '  // 气力 0 的感情减半与损耗加倍（手动路径与 AUTO 同款，AUTO 侧照写没有\n  // TFLAG:201 豁免）\n  if (EraChara.get(cid).base.get(1) <= 0) {\n    for (const k of [3, 4, 5, 7, 9, 13]) {',
    replace:
      '  // 气力 0 的感情减半与损耗加倍（手动路径与 AUTO 同款，AUTO 侧照写没有\n  // TFLAG:201 豁免）\n  if (EraChara.get(cid).base.get(1) < 0) {\n    for (const k of [3, 4, 5, 7, 9, 13]) {',
    tests: ['source-check'],
    must_mention: '两处气力 0 减半块',
  },
  {
    desc: 'M9784 PALAM_UP_CHECK_MINI：ORDER 删 UPID 14（乳房绝顶的 DOWN 不再折进 delta）',
    file: 'ere/system/train/source-check.js',
    find: `function palam_up_check_mini() {
  const ORDER = [0, 1, 2, 14, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15];`,
    replace: `function palam_up_check_mini() {
  const ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15];`,
    tests: ['source-check'],
    must_mention: '乳房绝顶的回落：10000 + 312 - 9000',
  },
  {
    desc: 'M9785 SOURCE_CHECK：down_map.clear() 删（DOWN 跨回合残留）',
    file: 'ere/system/train/source-check.js',
    find: '  down_map.clear();\n\n  if (!auto) {',
    replace: '  if (!auto) {',
    tests: ['source-check'],
    must_mention: '不跨回合残留 DOWN',
  },
  {
    desc: 'M9786 AUTO handler：气力０的损耗漏掉 +80（损耗当场生效但少了固定一档）',
    file: 'ere/system/train/source-check.js',
    find: `    set_lose(0, lose_base(cid, 0) * 2 + 80);
  }

  if (!auto) {`,
    replace: `    set_lose(0, lose_base(cid, 0) * 2); // 变异：漏掉 +80
  }

  if (!auto) {`,
    tests: ['source-check'],
    must_mention: 'base:31:0 初始 1450，扣减 Block B 写入的 80 损耗',
  },
  {
    desc: 'M9787 PALAM_UP_CHECK_MINI：ORDER 末位 15 删（局部绝顶的 DOWN 不再折进 delta）',
    file: 'ere/system/train/source-check.js',
    find: `function palam_up_check_mini() {
  const ORDER = [0, 1, 2, 14, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15];`,
    replace: `function palam_up_check_mini() {
  const ORDER = [0, 1, 2, 14, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];`,
    tests: ['source-check'],
    must_mention: '局部绝顶的回落：10000 + 1000 - 9000',
  },
  // —— #460（COMF203_カビ犬／COMF205_腐れ豚 变异覆盖补齐）——
  {
    desc: 'M9829 怪物开战损耗的等级缩放删（203 的气力损耗 LOSEBASE:1）',
    file: 'ere/system/train/com-colosseum.js',
    find: '    open_lose0: (level, weak) => monster_lose0(level, weak),\n    open_lose1: (level) => level * 20,',
    replace:
      '    open_lose0: (level, weak) => monster_lose0(level, weak),\n    open_lose1: () => 5, // 变异：气力损耗等级缩放删',
    tests: ['com-colosseum'],
    must_mention: '霉菌犬',
  },
  {
    desc: 'M9830 怪物败北追加伤害删（203 的 extra_lose）',
    file: 'ere/system/train/com-colosseum.js',
    find: "    extra_lose: ['level', 'level'], // [L9, L9]",
    replace: '    extra_lose: [0, 0], // 变异：败北追加伤害删',
    tests: ['com-colosseum'],
    must_mention: '气力有余的败北支',
  },
  {
    desc: 'M9831 怪物收入倍率表改坏（203 的 ×2 改 ×3）',
    file: 'ere/system/train/com-colosseum.js',
    find: '    income: (lose0) => lose0 * 2,',
    replace: '    income: (lose0) => lose0 * 3,',
    tests: ['com-colosseum'],
    must_mention: '死亡斗场收入 × 2',
  },
  {
    desc: 'M9832 怪物开战损耗的体力值算法改坏（205 的 ×25÷10 缩放删）',
    file: 'ere/system/train/com-colosseum.js',
    find: '    open_lose0: (level, weak) => monster_lose0(idiv(level * 25, 10), weak),',
    replace:
      '    open_lose0: (level, weak) => monster_lose0(level, weak), // 变异：×25÷10 缩放删',
    tests: ['com-colosseum'],
    must_mention: '腐烂猪',
  },
  {
    desc: 'M9833 怪物开战损耗的等级缩放删（205 的气力损耗 LOSEBASE:1）',
    file: 'ere/system/train/com-colosseum.js',
    find: '    open_lose0: (level, weak) => monster_lose0(idiv(level * 25, 10), weak),\n    open_lose1: (level) => level * 20,',
    replace:
      '    open_lose0: (level, weak) => monster_lose0(idiv(level * 25, 10), weak),\n    open_lose1: () => 5, // 变异：气力损耗等级缩放删',
    tests: ['com-colosseum'],
    must_mention: '胜利支',
  },
  {
    desc: 'M9834 怪物败北追加伤害删（205 的 extra_lose）',
    file: 'ere/system/train/com-colosseum.js',
    find: "    threshold: (level) => 4 * level, // IF RESULT < (4 * CFLAG:0:9)\n    extra_lose: ['level*2', 'level*2'],",
    replace:
      '    threshold: (level) => 4 * level, // IF RESULT < (4 * CFLAG:0:9)\n    extra_lose: [0, 0], // 变异：败北追加伤害删',
    tests: ['com-colosseum'],
    must_mention: '气力有余的败北支',
  },
  {
    desc: 'M9835 怪物收入倍率表改坏（205 的 ×4 改 ×5）',
    file: 'ere/system/train/com-colosseum.js',
    find: '    income: (lose0) => lose0 * 4,',
    replace: '    income: (lose0) => lose0 * 5,',
    tests: ['com-colosseum'],
    must_mention: '死亡斗场收入 × 4',
  },
  {
    desc: 'M9900 ablup10：需要特殊素质门槛越界值',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) => c.lv >= 5 && c.talent(85) === 0 && c.talent(86) === 0,',
    replace:
      '        when: (c) => c.lv > 5 && c.talent(85) === 0 && c.talent(86) === 0,',
    tests: ['ablup'],
    must_mention: 'ablup10：两档终止判定',
  },
  {
    desc: 'M9901 ablup10：已达最高级门槛越界值',
    file: 'ere/system/train/ablup.js',
    find: "      {\n        // 爱慕/盲从解锁\n        reason: 'talent',\n        when: (c) => c.lv >= 5 && c.talent(85) === 0 && c.talent(86) === 0,\n        lines: '需要特殊素质才能继续提升',\n      },\n      { reason: 'max', when: (c) => c.lv >= 10, lines: '已达最高级' },",
    replace:
      "      {\n        // 爱慕/盲从解锁\n        reason: 'talent',\n        when: (c) => c.lv >= 5 && c.talent(85) === 0 && c.talent(86) === 0,\n        lines: '需要特殊素质才能继续提升',\n      },\n      { reason: 'max', when: (c) => c.lv > 10, lines: '已达最高级' },",
    tests: ['ablup'],
    must_mention: 'ablup10：两档终止判定',
  },
  {
    desc: 'M9902 ablup10：Lv0 恐怖点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '      a: { table: [10, 150, 1000, 3000, 8000, 12000, 25000, 0, 0, 0] },',
    replace:
      '      a: { table: [11, 150, 1000, 3000, 8000, 12000, 25000, 0, 0, 0] },',
    tests: ['ablup'],
    must_mention: 'ablup10：Lv0 梯子字面值',
  },
  {
    desc: 'M9903 ablup10：反抗心 A 倍率',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 11, factor: { a: 2.0, b: 1.5, c: 1.2, d: 1.5 } }, // 反抗心',
    replace:
      '      { talent: 11, factor: { a: 2.2, b: 1.5, c: 1.2, d: 1.5 } }, // 反抗心',
    tests: ['ablup'],
    must_mention: '反抗心 A×2.00',
  },
  {
    desc: 'M9904 ablup10：异常经验豁免素质爱慕的比较方向反转',
    file: 'ere/system/train/ablup.js',
    find: '        c.talent(73) === 0 &&\n        c.talent(85) === 0 &&\n        c.talent(86) === 0;',
    replace:
      '        c.talent(73) === 0 &&\n        c.talent(85) === 1 &&\n        c.talent(86) === 0;',
    tests: ['ablup'],
    must_mention: '异常经验门槛（E=1），六项素质任一命中可免',
  },
  {
    desc: 'M9905 ablup10：Lv4→5 异常经验门槛值',
    file: 'ere/system/train/ablup.js',
    find: '      if (exempt && c.lv === 4) return { e: 1 };\n      if (exempt && c.lv === 7) return { e: 2 };',
    replace:
      '      if (exempt && c.lv === 4) return { e: 2 };\n      if (exempt && c.lv === 7) return { e: 2 };',
    tests: ['ablup'],
    must_mention: '异常经验门槛',
  },
  {
    desc: 'M9906 ablup10：重试文案误加句号',
    file: 'ere/system/train/ablup.js',
    find: "      era.print(opt.blocked_text ?? '未满足条件');",
    replace: "      era.print(opt.blocked_text ?? '未满足条件。');",
    tests: ['ablup'],
    must_mention: '无句号',
  },
  {
    desc: 'M9907 ablup10：成功购买写入等级改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  10: {\n    id: 10,',
    replace: '  10: {\n    id: 10,\n    level_delta: 2, // 变异：升级改写 +2',
    tests: ['ablup'],
    must_mention: '写入 chara(cid).system.顺从',
  },
  {
    desc: 'M9908 ablup11：需要特殊素质门槛越界值',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) => c.lv >= 5 && c.talent(73) === 0 && c.talent(76) === 0,',
    replace:
      '        when: (c) => c.lv > 5 && c.talent(73) === 0 && c.talent(76) === 0,',
    tests: ['ablup'],
    must_mention: 'ablup11：两档终止判定',
  },
  {
    desc: 'M9909 ablup11：已达最高级门槛越界值',
    file: 'ere/system/train/ablup.js',
    find: "        when: (c) => c.lv >= 5 && c.talent(73) === 0 && c.talent(76) === 0,\n        lines: '需要特殊素质才能继续提升',\n      },\n      { reason: 'max', when: (c) => c.lv >= 10, lines: '已达最高级' },",
    replace:
      "        when: (c) => c.lv >= 5 && c.talent(73) === 0 && c.talent(76) === 0,\n        lines: '需要特殊素质才能继续提升',\n      },\n      { reason: 'max', when: (c) => c.lv > 10, lines: '已达最高级' },",
    tests: ['ablup'],
    must_mention: 'ablup11：两档终止判定',
  },
  {
    desc: 'M9910 ablup11：Lv0 欲情点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '        table: [5, 50, 1000, 5000, 12000, 20000, 30000, 50000, 80000, 150000],',
    replace:
      '        table: [6, 50, 1000, 5000, 12000, 20000, 30000, 50000, 80000, 150000],',
    tests: ['ablup'],
    must_mention: 'ablup11：Lv0 梯子字面值',
  },
  {
    desc: 'M9911 ablup11：看重贞操倍率',
    file: 'ere/system/train/ablup.js',
    find: '        talent: 30, // 看重贞操\n        factor: { a: 1.5 },',
    replace: '        talent: 30, // 看重贞操\n        factor: { a: 1.6 },',
    tests: ['ablup'],
    must_mention: '看重贞操',
  },
  {
    desc: 'M9912 ablup11：Lv4→5 异常经验门槛值',
    file: 'ere/system/train/ablup.js',
    find: '      if (exempt && c.lv === 4) return { e: 1 };\n      if (exempt && c.lv === 7) return { e: 3 };',
    replace:
      '      if (exempt && c.lv === 4) return { e: 2 };\n      if (exempt && c.lv === 7) return { e: 3 };',
    tests: ['ablup'],
    must_mention: '异常经验门槛（E=1）可被开放跳过',
  },
  {
    desc: 'M9913 ablup11：手写状态文案 bit2 误加尾随空格',
    file: 'ere/system/train/ablup.js',
    find: "const POINT_EXP_PARTS = [\n  [1, '点数不足 '],\n  [2, '经验不足'],\n];",
    replace:
      "const POINT_EXP_PARTS = [\n  [1, '点数不足 '],\n  [2, '经验不足 '],\n];",
    tests: ['ablup'],
    must_mention: '看重贞操×1.50',
  },
  {
    desc: 'M9914 ablup11：成功购买写入等级改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  11: {\n    id: 11,',
    replace: '  11: {\n    id: 11,\n    level_delta: 2, // 变异：升级改写 +2',
    tests: ['ablup'],
    must_mention: '写入 chara(cid).system.欲望',
  },
  {
    desc: 'M9915 ablup12：已达最高级门槛越界值',
    file: 'ere/system/train/ablup.js',
    find: "    blocked: [\n      { reason: 'max', when: (c) => c.lv >= 10, lines: '已达最高级' },\n      {\n        reason: 'combo',\n        when: (c) =>\n          c.lv + c.read(['abl', 15]) >= 15 &&\n          c.read(['juel', 7]) < c.lv * c.lv * 1000,\n        lines: (c) => `技巧(${c.lv})＋话术(${c.read(['abl', 15])})上限为15`,\n      },\n    ],",
    replace:
      "    blocked: [\n      { reason: 'max', when: (c) => c.lv > 10, lines: '已达最高级' },\n      {\n        reason: 'combo',\n        when: (c) =>\n          c.lv + c.read(['abl', 15]) >= 15 &&\n          c.read(['juel', 7]) < c.lv * c.lv * 1000,\n        lines: (c) => `技巧(${c.lv})＋话术(${c.read(['abl', 15])})上限为15`,\n      },\n    ],",
    tests: ['ablup'],
    must_mention: '已达最高级；技巧+话术组合上限',
  },
  {
    desc: 'M9916 ablup12：技巧+话术组合上限越界值',
    file: 'ere/system/train/ablup.js',
    find: "    blocked: [\n      { reason: 'max', when: (c) => c.lv >= 10, lines: '已达最高级' },\n      {\n        reason: 'combo',\n        when: (c) =>\n          c.lv + c.read(['abl', 15]) >= 15 &&\n          c.read(['juel', 7]) < c.lv * c.lv * 1000,\n        lines: (c) => `技巧(${c.lv})＋话术(${c.read(['abl', 15])})上限为15`,\n      },\n    ],",
    replace:
      "    blocked: [\n      { reason: 'max', when: (c) => c.lv >= 10, lines: '已达最高级' },\n      {\n        reason: 'combo',\n        when: (c) =>\n          c.lv + c.read(['abl', 15]) > 15 &&\n          c.read(['juel', 7]) < c.lv * c.lv * 1000,\n        lines: (c) => `技巧(${c.lv})＋话术(${c.read(['abl', 15])})上限为15`,\n      },\n    ],",
    tests: ['ablup'],
    must_mention: '技巧+话术组合上限单行',
  },
  {
    desc: 'M9917 ablup12：Lv0 习得点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '      a: { table: [1, 25, 200, 3000, 8000, 12000, 16000, 22000, 28000, 35000] },',
    replace:
      '      a: { table: [2, 25, 200, 3000, 8000, 12000, 16000, 22000, 28000, 35000] },',
    tests: ['ablup'],
    must_mention: '不显示金钱提示、不检查 bit2/bit4',
  },
  {
    desc: 'M9918 ablup12：自我训练金钱不足门槛值',
    file: 'ere/system/train/ablup.js',
    find: '            when: (s) => !s.combo_break && s.self_training && s.money < 5000,',
    replace:
      '            when: (s) => !s.combo_break && s.self_training && s.money < 4000,',
    tests: ['ablup'],
    must_mention: '两段文案应以空格分隔',
  },
  {
    desc: 'M9919 ablup12：自我训练 bit2 门槛阈值',
    file: 'ere/system/train/ablup.js',
    find: '              s.master_abl12 > s.flag30 + 1, // 魔王技巧超过爱或淫乱人数+1 不可自我训练',
    replace:
      '              s.master_abl12 > s.flag30 + 2, // 魔王技巧超过爱或淫乱人数+1 不可自我训练',
    tests: ['ablup'],
    must_mention: 'bit2 用"人数不足"文案显示魔王技巧超过爱或淫乱人数+1',
  },
  {
    desc: 'M9920 ablup12：自我训练金钱扣款额',
    file: 'ere/system/train/ablup.js',
    find: '      era_flag.money -= 5000;',
    replace: '      era_flag.money -= 4000;',
    tests: ['ablup'],
    must_mention: '各 5000',
  },
  {
    desc: 'M9921 ablup12：手写状态文案 bit4 制表符丢失',
    file: 'ere/system/train/ablup.js',
    find: "  [4, '金钱不足\\t'],",
    replace: "  [4, '金钱不足'],",
    tests: ['ablup'],
    must_mention: '两段文案应以空格分隔',
  },
  {
    desc: 'M9922 ablup13：Lv5 侍奉精神门槛越界值',
    file: 'ere/system/train/ablup.js',
    find: "        when: (c) => (c.lv >= 5 && c.read(['abl', 16]) < 5) || c.lv >= 10,",
    replace:
      "        when: (c) => (c.lv >= 5 && c.read(['abl', 16]) <= 5) || c.lv >= 10,",
    tests: ['ablup'],
    must_mention: 'Lv5 靠侍奉精神越过上限',
  },
  {
    desc: 'M9923 ablup13：Lv0 习得点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '        table: [5, 400, 1000, 3000, 6000, 9000, 12000, 16000, 20000, 25000],',
    replace:
      '        table: [6, 400, 1000, 3000, 6000, 9000, 12000, 16000, 20000, 25000],',
    tests: ['ablup'],
    must_mention: '成功购买写入 abl:cid:13',
  },
  {
    desc: 'M9924 ablup13：组合上限突破价系数',
    file: 'ere/system/train/ablup.js',
    find: "      const other = c.read(['abl', 14]);\n      const temp = Math.max(c.lv, other);\n      return c.lv + other >= 10 ? { a: temp * temp * 500 } : {};",
    replace:
      "      const other = c.read(['abl', 14]);\n      const temp = Math.max(c.lv, other);\n      return c.lv + other >= 10 ? { a: temp * temp * 400 } : {};",
    tests: ['ablup'],
    must_mention: 'TEMP²×500，侍奉精神分级折扣仍在其后叠加',
  },
  {
    desc: 'M9925 ablup13：侍奉精神分级折扣第二档倍率',
    file: 'ere/system/train/ablup.js',
    find: '  [6, 0.95],',
    replace: '  [6, 0.9],',
    tests: ['ablup'],
    must_mention: 'TEMP²×500，侍奉精神分级折扣仍在其后叠加',
  },
  {
    desc: 'M9926 ablup13：成功购买写入等级改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 1,\n  );',
    replace:
      '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 2,\n  );',
    tests: ['ablup'],
    must_mention: '同域直接 era.add',
  },
  {
    desc: 'M9927 ablup13：Lv5 起门槛提示文案等级偏移',
    file: 'ere/system/train/ablup.js',
    find: "      } else {\n        era.print(\n          `${era.get('ablname:16')}LV${s.lv + 1}以上(现在LV${c.read(['abl', 16])})且`,\n        );\n      }",
    replace:
      "      } else {\n        era.print(\n          `${era.get('ablname:16')}LV${s.lv + 2}以上(现在LV${c.read(['abl', 16])})且`,\n        );\n      }",
    tests: ['ablup'],
    must_mention: 'Lv5 前后切换门槛提示文案',
  },
  {
    desc: 'M9928 ablup14：已达最高级门槛越界值',
    file: 'ere/system/train/ablup.js',
    find: "    blocked: [\n      { reason: 'max', when: (c) => c.lv >= 10, lines: '已达最高级' },\n      {\n        reason: 'combo',\n        when: (c) => {\n          const temp = Math.max(c.lv, c.read(['abl', 13]));",
    replace:
      "    blocked: [\n      { reason: 'max', when: (c) => c.lv > 10, lines: '已达最高级' },\n      {\n        reason: 'combo',\n        when: (c) => {\n          const temp = Math.max(c.lv, c.read(['abl', 13]));",
    tests: ['ablup'],
    must_mention: '已达最高级；组合上限溢出两行提示',
  },
  {
    desc: 'M9929 ablup14：Lv0 习得点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '      a: { table: [1, 10, 100, 1500, 4000, 5000, 6500, 8000, 10000, 15000] },',
    replace:
      '      a: { table: [2, 10, 100, 1500, 4000, 5000, 6500, 8000, 10000, 15000] },',
    tests: ['ablup'],
    must_mention: 'EXP 门槛行前导 6 个 NBSP+全角空格对齐',
  },
  {
    desc: 'M9931 ablup14：EXP 门槛行前导空格丢失一格',
    file: 'ere/system/train/ablup.js',
    find: "          `${NBSP.repeat(6)}${era.get('expname:5')}　${s.exp5}/${s.b}`,",
    replace:
      "          `${NBSP.repeat(5)}${era.get('expname:5')}　${s.exp5}/${s.b}`,",
    tests: ['ablup'],
    must_mention: 'EXP 门槛行前导 6 个 NBSP',
  },
  {
    desc: 'M9932 ablup14：成功购买写入等级改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 1,\n  );',
    replace:
      '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 2,\n  );',
    tests: ['ablup'],
    must_mention: '写入 abl:cid:14',
  },
  {
    desc: 'M9933 ablup14：性交中毒第二档折扣倍率',
    file: 'ere/system/train/ablup.js',
    find: '  [6, 0.95],',
    replace: '  [6, 0.9],',
    tests: ['ablup'],
    must_mention: '性交中毒(ABL:30)分级折扣',
  },
  {
    desc: 'M9934 ablup15：已达最高级门槛越界值',
    file: 'ere/system/train/ablup.js',
    find: "    blocked: [\n      { reason: 'max', when: (c) => c.lv >= 10, lines: '已达最高级' },\n      {\n        reason: 'combo',\n        when: (c) =>\n          c.read(['abl', 12]) + c.lv >= 15 &&",
    replace:
      "    blocked: [\n      { reason: 'max', when: (c) => c.lv > 10, lines: '已达最高级' },\n      {\n        reason: 'combo',\n        when: (c) =>\n          c.read(['abl', 12]) + c.lv >= 15 &&",
    tests: ['ablup'],
    must_mention: '已达最高级；技巧+话术组合上限单行',
  },
  {
    desc: 'M9935 ablup15：技巧+话术组合上限越界值',
    file: 'ere/system/train/ablup.js',
    find: "          c.read(['abl', 12]) + c.lv >= 15 &&\n          c.read(['juel', 7]) < c.lv * c.lv * 1000,",
    replace:
      "          c.read(['abl', 12]) + c.lv > 15 &&\n          c.read(['juel', 7]) < c.lv * c.lv * 1000,",
    tests: ['ablup'],
    must_mention: '技巧+话术组合上限单行',
  },
  {
    desc: 'M9936 ablup15：Lv0 习得点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '      a: { table: [1, 10, 100, 1500, 3000, 4000, 5200, 7500, 9000, 13000] },',
    replace:
      '      a: { table: [2, 10, 100, 1500, 3000, 4000, 5200, 7500, 9000, 13000] },',
    tests: ['ablup'],
    must_mention: 'ablup15：Lv0 梯子字面值',
  },
  {
    desc: 'M9937 ablup15：bit2 由 AND 误改为 OR',
    file: 'ere/system/train/ablup.js',
    find: '            when: (s) => !s.combo_break && s.exp73 < s.b && s.exp74 < s.c,',
    replace:
      '            when: (s) => !s.combo_break && (s.exp73 < s.b || s.exp74 < s.c),',
    tests: ['ablup'],
    must_mention: 'bit2 需要两条经验轨道同时不足才命中',
  },
  {
    desc: 'M9938 ablup15：EXP 行字面量" or"丢失',
    file: 'ere/system/train/ablup.js',
    find: "          `${NBSP.repeat(6)}${era.get('expname:73')}　${s.exp73}/${s.b} or`,",
    replace:
      "          `${NBSP.repeat(6)}${era.get('expname:73')}　${s.exp73}/${s.b}`,",
    tests: ['ablup'],
    must_mention: 'EXP 行字面量" or"仅出现在第一行',
  },
  {
    desc: 'M9939 ablup15：成功购买写入等级改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 1,\n  );',
    replace:
      '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 2,\n  );',
    tests: ['ablup'],
    must_mention: '写入 abl:cid:15',
  },
  {
    desc: 'M9940 ablup16：入口把关 OR 误改为 AND',
    file: 'ere/system/train/ablup.js',
    find: '          (c.talent(63) === 0 || c.talent(85) === 0 || c.talent(86) === 0),',
    replace:
      '          (c.talent(63) === 0 && c.talent(85) === 0 && c.talent(86) === 0),',
    tests: ['ablup'],
    must_mention: '入口把关用 OR',
  },
  {
    desc: 'M9941 ablup16：Lv0 屈服点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '        table: [\n          100, 1200, 5000, 10000, 30000, 50000, 70000, 100000, 150000, 200000,\n        ],',
    replace:
      '        table: [\n          101, 1200, 5000, 10000, 30000, 50000, 70000, 100000, 150000, 200000,\n        ],',
    tests: ['ablup'],
    must_mention: 'ablup16：Lv0 梯子字面值',
  },
  {
    desc: 'M9942 ablup16：习得轨道固定分母丢失',
    file: 'ere/system/train/ablup.js',
    find: "        info: (s) => [`　　　${era.get('expname:2')}　${s.exp2}/1`],",
    replace:
      "        info: (s) => [`　　　${era.get('expname:2')}　${s.exp2}/2`],",
    tests: ['ablup'],
    must_mention: '固定阈值 1',
  },
  {
    desc: 'M9943 ablup16：顺从门槛比较改为 <=',
    file: 'ere/system/train/ablup.js',
    find: '  return ctx.read(gate.ref) < below_value(gate.below, state, ctx);',
    replace:
      '  return ctx.read(gate.ref) <= below_value(gate.below, state, ctx);',
    tests: ['ablup'],
    must_mention: 'Lv0 梯子字面值，三个选项皆渲染',
  },
  {
    desc: 'M9944 ablup16：成功购买写入等级改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 1,\n  );',
    replace:
      '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 2,\n  );',
    tests: ['ablup'],
    must_mention: '写入 chara(cid).system.侍奉精神',
  },
  {
    desc: 'M9945 ablup17：已达最高级门槛越界值',
    file: 'ere/system/train/ablup.js',
    find: "          c.talent(89) === 0,\n        lines: '需要特殊素质才能继续提升',\n      },\n      { reason: 'max', when: (c) => c.lv >= 10, lines: '已达最高级' },",
    replace:
      "          c.talent(89) === 0,\n        lines: '需要特殊素质才能继续提升',\n      },\n      { reason: 'max', when: (c) => c.lv > 10, lines: '已达最高级' },",
    tests: ['ablup'],
    must_mention: '两档终止判定，四项豁免素质任一命中即可越过 Lv5',
  },
  {
    desc: 'M9946 ablup17：四项豁免素质最后一项 AND 误改为 OR',
    file: 'ere/system/train/ablup.js',
    find: '          c.talent(28) === 0 &&\n          c.talent(89) === 0,',
    replace: '          c.talent(28) === 0 ||\n          c.talent(89) === 0,',
    tests: ['ablup'],
    must_mention: '四项豁免素质任一命中即可越过 Lv5',
  },
  {
    desc: 'M9947 ablup17：Lv0 耻情点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '          100, 1000, 3000, 6000, 12000, 25000, 50000, 80000, 120000, 150000,',
    replace:
      '          101, 1000, 3000, 6000, 12000, 25000, 50000, 80000, 120000, 150000,',
    tests: ['ablup'],
    must_mention: '成功购买写入 chara(cid).system.露出癖',
  },
  {
    desc: 'M9948 ablup17：爱慕分支渲染条件判定值改错',
    file: 'ere/system/train/ablup.js',
    find: "      if (c.talent(85) === 0) {\n        era.print(\n          `${era.get('ablname:11')}LV${s.lv + 1}以上(现在LV${c.read(['abl', 11])})且`,\n        );\n      } else {",
    replace:
      "      if (c.talent(85) === 1) {\n        era.print(\n          `${era.get('ablname:11')}LV${s.lv + 1}以上(现在LV${c.read(['abl', 11])})且`,\n        );\n      } else {",
    tests: ['ablup'],
    must_mention: '无[爱慕]时门槛查欲望，有[爱慕]时改查顺从',
  },
  {
    desc: 'M9950 ablup17：成功购买写入等级改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 1,\n  );',
    replace:
      '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 2,\n  );',
    tests: ['ablup'],
    must_mention: '写入 chara(cid).system.露出癖',
  },
  {
    desc: 'M9951 ablup17：绝顶经验只在 Lv0→1 需要，等级判定改错',
    file: 'ere/system/train/ablup.js',
    find: '        c: c.lv === 0 ? 1 : 0, // 仅 Lv0→1 需要绝顶经验',
    replace: '        c: c.lv === 1 ? 1 : 0, // 仅 Lv0→1 需要绝顶经验',
    tests: ['ablup'],
    must_mention: 'C(绝顶经验)只在 Lv0→1 生效',
  },
  {
    desc: 'M9952 ablup12：技巧+话术组合上限免费突破越界值',
    file: 'ere/system/train/ablup.js',
    find: "      ...(c.lv + c.read(['abl', 15]) >= 15",
    replace: "      ...(c.lv + c.read(['abl', 15]) > 15",
    tests: ['ablup'],
    must_mention: 'decide 阶段提前返回使 A/I 维持清零，等于免费购买',
  },
  {
    desc: 'M9953 ablup15：技巧+话术组合上限免费突破越界值',
    file: 'ere/system/train/ablup.js',
    find: "      return c.read(['abl', 12]) + c.lv >= 15",
    replace: "      return c.read(['abl', 12]) + c.lv > 15",
    tests: ['ablup'],
    must_mention: 'decide 阶段提前返回使 A/B/C/I 维持清零，等于免费购买',
  },

  // ———— issue #467：ABLUP37/39/40/99/100 与能力提升本体 ————
  {
    desc: 'M10500 evaluate_ablup0：阴蒂钝感折扣改错（×1.20 → ×1.10）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 101, factor: { a: 1.2 } }, // 阴蒂钝感',
    replace: '      { talent: 101, factor: { a: 1.1 } }, // 阴蒂钝感',
    tests: ['ablup'],
    must_mention: '阴蒂钝感×1.20',
  },
  {
    desc: 'M10501 evaluate_ablup0：阴蒂敏感折扣改错（×0.80 → ×0.90）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 102, factor: { a: 0.8 } }, // 阴蒂敏感',
    replace: '      { talent: 102, factor: { a: 0.9 } }, // 阴蒂敏感',
    tests: ['ablup'],
    must_mention: '阴蒂敏感×0.80',
  },
  {
    desc: 'M10502 evaluate_ablup1：绝壁折扣改错（×0.65 → ×0.75）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 116, factor: { a: 0.65 } }, // 绝壁',
    replace: '      { talent: 116, factor: { a: 0.75 } }, // 绝壁',
    tests: ['ablup'],
    must_mention: '绝壁×0.65',
  },
  {
    desc: 'M10503 evaluate_ablup1：巨乳加成改错（×1.10 → ×1.20）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 110, factor: { a: 1.1 } }, // 巨乳',
    replace: '      { talent: 110, factor: { a: 1.2 } }, // 巨乳',
    tests: ['ablup'],
    must_mention: '巨乳×1.10、爆乳×1.20',
  },
  {
    desc: 'M10504 evaluate_ablup2：私处钝感的 B 轨加成改错（×1.10 → ×1.20）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 103, factor: { a: 1.2, b: 1.1 } }, // 私处钝感：a/b 加成率不同',
    replace:
      '      { talent: 103, factor: { a: 1.2, b: 1.2 } }, // 私处钝感：a/b 加成率不同',
    tests: ['ablup'],
    must_mention: '私处钝感 A×1.20/B×1.10',
  },
  {
    desc: 'M10505 evaluate_ablup3：A钝感的 B 轨加成改错（×1.10 → ×1.20）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 105, factor: { a: 1.2, b: 1.1 } }, // A钝感',
    replace: '      { talent: 105, factor: { a: 1.2, b: 1.2 } }, // A钝感',
    tests: ['ablup'],
    must_mention: 'A钝感 A×1.20/B×1.10',
  },
  {
    desc: 'M10506 evaluate_ablup4：Lv3 的戒备森严倍率改错（×2.00 → ×2.50）',
    file: 'ere/system/train/ablup.js',
    find: '      // 戒备森严只在 Lv3→2.00、Lv4→3.00 两档\n      { talent: 27, lv: 3, factor: { a: 2.0 } },',
    replace:
      '      // 戒备森严只在 Lv3→2.00、Lv4→3.00 两档\n      { talent: 27, lv: 3, factor: { a: 2.5 } },',
    tests: ['ablup'],
    must_mention: '戒备森严仅在 Lv3(×2.00)/Lv4(×3.00)',
  },
  {
    desc: 'M10507 evaluate_ablup4：Lv4 的戒备森严倍率改错（×3.00 → ×2.00）',
    file: 'ere/system/train/ablup.js',
    find: '      // 戒备森严只在 Lv3→2.00、Lv4→3.00 两档\n      { talent: 27, lv: 3, factor: { a: 2.0 } },\n      { talent: 27, lv: 4, factor: { a: 3.0 } },',
    replace:
      '      // 戒备森严只在 Lv3→2.00、Lv4→3.00 两档\n      { talent: 27, lv: 3, factor: { a: 2.0 } },\n      { talent: 27, lv: 4, factor: { a: 2.0 } },',
    tests: ['ablup'],
    must_mention: '戒备森严仅在 Lv3(×2.00)/Lv4(×3.00)',
  },
  {
    desc: 'M10508 decide_ablup0：RESULT 语义取反（I==0 与 I!=0 互换）',
    file: 'ere/system/train/ablup.js',
    find: '    (opt, index) => state[opt.bit ?? BIT_NAMES[index]] === 0,',
    replace: '    (opt, index) => state[opt.bit ?? BIT_NAMES[index]] !== 0,',
    tests: ['ablup'],
    must_mention: 'JUEL:0 = 1 恰好够阴蒂感觉 Lv0',
  },
  {
    desc: 'M10509 decide_ablup：未登记编号的分发落空改成返回可提升',
    file: 'ere/system/train/ablup.js',
    find: `  const handler = DECIDE_HANDLERS[x];
  if (!handler) return 0;`,
    replace: `  const handler = DECIDE_HANDLERS[x];
  if (!handler) return 1;`,
    tests: ['ablup'],
    must_mention: '编号 20 未登记 decide 分支 → 落空',
  },
  {
    desc: 'M10510 evaluate_ablup37：F 的[容易上瘾]减免改错（-2 → -1）',
    file: 'ere/system/train/ablup.js',
    find: '      if (c.talent(72)) f -= 2; // 容易上瘾',
    replace: '      if (c.talent(72)) f -= 1; // 容易上瘾',
    tests: ['ablup'],
    must_mention: 'F 的素质增减',
  },
  {
    desc: 'M10511 ablup37：淫乱的 B 轨不对称倍率被抹平（0.50 → 0.80）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 76, factor: { a: 0.8, b: 0.5, c: 0.8, d: 0.8 } },',
    replace:
      '      { talent: 76, factor: { a: 0.8, b: 0.8, c: 0.8, d: 0.8 } },',
    tests: ['ablup'],
    must_mention: '淫乱的 B 轨 ×0.50',
  },
  {
    desc: 'M10512 ablup39：戒备森严的分档读错能力（ABL:37 → ABL:39）',
    file: 'ere/system/train/ablup.js',
    find: "          when: (c) => c.read(['abl', 37]) === 4,",
    replace: "          when: (c) => c.read(['abl', 39]) === 4,",
    tests: ['ablup'],
    must_mention: '戒备森严读 ABL:37',
  },
  {
    desc: 'M10513 ablup39：三重上限的突破价改错（lv²×4000 → ×5000）',
    file: 'ere/system/train/ablup.js',
    find: '        extra.a = c.lv * c.lv * 4000;\n        extra.b = c.lv * c.lv * 4000;',
    replace:
      '        extra.a = c.lv * c.lv * 5000;\n        extra.b = c.lv * c.lv * 5000;',
    tests: ['ablup'],
    must_mention: '三重上限时 A/B 覆盖为 lv²×4000',
  },
  {
    desc: 'M10514 ablup40：欲望行的显示等级读错能力（ABL:39 → ABL:40）',
    file: 'ere/system/train/ablup.js',
    find: "        `${era.get('ablname:11')}LV${c.read(['abl', 39]) + 1}以上(现在LV${c.read(['abl', 11])})`,",
    replace:
      "        `${era.get('ablname:11')}LV${c.read(['abl', 40]) + 1}以上(现在LV${c.read(['abl', 11])})`,",
    tests: ['ablup'],
    must_mention: '欲望行显示 ABL:39+1',
  },
  {
    desc: 'M10515 ablup99：刻印阶梯顶档改错（50000 → 5000）',
    file: 'ere/system/train/ablup.js',
    find: '        table: [0, 5000, 10000, 50000],',
    replace: '        table: [0, 5000, 10000, 5000],',
    tests: ['ablup'],
    must_mention: '刻印阶梯 2→10000 / 3→50000',
  },
  {
    desc: 'M10516 ablup100：感觉门槛的显示值改错（mark10+5 → mark10+6）',
    file: 'ere/system/train/ablup.js',
    find: '      era.print(`各处感觉总计${s.lv + 5}以上(现在${s.c})或`);',
    replace: '      era.print(`各处感觉总计${s.lv + 6}以上(现在${s.c})或`);',
    tests: ['ablup'],
    must_mention: '感觉门槛 mark10+5',
  },
  {
    desc: 'M10517 auto_ablup_core：等级行打印条件改错（result >= 0 → > 0）',
    file: 'ere/system/train/ablup.js',
    find: '    if (result >= 0 && info) {',
    replace: '    if (result > 0 && info) {',
    tests: ['ablup'],
    must_mention: 'info=1：每个成功等级都打等级行',
  },
  {
    desc: 'M10518 auto_ablup：卖淫影响的跳过条件取反（0 → 1）',
    file: 'ere/system/train/ablup.js',
    find: '    if (count === 37 && prostitution_effect === 0) continue;',
    replace: '    if (count === 37 && prostitution_effect === 1) continue;',
    tests: ['ablup'],
    must_mention: '卖淫影响缺省 0（负面）→ 37 跳过',
  },
  {
    desc: 'M10519 auto_ablup：位 36 读错位号（36 → 35，与自动化总开关同位）',
    file: 'ere/system/train/ablup.js',
    find: '    if (\n      count > 15 &&\n      auto_getbit(era_flag.game_settings, SETTING_BIT.AUTO_PROMOTE_MAIN_ONLY)\n    )\n      break;',
    replace:
      '    if (\n      count > 15 &&\n      auto_getbit(era_flag.game_settings, SETTING_BIT.AUTO_PROMOTE)\n    )\n      break;',
    tests: ['ablup'],
    must_mention: '循环计数 37 > 15 → 中断，不提升',
  },
  {
    desc: 'M10520 auto_ablup：ARG 指定目标后不还原 TARGET',
    file: 'ere/system/train/ablup.js',
    find: '  era_flag.target = keep_target;',
    replace: '  era_flag.target = arg;',
    tests: ['ablup'],
    must_mention: 'era_flag.target 还原',
  },
  {
    desc: 'M10521 page-ablup：`*` 标记恒不上屏（DECIDE 结果被丢弃）',
    file: 'ere/system/train/ablup-screen.js',
    find: "    const mark = (await decide_ablup(cid, count)) === 1 ? ' *' : '';",
    replace:
      "    const mark = (await decide_ablup(cid, count)) === 1 ? '' : '';",
    tests: ['juel-check'],
    must_mention: 'JUEL:0=1 恰好够 Lv0 的 1 点',
  },
  {
    desc: 'M10522 page-ablup：[99] 行的 `*` 标记恒不上屏',
    file: 'ere/system/train/ablup-screen.js',
    find: "  const mark99 = (await decide_ablup(cid, 99)) === 1 ? ' *' : '';",
    replace: "  const mark99 = (await decide_ablup(cid, 99)) === 1 ? '' : '';",
    tests: ['juel-check'],
    must_mention: '两门槛与屈服珠全达标',
  },
  {
    desc: 'M10523 decide_ablup39：上限条件改错（32+33+39 >= 30 → >= 10）',
    file: 'ere/system/train/ablup.js',
    find: "      c.lv + c.read(['abl', 32]) + c.read(['abl', 33]) >= 30 ? null : s,",
    replace:
      "      c.lv + c.read(['abl', 32]) + c.read(['abl', 33]) >= 10 ? null : s,",
    tests: ['ablup'],
    must_mention: '合计 27：decide 放行',
  },
  {
    desc: 'M10524 page-ablup：[4] 癖好感觉行的 `*` 标记恒不上屏',
    file: 'ere/system/train/ablup-screen.js',
    find: "    const mark_f = (await decide_ablup(cid, 4)) === 1 ? ' *' : '';",
    replace: "    const mark_f = (await decide_ablup(cid, 4)) === 1 ? '' : '';",
    tests: ['juel-check'],
    must_mention: '局部感觉 Lv0 的 1 点够了',
  },
  // ———— #466（M10400-M10479）：ABLUP20-23、ABLUP30-33 ————
  {
    desc: 'M10400 ablup20：入口把关三素质 AND 误改为 OR',
    file: 'ere/system/train/ablup.js',
    find: '          c.talent(80) === 0 &&\n          c.talent(83) === 0 &&\n          c.talent(127) === 0,',
    replace:
      '          (c.talent(80) === 0 || c.talent(83) === 0 || c.talent(127) === 0),',
    tests: ['ablup'],
    must_mention: 'ablup20：三档终止判定',
  },
  {
    desc: 'M10401 ablup20：组合上限越界值',
    file: 'ere/system/train/ablup.js',
    find: "        when: (c) => c.lv + c.read(['abl', 21]) >= 20,",
    replace: "        when: (c) => c.lv + c.read(['abl', 21]) > 20,",
    tests: ['ablup'],
    must_mention: 'ablup20：三档终止判定',
  },
  {
    desc: 'M10402 ablup20：Lv0 欲情点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '        table: [100, 500, 1500, 3000, 5000, 8000, 12000, 15000, 25000, 30000],',
    replace:
      '        table: [110, 500, 1500, 3000, 5000, 8000, 12000, 15000, 25000, 30000],',
    tests: ['ablup'],
    must_mention: '欲情点数×0/100 ……点数不足 经验不足能力不足 ',
  },
  {
    desc: 'M10403 ablup20：淫乱漏掉异常经验 C 的 ×0.80 折扣（乘算在 C 赋值之后才生效）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 76, factor: { a: 0.8, b: 0.8, c: 0.8 } }, // 淫乱（对 c 的 ×0.80 真实生效）',
    replace:
      '      { talent: 76, factor: { a: 0.8, b: 0.8 } }, // 淫乱（对 c 的 ×0.80 真实生效）',
    tests: ['ablup'],
    must_mention:
      'ablup20：异常经验 C 的两段折扣——戒备森严在赋值前（无效）、淫乱在赋值后（×0.80 生效）',
  },
  {
    desc: 'M10404 ablup20：胆怯 A×1.50 改为 ×1.60（只乘 A 的证据）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 10, factor: { a: 1.5 } }, // 胆怯（只乘 a）',
    replace: '      { talent: 10, factor: { a: 1.6 } }, // 胆怯（只乘 a）',
    tests: ['ablup'],
    must_mention: '欲情点数×0/135 ……点数不足 经验不足',
  },
  {
    desc: 'M10405 ablup20：施虐狂 A/B 同乘 ×0.50 改为 ×0.55',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 83, factor: { a: 0.5, b: 0.5 } }, // 施虐狂',
    replace: '      { talent: 83, factor: { a: 0.55, b: 0.55 } }, // 施虐狂',
    tests: ['ablup'],
    must_mention: '欲情点数×50/50 ……经验不足',
  },
  {
    desc: 'M10406 ablup20：购买扣珠改扣施虐快乐经验（JUEL:5 → JUEL:33 侧漏）',
    file: 'ere/system/train/ablup.js',
    find: "        gates: [\n          { ref: ['juel', 5], below: 'a', bit: 1 },\n          { ref: ['exp', 33], below: 'b', bit: 2 },\n          { ref: ['exp', 50], below: 'c', bit: 2 },\n          { ref: ['abl', 11], below: 'lv+1', bit: 4 },\n        ],\n        deduct: [[['juel', 5], 'a']],",
    replace:
      "        gates: [\n          { ref: ['juel', 5], below: 'a', bit: 1 },\n          { ref: ['exp', 33], below: 'b', bit: 2 },\n          { ref: ['exp', 50], below: 'c', bit: 2 },\n          { ref: ['abl', 11], below: 'lv+1', bit: 4 },\n        ],\n        deduct: [[['juel', 33], 'a']],",
    tests: ['ablup'],
    must_mention: '成功购买写入 abl:20、扣欲情点数',
  },
  {
    desc: 'M10407 ablup20：内联状态链尾随空格——bit2 误加空格（与共享 GET_ABLUP_STATE 混同）',
    file: 'ere/system/train/ablup.js',
    find: "  [2, '经验不足'],\n  [4, '能力不足 '],",
    replace: "  [2, '经验不足 '],\n  [4, '能力不足 '],",
    tests: ['ablup'],
    must_mention: '欲情点数×0/100 ……点数不足 经验不足能力不足 ',
  },
  {
    desc: 'M10408 ablup20：异常经验行全角括号误改为半角',
    file: 'ere/system/train/ablup.js',
    find: "        era.print(`${era.get('expname:50')}${s.c}以上（现在${s.exp50}）且`);",
    replace:
      "        era.print(`${era.get('expname:50')}${s.c}以上(现在${s.exp50})且`);",
    tests: ['ablup'],
    must_mention: 'ablup20：欲望门槛行与施虐快乐经验行',
  },
  {
    desc: 'M10409 ablup20：成功购买写入等级改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 1,\n  );',
    replace:
      '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 2,\n  );',
    tests: ['ablup'],
    must_mention:
      'ablup20：成功购买写入 abl:20、扣欲情点数、显示变为LV（era.add，train 属主）',
  },
  {
    desc: 'M10410 ablup21：入口把关四项素质最后一项 AND 误改为 OR',
    file: 'ere/system/train/ablup.js',
    find: '          c.talent(37) === 0 &&\n          c.talent(88) === 0,',
    replace: '          c.talent(37) === 0 ||\n          c.talent(88) === 0,',
    tests: ['ablup'],
    must_mention: 'ablup21：三档终止判定（特殊素质/组合上限/已达最高级）',
  },
  {
    desc: 'M10411 ablup21：Lv0 梯子 A(苦痛) 字面值',
    file: 'ere/system/train/ablup.js',
    find: '      a: { table: [100, 500, 1200, 0, 0, 0, 0, 0, 0, 0] },',
    replace: '      a: { table: [101, 500, 1200, 0, 0, 0, 0, 0, 0, 0] },',
    tests: ['ablup'],
    must_mention: '苦痛点数×0/100 ……点数不足 能力不足',
  },
  {
    desc: 'M10412 ablup21：[1] 轨苦痛点数判定含等号（JUEL:9 <= D 也算不足）',
    file: 'ere/system/train/ablup.js',
    find: '  return ctx.read(gate.ref) < below_value(gate.below, state, ctx);',
    replace:
      '  return ctx.read(gate.ref) <= below_value(gate.below, state, ctx);',
    tests: ['ablup'],
    must_mention:
      'ablup21：Lv3 走 [1] 轨购买（D=2800/E=6000/被虐快乐 30/绝顶 1）',
  },
  {
    desc: 'M10413 ablup21：[1] 轨绝顶经验需求 G=1 改为 2',
    file: 'ere/system/train/ablup.js',
    find: '      return { f: exempt && level ? c.lv - 2 : 0, g: 1 };',
    replace: '      return { f: exempt && level ? c.lv - 2 : 0, g: 2 };',
    tests: ['ablup'],
    must_mention: 'ablup21：Lv0 梯子字面值，双轨道皆渲染',
  },
  {
    desc: 'M10414 ablup21：受虐狂 ×0.50 改为 ×0.55（五元组同乘）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 88, factor: { a: 0.5, b: 0.5, c: 0.5, d: 0.5, e: 0.5 } }, // 受虐狂（×0.50）',
    replace:
      '      { talent: 88, factor: { a: 0.55, b: 0.55, c: 0.55, d: 0.55, e: 0.55 } }, // 受虐狂（×0.50）',
    tests: ['ablup'],
    must_mention: '苦痛点数×0/50 ……点数不足 ',
  },
  {
    desc: 'M10415 ablup21：Lv3 戒备森严 C/D/E ×1.50 改为 ×1.60',
    file: 'ere/system/train/ablup.js',
    find: '  [3, 1.5],',
    replace: '  [3, 1.6],',
    tests: ['ablup'],
    must_mention:
      'ablup21：Lv3 戒备森严 C/D/E ×1.50（30→45、2800→4200、6000→9000）',
  },
  {
    desc: 'M10416 ablup21：欲望门槛比较改为 <=',
    file: 'ere/system/train/ablup.js',
    find: '  return ctx.read(gate.ref) < below_value(gate.below, state, ctx);',
    replace:
      '  return ctx.read(gate.ref) <= below_value(gate.below, state, ctx);',
    tests: ['ablup'],
    must_mention: 'Lv3 起苦痛+欲情轨道隐藏',
  },
  {
    desc: 'M10417 ablup21：[0] 轨购买误扣屈服点数（JUEL:5 → JUEL:6）',
    file: 'ere/system/train/ablup.js',
    find: "        gates: [\n          { ref: ['juel', 9], below: 'a', bit: 1 },\n          { ref: ['juel', 5], below: 'b', bit: 1 },\n          { ref: ['exp', 30], below: 'c', bit: 2 },\n        ],\n        deduct: [\n          [['juel', 9], 'a'],\n          [['juel', 5], 'b'],\n        ],",
    replace:
      "        gates: [\n          { ref: ['juel', 9], below: 'a', bit: 1 },\n          { ref: ['juel', 5], below: 'b', bit: 1 },\n          { ref: ['exp', 30], below: 'c', bit: 2 },\n        ],\n        deduct: [\n          [['juel', 9], 'a'],\n          [['juel', 6], 'b'],\n        ],",
    tests: ['ablup'],
    must_mention: '两条购买路径各自扣对应珠',
  },
  {
    desc: 'M10418 ablup21：成功购买写入 chara(cid).system.抖M气质 改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 1,\n  );',
    replace:
      '  const new_lv = era.add(\n    ref_address(level_ref(spec), ctx.cid),\n    spec.level_delta ?? 2,\n  );',
    tests: ['ablup'],
    must_mention:
      'ablup21：两条购买路径各自扣对应珠、写入 chara(cid).system.抖M气质',
  },
  {
    desc: 'M10419 ablup21：异常经验 F 的豁免素质漏掉受虐狂（88）',
    file: 'ere/system/train/ablup.js',
    find: '        c.talent(33) === 0 && c.talent(80) === 0 && c.talent(88) === 0;',
    replace: '        c.talent(33) === 0 && c.talent(80) === 0;',
    tests: ['ablup'],
    must_mention: '受虐狂可免',
  },
  {
    desc: 'M10420 ablup22：男人判定反转（TALENT:122 误判为非男人才返回）',
    file: 'ere/system/train/ablup.js',
    find: "      { reason: 'male', when: (c) => c.talent(122) !== 0, silent: true },\n      {\n        reason: 'talent',\n        when: (c) =>\n          c.lv >= 5 &&\n          c.talent(33) === 0 &&",
    replace:
      "      { reason: 'male', when: (c) => c.talent(122) === 0, silent: true },\n      {\n        reason: 'talent',\n        when: (c) =>\n          c.lv >= 5 &&\n          c.talent(33) === 0 &&",
    tests: ['ablup'],
    must_mention: '男人（TALENT:122）在 era.drawLine 前直接返回',
  },
  {
    desc: 'M10421 ablup22：Lv5 上限豁免五项素质最后一项 AND 误改为 OR',
    file: 'ere/system/train/ablup.js',
    find: '          c.talent(82) === 0 &&\n          c.talent(123) === 0,',
    replace: '          c.talent(82) === 0 ||\n          c.talent(123) === 0,',
    tests: ['ablup'],
    must_mention: '两档终止判定（五项豁免素质',
  },
  {
    desc: 'M10422 ablup22：Lv0 欲情点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '    // 百合气质。a(欲情)/b(百合经验)/c(屈服)/d([1] 阴核点数)\n    tracks: {\n      a: {\n        table: [\n          200, 1000, 3000, 8000, 20000, 40000, 80000, 150000, 200000, 300000,\n        ],\n      },',
    replace:
      '    // 百合气质。a(欲情)/b(百合经验)/c(屈服)/d([1] 阴核点数)\n    tracks: {\n      a: {\n        table: [\n          201, 1000, 3000, 8000, 20000, 40000, 80000, 150000, 200000, 300000,\n        ],\n      },',
    tests: ['ablup'],
    must_mention: '欲情点数×0/200 ……点数不足 经验不足 能力不足',
  },
  {
    desc: 'M10423 ablup22：显示顺序颠倒——欲望行先于异常经验行',
    file: 'ere/system/train/ablup.js',
    find: "      // 显示顺序与其余函数相反：异常经验行在欲望行之前\n      if (s.e > 0) {\n        era.print(`${era.get('expname:50')}${s.e}以上(现在${s.exp50})且`);\n      }\n      era.print(\n        `${era.get('ablname:11')}LV${s.lv + 1}以上(现在LV${c.read(['abl', 11])})且`,\n      );",
    replace:
      "      // 显示顺序与其余函数相反：异常经验行在欲望行之前\n      era.print(\n        `${era.get('ablname:11')}LV${s.lv + 1}以上(现在LV${c.read(['abl', 11])})且`,\n      );\n      if (s.e > 0) {\n        era.print(`${era.get('expname:50')}${s.e}以上(现在${s.exp50})且`);\n      }",
    tests: ['ablup'],
    must_mention: '异常经验行应先于欲望行',
  },
  {
    desc: 'M10424 ablup22：坦率 ×0.95 改为 ×0.90（四元组）',
    file: 'ere/system/train/ablup.js',
    find: "      ...guard_mults(['a', 'b', 'c'], GUARD_FROM_3), // 戒备森严（a/b/c 三列）\n      { talent: 13, factor: { a: 0.95, b: 0.95, c: 0.95, d: 0.95 } }, // 坦率",
    replace:
      "      ...guard_mults(['a', 'b', 'c'], GUARD_FROM_3), // 戒备森严（a/b/c 三列）\n      { talent: 13, factor: { a: 0.9, b: 0.9, c: 0.9, d: 0.9 } }, // 坦率",
    tests: ['ablup'],
    must_mention: 'ablup22：坦率（TALENT:13）×0.95 四元组（A/B/C/D 同步）',
  },
  {
    desc: 'M10425 ablup22：双性恋 ×0.50 改为 ×0.55（四元组）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 79, factor: { a: 2.0, b: 2.0, c: 2.0, d: 2.0 } }, // 男人婆（百合特有）\n      { talent: 81, factor: { a: 0.5, b: 0.5, c: 0.5, d: 0.5 } }, // 双性恋',
    replace:
      '      { talent: 79, factor: { a: 2.0, b: 2.0, c: 2.0, d: 2.0 } }, // 男人婆（百合特有）\n      { talent: 81, factor: { a: 0.55, b: 0.55, c: 0.55, d: 0.55 } }, // 双性恋',
    tests: ['ablup'],
    must_mention: '欲情点数×0/100 ……点数不足 经验不足 ',
  },
  {
    desc: 'M10426 ablup22：男人婆 ×2.00 改为 ×2.20（百合特有加成）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 79, factor: { a: 2.0, b: 2.0, c: 2.0, d: 2.0 } }, // 男人婆（百合特有）',
    replace:
      '      { talent: 79, factor: { a: 2.2, b: 2.2, c: 2.2, d: 2.2 } }, // 男人婆（百合特有）',
    tests: ['ablup'],
    must_mention: '欲情点数×0/400 ……点数不足 经验不足 ',
  },
  {
    desc: 'M10427 ablup22：[0] 轨购买路径的屈服点数判定含等号（JUEL:6 <= C）',
    file: 'ere/system/train/ablup.js',
    find: '  return ctx.read(gate.ref) < below_value(gate.below, state, ctx);',
    replace:
      '  return ctx.read(gate.ref) <= below_value(gate.below, state, ctx);',
    tests: ['ablup'],
    must_mention:
      'ablup22：两条购买路径各自扣对应珠、写入 chara(cid).chara.百合气质',
  },
  {
    desc: 'M10428 ablup22：[1] 轨购买误扣欲情点数（JUEL:0 → JUEL:5）',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['juel', 0], below: 'd', bit: 1 },\n          { ref: ['exp', 40], below: 'b', bit: 2 },\n        ],\n        deduct: [[['juel', 0], 'd']],\n        label: (s) =>",
    replace:
      "          { ref: ['juel', 0], below: 'd', bit: 1 },\n          { ref: ['exp', 40], below: 'b', bit: 2 },\n        ],\n        deduct: [[['juel', 5], 'd']],\n        label: (s) =>",
    tests: ['ablup'],
    must_mention: '写入 chara(cid).chara.百合气质',
  },
  {
    desc: 'M10429 ablup22：成功购买写入 chara(cid).chara.百合气质 改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  22: {\n    id: 22,',
    replace: '  22: {\n    id: 22,\n    level_delta: 2,',
    tests: ['ablup'],
    must_mention:
      'ablup22：两条购买路径各自扣对应珠、写入 chara(cid).chara.百合气质',
  },
  {
    desc: 'M10430 ablup23：非男人判定反转',
    file: 'ere/system/train/ablup.js',
    find: "      // 非男人直接返回：分隔线之前，无输出\n      { reason: 'female', when: (c) => c.talent(122) === 0, silent: true },",
    replace:
      "      // 非男人直接返回：分隔线之前，无输出\n      { reason: 'female', when: (c) => c.talent(122) !== 0, silent: true },",
    tests: ['ablup'],
    must_mention: '非男人（TALENT:122==0）在 era.drawLine 前直接返回',
  },
  {
    desc: 'M10431 ablup23：讨厌男人误加入 Lv5 上限豁免名单',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) =>\n          c.lv >= 5 &&\n          c.talent(33) === 0 &&\n          c.talent(80) === 0 &&\n          c.talent(81) === 0 &&\n          c.talent(123) === 0,',
    replace:
      '        when: (c) =>\n          c.lv >= 5 &&\n          c.talent(33) === 0 &&\n          c.talent(80) === 0 &&\n          c.talent(81) === 0 &&\n          c.talent(82) === 0 &&\n          c.talent(123) === 0,',
    tests: ['ablup'],
    must_mention: '讨厌男人不在名单内',
  },
  {
    desc: 'M10432 ablup23：Lv0 欲情点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '    // 断背气质。梯子与多元素质链与 ablup22 同形，性别与讨厌男人的方向相反\n    tracks: {\n      a: {\n        table: [\n          200, 1000, 3000, 8000, 20000, 40000, 80000, 150000, 200000, 300000,',
    replace:
      '    // 断背气质。梯子与多元素质链与 ablup22 同形，性别与讨厌男人的方向相反\n    tracks: {\n      a: {\n        table: [\n          201, 1000, 3000, 8000, 20000, 40000, 80000, 150000, 200000, 300000,',
    tests: ['ablup'],
    must_mention: '欲情点数×0/200 ……点数不足 经验不足 ',
  },
  {
    desc: 'M10433 ablup23：讨厌男人 ×3.00 改为 ×2.00（与 ablup22 混同）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 82, factor: { a: 3.0, b: 3.0, c: 3.0, d: 3.0 } }, // 讨厌男人（与 ablup22 相反）',
    replace:
      '      { talent: 82, factor: { a: 2.0, b: 2.0, c: 2.0, d: 2.0 } }, // 讨厌男人（与 ablup22 相反）',
    tests: ['ablup'],
    must_mention: '欲情点数×0/600 ……点数不足 经验不足 ',
  },
  {
    desc: 'M10434 ablup23：异常经验 E 的 lv-2 改为 lv-1',
    file: 'ere/system/train/ablup.js',
    find: '      // e（异常经验）：lv>=3 且无[开放/倒错的/双性恋/疯狂]时 = lv-2\n      const exempt =\n        c.talent(33) === 0 &&\n        c.talent(80) === 0 &&\n        c.talent(81) === 0 &&\n        c.talent(123) === 0;\n      return { e: exempt && c.lv >= 3 ? c.lv - 2 : 0 };',
    replace:
      '      // e（异常经验）：lv>=3 且无[开放/倒错的/双性恋/疯狂]时 = lv-2\n      const exempt =\n        c.talent(33) === 0 &&\n        c.talent(80) === 0 &&\n        c.talent(81) === 0 &&\n        c.talent(123) === 0;\n      return { e: exempt && c.lv >= 3 ? c.lv - 1 : 0 };',
    tests: ['ablup'],
    must_mention: '异常经验1以上(现在0)且',
  },
  {
    desc: 'M10435 ablup23：[1] 轨按钮误用阴核点数（PALAMNAME:0 → 需为 2 肛门）',
    file: 'ere/system/train/ablup.js',
    find: "          `- ${era.get('palamname:2')}点数×${s.juel2}/${s.d} ……${get_ablup_state(s.j)}`,",
    replace:
      "          `- ${era.get('palamname:0')}点数×${s.juel2}/${s.d} ……${get_ablup_state(s.j)}`,",
    tests: ['ablup'],
    must_mention: '肛门点数×0/1000 ……点数不足 经验不足 ',
  },
  {
    desc: 'M10436 ablup23：断背经验行误用百合经验表（expname:40 → 41）',
    file: 'ere/system/train/ablup.js',
    find: "        info: (s) => [`　　　${era.get('expname:41')}　${s.exp41}/${s.b}`],",
    replace:
      "        info: (s) => [`　　　${era.get('expname:40')}　${s.exp41}/${s.b}`],",
    tests: ['ablup'],
    must_mention: 'ablup23：Lv0 梯子字面值；[1] 用肛门点数；无欲望门槛行',
  },
  {
    desc: 'M10437 ablup23：[1] 轨判定误用欲情点数（juel2 → juel5）',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['juel', 2], below: 'd', bit: 1 },",
    replace: "          { ref: ['juel', 5], below: 'd', bit: 1 },",
    tests: ['ablup'],
    must_mention: '[1] 用肛门点数',
  },
  {
    desc: 'M10438 ablup23：成功购买写入 chara(cid).system.断背气质 改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  23: {\n    id: 23,',
    replace: '  23: {\n    id: 23,\n    level_delta: 2,',
    tests: ['ablup'],
    must_mention:
      'ablup23：Lv2 起肛门轨道隐藏；两条购买路径各自扣对应珠、写入 chara(cid).system.断背气质',
  },
  {
    desc: 'M10439 ablup23：Lv4 戒备森严 ×2.00 改为 ×2.20',
    file: 'ere/system/train/ablup.js',
    find: 'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],',
    replace: 'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.2],',
    tests: ['ablup'],
    must_mention:
      'ablup23：Lv4 戒备森严 A/B/C ×2.00（20000→40000、800→1600、5000→10000）',
  },
  {
    desc: 'M10440 ablup30：入口把关 OR 误改为 AND（六项全缺才拦）',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) =>\n          c.lv >= 5 &&\n          (c.talent(85) === 0 ||\n            c.talent(76) === 0 ||\n            c.talent(63) === 0 ||\n            c.talent(70) === 0 ||\n            c.talent(75) === 0 ||\n            c.talent(77) === 0), // OR：任一为 0 即拦',
    replace:
      '        when: (c) =>\n          c.lv >= 5 &&\n          (c.talent(85) === 0 && c.talent(76) === 0 && c.talent(63) === 0 && c.talent(70) === 0 && c.talent(75) === 0 && c.talent(77) === 0), // OR：任一为 0 即拦',
    tests: ['ablup'],
    must_mention:
      'ablup30：三档终止判定（六项豁免须全有——主流程 OR 拦截）/组合上限三行提示',
  },
  {
    desc: 'M10441 ablup30：组合上限拦截判定 JUEL:6/JUEL:5 与提示文案错位被"修正"',
    file: 'ere/system/train/ablup.js',
    find: "            (c.read(['juel', 6]) < bulk * 1000 ||\n              c.read(['juel', 5]) < bulk * 300)",
    replace:
      "            (c.read(['juel', 5]) < bulk * 1000 ||\n              c.read(['juel', 6]) < bulk * 300)",
    tests: ['ablup'],
    must_mention:
      'ablup30：合计 10-19 且珠够时放行（decide 阶段 >=20 才拦），照常出需求',
  },
  {
    desc: 'M10442 ablup30：Lv0 欲情点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '          3000, 8000, 15000, 30000, 55000, 70000, 90000, 120000, 150000, 200000,',
    replace:
      '          3001, 8000, 15000, 30000, 55000, 70000, 90000, 120000, 150000, 200000,',
    tests: ['ablup'],
    must_mention: '欲情点数×0/3000 ……点数不足 经验不足 能力不足',
  },
  {
    desc: 'M10443 ablup30：[1] 轨三倍点数改为两倍',
    file: 'ere/system/train/ablup.js',
    find: "        label: (s) =>\n          `- ${era.get('palamname:5')}点数×${s.juel5}/${s.a * 3} ……${get_ablup_state(s.j)}`,\n        info: (s) => [\n          `　　　${era.get('palamname:6')}点数×${s.juel6}/${s.b * 3}`,\n          `　　　${era.get('expname:5')}　${s.exp5}/${Math.floor(s.c / 2)}`,",
    replace:
      "        label: (s) =>\n          `- ${era.get('palamname:5')}点数×${s.juel5}/${s.a * 2} ……${get_ablup_state(s.j)}`,\n        info: (s) => [\n          `　　　${era.get('palamname:6')}点数×${s.juel6}/${s.b * 3}`,\n          `　　　${era.get('expname:5')}　${s.exp5}/${Math.floor(s.c / 2)}`,",
    tests: ['ablup'],
    must_mention: '欲情点数×0/9000 ……点数不足 经验不足 能力不足',
  },
  {
    desc: 'M10444 ablup30：[1] 轨半经验改为整除丢失去掉（C/2 → C）',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['exp', 5], below: 'c/2', bit: 2 },",
    replace: "          { ref: ['exp', 5], below: 'c', bit: 2 },",
    tests: ['ablup'],
    must_mention: 'ablup30：两条购买路径各自扣对应珠、era.add 写入 abl:30',
  },
  {
    desc: 'M10445 ablup30：异常经验 F 的 lv-1 改为 lv-2',
    file: 'ere/system/train/ablup.js',
    find: '      return { f: exempt && c.lv >= 2 ? c.lv - 1 : 0 };',
    replace: '      return { f: exempt && c.lv >= 2 ? c.lv - 2 : 0 };',
    tests: ['ablup'],
    must_mention: '异常经验1以上(现在0)且',
  },
  {
    desc: 'M10446 ablup30：崩坏 ×0.80 误改为 ×2.00（混用 ablup20/21 的系数）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 9, factor: { a: 0.8, b: 0.8, c: 0.8 } }, // 崩坏（非 ablup20/21 的 ×2.00）',
    replace:
      '      { talent: 9, factor: { a: 2.0, b: 2.0, c: 2.0 } }, // 崩坏（非 ablup20/21 的 ×2.00）',
    tests: ['ablup'],
    must_mention: '欲情点数×0/2400 ……点数不足 经验不足 ',
  },
  {
    desc: 'M10447 ablup30：侍奉精神门槛比较改为 <=',
    file: 'ere/system/train/ablup.js',
    find: '  return ctx.read(gate.ref) < below_value(gate.below, state, ctx);',
    replace:
      '  return ctx.read(gate.ref) <= below_value(gate.below, state, ctx);',
    tests: ['ablup'],
    must_mention:
      'ablup30：Lv2→3 异常经验门槛 F=lv-1，开放可免；素质修正——容易陷落×0.50、崩坏×0.80（非 2.00）',
  },
  {
    desc: 'M10448 ablup30：成功购买写入等级改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  30: {\n    id: 30,',
    replace: '  30: {\n    id: 30,\n    level_delta: 2,',
    tests: ['ablup'],
    must_mention: 'ablup30：两条购买路径各自扣对应珠、era.add 写入 abl:30',
  },
  {
    desc: 'M10449 ablup30：提示文案的倍率与判定对齐（1000/300 → 300/1000）',
    file: 'ere/system/train/ablup.js',
    find: "            text: `至少达成${era.get('palamname:5')}点数${c.lv * c.lv * 1000}点或${era.get('palamname:6')}点数${c.lv * c.lv * 300}点的其中一项`,",
    replace:
      "            text: `至少达成${era.get('palamname:5')}点数${c.lv * c.lv * 300}点或${era.get('palamname:6')}点数${c.lv * c.lv * 1000}点的其中一项`,",
    tests: ['ablup'],
    must_mention:
      'ablup30：三档终止判定（六项豁免须全有——主流程 OR 拦截）/组合上限三行提示',
  },
  {
    desc: 'M10450 ablup31：入口把关 AND 误改为 OR（六项任一为 0 即拦）',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) =>\n          c.lv >= 5 &&\n          c.talent(85) === 0 &&\n          c.talent(76) === 0 &&\n          c.talent(60) === 0 &&\n          c.talent(70) === 0 &&\n          c.talent(74) === 0 &&\n          c.talent(78) === 0, // AND：全 0 才拦',
    replace:
      '        when: (c) =>\n          c.lv >= 5 &&\n          (c.talent(85) === 0 || c.talent(76) === 0 || c.talent(60) === 0 || c.talent(70) === 0 || c.talent(74) === 0 || c.talent(78) === 0), // AND：全 0 才拦',
    tests: ['ablup'],
    must_mention:
      'ablup31：三档终止判定（六项豁免任一命中即可——与 ablup30 的全有相反）',
  },
  {
    desc: 'M10451 ablup31：组合上限拦截欲情系数 2550 改为 2500',
    file: 'ere/system/train/ablup.js',
    find: "            (c.read(['juel', 5]) < bulk * 2550 ||",
    replace: "            (c.read(['juel', 5]) < bulk * 2500 ||",
    tests: ['ablup'],
    must_mention:
      'ablup31：组合上限拦截线的精确边界（Lv4 欲情 4²×2550 = 40800）',
  },
  {
    desc: 'M10452 ablup31：Lv0 欲情点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '          3000, 6000, 12000, 20000, 32000, 50000, 70000, 100000, 150000, 200000,',
    replace:
      '          3001, 6000, 12000, 20000, 32000, 50000, 70000, 100000, 150000, 200000,',
    tests: ['ablup'],
    must_mention: '欲情点数×0/3000 ……点数不足 经验不足 ',
  },
  {
    desc: 'M10453 ablup31：异常经验 F 只在 lv==2 的判定放宽为 lv>=2',
    file: 'ere/system/train/ablup.js',
    find: '      return { f: exempt && c.lv === 2 ? c.lv - 1 : 0 };',
    replace: '      return { f: exempt && c.lv >= 2 ? c.lv - 1 : 0 };',
    tests: ['ablup'],
    must_mention: '半角括号异常行只在 Lv2',
  },
  {
    desc: 'M10454 ablup31：容易自慰 ×0.25 改为 ×0.20（A-D 四元组）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 60, factor: { a: 0.25, b: 0.25, c: 0.25, d: 0.25 } }, // 容易自慰（E 不受影响）',
    replace:
      '      { talent: 60, factor: { a: 0.2, b: 0.2, c: 0.2, d: 0.2 } }, // 容易自慰（E 不受影响）',
    tests: ['ablup'],
    must_mention: '欲情点数×0/750 ……点数不足 经验不足 ',
  },
  {
    desc: 'M10455 ablup31：[1] 轨购买多扣一份（两轨同价破坏）',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['exp', 11], below: 'e', bit: 2 },\n        ],\n        deduct: [\n          [['juel', 5], 'a'],",
    replace:
      "          { ref: ['exp', 11], below: 'e', bit: 2 },\n        ],\n        deduct: [\n          [['juel', 5], 'a*2'],",
    tests: ['ablup'],
    must_mention: '两条购买路径扣点相同',
  },
  {
    desc: 'M10456 ablup31：阴蒂感觉门槛漏检（abl0 判定改为恒假）',
    file: 'ere/system/train/ablup.js',
    find: "      { ref: ['abl', 0], below: 'lv+1', bit: 4 }, // 阴蒂感觉门槛",
    replace: "      { ref: ['abl', 0], below: 0, bit: 4 }, // 阴蒂感觉门槛",
    tests: ['ablup'],
    must_mention: 'ablup31：阴蒂感觉门槛（ABL:0）不足时两条轨道同时计能力不足',
  },
  {
    desc: 'M10457 ablup31：露出癖门槛比较改为 <=',
    file: 'ere/system/train/ablup.js',
    find: '  return ctx.read(gate.ref) < below_value(gate.below, state, ctx);',
    replace:
      '  return ctx.read(gate.ref) <= below_value(gate.below, state, ctx);',
    tests: ['ablup'],
    must_mention:
      'ablup31：Lv0 梯子字面值，双轨道同点数、不同经验行；容易自慰×0.25 四元组',
  },
  {
    desc: 'M10458 ablup31：成功购买写入等级改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  31: {\n    id: 31,',
    replace: '  31: {\n    id: 31,\n    level_delta: 2,',
    tests: ['ablup'],
    must_mention: 'ablup31：两条购买路径扣点相同（JUEL:5/0/8），经验行各查各的',
  },
  {
    desc: 'M10459 ablup31：[1] 轨经验行误用自慰经验表（expname:11 → 10）',
    file: 'ere/system/train/ablup.js',
    find: "          `　　　${era.get('expname:11')}　${s.exp11}/${s.e}`,",
    replace: "          `　　　${era.get('expname:10')}　${s.exp11}/${s.e}`,",
    tests: ['ablup'],
    must_mention: '　　　调教自慰经验　0/20',
  },
  {
    desc: 'M10460 ablup32：入口把关五项素质最后一项 AND 误改为 OR',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) =>\n          c.lv >= 5 &&\n          c.talent(76) === 0 &&\n          c.talent(50) === 0 &&\n          c.talent(61) === 0 &&\n          c.talent(64) === 0 &&\n          c.talent(47) === 0, // AND：全 0 才拦',
    replace:
      '        when: (c) =>\n          c.lv >= 5 &&\n          c.talent(76) === 0 &&\n          c.talent(50) === 0 &&\n          c.talent(61) === 0 &&\n          (c.talent(64) === 0 || c.talent(47) === 0), // AND：全 0 才拦',
    tests: ['ablup'],
    must_mention:
      'ablup32：三档终止判定（五项豁免须全无才拦）/拦截阈值 6500 与提示文案 4000 不一致（有意保留）',
  },
  {
    desc: 'M10461 ablup32：拦截判定 6500 误改为与文案一致的 4000',
    file: 'ere/system/train/ablup.js',
    find: "            (c.read(['juel', 5]) < bulk * 6500 ||\n              c.read(['juel', 6]) < bulk * 19000)",
    replace:
      "            (c.read(['juel', 5]) < bulk * 4000 ||\n              c.read(['juel', 6]) < bulk * 19000)",
    tests: ['ablup'],
    must_mention: '拦截阈值 6500 与提示文案 4000 不一致',
  },
  {
    desc: 'M10462 ablup32：合计突破覆盖 A 误用拦截系数（4000 → 6500）',
    file: 'ere/system/train/ablup.js',
    find: '        extra.a = c.lv * c.lv * 4000;\n        extra.b = c.lv * c.lv * 19000;',
    replace:
      '        extra.a = c.lv * c.lv * 6500;\n        extra.b = c.lv * c.lv * 19000;',
    tests: ['ablup'],
    must_mention: 'A/B 覆盖为 32²×4000/19000',
  },
  {
    desc: 'M10463 ablup32：Lv0 欲情点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '          3000, 8000, 15000, 30000, 50000, 65000, 90000, 120000, 200000, 500000,',
    replace:
      '          3001, 8000, 15000, 30000, 50000, 65000, 90000, 120000, 200000, 500000,',
    tests: ['ablup'],
    must_mention: '欲情点数×0/3000 ……点数不足 经验不足 ',
  },
  {
    desc: 'M10464 ablup32：戒备森严 Lv5 ×2.50 改为 ×2.60（作用于合计覆盖值的证据）',
    file: 'ere/system/train/ablup.js',
    find: 'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.5],',
    replace: 'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.6],',
    tests: ['ablup'],
    must_mention:
      'ablup32：合计≥10 且珠够时 A/B 覆盖为 32²×4000/19000（梯子值作废），覆盖先于戒备森严',
  },
  {
    desc: 'M10465 ablup32：侍奉/欲望门槛二选一判定反转（talent(76)===0 → ===1）',
    file: 'ere/system/train/ablup.js',
    find: "          // 无淫乱：查侍奉精神；有淫乱：改查欲望。双轨同时命中\n          {\n            ref: ['abl', 16],\n            below: 'lv+1',\n            bit: 4,\n            when: (s, c) => c.talent(76) === 0,\n          },",
    replace:
      "          // 无淫乱：查侍奉精神；有淫乱：改查欲望。双轨同时命中\n          {\n            ref: ['abl', 16],\n            below: 'lv+1',\n            bit: 4,\n            when: (s, c) => c.talent(76) === 1,\n          },",
    tests: ['ablup'],
    must_mention:
      'ablup32：无淫乱查侍奉精神、有淫乱改查欲望（渲染行与判定同步切换）',
  },
  {
    desc: 'M10466 ablup32：反感污臭 ×2.00 改为 ×3.00',
    file: 'ere/system/train/ablup.js',
    find: '        else: { talent: 62, factor: { a: 2.0, b: 2.0, c: 2.0 } },',
    replace:
      '        else: { talent: 62, factor: { a: 3.0, b: 3.0, c: 3.0 } },',
    tests: ['ablup'],
    must_mention: '欲情点数×0/6000 ……点数不足 经验不足 ',
  },
  {
    desc: 'M10467 ablup32：异常经验 D 的 lv-1 改为 lv-2',
    file: 'ere/system/train/ablup.js',
    find: '      const exempt =\n        c.talent(61) === 0 &&\n        c.talent(72) === 0 &&\n        c.talent(80) === 0 &&\n        c.talent(123) === 0 &&\n        c.talent(47) === 0;\n      extra.d = exempt && c.lv >= 2 ? c.lv - 1 : 0;',
    replace:
      '      const exempt =\n        c.talent(61) === 0 &&\n        c.talent(72) === 0 &&\n        c.talent(80) === 0 &&\n        c.talent(123) === 0 &&\n        c.talent(47) === 0;\n      extra.d = exempt && c.lv >= 2 ? c.lv - 2 : 0;',
    tests: ['ablup'],
    must_mention: '异常经验1以上(现在0)且',
  },
  {
    desc: 'M10468 ablup32：成功购买写入等级改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  32: {\n    id: 32,',
    replace: '  32: {\n    id: 32,\n    level_delta: 2,',
    tests: ['ablup'],
    must_mention: 'ablup32：两条购买路径各自扣对应珠、era.add 写入 abl:32',
  },
  {
    desc: 'M10469 ablup32：[1] 轨半经验改为整（C/2 → C）',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['exp', 20], below: 'c/2', bit: 2 },",
    replace: "          { ref: ['exp', 20], below: 'c', bit: 2 },",
    tests: ['ablup'],
    must_mention: 'ablup32：两条购买路径各自扣对应珠、era.add 写入 abl:32',
  },
  {
    desc: 'M10470 ablup33：男人判定反转',
    file: 'ere/system/train/ablup.js',
    find: "      // 男人直接返回：分隔线之前，无输出\n      { reason: 'male', when: (c) => c.talent(122) !== 0, silent: true },",
    replace:
      "      // 男人直接返回：分隔线之前，无输出\n      { reason: 'male', when: (c) => c.talent(122) === 0, silent: true },",
    tests: ['ablup'],
    must_mention: '男人直接返回',
  },
  {
    desc: 'M10471 ablup33：Lv5 上限豁免四项素质最后一项 AND 误改为 OR',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) =>\n          c.lv >= 5 &&\n          c.talent(76) === 0 &&\n          c.talent(80) === 0 &&\n          c.talent(81) === 0 &&\n          c.talent(82) === 0,',
    replace:
      '        when: (c) =>\n          c.lv >= 5 &&\n          c.talent(76) === 0 &&\n          c.talent(80) === 0 &&\n          (c.talent(81) === 0 || c.talent(82) === 0),',
    tests: ['ablup'],
    must_mention: '四项豁免须全无才拦',
  },
  {
    desc: 'M10472 ablup33：组合上限拦截阴核系数 10000 改为 1000',
    file: 'ere/system/train/ablup.js',
    find: "            (c.read(['juel', 5]) < bulk * 4000 ||\n              c.read(['juel', 6]) < bulk * 4000 ||\n              c.read(['juel', 0]) < bulk * 10000)",
    replace:
      "            (c.read(['juel', 5]) < bulk * 4000 ||\n              c.read(['juel', 6]) < bulk * 4000 ||\n              c.read(['juel', 0]) < bulk * 1000)",
    tests: ['ablup'],
    must_mention:
      'ablup33：组合上限拦截线的精确边界（Lv4 阴核 4²×10000 = 160000）',
  },
  {
    desc: 'M10473 ablup33：合计突破覆盖 B 误用 A 的系数（10000 → 4000）',
    file: 'ere/system/train/ablup.js',
    find: '        extra.a = c.lv * c.lv * 4000;\n        extra.b = c.lv * c.lv * 10000;',
    replace:
      '        extra.a = c.lv * c.lv * 4000;\n        extra.b = c.lv * c.lv * 4000;',
    tests: ['ablup'],
    must_mention:
      'ablup33：合计≥10 且珠够时 A/B 覆盖为 33²×4000/10000；素质修正——男人婆×2.00、讨厌男人×0.50',
  },
  {
    desc: 'M10474 ablup33：Lv0 阴核点数梯子字面值',
    file: 'ere/system/train/ablup.js',
    find: '          5000, 15000, 23000, 50000, 70000, 120000, 200000, 350000, 500000,',
    replace:
      '          5001, 15000, 23000, 50000, 70000, 120000, 200000, 350000, 500000,',
    tests: ['ablup'],
    must_mention: '阴核点数×0/5000 ……点数不足 经验不足 ',
  },
  {
    desc: 'M10475 ablup33：欲情/屈服需求同为 A——屈服分母误改为 B',
    file: 'ere/system/train/ablup.js',
    find: "          `　　　${era.get('palamname:6')}点数×${s.juel6}/${s.a}`,",
    replace:
      "          `　　　${era.get('palamname:6')}点数×${s.juel6}/${s.b}`,",
    tests: ['ablup'],
    must_mention: '　　　屈服点数×0/1200',
  },
  {
    desc: 'M10476 ablup33：保守的 ×1.50 误改为 ×1.20（混用 ablup22/23 的系数）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 24, factor: { a: 1.5, b: 1.5, c: 1.5 } }, // 保守的（非 ablup22/23 的 ×1.20）',
    replace:
      '      { talent: 24, factor: { a: 1.2, b: 1.2, c: 1.2 } }, // 保守的（非 ablup22/23 的 ×1.20）',
    tests: ['ablup'],
    must_mention:
      'ablup33：Lv0 梯子字面值；欲情/屈服需求同为 A；百合气质门槛；输入白名单无 [1]',
  },
  {
    desc: 'M10477 ablup33：男人婆 ×2.00 丢失（改为 ×1.0）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 79, factor: { a: 2.0, b: 2.0, c: 2.0 } }, // 男人婆',
    replace:
      '      { talent: 79, factor: { a: 1.0, b: 1.0, c: 1.0 } }, // 男人婆',
    tests: ['ablup'],
    must_mention: '阴核点数×0/10000 ……点数不足 经验不足 ',
  },
  {
    desc: 'M10478 ablup33：成功购买写入等级改为 +2',
    file: 'ere/system/train/ablup.js',
    find: '  33: {\n    id: 33,',
    replace: '  33: {\n    id: 33,\n    level_delta: 2,',
    tests: ['ablup'],
    must_mention:
      'ablup33：Lv2 异常经验 D=lv-1；成功购买扣三项珠（JUEL:0/5/6）、era.add 写入 abl:33',
  },
  {
    desc: 'M10479 ablup33：成功购买漏扣屈服点数（三项同扣破坏）',
    file: 'ere/system/train/ablup.js',
    find: "        deduct: [\n          [['juel', 0], 'b'],\n          [['juel', 5], 'a'],\n          [['juel', 6], 'a'],\n        ],",
    replace:
      "        deduct: [\n          [['juel', 0], 'b'],\n          [['juel', 5], 'a'],\n        ],",
    tests: ['ablup'],
    must_mention: '成功购买扣三项珠',
  },
  // ———— #491：ABLUP20～33/37/39/40/99/100 的素质倍率、异常经验档位与门槛比较 ————
  // 前四条是 #466/#467 验收按 SOP §5 抽查时逃逸的四处——三处倍率（ablup20 感情
  // 淡薄的 B 轨、ablup21 抵抗、ablup40 否定快感）＋一处门槛（ablup39 欲望门槛），
  // 另有一处被拦的 ablup31 组合上限不在本组；补覆盖后必须全被拦住。其余每条对应
  // test/ablup.test.js 里新增的表驱动用例的一行（素质编号、档位公式或门槛临界值）。
  {
    desc: 'M10525 ablup20：感情淡薄的 B 轨 ×1.2 误改为 ×1.5（#466 验收逃逸的那一处）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 22, factor: { a: 1.5, b: 1.2 } }, // 感情淡薄（b 是 ×1.2 非 ×1.5）',
    replace:
      '      { talent: 22, factor: { a: 1.5, b: 1.5 } }, // 感情淡薄（b 是 ×1.2 非 ×1.5）',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10526 ablup21：抵抗的 ×2.00 误改为 ×1.50（#466 验收逃逸的那一处）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 34, factor: { a: 2.0, b: 2.0, c: 2.0, d: 2.0, e: 2.0 } }, // 抵抗（×2.00）',
    replace:
      '      { talent: 34, factor: { a: 1.5, b: 2.0, c: 2.0, d: 2.0, e: 2.0 } }, // 抵抗（×2.00）',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10527 ablup40：否定快感的 ×1.75 误改为 ×1.50（#467 验收逃逸的那一处）',
    file: 'ere/system/train/ablup.js',
    find: '        else: { talent: 71, factor: { a: 1.75 } }, // 否定快感',
    replace: '        else: { talent: 71, factor: { a: 1.5 } }, // 否定快感',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10528 ablup39：欲望门槛的 `< lv + 1` 误改为 `< lv`（#467 验收逃逸的那一处）',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['abl', 11], below: 'lv+1', bit: 4 }, // 欲望门槛\n          { ref: ['juel', 5], below: 'a', bit: 1 },",
    replace:
      "          { ref: ['abl', 11], below: 'lv', bit: 4 }, // 欲望门槛\n          { ref: ['juel', 5], below: 'a', bit: 1 },",
    tests: ['ablup'],
    must_mention: '门槛比较在临界值两侧',
  },
  {
    desc: 'M10529 ablup20：文静的 A 轨 ×1.20 误改为 ×1.30',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 14, factor: { a: 1.2 } }, // 文静',
    replace: '      { talent: 14, factor: { a: 1.3 } }, // 文静',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10530 ablup20：刚强的 A 轨 ×0.90 误改为 ×0.95',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 12, factor: { a: 0.9 } }, // 刚强',
    replace: '      { talent: 12, factor: { a: 0.95 } }, // 刚强',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10531 ablup20：悲观的 ×1.10 误改为 ×1.20（只乘 A 的轨道）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 26, factor: { a: 1.1 } }, // 悲观的',
    replace: '      { talent: 26, factor: { a: 1.2 } }, // 悲观的',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10532 ablup20：嫉妒的 ×0.80 误改为 ×0.90（A/B 两轨）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 84, factor: { a: 0.8, b: 0.8 } }, // 嫉妒',
    replace: '      { talent: 84, factor: { a: 0.9, b: 0.8 } }, // 嫉妒',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10533 ablup20：小恶魔的 ×0.80 误改为 ×0.90（A/B 两轨）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 87, factor: { a: 0.8, b: 0.8 } }, // 小恶魔',
    replace: '      { talent: 87, factor: { a: 0.9, b: 0.8 } }, // 小恶魔',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10534 ablup20：受虐狂的 ×1.20 误改为 ×1.30（同文件里 ×0.50 的是施虐狂）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 88, factor: { a: 1.2, b: 1.2 } }, // 受虐狂',
    replace: '      { talent: 88, factor: { a: 1.3, b: 1.2 } }, // 受虐狂',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10535 ablup20：爱表现的 ×0.90 误改为 ×0.95（A/B 两轨）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 28, factor: { a: 0.9, b: 0.9 } }, // 爱表现',
    replace: '      { talent: 28, factor: { a: 0.95, b: 0.9 } }, // 爱表现',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10536 ablup20：低姿态（ELSEIF 侧）的 ×1.10 误改为 ×1.20',
    file: 'ere/system/train/ablup.js',
    find: '        else: { talent: 17, factor: { a: 1.1, b: 1.1 } }, // 低姿态',
    replace:
      '        else: { talent: 17, factor: { a: 1.2, b: 1.1 } }, // 低姿态',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10537 ablup20：开放（ELSEIF 侧）的 ×0.90 误改为 ×0.85',
    file: 'ere/system/train/ablup.js',
    find: '        else: { talent: 33, factor: { a: 0.9, b: 0.9 } }, // 开放',
    replace:
      '        else: { talent: 33, factor: { a: 0.85, b: 0.9 } }, // 开放',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10538 ablup20：看轻贞操（ELSEIF 侧）的 ×0.95 误改为 ×0.90',
    file: 'ere/system/train/ablup.js',
    find: '        else: { talent: 31, factor: { a: 0.95, b: 0.95 } }, // 看轻贞操',
    replace:
      '        else: { talent: 31, factor: { a: 0.9, b: 0.95 } }, // 看轻贞操',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10539 ablup20：异常经验 C 的档位 lv-2 误改为 lv-3',
    file: 'ere/system/train/ablup.js',
    find: '      return { c: exempt && level ? c.lv - 2 : 0 };',
    replace: '      return { c: exempt && level ? c.lv - 3 : 0 };',
    tests: ['ablup'],
    must_mention: '异常经验需求的档位逐级',
  },
  {
    desc: 'M10540 ablup21：冷漠的 ×1.10 误改为 ×1.20（五元组同乘）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 21, factor: { a: 1.1, b: 1.1, c: 1.1, d: 1.1, e: 1.1 } }, // 冷漠（×1.10）',
    replace:
      '      { talent: 21, factor: { a: 1.2, b: 1.1, c: 1.1, d: 1.1, e: 1.1 } }, // 冷漠（×1.10）',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10541 ablup21：保守的 ×1.20 误改为 ×1.30',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 24, factor: { a: 1.2, b: 1.2, c: 1.2, d: 1.2, e: 1.2 } }, // 保守的',
    replace:
      '      { talent: 24, factor: { a: 1.3, b: 1.2, c: 1.2, d: 1.2, e: 1.2 } }, // 保守的',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10542 ablup21：不知羞耻（ELSEIF 侧）的 ×1.20 误改为 ×1.30',
    file: 'ere/system/train/ablup.js',
    find: '          talent: 36,\n          factor: { a: 1.2, b: 1.2, c: 1.2, d: 1.2, e: 1.2 },',
    replace:
      '          talent: 36,\n          factor: { a: 1.3, b: 1.2, c: 1.2, d: 1.2, e: 1.2 },',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10543 ablup21：接受快感的 ×0.90 误改为 ×0.95（与否定快感同段的 IF 侧）',
    file: 'ere/system/train/ablup.js',
    find: '        talent: 70, // 接受快感 / 否定快感\n        factor: { a: 0.9, b: 0.9, c: 0.9, d: 0.9, e: 0.9 },',
    replace:
      '        talent: 70, // 接受快感 / 否定快感\n        factor: { a: 0.95, b: 0.9, c: 0.9, d: 0.9, e: 0.9 },',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10544 ablup21：反抗心的 ×1.20 误改为 ×1.25',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 11, factor: { a: 1.2, b: 1.2, c: 1.2, d: 1.2, e: 1.2 } }, // 反抗心',
    replace:
      '      { talent: 11, factor: { a: 1.25, b: 1.2, c: 1.2, d: 1.2, e: 1.2 } }, // 反抗心',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10545 ablup21：异常经验 F 的档位 lv-2 误改为 lv-3',
    file: 'ere/system/train/ablup.js',
    find: '      return { f: exempt && level ? c.lv - 2 : 0, g: 1 };',
    replace: '      return { f: exempt && level ? c.lv - 3 : 0, g: 1 };',
    tests: ['ablup'],
    must_mention: '异常经验需求的档位逐级',
  },
  {
    desc: 'M10546 ablup22：好奇心的 ×0.95 误改为 ×0.90（四元组同乘）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 23, factor: { a: 0.95, b: 0.95, c: 0.95, d: 0.95 } }, // 好奇心\n      { talent: 24, factor: { a: 1.2, b: 1.2, c: 1.2, d: 1.2 } }, // 保守的\n      {\n        talent: 30, // 看重贞操 / 看轻贞操\n        factor: { a: 1.2, b: 1.2, c: 1.2, d: 1.2 },\n        else: { talent: 31, factor: { a: 0.95, b: 0.95, c: 0.95, d: 0.95 } },\n      },\n      { talent: 63, factor: { a: 0.95, b: 0.95, c: 0.95, d: 0.95 } }, // 献身的',
    replace:
      '      { talent: 23, factor: { a: 0.9, b: 0.95, c: 0.95, d: 0.95 } }, // 好奇心\n      { talent: 24, factor: { a: 1.2, b: 1.2, c: 1.2, d: 1.2 } }, // 保守的\n      {\n        talent: 30, // 看重贞操 / 看轻贞操\n        factor: { a: 1.2, b: 1.2, c: 1.2, d: 1.2 },\n        else: { talent: 31, factor: { a: 0.95, b: 0.95, c: 0.95, d: 0.95 } },\n      },\n      { talent: 63, factor: { a: 0.95, b: 0.95, c: 0.95, d: 0.95 } }, // 献身的',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10547 ablup22：献身的 ×0.95 误改为 ×0.90（四元组同乘）',
    file: 'ere/system/train/ablup.js',
    find: '        else: { talent: 31, factor: { a: 0.95, b: 0.95, c: 0.95, d: 0.95 } },\n      },\n      { talent: 63, factor: { a: 0.95, b: 0.95, c: 0.95, d: 0.95 } }, // 献身的',
    replace:
      '        else: { talent: 31, factor: { a: 0.95, b: 0.95, c: 0.95, d: 0.95 } },\n      },\n      { talent: 63, factor: { a: 0.9, b: 0.95, c: 0.95, d: 0.95 } }, // 献身的',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10548 ablup23：保守的 ×1.20 误改为 ×1.30',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 24, factor: { a: 1.2, b: 1.2, c: 1.2, d: 1.2 } }, // 保守的\n      {\n        talent: 30, // 看重贞操 / 看轻贞操\n        factor: { a: 1.2, b: 1.2, c: 1.2, d: 1.2 },\n        else: { talent: 31, factor: { a: 0.95, b: 0.95, c: 0.95, d: 0.95 } },\n      },\n      { talent: 82, factor: { a: 3.0, b: 3.0, c: 3.0, d: 3.0 } }, // 讨厌男人（与 ablup22 相反）',
    replace:
      '      { talent: 24, factor: { a: 1.3, b: 1.2, c: 1.2, d: 1.2 } }, // 保守的\n      {\n        talent: 30, // 看重贞操 / 看轻贞操\n        factor: { a: 1.2, b: 1.2, c: 1.2, d: 1.2 },\n        else: { talent: 31, factor: { a: 0.95, b: 0.95, c: 0.95, d: 0.95 } },\n      },\n      { talent: 82, factor: { a: 3.0, b: 3.0, c: 3.0, d: 3.0 } }, // 讨厌男人（与 ablup22 相反）',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10549 ablup23：献身的 ×0.95 误改为 ×0.90',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 82, factor: { a: 3.0, b: 3.0, c: 3.0, d: 3.0 } }, // 讨厌男人（与 ablup22 相反）\n      { talent: 63, factor: { a: 0.95, b: 0.95, c: 0.95, d: 0.95 } }, // 献身的',
    replace:
      '      { talent: 82, factor: { a: 3.0, b: 3.0, c: 3.0, d: 3.0 } }, // 讨厌男人（与 ablup22 相反）\n      { talent: 63, factor: { a: 0.9, b: 0.95, c: 0.95, d: 0.95 } }, // 献身的',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10550 ablup30：抵抗的 ×1.20 误改为 ×1.25',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 34, factor: { a: 1.2, b: 1.2, c: 1.2 } }, // 抵抗',
    replace:
      '      { talent: 34, factor: { a: 1.25, b: 1.2, c: 1.2 } }, // 抵抗',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10551 ablup30：容易上瘾的 ×0.60 误改为 ×0.65',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 72, factor: { a: 0.6, b: 0.6, c: 0.6 } }, // 容易上瘾',
    replace:
      '      { talent: 72, factor: { a: 0.65, b: 0.6, c: 0.6 } }, // 容易上瘾',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10552 ablup30：容易陷落的 ×0.50 误改为 ×0.55',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 72, factor: { a: 0.6, b: 0.6, c: 0.6 } }, // 容易上瘾\n      { talent: 73, factor: { a: 0.5, b: 0.5, c: 0.5 } }, // 容易陷落',
    replace:
      '      { talent: 72, factor: { a: 0.6, b: 0.6, c: 0.6 } }, // 容易上瘾\n      { talent: 73, factor: { a: 0.55, b: 0.5, c: 0.5 } }, // 容易陷落',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10553 ablup30：异常经验 F 的档位 lv-1 误改为 lv-2',
    file: 'ere/system/train/ablup.js',
    find: '      return { f: exempt && c.lv >= 2 ? c.lv - 1 : 0 };',
    replace: '      return { f: exempt && c.lv >= 2 ? c.lv - 2 : 0 };',
    tests: ['ablup'],
    must_mention: '异常经验需求的档位逐级',
  },
  {
    desc: 'M10554 ablup31：倒错的 ×0.75 误改为 ×0.70（A-D 四元组，E 不受影响）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 80, factor: { a: 0.75, b: 0.75, c: 0.75, d: 0.75 } }, // 倒错的\n      { talent: 76, factor: { a: 0.5, b: 0.5, c: 0.5, d: 0.5 } }, // 淫乱化',
    replace:
      '      { talent: 80, factor: { a: 0.7, b: 0.75, c: 0.75, d: 0.75 } }, // 倒错的\n      { talent: 76, factor: { a: 0.5, b: 0.5, c: 0.5, d: 0.5 } }, // 淫乱化',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10555 ablup31：淫乱化的 ×0.50 误改为 ×0.55',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 76, factor: { a: 0.5, b: 0.5, c: 0.5, d: 0.5 } }, // 淫乱化',
    replace:
      '      { talent: 76, factor: { a: 0.55, b: 0.5, c: 0.5, d: 0.5 } }, // 淫乱化',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10556 ablup31：异常经验 F 的门槛等级 lv==2 误改为 lv==3（其余等级仍应为 0）',
    file: 'ere/system/train/ablup.js',
    find: '      return { f: exempt && c.lv === 2 ? c.lv - 1 : 0 };',
    replace: '      return { f: exempt && c.lv === 3 ? c.lv - 1 : 0 };',
    tests: ['ablup'],
    must_mention: '异常经验需求的档位逐级',
  },
  {
    desc: 'M10557 ablup32：擅用舌头的 ×0.95 误改为 ×0.90',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 52, factor: { a: 0.95, b: 0.95, c: 0.95 } }, // 擅用舌头',
    replace:
      '      { talent: 52, factor: { a: 0.9, b: 0.95, c: 0.95 } }, // 擅用舌头',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10558 ablup32：不怕脏的 ×0.90 误改为 ×0.95',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 64, factor: { a: 0.9, b: 0.9, c: 0.9 } }, // 不怕脏',
    replace:
      '      { talent: 64, factor: { a: 0.95, b: 0.9, c: 0.9 } }, // 不怕脏',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10559 ablup32：异常经验 D 的档位 lv-1 误改为 lv-2',
    file: 'ere/system/train/ablup.js',
    find: '        c.talent(123) === 0 &&\n        c.talent(47) === 0;\n      extra.d = exempt && c.lv >= 2 ? c.lv - 1 : 0;',
    replace:
      '        c.talent(123) === 0 &&\n        c.talent(47) === 0;\n      extra.d = exempt && c.lv >= 2 ? c.lv - 2 : 0;',
    tests: ['ablup'],
    must_mention: '异常经验需求的档位逐级',
  },
  {
    desc: 'M10560 ablup33：不怕污臭的 ×0.95 误改为 ×0.90',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 61, factor: { a: 0.95, b: 0.95, c: 0.95 } }, // 不怕污臭',
    replace:
      '      { talent: 61, factor: { a: 0.9, b: 0.95, c: 0.95 } }, // 不怕污臭',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10561 ablup33：不怕脏的 ×0.95 误改为 ×0.90',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 64, factor: { a: 0.95, b: 0.95, c: 0.95 } }, // 不怕脏',
    replace:
      '      { talent: 64, factor: { a: 0.9, b: 0.95, c: 0.95 } }, // 不怕脏',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10562 ablup33：小恶魔的 ×0.90 误改为 ×0.95',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 87, factor: { a: 0.9, b: 0.9, c: 0.9 } }, // 小恶魔\n      { talent: 123, factor: { a: 0.5, b: 0.5, c: 0.5 } }, // 疯狂',
    replace:
      '      { talent: 87, factor: { a: 0.95, b: 0.9, c: 0.9 } }, // 小恶魔\n      { talent: 123, factor: { a: 0.5, b: 0.5, c: 0.5 } }, // 疯狂',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10563 ablup37：妊娠的 ×2.00 误改为 ×2.50',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 153, factor: { a: 2.0, b: 2.0, c: 2.0, d: 2.0 } }, // 妊娠',
    replace:
      '      { talent: 153, factor: { a: 2.5, b: 2.0, c: 2.0, d: 2.0 } }, // 妊娠',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10564 ablup37：倾城的 ×0.50 误改为 ×0.55',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 181, factor: { a: 0.5, b: 0.5, c: 0.5, d: 0.5 } }, // 倾城',
    replace:
      '      { talent: 181, factor: { a: 0.55, b: 0.5, c: 0.5, d: 0.5 } }, // 倾城',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10565 ablup37：有常客的 ×0.90 误改为 ×0.95',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 183, factor: { a: 0.9, b: 0.9, c: 0.9, d: 0.9 } }, // 有常客',
    replace:
      '      { talent: 183, factor: { a: 0.95, b: 0.9, c: 0.9, d: 0.9 } }, // 有常客',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10566 ablup37：异常经验 F 的档位 lv-1 误改为 lv-2（F 另有 17 项增减表）',
    file: 'ere/system/train/ablup.js',
    find: '      let f = c.lv - 1;',
    replace: '      let f = c.lv - 2;',
    tests: ['ablup'],
    must_mention: '异常经验需求的档位逐级',
  },
  {
    desc: 'M10567 ablup39：动物耳朵的 ×0.80 误改为 ×0.85（三列同乘）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 124, factor: { a: 0.8, b: 0.8, c: 0.8 } }, // 动物耳朵',
    replace:
      '      { talent: 124, factor: { a: 0.85, b: 0.8, c: 0.8 } }, // 动物耳朵',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10568 ablup39：牝犬的 ×0.50 误改为 ×0.55（三列同乘）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 136, factor: { a: 0.5, b: 0.5, c: 0.5 } }, // 牝犬',
    replace:
      '      { talent: 136, factor: { a: 0.55, b: 0.5, c: 0.5 } }, // 牝犬',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10569 ablup39：异常经验 F 的档位 lv+1 误改为 lv+2',
    file: 'ere/system/train/ablup.js',
    find: '      extra.f = exempt && c.lv >= 2 ? c.lv + 1 : 0;',
    replace: '      extra.f = exempt && c.lv >= 2 ? c.lv + 2 : 0;',
    tests: ['ablup'],
    must_mention: '异常经验需求的档位逐级',
  },
  {
    desc: 'M10570 ablup40：倒錯的 ×0.75 误改为 ×0.70',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 72, factor: { a: 0.5 } }, // 容易上瘾\n      { talent: 80, factor: { a: 0.75 } }, // 倒錯的',
    replace:
      '      { talent: 72, factor: { a: 0.5 } }, // 容易上瘾\n      { talent: 80, factor: { a: 0.7 } }, // 倒錯的',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10571 ablup40：疯狂的 ×0.50 误改为 ×0.55',
    file: 'ere/system/train/ablup.js',
    find: "      { talent: 123, factor: { a: 0.5 } }, // 疯狂\n    ],\n    floors: ['a'],\n    reads: { juel15: ['juel', 15], exp50: ['exp', 50] },",
    replace:
      "      { talent: 123, factor: { a: 0.55 } }, // 疯狂\n    ],\n    floors: ['a'],\n    reads: { juel15: ['juel', 15], exp50: ['exp', 50] },",
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10572 ablup40：异常经验 F 的档位 lv+1 误改为 lv+2',
    file: 'ere/system/train/ablup.js',
    find: '      return { f: exempt && c.lv >= 2 ? c.lv + 1 : 0 };',
    replace: '      return { f: exempt && c.lv >= 2 ? c.lv + 2 : 0 };',
    tests: ['ablup'],
    must_mention: '异常经验需求的档位逐级',
  },
  {
    desc: 'M10573 ablup99：嚣张的 ×1.50 误改为 ×1.60',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 16, factor: { a: 1.5 } }, // 嚣张',
    replace: '      { talent: 16, factor: { a: 1.6 } }, // 嚣张',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10574 ablup99：屈服刻印门槛的 `MARK:3 > MARK:2` 误改为 `>=`（取等也点亮）',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['mark', 2], below: 'lv', bit: 2 }, // 屈服刻印门槛",
    replace:
      "          { ref: ['mark', 2], below: 'lv+1', bit: 2 }, // 屈服刻印门槛（变异：取等也点亮）",
    tests: ['ablup'],
    must_mention: 'ablup99：两道刻印门槛在临界值两侧',
  },
  {
    desc: 'M10575 ablup99：顺从门槛的 MARK:3+2 误改为 MARK:3+3',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['abl', 10], below: 'lv+2', bit: 4 }, // 反抗刻印+2 的顺从",
    replace:
      "          { ref: ['abl', 10], below: 'lv+3', bit: 4 }, // 反抗刻印+2 的顺从",
    tests: ['ablup'],
    must_mention: 'ablup99：两道刻印门槛在临界值两侧',
  },
  {
    desc: 'M10576 ablup100：智慧的 ×0.80 误改为 ×0.85',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 172, factor: { a: 0.8 } }, // 智慧',
    replace: '      { talent: 172, factor: { a: 0.85 } }, // 智慧',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10577 ablup100：嚣张的 ×1.20 误改为 ×1.30（与刚强的 ×1.80 区分）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 12, factor: { a: 1.8 } }, // 刚强\n      { talent: 16, factor: { a: 1.2 } }, // 嚣张',
    replace:
      '      { talent: 12, factor: { a: 1.8 } }, // 刚强\n      { talent: 16, factor: { a: 1.3 } }, // 嚣张',
    tests: ['ablup'],
    must_mention: '素质倍率逐条表驱动',
  },
  {
    desc: 'M10578 ablup100：战斗门槛的 `b > CFLAG:9` 误改为 `>=`（取等也算不满足）',
    file: 'ere/system/train/ablup.js',
    find: "              if (s.b > c.read(['cflag', 9])) m += 1;",
    replace: "              if (s.b >= c.read(['cflag', 9])) m += 1;",
    tests: ['ablup'],
    must_mention: 'ablup100：两道门槛同时不满足',
  },
  // —— #491 第二步第一批：ABLUP21/23/32/37/39 的戒备森严四档逐级（M10579-M10588）——
  // ablup22/23/32/33 的戒备森严块去掉注释后同形，find 靠注释行区分：
  // ablup23 的两条取注释描述的后半段（不含 `:N` 行号，行号重定位不受影响），
  // ablup32 的两条必须带上那行含 `:N` 的注释（它随行号重定位一起同步：
  // 重定位后现为 `:191-209`，同步见 70431ef）。
  {
    desc: 'M10579 ablup21：戒备森严 Lv5 档的 ×2.50 误改为 ×2.60（C/D/E 三列）',
    file: 'ere/system/train/ablup.js',
    find: 'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.0],\n];',
    replace:
      'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.6],\n  [6, 3.0],\n];',
    tests: ['ablup'],
    must_mention: 'ablup21：Lv5 戒备森严 ×2.5',
  },
  {
    desc: 'M10580 ablup21：戒备森严 Lv6 档的 ×3.00 误改为 ×3.10（C/D/E 三列）',
    file: 'ere/system/train/ablup.js',
    find: 'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.0],\n];',
    replace:
      'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.1],\n];',
    tests: ['ablup'],
    must_mention: 'ablup21：Lv6 戒备森严 ×3',
  },
  {
    desc: 'M10581 ablup23：戒备森严 Lv3 档的 ×1.50 误改为 ×1.60（A/B/C 三列）',
    file: 'ere/system/train/ablup.js',
    find: 'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.0],\n];',
    replace:
      'const GUARD_FROM_3 = [\n  [3, 1.6],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.0],\n];',
    tests: ['ablup'],
    must_mention: 'ablup23：Lv3 戒备森严 ×1.5',
  },
  {
    desc: 'M10582 ablup23：戒备森严 Lv6 档的 ×3.00 误改为 ×3.10（A/B/C 三列）',
    file: 'ere/system/train/ablup.js',
    find: 'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.0],\n];',
    replace:
      'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.1],\n];',
    tests: ['ablup'],
    must_mention: 'ablup23：Lv6 戒备森严 ×3',
  },
  {
    desc: 'M10583 ablup32：戒备森严 Lv6 档的 ×3.00 误改为 ×3.10（A/B/C 三列）',
    file: 'ere/system/train/ablup.js',
    find: 'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.0],\n];',
    replace:
      'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.1],\n];',
    tests: ['ablup'],
    must_mention: 'ablup32：Lv6 戒备森严 ×3',
  },
  {
    desc: 'M10584 ablup32：戒备森严 Lv3 档的 ×1.50 误改为 ×1.60（A/B/C 三列）',
    file: 'ere/system/train/ablup.js',
    find: 'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.0],\n];',
    replace:
      'const GUARD_FROM_3 = [\n  [3, 1.6],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.0],\n];',
    tests: ['ablup'],
    must_mention: 'ablup32：Lv3 戒备森严 ×1.5',
  },
  {
    desc: 'M10585 ablup37：戒备森严 Lv3 档的 D 轨 ×1.50 误改为 ×1.60（#491 验收逃逸的那一处）',
    file: 'ere/system/train/ablup.js',
    find: 'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.0],\n];',
    replace:
      'const GUARD_FROM_3 = [\n  [3, 1.6],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.0],\n];',
    tests: ['ablup'],
    must_mention: 'ablup37：Lv3 戒备森严 ×1.5',
  },
  {
    desc: 'M10586 ablup37：戒备森严 Lv5 档的 ×2.50 误改为 ×2.60（A-D 四列）',
    file: 'ere/system/train/ablup.js',
    find: 'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.0],\n];',
    replace:
      'const GUARD_FROM_3 = [\n  [3, 1.5],\n  [4, 2.0],\n  [5, 2.6],\n  [6, 3.0],\n];',
    tests: ['ablup'],
    must_mention: 'ablup37：Lv5 戒备森严 ×2.5',
  },
  {
    desc: 'M10587 ablup39：戒备森严 ABL:37==4 档的 ×2.50 误改为 ×2.60（A/B/C 三列）',
    file: 'ere/system/train/ablup.js',
    find: "          when: (c) => c.read(['abl', 37]) === 4,\n          factor: { a: 2.5, b: 2.5, c: 2.5 },",
    replace:
      "          when: (c) => c.read(['abl', 37]) === 4,\n          factor: { a: 2.5, b: 2.5, c: 2.6 },",
    tests: ['ablup'],
    must_mention: 'ablup39：Lv3 戒备森严 ×2.5',
  },
  {
    desc: 'M10588 ablup39：戒备森严 ABL:37>=5 档的 ×3.00 误改为 ×3.10（A/B/C 三列）',
    file: 'ere/system/train/ablup.js',
    find: "            when: (c) => c.read(['abl', 37]) >= 5,\n            factor: { a: 3.0, b: 3.0, c: 3.0 },",
    replace:
      "            when: (c) => c.read(['abl', 37]) >= 5,\n            factor: { a: 3.1, b: 3.0, c: 3.0 },",
    tests: ['ablup'],
    must_mention: 'ablup39：Lv3 戒备森严 ×3',
  },
  // —— #508：自动调教本体的两处寻址订正与一处清零（event-autotrain.js） ——
  {
    desc: 'M11004 BEFORE_AUTOTRAIN 的 SOURCE 重置退回二段寻址（角色桶表二段写被引擎静默忽略）',
    file: 'ere/system/train/autotrain.js',
    find: `    for (let local = 0; local < 17; local += 1) {
      EraChara.get(target).source.set(local, 0);
    }`,
    replace: `    for (let local = 0; local < 17; local += 1) {
      era.set(\`source:\${local}\`, 0); // 变异：退回二段（写不落）
    }`,
    tests: ['autotrain'],
    must_mention: 'AUTOTRAIN: format_autotrain & before_autotrain 重置行为',
  },
  {
    desc: 'M11005 lose 助手的负值通道写反（deltabase 存正值——损耗反成回复）',
    file: 'ere/utils/deltabase-utils.js',
    find: '  return EraChara.get(cid).deltabase.add(idx, -amount);',
    replace:
      '  return EraChara.get(cid).deltabase.add(idx, amount); // 变异：符号写反',
    tests: ['autotrain'],
    must_mention: 'LOSEBASE:0 = 1 → deltabase 负值',
  },
  {
    desc: 'M11006 FORMAT_AUTOTRAIN 的 LOSEBASE 归零删除（损耗槽跨场残留）',
    file: 'ere/system/train/autotrain.js',
    find: `  EraChara.get(target).deltabase.set(0, 0);
  EraChara.get(target).deltabase.set(1, 0);`,
    replace: '  // 变异：LOSEBASE 归零删除',
    tests: ['autotrain'],
    must_mention: 'LOSEBASE 归零（deltabase 是负值通道',
  },
  // —— #512 第一步：ABLUP37/39/40 的素质表与门槛补覆盖（M10920-M10932）——
  // 新增用例在 test/ablup.test.js 的三处：「ablup37：F 的素质增减表逐条」、
  // 「ablup39：F 的豁免素质逐条」「ablup39：三重上限的拦法…」「ablup40：F 的
  // 豁免素质逐条」。find 都不含 `// :N`，与行号注释解耦。
  {
    desc: 'M10920 ablup37：F 表的[接受快感]减免改错（-1 → -2）',
    file: 'ere/system/train/ablup.js',
    find: '      if (c.talent(70)) f -= 1; // 接受快感',
    replace: '      if (c.talent(70)) f -= 2; // 接受快感',
    tests: ['ablup'],
    must_mention: 'F 的素质增减表逐条',
  },
  {
    desc: 'M10921 ablup37：F 表的[容易陷落]减免改错（-1 → -2）',
    file: 'ere/system/train/ablup.js',
    find: '      if (c.talent(73)) f -= 1; // 容易陷落',
    replace: '      if (c.talent(73)) f -= 2; // 容易陷落',
    tests: ['ablup'],
    must_mention: 'F 的素质增减表逐条',
  },
  {
    desc: 'M10922 ablup37：F 表的[否定快感]加成改错（+1 → +2）',
    file: 'ere/system/train/ablup.js',
    find: '      if (c.talent(71)) f += 1; // 否定快感',
    replace: '      if (c.talent(71)) f += 2; // 否定快感',
    tests: ['ablup'],
    must_mention: 'F 的素质增减表逐条',
  },
  {
    desc: 'M10923 ablup37：F 表的[倾城]减免改错（-2 → -1）',
    file: 'ere/system/train/ablup.js',
    find: '      if (c.talent(181)) f -= 2; // 倾城',
    replace: '      if (c.talent(181)) f -= 1; // 倾城',
    tests: ['ablup'],
    must_mention: 'F 的素质增减表逐条',
  },
  {
    desc: 'M10924 ablup37：F 表的[求爱]加成改错（+2 → +1）',
    file: 'ere/system/train/ablup.js',
    find: '      if (c.talent(184)) f += 2; // 求爱',
    replace: '      if (c.talent(184)) f += 1; // 求爱',
    tests: ['ablup'],
    must_mention: 'F 的素质增减表逐条',
  },
  {
    desc: 'M10925 ablup37：F 表的[倒錯的]减免改错（-1 → -2）',
    file: 'ere/system/train/ablup.js',
    find: '      if (c.talent(80)) f -= 1; // 倒錯的',
    replace: '      if (c.talent(80)) f -= 2; // 倒錯的',
    tests: ['ablup'],
    must_mention: 'F 的素质增减表逐条',
  },
  {
    desc: 'M10926 ablup37：F 整块豁免的[疯狂]判反（=== 0 → === 1）',
    file: 'ere/system/train/ablup.js',
    find: '      if (c.lv < 2 || c.talent(123) || c.talent(9)) return { f: 0 };',
    replace:
      '      if (c.lv < 2 || c.talent(123) === 0 || c.talent(9)) return { f: 0 };',
    tests: ['ablup'],
    must_mention: 'F 的素质增减表逐条',
  },
  {
    desc: 'M10927 ablup39：F 豁免的[牝犬]素质号读错（136 → 137）',
    file: 'ere/system/train/ablup.js',
    find: '      const exempt =\n        c.talent(72) === 0 && c.talent(76) === 0 && c.talent(136) === 0;',
    replace:
      '      const exempt =\n        c.talent(72) === 0 && c.talent(76) === 0 && c.talent(137) === 0;',
    tests: ['ablup'],
    must_mention: 'F 整块豁免，不该渲染异常经验行',
  },
  {
    desc: 'M10928 ablup39：F 豁免的[容易上瘾]素质号读错（72 → 73）',
    file: 'ere/system/train/ablup.js',
    find: '      const exempt =\n        c.talent(72) === 0 && c.talent(76) === 0 && c.talent(136) === 0;',
    replace:
      '      const exempt =\n        c.talent(73) === 0 && c.talent(76) === 0 && c.talent(136) === 0;',
    tests: ['ablup'],
    must_mention: 'F 整块豁免，不该渲染异常经验行',
  },
  {
    desc: 'M10929 ablup39：F 豁免的[淫乱]素质号读错（76 → 77）',
    file: 'ere/system/train/ablup.js',
    find: '      const exempt =\n        c.talent(72) === 0 && c.talent(76) === 0 && c.talent(136) === 0;',
    replace:
      '      const exempt =\n        c.talent(72) === 0 && c.talent(77) === 0 && c.talent(136) === 0;',
    tests: ['ablup'],
    must_mention: 'F 整块豁免，不该渲染异常经验行',
  },
  {
    desc: 'M10930 ablup39：三重上限的拦法由「两珠任一不足即拦」改成「都缺才拦」（|| → &&）',
    file: 'ere/system/train/ablup.js',
    find: "            (c.read(['juel', 5]) < bulk || c.read(['juel', 6]) < bulk)",
    replace:
      "            (c.read(['juel', 5]) < bulk && c.read(['juel', 6]) < bulk)",
    tests: ['ablup'],
    must_mention: '任一不足即拦',
  },
  {
    desc: 'M10931 ablup40：F 豁免的[淫乱]素质号读错（76 → 77）',
    file: 'ere/system/train/ablup.js',
    find: '      const exempt = c.talent(72) === 0 && c.talent(76) === 0;',
    replace: '      const exempt = c.talent(72) === 0 && c.talent(77) === 0;',
    tests: ['ablup'],
    must_mention: 'F 整块豁免，不该渲染异常经验行',
  },
  {
    desc: 'M10932 ablup40：F 豁免的[容易上瘾]素质号读错（72 → 73）',
    file: 'ere/system/train/ablup.js',
    find: '      const exempt = c.talent(72) === 0 && c.talent(76) === 0;',
    replace: '      const exempt = c.talent(73) === 0 && c.talent(76) === 0;',
    tests: ['ablup'],
    must_mention: 'F 整块豁免，不该渲染异常经验行',
  },
  // #512 第二步补齐的三处（十处自选改错的 9/10 轮）：梯子逐级、三重上限的
  // 覆盖价门槛、CORE_ABLUP99 的降级幅度。
  {
    desc: 'M10933 ablup37：梯子 Lv9 的 D 误改（3000 → 2000）',
    file: 'ere/system/train/ablup.js',
    find: '      d: { table: [50, 100, 150, 250, 400, 500, 800, 1200, 2000, 3000] },',
    replace:
      '      d: { table: [50, 100, 150, 250, 400, 500, 800, 1200, 2000, 2000] },',
    tests: ['ablup'],
    must_mention: '梯子逐级字面值',
  },
  {
    desc: 'M10934 ablup39：梯子 Lv8 的 C 误改（4000 → 3000）',
    file: 'ere/system/train/ablup.js',
    find: '      c: { table: [30, 100, 220, 400, 800, 1600, 2000, 2800, 4000, 6000] },',
    replace:
      '      c: { table: [30, 100, 220, 400, 800, 1600, 2000, 2800, 3000, 6000] },',
    tests: ['ablup'],
    must_mention: '梯子逐级字面值',
  },
  {
    desc: 'M10935 ablup40：梯子 Lv9 的 A 误改（300000 → 200000）',
    file: 'ere/system/train/ablup.js',
    find: '    // 露出癖。a＝局部点数需求；判 ABL:40 的等级，门槛查 ABL:11\n    tracks: {\n      a: {\n        table: [\n          2000, 5000, 10000, 20000, 30000, 45000, 75000, 100000, 200000, 300000,\n        ],\n      },\n    },',
    replace:
      '    // 露出癖。a＝局部点数需求；判 ABL:40 的等级，门槛查 ABL:11\n    tracks: {\n      a: {\n        table: [\n          2000, 5000, 10000, 20000, 30000, 45000, 75000, 100000, 200000, 200000,\n        ],\n      },\n    },',
    tests: ['ablup'],
    must_mention: '梯子逐级字面值',
  },
  {
    desc: 'M10936 ablup100：刻印阶梯 Lv5 的 A 误改（50000 → 40000）',
    file: 'ere/system/train/ablup.js',
    find: '        table: [0, 2000, 5000, 15000, 30000, 50000],',
    replace: '        table: [0, 2000, 5000, 15000, 30000, 40000],',
    tests: ['ablup'],
    must_mention: '梯子逐级字面值',
  },
  {
    desc: 'M10937 ablup39：三重上限的覆盖价门槛改错（>= 10 → >= 11）',
    file: 'ere/system/train/ablup.js',
    find: "      if (c.lv + c.read(['abl', 32]) + c.read(['abl', 33]) >= 10) {",
    replace:
      "      if (c.lv + c.read(['abl', 32]) + c.read(['abl', 33]) >= 11) {",
    tests: ['ablup'],
    must_mention: '合计 10 与 11 两档',
  },
  {
    desc: 'M10938 ablup99：core_ablup99 一次降两级（MARK:3 -- → -= 2）',
    file: 'ere/system/train/ablup.js',
    find: "    level: ['mark', 3], // 反抗刻印：升级即刻印 -1\n    level_delta: -1,",
    replace:
      "    level: ['mark', 3], // 反抗刻印：升级即刻印 -1\n    level_delta: -2,",
    tests: ['ablup'],
    must_mention: 'core_ablup99 每次只降一级',
  },
  {
    desc: 'M11143 com4 服装检查按 C 式「&& 优先」读错（位 1 不再吃 FLAG:37，脚本侧左结合，#517）',
    file: 'ere/system/train/com-caress.js',
    find: '  if (\n    ((worn & CLOTH_BIT.PANTY) !== 0 || (worn & CLOTH_BIT.TROUSERS) !== 0) &&\n    era_flag.clothing_system\n  ) {',
    replace:
      '  if (\n    (worn & CLOTH_BIT.PANTY) !== 0 ||\n    ((worn & CLOTH_BIT.TROUSERS) !== 0 && era_flag.clothing_system)\n  ) {',
    tests: ['com-caress'],
    must_mention: 'FLAG:37 关 → 位 1 不挡',
  },
  {
    desc: 'M11144 姿势句检查按 C 式「&& 优先」读错（20/22/23 不再吃 TFLAG:899 失神检查，脚本侧左结合，#517）',
    file: 'ere/system/train/com-sex.js',
    find: '  const position_group =\n    ((com === 20 || com === 26) && passout_guard) ||\n    ((com === 22 || com === 28) && passout_guard) ||\n    ((com === 23 || com === 29) && passout_guard);',
    replace:
      '  const position_group =\n    com === 20 ||\n    (com === 26 && passout_guard) ||\n    com === 22 ||\n    (com === 28 && passout_guard) ||\n    com === 23 ||\n    (com === 29 && passout_guard);',
    tests: ['com-sex'],
    must_mention: 'COM20：TFLAG:899 = 2 时姿势句不落',
  },
  {
    desc: 'M11488 equip_com16 漏调 syokusyu_milk（触手榨乳不再给母乳体质）',
    file: 'ere/system/train/com-toy.js',
    find: '    await syokusyu_milk(); // 调真身（#548 起）',
    replace: '    // 变异：漏调 syokusyu_milk',
    tests: ['com-toy'],
    must_mention: '母乳',
  },
  {
    desc: 'M11583 auto_ablup 的卖淫影响缺省退回常量 0（不读设置页档位，#547）',
    file: 'ere/system/train/ablup.js',
    find: `  { prostitution_effect = era_modsave.prostitution_effect } = {},`,
    replace: `  { prostitution_effect = 0 } = {}, // 变异：缺省退回常量`,
    tests: ['ablup'],
    must_mention: 'modsave:0 = 1（正面）→ 37 参与自动提升',
  },
  {
    // #562：出口键是那串 PRINTC，随后的 PRINTL 只结束那一行——
    // 按钮自成一行，补回空行即多一行（见 CONTEXT.md「输出 API 的排版与对齐」）
    desc: 'M11871 调教菜单登记面出口键之后补回空行（照「PRINTL 要再补一条」翻译的旧写法）',
    file: 'ere/system/train/com-register.js',
    find: '    // 的 PRINTL 只结束那串 PRINTC 出口键所在的行（PRINTC 系不\n    // 换行，见 CONTEXT.md「输出 API 的排版与对齐」）；按钮自成一行，故这里\n    // 不补空行（#562）。\n    era.drawLine();',
    replace:
      '    era.println(); // 变异：出口键之后多补空行\n    era.drawLine();',
    tests: ['com-register'],
    must_mention: '出口键之后紧接分割线，不夹空行',
  },
  {
    // #562：comseq_show 拼出的行由 PRINTL 收尾；ere 的每个 print
    // 已自成一行，补 println 即多一个空行
    desc: 'M11874 comseq_show 收尾补回空行（照「PRINTL 收尾换行」翻译的旧写法）',
    file: 'ere/system/train/com-register.js',
    find: '  // 的 PRINTL 只结束 comseq_show 拼出的那一行——ere 侧每个 print 已经',
    replace:
      '  era.println(); // 变异：收尾之后多补空行\n  // 的 PRINTL 只结束 comseq_show 拼出的那一行——ere 侧每个 print 已经',
    tests: ['com-register'],
    must_mention: '收尾的 PRINTL 不产生空行',
  },
  {
    desc: 'M11875 登记面提示行之后补回空行（提示行整行自成一行，方格紧随）',
    file: 'ere/system/train/com-register.js',
    find: '    era.print(`选择第${local0 + 1}个指令:`);\n    await print_comlist();',
    replace:
      '    era.print(`选择第${local0 + 1}个指令:`);\n    era.println(); // 变异：提示行之后多补空行\n    await print_comlist();',
    tests: ['com-register'],
    must_mention: '「选择第N个指令」行之后紧接方格按钮，不夹空行',
  },
  {
    desc: 'M11876 登记面标题行之后补回空行（标题行整行自成一行，分割线紧随）',
    file: 'ere/system/train/com-register.js',
    find: "  era.print('调教菜单登录'); // PRINTL（整行自成一行，不再补换行——#562）",
    replace:
      "  era.print('调教菜单登录'); // PRINTL（整行自成一行，不再补换行——#562）\n  era.println(); // 变异：标题行之后多补空行",
    tests: ['com-register'],
    must_mention: '标题行之后紧接分割线，不夹空行',
  },
  {
    // #562 返工：方格行之后的 PRINTL 落在空行上（方格已由自己的输出收尾）——
    // 这一条是真空行，删掉即少一行；反方向
    // （多补一行）由同一条「恰有一个空行」的断言守
    desc: 'M11877 登记面的真空行删除（它不是收尾——方格已由自己的输出收尾）',
    file: 'ere/system/train/com-register.js',
    find: '    era.println(); // （这一条是真空行——上面的方格已由自己的 PRINTL 收尾）',
    replace: '    // 变异：真空行删除',
    tests: ['com-register'],
    must_mention: '方格与出口键之间恰有一个空行',
  },
  // —— #595 调教系统空行普查：多补的（补回空行方向） ——
  {
    desc: 'M12040 ablup0 选项行之后补回空行（空内容输出只收尾拼行）',
    file: 'ere/system/train/ablup.js',
    find: '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  return true;',
    replace:
      '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  era.println(); // 变异：选项行之后补回空行\n  return true;',
    tests: ['ablup'],
    must_mention: 'ABLUPn 的按钮/需求行之间不得有空行',
  },
  {
    desc: 'M12041 ablup6 [0] 之后补回空行（空内容输出只收尾拼行）',
    file: 'ere/system/train/ablup.js',
    find: '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  return true;',
    replace:
      '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  era.println(); // 变异：选项行之后补回空行\n  return true;',
    tests: ['ablup'],
    must_mention: 'ABLUPn 的按钮/需求行之间不得有空行',
  },
  {
    desc: 'M12042 ablup16 [0] 之后补回空行（空内容输出只收尾拼行）',
    file: 'ere/system/train/ablup.js',
    find: '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  return true;',
    replace:
      '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  era.println(); // 变异：选项行之后补回空行\n  return true;',
    tests: ['ablup'],
    must_mention: 'ABLUPn 的按钮/需求行之间不得有空行',
  },
  {
    desc: 'M12043 ablup17 [0] 之后补回空行（空内容输出只收尾拼行）',
    file: 'ere/system/train/ablup.js',
    find: '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  return true;',
    replace:
      '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  era.println(); // 变异：选项行之后补回空行\n  return true;',
    tests: ['ablup'],
    must_mention: 'ABLUPn 的按钮/需求行之间不得有空行',
  },
  {
    desc: 'M12044 ablup100 [0] 之后补回空行（空内容输出只收尾拼行）',
    file: 'ere/system/train/ablup.js',
    find: '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  return true;',
    replace:
      '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  era.println(); // 变异：选项行之后补回空行\n  return true;',
    tests: ['ablup'],
    must_mention: 'ABLUPn 的按钮/需求行之间不得有空行',
  },
  {
    desc: 'M12045 run_benki 灌满句之后补回空行（空内容输出只收尾拼行）',
    file: 'ere/system/train/benki.js',
    find: `  // 这条空内容输出只收尾上面那条拼行——前一条没有换行，故它不是
  // 空行，这里不补 println（#595）`,
    replace: "  era.print(''); // 变异：灌满句之后补回空行",
    tests: ['benki'],
    must_mention: '下一行是名字句',
  },
  {
    desc: 'M12048 cloth 尿布句之后补回空行（空内容输出只收尾拼行）',
    file: 'ere/system/train/cloth.js',
    find: `        // 本句与上句连续输出、各占一行，之间不是空行——
        // 不补 println（#595）`,
    replace: "        era.print(''); // 变异：尿布句之后补回空行",
    tests: ['cloth-func'],
    must_mention: '下一行是点数句',
  },
  {
    desc: 'M12049 com201 菜单 [0] 之后补回空行（菜单键行是整行输出）',
    file: 'ere/system/train/com-colosseum.js',
    find: "      era.printButton('- 嘴巴', 0); // [0]",
    replace:
      "      era.printButton('- 嘴巴', 0); // [0]\n      era.println(); // 变异：[0] 之后补回空行",
    tests: ['com-colosseum'],
    must_mention: '菜单行全是按钮',
  },
  {
    desc: 'M12050 com202-206 菜单 [1] 之后补回空行（菜单键行是整行输出）',
    file: 'ere/system/train/com-colosseum.js',
    find: "    era.printButton('- 胸部', 1); // [1]（无条件）\n    if (show_vagina) {",
    replace:
      "    era.printButton('- 胸部', 1); // [1]（无条件）\n    era.println(); // 变异：[1] 之后补回空行\n    if (show_vagina) {",
    tests: ['com-colosseum'],
    must_mention: '菜单行全是按钮',
  },
  {
    desc: 'M12051 com207 菜单 [2] 之后补回空行（菜单键行是整行输出）',
    file: 'ere/system/train/com-colosseum.js',
    find: "    era.printButton('- 肛门', 2);",
    replace:
      "    era.printButton('- 肛门', 2);\n    era.println(); // 变异：[2] 之后补回空行",
    tests: ['com-colosseum'],
    must_mention: '菜单行全是按钮',
  },
  {
    desc: 'M12052 COM_REGISTER「无法实行」行之后补回空行（提示行是整行输出）',
    file: 'ere/system/train/com-register.js',
    find: "    era.print('所登录的指令目前无法实行');",
    replace:
      "    era.print('所登录的指令目前无法实行'); // PRINTL\n    era.println(); // 变异：无法实行行之后补回空行",
    tests: ['com-register'],
    must_mention: '拒绝文案之后不得补空行',
  },
  {
    desc: 'M12053 com208 菜单 [0] 之后补回空行（菜单键行是整行输出）',
    file: 'ere/system/train/com-tentacle.js',
    find: "    era.printButton('- 嘴巴', 0);",
    replace:
      "    era.printButton('- 嘴巴', 0);\n    era.println(); // 变异：[0] 之后补回空行",
    tests: ['com-tentacle'],
    must_mention: '菜单行全是按钮',
  },
  {
    desc: 'M12054 B150 句尾补回空行（句尾的裸 PRINTL 只收尾前一条拼行）',
    file: 'ere/system/train/com-tentacle.js',
    find: '  // 裸 PRINTL 只收尾上面那条拼行（前一条没有换行）——不是空行，\n  // 这里不补 print（#595）',
    replace: "  era.print(' '); // 变异：句尾补回空行",
    tests: ['com-tentacle'],
    must_mention: 'PRINTL 只收尾拼行，不得落成独立空串行',
  },
  {
    desc: 'M12055 结算表头之后补回空行（空内容输出只收尾拼行）',
    file: 'ere/system/train/juel-check.js',
    find: '  // 上一条输出与横线之间没有空行——不补 println（#595）',
    replace: '  era.println(); // 变异：结算表头之后补回空行',
    tests: ['juel-check'],
    must_mention: '表头之后直接是点线',
  },
  {
    desc: 'M12056 com64「３Ｐ」拆回两行（两段输出本是一行）',
    file: 'ere/system/train/com-assistant.js',
    find: '  era.print(`３Ｐ${suffix}`);',
    replace: "  era.print('３Ｐ');\n  era.print(suffix); // 变异：拆回两行",
    tests: ['com-assistant'],
    must_mention: '标题「３Ｐ」与部位后缀同行',
  },
  {
    desc: 'M12057 B64 拼串为空也照样打印（零输出支不落行）',
    file: 'ere/system/train/com-assistant.js',
    find: "  const text = era_flag.assiplay\n    ? site('master', t40, true) + site('assi', t41, false)\n    : site('assi', t41, true) + site('master', t40, false);\n  if (text) era.print(text);",
    replace:
      "  era.print(\n    era_flag.assiplay\n      ? site('master', t40, true) + site('assi', t41, false)\n      : site('assi', t41, true) + site('master', t40, false),\n  ); // 变异：无条件 print（零输出支也落一行）",
    tests: ['com-assistant'],
    must_mention: '３Ｐ 行不接受独立空行/纯空白行',
  },
  {
    desc: 'M12058 com73 剪发菜单前的真空行移出 >100 分支（短发路径本应跳过它）',
    file: 'ere/system/train/com-assistant.js',
    find: "    // 这条空行输出只在长发路径可达——短发（TALENT:302 ≤ 100）时整个\n    // 剪发菜单被跳过，故放在 >100 分支里（#595）\n    era.print('');\n  }\n\n  for (;;) {\n    era.print(`把${t_name}的头发弄成什么样子？`);",
    replace:
      "  }\n  era.print(''); // 变异：真空行移出 >100 分支（短发也落空行）\n  for (;;) {\n    era.print(`把${t_name}的头发弄成什么样子？`);",
    tests: ['com-assistant'],
    must_mention: '短发时菜单之前没有空行',
  },
  {
    desc: 'M12059 com73 剪发菜单前的真空行删除（它是真行，删掉即少一行）',
    file: 'ere/system/train/com-assistant.js',
    find: "    // 这条空行输出只在长发路径可达——短发（TALENT:302 ≤ 100）时整个\n    // 剪发菜单被跳过，故放在 >100 分支里（#595）\n    era.print('');",
    replace: '    // 变异：真空行删除',
    tests: ['com-assistant'],
    must_mention: '菜单之前是那次裸输出的真空行',
  },
  // —— #595：真空行保留（删掉空行方向） ——
  {
    desc: 'M12046 run_benki 开头的真空行删除（函数开头的空内容输出是真行）',
    file: 'ere/system/train/benki.js',
    find: `  // —— 空行 + 分隔线 ——
  // 开头的空内容输出只收尾上一行（前一条输出已收行）→ 真空行（#595）
  era.print('');`,
    replace: '  // 变异：:50 的真空行删除',
    tests: ['benki'],
    must_mention: '函数开头的真空行在场',
  },
  {
    desc: 'M12047 run_benki 出口的真空行删除（空内容等键落在分隔线收行之后）',
    file: 'ere/system/train/benki.js',
    find: `  // 出口：分隔线 + 空行等键 + TARGET 还原
  era.drawLine();
  // 这条空内容输出落在分隔线已收行之后 → 真空行 + 等键（#595）
  era.print('');`,
    replace: `  // 出口：分隔线 + 空行等键 + TARGET 还原
  era.drawLine();
  // 变异：真空行删除`,
    tests: ['benki'],
    must_mention: '收尾的真空行在场',
  },
  {
    desc: 'M12060 com111 撕破分支后的真空行删除（PRINTL 已收行）',
    file: 'ere/system/train/com-cloth.js',
    find: "      // 前一条提示已结束当前行，此处再输出一个空行（#595）\n      era.print('');",
    replace: '      // 变异：:161 的真空行删除',
    tests: ['com-cloth'],
    must_mention: '那次裸输出的真空行',
  },
  {
    desc: 'M12061 com110 菜单页的真空行删除（菜单已收行，它是真行）',
    file: 'ere/system/train/com-cloth.js',
    find: "      // 移动到撕破衣服；菜单输出已经结束当前行，\n      // 此处再输出一个空行（#595）。\n      era.print('');",
    replace: '      // 变异：:313 的真空行删除',
    tests: ['com-cloth'],
    must_mention: 'com111 菜单之前是那次裸输出的真空行',
  },
  {
    desc: 'M12062 com110 撕破页的真空行删除（各分支输出已收行，它是真行）',
    file: 'ere/system/train/com-cloth.js',
    find: "    era.print(''); // 各分支输出已结束当前行，再补一个空行（#595）",
    replace: '    // 变异：:321 的真空行删除',
    tests: ['com-cloth'],
    must_mention: 'com110 重绘前有空行',
  },
  {
    desc: 'M12063 com53 菜单的真空行删除（前一条 [1] 行已收行，它是真行）',
    file: 'ere/system/train/com-special.js',
    find: '    // 裸 PRINTL 落在 [1] 行之后 → 真空行（#595）\n    era.println();',
    replace: '    // 变异：:175 的真空行删除',
    tests: ['com-special'],
    must_mention: '充能按钮与不了按钮之间恰有一个空行',
  },
  {
    desc: 'M12064 passout 快感失神的真空行删除（台词行已收行）',
    file: 'ere/system/train/passout.js',
    find: `        era.print('「噢哈啊啊啊啊啊啊啊！！…啊啊……哈……喔…♪」');
      }
      // 空内容输出落在上一行已收行之后 → 真空行（#595）
      era.print('');`,
    replace: `        era.print('「噢哈啊啊啊啊啊啊啊！！…啊啊……哈……喔…♪」');
      }
      // 变异：:244 的真空行删除`,
    tests: ['passout'],
    must_mention: '绝顶的快感令温妮全身抽搐',
  },
  {
    desc: 'M12065 passout 未醒分支的真空行删除（分支外的空内容输出）',
    file: 'ere/system/train/passout.js',
    find: `    } else {
      // 空内容输出落在上一行已收行之后 → 真空行（#595）
      era.print('');`,
    replace: `    } else {
      // 变异：:280 的真空行删除`,
    tests: ['passout'],
    must_mention: '温妮依然未醒来',
  },
  {
    desc: 'M12066 com111 真空行删除（撕破分支已收行，它是真行）',
    file: 'ere/system/train/com-cloth.js',
    find: "    era.print(''); // 撕破分支输出已结束当前行，再补一个空行（#595）",
    replace: '    // 变异：:166 的真空行删除',
    tests: ['com-cloth'],
    must_mention: '那次裸输出的真空行',
  },
  {
    desc: 'M12067 passout 苦痛失神的真空行删除（台词行已收行）',
    file: 'ere/system/train/passout.js',
    find: `      // 恐怖失神
      if (gagged()) {
        era.print('「不行了～～～～！！！…放、放过……我……吧」');
      }
      // 空内容输出落在上一行已收行之后 → 真空行（#595）
      era.print('');`,
    replace: `      // 恐怖失神
      if (gagged()) {
        era.print('「不行了～～～～！！！…放、放过……我……吧」');
      }
      // 变异：:255 的真空行删除`,
    tests: ['passout'],
    must_mention: '…温妮当场倒下，因为过于强烈的恐惧失去了意识',
  },
  {
    desc: 'M12068 ablup10 条件渲染的 [2] 之后补回空行（空内容输出只收尾拼行）',
    file: 'ere/system/train/ablup.js',
    find: '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  return true;',
    replace:
      '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  era.println(); // 变异：选项行之后补回空行\n  return true;',
    tests: ['ablup'],
    must_mention: 'ABLUPn 的按钮/需求行之间不得有空行',
  },
  {
    desc: 'M12069 ablup32 条件渲染的 [1] 之后补回空行（空内容输出只收尾拼行）',
    file: 'ere/system/train/ablup.js',
    find: '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  return true;',
    replace:
      '  era.printButton(opt.label(state, ctx), opt.id);\n  for (const line of opt.info?.(state, ctx) ?? []) era.print(line);\n  era.println(); // 变异：选项行之后补回空行\n  return true;',
    tests: ['ablup'],
    must_mention: 'ABLUPn 的按钮/需求行之间不得有空行',
  },
  // —— #572：满月确认的按钮化 ——
  {
    desc: 'M12036 满月确认的两项退回纯文本行（引擎里点不动）',
    file: 'ere/system/train/com-toy.js',
    find: "  era.printButton('好的', 0);\n  era.printButton('算了', 1);",
    replace: "  era.print('[0] 好的 [1] 算了'); // 变异",
    tests: ['com-toy'],
    must_mention: '满月确认的两项是按钮',
  },

  // —— #612：按钮正文的「- 」分隔符（全库普查，来源 #595 验收）——
  {
    desc: 'M12280 ablup0 的需求行按钮正文丢掉「- 」（引擎拼的编号与正文之间少分隔符）',
    file: 'ere/system/train/ablup.js',
    find: "          `- ${c.talent(122) ? '阴茎' : era.get('palamname:0')}点数×${s.juel}/${s.a} ……${get_ablup_state(s.i)}`,",
    replace:
      "          `${c.talent(122) ? '阴茎' : era.get('palamname:0')}点数×${s.juel}/${s.a} ……${get_ablup_state(s.i)}`,",
    tests: ['ablup'],
    must_mention: '「- 」是正文的一部分',
  },
  {
    desc: 'M12281 ablup0 的 [100] 停止键丢掉「- 」',
    file: 'ere/system/train/ablup.js',
    find: "    era.printButton(spec.stop ?? '- 停止', ABLUP_STOP_KEY);",
    replace:
      "    era.printButton(spec.stop ?? '停止', ABLUP_STOP_KEY); // 变异：丢掉「- 」",
    tests: ['ablup'],
    must_mention: '「- 」是正文的一部分',
  },
  {
    desc: 'M12282 ablup4 的 [100] 放弃键丢掉「- 」',
    file: 'ere/system/train/ablup.js',
    find: "    stop: '- 放弃',\n    success: (lv) => `${era.get('ablname:4')}变为LV${lv}。`, // （等待）",
    replace:
      "    stop: '放弃', // 变异：丢掉「- 」\n    success: (lv) => `${era.get('ablname:4')}变为LV${lv}。`, // （等待）",
    tests: ['ablup'],
    must_mention: '「[N] - 正文」的「- 」要照写',
  },
  {
    desc: 'M12283 ablup6 的选项0 串首丢掉「- 」（多行拼行接在选项行后）',
    file: 'ere/system/train/ablup.js',
    find: "          let text = `- ${era.get('palamname:6')}点数×${s.a}`;",
    replace:
      "          let text = `${era.get('palamname:6')}点数×${s.a}`; // 变异：丢掉「- 」",
    tests: ['ablup'],
    must_mention: '「[N] - 正文」的「- 」要照写',
  },
  {
    desc: 'M12284 ablup6 的选项2 串首丢掉「- 」（模板串内联写法）',
    file: 'ere/system/train/ablup.js',
    find: "          `- ${era.get('palamname:7')}点数×${s.c}、${era.get('expname:2')}1以上……${status_of(s.k, POINT_EXP_ABILITY_PARTS)}`,",
    replace:
      "          `${era.get('palamname:7')}点数×${s.c}、${era.get('expname:2')}1以上……${status_of(s.k, POINT_EXP_ABILITY_PARTS)}`,",
    tests: ['ablup'],
    must_mention: '「[N] - 正文」的「- 」要照写',
  },
  {
    desc: 'M12285 com73 剪发菜单丢掉字面的「---」（三个连写破折号）',
    file: 'ere/system/train/com-assistant.js',
    find: "era.printButton('---适当剪一下', 0);",
    replace: "era.printButton('适当剪一下', 0); // 变异：丢掉「---」",
    tests: ['com-assistant'],
    must_mention: '剪发菜单三项的分隔符是三个连写破折号',
  },
  {
    desc: 'M12286 com73 发型菜单丢掉字面的「---」（[1] 自然那一项）',
    file: 'ere/system/train/com-assistant.js',
    find: "era.printButton('---自然', 1);",
    replace: "era.printButton('自然', 1); // 变异：丢掉「---」",
    tests: ['com-assistant'],
    must_mention: '发型菜单第一项',
  },
  {
    desc: 'M12287 com65 处女确认的 [0] 丢掉「- 」',
    file: 'ere/system/train/com-assistant.js',
    find: "era.printButton('- 好', 0);",
    replace: "era.printButton('好', 0); // 变异：丢掉「- 」",
    tests: ['com-assistant'],
    must_mention: 'COM65 处女确认两键带「- 」',
  },
  {
    desc: 'M12288 com201 凌辱菜单的 [0] 嘴巴丢掉「- 」',
    file: 'ere/system/train/com-colosseum.js',
    find: "      era.printButton('- 嘴巴', 0); // [0]",
    replace: "      era.printButton('嘴巴', 0); // 变异：丢掉「- 」",
    tests: ['com-colosseum'],
    must_mention: 'com201 四部位带「- 」',
  },
  {
    desc: 'M12289 com201 凌辱菜单的 [3] 肛门丢掉「- 」',
    file: 'ere/system/train/com-colosseum.js',
    find: "      era.printButton('- 肛门', 3); // [3]",
    replace: "      era.printButton('肛门', 3); // 变异：丢掉「- 」",
    tests: ['com-colosseum'],
    must_mention: 'com201 四部位带「- 」',
  },
  {
    desc: 'M12290 com207 凌辱菜单的 [1] 私处丢掉「- 」',
    file: 'ere/system/train/com-colosseum.js',
    find: "era.printButton('- 私处', 1); // （男人不显示）",
    replace: "era.printButton('私处', 1); // 变异：丢掉「- 」",
    tests: ['com-colosseum'],
    must_mention: 'com207 三部位带「- 」',
  },
  {
    desc: 'M12291 避孕套每次问的 [0] 戴丢掉「- 」',
    file: 'ere/system/train/com-condom.js',
    find: "era.printButton('- 戴', 0);",
    replace: "era.printButton('戴', 0); // 变异：丢掉「- 」",
    tests: ['com-condom'],
    must_mention: '主人位四键带「- 」',
  },
  {
    desc: 'M12292 避孕套无套三键的 [0] 丢掉「- 」',
    file: 'ere/system/train/com-condom.js',
    find: "era.printButton('- 好的(下次也继续确认)', 0);",
    replace: "era.printButton('好的(下次也继续确认)', 0); // 变异：丢掉「- 」",
    tests: ['com-condom'],
    must_mention: '无套三键带「- 」',
  },
  {
    desc: 'M12293 com208 凌辱菜单的 [0] 嘴巴丢掉「- 」',
    file: 'ere/system/train/com-tentacle.js',
    find: "era.printButton('- 嘴巴', 0);",
    replace: "era.printButton('嘴巴', 0); // 变异：丢掉「- 」",
    tests: ['com-tentacle'],
    must_mention: '凌辱菜单的分隔符保留字面',
  },
  {
    desc: 'M12294 com24 逆侵犯处女确认的 [0] 丢掉「- 」',
    file: 'ere/system/train/com-sex.js',
    find: "era.printButton('- 好的', 0);",
    replace: "era.printButton('好的', 0); // 变异：丢掉「- 」",
    tests: ['com-sex'],
    must_mention: 'COM24 处女确认两键带「- 」',
  },
  {
    desc: 'M12295 阴道性交处女确认的 [0] 丢掉「- 」',
    file: 'ere/system/train/com-vaginasex.js',
    find: "era.printButton('- 来吧女人', 0);",
    replace: "era.printButton('来吧女人', 0); // 变异：丢掉「- 」",
    tests: ['com-vaginasex'],
    must_mention: '处女确认两键带「- 」',
  },

  // —— #615：CALL BENKI_PLAYER_NAME 之前的 PRINTFORML 必须落行 ——
  {
    desc: 'M12260 奉仕分派：对象名并回首行（收行输出少了换行，#615 之前的写法）',
    file: 'ere/system/train/benki.js',
    find: `  s += '作为侍奉用便器在地下城里服侍着'; //
  era.print(s);`,
    replace: `  s += '作为侍奉用便器在地下城里服侍着'; //
  era.print(\`\${s}\${benki_player_name()}\${chara_name(arg)}\`);`,
    tests: ['benki'],
    must_mention: '收行句在场',
  },
  {
    desc: 'M12261 奉仕分派：对象名丢了角色名（名字与对象名同在一条拼行的行尾）',
    file: 'ere/system/train/benki.js',
    find: `  era.print(\`\${benki_player_name()}\${chara_name(arg)}\`);`,
    replace: `  era.print(\`\${benki_player_name()}\`); // 变异：角色名没了`,
    tests: ['benki'],
    must_mention: '对象名落在下一行行首',
  },
  {
    desc: 'M12262 奉仕分派：角色名挪回穴句行行首（那条显示行不再带角色名）',
    file: 'ere/system/train/benki.js',
    find: `  era.print(\`\${benki_player_name()}\${chara_name(arg)}\`);

  s = '';`,
    replace: `  era.print(\`\${benki_player_name()}\${chara_name(arg)}\`);

  s = \`\${chara_name(arg)}\`; // 变异：角色名挪回穴句行`,
    tests: ['benki'],
    must_mention: '穴句行不再带角色名',
  },
  {
    desc: 'M12263 奉仕清算：共处理句并回首行，传闻也并回去',
    file: 'ere/system/train/benki.js',
    find: `  era.print(\`\${chara_name(arg)}共处理了\${play}个底层\`);`,
    replace: `  era.print(\`\${chara_name(arg)}共处理了\${play}个底层\${benki_player_name()}的性欲。\${service_rumor(arg, play)}\`); // 变异：并回一行`,
    tests: ['benki'],
    must_mention: '共处理句自成一行',
  },
  {
    desc: 'M12264 奉仕清算：对象名与「的性欲。」拆开（换行调用落在行首）',
    file: 'ere/system/train/benki.js',
    find: `  era.print(\`\${benki_player_name()}的性欲。\${service_rumor(arg, play)}\`);`,
    replace: `  era.print(\`\${benki_player_name()}\`); // 变异：对象名独占一行
  era.print(\`的性欲。\${service_rumor(arg, play)}\`);`,
    tests: ['benki'],
    must_mention: '对象名与「的性欲。」落在下一行行首',
  },
  {
    desc: 'M12265 奉仕清算：传闻拆出独立一行（与「的性欲。」句同一行）',
    file: 'ere/system/train/benki.js',
    find: `  era.print(\`\${benki_player_name()}的性欲。\${service_rumor(arg, play)}\`);`,
    replace: `  era.print(\`\${benki_player_name()}的性欲。\`); // 变异：传闻拆出
  era.print(service_rumor(arg, play));`,
    tests: ['benki'],
    must_mention: '传闻收同一行',
  },
  {
    desc: 'M12266 同性爱清算：共处理句并回首行，传闻也并回去',
    file: 'ere/system/train/benki.js',
    find: `  era.print(\`\${chara_name(arg)}一共处理了\${play}个\`);`,
    replace: `  era.print(\`\${chara_name(arg)}一共处理了\${play}个\${benki_player_name()}的性欲。\${lesbian_rumor(arg, play)}\`); // 变异：并回一行`,
    tests: ['benki'],
    must_mention: '共处理句自成一行',
  },
  {
    desc: 'M12267 同性爱清算：对象名与「的性欲。」拆开（换行调用落在行首）',
    file: 'ere/system/train/benki.js',
    find: `  era.print(\`\${benki_player_name()}的性欲。\${lesbian_rumor(arg, play)}\`);`,
    replace: `  era.print(\`\${benki_player_name()}\`); // 变异：对象名独占一行
  era.print(\`的性欲。\${lesbian_rumor(arg, play)}\`);`,
    tests: ['benki'],
    must_mention: '对象名与「的性欲。」落在下一行行首',
  },
  {
    desc: 'M12268 同性爱清算：传闻拆出独立一行（与「的性欲。」句同一行）',
    file: 'ere/system/train/benki.js',
    find: `  era.print(\`\${benki_player_name()}的性欲。\${lesbian_rumor(arg, play)}\`);`,
    replace: `  era.print(\`\${benki_player_name()}的性欲。\`); // 变异：传闻拆出
  era.print(lesbian_rumor(arg, play));`,
    tests: ['benki'],
    must_mention: '传闻收同一行',
  },
  {
    desc: 'M12257 一般分派清算：共处理句与传闻拆回两行（两者原同属一行）',
    file: 'ere/system/train/benki.js',
    find: `  era.print(
    \`\${chara_name(arg)}共处理了\${play}个\${benki_player_name()}的性欲。\${general_rumor(arg, play)}\`,
  );`,
    replace: `  era.print(\`\${chara_name(arg)}共处理了\${play}个\${benki_player_name()}的性欲。\`); // 变异：拆两行
  era.print(general_rumor(arg, play));`,
    tests: ['benki'],
    must_mention: '传闻收同一行',
  },
  // —— #620：「奴隷の様子」四个分派都与前一句同属一条显示行（様子拆回独立一行） ——
  {
    desc: 'M12320 兽奸分派：様子拆回独立一行（收行输出只收尾前面的拼行）',
    file: 'ere/system/train/benki.js',
    find: `  s += t(arg, 9)
    ? '浮现出被玩坏的痴笑。' // 崩坏
    : t(arg, 136)
      ? '高兴地摇着屁股。' // 牝犬
      : abl(arg, 39)
        ? '沉醉在与魔兽交配的快感之中。' // 兽奸中毒1以上
        : '看起来很不自在。'; //
  era.print(s);`,
    replace: `  era.print(s); // 变异：様子另起一行
  era.print(
    t(arg, 9)
      ? '浮现出被玩坏的痴笑。'
      : t(arg, 136)
        ? '高兴地摇着屁股。'
        : abl(arg, 39)
          ? '沉醉在与魔兽交配的快感之中。'
          : '看起来很不自在。',
  );`,
    tests: ['benki'],
    must_mention: '#620 兽奸分派：名字句 + 穴句 + 様子同属一条显示行',
  },
  {
    desc: 'M12321 奉仕分派：様子拆回独立一行（收行输出只收尾穴句行）',
    file: 'ere/system/train/benki.js',
    find: `  s +=
    flag63() === 1
      ? '一如平常的面带微笑地交欢着……' // 常識改変
      : t(arg, 9)
        ? '浮现出被玩坏的痴笑。' // 崩坏
        : exp(arg, 21) > 100
          ? \`对底层\${benki_player_name()}勃起的阴茎报以勉励式的温柔微笑。\` // 侍奉快乐经验100超
          : exp(arg, 21) > 50
            ? \`对底层\${benki_player_name()}温柔地微笑着。\` // 侍奉快乐经验50超
            : '看起来很不自在。'; //
  era.print(s);`,
    replace: `  era.print(s); // 变异：様子另起一行
  era.print(
    flag63() === 1
      ? '一如平常的面带微笑地交欢着……'
      : t(arg, 9)
        ? '浮现出被玩坏的痴笑。'
        : exp(arg, 21) > 100
          ? \`对底层\${benki_player_name()}勃起的阴茎报以勉励式的温柔微笑。\`
          : exp(arg, 21) > 50
            ? \`对底层\${benki_player_name()}温柔地微笑着。\`
            : '看起来很不自在。',
  );`,
    tests: ['benki'],
    must_mention: '#620 奉仕分派：穴句 + 様子同属一条显示行',
  },
  {
    desc: 'M12322 同性爱分派：様子拆回独立一行（收行输出只收尾名字句）',
    file: 'ere/system/train/benki.js',
    find: `  s +=
    flag63() === 1
      ? '一如平常的面带微笑地交欢着……' // 常識改変
      : t(arg, 9)
        ? '浮现出被玩坏的痴笑……' // 崩坏
        : exp(arg, 40) > 1000
          ? '快乐得快要晕过去了……' // 百合经验1000超
          : exp(arg, 40) > 500
            ? '沉醉在这种缠绵之中……' // 百合经验500超
            : '看起来很不自在……'; //
  era.print(s);`,
    replace: `  era.print(s); // 变异：様子另起一行
  era.print(
    flag63() === 1
      ? '一如平常的面带微笑地交欢着……'
      : t(arg, 9)
        ? '浮现出被玩坏的痴笑……'
        : exp(arg, 40) > 1000
          ? '快乐得快要晕过去了……'
          : exp(arg, 40) > 500
            ? '沉醉在这种缠绵之中……'
            : '看起来很不自在……',
  );`,
    tests: ['benki'],
    must_mention: '#620 同性爱分派：名字句 + 条件句 + 様子同属一条显示行',
  },
  {
    desc: 'M12323 通常分派：様子拆回独立一行（收行输出只收尾名字句）',
    file: 'ere/system/train/benki.js',
    find: `  s +=
    flag63() === 1
      ? '像家常便饭似的一边聊着天一边交欢着……' // 常識改変
      : t(arg, 9)
        ? '浮现出被玩坏的痴笑……' // 崩坏
        : t(arg, 76)
          ? '带着淫乱的表情，发出野兽般的娇喘……' // 淫乱
          : t(arg, 85)
            ? '泪流满面地在嘴里叨念着你的名字……' // 爱慕
            : exp(arg, 20) > 1000
              ? '带着谦卑的微笑央求着精液……' // 精液経験1000超
              : exp(arg, 20) > 500
                ? '带着谦卑的表情不时吐露着淫语……' // 精液経験500超
                : exp(arg, 20) > 250
                  ? '带着生硬的笑容做着V字手势，乞求着原谅……' // 精液経験250超
                  : exp(arg, 20) > 100
                    ? '带着生硬的笑容被强行做着V字手势……' // 精液経験100超
                    : exp(arg, 20) > 50
                      ? '不断重复着谢罪的话语……' // 精液経験50超
                      : '两眼无神地看着远方……'; //
  era.print(s);`,
    replace: `  era.print(s); // 变异：様子另起一行
  era.print(
    flag63() === 1
      ? '像家常便饭似的一边聊着天一边交欢着……'
      : t(arg, 9)
        ? '浮现出被玩坏的痴笑……'
        : t(arg, 76)
          ? '带着淫乱的表情，发出野兽般的娇喘……'
          : t(arg, 85)
            ? '泪流满面地在嘴里叨念着你的名字……'
            : exp(arg, 20) > 1000
              ? '带着谦卑的微笑央求着精液……'
              : exp(arg, 20) > 500
                ? '带着谦卑的表情不时吐露着淫语……'
                : exp(arg, 20) > 250
                  ? '带着生硬的笑容做着V字手势，乞求着原谅……'
                  : exp(arg, 20) > 100
                    ? '带着生硬的笑容被强行做着V字手势……'
                    : exp(arg, 20) > 50
                      ? '不断重复着谢罪的话语……'
                      : '两眼无神地看着远方……',
  );`,
    tests: ['benki'],
    must_mention: '#620 通常分派：名字句 + 様子同属一条显示行',
  },

  {
    desc: 'M12903 升格跳转不执行目标真身（jump_to_advanced 恒 return 1——升格跳转语义被架空）',
    file: 'ere/system/train/com-sm.js',
    find: `async function jump_to_advanced(com_context, com) {
  return com_family.call(com, { whenMissing: 1, args: [com_context] });
}`,
    replace: `async function jump_to_advanced(com_context, com) {
  void com;
  return 1; // 变异：升格目标不执行
}`,
    tests: ['com-sm'],
    must_mention: '升格目标 COM132 已是真身（#229），跳转整段执行',
  },
  {
    desc: 'M12905 ABLUP 分发表缺键（100 号 handler 被删——与 ABLUP_IDS 的一一对应被破，能力值提高画面少一支）',
    file: 'ere/system/train/juel-check.js',
    find: '  100: ablup100,',
    replace: '  // 变异：100 号 handler 删除',
    tests: ['page-ability-up'],
    must_mention: '菜单可达的每个编号都有 handler',
  },
  // ———— issue #647：ABLUP 缺陷修复的回归检查（F1） ————
  {
    desc: 'M12950 ablup7：爱表现折扣改回判 TALENT:80（第二段折扣回归叠到倒错的）',
    file: 'ere/system/train/ablup.js',
    find: '      { talent: 80, factor: { a: 0.75 } }, // 倒错的\n      { talent: 28, factor: { a: 0.5 } }, // 爱表现',
    replace:
      '      { talent: 80, factor: { a: 0.75 } }, // 倒错的\n      { talent: 80, factor: { a: 0.5 } }, // 爱表现',
    tests: ['ablup'],
    must_mention: '两段折扣各归其主',
  },
  {
    desc: 'M12951 ablup14：技巧门槛退回误比较 ABL:12（Lv5 以上再现无提示的隐藏限制）',
    file: 'ere/system/train/ablup.js',
    find: "          { ref: ['abl', 12], below: 'lv+1', bit: 4, when: (s) => s.lv < 5 },",
    replace:
      "          { ref: ['abl', 12], below: 'lv+1', bit: 4, when: (s, c) => c.read(['abl', 12]) < 5 },",
    tests: ['ablup'],
    must_mention: '技巧门槛比较性交技术自身等级',
  },
  {
    desc: 'M12952 ablup16：DECIDE 素质复核退回 AND（只缺一项素质的角色被放行）',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) =>\n          c.lv >= 5 &&\n          (c.talent(63) === 0 || c.talent(85) === 0 || c.talent(86) === 0),',
    replace:
      '        when: (c) =>\n          c.lv >= 5 &&\n          (c.talent(63) === 0 && c.talent(85) === 0 && c.talent(86) === 0),',
    tests: ['ablup', 'ablup-table'],
    must_mention: 'ablup16：入口把关是 OR',
  },
  {
    desc: 'M12953 ablup17：重试文案改回带句号（与 ablup10～16 的统一被打破）',
    file: 'ere/system/train/ablup.js',
    find: "      era.print(opt.blocked_text ?? '未满足条件');",
    replace:
      "      era.print(opt.blocked_text ?? '未满足条件。'); // 变异：改回带句号",
    tests: ['ablup'],
    must_mention: '重试文案"未满足条件"与 ablup10～16 统一',
  },
  {
    desc: 'M12954 ablup12：bit2 文案退回"经验不足"且无分隔（实际检查与显示再次错位）',
    file: 'ere/system/train/ablup.js',
    find: "  [2, '人数不足 '], // 魔王技巧超过爱或淫乱人数+1 的自我训练上限，与经验无关",
    replace: '  [2, \'经验不足\'], // 变异：退回"经验不足"且丢尾随空格',
    tests: ['ablup'],
    must_mention: '两段文案应以空格分隔',
  },
  {
    desc: 'M12955 ablup16：DECIDE 素质复核漏判献身的（63 子句被删，只缺献身的角色被放行）',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) =>\n          c.lv >= 5 &&\n          (c.talent(63) === 0 || c.talent(85) === 0 || c.talent(86) === 0),',
    replace:
      '        when: (c) =>\n          c.lv >= 5 &&\n          (c.talent(85) === 0 || c.talent(86) === 0),',
    tests: ['ablup', 'ablup-table'],
    must_mention: 'ablup16：入口把关是 OR',
  },
  {
    desc: 'M12956 ablup16：DECIDE 素质复核漏判爱慕的（85 子句被删，只缺爱慕的角色被放行）',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) =>\n          c.lv >= 5 &&\n          (c.talent(63) === 0 || c.talent(85) === 0 || c.talent(86) === 0),',
    replace:
      '        when: (c) =>\n          c.lv >= 5 &&\n          (c.talent(63) === 0 || c.talent(86) === 0),',
    tests: ['ablup', 'ablup-table'],
    must_mention: 'ablup16：入口把关是 OR',
  },
  {
    desc: 'M12957 ablup16：DECIDE 素质复核漏判盲从的（86 子句被删，只缺盲从的角色被放行）',
    file: 'ere/system/train/ablup.js',
    find: '        when: (c) =>\n          c.lv >= 5 &&\n          (c.talent(63) === 0 || c.talent(85) === 0 || c.talent(86) === 0),',
    replace:
      '        when: (c) =>\n          c.lv >= 5 &&\n          (c.talent(63) === 0 || c.talent(85) === 0),',
    tests: ['ablup', 'ablup-table'],
    must_mention: 'ablup16：入口把关是 OR',
  },

  // —— #650 F4 缺陷回归检查 ——
  {
    desc: 'M13100 AFTERTRAIN：兽奸报告二次累加改成 B*300（显示与实得再次不符）',
    file: 'ere/event/event-aftertrain.js',
    find: '    era.print(`耻情点数＋${b * 200}`);\n    // 二次累加与显示同按兽奸回数 B（#270：曾用自慰回数残留，显示与实得不符）\n    EraChara.get(target).jewel.add(8, b * 200);',
    replace:
      '    era.print(`耻情点数＋${b * 200}`);\n    // 二次累加与显示同按兽奸回数 B（#270：曾用自慰回数残留，显示与实得不符）\n    EraChara.get(target).jewel.add(8, b * 300);',
    tests: ['event-aftertrain'],
    must_mention: '兽奸报告二次累加按兽奸回数结算',
  },
  {
    desc: 'M13101 PALAM_UP_CHECK_MINI：ORDER 回退成缺 15 重复 14（重复的 14 二次折减、15 的 DOWN 丢失）',
    file: 'ere/system/train/source-check.js',
    find: `function palam_up_check_mini() {
  const ORDER = [0, 1, 2, 14, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 15];`,
    replace: `function palam_up_check_mini() {
  const ORDER = [0, 1, 2, 14, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];`,
    tests: ['source-check'],
    must_mention: '乳房绝顶的回落：10000 + 312 - 9000',
  },

  // —— #648 F2 缺陷修复：调教指令、服装与昏迷（M13000-M13013 守修复点；
  // M798/M870/M884/M1031 随缺陷修复删除——反向变异全删、失效前提的检查
  // 一并移除）——
  {
    desc: 'M13000 怪物 999 暂时放过作废出口回退（RETIRE 又返回 1——放过照结算怪物射精）',
    file: 'ere/system/train/com-colosseum.js',
    find: `  if (outcome === RETIRE) {
    return 0; // 999 暂时放过：整条指令作废，不结算怪物射精
  }`,
    replace: `  if (outcome === RETIRE) {
    return 1; // 变异：放过也不作废
  }`,
    tests: ['com-colosseum'],
    must_mention: '一律 RETURN 0（整条指令作废）',
  },
  {
    desc: 'M13001 ＜奴隶陷落＞行的等键删（五行统一 PRINTW 被破）',
    file: 'ere/system/train/com-colosseum.js',
    find: `        era.print('＜奴隶陷落＞');
        await era.waitAnyKey(); // PRINTW（五体统一等键）`,
    replace: `        era.print('＜奴隶陷落＞');`,
    tests: ['com-colosseum'],
    must_mention: '202 同形对照',
  },
  {
    desc: 'M13002 MILK 的 E1 条件退回增量 B（蓄积 S 越过上限也不喷乳）',
    file: 'ere/system/train/com-vaginasex.js',
    find: '  const e = s > ejac * 2 ? 2 : s > ejac ? 1 : 0;',
    replace: '  const e = s > ejac * 2 ? 2 : b > ejac ? 1 : 0;',
    tests: ['com-vaginasex'],
    must_mention: '喷乳后槽按 EJAC*2 扣减钳 0',
  },
  {
    desc: 'M13003 对面座位（com28）的爱情经验 4 档删（按普通档 2 结算）',
    file: 'ere/system/train/com-analsex.js',
    find: `  } else if (era_flag.selectcom === 28) {
    e = 4; // 対面座位`,
    replace: `  } else if (era_flag.selectcom === 28) {
    e = 2; // 变异：28 档删`,
    tests: ['com-analsex'],
    must_mention: 'COM28 男性=0',
  },
  {
    desc: 'M13004 CONDOM_SETTINGS 的当前档位标签删（回到恒空串）',
    file: 'ere/system/train/com-condom.js',
    find: '  era.print(`现在：${setting_label}`);',
    replace: "  era.print('现在：'); // 变异：档位标签删",
    tests: ['com-condom'],
    must_mention: 'CFLAG:61 = 0 的档位标签',
  },
  {
    desc: 'M13005 尿布洗涤的洗衣状态复辟（CFLAG:47 又置 2——洗过的尿布要购新才回得来）',
    file: 'ere/system/train/cloth.js',
    find: `      // 洗衣状态不再设置：洗涤即时完成，尿布下次着衣即可穿回
      set_mask(mask() - 16);
      if (worn(cid) & CLOTH_BIT.SPECIAL) {`,
    replace: `      era.set(\`cflag:\${cid}:47\`, 2); // 变异：洗衣状态复辟
      set_mask(mask() - 16);
      if (worn(cid) & CLOTH_BIT.SPECIAL) {`,
    tests: ['cloth-func'],
    must_mention: '洗衣状态不再设置（洗过不留占用）',
  },
  {
    desc: 'M13006 特别服装洗涤的洗衣状态复辟（CFLAG:47 又置 5）',
    file: 'ere/system/train/cloth.js',
    find: `    // 洗衣状态不再设置：洗涤即时完成，下次着衣即可穿回
    set_mask(mask() - 16);`,
    replace: `    era.set(\`cflag:\${cid}:47\`, 5); // 变异：洗衣状态复辟
    set_mask(mask() - 16);`,
    tests: ['cloth-func'],
    must_mention: '洗衣状态不再设置',
  },
  {
    desc: 'M13007 全身型下装洗涤的洗衣状态复辟（CFLAG:45/46 又置 3）',
    file: 'ere/system/train/cloth.js',
    find: `      // 全身衣装は上下とも洗濯（洗衣状态不再设置，只收穿着位）`,
    replace: `      era.set(\`cflag:\${cid}:45\`, 3); // 变异：洗衣状态复辟
      era.set(\`cflag:\${cid}:46\`, 3);`,
    tests: ['cloth-func'],
    must_mention: '上装位不置洗衣状态',
  },
  {
    desc: 'M13008 两截型下装洗涤的洗衣状态复辟（CFLAG:46 又置 3）',
    file: 'ere/system/train/cloth.js',
    find: `      // 两截型只收下装位（洗衣状态不再设置）`,
    replace: `      era.set(\`cflag:\${cid}:46\`, 3); // 变异：洗衣状态复辟`,
    tests: ['cloth-func'],
    must_mention: '洗衣状态不再设置',
  },
  {
    desc: 'M13009 内裤洗涤的洗衣状态复辟（CFLAG:43 又置 2）',
    file: 'ere/system/train/cloth.js',
    find: `    // 洗衣状态不再设置：洗涤即时完成，下次着衣即可穿回
    if (worn(cid) & CLOTH_BIT.PANTY) {`,
    replace: `    era.set(\`cflag:\${cid}:43\`, 2); // 变异：洗衣状态复辟
    if (worn(cid) & CLOTH_BIT.PANTY) {`,
    tests: ['cloth-func'],
    must_mention: '洗衣状态不再设置',
  },
  {
    desc: 'M13010 SOILING_CLOTH_NO2 特别服装行的右书名号又缺（污物句不闭合）',
    file: 'ere/system/train/cloth.js',
    find: '      `《${chara_name(cid)}的${get_clothtype_special(cid)}沾满了污物》`,',
    replace:
      '      `《${chara_name(cid)}的${get_clothtype_special(cid)}沾满了污物`,',
    tests: ['cloth-func'],
    must_mention: '右书名号闭合',
  },
  {
    desc: 'M13011 PASSOUT_MESSAGE 侵犯持续句的代词回退成魔王性别（she(0)）',
    file: 'ere/system/train/passout.js',
    find: '粗野地对待${she(cid)}。',
    replace: '粗野地对待${she(0)}。',
    tests: ['passout'],
    must_mention: '男性对象用「他」',
  },
  {
    desc: 'M13012 强制精饮绝顶初回支的代词回退成魔王性别（she(0)）',
    file: 'ere/system/train/seiin.js',
    find: "    era.print(`强制地让${she(cid)}去了……`);\n    era.print('异常经验＋１');",
    replace:
      "    era.print(`强制地让${she(0)}去了……`); // 变异：代词回退\n    era.print('异常经验＋１');",
    tests: ['seiin'],
    must_mention: '男性对象用「他」（初回支）',
  },
  {
    desc: 'M13013 强制精饮绝顶以降支的代词回退成魔王性别（she(0)）',
    file: 'ere/system/train/seiin.js',
    find: '    era.print(`强制地让${she(cid)}去了……`);\n  }',
    replace: '    era.print(`强制地让${she(0)}去了……`); // 变异：代词回退\n  }',
    tests: ['seiin'],
    must_mention: '男性对象用「他」（以降支）',
  },
  {
    desc: 'M13014 GET_CLOTHTYPE_MAIN2 的 CASE 9 又缺（胸甲＆透视裙子落回「服」）',
    file: 'ere/system/cloth-lookup.js',
    find: `  8: '乳贴＆迷你短裙铠甲',
  9: '胸甲＆透视裙子',`,
    replace: `  8: '乳贴＆迷你短裙铠甲',`,
    tests: ['cloth-func'],
    must_mention: '9 号（胸甲＆透视裙子）在共享表内',
  },
  // —— #717：指令列表多列排版 ——
  {
    desc: 'M14342 登记面指令列表列数改 2（原版 PRINTFORMC 按 PRINTCPERLINE 换行）',
    file: 'ere/system/train/com-register.js',
    find: '  print_button_grid(items, 3);',
    replace: '  print_button_grid(items, 2); // 变异：列数改 2',
    tests: ['com-register'],
    must_mention: '登记面指令列表每行 3 列（PRINTCPERLINE 的列数）',
  },
  // —— #725：自动调教后 FLAG:5 第 35 位的取位 ——
  {
    desc: 'M14365 after_autotrain 的 FLAG:5 第 35 位退回 32 位位运算（实读第 3 位）',
    file: 'ere/system/train/autotrain.js',
    find: `  if (
    Math.floor(era_flag.game_settings / SETTING_MASK.AUTO_PROMOTE) % 2 ===
    1
  ) {`,
    replace: `  if (era_flag.game_settings & (1 << 35)) { // 变异：退回 32 位位运算`,
    tests: ['autotrain'],
    must_mention: '第 35 位为 1 时自动调教后必须执行自动提升',
  },
  // —— #723：回主菜单换屏前的按键确认（ADR-0009 的段尾等键） ——
  {
    desc: 'M14413 苗床结算尾部分隔行的换屏确认等键删除（drawLine 未读就被清）',
    file: 'ere/system/train/seedbed.js',
    find: `  era.drawLine();
  await era.waitAnyKey();

  era_flag.target = cid;`,
    replace: `  era.drawLine();

  era_flag.target = cid;`,
    tests: ['event-execution'],
    must_mention: '结算尾部的 drawLine 是本段最后一批输出，换屏前必须已确认',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14491 调教菜单登录每轮换屏调用删除',
    file: 'ere/system/train/com-register.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）；标题随屏重画
    await change_screen();
    await draw_register_screen(); // 回标记行重画（REDRAW 0/1 不镜像）`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）；标题随屏重画
    await draw_register_screen(); // 回标记行重画（REDRAW 0/1 不镜像）`,
    tests: ['com-register', 'subpage-clear-screen'],
    must_mention: '指令登录换屏：连续登记多条，各轮菜单行数不增长（#724）',
  },
  // —— #724 返工：换屏前的等键 ——
  {
    desc: 'M14519 「所登录的指令目前无法实行」等键删除（播报未读就被回合画面换屏清掉）',
    file: 'ere/system/train/com-register.js',
    find: `    era.print('所登录的指令目前无法实行');
    await era.waitAnyKey();
  }`,
    replace: `    era.print('所登录的指令目前无法实行');
  }`,
    tests: ['com-register'],
    must_mention: 'comseq_train：拒绝播报在回合画面换屏前先经按键确认（#724）',
  },
  // —— #770：喷乳分档在 BASE 封顶前结算 ——
  {
    desc: 'M15035 调教者普通喷乳满值边界错改为 >=',
    file: 'ere/system/train/com-vaginasex.js',
    find: '  const e = s > ejac * 2 ? 2 : s > ejac ? 1 : 0;',
    replace: '  const e = s > ejac * 2 ? 2 : s >= ejac ? 1 : 0;',
    tests: ['com-vaginasex'],
    must_mention: '#770 调教者喷乳分档',
  },
  {
    desc: 'M15036 调教者大量喷乳双倍边界错改为 >=',
    file: 'ere/system/train/com-vaginasex.js',
    find: '  const e = s > ejac * 2 ? 2 : s > ejac ? 1 : 0;',
    replace: '  const e = s >= ejac * 2 ? 2 : s > ejac ? 1 : 0;',
    tests: ['com-vaginasex'],
    must_mention: '#770 调教者喷乳分档',
  },
  {
    desc: 'M15037 调教者普通喷乳误套射精扣量（普通档只扣一倍上限）',
    file: 'ere/system/train/com-vaginasex.js',
    find: '  const next = e ? Math.max(s - ejac * 2, 0) : s;',
    replace: '  const next = e ? Math.max(s - ejac * e, 0) : s;',
    tests: ['com-vaginasex'],
    must_mention: '喷乳后槽按 EJAC*2 扣减钳 0',
  },
  {
    desc: 'M15038 调教者大量喷乳余量封顶保护删除',
    file: 'ere/system/train/com-vaginasex.js',
    find: '  EraChara.get(player).base.set(3, e && next >= ejac ? ejac - 1 : next);',
    replace: '  EraChara.get(player).base.set(3, next);',
    tests: ['com-vaginasex'],
    must_mention: '#770 调教者喷乳分档',
  },
  {
    desc: 'M15039 调教对象喷乳分档漏掉本轮之前的槽值',
    file: 'ere/system/train/source-check.js',
    find: '  const total = EraChara.get(cid).base.get(3) + local;',
    replace: '  const total = local;',
    tests: ['source-check'],
    must_mention: '#770 调教对象喷乳分档',
  },
  {
    desc: 'M15040 调教对象普通喷乳满值边界错改为 >=',
    file: 'ere/system/train/source-check.js',
    find: '  } else if (total > ejac) {',
    replace: '  } else if (total >= ejac) {',
    tests: ['source-check'],
    must_mention: '#770 调教对象喷乳分档',
  },
  {
    desc: 'M15041 调教对象未喷乳时漏存本轮蓄积量',
    file: 'ere/system/train/source-check.js',
    find: `if (grade === 0) {
    EraChara.get(cid).base.set(3, total);
    return;
  }`,
    replace: `  if (grade === 0) {
    return;
  }`,
    tests: ['source-check'],
    must_mention: '#770 调教对象喷乳分档',
  },
  {
    desc: 'M15042 调教对象喷乳余量封顶保护删除',
    file: 'ere/system/train/source-check.js',
    find: 'EraChara.get(cid).base.set(3, Math.min(total - ejac * grade, ejac - 1));',
    replace: '  EraChara.get(cid).base.set(3,  total - ejac * grade);',
    tests: ['source-check'],
    must_mention: '#770 调教对象喷乳分档',
  },
  // —— #773：三人调教按当前调教者选择喷乳增量 ——
  {
    desc: 'M15043 三人调教主人主导时误用助手增量结算母乳槽',
    file: 'ere/system/train/com-assistant.js',
    find: '  await com_ejac_player_milk(player === MASTER ? b : b2);',
    replace: '  await com_ejac_player_milk(b2);',
    tests: ['com-assistant'],
    must_mention: '#773 三人调教喷乳归属：主人主导',
  },
  {
    desc: 'M15044 三人调教助手主导时误用主人增量结算母乳槽',
    file: 'ere/system/train/com-assistant.js',
    find: '  await com_ejac_player_milk(player === MASTER ? b : b2);',
    replace: '  await com_ejac_player_milk(b);',
    tests: ['com-assistant'],
    must_mention: '#773 三人调教喷乳归属：助手主导',
  },
  // —— #775：主人射精经验不随调教者切换归属 ——
  {
    desc: 'M15045 三人调教主人普通射精经验误写给当前调教者',
    file: 'ere/system/train/com-assistant.js',
    find: `} else if (master_e === 1) {
    era.print('射精');
    EraChara.get(MASTER).exp.set(3, EraChara.get(MASTER).exp.get(3) + 1);`,
    replace: `  } else if (master_e === 1) {
    era.print('射精');
    EraChara.get(era_flag.player).exp.set(3, EraChara.get(era_flag.player).exp.get(3) +  1);`,
    tests: ['com-assistant'],
    must_mention: '主人射精经验归主人',
  },
  {
    desc: 'M15046 三人调教主人大量射精经验误写给当前调教者',
    file: 'ere/system/train/com-assistant.js',
    find: `if (master_e === 2) {
    EraChara.get(MASTER).exp.set(3, EraChara.get(MASTER).exp.get(3) + 2);`,
    replace: `  if (master_e === 2) {
    EraChara.get(era_flag.player).exp.set(3, EraChara.get(era_flag.player).exp.get(3) +  2);`,
    tests: ['com-assistant'],
    must_mention: '主人射精经验归主人',
  },
  // —— #777：助手射精经验按档位记给助手 ——
  {
    desc: 'M15047 三人调教助手普通射精漏记经验',
    file: 'ere/system/train/com-assistant.js',
    find: `} else if (assi_e === 1) {
    era.print('射精（助手）');
    EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) + 1);
    mark_penis_stain(assi);`,
    replace: `  } else if (assi_e === 1) {
    era.print('射精（助手）');
    mark_penis_stain(assi);`,
    tests: ['com-assistant'],
    must_mention: '助手射精经验归助手',
  },
  {
    desc: 'M15048 三人调教助手普通射精经验误加两点',
    file: 'ere/system/train/com-assistant.js',
    find: `EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) + 1);
    mark_penis_stain(assi);`,
    replace: `    EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) +  2);
    mark_penis_stain(assi);`,
    tests: ['com-assistant'],
    must_mention: '助手射精经验归助手',
  },
  {
    desc: 'M15049 三人调教助手普通射精经验误记给主人',
    file: 'ere/system/train/com-assistant.js',
    find: `EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) + 1);
    mark_penis_stain(assi);`,
    replace: `    EraChara.get(MASTER).exp.set(3, EraChara.get(MASTER).exp.get(3) +  1);
    mark_penis_stain(assi);`,
    tests: ['com-assistant'],
    must_mention: '助手射精经验归助手',
  },
  {
    desc: 'M15050 三人调教助手普通射精经验误记给对象',
    file: 'ere/system/train/com-assistant.js',
    find: `EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) + 1);
    mark_penis_stain(assi);`,
    replace: `    EraChara.get(target).exp.set(3, EraChara.get(target).exp.get(3) +  1);
    mark_penis_stain(assi);`,
    tests: ['com-assistant'],
    must_mention: '助手射精经验归助手',
  },
  {
    desc: 'M15051 三人调教助手大量射精漏记经验',
    file: 'ere/system/train/com-assistant.js',
    find: `if (assi_e === 2) {
    EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) + 2);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) + 1);`,
    replace: `  if (assi_e === 2) {
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) +  1);`,
    tests: ['com-assistant'],
    must_mention: '助手射精经验归助手',
  },
  {
    desc: 'M15052 三人调教助手大量射精经验误加一点',
    file: 'ere/system/train/com-assistant.js',
    find: `EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) + 2);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) + 1);`,
    replace: `    EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) +  1);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) +  1);`,
    tests: ['com-assistant'],
    must_mention: '助手射精经验归助手',
  },
  {
    desc: 'M15053 三人调教助手大量射精经验误记给主人',
    file: 'ere/system/train/com-assistant.js',
    find: `EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) + 2);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) + 1);`,
    replace: `    EraChara.get(MASTER).exp.set(3, EraChara.get(MASTER).exp.get(3) +  2);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) +  1);`,
    tests: ['com-assistant'],
    must_mention: '助手射精经验归助手',
  },
  {
    desc: 'M15054 三人调教助手大量射精经验误记给对象',
    file: 'ere/system/train/com-assistant.js',
    find: `EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) + 2);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) + 1);`,
    replace: `    EraChara.get(target).exp.set(3, EraChara.get(target).exp.get(3) +  2);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) +  1);`,
    tests: ['com-assistant'],
    must_mention: '助手射精经验归助手',
  },
  {
    desc: 'M15055 双枪口交助手大量射精漏记经验',
    file: 'ere/system/train/com-assistant.js',
    find: `if (assi_e === 2) {
    EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) + 2);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) + 3);`,
    replace: `  if (assi_e === 2) {
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) +  3);`,
    tests: ['com-assistant'],
    must_mention: '助手射精经验归助手',
  },
  {
    desc: 'M15056 双枪口交助手大量射精经验误加一点',
    file: 'ere/system/train/com-assistant.js',
    find: `EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) + 2);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) + 3);`,
    replace: `    EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) +  1);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) +  3);`,
    tests: ['com-assistant'],
    must_mention: '助手射精经验归助手',
  },
  {
    desc: 'M15057 双枪口交助手大量射精经验误记给主人',
    file: 'ere/system/train/com-assistant.js',
    find: `EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) + 2);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) + 3);`,
    replace: `    EraChara.get(MASTER).exp.set(3, EraChara.get(MASTER).exp.get(3) +  2);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) +  3);`,
    tests: ['com-assistant'],
    must_mention: '助手射精经验归助手',
  },
  {
    desc: 'M15058 双枪口交助手大量射精经验误记给对象',
    file: 'ere/system/train/com-assistant.js',
    find: `EraChara.get(assi).exp.set(3, EraChara.get(assi).exp.get(3) + 2);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) + 3);`,
    replace: `    EraChara.get(target).exp.set(3, EraChara.get(target).exp.get(3) +  2);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) +  3);`,
    tests: ['com-assistant'],
    must_mention: '助手射精经验归助手',
  },
  // —— #796：ablup 升级族数据驱动化后的骨架与规格数据 ——
  {
    desc: 'M13851 track_value：复利段少乘一级（每级截断的复利被抹平）',
    file: 'ere/system/train/ablup.js',
    find: '  for (let n = band.from; n <= lv; n += 1) {',
    replace: '  for (let n = band.from; n < lv; n += 1) {',
    tests: ['ablup'],
    must_mention: 'ablup0：Lv10-24 复利梯子',
  },
  {
    desc: 'M13852 SENSE_LADDER_A：Lv10-14 段复利率改错（125 → 126）',
    file: 'ere/system/train/ablup.js',
    find: '    { from: 10, to: 14, base: 180000, rate: 125 },',
    replace: '    { from: 10, to: 14, base: 180000, rate: 126 },',
    tests: ['ablup'],
    must_mention: 'ablup0：Lv10-24 复利梯子',
  },
  {
    desc: 'M13853 SENSE_LADDER_B：经验轨复利率改错（115 → 116）',
    file: 'ere/system/train/ablup.js',
    find: '    { from: 10, to: 14, base: 600, rate: 115 },',
    replace: '    { from: 10, to: 14, base: 600, rate: 116 },',
    tests: ['ablup'],
    must_mention: 'ablup2：Lv10 复利梯子首级',
  },
  {
    desc: 'M13854 SEAL_DISCOUNT_A：封锁折扣第一档分子改错（15 → 14）',
    file: 'ere/system/train/ablup.js',
    find: '  share: { a: { num: 15, denom: 15 } },',
    replace: '  share: { a: { num: 14, denom: 15 } },',
    tests: ['ablup'],
    must_mention: 'ablup0：其他部位封锁折扣',
  },
  {
    desc: 'M13855 SEAL_DISCOUNT_AB：经验轨折扣分母改错（20 → 19）',
    file: 'ere/system/train/ablup.js',
    find: '  share: { a: { num: 15, denom: 15 }, b: { num: 20, denom: 20 } },',
    replace:
      '  share: { a: { num: 15, denom: 15 }, b: { num: 20, denom: 19 } },',
    tests: ['ablup'],
    must_mention: 'ablup2：其他部位封锁折扣',
  },
  {
    desc: 'M13856 GUARD_FROM_4：Lv6 以上档倍率改错（3.00 → 3.10）',
    file: 'ere/system/train/ablup.js',
    find: 'const GUARD_FROM_4 = [\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.0],\n];',
    replace:
      'const GUARD_FROM_4 = [\n  [4, 2.0],\n  [5, 2.5],\n  [6, 3.1],\n];',
    tests: ['ablup', 'ablup-table'],
    must_mention: 'ablup0：戒备森严仅在 Lv4/5/>=6 三级生效',
  },
  {
    desc: 'M13857 GUARD_FROM_3：Lv3 档倍率改错（1.50 → 1.60）',
    file: 'ere/system/train/ablup.js',
    find: '  [3, 1.5],',
    replace: '  [3, 1.6],',
    tests: ['ablup'],
    must_mention: 'ablup21：Lv3 戒备森严 C/D/E ×1.50',
  },
  {
    desc: 'M13858 guard_mults：末档由「以上」退化成只判等（Lv6 以上不再加成）',
    file: 'ere/system/train/ablup.js',
    find: '      ? { talent: 27, lv_min: lv, factor: factors(factor) }',
    replace: '      ? { talent: 27, lv: lv, factor: factors(factor) }',
    tests: ['ablup', 'ablup-table'],
    must_mention: 'ablup0：戒备森严仅在 Lv4/5/>=6 三级生效',
  },
  {
    desc: 'M13859 GRADE_STEPS：<6 档倍率改错（0.95 → 0.96）',
    file: 'ere/system/train/ablup.js',
    find: '  [6, 0.95],',
    replace: '  [6, 0.96],',
    tests: ['ablup'],
    must_mention: 'ablup14：性交中毒(ABL:30)分级折扣',
  },
  {
    desc: 'M13860 grade_mult：分级链提前收口（末档判定改成首档）',
    file: 'ere/system/train/ablup.js',
    find: '  const build = (index) =>\n    index === steps.length - 1',
    replace: '  const build = (index) =>\n    index === 0',
    tests: ['ablup'],
    must_mention: 'ablup13：组合上限触发后 A 改用 TEMP²×500',
  },
  {
    desc: 'M13861 gate_hit：门槛比较含等号（恰好等于也算不足）',
    file: 'ere/system/train/ablup.js',
    find: '  return ctx.read(gate.ref) < below_value(gate.below, state, ctx);',
    replace:
      '  return ctx.read(gate.ref) <= below_value(gate.below, state, ctx);',
    tests: ['ablup'],
    must_mention: 'ablup21：门槛比较在临界值两侧',
  },
  {
    desc: 'M13862 below_value：lv+N 门槛整体加一（等级门槛被抬高一级）',
    file: 'ere/system/train/ablup.js',
    find: '  if (level) return ctx.lv + Number(level[1]);',
    replace: '  if (level) return ctx.lv + Number(level[1]) + 1;',
    tests: ['ablup'],
    must_mention: 'ablup6：顺从门槛（ABL:0）不足时三个选项同时计为能力不足',
  },
  {
    desc: 'M13863 below_value：a*N 的倍数多加一（三倍价被算成四倍）',
    file: 'ere/system/train/ablup.js',
    find: '  if (scaled) return state[scaled[1]] * Number(scaled[2]);',
    replace: '  if (scaled) return state[scaled[1]] * (Number(scaled[2]) + 1);',
    tests: ['ablup'],
    must_mention: 'ablup30：Lv0 梯子字面值',
  },
  {
    desc: 'M13864 below_value：c/2 的除数改错（半经验门槛变成三分之一）',
    file: 'ere/system/train/ablup.js',
    find: '  if (halved) return Math.floor(state[halved[1]] / 2);',
    replace: '  if (halved) return Math.floor(state[halved[1]] / 3);',
    tests: ['ablup', 'ablup-table'],
    must_mention: 'ablup30：Lv0 梯子字面值',
  },
  {
    desc: 'M13865 scale_tracks：else 分支整条失效（if/else 的另一支不再乘）',
    file: 'ere/system/train/ablup.js',
    find: '    } else if (mult.else !== undefined) {',
    replace: '    } else if (false) {',
    tests: ['ablup'],
    must_mention: 'ablup21：素质修正五元组',
  },
  {
    desc: 'M13866 apply_mult：封锁折扣的分子符号反向（越封锁越贵）',
    file: 'ere/system/train/ablup.js',
    find: '    const numerator = share.num - ctx.seal;',
    replace: '    const numerator = share.num + ctx.seal;',
    tests: ['ablup'],
    must_mention: 'ablup0：其他部位封锁折扣',
  },
  {
    desc: 'M13867 evaluate_ablup：设底被跳过（最低 1 点下限失效）',
    file: 'ere/system/train/ablup.js',
    find: '    if (values[name] < 1) values[name] = 1;',
    replace: '    if (values[name] < 0) values[name] = 1;',
    tests: ['ablup'],
    must_mention: 'ablup0：最低 1 点下限',
  },
  {
    desc: 'M13868 evaluate_ablup：读进 state 的现值多加一（按钮显示假现值）',
    file: 'ere/system/train/ablup.js',
    find: '    state[name] = ctx.read(ref);',
    replace: '    state[name] = ctx.read(ref) + 1;',
    tests: ['ablup'],
    must_mention: '#612 ablup0：渲染后的正文逐字钉死',
  },
  {
    desc: 'M13869 decide_value：可提升判定的返回值反向',
    file: 'ere/system/train/ablup.js',
    find: '    (opt, index) => state[opt.bit ?? BIT_NAMES[index]] === 0,\n  );\n  return usable ? 1 : 0;',
    replace:
      '    (opt, index) => state[opt.bit ?? BIT_NAMES[index]] === 0,\n  );\n  return usable ? 0 : 1;',
    tests: ['ablup'],
    must_mention: 'decide_ablup：分发到已登记编号',
  },
  {
    desc: 'M13870 core_apply：干跑不写等级（core 只剩扣珠）',
    file: 'ere/system/train/ablup.js',
    find: '  era.add(ref_address(level_ref(spec), ctx.cid), spec.level_delta ?? 1);\n  if (state.blocked !== null) return;',
    replace: '  if (state.blocked !== null) return;',
    tests: ['ablup'],
    must_mention: 'ablup99：core_ablup99 每次只降一级',
  },
  {
    desc: 'M13871 pay：扣减少了负号（购买变成倒送点数）',
    file: 'ere/system/train/ablup.js',
    find: '    const delta = -below_value(amount, state, ctx);',
    replace:
      '    const delta = below_value(amount, state, ctx); // 变异：丢掉负号',
    tests: ['ablup'],
    must_mention: 'ablup0：成功购买——扣珠、升级、显示变为LV文案',
  },
  {
    desc: 'M13872 upgrade：附带动作被漏掉（ablup12 自我训练不再收钱）',
    file: 'ere/system/train/ablup.js',
    find: '  spec.on_success?.(state, ctx, opt);',
    replace: '  // 变异：漏掉 on_success',
    tests: ['ablup'],
    must_mention: 'ablup12：自我训练（cid===MASTER）时额外收金钱',
  },
  {
    desc: 'M13873 run_ablup：收尾键的快捷键改错（100 → 101）',
    file: 'ere/system/train/ablup.js',
    find: "    era.printButton(spec.stop ?? '- 停止', ABLUP_STOP_KEY);",
    replace: "    era.printButton(spec.stop ?? '- 停止', 101);",
    tests: ['ablup'],
    must_mention: 'ablup0：点数不足时按钮 0 会重新提示"未满足条件"并可重试',
  },
  {
    desc: 'M13874 run_ablup：分隔线开关被忽略（ablup40 多出一条分隔线）',
    file: 'ere/system/train/ablup.js',
    find: '    if (spec.line !== false) era.drawLine(); // ablup40 没有分隔线，按原样关掉',
    replace: '    if (true) era.drawLine(); // 变异：忽略规格的分隔线开关',
    tests: ['ablup-table'],
    must_mention: 'ablup40：本函数没有分隔线',
  },
  {
    desc: 'M13875 run_ablup：说明行 rows 不画（每轮重画的行整段丢失）',
    file: 'ere/system/train/ablup.js',
    find: '    spec.rows?.(state, ctx);',
    replace: '    // 变异：不画每轮重画的说明行',
    tests: ['ablup-table'],
    must_mention: 'ABLUPn：重试只重画该重画的行',
  },
  {
    desc: 'M13876 run_ablup：循环外的说明行 intro 不画（开头说明整段丢失）',
    file: 'ere/system/train/ablup.js',
    find: '    spec.intro?.(ctx);',
    replace: '    // 变异：不画循环外的说明行',
    tests: ['ablup'],
    must_mention: 'ablup0：部位称呼三态',
  },
  {
    desc: 'M13877 run_ablup：条件不足时不打提示，直接重渲（玩家看不出为何被拦）',
    file: 'ere/system/train/ablup.js',
    find: "      era.print(opt.blocked_text ?? '未满足条件');\n      continue;",
    replace: '      continue;',
    tests: ['ablup'],
    must_mention: 'ablup0：点数不足时按钮 0 会重新提示"未满足条件"并可重试',
  },
  {
    desc: 'M13878 render_option：轨值为 0 也渲染（隐藏选项混进按钮）',
    file: 'ere/system/train/ablup.js',
    find: '  if (opt.need !== undefined && !(state[opt.need] > 0)) return false;',
    replace:
      '  if (opt.need !== undefined && !(state[opt.need] >= 0)) return false;',
    tests: ['ablup'],
    must_mention: 'ablup21：Lv3 起苦痛+欲情轨道隐藏',
  },
  {
    desc: 'M13879 first_blocked：silent 分段判反（却下检查跑到分隔线之后）',
    file: 'ere/system/train/ablup.js',
    find: '    if (silent !== undefined && Boolean(entry.silent) !== silent) continue;',
    replace:
      '    if (silent !== undefined && Boolean(entry.silent) === silent) continue;',
    tests: ['ablup'],
    must_mention: 'ablup2：男人完全无法访问',
  },
  {
    desc: 'M13880 run_ablup：前置拦截改查分隔线之后的段落（却下晚了一步）',
    file: 'ere/system/train/ablup.js',
    find: '  if (first_blocked(spec, ctx, true, mode) !== undefined) return undefined;',
    replace:
      '  if (first_blocked(spec, ctx, false, mode) !== undefined) return undefined;',
    tests: ['ablup'],
    must_mention: 'ablup2：男人完全无法访问',
  },
  {
    desc: 'M13881 make_context：封锁部位数按第 3 位取（钝感 2 与 4 混同）',
    file: 'ere/system/train/ablup.js',
    find: '  for (const id of spec.seal_talents ?? []) if (talent(id) & 2) seal += 1;',
    replace:
      '  for (const id of spec.seal_talents ?? []) if (talent(id) & 4) seal += 1;',
    tests: ['ablup'],
    must_mention: 'ablup0：其他部位封锁折扣',
  },
  {
    desc: 'M13882 status_of：位判定改成按位或（只要有一位就全打出来）',
    file: 'ere/system/train/ablup.js',
    find: '  for (const [bit, label] of parts) if (bits & bit) text += label;',
    replace:
      '  for (const [bit, label] of parts) if (bits | bit) text += label;',
    tests: ['ablup'],
    must_mention: 'get_ablup_state：0=OK',
  },
  {
    desc: 'M13883 STATE_PARTS：能力不足挂到 0 号位（式样恒不生效）',
    file: 'ere/system/train/ablup.js',
    find: "  [4, '能力不足'],",
    replace: "  [0, '能力不足'],",
    tests: ['ablup'],
    must_mention: 'get_ablup_state：0=OK',
  },
  {
    desc: 'M13884 POINT_EXP_ABILITY_PARTS：经验不足的文案退化成能力不足',
    file: 'ere/system/train/ablup.js',
    find: "const POINT_EXP_ABILITY_PARTS = [\n  [1, '点数不足 '],\n  [2, '经验不足'],\n  [4, '能力不足 '],\n];",
    replace:
      "const POINT_EXP_ABILITY_PARTS = [\n  [1, '点数不足 '],\n  [2, '能力不足'],\n  [4, '能力不足 '],\n];",
    tests: ['ablup'],
    must_mention: 'ablup30：点数不足时两个重试文案',
  },
  {
    desc: 'M13885 POINT_EXP_PARTS：点数不足丢了尾随空格',
    file: 'ere/system/train/ablup.js',
    find: "const POINT_EXP_PARTS = [\n  [1, '点数不足 '],\n  [2, '经验不足'],\n];",
    replace:
      "const POINT_EXP_PARTS = [\n  [1, '点数不足'],\n  [2, '经验不足'],\n];",
    tests: ['ablup'],
    must_mention: 'ablup4：状态文案手写拼接',
  },
  {
    desc: 'M13886 SPACED_PARTS：能力不足丢了尾随空格（ablup7 独有式样）',
    file: 'ere/system/train/ablup.js',
    find: "const SPACED_PARTS = [\n  [1, '点数不足 '],\n  [2, '经验不足 '],\n  [4, '能力不足 '],\n];",
    replace:
      "const SPACED_PARTS = [\n  [1, '点数不足 '],\n  [2, '经验不足 '],\n  [4, '能力不足'],\n];",
    tests: ['ablup'],
    must_mention: 'ablup7：点数不足重试提示',
  },
  {
    desc: 'M13887 decide_run：组合上限的 null 不再折成 0（判定直接抛错）',
    file: 'ere/system/train/ablup.js',
    find: '  if (r === null || r === undefined) return 0;',
    replace: '  if (r === undefined) return 0;',
    tests: ['ablup'],
    must_mention: 'decide_ablup37：组合门槛',
  },
  {
    desc: 'M13888 evaluate_ablup：入口拦截被跳过（封锁/满级也照算梯子）',
    file: 'ere/system/train/ablup.js',
    find: '  if (blocked !== undefined) return { blocked: blocked.reason };',
    replace:
      '  const ignored = undefined;\n  if (ignored !== undefined) return { blocked: blocked.reason };',
    tests: ['ablup'],
    must_mention: 'ablup0：三档终止判定',
  },
  {
    desc: 'M13889 make_context：等级一律读 ABL:0（各能力都按 0 号能力的等级算）',
    file: 'ere/system/train/ablup.js',
    find: 'const level = level_ref(spec);',
    replace: "const level = ['abl', 0]; // 变异：等级一律读 ABL:0",
    tests: ['ablup'],
    must_mention: 'ablup1：Lv0-4 梯子字面值',
  },
  {
    desc: 'M13890 evaluate_ablup：可否位整段不写（全部选项都按 0 位判断）',
    file: 'ere/system/train/ablup.js',
    find: '  spec.options?.forEach((opt, index) => {\n    state[opt.bit ?? BIT_NAMES[index]] = option_bits(spec, opt, state, ctx);\n  });',
    replace: '  // 变异：不写可否位',
    tests: ['ablup'],
    must_mention: 'ablup0：成功购买——扣珠、升级、显示变为LV文案',
  },
  // —— 调教画面 [100] 撞号：紧凑序号跳过子菜单按钮号 ——
  {
    desc: 'M15306 紧凑序号不再跳过子菜单号（COM207 回到 100，与能力表示撞号）',
    file: 'ere/system/train/com-index.js',
    find: `  while (USERCOM_KEYS.has(next_index)) {
    next_index += 1;
  }`,
    replace: `  // 变异：不跳过子菜单号`,
    tests: ['com-colosseum'],
    must_mention: '调教画面不得有同号按钮',
  },
  {
    desc: 'M15307 子菜单号表漏掉 100（COM207 印 100，与能力表示撞号）',
    file: 'ere/system/train/com-index.js',
    find: `  100, 101, 102, 103, 104, 105, 106, 107, 108, 112, 990, 991, 992, 999,`,
    replace: `  101, 102, 103, 104, 105, 106, 107, 108, 112, 990, 991, 992, 999, // 变异：漏 100`,
    tests: ['com-colosseum'],
    must_mention: '调教画面不得有同号按钮',
  },
  {
    desc: 'M15308 跳过子菜单号只顺延一格（COM207 印 101，与污秽表示撞号）',
    file: 'ere/system/train/com-index.js',
    find: `  while (USERCOM_KEYS.has(next_index)) {`,
    replace: `  if (USERCOM_KEYS.has(next_index)) { // 变异：只顺延一格`,
    tests: ['com-colosseum'],
    must_mention: '调教画面不得有同号按钮',
  },
  {
    desc: 'M15309 输入侧不跳过子菜单号（输入 100 被当作 COM207，109 没有指令）',
    file: 'ere/system/train/com-index.js',
    find: `  return ID_BY_INDEX.get(idx);`,
    replace: `  return ORDERED_TRAIN_IDS[idx]; // 变异：输入侧按位次取`,
    tests: ['com-dispatch'],
    must_mention: 'com_id(109) 应为 207',
  },
  {
    desc: 'M15418 初体验对象退回读 no:${other}（record_first_exp）',
    file: 'ere/system/train/com-assistant.js',
    find: 'EraChara.get(cid).cflag.set(15, other + 1);',
    replace:
      '  EraChara.get(cid).cflag.set(15,  (era.get(`no:${other}`) || other) + 1);',
    tests: ['com-assistant'],
    must_mention: '助手的对象是目标',
  },
  {
    desc: 'M15419 COM62 魔王的初体验对象退回读 no:${assi}',
    file: 'ere/system/train/com-assistant.js',
    find: 'EraChara.get(MASTER).cflag.set(15, assi + 1);',
    replace:
      '      EraChara.get(MASTER).cflag.set(15,  (era.get(`no:${assi}`) || assi) + 1);',
    tests: ['com-assistant'],
    must_mention: '魔王的对象是助手',
  },
  {
    desc: 'M15420 COM62 助手的初体验对象退回读 no:${MASTER}',
    file: 'ere/system/train/com-assistant.js',
    find: 'EraChara.get(assi).cflag.set(15, MASTER + 1);',
    replace:
      '      EraChara.get(assi).cflag.set(15,  (era.get(`no:${MASTER}`) || MASTER) + 1);',
    tests: ['com-assistant'],
    must_mention: '助手的对象是魔王',
  },
  // —— #822（显示名全角化）：指令名与能力名的显示文案退回半角 ——
  {
    desc: 'M15706 兽奸持续状态标签退回半角「＜兽奸PLAY中＞」',
    file: 'ere/system/train/com-hardcore.js',
    find: "era.print('＜兽奸ＰＬＡＹ中＞');",
    replace: "era.print('＜兽奸PLAY中＞');",
    tests: ['com-hardcore'],
    must_mention: '＜兽奸ＰＬＡＹ中＞',
  },
  {
    desc: 'M15707 ablup20 的组合上限文案退回半角「抖S气质(…)＋抖M气质(…)」',
    file: 'ere/system/train/ablup.js',
    find: "`抖Ｓ气质(${c.lv})＋抖Ｍ气质(${c.read(['abl', 21])})上限为20`",
    replace: "`抖S气质(${c.lv})＋抖M气质(${c.read(['abl', 21])})上限为20`",
    tests: ['ablup'],
    must_mention: '抖Ｓ气质(10)＋抖Ｍ气质(10)上限为20',
  },
  {
    desc: 'M15710 名字表按指令号取到偏一位的值（别名整体错位）',
    file: 'ere/system/train/train-name.js',
    find: '  return TRAIN_NAME_TABLE[id] ?? ',
    replace: '  return TRAIN_NAME_TABLE[id + 1] ?? ',
    tests: ['train-name'],
    must_mention: 'read_train_name：静态名按指令号取值',
  },
  // —— #906：调教结束前的欲情快照（次日「献出初次」评分的两档欲情加分）——
  {
    desc: 'M16200 关窗前的欲情快照调用删除（次日评分读到的槽恒为 0）',
    file: 'ere/system/train/train-end.js',
    find: `  const pending = await emit(EVENT.END);
  save_train_desire();
  era.endTrain();
  await settle_train_death();`,
    replace: `  const pending = await emit(EVENT.END);
  era.endTrain();
  await settle_train_death();`,
    tests: ['train-end', 'event-nextday'],
    must_mention: '目标（参与者）',
  },
  {
    desc: 'M16204 快照名单只看当前目标（同场参与调教的其他角色不存欲情）',
    file: 'ere/system/train/train-end.js',
    find: 'for (const cid of era.getCharactersInTrain()) {\n    EraChara.get(cid).cflag.set(668, palam_settled(cid, 5));',
    replace:
      '  for (const cid of [era_flag.target]) {\n    EraChara.get(cid).cflag.set(668,  palam_settled(cid, 5));',
    tests: ['train-end'],
    must_mention: '同一场里的其他参与者',
  },
  {
    desc: 'M16553 肉便器人数加算的随机上界改坏（rand_n(4) 改 rand_n(3)）',
    file: 'ere/system/train/benki.js',
    find: '  play += rand_n(4); // ランダムボーナス',
    replace: '  play += rand_n(3); // 变异：ランダムボーナスの上界改坏',
    tests: ['dungeon-benki-flow'],
    must_mention: '随机上界的消费顺序',
  },
  {
    desc: 'M16554 奉仕系素质的人数加算删（高贵的人不再多算人数）',
    file: 'ere/system/train/benki.js',
    find: `  if (t(arg, 163) && menu[0] >= 3) {
    line += '举止高贵地 ';
    extra += 1;
  }`,
    replace: `  if (t(arg, 163) && menu[0] >= 3) {
    line += '举止高贵地 ';
  }`,
    tests: ['dungeon-benki-flow'],
    must_mention: '输出行',
  },
  {
    desc: 'M16555 菜单槽不再累进人数（钳位段的加算删）',
    file: 'ere/system/train/benki.js',
    find: '    play += menu[i]; // ついでにボーナス',
    replace: '    // 变异：菜单槽不再累进人数',
    tests: ['dungeon-benki-flow'],
    must_mention: '输出行',
  },
  // —— #874：调教结算交还引擎（palam 由 nextTurnInTrain 加算，DOWN 并进 delta）——
  {
    desc: 'M17400 结算时又当场写 palam（引擎再累加一次 = 双重结算）',
    file: 'ere/system/train/source-check.js',
    find: `  for (const upid of ORDER) {
    if (down(upid) > 0) {
      fold_down(upid);
    }
  }
}`,
    replace: `  for (const upid of ORDER) {
    if (down(upid) > 0) {
      fold_down(upid);
    }
  }
  // 变异：当场结算（引擎再累加一次 = 双重结算）
  for (const upid of ORDER) {
    era.set(\`palam:\${cid}:\${upid}\`, palam(upid) + up(upid));
  }
}`,
    tests: ['palam-engine-settle'],
    must_mention: 'palam 不应当场写：旧值原样留着',
  },
  {
    desc: 'M17401 DOWN 不并进 delta（减法整段丢失，只加 UP）',
    file: 'ere/system/train/source-check.js',
    find: '    set_up(upid, up(upid) - d);',
    replace: '    // 变异：DOWN 丢掉',
    tests: ['palam-engine-settle'],
    must_mention:
      'DOWN 并进 delta：9000+3640-9000 的减法落在 delta 上（3640-9000）',
  },
  {
    desc: 'M17402 静默版（AUTO）不折 DOWN（绝顶回落整段丢失）',
    file: 'ere/system/train/source-check.js',
    find: `  for (const upid of ORDER) {
    if (up(upid) > 0 || down(upid) > 0) {
      fold_down(upid);
    }
  }
}`,
    replace: `  // 变异：mini 不折 DOWN
}`,
    tests: ['source-check'],
    must_mention: '首次调用：EX_CHECK_UP 触发 DOWN:0=9000，结算为 10000-9000',
  },
  {
    desc: 'M17403 欲情快照读裸 palam（少掉本轮还没结算的增量）',
    file: 'ere/system/train/train-end.js',
    find: 'EraChara.get(cid).cflag.set(668, palam_settled(cid, 5));',
    replace:
      '    EraChara.get(cid).cflag.set(668,  EraChara.get(cid).param.get(5)); // 变异：漏掉 delta',
    tests: ['palam-engine-settle'],
    must_mention: '未结算时快照把本轮的增量算进去',
  },
  {
    desc: 'M17405 时常发情读裸 palam（未结算的欲情不计入蓄积槽）',
    file: 'ere/event/event-end.js',
    find: '    const desire = palam_settled(era_flag.target, 5);',
    replace:
      '    const desire = era.get(`palam:${era_flag.target}:5`) || 0; // 变异：只读 palam',
    tests: ['event-end'],
    must_mention: '时常发情：欲情 11000 蓄积 1 次',
  },
  {
    desc: 'M17407 参数状态短语用结算前的值（「+N 之后的状态」显示成「+N 之前」）',
    file: 'ere/system/train/source-check.js',
    find: '          palam_message(upid, post),',
    replace: '          palam_message(upid, old), // 变异：用结算前的值',
    tests: ['palam-engine-settle'],
    must_mention:
      '参数变动行的算式（旧值/UP/DOWN/结算后的值）与文案必须与改动前一致',
  },
  // —— #875：调教结算交还引擎（base 与宝珠由 nextTurnInTrain / endTrain 结算）——
  {
    desc: 'M17550 结算时又当场写 base（引擎再扣一次 = 双重扣减）',
    file: 'ere/system/train/source-check.js',
    find: `    lose0 = Math.max(lose_base(cid, 0), 0);
    lose1 = Math.max(lose_base(cid, 1), 0);`,
    replace: `    lose0 = Math.max(lose_base(cid, 0), 0);
    lose1 = Math.max(lose_base(cid, 1), 0);
    // 变异：当场结算（引擎再扣一次 = 双重扣减）
    for (const k of [0, 1]) {
      if (lose_base(cid, k) !== 0) {
        era.set(\`base:\${cid}:\${k}\`, base_settled(cid, k));
        era.set(\`deltabase:\${cid}:\${k}\`, 0);
      }
    }`,
    tests: ['train-engine-settle'],
    must_mention: 'base 不应当场写',
  },
  {
    desc: 'M17551 损耗条读裸 base（结算之前的旧值，条与星标退回扣减前）',
    file: 'ere/system/train/source-check.js',
    find: `  const base0 = base_settled(cid, 0);
  const base1 = base_settled(cid, 1);`,
    replace: `  const base0 = era.get(\`base:\${cid}:0\`) || 0; // 变异：只读 base
  const base1 = era.get(\`base:\${cid}:1\`) || 0;`,
    tests: ['train-engine-settle'],
    must_mention: '源一览、两条损耗条与结算块与改动前逐字一致',
  },
  {
    desc: 'M17552 共用的结算体重新当场结算 deltabase（引擎再扣一次）',
    file: 'ere/system/train/source-check.js',
    find: `  // 体力气力扣减只写 deltabase——base 的加算、钳 0..maxbase 与 deltabase 的`,
    replace: `  for (const k of [0, 1]) {
    if (lose_base(cid, k) !== 0) {
      era.set(\`base:\${cid}:\${k}\`, base_settled(cid, k));
      era.set(\`deltabase:\${cid}:\${k}\`, 0);
    }
  }
  // 变异：结算体里当场写 base（引擎再扣一次 = 双重扣减）`,
    tests: ['train-engine-settle'],
    must_mention: 'base 不应当场写',
  },
  {
    desc: 'M17553 珠结算时又当场加 juel（引擎 endTrain 再累加一次 = 双重结算）',
    file: 'ere/system/train/juel-check.js',
    find: `  // 相殺前の珠を TFLAG:51-58 に記录（渲染的「上次值/抵消量」快照；#875 起
  // 这份快照就是「已含本次增量」的结算后值，即 juel + gotjuel）`,
    replace: `  // 变异：当场加 juel（引擎 endTrain 再累加一次 = 双重结算）
  for (const key of [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 14, 15, 100]) {
    era.add(\`juel:\${cid}:\${key}\`, era.get(\`gotjuel:\${cid}:\${key}\`) || 0);
  }
  // 相殺前の珠を TFLAG:51-58 に記录（渲染的「上次值/抵消量」的快照；#875 起
  // 这份快照就是「已含本次增量」的结算后值，即 juel + gotjuel）`,
    tests: ['train-engine-settle'],
    must_mention: '结算表 15 行（含抵消列与表头）与改动前逐字一致',
  },
  {
    desc: 'M17554 抵消写 juel 而非 gotjuel（抵消量被引擎再算一次）',
    file: 'ere/system/train/juel-check.js',
    find: '    EraChara.get(cid).gotjewel.add(pick, -take);',
    replace:
      '    EraChara.get(cid).jewel.add(pick, -take); // 变异：当场写 juel',
    tests: ['train-engine-settle'],
    must_mention: '结算表 15 行（含抵消列与表头）与改动前逐字一致',
  },
  {
    desc: 'M17555 结算表的抵消行把抵消后的 gotjuel 当本次增量（算式两段错位）',
    file: 'ere/system/train/juel-check.js',
    find: '  const got = tflag - raw;',
    replace:
      '  const got = era.get(`gotjuel:${cid}:${idx}`) || 0; // 变异：用抵消后的增量',
    tests: ['train-engine-settle'],
    must_mention: '结算表 15 行（含抵消列与表头）与改动前逐字一致',
  },
  {
    desc: 'M17556 能力提升在调教窗口内也当场扣 juel（不走 gotjuel）',
    file: 'ere/system/train/ablup.js',
    find: "    if (ref[0] === 'juel' && in_train_window(ctx.cid)) {",
    replace:
      "    if (ref[0] === 'juel' && false && in_train_window(ctx.cid)) { // 变异：窗口内也写 juel",
    tests: ['train-engine-settle'],
    must_mention: 'juel 本身没被扣',
  },
  {
    desc: 'M17557 能力提升在窗口外也写 gotjuel（商店没有这张表，珠扣不掉）',
    file: 'ere/system/train/ablup.js',
    find: "    if (ref[0] === 'juel' && in_train_window(ctx.cid)) {",
    replace: "    if (ref[0] === 'juel') { // 变异：窗口外也写 gotjuel",
    tests: ['train-engine-settle'],
    must_mention: '扣减直接落 juel',
  },
  {
    desc: 'M17558 否定点数减半读裸 juel（少算本次调教刚获得的否定）',
    file: 'ere/system/train/ability-check.js',
    find: '    const halved = Math.floor(juel_settled(target, 100) / 2);',
    replace:
      '    const halved = Math.floor((era.get(`juel:${target}:100`) || 0) / 2); // 变异：只读 juel',
    tests: ['train-engine-settle'],
    must_mention: '9 + 本轮 100 = 109，减半截断为 54（只读裸 juel 会得 4）',
  },
  {
    desc: 'M17559 结算表的基础行读裸 juel（结果列与「上一次值」错位）',
    file: 'ere/system/train/juel-check.js',
    find: `    const got = EraChara.get(cid).gotjewel.get(idx);
    const now = juel_settled(cid, idx);`,
    replace: `    const got = EraChara.get(cid).gotjewel.get(idx);
    const now = EraChara.get(cid).jewel.get(idx); // 变异：只读 juel`,
    tests: ['train-engine-settle'],
    must_mention: '结算表 15 行（含抵消列与表头）与改动前逐字一致',
  },
  {
    desc: 'M17560 抵消循环条件只读 gotjuel（漏掉已结算的否定，循环整段不动）',
    file: 'ere/system/train/juel-check.js',
    find: '  const negative = () => juel_settled(cid, 100);',
    replace:
      '  const negative = () => era.get(`gotjuel:${cid}:100`) || 0; // 变异：只读增量表',
    tests: ['juel-check'],
    must_mention: '抵消的逐步扣减量（负值累加进 gotjuel）',
  },

  // —— #876：自动调教复用手动调教的数值表与结算（M18102-M18107）——
  {
    desc: 'M18102 com0_auto 情爱（SOURCE:3）漏加 B 感觉档的增量',
    file: 'ere/system/train/autotrain.js',
    find: `EraChara.get(target).source.set(
    3,
    ABL_C_TIERS_COM0[abl_c][1] + ABL_B_TIERS_COM0[abl_b][1],
  );`,
    replace: `  EraChara.get(target).source.set(3,  ABL_C_TIERS_COM0[abl_c][1]); // 变异：漏加 B 档增量`,
    tests: ['autotrain'],
    must_mention: 'com0_auto 的 C/B 阶梯逐档',
  },
  {
    desc: 'M18103 com0_auto 阴核快感取到档内的情爱列（[0] 改 [1]）',
    file: 'ere/system/train/autotrain.js',
    find: 'EraChara.get(target).source.set(0, ABL_C_TIERS_COM0[abl_c][0]);',
    replace:
      '  EraChara.get(target).source.set(0,  ABL_C_TIERS_COM0[abl_c][1]); // 变异：取错列',
    tests: ['autotrain'],
    must_mention: 'com0_auto 的 C/B 阶梯逐档',
  },
  {
    desc: 'M18104 com0_auto 乳房快感取错表（C 感觉档表当 B 感觉档表读）',
    file: 'ere/system/train/autotrain.js',
    find: 'EraChara.get(target).source.set(17, ABL_B_TIERS_COM0[abl_b][0]);',
    replace:
      '  EraChara.get(target).source.set(17,  ABL_C_TIERS_COM0[abl_b][0]); // 变异：取错表',
    tests: ['autotrain'],
    must_mention: 'com0_auto 的 C/B 阶梯逐档',
  },
  {
    desc: 'M18105 自动调教不再乘自动调教次数倍率（AUTO_NUM_CHECK 调用删）',
    file: 'ere/system/train/source-check.js',
    find: `    // 自动调教次数的倍率（旧注释：放在绝顶处理之后会绝顶过度，
    // 故放在这里；因此本函数不影响 EX_CHECK_UP 的判定）
    auto_num_check(cid);`,
    replace: '    // 变异：自动调教次数的倍率不乘',
    tests: ['source-check'],
    must_mention: 'AUTO_NUM_CHECK',
  },
  {
    desc: 'M18106 自动调教退回手动全序（handle_source_check_auto 不带 auto 开关）',
    file: 'ere/system/train/source-check.js',
    find: 'const handle_source_check_auto = () => handle_source_check(true);',
    replace:
      'const handle_source_check_auto = () => handle_source_check(); // 变异：不带 auto 开关',
    tests: ['source-check'],
    must_mention: '走自动调教那条序列',
  },
  {
    desc: 'M18107 共用处理器的默认开关翻转（手动路径也跑成自动调教序列）',
    file: 'ere/system/train/source-check.js',
    find: 'async function handle_source_check(auto = false) {',
    replace:
      'async function handle_source_check(auto = true) { // 变异：默认走自动序列',
    tests: ['source-check'],
    must_mention: '调教者技巧（ABL:PLAYER:12）六档',
  },

  // —— #853：单处理器的钩子改为直接调用（M17810-M17812） ——
  {
    desc: 'M17810 回合段的指令前旗标清理调用删（TFLAG 带着上一回合的值进指令）（#853）',
    file: 'ere/system/train/command-round.js',
    find: `  // 11. 指令执行前的旗标清理（event/event-com.js，只有一个处理者：旧
  // EVENTCOM 的机能，直接调用）
  await handle_com();`,
    replace: '  // 变异：指令前的旗标清理不调',
    tests: ['com-register', 'train-loop'],
    must_mention: '序列执行',
  },
  {
    desc: 'M17811 回合循环的状态画面调用删（每轮不换屏、不画状态）（#853）',
    file: 'ere/system/train/train-loop.js',
    find: `    // 4. 状态画面（page/page-train.js，每个回合换屏后绘制）
    await handle_show_status();`,
    replace: '    // 变异：状态画面不画',
    tests: ['train-clear-screen-e2e'],
    must_mention: '菜单屏各轮行数之差应在 ±3 行内',
  },
  {
    desc: 'M17812 回合循环的指令菜单调用删（菜单不画，输入层无按钮可送）（#853）',
    file: 'ere/system/train/train-loop.js',
    find: `    // 6. 指令菜单（page/page-usercom.js，含 [999] 调教结束；可执行指令表
    // 透传给按钮渲染）
    await handle_show_usercom(usable);`,
    replace: '    // 变异：指令菜单不画',
    tests: ['train-clear-screen-e2e'],
    must_mention: '应走过七轮指令菜单',
  },

  // —— #923：com-caress 的 D 段删除（自慰文案的 E 只由 A/B/C 合计）——
  {
    desc: 'M18200 自慰文案的 E 漏加 UP:2（`a + b + c` → `a + b`）（#923）',
    file: 'ere/system/train/com-caress.js',
    find: 'const e = a + b + c;',
    replace: 'const e = a + b; // 变异：漏加 UP:2',
    tests: ['com-caress'],
    must_mention: 'A 分支 3 的 E 档 6000：第五档下边界',
  },
  {
    desc: 'M18201 自慰文案的 E 档第一道边界偏移（300 → 301）（#923）',
    file: 'ere/system/train/com-caress.js',
    find: 'if (e < 300) {',
    replace: 'if (e < 301) { // 变异：第一道边界偏移',
    tests: ['com-caress'],
    must_mention: 'A 分支 3 的 E 档 300：第二档下边界',
  },
  {
    desc: 'M18202 自慰文案的 E 档第二道边界偏移（1000 → 1001）（#923）',
    file: 'ere/system/train/com-caress.js',
    find: '} else if (e < 1000) {',
    replace: '} else if (e < 1001) { // 变异：第二道边界偏移',
    tests: ['com-caress'],
    must_mention: 'A 分支 3 的 E 档 1000：第三档下边界',
  },
  {
    desc: 'M18203 自慰文案的 E 档第三道边界偏移（3000 → 3001）（#923）',
    file: 'ere/system/train/com-caress.js',
    find: '} else if (e < 3000) {',
    replace: '} else if (e < 3001) { // 变异：第三道边界偏移',
    tests: ['com-caress'],
    must_mention: 'A 分支 3 的 E 档 3000：第四档下边界',
  },
  {
    desc: 'M18204 自慰文案的 E 档第四道边界偏移（6000 → 6001）（#923）',
    file: 'ere/system/train/com-caress.js',
    find: '} else if (e < 6000) {',
    replace: '} else if (e < 6001) { // 变异：第四道边界偏移',
    tests: ['com-caress'],
    must_mention: 'A 分支 3 的 E 档 6000：第五档下边界',
  },
  {
    desc: 'M18205 自慰文案的 E 档第五道边界偏移（10000 → 10001）（#923）',
    file: 'ere/system/train/com-caress.js',
    find: '} else if (e < 10000) {',
    replace: '} else if (e < 10001) { // 变异：第五道边界偏移',
    tests: ['com-caress'],
    must_mention: 'A 分支 3 的 E 档 10000：最高档',
  },
  {
    desc: 'M18206 自慰文案的 E 把已删除的 D 段（UP:17）加回来（#923）',
    file: 'ere/system/train/com-caress.js',
    find: 'const e = a + b + c;',
    replace:
      'const e = a + b + c + (era.get(`delta:${target}:17`) || 0); // 变异：把 UP:17 加回来',
    tests: ['com-caress'],
    must_mention: 'A/B/C 合计 0 → 最低档，17 号地址的值不影响判定',
  },
  {
    desc: 'M18207 自慰文案的 E 改读未声明的 PALAM:17（#923）',
    file: 'ere/system/train/com-caress.js',
    find: 'const e = a + b + c;',
    replace:
      'const e = a + b + c + (era.get(`palam:${target}:17`) || 0); // 变异：改读 PALAM:17',
    tests: ['com-caress'],
    must_mention: 'A/B/C 合计 0 → 最低档，17 号地址的值不影响判定',
  },
  {
    desc: 'M18208 自慰文案的 C 段读错序号（UP:2 读成 UP:3）（#923）',
    file: 'ere/system/train/com-caress.js',
    find: 'const c = EraChara.get(target).delta.get(2);',
    replace:
      'const c = EraChara.get(target).delta.get(3); // 变异：UP:2 读成 UP:3',
    tests: ['com-caress'],
    must_mention: 'A 分支 3 的 E 档 1000：第三档下边界',
  },

  // —— #815：回合开始的 NOWEX 清零真生效（Ex.yml 登记 0-5 才有可枚举的格） ——
  {
    desc: 'M18300 回合开始的 NOWEX 清零把 exkeys 改成固定清 0 号（取消回合的 NOWEX 漏到下一回合）（#815）',
    file: 'ere/system/train/command-round.js',
    find: "  const ex_keys = era.get('exkeys') || [];",
    replace: '  const ex_keys = [0]; // 变异：不按 Ex.yml 枚举',
    tests: ['train-loop'],
    must_mention: '取消回合写下的 NOWEX 必须被下一回合的清零抹掉',
  },
  {
    desc: 'M18302 清零枚举改读 Exp 名字表（expkeys——旧注释里「Exp 名字表」的说法回潮，EX:4 漏清）（#815）',
    file: 'ere/system/train/command-round.js',
    find: "  const ex_keys = era.get('exkeys') || [];",
    replace: "  const ex_keys = era.get('expkeys') || []; // 变异：读错名字表",
    tests: ['train-loop'],
    must_mention: '取消回合写下的 NOWEX 必须被下一回合的清零抹掉',
  },
  {
    desc: 'M18303 指令处理器之后又清一次 NOWEX（本回合写的绝顶计数被抹掉——清零排到指令之后的双重清零）（#815）',
    file: 'ere/system/train/command-round.js',
    find: '  await handle_source_check();',
    replace: `  clear_nowex_all(); // 变异：结算前又清一次
  await handle_source_check();`,
    tests: ['train-loop'],
    must_mention: '本回合写的 NOWEX 必须活到结算',
  },
  {
    desc: 'M18304 通常の射精又把 6 号 NOWEX 写回去（Ex.yml 未登记该序号，结算在 undefined 上加出 NaN）（#973）',
    file: 'ere/system/train/source-check.js',
    find: `era_tflag.set(10, 1);
    // 通常の射精不另记绝顶计数：调教状态画面的绝顶行只到 EX:5，6 号既没有
    // 登记也没有读取方，写下去只会在结算时多算一次`,
    replace: `    era_tflag.set(10,  1);
    EraChara.get(cid).nowex.set(6, EraChara.get(cid).nowex.get(6) + 1);`,
    tests: ['source-check'],
    must_mention: '通常の射精不得写 6 号 NOWEX',
  },

  // —— #980：5 号与 0-4 号同一条路（只写 NOWEX，EX:5 由结算折入一次） ——
  {
    desc: 'M18306 TARGET_EJAC_CHECK 大量射精档又把 EX:5 直写一次（回合内直写 + 结算折入，画面次数翻倍）（#980）',
    file: 'ere/system/train/source-check.js',
    find: `era_tflag.set(10, 2);
    // 5 号与 0-4 号走同一条路：只写 NOWEX，EX:5 由回合结算折入一次。回合内
    // 同时直写 EX 会让结算再加一遍，「射精·喷乳绝顶」的次数就成了事件数的两倍
    EraChara.get(cid).nowex.set(5, EraChara.get(cid).nowex.get(5) + 1);`,
    replace: `    era_tflag.set(10,  2);
    EraChara.get(cid).nowex.set(5, EraChara.get(cid).nowex.get(5) + 1);
    EraChara.get(cid).ex.set(5, EraChara.get(cid).ex.get(5) + 1); // 变异：回合内直写 EX`,
    tests: ['source-check'],
    must_mention: 'EX:5 交给结算折入一次，回合内不得直写',
  },
  {
    desc: 'M18307 TARGET_MILK_CHECK 大量档又把 EX:5 直写一次（直写 + 折入，画面次数翻倍）（#980）',
    file: 'ere/system/train/source-check.js',
    find: `era_tflag.set(11, era_tflag.get(11) + 2);
    if (EraChara.get(cid).tequip.get(16) && !EraChara.get(cid).tequip.get(90)) {
      era_tflag.set(35, era_tflag.get(35) + 2);
    }

    EraChara.get(cid).nowex.set(5, EraChara.get(cid).nowex.get(5) + 1);`,
    replace: `    era_tflag.set(11, era_tflag.get(11) +  2);
    if (EraChara.get(cid).tequip.get(16) && !EraChara.get(cid).tequip.get(90)) {
      era_tflag.set(35, era_tflag.get(35) +  2);
    }

    EraChara.get(cid).nowex.set(5, EraChara.get(cid).nowex.get(5) + 1);
    EraChara.get(cid).ex.set(5, EraChara.get(cid).ex.get(5) + 1); // 变异：回合内直写 EX`,
    tests: ['source-check'],
    must_mention: 'EX:5 交给结算折入一次，回合内不得直写',
  },
  {
    desc: 'M18308 com-vaginasex 大量喷乳又把 EX:5 直写一次（调教者侧同样的双计）（#980）',
    file: 'ere/system/train/com-vaginasex.js',
    find: `    // 5 号与 0-4 号同一条路：只写 NOWEX，EX:5 由回合结算折入一次（直写会让
    // 状态画面的次数翻倍）
    EraChara.get(player).nowex.add(5, 1);`,
    replace: `    EraChara.get(player).nowex.add(5, 1);
    EraChara.get(player).ex.set(5, EraChara.get(player).ex.get(5) + 1); // 变异：回合内直写 EX`,
    tests: ['com-vaginasex'],
    must_mention: 'EX:5 由回合结算折入一次，回合内不得直写',
  },
  {
    desc: 'M18309 5 号 NOWEX 直写改成覆盖（同回合两次事件只记 1 次）（#980）',
    file: 'ere/system/train/source-check.js',
    find: `era_tflag.set(35, era_tflag.get(35) + 2);
    }

    EraChara.get(cid).nowex.set(5, EraChara.get(cid).nowex.get(5) + 1);
  } else {`,
    replace: `      era_tflag.set(35, era_tflag.get(35) +  2);
    }

    EraChara.get(cid).nowex.set(5, 1); // 变异：覆盖而不是累加
  } else {`,
    tests: ['source-check'],
    must_mention: '同回合两次事件各记 1 次',
  },
  {
    desc: 'M18422 精饮绝顶又把未登记的 EX:13 写回去（Ex.yml 只登记 0-5，add 在 undefined 上加出 NaN，调教期存档里落成 null）（#990）',
    file: 'ere/system/train/seiin.js',
    find: `// 精饮绝顶只记 EXP:8 这一个计数：ex 表登记的是状态画面绝顶行那六个
  // （0-5），13 号从未登记、全库也没有读点，add 打在未声明的槽上是
  // undefined + 1 = NaN，调教期存下的存档里会落成 null
  EraChara.get(cid).exp.set(8, EraChara.get(cid).exp.get(8) + 1);`,
    replace: `  EraChara.get(cid).ex.add(13, 1);
  EraChara.get(cid).exp.set(8,  EraChara.get(cid).exp.get(8) + 1);`,
    tests: ['seiin'],
    must_mention: '精饮绝顶只在 EXP:8 上计数，不写未登记的 EX:13',
  },
  // —— #967：自动调教三处数值表达的判定（三处都判定为「与手动调教同源、正确」，
  // 条目固定的是「读数不变」这条结论） ——
  {
    desc: 'M18510 com63_auto 的两条气力损耗都挪到体力槽（30+90 一起落 LOSEBASE:0）',
    file: 'ere/system/train/autotrain.js',
    find: `  // 两条都扣气力（LOSEBASE:1）：磨镜不动体力，气力合计 120
  lose(target, 1, 30);
  lose(target, 1, 90);`,
    replace: `  // 变异：两条损耗都记到体力
  lose(target, 0, 30);
  lose(target, 0, 90);`,
    tests: ['autotrain'],
    must_mention: '两条损耗都落在气力',
  },
  {
    desc: 'M18511 com63_auto 的第二条损耗单独挪到体力槽（只改 90 那条）',
    file: 'ere/system/train/autotrain.js',
    find: `  lose(target, 1, 90);`,
    replace: `  lose(target, 0, 90); // 变异：第二条损耗记到体力`,
    tests: ['autotrain'],
    must_mention: '两条损耗都落在气力',
  },
  {
    desc: 'M18512 com63_auto 的达成感乘数写错（×0.60 改 ×0.50）',
    file: 'ere/system/train/autotrain.js',
    find: `  source5 = Math.floor(source5 * 0.6);`,
    replace: `  source5 = Math.floor(source5 * 0.5); // 变异：达成感乘数`,
    tests: ['autotrain'],
    must_mention: '三路乘数不随技巧档',
  },
  {
    desc: 'M18513 com63_auto 的屈从乘数写错（×0.50 改 ×0.60）',
    file: 'ere/system/train/autotrain.js',
    find: `  source13 = Math.floor(source13 * 0.5);`,
    replace: `  source13 = Math.floor(source13 * 0.6); // 变异：屈从乘数`,
    tests: ['autotrain'],
    must_mention: '三路乘数不随技巧档',
  },
  {
    desc: 'M18514 com63_auto 的乘数又按技巧档分流（技巧 0 档不乘 0.60）',
    file: 'ere/system/train/autotrain.js',
    find: `  source5 = Math.floor(source5 * 0.6);
  source13 = Math.floor(source13 * 0.5);`,
    replace: `  const tech = era.get(\`abl:\${target}:12\`) || 0;
  source5 = Math.floor(source5 * (tech === 0 ? 0.5 : 0.6)); // 变异：技巧 0 档另算
  source13 = Math.floor(source13 * 0.5);`,
    tests: ['autotrain'],
    must_mention: '三路乘数不随技巧档',
  },
  {
    desc: 'M18515 com3_auto 的私处快感写回阴核快感的源值（不再是 0）',
    file: 'ere/system/train/autotrain.js',
    find: `EraChara.get(target).source.set(1, 0);`,
    replace: `  EraChara.get(target).source.set(1,  source0); // 变异：私处快感非 0`,
    tests: ['autotrain'],
    must_mention: '私处/肛门快感恒为 0',
  },
  {
    desc: 'M18516 com3_auto 的肛门快感写回阴核快感的源值（不再是 0）',
    file: 'ere/system/train/autotrain.js',
    find: `EraChara.get(target).source.set(2, 0);`,
    replace: `  EraChara.get(target).source.set(2,  source0); // 变异：肛门快感非 0`,
    tests: ['autotrain'],
    must_mention: '私处/肛门快感恒为 0',
  },
];
