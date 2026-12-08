// 变异条目表切片：issue #348 处刑、设施与苗床业务。
/** 本分片条数（门 1）：增删条目必须同步改它。 */
export const COUNT = 212; // #872 +2（M16503/M16504：猎奇受理集与处刑对象轮的名单） #884 +1（M16605：除名登记退回用角色号当预设号）； #794 +17（M13811–M13827：处刑单选版与批量版的行为差异对照——所持金/好感度/善恶下限阈值/录像书架/人称与 C 敏感文案/两处头注指向，成对的两个方向都钉）；#785 审计返工净 -3：删 M11783/M11788/M11790 与 M7260 四条同型链路守卫（改由 chara-removal-scan 白名单扫描统一守护），新增 M15123（非正角色号契约校验）；#785 审查轮 +4（M15119–M15122：处刑/博物馆的原因特定奖励不因机械段集中而重复入账）；#785 净 +6：出售/处刑/博物馆三处除名登记条目 M14701/M14702/M14704 随机械步骤收敛进 ere/system/chara-removal.js 合并为 M15110，新增 M15111–M15118（指针判等与同步、称呼重建、reset_names 缺省、实际删除、队伍移除）；#748 +9（M14700–M14708：五处除名入口与标记范围）； #710 +2（M14249-M14251：猎奇菜单与候选人行的按钮化；M11995 的「只给返回打按钮」检查改写成 M14251，条数不变）；#650 起 -1（M7266 反向变异随流放选项 1 缺陷修复删除）；#643 -4（M11394/M11395/M11792/M11793：W/L 等待后缀在行为层不可观测，文本锁删除后无回归检查）；#597 起 +5（M12121：处刑对象列表表头之后的 PRINTL 不是空行；
// M12124/M12125：公开处刑的勋章空行只属于自动处刑与流放逐两支——第三支补回与第一支删除都算错；
// M12126/M12127：流放开场与处置菜单末项之后的真空行不许删）；#572 起 +10（M11990-M11999：流放/公开处刑/处置菜单/设施四菜单按钮化）；#593 起 +1（M11985：批量处刑的 [121] 退回预设 ID 段——同屏核对）；#549 起 +2（M11641/M11642：自動處刑1 漏播报、流放漏勋章——自动处刑 e2e 唯一检查）；#561 起 +12（M11782-M11793：归档槽位/NO 寻址与等待次数）

export default [
  // #785 审计返工：原 M7260（装备回收槽位置 -1 改 0、挂 event-execution）
  // 删除——与 event 分片原 M6949 同型的链路守卫改由
  // test/chara-removal-scan.test.js 的白名单扫描统一守护，槽位置 -1 的
  // 行为面由 EXECUTION_MINI 的 cflag:550–552 断言钉住
  {
    desc: 'M7261 迷你处刑：漏发勋章经验',
    file: 'ere/event/event-execution-common.js',
    find: '  if (medal) {',
    replace: '  if (false) {',
    tests: ['event-execution'],
    must_mention: '带说明调用不改威望，但其余结算不省略',
  },
  {
    desc: 'M7262 公开处刑：魂粉碎不使用注入随机源',
    file: 'ere/event/event-public-execution.js',
    find: '    const [ending, selected_fate] = fates[rand_n(10)];',
    replace: '    const [ending, selected_fate] = fates[0];',
    tests: ['event-execution'],
    must_mention: '录像归档与确定性随机结果',
  },
  {
    desc: 'M7263 公开处刑：魂粉碎连续输出丢失角色名',
    file: 'ere/event/event-public-execution.js',
    find: '    await era.printAndWait(`失去灵魂的${name}的身体，${ending}`);',
    replace: '    await era.printAndWait(ending);',
    tests: ['event-execution'],
    must_mention: '魂粉碎保留拼行',
  },
  {
    desc: 'M7264 猎奇处刑：把性格处理器编号误写成角色 0',
    file: 'ere/event/event-grotesque.js',
    find: '  await grotesque_koujo(cid, result);',
    replace: '  await grotesque_koujo(0, result);',
    tests: ['event-execution'],
    must_mention: '口上收到处分方式编号',
  },
  {
    desc: 'M7265 猎奇处刑：录像归档丢失选择的末路',
    file: 'ere/event/event-grotesque.js',
    find: '  archive_fate(cid, ending.fate);',
    replace: "  archive_fate(cid, '处刑');",
    tests: ['event-execution'],
    must_mention: '结局按所选末路归档',
  },
  {
    desc: 'M7267 流放：小动物第二个 ELSEIF 不再重新掷随机数',
    file: 'ere/event/event-banishment.js',
    find: '  else if (rand_n(8) === 1) selected = animals[1];',
    replace: '  else if (false) selected = animals[1];',
    tests: ['event-execution'],
    must_mention: '小动物分支逐次重掷',
  },
  {
    desc: 'M7268 处刑选择：把列表序号错当稳定角色 ID',
    file: 'ere/event/event-execution.js',
    find: '    const cid = candidates[selected];',
    replace: '    const cid = selected;',
    tests: ['event-execution'],
    must_mention: '使用稳定角色 ID 选择第二名角色',
  },
  {
    desc: 'M7269 处刑选择：收藏角色保护失效',
    file: 'ere/event/event-execution.js',
    find: '      if (result <= 4 && EraChara.get(cid).cflag.get(700)) {',
    replace: '      if (false) {',
    tests: ['event-execution'],
    must_mention: '收藏角色不能走除士兵化外的处刑方式',
  },
  {
    desc: 'M7270 固定示众：状态未切到 8',
    file: 'ere/event/event-execution.js',
    find: '\n  EraChara.get(cid).cflag.set(1, 8);',
    replace: '  EraChara.get(cid).cflag.set(1,  7);',
    tests: ['event-execution'],
    must_mention: '路由到固定示众',
  },
  {
    desc: 'M7271 设施：无待机奴隶时不再提前返回',
    file: 'ere/page/page-infrastructure.js',
    find: '  if (selectable_count === 0) {',
    replace: '  if (false) {',
    tests: ['event-execution'],
    must_mention: '无奴隶时提前返回',
  },
  {
    desc: 'M7272 设施：牧场开关错移一位',
    file: 'ere/page/page-infrastructure.js',
    find: '      era_flag.ranch_display_settings =\n        era_flag.ranch_display_settings ^ (1 << (result - 1));',
    replace:
      '      era_flag.ranch_display_settings =\n        era_flag.ranch_display_settings ^ (1 << result);',
    tests: ['event-execution'],
    must_mention: '记录与出售开关',
  },
  {
    desc: 'M7273 苗床：状态检查取反',
    file: 'ere/system/train/seedbed.js',
    find: '  if (EraChara.get(cid).cflag.get(1) !== 7) return 0;',
    replace: '  if (EraChara.get(cid).cflag.get(1) === 7) return 0;',
    tests: ['event-execution'],
    must_mention: '女性苗床结算经验',
  },
  {
    desc: 'M7274 苗床：男性随机分支反转',
    file: 'ere/system/train/seedbed.js',
    find: '    return rand_n(2) ? naedoko_not_v(cid) : naedoko_man(cid);',
    replace: '    return rand_n(2) ? naedoko_man(cid) : naedoko_not_v(cid);',
    tests: ['event-execution'],
    must_mention: '男性分支使用确定性随机源',
  },
  {
    desc: 'M7275 苗床：经验错误取目标等级而非魔王等级',
    file: 'ere/system/train/seedbed.js',
    find: `if (get(\`talent:\${cid}:1\`) === 1) {
    EraChara.get(cid).talent.set(1, 0);
    era.print('【童贞丧失】');
  }
  const level = EraChara.get(0).cflag.get(9);`,
    replace: `  if (get(\`talent:\${cid}:1\`) === 1) {
    EraChara.get(cid).talent.set(1,  0);
    era.print('【童贞丧失】');
  }
  const level = EraChara.get(cid).cflag.get(9);`,
    tests: ['event-execution'],
    must_mention: '男性分支使用确定性随机源',
  },
  {
    desc: 'M7276 苗床妊娠：短孕期错误多一天',
    file: 'ere/system/pregnancy.js',
    find: '\n\n    EraChara.get(cid).cflag.set(110, era_flag.day_count + 10 + rand(6));',
    replace: '    view.event.预产日 = era_flag.day_count + 11 + rand(6);',
    tests: ['event-execution'],
    must_mention: '怪物精液判定成功后写短孕期与特殊父亲',
  },
  {
    desc: 'M7277 K2 处刑口上：漏注册公开处刑处理器',
    file: 'ere/kojo/kojo-k2-timid.js',
    find: '  async public_exucution_koujo(...args) {\n    return public_exucution_koujo_k2(...args);\n  }',
    replace:
      '  async public_exucution_koujo() {\n    return 0; // 变异：公开处刑处理器未接本体\n  }',
    tests: ['kojo-wiring'],
    must_mention: '定义了却没人转交',
  },
  {
    desc: 'M7278 K4 处刑口上：漏注册猎奇处刑处理器',
    file: 'ere/kojo/kojo-k4-stoic.js',
    find: '  async grotesque_koujo(event_no) {\n    return grotesque_koujo_k4(event_no);\n  }',
    replace:
      '  async grotesque_koujo() {\n    return 0; // 变异：猎奇处刑处理器未接本体\n  }',
    tests: ['kojo-wiring'],
    must_mention: '定义了却没人转交',
  },
  {
    desc: 'M7279 据点分发：设施入口退回存根',
    file: 'ere/page/page-main-menu.js',
    find: '    run: () => infrastructure(count_selectable_slaves()),',
    replace: `    run: async () => {
      era.print('（设施·设备不在移植范围。）');
      await era.waitAnyKey(); // 变异：入口退回提示
    },`,
    tests: ['page-shop'],
    must_mention: '条件成立应进设施真身',
  },
  {
    desc: 'M7280 回合结算：漏调苗床业务',
    file: 'ere/system/turnend-settle.js',
    find: '    await run_seedbed(cid);',
    replace: '    // 变异：漏调苗床业务',
    tests: ['event-turnend'],
    must_mention: '苗床角色进入真实业务',
  },
  {
    desc: 'M7281 流放：肉体改造末路条件错位',
    file: 'ere/event/event-banishment.js',
    find: '    if (EraChara.get(cid).talent.get(317) === 13) {',
    replace: '    if (EraChara.get(cid).talent.get(317) === 14) {',
    tests: ['event-execution'],
    must_mention: '肉便器旧业的末路优先级',
  },
  {
    desc: 'M7282 流放：守墓人标题重复追加职业名',
    file: 'ere/event/event-banishment-fate.js',
    find: "      return `${EraChara.get(cid).abl.get(17) > 0 || has(cid, 'talent', 28) ? '露出狂' : ''}守墓人`;",
    replace:
      "      return `${EraChara.get(cid).abl.get(17) > 0 || has(cid, 'talent', 28) ? '露出狂' : ''}守墓人守墓人`;",
    tests: ['event-execution'],
    must_mention: '守墓人标题逐支落盘',
  },
  {
    desc: 'M7283 公开处刑直调：未把传入角色设为当前目标',
    file: 'ere/event/event-public-execution.js',
    find: '  era_flag.target = cid;',
    replace: '  // 变异：沿用调用前残留 TARGET',
    tests: ['event-execution'],
    must_mention: '口上观察到传入角色',
  },
  {
    desc: 'M7284 肉便器处刑：录像关闭仍绕过 VIDEO_MATURO 写书架',
    file: 'ere/event/event-execution.js',
    find: '  era_tstr.set(30, title);\n  video_maturo(cid);\n  return dispose_character(cid, {',
    replace:
      '  era_tstr.set(30, title);\n  era_videoarchive.set(cid, title);\n  video_maturo(cid);\n  return dispose_character(cid, {',
    tests: ['event-execution'],
    must_mention: '录像开关关闭时不额外写书架',
  },
  {
    desc: 'M7285 猎奇处刑：爱慕专属结尾被跳过',
    file: 'ere/event/event-grotesque.js',
    find: '  if (EraChara.get(cid).talent.get(85) && beloved) {',
    replace: '  if (false) {',
    tests: ['event-execution'],
    must_mention: '爱慕的食肉刑只打印一次烙印并保留专属结尾',
  },
  {
    desc: 'M7286 设施展品：只显示第一行说明',
    file: 'ere/page/page-infrastructure.js',
    find: '  for (const description of descriptions) {',
    replace: '  for (const description of descriptions.slice(0, 1)) {',
    tests: ['event-execution'],
    must_mention: '展品统计按对应计数输出',
  },
  {
    desc: 'M7287 迷你处刑：错误调用 NAME_RESET',
    file: 'ere/event/event-execution.js',
    find: '    reset_names: false,',
    replace: '    reset_names: true,',
    tests: ['event-execution'],
    must_mention:
      '迷你处刑不触发全员称呼重建（reset_names:false，NAME_RESET 未被调用）',
  },
  {
    desc: 'M7288 迷你处刑：带说明时漏开头分隔线',
    file: 'ere/event/event-execution.js',
    find: `  release_equipment(cid);
  era.drawLine();`,
    replace: '  release_equipment(cid);',
    tests: ['event-execution'],
    must_mention: '带说明调用仍保留首尾两条分隔线',
  },
  {
    desc: 'M7289 据点菜单：漏画设施可达入口',
    file: 'ere/page/page-main-menu.js',
    find: '\n    enabled: () =>\n      (era_flag.meat_toilet_count || 0) !== 0 ||\n      (era_flag.exhibit_count || 0) !== 0,',
    replace: '    enabled: () => false, // 变异：设施入口永不可用',
    tests: ['page-main-menu'],
    must_mention: '肉便器或展品存在时才渲染可点按钮',
  },
  {
    desc: 'M7290 流放家庭末路：亲属掩码误用布尔字符串',
    file: 'ere/event/event-banishment.js',
    find: '    .map((value) => (value > 0 ? 1 : 0))',
    replace: '    .map((value) => value > 0)',
    tests: ['event-execution'],
    must_mention: '家庭末路以亲属位组合文案',
  },
  {
    desc: 'M7291 流放后日谈：非肉便器角色也观看旧录像',
    file: 'ere/event/event-banishment.js',
    find: `    fate = await ordinary_fate(cid);
    if (has(cid, 'talent', 204)) {`,
    replace: `    fate = await ordinary_fate(cid);
    if (true) {`,
    tests: ['event-execution'],
    must_mention: '录像观看者后日谈只属于肉便器旧业',
  },
  {
    desc: 'M7292 公开处刑：取消（100）不返回 -1（批量处刑不重启界面）',
    file: 'ere/event/event-public-execution.js',
    find: '  if (result === 100) {\n    return -1;\n  }',
    replace: '  if (result === 100) {\n    return 0;\n  }',
    tests: ['event-execution'],
    must_mention: '100 以 -1 回传取消信号',
  },
  {
    desc: 'M7293 猎奇处刑：取消（100）不返回 -1（批量处刑不重启界面）',
    file: 'ere/event/event-grotesque.js',
    find: '  if (result === 100) {\n    return -1;\n  }',
    replace: '  if (result === 100) {\n    return 0;\n  }',
    tests: ['event-execution'],
    must_mention: '100 以 -1 回传取消信号',
  },
  {
    desc: 'M7294 流放亲属：兄长位多取一个十进制位',
    file: 'ere/event/event-banishment-fate.js',
    find: '    brother: Math.floor((relatives % 10000000) / 1000000),',
    replace: '    brother: Math.floor((relatives % 100000000) / 1000000),',
    tests: ['event-execution'],
    must_mention: '亲属构成四个位分别提取姐、兄、妹、弟',
  },
  {
    desc: 'M7295 前世学生：漏掉卖淫素质前缀',
    file: 'ere/event/event-banishment-fate.js',
    find: "${has(cid, 'talent', 180) ? '卖淫' : ''}学生`;",
    replace: "${false ? '卖淫' : ''}学生`;",
    tests: ['event-execution'],
    must_mention: '前世末路覆盖全部职业与每路素质开关两侧',
  },
  {
    desc: 'M7296 人类牧场：零台肉便器不再提前返回',
    file: 'ere/page/page-infrastructure.js',
    find: `  if (count === 0) {
    await era.printAndWait('还没放置过肉便器。');
    return;
  }`,
    replace: `  if (count === 0) {
    await era.printAndWait('还没放置过肉便器。');
  }`,
    tests: ['event-execution'],
    must_mention: '零台肉便器时牧场提示后立即返回',
  },
  {
    desc: 'M7297 人类牧场：俘虏中年与少年说明互换',
    file: 'ere/page/page-infrastructure.js',
    find: '  if (era_flag.ranch_stud === 1) {',
    replace: '  if (era_flag.ranch_stud === 2) {',
    tests: ['event-execution'],
    must_mention: '牧场四种播种者分别显示对应使用者与说明',
  },
  {
    desc: 'M7298 前世农民：兽奸经验门槛从 5 抬到 50',
    file: 'ere/event/event-banishment-fate.js',
    find: "      return `${has(cid, 'talent', 13) ? '种田的' : ''}${EraChara.get(cid).exp.get(56) >= 5 ? '兽奸的' : ''}${man ? '农民' : '农妇'}`;",
    replace:
      "      return `${has(cid, 'talent', 13) ? '种田的' : ''}${EraChara.get(cid).exp.get(56) >= 50 ? '兽奸的' : ''}${man ? '农民' : '农妇'}`;",
    tests: ['event-execution'],
    must_mention: '前世末路覆盖全部职业与每路素质开关两侧',
  },
  {
    desc: 'M7299 普通流放：漏判恶魔尾巴',
    file: 'ere/event/event-banishment.js',
    find: '[244, 245, 246, 247].some',
    replace: '[244, 245, 246].some',
    tests: ['event-execution'],
    must_mention: '普通流放末路覆盖完整优先链与嵌套开关',
  },
  {
    desc: 'M7300 普通流放：肉便器总门失效',
    file: 'ere/event/event-banishment.js',
    find: `  if (has(cid, 'talent', 204)) {
    await printw(`,
    replace: `  if (true) {
    await printw(`,
    tests: ['event-execution'],
    must_mention: '普通流放末路覆盖完整优先链与嵌套开关',
  },
  {
    desc: 'M7301 普通流放：漏判看轻贞操的滥交女优',
    file: 'ere/event/event-banishment.js',
    find: '[75, 76, 31].some',
    replace: '[75, 76].some',
    tests: ['event-execution'],
    must_mention: '普通流放末路覆盖完整优先链与嵌套开关',
  },
  {
    desc: 'M7302 普通流放：巨根扶她错判为短小',
    file: 'ere/event/event-banishment.js',
    find: "    if (has(cid, 'talent', 121) && EraChara.get(cid).talent.get(318) === 1) {",
    replace:
      "    if (has(cid, 'talent', 121) && EraChara.get(cid).talent.get(318) === 2) {",
    tests: ['event-execution'],
    must_mention: '普通流放末路覆盖完整优先链与嵌套开关',
  },
  {
    desc: 'M7303 普通流放：男性也进入阴蒂肥大分支',
    file: 'ere/event/event-banishment.js',
    find: "      !has(cid, 'talent', 122)",
    replace: '      true',
    tests: ['event-execution'],
    must_mention: '普通流放末路覆盖完整优先链与嵌套开关',
  },
  {
    desc: 'M7304 普通流放：药物上瘾分支被跳过',
    file: 'ere/event/event-banishment.js',
    find: "  if (has(cid, 'talent', 46)) {",
    replace: '  if (false) {',
    tests: ['event-execution'],
    must_mention: '普通流放末路覆盖完整优先链与嵌套开关',
  },
  {
    desc: 'M7305 普通流放：原贵族前世错判编号',
    file: 'ere/event/event-banishment.js',
    find: '  if (EraChara.get(cid).talent.get(315) === 8) {',
    replace: '  if (EraChara.get(cid).talent.get(315) === 9) {',
    tests: ['event-execution'],
    must_mention: '普通流放末路覆盖完整优先链与嵌套开关',
  },
  {
    desc: 'M7306 普通流放：家庭喜好错判编号',
    file: 'ere/event/event-banishment.js',
    find: '  if (EraChara.get(cid).talent.get(317) === 8) {',
    replace: '  if (EraChara.get(cid).talent.get(317) === 9) {',
    tests: ['event-execution'],
    must_mention: '普通流放末路覆盖完整优先链与嵌套开关',
  },
  {
    desc: 'M7307 回归前世：学生援交叙述被跳过',
    file: 'ere/event/event-banishment.js',
    find: "      if (has(cid, 'talent', 180))\n        await printw(`放学后，${name}靠援交挣钱养活自己。`);",
    replace:
      '      if (false)\n        await printw(`放学后，${name}靠援交挣钱养活自己。`);',
    tests: ['event-execution'],
    must_mention: '回归前世叙述覆盖全部职业与可选句开关',
  },
  {
    desc: 'M7308 回归前世：农民兽奸经验门槛从 5 抬到 50',
    file: 'ere/event/event-banishment.js',
    find: '      if (EraChara.get(cid).exp.get(56) >= 5)\n        await printw(\n          `似乎${name}无法忘却那些交尾的经验，他们家农耕用的家畜似乎都很活跃呢……`,',
    replace:
      '      if (EraChara.get(cid).exp.get(56) >= 50)\n        await printw(\n          `似乎${name}无法忘却那些交尾的经验，他们家农耕用的家畜似乎都很活跃呢……`,',
    tests: ['event-execution'],
    must_mention: '回归前世叙述覆盖全部职业与可选句开关',
  },
  {
    desc: 'M7309 回归前世：预言者错落入占卜师分支',
    file: 'ere/event/event-banishment.js',
    find: '    case 12:\n    case 13:',
    replace: '    case 12:\n    case 99:',
    tests: ['event-execution'],
    must_mention: '回归前世叙述覆盖全部职业与可选句开关',
  },
  {
    desc: 'M7310 动物末路：马分支条件错位',
    file: 'ere/event/event-banishment.js',
    find: '  if (rand_n(8) === 0) selected = animals[0];',
    replace: '  if (rand_n(8) === 1) selected = animals[0];',
    tests: ['event-execution'],
    must_mention: '动物末路逐支重掷并覆盖马犬鸟兔羊狐猫',
  },
  {
    desc: 'M7311 动物末路：狐狸分支条件错位',
    file: 'ere/event/event-banishment.js',
    find: '  else if (rand_n(8) === 5) selected = animals[5];',
    replace: '  else if (rand_n(8) === 6) selected = animals[5];',
    tests: ['event-execution'],
    must_mention: '动物末路逐支重掷并覆盖马犬鸟兔羊狐猫',
  },
  {
    desc: 'M7312 动物放生：漏掉失去人类记忆的结句',
    file: 'ere/event/event-banishment.js',
    find: '    await era.printAndWait(`${she(cid)}以后不会记得自己曾经是人类了……`);',
    replace: '    // 变异：漏掉失去人类记忆的结句',
    tests: ['event-execution'],
    must_mention: '动物放生保留主角名与失去人类记忆的结句',
  },
  {
    desc: 'M7313 动物放生：把主角名写死成你',
    file: 'ere/event/event-banishment.js',
    find: '    await era.printAndWait(`${chara_name(0)}将已经变成小动物的${name}放逐了。`);',
    replace:
      '    await era.printAndWait(`你将已经变成小动物的${name}放逐了。`);',
    tests: ['event-execution'],
    must_mention: '动物放生保留主角名与失去人类记忆的结句',
  },
  {
    desc: 'M7314 亲属组合：掩码漏掉弟弟位',
    file: 'ere/event/event-banishment.js',
    find: '  const mask = [sister, brother, younger_sister, younger_brother]',
    replace: '  const mask = [sister, brother, younger_sister, younger_sister]',
    tests: ['event-execution'],
    must_mention: '家庭喜好覆盖亲属存在性的十六种组合',
  },
  {
    desc: 'M7315 人类牧场：扶她淫魔说明被跳过',
    file: 'ere/page/page-infrastructure.js',
    find: '  } else if (era_flag.ranch_stud === 3) {',
    replace: '  } else if (era_flag.ranch_stud === 4) {',
    tests: ['event-execution'],
    must_mention: '牧场四种播种者分别显示对应使用者与说明',
  },
  {
    desc: 'M7316 流放演出：失忆支把主角名写死成你',
    file: 'ere/event/event-banishment.js',
    find: '      `被${chara_name(0)}抹去记忆的${name}茫然失措，被放逐了`,',
    replace: '      `被你抹去记忆的${name}茫然失措，被放逐了`,',
    tests: ['event-execution'],
    must_mention: '诅咒、失忆与回归前世均使用实际主角名',
  },
  {
    desc: 'M7317 肉便器后日谈：漏掉原军人分支',
    file: 'ere/event/event-banishment.js',
    find: '      } else if (former === 19) {',
    replace: '      } else if (former === 99) {',
    tests: ['event-execution'],
    must_mention: '肉便器录像后日谈覆盖全部前世分支与优先级',
  },
  {
    desc: 'M7318 前世盗贼：漏判讨厌男人素质',
    file: 'ere/event/event-banishment-fate.js',
    find: "has(cid, 'talent', 81) || has(cid, 'talent', 82)",
    replace: "has(cid, 'talent', 81)",
    tests: ['event-execution'],
    must_mention: '前世末路覆盖全部职业与每路素质开关两侧',
  },
  {
    desc: 'M7319 前世奴隶：漏判慈爱素质',
    file: 'ere/event/event-banishment-fate.js',
    find: "return `${has(cid, 'talent', 143) || has(cid, 'talent', 13) ? '少年专用的' : ''}奴隶`;",
    replace: "return `${has(cid, 'talent', 13) ? '少年专用的' : ''}奴隶`;",
    tests: ['event-execution'],
    must_mention: '前世末路覆盖全部职业与每路素质开关两侧',
  },
  {
    desc: 'M7320 普通流放：唱歌喜好错判编号',
    file: 'ere/event/event-banishment.js',
    find: '  if (favorite === 3) {',
    replace: '  if (favorite === 2) {',
    tests: ['event-execution'],
    must_mention: '普通流放末路覆盖完整优先链与嵌套开关',
  },
  {
    desc: 'M7321 普通流放：原贫民保底处理错判编号',
    file: 'ere/event/event-banishment.js',
    find: '  if (former === 9) {',
    replace: '  if (former === 8) {',
    tests: ['event-execution'],
    must_mention: '普通流放末路覆盖完整优先链与嵌套开关',
  },
  {
    desc: 'M7322 回归前世：主妇兽奸经验门槛从 5 抬到 50',
    file: 'ere/event/event-banishment.js',
    find: '      if (EraChara.get(cid).exp.get(56) >= 5)\n        await printw(\n          `${name}最近新买了一只宠物犬。',
    replace:
      '      if (EraChara.get(cid).exp.get(56) >= 50)\n        await printw(\n          `${name}最近新买了一只宠物犬。',
    tests: ['event-execution'],
    must_mention: '回归前世叙述覆盖全部职业与可选句开关',
  },
  {
    desc: 'M7323 流放亲属：姐姐位多取一个十进制位',
    file: 'ere/event/event-banishment-fate.js',
    find: '    sister: Math.floor((relatives % 1000000) / 100000),',
    replace: '    sister: Math.floor((relatives % 10000000) / 100000),',
    tests: ['event-execution'],
    must_mention: '亲属构成四个位分别提取姐、兄、妹、弟',
  },
  {
    desc: 'M7324 流放亲属：妹妹位多取一个十进制位',
    file: 'ere/event/event-banishment-fate.js',
    find: '    younger_sister: Math.floor((relatives % 100000000) / 10000000),',
    replace:
      '    younger_sister: Math.floor((relatives % 1000000000) / 10000000),',
    tests: ['event-execution'],
    must_mention: '亲属构成四个位分别提取姐、兄、妹、弟',
  },
  {
    desc: 'M7325 流放亲属：弟弟位少取一个十进制位',
    file: 'ere/event/event-banishment-fate.js',
    find: '    younger_brother: Math.floor((relatives % 1000000000) / 100000000),',
    replace:
      '    younger_brother: Math.floor((relatives % 100000000) / 100000000),',
    tests: ['event-execution'],
    must_mention: '亲属构成四个位分别提取姐、兄、妹、弟',
  },
  {
    desc: 'M7326 原贵族普通末路：漏掉姐妹同时存在分支',
    file: 'ere/event/event-banishment.js',
    find: '${bits.sister && bits.younger_sister ?',
    replace: '${false ?',
    tests: ['event-execution'],
    must_mention: '原贵族普通末路区分无姐妹、姐姐、妹妹和姐妹',
  },
  {
    desc: 'M7327 肉便器后日谈：恋人分支不再优先',
    file: 'ere/event/event-banishment.js',
    find: '      if ([4, 11].includes(favorite)) {',
    replace: '      if (false) {',
    tests: ['event-execution'],
    must_mention: '肉便器录像后日谈覆盖全部前世分支与优先级',
  },
  {
    desc: 'M7328 动物放生：封印演出把主角名写死成你',
    file: 'ere/event/event-banishment.js',
    find: `  } else if (result === 3) {
    await era.printAndWait(
      \`\${name}所有的力量都在被\${chara_name(0)}打上烙印的那一瞬间封印了，\`,
    );`,
    replace: `  } else if (result === 3) {
    await era.printAndWait(
      \`\${name}所有的力量都在被你打上烙印的那一瞬间封印了，\`,
    );`,
    tests: ['event-execution'],
    must_mention: '动物放生保留主角名与失去人类记忆的结句',
  },
  {
    desc: 'M7329 动物末路：变形演出把主角名写死成你',
    file: 'ere/event/event-banishment.js',
    find: '    `随后${chara_name(0)}将${she(cid)}变成了${selected[0]}的样子。`,',
    replace: '    `随后你将${she(cid)}变成了${selected[0]}的样子。`,',
    tests: ['event-execution'],
    must_mention: '动物放生保留主角名与失去人类记忆的结句',
  },
  {
    desc: 'M7330 流放口上：取消（100）不返回 -1（批量处刑不重启界面）',
    file: 'ere/event/event-banishment.js',
    find: '  if (result === 100) {\n    return -1;\n  }',
    replace: '  if (result === 100) {\n    return 0;\n  }',
    tests: ['event-execution'],
    must_mention: '100 以 -1 回传取消信号',
  },
  {
    desc: 'M7331 录像书架：零影像时不再提前返回',
    file: 'ere/page/page-infrastructure.js',
    find: '  if (stored_slots === 0) {',
    replace: '  if (false) {',
    tests: ['event-execution'],
    must_mention: '录像架零影像早退，有影像时进入列表',
  },
  // —— #403（N19）五个处刑入口的调用点实参位置（M8977-M8983，验收返工）——
  // 验收反馈实测：入口族内部收对参数，调用点把第二三实参对调一样是玩家侧
  // 失声（execution / public-execution 两处当时全绿）。每条都对着入口的
  // 实参契约 (cid, 处分编号, 随机源) 打一枪。
  {
    desc: 'M8977 处刑口上入口实参错位（cid ↔ 处分编号）',
    file: 'ere/event/event-execution.js',
    find: '  await exucution_koujo(cid, result);',
    replace: '  await exucution_koujo(result, result);',
    tests: ['event-execution'],
    must_mention: '入口实参位置',
  },
  {
    desc: 'M8978 处刑口上入口实参丢失（处分编号恒 0）',
    file: 'ere/event/event-execution.js',
    find: '  await exucution_koujo(cid, result);',
    replace: '  await exucution_koujo(cid, 0);',
    tests: ['event-execution'],
    must_mention: '入口实参位置',
  },
  {
    desc: 'M8979 公开处刑口上入口实参错位（cid ↔ 处分编号）',
    file: 'ere/event/event-public-execution.js',
    find: '  await public_exucution_koujo(cid, result);',
    replace: '  await public_exucution_koujo(result, result);',
    tests: ['event-execution'],
    must_mention: '入口实参位置',
  },
  {
    desc: 'M8980 公开处刑口上入口实参丢失（处分编号恒 0）',
    file: 'ere/event/event-public-execution.js',
    find: '  await public_exucution_koujo(cid, result);',
    replace: '  await public_exucution_koujo(cid, 0);',
    tests: ['event-execution'],
    must_mention: '入口实参位置',
  },
  {
    desc: 'M8981 博物馆口上入口实参错位（角色号 ↔ 展品编号）',
    file: 'ere/event/event-museum.js',
    find: '  await museum_koujo(a, result);',
    replace: '  await museum_koujo(result, result);',
    tests: ['event-museum'],
    must_mention: '口上收到展品编号',
  },
  {
    desc: 'M8982 流放口上入口实参错位（角色号 ↔ 处分编号）',
    file: 'ere/event/event-banishment.js',
    find: '  await banishment_koujo(cid, result);',
    replace: '  await banishment_koujo(result, result);',
    tests: ['event-execution'],
    must_mention: 'K1 以上口上处理器接收处分编号',
  },
  {
    desc: 'M8983 猎奇口上入口实参丢失（处分编号恒 0）',
    file: 'ere/event/event-grotesque.js',
    find: '  await grotesque_koujo(cid, result);',
    replace: '  await grotesque_koujo(cid, 0);',
    tests: ['event-execution'],
    must_mention: '口上收到处分方式编号',
  },
  // —— #543（S2）批量处刑与自动处刑（M11340–M11399）——
  {
    desc: 'M11340 收藏剃除扫描：示众台角色不再跳过',
    file: 'ere/event/event-execution-batch.js',
    find: '        if (EraChara.get(cid).cflag.get(1) === 8) continue;',
    replace: '        if (false) continue;',
    tests: ['event-execution-batch'],
    must_mention: '复选标签：按钮切换 777 位，收藏目标被自动剃除并重启界面',
  },
  {
    desc: 'M11341 批量处刑列表：每页窗口上界多一位',
    file: 'ere/event/event-execution-batch.js',
    find: '      position > (no_page + 1) * NUM_PAGE',
    replace: '      position > (no_page + 1) * NUM_PAGE + 1',
    tests: ['event-execution-batch'],
    must_mention: '翻页：[2000]/[2001] 的页首/页尾检查（NUM_PAGE = 25）',
  },
  {
    desc: 'M11342 批量处刑列表：状态 7（苗床）不再列出',
    file: 'ere/event/event-execution-batch.js',
    find: '    (state === 0 || state === 7) &&',
    replace: '    state === 0 &&',
    tests: ['event-execution-batch'],
    must_mention: '列表显示条件：状态、EX 素质与 EX_FLAG:9000 位 1 的七种组合',
  },
  {
    desc: 'M11343 批量处刑列表：EX_FLAG:9000 位号取成位 2',
    file: 'ere/event/event-execution-batch.js',
    find: '      (EraChara.get(cid).ex_talent.get(2) &&\n        (era_exflag.mod_switch_bits & 2) !== 0))',
    replace:
      '      (EraChara.get(cid).ex_talent.get(2) &&\n        (era_exflag.mod_switch_bits & 4) !== 0))',
    tests: ['event-execution-batch'],
    must_mention: '列表显示条件：状态、EX 素质与 EX_FLAG:9000 位 1 的七种组合',
  },
  {
    desc: 'M11344 批量处刑列表：[售] 门槛从 > 0 抬到 > 1',
    file: 'ere/event/event-execution-batch.js',
    find: "  if (EraChara.get(cid).cflag.get(0) > 0 && cid !== 0) row += ' [售]';",
    replace:
      "  if (EraChara.get(cid).cflag.get(0) > 1 && cid !== 0) row += ' [售]';",
    tests: ['event-execution-batch'],
    must_mention: '批量处刑列表：过滤魔王与示众台',
  },
  {
    desc: 'M11345 批量处刑列表：漏 [兵] 标签',
    file: 'ere/event/event-execution-batch.js',
    find: "  if (EraChara.get(cid).talent.get(254)) row += ' [兵]';",
    replace: '  // 变异：漏 [兵] 标签',
    tests: ['event-execution-batch'],
    must_mention: '批量处刑列表：过滤魔王与示众台',
  },
  {
    desc: 'M11346 批量处刑列表：漏【处刑认可】标签',
    file: 'ere/event/event-execution-batch.js',
    find: "  if (EraChara.get(cid).cflag.get(777)) row += ' 【处刑认可】';",
    replace: '  // 变异：漏【处刑认可】标签',
    tests: ['event-execution-batch'],
    must_mention: '批量处刑列表：过滤魔王与示众台',
  },
  {
    desc: 'M11347 sp：漏 EX_TALENT:4',
    file: 'ere/event/event-execution-batch.js',
    find: '    [4, 101, 102, 103, 104].some((id) => EraChara.get(cid).ex_talent.get(id))',
    replace:
      '    [101, 102, 103, 104].some((id) => EraChara.get(cid).ex_talent.get(id))',
    tests: ['event-execution-batch'],
    must_mention: '列表标签：[SP] 覆盖性格素质与 EX 素质两侧',
  },
  {
    desc: 'M11348 提醒行：天数上限从 60 抬到 61',
    file: 'ere/event/event-execution-batch.js',
    find: '        era_flag.day_count < 60 && // DAY',
    replace: '        era_flag.day_count < 61 && // DAY',
    tests: ['event-execution-batch'],
    must_mention: '提醒行边界：DAY 59/60 与展品 19/20 两侧',
  },
  {
    desc: 'M11349 提醒行：【造型王】实绩条件取反',
    file: 'ere/event/event-execution-batch.js',
    find: '        !EraChara.get(0).talent.get(329) // TALENT:MASTER:329【造型王】',
    replace:
      '        EraChara.get(0).talent.get(329) // TALENT:MASTER:329【造型王】',
    tests: ['event-execution-batch'],
    must_mention: '批量处刑列表：【造型王】实绩达成后不再显示提醒行',
  },
  {
    desc: 'M11350 提醒行：展品上限从 20 抬到 21',
    file: 'ere/event/event-execution-batch.js',
    find: '        era_flag.exhibit_count < 20 && // FLAG:84',
    replace: '        era_flag.exhibit_count < 21 && // FLAG:84',
    tests: ['event-execution-batch'],
    must_mention: '提醒行边界：DAY 59/60 与展品 19/20 两侧',
  },
  {
    desc: 'M11351 收藏剃除：剃除后不重启界面',
    file: 'ere/event/event-execution-batch.js',
    find: '\n          EraChara.get(cid).cflag.set(777, 0);\n          continue restart;',
    replace: '          EraChara.get(cid).cflag.set(777, 0);',
    tests: ['event-execution-batch'],
    must_mention: '复选标签：按钮切换 777 位，收藏目标被自动剃除并重启界面',
  },
  {
    desc: 'M11352 收藏剃除：播报丢失收藏提示',
    file: 'ere/event/event-execution-batch.js',
    find: "            '有 [☆]收藏 的目标被选中，自动剃除处刑标签，若要处刑请先取消收藏',",
    replace:
      "            '目标被选中，自动剃除处刑标签，若要处刑请先取消收藏',",
    tests: ['event-execution-batch'],
    must_mention: '复选标签：按钮切换 777 位，收藏目标被自动剃除并重启界面',
  },
  {
    desc: 'M11353 [121] 按钮无条件渲染',
    file: 'ere/event/event-execution-batch.js',
    find: "      if (executable) {\n        era.printButton('选择处刑方式', BATCH_METHOD_KEY); // 有可处刑目标时才显示",
    replace:
      "      if (true) {\n        era.printButton('选择处刑方式', 121); // SIF 可处刑",
    tests: ['event-execution-batch'],
    must_mention: '[121] 选择处刑方式仅在存在可处刑目标时出现',
  },
  // M11354：可处刑的静态语义——#DIM 只在进入函数与
  // JUMP 批量处刑）清零，GOTO 处刑介面 不清，本条目把它改成每轮重算
  {
    desc: 'M11354 可处刑改成每轮重算（静态变量，清标签后 [121] 应仍保留）',
    file: 'ere/event/event-execution-batch.js',
    find: '      const added = era.getAddedCharacters();\n      const charanum = added.length; // CHARANUM',
    replace:
      '      executable = false; // 变异：每轮重算（只在进入函数清零）\n      const added = era.getAddedCharacters();\n      const charanum = added.length; // CHARANUM',
    tests: ['event-execution-batch'],
    must_mention: '[121] 出现两次（标记后一次、取消标记后重绘仍显示一次',
  },
  // M11354 编号空缺：下一页检查的 `<=` → `<` 起初被当作「不可区分」而没立
  // 条目（页宽整数倍处才分得出）。补了 50 人（页宽整数倍）边界用例后，
  // 这条由 M11391 直接打，编号不再占用。

  {
    desc: 'M11355 上一页检查放宽（页首也能退）',
    file: 'ere/event/event-execution-batch.js',
    find: '        if (no_page > 0) no_page -= 1;',
    replace: '        if (no_page >= 0) no_page -= 1;',
    tests: ['event-execution-batch'],
    must_mention: '翻页：[2000]/[2001] 的页首/页尾检查（NUM_PAGE = 25）',
  },
  {
    desc: 'M11356 复选切换：标签位反向',
    file: 'ere/event/event-execution-batch.js',
    find: '        EraChara.get(result).cflag.set(\n          777,\n          EraChara.get(result).cflag.get(777) ? 0 : 1,\n        );',
    replace:
      '        EraChara.get(result).cflag.set(\n          777,\n          EraChara.get(result).cflag.get(777) ? 1 : 0,\n        );',
    tests: ['event-execution-batch'],
    must_mention: '复选标签：按钮切换 777 位',
  },
  {
    desc: 'M11357 [101] 水晶球开关位号错',
    file: 'ere/event/event-execution-batch.js',
    find: '      era_exflag.mod_switch_bits ^= 4; // INVERTBIT EX_FLAG:9000,2',
    replace:
      '      era_exflag.mod_switch_bits ^= 2; // INVERTBIT EX_FLAG:9000,2',
    tests: ['event-execution-batch'],
    must_mention: '[101] 水晶球记录：开关位翻转并重绘方法界面',
  },
  {
    desc: 'M11358 [101] 开关文案反向',
    file: 'ere/event/event-execution-batch.js',
    find: "      `水晶球记录：${(era_exflag.mod_switch_bits & 4) !== 0 ? '开' : '关'}`,",
    replace:
      "      `水晶球记录：${(era_exflag.mod_switch_bits & 4) !== 0 ? '关' : '开'}`,",
    tests: ['event-execution-batch'],
    must_mention: '[101] 水晶球记录：开关位翻转并重绘方法界面',
  },
  {
    desc: 'M11359 士兵化受限段：NO 范围左端右移一位',
    file: 'ere/event/event-execution-batch.js',
    find: '      const unbrainwashable = cid >= 17 && cid <= 40; // INRANGE(NO,17,40)',
    replace:
      '      const unbrainwashable = cid >= 18 && cid <= 40; // INRANGE(NO,17,40)',
    tests: ['event-execution-batch'],
    must_mention: '方法 5 士兵化：战力减半、刻印与称号',
  },
  {
    desc: 'M11360 士兵化受限段：已士兵化条件反向',
    file: 'ere/event/event-execution-batch.js',
    find: '      const soldiered = EraChara.get(cid).talent.get(254) !== 0;',
    replace: '      const soldiered = EraChara.get(cid).talent.get(254) === 0;',
    tests: ['event-execution-batch'],
    must_mention: '方法 5 士兵化：战力减半、刻印与称号',
  },
  {
    desc: 'M11361 肉便器：漏计肉便器数',
    file: 'ere/event/event-execution-batch.js',
    find: '  era_flag.meat_toilet_count += 1; // FLAG:83',
    replace: '  // 变异：漏计肉便器数',
    tests: ['event-execution-batch'],
    must_mention: '方法 4 做成肉便器：计数、威望、录像归档、除名与经验',
  },
  {
    desc: 'M11362 肉便器：漏威望结算',
    file: 'ere/event/event-execution-batch.js',
    find: '  apply_prestige(cid); // EX_FLAG:99',
    replace: '  // 变异：漏威望结算',
    tests: ['event-execution-batch'],
    must_mention: '方法 4 做成肉便器：计数、威望、录像归档、除名与经验',
  },
  {
    desc: 'M11363 肉便器：末路标题写错',
    file: 'ere/event/event-execution-batch.js',
    find: '  const title = `肉便器${name}`;',
    replace: '  const title = `奴隶${name}`;',
    tests: ['event-execution-batch'],
    must_mention: '方法 4 做成肉便器：计数、威望、录像归档、除名与经验',
  },
  {
    desc: 'M11364 肉便器 C 敏感：扶她/男人分支失效',
    file: 'ere/event/event-execution-batch.js',
    find: '    if (\n      EraChara.get(cid).talent.get(121) ||\n      EraChara.get(cid).talent.get(122)\n    ) {',
    replace: '    if (false) {',
    tests: ['event-execution-batch'],
    must_mention: '方法 4 肉便器：素质条件句逐条触发',
  },
  {
    desc: 'M11365 肉便器：经验播报文案回落默认',
    file: 'ere/event/event-execution-batch.js',
    find: '  return dispose_character(cid, {\n    experience_message: (experience) =>\n      `《封印吸收了力量，使你获得了${experience}的经验值！》`,\n  });',
    replace: '  return dispose_character(cid, {});',
    tests: ['event-execution-batch'],
    must_mention: '方法 4 做成肉便器：计数、威望、录像归档、除名与经验',
  },
  {
    desc: 'M11366 士兵化：攻击减半的除数错',
    file: 'ere/event/event-execution-batch.js',
    find: '  EraChara.get(cid).cflag.set(\n    13,\n    Math.trunc(EraChara.get(cid).cflag.get(13) / 2),\n  );',
    replace:
      '  EraChara.get(cid).cflag.set(\n    13,\n    Math.trunc(EraChara.get(cid).cflag.get(13) / 3),\n  );',
    tests: ['event-execution-batch'],
    must_mention: '方法 5 士兵化：战力减半、刻印与称号',
  },
  {
    desc: 'M11367 士兵化：防御漏减半',
    file: 'ere/event/event-execution-batch.js',
    find: '  EraChara.get(cid).cflag.set(\n    14,\n    Math.trunc(EraChara.get(cid).cflag.get(14) / 2),\n  );',
    replace: '  // 变异：防御漏减半',
    tests: ['event-execution-batch'],
    must_mention: '方法 5 士兵化：战力减半、刻印与称号',
  },
  {
    desc: 'M11368 士兵化：称号写错',
    file: 'ere/event/event-execution-batch.js',
    find: '  const title = `魔王傀儡${name}`;',
    replace: '  const title = `魔族公厕${name}`;',
    tests: ['event-execution-batch'],
    must_mention: '方法 5 士兵化：战力减半、刻印与称号',
  },
  {
    desc: 'M11369 固定示众：称号写错',
    file: 'ere/event/event-execution-batch.js',
    find: '  const title = `魔族公厕${name}`;',
    replace: '  const title = `肉便器${name}`;',
    tests: ['event-execution-batch'],
    must_mention: '方法 6 固定示众：状态切 8、公厕称号，不除名',
  },
  {
    desc: 'M11370 释放：没收金不同步 EX_FLAG:4444',
    file: 'ere/event/event-execution-batch.js',
    find: '  era_exflag.legit_money += money; // EX_FLAG:4444',
    replace: '  // 变异：不同步 EX_FLAG:4444',
    tests: ['event-execution-batch'],
    must_mention: '方法 7 释放：没收所持金、复位状态、夹持善恶与好感并清标签',
  },
  {
    desc: 'M11371 释放：善恶值下限错',
    file: 'ere/event/event-execution-batch.js',
    find: '\n  if (EraChara.get(cid).cflag.get(151) < -50)\n    EraChara.get(cid).cflag.set(151, -50);',
    replace:
      '  if (EraChara.get(cid).cflag.get(151) < -50) EraChara.get(cid).cflag.set(151,  -51);',
    tests: ['event-execution-batch'],
    must_mention: '方法 7 释放：没收所持金、复位状态、夹持善恶与好感并清标签',
  },
  {
    desc: 'M11372 释放：好感夹持方向反',
    file: 'ere/event/event-execution-batch.js',
    find: '\n  if (EraChara.get(cid).cflag.get(2) > 20) EraChara.get(cid).cflag.set(2, 20);',
    replace:
      '  if (EraChara.get(cid).cflag.get(2) < 20) EraChara.get(cid).cflag.set(2,  20);',
    tests: ['event-execution-batch'],
    must_mention: '方法 7 释放：没收所持金、复位状态、夹持善恶与好感并清标签',
  },
  {
    desc: 'M11373 释放：侵入阶层复位值错',
    file: 'ere/event/event-execution-batch.js',
    find: '\n  EraChara.get(cid).cflag.set(501, 1);',
    replace: '  EraChara.get(cid).cflag.set(501,  2);',
    tests: ['event-execution-batch'],
    must_mention: '方法 7 释放：没收所持金、复位状态、夹持善恶与好感并清标签',
  },
  {
    desc: 'M11374 释放：漏清所持金',
    file: 'ere/event/event-execution-batch.js',
    find: '\n  EraChara.get(cid).cflag.set(580, 0);',
    replace: '  // 变异：漏清所持金',
    tests: ['event-execution-batch'],
    must_mention: '方法 7 释放：没收所持金、复位状态、夹持善恶与好感并清标签',
  },
  {
    desc: 'M11375 处刑分发：传给口上的处分方式编号丢失（恒 0）',
    file: 'ere/event/event-execution-batch.js',
    find: '  await exucution_koujo(cid, method); // TRYCALLFORM EXUCUTION_KOUJO_K{N}',
    replace: '  await exucution_koujo(cid, 0); // 变异：处分方式编号丢失',
    tests: ['event-execution-batch'],
    must_mention: '口上收到输入的方法编号，经实参而不是 tflag',
  },
  {
    desc: 'M11376 处分分发：公开处刑开场播报写错',
    file: 'ere/event/event-execution-batch.js',
    find: '    era.print(`${chara_name(0)}把${name}公开处刑了。`);',
    replace: '    era.print(`${name}被公开处刑了。`);',
    tests: ['event-execution-batch'],
    must_mention: '方法 1/2/3 分发：公开处刑 / 博物馆 / 猎奇处刑各自完成处置',
  },
  {
    desc: 'M11377 自动处刑：顺从门槛从 2 抬到 3',
    file: 'ere/event/event-execution-batch.js',
    find: '        EraChara.get(cid).abl.get(10) < 2 &&',
    replace: '        EraChara.get(cid).abl.get(10) < 3 &&',
    tests: ['event-execution-batch'],
    must_mention: '自動處刑：新人×顺从×收藏三岔',
  },
  {
    desc: 'M11378 自动处刑：收藏豁免失效',
    file: 'ere/event/event-execution-batch.js',
    find: '      if (\n        EraChara.get(cid).cflag.get(506) === 1 &&\n        EraChara.get(cid).abl.get(10) < 2 &&\n        !EraChara.get(cid).cflag.get(700)\n      ) {',
    replace: '      if (true) {',
    tests: ['event-execution-batch'],
    must_mention: '自動處刑：新人×顺从×收藏三岔',
  },
  {
    desc: 'M11379 自动处刑：漏求饶播报的第二句',
    file: 'ere/event/event-execution-batch.js',
    find: '        await era.printAndWait(`摇尾乞怜的${name}，暂且被免除处刑了`);',
    replace: '        // 变异：漏求饶播报的第二句',
    tests: ['event-execution-batch'],
    must_mention: '自動處刑：新人×顺从×收藏三岔',
  },
  {
    desc: 'M11380 自動處刑1：漏 NAME_RESET',
    file: 'ere/event/event-execution-batch.js',
    find: '    reset_names: true, // CALL NAME_RESET',
    replace: '    reset_names: false, // CALL NAME_RESET',
    tests: ['event-execution-batch'],
    must_mention: '自動處刑1：装备回收、除名、威望、勋章与经验、称呼重建',
  },
  {
    desc: 'M11381 自動處刑1：漏勋章结算',
    file: 'ere/event/event-execution-batch.js',
    find: '    medal: true, // 勋章三行播报 + EXP:0:81',
    replace: '    medal: false, // 勋章三行播报 + EXP:0:81',
    tests: ['event-execution-batch'],
    must_mention: '自動處刑1：装备回收、除名、威望、勋章与经验、称呼重建',
  },
  {
    desc: 'M11382 自動處刑1：漏装备回收',
    file: 'ere/event/event-execution-batch.js',
    find: '  release_equipment(cid); // 武装/装饰回收',
    replace: '  // 变异：漏装备回收',
    tests: ['event-execution-batch'],
    must_mention: '自動處刑1：装备回收、除名、威望、勋章与经验、称呼重建',
  },
  {
    desc: 'M11383 主菜单 [103]：退回存根占位',
    file: 'ere/page/page-main-menu.js',
    find: '    run: () => batch_execution(),',
    replace: `    run: async () => {
      era.print('（批量处刑不在移植范围。）');
      await era.waitAnyKey(); // 变异：退回提示
    },`,
    tests: ['event-execution-batch'],
    must_mention: '主菜单 [103]：usershop 接通批量处刑真身',
  },
  {
    desc: 'M11384 回合结算：自动处刑开关位取错',
    file: 'ere/system/turnend-settle.js',
    find: '  if ((era_flag.game_settings || 0) & SETTING_MASK.HERO_AUTO_EXECUTION) {',
    replace: '  if ((era_flag.game_settings || 0) & SETTING_MASK.PREGNANCY) {',
    tests: ['event-execution-batch'],
    must_mention:
      'EVENTTURNEND 接入：FLAG:5 位 3 开启时洗脑陷落的勇者被自动处刑',
  },
  {
    desc: 'M11385 回合结算：漏调自动处刑',
    file: 'ere/system/turnend-settle.js',
    find: '    await auto_execution();',
    replace: '    // 变异：漏自动处刑',
    tests: ['event-execution-batch'],
    must_mention:
      'EVENTTURNEND 接入：FLAG:5 位 3 开启时洗脑陷落的勇者被自动处刑',
  },
  // 以下两条由交付前的十个独立探针补出（示众三分支文案、方法界面八个方式
  // 文案原先没有断言，探针 P2/P10 漏网后补测试再立条目）
  {
    desc: 'M11386 固定示众：崩坏分支被跳过（文案回落到缺省支）',
    file: 'ere/event/event-execution-batch.js',
    find: '  if (EraChara.get(cid).talent.get(9) === 1) {',
    replace: '  if (false) {',
    tests: ['event-execution-batch'],
    must_mention: '示众文案分支：被玩坏了的奴隶',
  },
  {
    desc: 'M11387 方法界面：处刑方式文案写错',
    file: 'ere/event/event-execution-batch.js',
    find: "      '博物馆展品',",
    replace: "      '博物馆藏品',",
    tests: ['event-execution-batch'],
    must_mention: '八个处刑方式按钮的编号（CASE 0 TO 7）与文案逐条对齐',
  },
  // 以下五条由只读审查的修正补出：NO_PAGE 的静态变量语义（#543 首版按
  // 「JUMP 重入即复位」实现，与技能指南「静态变量」节相反）、导航按钮文案、
  // 下一页检查的页宽整数倍边界、家族归档分支——原先都没有断言或条目。
  {
    desc: 'M11388 批量处刑：每次进入处刑都把页号复位（静态变量被当局部变量）',
    file: 'ere/event/event-execution-batch.js',
    find: 'async function batch_execution(rand_n = default_rand) {\n  restart: for (;;) {',
    replace:
      'async function batch_execution(rand_n = default_rand) {\n  no_page = 0;\n  restart: for (;;) {',
    tests: ['event-execution-batch'],
    must_mention: '再次进入处刑保留上次的页（静态变量）',
  },
  {
    desc: 'M11389 批量处刑：重启（JUMP 批量处刑）时把页号复位',
    file: 'ere/event/event-execution-batch.js',
    find: '    let executable = false; // 可处刑 = 0\n    screen: for (;;) {',
    replace:
      '    let executable = false; // 可处刑 = 0\n    no_page = 0;\n    screen: for (;;) {',
    tests: ['event-execution-batch'],
    must_mention: '重启（取消流放）后仍在第 2 页',
  },
  {
    desc: 'M11390 批量处刑：页导航按钮文案写错',
    file: 'ere/event/event-execution-batch.js',
    find: "          [BATCH_END_KEY, '结束处刑'], // 原文「結束处刑」",
    replace: "          [1999, '终止处刑'], // 原文「結束处刑」",
    tests: ['event-execution-batch'],
    must_mention: '[1999] 的按钮文案',
  },
  {
    desc: 'M11391 批量处刑：下一页检查放宽（<= 改 <，页宽整数倍处翻不动页）',
    file: 'ere/event/event-execution-batch.js',
    find: '        if ((no_page + 1) * NUM_PAGE <= charanum) no_page += 1;',
    replace: '        if ((no_page + 1) * NUM_PAGE < charanum) no_page += 1;',
    tests: ['event-execution-batch'],
    must_mention: '页宽整数倍（50 人）时 [2001] 翻到空页（<= 条件）',
  },
  {
    desc: 'M11392 肉便器：漏写家族档（CSTR:(FAMILY:2):5）',
    file: 'ere/event/event-execution-batch.js',
    find: '  if (family_id >= 0) EraChara.get(family_id).cstr.set(5, title);',
    replace: '  // 变异：漏写家族档',
    tests: ['event-execution-batch'],
    must_mention: '家族档归档（CSTR:(FAMILY:2):5）',
  },
  // 以下六条由第 1 轮验收的逐行对照补出（列表行的 LV 冒号、等待行为、
  // CUSTOMDRAWLINE 线、普通 DRAWLINE 的线型、
  // [121] 后的空行数）
  {
    desc: 'M11393 列表行：LV 后的冒号丢失（既有写法是 LV:）',
    file: 'ere/event/event-execution-batch.js',
    find: ' LV:${EraChara.get(cid).cflag.get(9)}`;',
    replace: ' LV${EraChara.get(cid).cflag.get(9)}`;',
    tests: ['event-execution-batch'],
    must_mention:
      '等级前缀是「LV:」——page-select-target 没有冒号是它自己原文如此',
  },
  {
    desc: 'M11396 名单屏：把 CUSTOMDRAWLINE 线画回顶部（画完即被 CLEARLINE 清掉）',
    file: 'ere/event/event-execution-batch.js',
    find: '      // CUSTOMDRAWLINE 画的那条线立刻被 CLEARLINE 清掉，不镜像\n      if (',
    replace: '      era.drawLine({ isSolid: true });\n      if (',
    tests: ['event-execution-batch'],
    must_mention: '顶部不再多画 CUSTOMDRAWLINE 线',
  },
  {
    desc: 'M11397 名单屏：普通 DRAWLINE 画成实线（isSolid 只对 CUSTOMDRAWLINE 那一类）',
    file: 'ere/event/event-execution-batch.js',
    find: '      era.drawLine();\n',
    replace: '      era.drawLine({ isSolid: true });\n',
    tests: ['event-execution-batch'],
    must_mention: '普通 DRAWLINE 用默认线型',
  },
  {
    desc: 'M11398 名单屏：[121] 显示时多画一个空行（PRINTLC 不换行，按钮后只该有一个）',
    file: 'ere/event/event-execution-batch.js',
    find: "        era.printButton('选择处刑方式', BATCH_METHOD_KEY); // 有可处刑目标时才显示\n        era.println(); // PRINTL\n      } else {",
    replace:
      "        era.printButton('选择处刑方式', BATCH_METHOD_KEY); // 有可处刑目标时才显示\n        era.println(); // PRINTL\n        era.println(); // 变异：多一个空行\n      } else {",
    tests: ['event-execution-batch'],
    must_mention: '[121] 之后只有一个空行，再下一条是 [2000] 上一页',
  },
  // M11399：可处刑的复位——初值不回到 0（模块级时代的「漏复位」形式）；
  // 局部声明让「整行删掉」变成 ReferenceError，可用等价的「初值不复位」钉住
  {
    desc: 'M11399 可处刑初值不复位（false → true：进入函数/重启后 [121] 仍显示）',
    file: 'ere/event/event-execution-batch.js',
    find: '    let executable = false; // 可处刑 = 0',
    replace: '    let executable = true; // 变异：初值不复位',
    tests: ['event-execution-batch'],
    must_mention: '再次进入时 可处刑 已复位，不再显示 [121]',
  },
  // M11428：剃除收藏目标后的 JUMP 批量处刑 当成 GOTO 处刑介面——ere 里两者
  // 唯一的差别是可处刑复位。编号取自未分配的 M11428（这张工单区间已用满）
  {
    desc: 'M11428 剃除收藏目标后不重启界面（JUMP 当 GOTO：可处刑不复位，[121] 仍显示）',
    file: 'ere/event/event-execution-batch.js',
    find: '\n          EraChara.get(cid).cflag.set(777, 0);\n          continue restart;',
    replace:
      '          EraChara.get(cid).cflag.set(777,  0);\n          continue screen; // 变异：JUMP 当 GOTO',
    tests: ['event-execution-batch'],
    must_mention: 'JUMP 批量处刑 之后 可处刑 已复位，不再显示 [121]',
  },
  // —— #549（S8）自动处刑端到端（M11641 起）——
  {
    desc: 'M11641 自動處刑1：漏「继续处刑」播报（#549 e2e 唯一检查）',
    file: 'ere/event/event-execution-batch.js',
    find: `  await era.printAndWait('继续处刑');`,
    replace: `  // 变异：漏继续处刑播报`,
    tests: ['event-auto-execution-e2e'],
    must_mention: '自動處刑1 的继续播报（与烙印句同源）',
  },
  {
    desc: 'M11642 流放：非 4 号支漏发勋章（#549 e2e 唯一检查）',
    file: 'ere/event/event-banishment.js',
    find: `  if (result !== 4) {`,
    replace: `  if (result === 4) { // 变异：非 4 号漏发勋章`,
    tests: ['event-auto-execution-e2e'],
    must_mention: '流放结算发勋章（BANISHMENT 非 4 号支）',
  },
  // —— #561（与 #560 同票）：处刑归档的槽位/NO 寻址与旧文件的等待次数
  //    （M11782 起）。两处寻址各按自己的标准：SUISEI_STR 的槽位 = 角色在
  //    已加入列表中的位置（archive_slot_of），FLAG:(NO+199) 对后代取来源
  //    模板号（template_no_of）——每一对「按角色 ID 直加」的变异都要红。
  {
    desc: 'M11782 SUISEI_STR 槽位回退成角色 ID',
    file: 'ere/event/event-execution-common.js',
    find: '  return era.getAddedCharacters().indexOf(cid);',
    replace: '  return cid;',
    tests: ['event-execution-batch'],
    must_mention:
      'SUISEI_STR 的槽位 = 角色在已加入列表中的位置（A = 角色下标）',
  },
  // #785 审计返工：原 M11783/M11788/M11790 三条同型条目（mark_hero_removed
  // 直加、各挂一条链）删除——「调用链必须经过共同实现」的架构不变量改由
  // test/chara-removal-scan.test.js 的白名单扫描统一守护，行为面由
  // character-removal / sale-chara 的既有断言钉住
  {
    desc: 'M11784 肉便器归档槽位回退成角色 ID',
    file: 'ere/event/event-execution-batch.js',
    find: '  const title = `肉便器${name}`;\n  if (family_id >= 0) EraChara.get(family_id).cstr.set(5, title);\n  era_tstr.set(30, title);\n  era_videoarchive.set(archive_slot_of(cid), title); // SUISEI_STR:A',
    replace:
      '  const title = `肉便器${name}`;\n  if (family_id >= 0) EraChara.get(family_id).cstr.set(5, title);\n  era_tstr.set(30, title);\n  era_videoarchive.set(cid, title); // 变异：槽位回退成角色 ID',
    tests: ['event-execution-batch'],
    must_mention:
      'SUISEI_STR 的槽位 = 角色在已加入列表中的位置（A = 角色下标）',
  },
  {
    desc: 'M11785 士兵化归档槽位回退成角色 ID',
    file: 'ere/event/event-execution-batch.js',
    find: '  EraChara.get(cid).cstr.set(30, title); // CSTR:30（无下标 = TARGET）\n  era_tstr.set(30, title);\n  era_videoarchive.set(archive_slot_of(cid), title); // SUISEI_STR:A',
    replace:
      '  EraChara.get(cid).cstr.set(30, title); // CSTR:30（无下标 = TARGET）\n  era_tstr.set(30, title);\n  era_videoarchive.set(cid, title); // 变异：槽位回退成角色 ID',
    tests: ['event-execution-batch'],
    test_name: '方法 5 士兵化',
    must_mention: 'SUISEI_STR 槽位 = 角色在已加入列表中的位置（#561）',
  },
  {
    desc: 'M11786 固定示众归档槽位回退成角色 ID',
    file: 'ere/event/event-execution-batch.js',
    find: '  const title = `魔族公厕${name}`;\n  EraChara.get(cid).cstr.set(30, title);\n  era_tstr.set(30, title);\n  era_videoarchive.set(archive_slot_of(cid), title); // SUISEI_STR:A',
    replace:
      '  const title = `魔族公厕${name}`;\n  EraChara.get(cid).cstr.set(30, title);\n  era_tstr.set(30, title);\n  era_videoarchive.set(cid, title); // 变异：槽位回退成角色 ID',
    tests: ['event-execution-batch'],
    test_name: '方法 6 固定示众：状态切 8',
    must_mention: 'SUISEI_STR 槽位 = 角色在已加入列表中的位置（#561）',
  },
  {
    desc: 'M11787 博物馆归档槽位回退成角色 ID',
    file: 'ere/event/event-museum.js',
    find: '  era_videoarchive.set(archive_slot_of(a), archive_title);',
    replace: '  era_videoarchive.set(a, archive_title);',
    tests: ['event-museum'],
    must_mention: 'SUISEI_STR:A 保存展品名与角色名',
  },
  {
    desc: 'M11789 献祭后代时处刑済 FLAG 回退成角色 ID 直加',
    file: 'ere/page/page-chara-info-show.js',
    find: '  era_flag.mark_hero_removed(template_no_of(target_id));',
    replace: '  era_flag.mark_hero_removed(target_id);',
    tests: ['chara-info-show'],
    must_mention: '模板 1 → FLAG:200',
  },
  {
    desc: 'M11791 调教后死亡时处刑済 FLAG 回退成角色 ID 直加',
    file: 'ere/system/train/train-end.js',
    find: '  era_flag.mark_hero_removed(template_no_of(cid));',
    replace: '  era_flag.mark_hero_removed(cid);',
    tests: ['event-end'],
    must_mention: 'FLAG:(NO+199)：后代的 NO 是来源模板号（模板 1 → FLAG:200）',
  },
  // M11792/M11793：删除（#643）——与 M11394/M11395 同款：W/L 等待后缀在夹具
  // 的行为层不可观测，无回归检查。
  // —— #572：处刑与设施菜单的选项按钮化（引擎里点得动）——
  {
    desc: 'M11990 流放五选一退回纯文本行（引擎里点不动，PR #53 通则失效）',
    file: 'ere/event/event-banishment.js',
    find: "  era.printButton('就这样流放掉', 0);",
    replace: "  era.print('[0] 就这样流放掉');",
    tests: ['event-execution'],
    must_mention: '五选一菜单是按钮',
  },
  {
    desc: 'M11991 流放受理集漏掉未显示的 100（rule 收紧到按钮集）',
    file: 'ere/event/event-banishment.js',
    find: "{ rule: '(?:100|[0-4])' }",
    replace: "{ rule: '[0-4]' } // 变异：未显示的 100 被拒",
    tests: ['event-execution'],
    must_mention: '未显示的 100 仍可键入',
  },
  {
    desc: 'M11992 公开处刑三选一退回纯文本行（同上）',
    file: 'ere/event/event-public-execution.js',
    find: "  era.printButton('凌辱刑', 0);",
    replace: "  era.print('[0] 凌辱刑');",
    tests: ['event-execution'],
    must_mention: '三选一菜单是按钮',
  },
  {
    desc: 'M11993 公开处刑受理集漏掉未显示的 100（rule 收紧到按钮集）',
    file: 'ere/event/event-public-execution.js',
    find: "{ rule: '(?:100|[0-2])' }",
    replace: "{ rule: '[0-2]' } // 变异：未显示的 100 被拒",
    tests: ['event-execution'],
    must_mention: '未显示的 100 仍可键入',
  },
  {
    desc: 'M11994 处置菜单退回纯文本行（[0]-[7] 点不动）',
    file: 'ere/event/event-execution.js',
    find: '      era.printButton(label, index);\n    }',
    replace: "      era.print('[' + index + '] ' + label); // 变异\n    }",
    tests: ['event-execution'],
    must_mention: '处置菜单',
  },
  {
    // #710：候选人轮整轮按钮化（行 + 返回都是按钮），原「只给返回打按钮会
    // 把候选人编号锁死」的检查随之调转方向——现在检查「返回退回纯文本」
    // 与「候选人行退回纯文本」两侧。
    desc: 'M14251 候选人轮的 [100] 返回退回纯文本（回到只按钮化行的半套写法）',
    file: 'ere/event/event-execution.js',
    find: "    era.printButton('返回', EXECUTION_STOP_KEY);\n    const selected = await era.input();",
    replace:
      "    era.print('[100] 返回'); // 变异：返回退回纯文本\n    const selected = await era.input();",
    tests: ['event-execution'],
    must_mention: '候选人轮的 [100] 返回也是按钮',
  },
  {
    desc: 'M14250 候选人行退回纯文本（行号即输入值，点不动）',
    file: 'ere/event/event-execution.js',
    find: '    era.printButton(line, index);',
    replace: `    if (index === 0) {
      era.print('[' + index + '] ' + line); // 变异：第 0 行退回纯文本
    } else {
      era.printButton(line, index);
    }`,
    tests: ['event-execution'],
    must_mention: '候选人行是按钮、编号由 showAcc 拼；正文含名字与等级',
  },
  {
    desc: 'M14249 猎奇处刑菜单的七枚选项退回纯文本行',
    file: 'ere/event/event-grotesque.js',
    find: '  ].forEach((label, index) => era.printButton(label, index));',
    replace:
      '  ].forEach((label, index) => era.print(`[${index}] ${label}`)); // 变异：纯文本',
    tests: ['event-execution'],
    must_mention: '七枚选项是按钮',
  },
  {
    desc: 'M11996 设施主菜单退回纯文本行（展品行点不动）',
    file: 'ere/page/page-infrastructure.js',
    find: "  era.printButton('看看全部展品的样子', ALL_EXHIBITS_KEY);",
    replace: "  era.print('[50] 看看全部展品的样子'); // 变异",
    tests: ['event-execution'],
    must_mention: '设施菜单',
  },
  {
    desc: 'M11997 播种者四选退回纯文本行（四个编号点不动）',
    file: 'ere/page/page-infrastructure.js',
    find: "      era.printButton('俘虏的中年', 1);",
    replace: "      era.print('[1] 俘虏的中年'); // 变异",
    tests: ['event-execution'],
    must_mention: '设施菜单',
  },
  {
    desc: 'M11998 牧场设定菜单的 [999] 返回退回纯文本行（白名单收成 0/1/2，999 被拒收）',
    file: 'ere/page/page-infrastructure.js',
    find: "    era.printButton('返回', FARM_BACK_KEY);",
    replace: "    era.print('[999] 返回'); // 变异",
    tests: ['event-execution'],
    must_mention: '输入不合法！请输入以下值之一：',
  },
  {
    desc: 'M11999 录像架翻页退回纯文本行（三条 PRINTLC 选项点不动）',
    file: 'ere/page/page-infrastructure.js',
    find: `    print_button_grid(
      [
        [SHELF_PREV_KEY, '- 上一页'], // （\`- \` 是按钮文案自带的前缀，照写）
        [FARM_BACK_KEY, '- 离  开'],
        [SHELF_NEXT_KEY, '- 下一页'],
      ],
      3,
    );`,
    replace:
      "    era.print('[1000] - 上一页  [999] - 离  开  [1001] - 下一页'); // 变异：退回纯文本行",
    tests: ['event-execution'],
    must_mention: '录像架',
  },
  {
    desc: 'M11985 批量处刑的选择处刑方式退回预设 ID 段内的 [150]',
    file: 'ere/event/event-execution-batch.js',
    find: "era.printButton('选择处刑方式', BATCH_METHOD_KEY); // 有可处刑目标时才显示",
    replace: "era.printButton('选择处刑方式', 150); // 有可处刑目标时才显示",
    tests: ['child-id-collision'],
    must_mention: '同一轮里与角色行同屏的固定编号不得等于预设 ID',
  },
  // —— #597：表头那一行的 PRINTL 只结束「请选择处刑对象」那一行 ——
  {
    desc: 'M12121 处刑对象列表的表头之后补回空行（PRINTL 不是空行，只收前一行）',
    file: 'ere/event/event-execution.js',
    find: '    // IF/ELSE 两分支：ELSE 支原本只换行结束「请选择处刑对象」那一行',
    replace:
      '    era.println(); // 变异：照「PRINTL 要再补一条」翻译的旧形式\n    // IF/ELSE 两分支：ELSE 支原本只换行结束「请选择处刑对象」那一行',
    tests: ['event-execution'],
    must_mention: 'ELSE 支（无实绩提示）：表头之后不补空行',
  },
  // —— #597：公开处刑的勋章空行只属于前两支（魂粉碎支只收尾） ——
  {
    desc: 'M12124 魂粉碎支补回空行（把前两支的空行挪回共用尾部＝旧形式）',
    file: 'ere/event/event-public-execution.js',
    find: '\n\n  EraChara.get(0).exp.set(81, EraChara.get(0).exp.get(81) + 1);\n  ',
    replace:
      '  EraChara.get(0).exp.set(81, EraChara.get(0).exp.get(81) + ( 1));\n  era.println(); // 变异：共用尾部补回空行\n',
    tests: ['event-execution'],
    must_mention: '魂粉碎支：这一支不该有空行',
  },
  {
    desc: 'M12125 凌辱致死分支的空行删除（上一行已收尾，空行由它来）',
    file: 'ere/event/event-public-execution.js',
    find: "    // 凌辱致死支的空行：上一行已带等待结束，这里补一个空行（#597）\n    era.println();\n    fate = '凌辱致死';\n",
    replace: "    // 变异：凌辱致死分支的空行删除\n    fate = '凌辱致死';\n",
    tests: ['event-execution'],
    must_mention: '凌辱致死支：勋章播报之前的空行不许删',
  },
  // —— #597 返工：容易被误删的空行（这一批的代表处；同类分组成员见
  //    issue 的返工评论）——
  {
    desc: 'M12126 流放开场的空行删除（开场句已收尾，空行由它来）',
    file: 'ere/event/event-banishment.js',
    find: '  era.println(); // 空行：开场句之后隔一行',
    replace: '  // 变异：流放开场的空行删除',
    tests: ['event-execution'],
    must_mention: '流放开场：这一行之后是真空行（不许删）',
  },
  {
    desc: 'M12127 处置菜单末项之后的空行删除（菜单已收尾，空行由它来）',
    file: 'ere/event/event-execution.js',
    find: '  era.println(); // 空行：处置菜单与 [100]/[101] 按钮隔开',
    replace: '  // 变异：处置菜单末项之后的空行删除',
    tests: ['event-execution'],
    must_mention: '处置菜单末项：这一行之后是真空行（不许删）',
  },
  // —— #748：除名只登记普通勇者标记，不侵入其他玩法 ——
  {
    desc: 'M14700 死亡除名绕过范围检查，写入无关玩法标志',
    file: 'ere/system/train/train-end.js',
    find: '  era_flag.mark_hero_removed(template_no_of(cid));',
    replace: '  era.set(`flag:${template_no_of(cid) + 199}`, 1);',
    tests: ['character-removal'],
    must_mention: '除名：普通勇者保留标记，近卫预设及后代不改其他玩法标志',
  },
  {
    desc: 'M14703 献祭除名绕过范围检查，写入无关玩法标志',
    file: 'ere/page/page-chara-info-show.js',
    find: '  era_flag.mark_hero_removed(template_no_of(target_id));',
    replace: '  era.set(`flag:${template_no_of(target_id) + 199}`, 1);',
    tests: ['character-removal'],
    must_mention: '除名：普通勇者保留标记，近卫预设及后代不改其他玩法标志',
  },
  {
    desc: 'M14705 除名标记上界放宽到101，侵入迷宫标志',
    file: 'ere/era-utils/era-flag.js',
    find: '  if (template_no >= 1 && template_no <= 100) {',
    replace: '  if (template_no >= 1 && template_no <= 101) {',
    tests: ['character-removal'],
    must_mention: '除名：普通勇者保留标记，近卫预设及后代不改其他玩法标志',
  },
  {
    desc: 'M14706 除名标记下界放宽到0，魔王误登记',
    file: 'ere/era-utils/era-flag.js',
    find: '  if (template_no >= 1 && template_no <= 100) {',
    replace: '  if (template_no >= 0 && template_no <= 100) {',
    tests: ['character-removal'],
    must_mention: '魔王不写除名标记',
  },
  {
    desc: 'M14707 除名标记排除普通勇者1',
    file: 'ere/era-utils/era-flag.js',
    find: '  if (template_no >= 1 && template_no <= 100) {',
    replace: '  if (template_no > 1 && template_no <= 100) {',
    tests: ['character-removal'],
    must_mention: '除名：普通勇者保留标记，近卫预设及后代不改其他玩法标志',
  },
  {
    desc: 'M14708 除名标记排除普通勇者100',
    file: 'ere/era-utils/era-flag.js',
    find: '  if (template_no >= 1 && template_no <= 100) {',
    replace: '  if (template_no >= 1 && template_no < 100) {',
    tests: ['character-removal'],
    must_mention: '除名：普通勇者保留标记，近卫预设及后代不改其他玩法标志',
  },
  // —— #785：除名机械步骤收敛进 chara-removal（出售/处刑/博物馆三处
  // 调用点的登记条目 M14701/M14702/M14704 随源码消失，合并为 M15110）——
  {
    // 与 era-flag.js 的 M14705–M14708 共用同一范围谓词的守卫面；本条的
    // 区分力在「绕过 mark_hero_removed 包装直写 flag」——范围内模板与
    // 原语句等价，只有后代/范围外模板（120000 → 直写 FLAG:400）能区分
    desc: 'M15110 除名登记绕过范围检查，写入无关玩法标志',
    file: 'ere/system/chara-removal.js',
    find: '  era_flag.mark_hero_removed(template_no_of(cid));',
    replace: '  era.set(`flag:${template_no_of(cid) + 199}`, 1);',
    tests: ['chara-removal'],
    must_mention: '后代除名不碰其他玩法标志',
  },
  {
    desc: 'M15111 上次调教对象的判等清空取反，被删者残留、旁观者误清',
    file: 'ere/system/chara-removal.js',
    find: '  if (era_flag.last_train_target === cid) era_flag.last_train_target = -1;',
    replace:
      '  if (era_flag.last_train_target !== cid) era_flag.last_train_target = -1;',
    tests: ['chara-removal'],
    must_mention: '除名：上次调教对象指向被删者时置 -1',
  },
  {
    desc: 'M15112 上次助手的判等清空取反，被删者残留、旁观者误清',
    file: 'ere/system/chara-removal.js',
    find: '  if (era_flag.last_assistant === cid) era_flag.last_assistant = -1;',
    replace:
      '  if (era_flag.last_assistant !== cid) era_flag.last_assistant = -1;',
    tests: ['chara-removal'],
    must_mention: '除名：上次助手指向旁观者时保留',
  },
  {
    desc: 'M15113 TARGET 不再同步为清过的持久指针',
    file: 'ere/system/chara-removal.js',
    find: '  era_flag.target = era_flag.last_train_target;\n',
    replace: '',
    tests: ['chara-removal'],
    must_mention: '除名：TARGET 同步为清过的持久指针',
  },
  {
    desc: 'M15114 ASSI 不再同步为清过的持久指针',
    file: 'ere/system/chara-removal.js',
    find: '  era_flag.assi = era_flag.last_assistant;\n',
    replace: '',
    tests: ['chara-removal'],
    must_mention: '除名：ASSI 同步为清过的持久指针',
  },
  {
    desc: 'M15115 删除后不再重建称呼字串',
    file: 'ere/system/chara-removal.js',
    find: '  if (reset_names) name_reset();\n',
    replace: '',
    tests: ['chara-removal'],
    must_mention: '除名后称呼重建：幸存角色的存档字串刷新为当前称呼',
  },
  {
    desc: 'M15116 reset_names 缺省翻转为不重建',
    file: 'ere/system/chara-removal.js',
    find: 'function remove_character(cid, { reset_names = true } = {}) {',
    replace: 'function remove_character(cid, { reset_names = false } = {}) {',
    tests: ['chara-removal'],
    must_mention: '除名后称呼重建：幸存角色的存档字串刷新为当前称呼',
  },
  {
    desc: 'M15117 漏掉实际删除，被删者仍在已加入列表',
    file: 'ere/system/chara-removal.js',
    find: '  era.removeCharacter(cid);\n',
    replace: '',
    tests: ['chara-removal'],
    must_mention: '除名：被删者移出已加入列表，旁观者与魔王保留',
  },
  {
    desc: 'M15118 漏掉队伍移除，被删者的队伍数据残留',
    file: 'ere/system/chara-removal.js',
    find: '  party_char_del(cid);\n',
    replace: '',
    tests: ['chara-removal'],
    must_mention: '除名：队长本人的队伍标志复位',
  },
  {
    desc: 'M15123 非正角色号的契约校验删除，0 与 -1 静默走完除名',
    file: 'ere/system/chara-removal.js',
    find: '  if (cid <= 0) {\n    throw new TypeError(`除名收到非正角色号: ${cid}`);\n  }\n',
    replace: '',
    tests: ['chara-removal'],
    must_mention: '非正角色号的除名当场炸出',
  },
  // —— #785 审查轮：处刑与博物馆切换到共同除名后，原因特定的奖励仍
  // 须各发一次（不因机械段集中而重复入账）——
  {
    desc: 'M15119 处刑勇者数重复累加',
    file: 'ere/event/event-execution-common.js',
    find: '  era_flag.executed_hero_count += 1;',
    replace: '  era_flag.executed_hero_count += 2;',
    tests: ['event-execution'],
    must_mention: '回收装备、除名角色并结算处刑与勋章经验',
  },
  {
    desc: 'M15120 处刑战斗经验双倍入账',
    file: 'ere/event/event-execution-common.js',
    find: '\n  EraChara.get(0).exp.set(80, EraChara.get(0).exp.get(80) + experience);',
    replace:
      '  EraChara.get(0).exp.set(80, EraChara.get(0).exp.get(80) + ( experience * 2));',
    tests: ['event-execution'],
    must_mention: '回收装备、除名角色并结算处刑与勋章经验',
  },
  {
    desc: 'M15121 处刑勋章经验重复累加',
    file: 'ere/event/event-execution-common.js',
    find: '\n    EraChara.get(0).exp.set(81, EraChara.get(0).exp.get(81) + 1);',
    replace:
      '    EraChara.get(0).exp.set(81, EraChara.get(0).exp.get(81) + ( 2));',
    tests: ['event-execution'],
    must_mention: '回收装备、除名角色并结算处刑与勋章经验',
  },
  {
    desc: 'M15122 博物馆战斗经验双倍入账',
    file: 'ere/event/event-museum.js',
    find: '\n  EraChara.get(0).exp.set(80, EraChara.get(0).exp.get(80) + lv);',
    replace:
      '  EraChara.get(0).exp.set(80, EraChara.get(0).exp.get(80) + ( lv * 2));',
    tests: ['event-museum'],
    must_mention: '等级 4 → (4 + 1) × 50',
  },
  // #794：处刑单选版与批量版的行为差异对照（test/event-execution-variant-diff.test.js）。
  // 每对条目把一版的行为换成另一版的样子——这正是「合并重复实现」会做出的改动，
  // 而差异是有意保留的内容（原作两个源版本各自的保真移植），对照测试必须变红。
  {
    desc: 'M13811 单选版释放分支照批量版没收所持金',
    file: 'ere/event/event-execution.js',
    find: '\n  EraChara.get(cid).cflag.set(2, 20);\n}',
    replace:
      '  era_flag.money += EraChara.get(cid).cflag.get(580);\n  EraChara.get(cid).cflag.set(2,  20);\n}',
    tests: ['event-execution-variant-diff'],
    must_mention: '释放分支的 MONEY',
  },
  {
    desc: 'M13827 单选版释放分支的善恶下限阈值放宽松',
    file: 'ere/event/event-execution.js',
    find: '\n  if (EraChara.get(cid).cflag.get(151) < -50)\n    EraChara.get(cid).cflag.set(151, -50);',
    replace:
      '  if (EraChara.get(cid).cflag.get(151) < -60) EraChara.get(cid).cflag.set(151,  -50);',
    tests: ['event-execution-variant-diff'],
    must_mention: '善恶值下限 -50',
  },
  {
    desc: 'M13812 单选版释放分支的好感度改成夹上限',
    file: 'ere/event/event-execution.js',
    find: '\n  EraChara.get(cid).cflag.set(2, 20);',
    replace:
      '  if (EraChara.get(cid).cflag.get(2) > 20) EraChara.get(cid).cflag.set(2,  20);',
    tests: ['event-execution-variant-diff'],
    must_mention: '好感度 10（低于上限）',
  },
  {
    desc: 'M13813 批量版释放分支不再没收所持金',
    file: 'ere/event/event-execution-batch.js',
    find: '  era_flag.money += money; // MONEY',
    replace: '  void money; // MONEY',
    tests: ['event-execution-variant-diff'],
    must_mention: '释放分支的 MONEY',
  },
  {
    desc: 'M13814 批量版释放分支的好感度改成直接赋 20',
    file: 'ere/event/event-execution-batch.js',
    find: '\n  if (EraChara.get(cid).cflag.get(2) > 20) EraChara.get(cid).cflag.set(2, 20);',
    replace: '  EraChara.get(cid).cflag.set(2,  20);',
    tests: ['event-execution-variant-diff'],
    must_mention: '好感度 10（低于上限）',
  },
  {
    desc: 'M13815 批量版肉便器支不再写录像书架槽位',
    file: 'ere/event/event-execution-batch.js',
    find: '  const title = `肉便器${name}`;\n  if (family_id >= 0) EraChara.get(family_id).cstr.set(5, title);\n  era_tstr.set(30, title);\n  era_videoarchive.set(archive_slot_of(cid), title); // SUISEI_STR:A\n',
    replace:
      '  const title = `肉便器${name}`;\n  if (family_id >= 0) EraChara.get(family_id).cstr.set(5, title);\n  era_tstr.set(30, title);\n',
    tests: ['event-execution-variant-diff'],
    must_mention: '批量版写书架',
  },
  {
    desc: 'M13816 批量版士兵化支不再写录像书架槽位',
    file: 'ere/event/event-execution-batch.js',
    find: '  const title = `魔王傀儡${name}`;\n  EraChara.get(cid).cstr.set(30, title); // CSTR:30（无下标 = TARGET）\n  era_tstr.set(30, title);\n  era_videoarchive.set(archive_slot_of(cid), title); // SUISEI_STR:A\n',
    replace:
      '  const title = `魔王傀儡${name}`;\n  EraChara.get(cid).cstr.set(30, title); // CSTR:30（无下标 = TARGET）\n  era_tstr.set(30, title);\n',
    tests: ['event-execution-variant-diff'],
    must_mention: '批量版写书架',
  },
  {
    desc: 'M13817 批量版固定示众支不再写录像书架槽位',
    file: 'ere/event/event-execution-batch.js',
    find: '  const title = `魔族公厕${name}`;\n  EraChara.get(cid).cstr.set(30, title);\n  era_tstr.set(30, title);\n  era_videoarchive.set(archive_slot_of(cid), title); // SUISEI_STR:A\n',
    replace:
      '  const title = `魔族公厕${name}`;\n  EraChara.get(cid).cstr.set(30, title);\n  era_tstr.set(30, title);\n',
    tests: ['event-execution-variant-diff'],
    must_mention: '批量版写书架',
  },
  {
    desc: 'M13818 单选版固定示众支照批量版写录像书架槽位',
    file: 'ere/event/event-execution.js',
    find: '  const title = `魔族公厕${chara_name(cid)}`;\n  EraChara.get(cid).cstr.set(30, title);\n  era_tstr.set(30, title);\n  video_maturo2(cid);',
    replace:
      '  const title = `魔族公厕${chara_name(cid)}`;\n  EraChara.get(cid).cstr.set(30, title);\n  era_tstr.set(30, title);\n  era.set(`videoarchive:${era.getAddedCharacters().indexOf(cid)}`, title);\n  video_maturo2(cid);',
    tests: ['event-execution-variant-diff'],
    must_mention: '单选版不写书架',
  },
  {
    desc: 'M13819 单选版士兵化支照批量版写录像书架槽位',
    file: 'ere/event/event-execution.js',
    find: '  const title = `魔王傀儡${chara_name(cid)}`;\n  EraChara.get(cid).cstr.set(30, title);\n  era_tstr.set(30, title);\n  video_maturo2(cid);',
    replace:
      '  const title = `魔王傀儡${chara_name(cid)}`;\n  EraChara.get(cid).cstr.set(30, title);\n  era_tstr.set(30, title);\n  era.set(`videoarchive:${era.getAddedCharacters().indexOf(cid)}`, title);\n  video_maturo2(cid);',
    tests: ['event-execution-variant-diff'],
    must_mention: '单选版不写书架',
  },
  {
    desc: 'M13820 单选版肉便器支照批量版写录像书架槽位',
    file: 'ere/event/event-execution.js',
    find: '  const title = `肉便器${name}`;\n  if (family_id >= 0) EraChara.get(family_id).cstr.set(5, title);\n  era_tstr.set(30, title);\n  video_maturo(cid);',
    replace:
      '  const title = `肉便器${name}`;\n  if (family_id >= 0) EraChara.get(family_id).cstr.set(5, title);\n  era_tstr.set(30, title);\n  era.set(`videoarchive:${era.getAddedCharacters().indexOf(cid)}`, title);\n  video_maturo(cid);',
    tests: ['event-execution-variant-diff'],
    must_mention: '单选版不写书架',
  },
  {
    desc: 'M13821 单选版肉便器段照批量版分流扶她文案',
    file: 'ere/event/event-execution.js',
    find: '`${name}的阴蒂又大又肿，一鞭子下去，她就爱液四射，口水横流地绝顶了。`',
    replace:
      '`${name}的阴茎膨胀了起来，一鞭子下去，她就精液四射，口水横流地绝顶了。`',
    tests: ['event-execution-variant-diff'],
    must_mention: '恒走阴蒂文案',
  },
  {
    desc: 'M13822 批量版肉便器段取消扶她/男人分流',
    file: 'ere/event/event-execution-batch.js',
    find: '    if (\n      EraChara.get(cid).talent.get(121) ||\n      EraChara.get(cid).talent.get(122)\n    ) {',
    replace: '    if (false) {',
    tests: ['event-execution-variant-diff'],
    must_mention: '走阴茎文案',
  },
  {
    desc: 'M13823 单选版肉便器段照批量版按素质换人称',
    file: 'ere/event/event-execution.js',
    find: "era.print('被吸收了全部力量的她，身体变成淫靡的肉块了。');",
    replace:
      "era.print(`被吸收了全部力量的${EraChara.get(cid).talent.get(122) ? '他' : '她'}，身体变成淫靡的肉块了。`);",
    tests: ['event-execution-variant-diff'],
    must_mention: '的融合播报人称',
  },
  {
    desc: 'M13824 批量版肉便器段人称改回硬编码「她」',
    file: 'ere/event/event-execution-batch.js',
    find: '被吸收了全部力量的${she(cid)}',
    replace: '被吸收了全部力量的她',
    tests: ['event-execution-variant-diff'],
    must_mention: '的融合播报人称',
  },
  {
    desc: 'M13825 单选版头注删掉对照测试的指向',
    file: 'ere/event/event-execution.js',
    find: 'test/event-execution-variant-diff.test.js 里，不要按「合并重复实现」处理。',
    replace: '对照测试里，不要按「合并重复实现」处理。',
    tests: ['event-execution-variant-diff'],
    must_mention: '头注指向对照测试',
  },
  {
    desc: 'M13826 批量版头注删掉对照测试的指向',
    file: 'ere/event/event-execution-batch.js',
    find: 'test/event-execution-variant-diff.test.js 里并两侧各自断言；差异是',
    replace: '对照测试里并两侧各自断言；差异是',
    tests: ['event-execution-variant-diff'],
    must_mention: '头注指向对照测试',
  },
  // —— #817：批量处刑改为显式传参，不再为借 tflag 开调教窗口 ——
  {
    desc: 'M16000 批量处刑：重新打开调教窗口借 tflag 传参',
    file: 'ere/event/event-execution-batch.js',
    find: 'async function batch_execution(rand_n = default_rand) {\n  restart: for (;;) {',
    replace:
      'async function batch_execution(rand_n = default_rand) {\n  era.beginTrain(0);\n  restart: for (;;) {',
    tests: ['execution-params'],
    must_mention: '处刑会话不再借调教窗口提供 tflag',
    engine: true,
  },
  {
    desc: 'M16001 批量处刑：会话外误调 endTrain',
    file: 'ere/event/event-execution-batch.js',
    find: 'async function batch_execution(rand_n = default_rand) {\n  restart: for (;;) {',
    replace:
      'async function batch_execution(rand_n = default_rand) {\n  era.endTrain();\n  restart: for (;;) {',
    tests: ['execution-params'],
    must_mention: '处刑会话不再借调教窗口提供 tflag',
    engine: true,
  },
  {
    desc: 'M16002 批量处刑：传给口上的处分方式编号错一位',
    file: 'ere/event/event-execution-batch.js',
    find: '  await exucution_koujo(cid, method); // TRYCALLFORM EXUCUTION_KOUJO_K{N}',
    replace: '  await exucution_koujo(cid, method + 1); // 变异：编号错位',
    tests: ['event-execution-batch', 'execution-params'],
    must_mention: '口上收到输入的方法编号，经实参而不是 tflag',
  },
  {
    desc: 'M16003 批量处刑：忽略下游的取消信号（不重启界面）',
    file: 'ere/event/event-execution-batch.js',
    find: '        if (await execute_one(cid, method, rand_n)) return RESTART;',
    replace:
      '        await execute_one(cid, method, rand_n); // 变异：忽略取消',
    tests: ['event-execution-batch'],
    must_mention:
      '方法 0 流放：透传随机源，取消输入让整界面重启（下游返回 -1）',
  },
  {
    desc: 'M16004 单选处刑：处分方式改从 tflag 取（不用实参）',
    file: 'ere/event/event-execution.js',
    find: '      await call_execution_kojo(cid, result);',
    replace:
      "      await call_execution_kojo(cid, era.get('tflag:16') || 0); // 变异：改读 tflag",
    tests: ['execution-params'],
    must_mention: '单选处刑不开调教窗口也能走完 K3 的固定示众',
    engine: true,
  },
  {
    desc: 'M16005 博物馆：传给口上的展品编号恒 0',
    file: 'ere/event/event-museum.js',
    find: '  await museum_koujo(a, result);',
    replace: '  await museum_koujo(a, 0); // 变异：展品编号恒 0',
    tests: ['event-museum', 'execution-params'],
    must_mention: '口上收到展品编号',
  },
  {
    desc: 'M16006 公开处刑：传给口上的处分编号恒 0',
    file: 'ere/event/event-public-execution.js',
    find: '  await public_exucution_koujo(cid, result);',
    replace: '  await public_exucution_koujo(cid, 0); // 变异：处分编号恒 0',
    tests: ['event-execution', 'execution-params'],
    must_mention: '公开处刑口上处理器收到处分方式编号',
  },
  {
    desc: 'M16007 流放：传给口上的处分编号恒 0',
    file: 'ere/event/event-banishment.js',
    find: '  await banishment_koujo(cid, result);',
    replace: '  await banishment_koujo(cid, 0); // 变异：处分编号恒 0',
    tests: ['event-execution', 'execution-params'],
    must_mention: '五个处刑钩子从实参读处分方式',
  },
  {
    desc: 'M16008 猎奇处刑：传给口上的处分编号错一位',
    file: 'ere/event/event-grotesque.js',
    find: '  await grotesque_koujo(cid, result);',
    replace: '  await grotesque_koujo(cid, result + 1); // 变异：编号错位',
    tests: ['event-execution', 'execution-params'],
    must_mention: '五个处刑钩子从实参读处分方式',
  },
  {
    desc: 'M16503 猎奇处刑的受理集漏掉未显示的 100（rule 收紧到按钮集）',
    file: 'ere/event/event-grotesque.js',
    find: "{ rule: '(?:100|[0-6])' }",
    replace: "{ rule: '[0-6]' } // 变异：未显示的 100 被拒",
    tests: ['event-execution'],
    must_mention: '猎奇处刑菜单的越界编号被 rule 拦下',
  },
  {
    desc: 'M16504 处刑对象轮撤销名单即受理集的收紧（重新开放手输编号）',
    file: 'ere/event/event-execution.js',
    find: '    const selected = await era.input();',
    replace:
      '    const selected = await era.input({ useRule: false }); // 变异：手输编号重新放行',
    tests: ['event-execution'],
    must_mention: '处刑对象：2 不是本轮的按钮',
  },
  {
    desc: 'M16605 除名登记退回用角色号当预设号（后代的 FLAG:(NO+199) 全部落空）',
    file: 'ere/system/chara-removal.js',
    find: '  era_flag.mark_hero_removed(template_no_of(cid));',
    replace: '  era_flag.mark_hero_removed(cid);',
    tests: ['chara-template'],
    must_mention: '模板 2 → FLAG:(2+199)',
  },
];
