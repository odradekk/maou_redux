// 变异条目表切片：ere/system/dungeon/（迷宫主循环与队伍编组，#172 H3）。
// 字段与运行方式见 tools/mutation-check.mjs 头注释。desc 里的 M 编号不人工
// 分配，只作引用编号，但全表必须唯一（#295；M117 曾被两票撞号，已改正）
// ——重号由 gate_shape 随 --verify 秒级核对。
/** 本分片条数（门 1）：增删条目必须同步改它，理由见 tools/mutation-check.mjs 头注 */
export const COUNT = 337; // #936 +4（M18450-M18453：防御侧选列——存活判据、三列全空的回落列号、扫描 3 列的边界、第二个调用点是否照选列打）；#991 +2（M18502 肉便器演出读回 178、M18503 近卫当纳入条件） // #935 -2（M16860/M16861 随 legacy 过渡层一起删除） // #852 +2（M17320/M17321：3D 与 2D 两条 ENDING_2 回标题的转场上抛）；#883 +12（M16850-M16861：战斗状态搬成普通对象——列枚举、越界回落、跨列隔离、字段错位、Boss 化门槛、等级缩放、e:1 临时写法复辟） // #883 +12（M16850-M16861：战斗状态搬成普通对象——列枚举、越界回落、跨列隔离、字段错位、Boss 化门槛、等级缩放、e:1 临时写法复辟）；#872 +2（M16500/M16501：怪物改造与怪物玩弄的受理集＝本轮按钮） #724 +2（M14492/M14493：page-dungeon-info2 主屏与部下总览换屏） // #723 +3（M14410-M14412：回主菜单换屏前的段尾等键——回合结算衰减段、尿床播报、巨人婚后结算）；#710 +4（M14239 补回逐层等键、M14255 怪物按钮挪到循环之后、M14240 返回退回纯文本：page-dungeon-info2；M14245：dungeon-battle2 的确认键退回纯文本）；#641 起 -2+1（M6743/M6881 名单复辟检查随存根名单机制移除；+1 M12906 LABO 战斗删除检查）；#651 起 -6+10（M486/M613/M614/M646/M648/M6686 反向变异随缺陷修复删除；+10 M13150-M13159 回归检查）；#597 起 +16（M12100-M12113 与 M12122/M12123：陷阱/2D 地图 // 此前：#936 +4（M18450-M18453：防御侧选列——存活判据、三列全空的回落列号、扫描 3 列的边界、第二个调用点是否照选列打）；#935 -2（M16860/M16861 随 legacy 过渡层一起删除：精英技能改按 chara 域结算，不再有「角色号当列下标」的通路）；#852 +2（M17320/M17321：3D 与 2D 两条 ENDING_2 回标题的转场上抛）；#883 +12（M16850-M16861：战斗状态搬成普通对象——列枚举、越界回落、跨列隔离、字段错位、Boss 化门槛、等级缩放、e:1 临时写法复辟） // #883 +12（M16850-M16861：战斗状态搬成普通对象——列枚举、越界回落、跨列隔离、字段错位、Boss 化门槛、等级缩放、e:1 临时写法复辟）；#872 +2（M16500/M16501：怪物改造与怪物玩弄的受理集＝本轮按钮） #724 +2（M14492/M14493：page-dungeon-info2 主屏与部下总览换屏） // #723 +3（M14410-M14412：回主菜单换屏前的段尾等键——回合结算衰减段、尿床播报、巨人婚后结算）；#710 +4（M14239 补回逐层等键、M14255 怪物按钮挪到循环之后、M14240 返回退回纯文本：page-dungeon-info2；M14245：dungeon-battle2 的确认键退回纯文本）；#641 起 -2+1（M6743/M6881 名单复辟检查随存根名单机制移除；+1 M12906 LABO 战斗删除检查）；#651 起 -6+10（M486/M613/M614/M646/M648/M6686 反向变异随缺陷修复删除；+10 M13150-M13159 回归检查）；#597 起 +16（M12100-M12113 与 M12122/M12123：陷阱/2D 地图/
// 商店街/背叛提问的收尾 PRINTL 不产生空行，休憩演出与税入播报前的真空行不许删，
// 瞬移/催情气体的分条件真空行两个方向都钉住）；#548 起 +4（M11485-M11487：BEDROOM_BATTLE_MALE 真身——
// 男人位判断条件、欲望门槛、睡着分支文案；M11489：挑战分支漏掉函数返回的后半句）；#461 +1（SOURCE_CHECK_AUTO 接入 M9882，号段见 #461 完成报告——原
// M9838 与 #462 撞号后改）；#469 起 +8（M10116-M10123，dungeon.js/dungeon-room.js/
// dungeon-trap.js/dungeon-battle.js 的战役分发器：剧情推进条件、进度
// 计数、全员取消派遣判断条件、三个 FLAG:400 早退检查、MONSTER_LIST 的两处
// whenMissing 骸骨缺省）；#484 起 +3（M10620/M10621 再起点分支的 CFLAG:520
// 写点：门面名与目标值；M10622 体力富余分支的 CFLAG:520 写值，交付前
// 十项区分力抽查的补位项）；#500 起 +13（M10713-M10725，四个 _AUTO 变体的
// 九处调用点接入：退回占位按调用点各一条、调错变体按变体各一条——号段见
// #500 完成报告）；#508 起 +1（M11007，source_check_auto 的 UPCHECK 等价步）

export default [
  {
    desc: 'M375 迷宫接入点·探索分支检查改坏（place 2/3 判定恒假——勇者进不了迷宫）',
    file: 'ere/system/turnend-settle.js',
    find: '    if ((place === 2 || place === 3) && (era_flag.map_2d_mode || 0) === 0) {',
    replace:
      '    if (false && (place === 2 || place === 3) && (era_flag.map_2d_mode || 0) === 0) {',
    tests: ['event-turnend'],
    must_mention: '状态 2 且 FLAG:502 == 0 应走迷宫本体',
  },
  {
    desc: 'M376 迷宫接入点·战役分支检查改坏（CFLAG:1 == 12 判定恒假）',
    file: 'ere/system/turnend-settle.js',
    find: '    weapon_restore(cid); // #174 起真身\n    if (EraChara.get(cid).cflag.get(1) === 12) {',
    replace:
      '    weapon_restore(cid); // #174 起真身\n    if (EraChara.get(cid).cflag.get(1) === 1200) {',
    tests: ['event-turnend'],
    must_mention: '状态 12 恰好一次 DUNGEON',
  },
  {
    desc: 'M377 踏破判定改坏（D:20 >= 100 → >= 147：one×2 = 146 恒不踏破）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '  if (ctx.walk20 >= 100) {',
    replace: '  if (ctx.walk20 >= 147) {',
    tests: ['dungeon-main'],
    must_mention: '八次踏破后到达第 9 层',
  },
  {
    desc: 'M378 ending_2 接入条件取反（TALENT:122 == 0 → != 0：真勇者反而不进结局）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '  if (EraChara.get(arg0).talent.male === 0) {',
    replace: '  if (EraChara.get(arg0).talent.male !== 0) {',
    tests: ['dungeon-main'],
    // must_mention 随用例翻修同步：贯通用例断言从「接入存根」改为「quit
    // 炸穿」（#173 ENDING_2 真身），#852 起又改为「回标题的转场目标」——
    // 条件取反后真勇者不进结局，用例在「以 TITLE 离开」那句先红
    must_mention: '第 9 层踏破 → ENDING_2 → 回标题的转场目标',
  },
  {
    desc: 'M379 冒险者回头分支的挫折记忆改坏（507 = 1 删——撤退标志不立）',
    file: 'ere/system/dungeon/dungeon.js',
    find: "      era.print(`${leader_name}放弃了成为英雄的念头，开始回头了。`);\n      era.print('再次鼓起勇气来到这里可能会花些时间了。');\n      EraChara.get(arg0).cflag.returned_to_town = 1; // CFLAG:507 = 1",
    replace:
      "      era.print(`${leader_name}放弃了成为英雄的念头，开始回头了。`);\n      era.print('再次鼓起勇气来到这里可能会花些时间了。');\n      // 变异：CFLAG:507 = 1 删除",
    tests: ['dungeon-main'],
    must_mention: 'CFLAG:507 = 1 撤退中',
  },
  {
    desc: 'M380 行动完了提前返回删坏（530 == 1 照常推进）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '  if (EraChara.get(arg0).cflag.action_done === 1) {',
    replace: '  if (false) {',
    tests: ['dungeon-main'],
    must_mention: 'CFLAG:530 == 1 直接返回',
  },
  {
    desc: 'M381 迎击的侵攻度方向改坏（-= 改 +=：迎击方也在推进）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '    ctx.walk20 -= walk;',
    replace: '    ctx.walk20 += walk;',
    tests: ['dungeon-main'],
    must_mention: '方向辨析',
  },
  {
    desc: 'M382 迎击魔王的房间终点改坏（507 = 0 删）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '    era.print(`${leader_name}返回了魔王的房间。`);\n    ctx.walk20 = 100;\n    EraChara.get(arg0).cflag.returned_to_town = 0; // CFLAG:507 = 0',
    replace:
      '    era.print(`${leader_name}返回了魔王的房间。`);\n    ctx.walk20 = 100;\n    // 变异：CFLAG:507 = 0 删除',
    tests: ['dungeon-main'],
    must_mention: 'CFLAG:507 = 0',
  },
  {
    desc: 'M383 get_down_enemy 充公删坏（MONEY 不加算）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '  const gain = Math.floor(EraChara.get(arg0).cflag.money / 100);\n  era_flag.money += gain;\n  era_exflag.legit_money += gain;',
    replace:
      '  const gain = Math.floor(EraChara.get(arg0).cflag.money / 100);\n  // 变异：MONEY 与 EX_FLAG:4444 的加算删除',
    tests: ['dungeon-main'],
    must_mention: 'MONEY += 580/100',
  },
  {
    desc: 'M384 check_status 首分支阈值改坏（S1_HP 60 → 40：半血不再判轻伤）',
    file: 'ere/system/dungeon/party-status.js',
    find: '  if (hp_pct < 60 || wp_pct < 50) {',
    replace: '  if (hp_pct < 40 || wp_pct < 50) {',
    tests: ['dungeon-main'],
    must_mention: '状态档 2（轻伤）',
  },
  {
    desc: 'M385 party_unite 队长核对删坏（同伴不再置行动完了）',
    file: 'ere/system/dungeon/dungeon-party.js',
    find: '        if (leader === charid) {\n          // 合っていたら行動終了になる（同伴以行动完了追随队长）\n          EraChara.get(rest).cflag.action_done = 1;',
    replace:
      '        if (leader === charid) {\n          // 合っていたら行動終了になる（同伴以行动完了追随队长）\n          // 变异：EraChara.get(rest).cflag.action_done = 1 删除',
    tests: ['dungeon-party'],
    must_mention: '引用正确的同伴置行动完了',
  },
  {
    desc: 'M386 search_free 同层判定改坏（阶层过滤删——异层勇者被吸收）',
    file: 'ere/system/dungeon/dungeon-party.js',
    find: '    // 同階層以外を除く（CFLAG:501 侵攻阶层）\n    if (floor !== EraChara.get(charid).cflag.invasion_floor) {\n      continue;\n    }',
    replace: '    // 同階層以外を除く（CFLAG:501 侵攻阶层）——变异：过滤删除',
    tests: ['dungeon-party'],
    must_mention: '不同层的布莱克被跳过',
  },
  {
    desc: 'M387 party_del 队长解散复位删坏（533 不清）',
    file: 'ere/system/dungeon/dungeon-party.js',
    find: '\n    EraChara.get(leader).cflag.action_done = 0;\n    EraChara.get(leader).cflag.companion_a = 0;\n    EraChara.get(leader).cflag.companion_b = 0;\n    EraChara.get(leader).cflag.leader_memory = 0;\n    EraChara.get(rest_a).cflag.action_done = 0;\n    EraChara.get(rest_a).cflag.leader_memory = 0;\n    EraChara.get(rest_b).cflag.action_done = 0;\n    EraChara.get(rest_b).cflag.leader_memory = 0;\n  } else if (cid === rest_a) {',
    replace:
      '\n    EraChara.get(leader).cflag.action_done = 0;\n    EraChara.get(leader).cflag.companion_a = 0;\n    EraChara.get(leader).cflag.companion_b = 0;\n    // 变异：EraChara.get(leader).cflag.leader_memory = 0 删除\n    EraChara.get(rest_a).cflag.action_done = 0;\n    EraChara.get(rest_a).cflag.leader_memory = 0;\n    EraChara.get(rest_b).cflag.action_done = 0;\n    EraChara.get(rest_b).cflag.leader_memory = 0;\n  } else if (cid === rest_a) {',
    tests: ['dungeon-party'],
    must_mention: '队长 1:533 清零',
  },
  {
    desc: 'M388 get_junk_item 阶层乘算删坏（LOCAL *= CFLAG:501 删）',
    file: 'ere/system/dungeon/ex-item.js',
    find: '  // LOCAL *= CFLAG:ARG:501（阶层）\n  local *= EraChara.get(cid).cflag.invasion_floor;',
    replace: '  // LOCAL *= CFLAG:ARG:501（阶层）——变异：乘算删除',
    tests: ['dungeon-main'],
    must_mention: '四项素质补正',
  },
  // —— #173（H4）：ENDING_2 贯通终点的演出行（M446）——
  {
    desc: 'M446 魔王房间演出行删除（「这里是魔王的房间………」）',
    file: 'ere/system/dungeon/dungeon.js',
    find: "  era.print('这里是魔王的房间………');",
    replace: '  // 变异：魔王房间演出删',
    tests: ['dungeon-main', 'event-ending2-e2e'],
    must_mention: '这里是魔王的房间',
  },
  // —— #175（H6）：迷宫战斗（M480-M487）——
  {
    desc: 'M480 勇者分支的战斗调用删除（dungeon_party_battle 不再发生）',
    file: 'ere/system/dungeon/dungeon.js',
    find: `  // 戦闘（H6（#175）真身：勇者会掉 HP/气力、会投降）
  let turnend = 0; // TURNEND：誰かが敗北して冒険が中断される
  await battle_mod.dungeon_party_battle(arg0, rand_n, ctx.move_ctx);`,
    replace: `  // 戦闘（H6（#175）真身：勇者会掉 HP/气力、会投降）
  let turnend = 0; // TURNEND：誰かが敗北して冒険が中断される
  // 变异：勇者分支的战斗调用删（勇者不遇敌、不掉气力）`,
    tests: ['dungeon-main', 'dungeon-battle'],
    must_mention: '真身态实际进入过战斗',
  },
  {
    desc: 'M481 death_check 投降分支的陷落写入删（CFLAG:1 = 0 不写）',
    file: 'ere/system/dungeon/dungeon-battle.js',
    find: '    era.print(`${chara_name(arg0)}感觉到生命垂危，投降求饶了。`);\n    EraChara.get(arg0).cflag.state = 0;\n    return 2;',
    replace:
      '    era.print(`${chara_name(arg0)}感觉到生命垂危，投降求饶了。`);\n    // 变异：投降的陷落写入删（CFLAG:1 = 0 不写）\n    return 2;',
    tests: ['dungeon-battle'],
    must_mention: '投降（CFLAG:1 = 0）',
  },
  {
    desc: 'M482 death_check2 勇者侧退场的陷落写入删',
    file: 'ere/system/dungeon/dungeon-battle2.js',
    find: '    era.print(`${chara_name(arg1)}最终在潮湿的地下城中用尽了最后的气力。`);\n    EraChara.get(arg1).cflag.state = 0;\n    return 2;',
    replace:
      '    era.print(`${chara_name(arg1)}最终在潮湿的地下城中用尽了最后的气力。`);\n    // 变异：勇者退场的陷落写入删\n    return 2;',
    tests: ['dungeon-battle'],
    must_mention: '勇者 CFLAG:1 = 0',
  },
  {
    desc: 'M483 dungeon_spy 迎击入口删除（CFLAG:1 == 3 的提前返回内不再调 dungeon_spy）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '    if (EraChara.get(arg0).cflag.state === 3) {\n      await battle2_mod.dungeon_spy(arg0, rand_n);\n    }',
    replace:
      '    if (EraChara.get(arg0).cflag.state === 3) {\n      // 变异：迎击潜入调用删\n    }',
    tests: ['dungeon-main'],
    must_mention: '工作活动扣了勇者的 HP/气力',
  },
  {
    desc: 'M484 monster-database 一条数据改坏（狗头人等级 1 → 9）',
    file: 'ere/data/monster-database-const.js',
    find: `  100: {
    番号: 100,
    等级: 1,`,
    replace: `  100: {
    番号: 100,
    等级: 9, // 变异：等级改坏`,
    tests: ['dungeon-battle'],
    must_mention: '等级 = 基础 1 + 4',
  },
  {
    desc: 'M485 dungeon_battle2_party 的败者号传参坏（loser 恒 0）',
    file: 'ere/system/dungeon/dungeon-battle2.js',
    find: '  if (EraChara.get(enemy).cflag.state === 0) {\n    return { result: 2, loser: enemy };\n  }',
    replace:
      '  if (EraChara.get(enemy).cflag.state === 0) {\n    return { result: 2, loser: 0 }; // 变异：败者号不传\n  }',
    tests: ['dungeon-battle'],
    must_mention: '败者号 = 勇者 2',
  },
  {
    desc: 'M487 dungeon_battle2_party 勇者退场的 result 分流坏（return 2 → 0）',
    file: 'ere/system/dungeon/dungeon-battle2.js',
    find: '  if (EraChara.get(enemy).cflag.state === 0) {\n    return { result: 2, loser: enemy };\n  }',
    replace:
      '  if (EraChara.get(enemy).cflag.state === 0) {\n    return { result: 0, loser: enemy }; // 变异：勇者退场的 result 分流坏\n  }',
    tests: ['dungeon-battle'],
    must_mention: '勇者被打退',
  },

  // —— #176 H7 陷阱（ere/system/dungeon/dungeon-trap.js 与 dungeon.js 的接入）——
  {
    desc: 'M540 陷阱 A 槽基址错位（+299 → +300：槽寻位读空列）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '    let trap_num = EraChara.get(a).cflag.invasion_floor + 299;',
    replace:
      '    let trap_num = EraChara.get(a).cflag.invasion_floor + 300; // 变异：A 槽基址错位',
    tests: ['dungeon-trap'],
    must_mention: '落穴伤害经分发落变量',
  },
  {
    desc: 'M541 同一陷阱回避阈值改坏（20 - 512 → 20 + 512：恒不回避）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '      const trap_miss = 20 - c512;',
    replace: '      const trap_miss = 20 + c512; // 变异：回避阈值方向反',
    tests: ['dungeon-trap'],
    must_mention: '回避演出',
  },
  {
    desc: 'M542 陷阱消耗检查改坏（TRAP_NOUSE == 0 → != 0：未作动反消耗）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '        (era.get(`item:${trap_id}`) || 0) > 0 &&\n        trap_nouse === 0 &&\n        place === 2\n      ) {',
    replace:
      '        (era.get(`item:${trap_id}`) || 0) > 0 &&\n        trap_nouse !== 0 &&\n        place === 2\n      ) { // 变异：消耗检查反',
    tests: ['dungeon-trap'],
    must_mention: '作动消耗一个库存',
  },
  {
    desc: 'M543 trap_price 价格表错（63 号 100 → 101）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '    63: 100,',
    replace: '    63: 101, // 变异：价格错',
    tests: ['dungeon-trap'],
    must_mention: 'trap_price(63) 应为 100',
  },
  {
    desc: 'M544 pit_trap 重伤档的两倍伤害删（dice *= 2）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '    dice = rand_n(40) + diff * 10 + 1;\n    dice *= 2;',
    replace: '    dice = rand_n(40) + diff * 10 + 1; // 变异：两倍伤害删',
    tests: ['dungeon-trap'],
    must_mention: '要害两倍伤害',
  },
  {
    desc: 'M545 teleport_trap 的侵攻度写回删（ctx.d20 = 1 的起点档）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '    ctx.d20 = 1; // D:20 = 1',
    replace: '    // 变异：ctx.d20 = 1 删',
    tests: ['dungeon-trap'],
    must_mention: 'D:20 = 1',
  },
  {
    desc: 'M546 shoot_trap 的下坠一层删（侵攻阶层 += 1）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '    EraChara.get(a).cflag.invasion_floor += 1;\n    if (show) {\n      era.print(`掉到了下一层，${name}迷路了…`);',
    replace:
      '    // 变异：侵攻阶层 += 1 删\n    if (show) {\n      era.print(`掉到了下一层，${name}迷路了…`);',
    tests: ['dungeon-trap'],
    must_mention: '下坠一层',
  },
  {
    desc: 'M547 succubus_trap 的百合经验档删（EXP:40 += 6）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '    if (yuri) {\n      EraChara.get(a).exp.lesbian_exp += 6; // EXP:A:40（train 域门面）\n    }',
    replace:
      '    if (false && yuri) { // 变异：百合经验档删\n      EraChara.get(a).exp.lesbian_exp += 6; // EXP:A:40（train 域门面）\n    }',
    tests: ['dungeon-trap'],
    must_mention: '百合经验 +6',
  },
  {
    desc: 'M548 陷阱自动补货的金库扣款删（MONEY -= price）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '          era_flag.money -= price;\n          era_exflag.legit_money -= price;',
    replace:
      '          // 变异：金库扣款删\n          era_exflag.legit_money -= price;',
    tests: ['dungeon-trap'],
    must_mention: 'MONEY -= trap_price',
  },
  {
    desc: 'M549 诈骗剧情3 的双倍欠条改坏（582 -= COST×2 → -= COST）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '  EraChara.get(a).cflag.debt -= cost * 2; // CFLAG:582（patch 域门面「借款」）',
    replace: '  EraChara.get(a).cflag.debt -= cost; // 变异：双倍欠条改单倍',
    tests: ['dungeon-trap'],
    must_mention: '债务 COST×2',
  },
  {
    desc: 'M550 slave_trap_set 的补充增量删（stock + 1 → stock）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '      if (stock > 0 && stock < 99) {\n        era.set(`item:${trap_id}`, stock + 1);\n      }',
    replace:
      '      if (stock > 0 && stock < 99) {\n        era.set(`item:${trap_id}`, stock); // 变异：补充增量删\n      }',
    tests: ['dungeon-trap'],
    must_mention: '库存 5 → 补 1',
  },
  {
    desc: 'M551 dungeon.js 的 D:20 收线删（walk20 = trap_ctx.d20）',
    file: 'ere/system/dungeon/dungeon.js',
    find: `  // teleport_trap 的 D:20 写回——移動反映段的 CFLAG:502 = D:20 用它
  ctx.walk20 = trap_ctx.d20;`,
    replace: `  // teleport_trap 的 D:20 写回——变异：收线删
  // ctx.walk20 = trap_ctx.d20;`,
    tests: ['dungeon-trap'],
    must_mention: 'CFLAG:502 = D:20 = 1',
  },
  // —— #181（H12 2D 地下城）：LABO 三文件 + first_setting 一问 + turnend
  //    else 分支。M580 起编（#182/#185/#176/#180 占 M500/M520/M540/M560 段）——

  {
    desc: 'M580 余弦系数表偏移 1 改坏（4 → 5：三条插值曲线的起点权重偏移）',
    file: 'ere/system/dungeon/labo.js',
    find: 'const COS_TABLE = { 1: 4, 2: 15, 3: 31, 4: 50, 5: 69, 6: 85, 7: 96 };',
    replace:
      'const COS_TABLE = { 1: 5, 2: 15, 3: 31, 4: 50, 5: 69, 6: 85, 7: 96 }; // 变异：偏移 1 的系数 4 → 5',
    tests: ['dungeon-labo'],
    must_mention: '负差向零截断',
  },
  {
    desc: 'M581 geo_calc_interp 的对角项分母改坏（10000 → 1000：块内插值的交叉项放大十倍）',
    file: 'ere/system/dungeon/labo.js',
    find: '    idiv_trunc((arg0 - arg1 - arg2 + arg3) * kx * ky, 10000) +',
    replace:
      '    idiv_trunc((arg0 - arg1 - arg2 + arg3) * kx * ky, 1000) + // 变异：分母 10000 → 1000',
    tests: ['dungeon-labo'],
    must_mention: '对称四角的中心值',
  },
  {
    desc: 'M582 geo_test 点阵写入的维度转置（da[y][x] → da[x][y]：行主序破坏）',
    file: 'ere/system/dungeon/labo.js',
    find: '      da_set(y, x, rand_n(256)); // ランダマイズ',
    replace:
      '      da_set(x, y, rand_n(256)); // 变异：维度转置（[y][x] → [x][y]）',
    tests: ['dungeon-labo'],
    must_mention: '第一行第 5 个点',
  },
  {
    desc: 'M583 mon_check 的兵力阈值改坏（> 20 → >= 20：兵力恰 20 的怪物凭空在场）',
    file: 'ere/system/dungeon/labo-map.js',
    find: '  if (troops > 20) {',
    replace: '  if (troops >= 20) { // 变异：阈值 > 20 → >= 20',
    tests: ['dungeon-labo'],
    must_mention: '兵力 20 不满足',
  },
  {
    desc: 'M584 unit_move 的中心判定偏移（16,16 → 15,16：魔王城挪一格，2D 路径到不了终点）',
    file: 'ere/system/dungeon/labo-dungeon-map.js',
    find: '  if (mx === 16 && my === 16) {',
    replace: '  if (mx === 15 && my === 16) { // 变异：中心判定偏移一格',
    tests: ['dungeon-labo', 'event-ending2-2d-e2e'],
    must_mention: 'ENDING_2 以 TITLE 转场离开 unit_move',
  },
  {
    desc: 'M585 dungeon_map 的侵攻度写回改坏（D:20 丢失——2D 单位的推进状态不再持久）',
    file: 'ere/system/dungeon/labo-dungeon-map.js',
    find: '  EraChara.get(a).cflag.invasion_progress = walk20;',
    replace:
      '  EraChara.get(a).cflag.invasion_progress = 0; // 变异：写回值丢成 0',
    tests: ['dungeon-labo'],
    must_mention: 'CFLAG:502 = D:20',
  },
  {
    desc: 'M586 turnend else 分支的 dungeon_map 调用蒸发（2D 模式的勇者原地不动）',
    file: 'ere/system/turnend-settle.js',
    find: `    } else if (place === 2 || place === 3) {
      // 2D 地图同理（走到中心 = ENDING_2）
      const over = await dungeon_map(cid);
      if (is_state(over)) {
        return over;
      }
    }`,
    replace: `    } else if (place === 2 || place === 3) {
      // 变异：dungeon_map 调用蒸发（2D 模式空转）
    }`,
    tests: ['event-turnend', 'event-ending2-2d-e2e'],
    must_mention: '走野外地图',
  },
  {
    // #181 返工：DA/DB/DC 落引擎表（一维折叠）——两条钉住承载不倒退
    desc: 'M588 da_set 蒸发（era.set 删掉——引擎表承载退化为只读零值，存档快照失去 da: 键）',
    file: 'ere/system/dungeon/labo.js',
    find: 'function da_set(y, x, v) {\n  era_da.set(y * 100 + x, v);\n}',
    replace:
      'function da_set(y, x, v) {\n  // 变异：era.set 蒸发（写入不落引擎表）\n}',
    tests: ['dungeon-labo'],
    must_mention: '前置，防恒真断言',
  },
  {
    desc: 'M589 da_get 的折叠算式改坏（y*100+x → y+x：格子地址错位串行）',
    file: 'ere/system/dungeon/labo.js',
    find: 'function da_get(y, x) {\n  return era_da.get(y * 100 + x);\n}',
    replace:
      'function da_get(y, x) {\n  return era_da.get(y + x); // 变异：折叠算式 y+x\n}',
    tests: ['dungeon-labo'],
    must_mention: '正向差：0 + trunc',
  },
  {
    desc: 'M587 first_setting 地下城模式一问的置位蒸发（FLAG:502 恒 0——2D 模式不可达）',
    file: 'ere/page/page-first-setting.js',
    find: '      era_flag.map_2d_mode = result; // FLAG:502 = RESULT',
    replace:
      '      // game.dungeon.迷宫模式 = result; // 变异：置位蒸发（FLAG:502 恒 0）',
    tests: ['dungeon-labo', 'event-ending2-2d-e2e'],
    must_mention: 'game 门面写入',
  },
  // —— #179（H10）迷宫日程与战果：LVUP / DUNGEON_AFTER / DUNGEON_DAILY ——
  {
    desc: 'M620 升级检查删（place !== 2 改恒真——侵攻中的勇者也升级）',
    file: 'ere/system/turnend-settle.js',
    find: '    if (place !== 2) {',
    replace: '    if (true) { // 变异：检查删',
    tests: ['event-turnend'],
    must_mention: '升级检查（SIF CFLAG:A:1 != 2）：侵攻中的勇者不升级',
  },
  {
    desc: 'M621 lvup 精英曲线翻倍删（LV*20+10 → LV*10+10）',
    file: 'ere/system/dungeon/dungeon-lvup.js',
    find: '      need = local0 * 2 + 10;',
    replace: '      need = local0; // 变异：精英翻倍删',
    tests: ['dungeon-lvup'],
    must_mention: '勇者两倍',
  },
  {
    desc: 'M622 st_up 基础攻防增量删（各 +1）',
    file: 'ere/system/dungeon/dungeon-lvup.js',
    find: '  EraChara.get(cid).cflag.base_attack += 1; // CFLAG:13\n  EraChara.get(cid).cflag.base_defense += 1; // CFLAG:14',
    replace:
      '  // 变异：基础攻防增量删\n  // EraChara.get(cid).cflag.base_attack += 1;\n  // EraChara.get(cid).cflag.base_defense += 1;',
    tests: ['dungeon-lvup'],
    must_mention: '基础攻击 1 + RAND:2=0 的 1',
  },
  {
    desc: 'M623 st_up 的体力/气力上限 +10 删',
    file: 'ere/system/dungeon/dungeon-lvup.js',
    find: '  EraChara.get(cid).maxbase.stamina += 10;\n  EraChara.get(cid).maxbase.willpower += 10;',
    replace:
      '  // 变异：上限增量删\n  // EraChara.get(cid).maxbase.stamina += 10;\n  // EraChara.get(cid).maxbase.willpower += 10;',
    tests: ['dungeon-lvup'],
    must_mention: '体力上限 +10',
  },
  {
    desc: 'M624 lvup 初心者剥离删（TALENT:291 清 0 改坏）',
    file: 'ere/system/dungeon/dungeon-lvup.js',
    find: '    EraChara.get(cid).talent.beginner = 0; // TALENT:291（chara 域门面）',
    replace: '    // 变异：初心者剥离删',
    tests: ['dungeon-lvup'],
    must_mention: '失去初心者',
  },
  {
    desc: 'M625 dungeon_after 奖赏分支分派改坏（状态 5 改 7）',
    file: 'ere/system/dungeon/dungeon-after.js',
    find: '  if (EraChara.get(cid).cflag.state === 5) {',
    replace: '  if (EraChara.get(cid).cflag.state === 7) { // 变异：分派改坏',
    tests: ['dungeon-after', 'event-turnend'],
    must_mention: 'CFLAG:1 == 5 → 奖赏分支',
  },
  {
    desc: 'M626 dungeon_after 惩罚分支分派改坏（状态 6 改 7）',
    file: 'ere/system/dungeon/dungeon-after.js',
    find: '  } else if (EraChara.get(cid).cflag.state === 6) {',
    replace:
      '  } else if (EraChara.get(cid).cflag.state === 7) { // 变异：分派改坏',
    tests: ['dungeon-after', 'event-turnend'],
    must_mention: 'CFLAG:1 == 6 → 惩罚分支',
  },
  {
    desc: 'M627 gohoubi 金币档的金库扣款删（MONEY 与非作弊资金）',
    file: 'ere/system/dungeon/dungeon-after.js',
    find: '        era_flag.money -= lv * 100;\n        era_exflag.legit_money -= lv * 100; // EX_FLAG:4444 非作弊资金',
    replace:
      '        // 变异：金库扣款删\n        // era_flag.money -= lv * 100;\n        // era_exflag.legit_money -= lv * 100;',
    tests: ['dungeon-after'],
    must_mention: 'MONEY -= 500',
  },
  {
    desc: 'M628 osioski 电椅刑恍惚分支的屈服点数删（JUEL:6 加算）',
    file: 'ere/system/dungeon/dungeon-after.js',
    find: '      era.print(`屈服点数+${local11}`);\n      await era.waitAnyKey();\n      EraChara.get(cid).jewel.submission += local11; // JUEL:6 屈服\n    } else {\n      era.print(`${name}哭叫着，在电击的痛苦中漏出了小便。`);',
    replace:
      '      era.print(`屈服点数+${local11}`);\n      await era.waitAnyKey();\n      // 变异：屈服加算删\n    } else {\n      era.print(`${name}哭叫着，在电击的痛苦中漏出了小便。`);',
    tests: ['dungeon-after'],
    must_mention: '屈服点数 400',
  },
  {
    desc: 'M629 DISPLAY_DUNGEON_DAILY 怪物段随机消费删（rand(49)）',
    file: 'ere/page/page-dungeon-daily.js',
    find: '  rand(49);',
    replace: '  // 变异：怪物段随机消费删',
    tests: ['page-dungeon-daily'],
    must_mention: '三次随机消费',
  },
  {
    desc: 'M630 奴隶日常池的爱慕素质（TALENT:85）漏扫',
    file: 'ere/page/page-dungeon-daily.js',
    find: '      if (\n        (EraChara.get(cid).talent.get(76) || 0) === 1 ||\n        (EraChara.get(cid).talent.get(85) || 0) === 1\n      ) {',
    replace:
      '      if ((EraChara.get(cid).talent.get(76) || 0) === 1) { // 变异：爱慕漏扫',
    tests: ['page-dungeon-daily'],
    must_mention: '占位头 + 计数 2',
  },
  {
    desc: 'M631 CAL_DUNGEON_DAILY 每日威望衰减删（-2）',
    file: 'ere/page/page-dungeon-daily.js',
    find: '  era_exflag.prestige -= 2;',
    replace: '  // 变异：威望衰减删',
    tests: ['page-dungeon-daily'],
    must_mention: '150 → 钳 100 → -2',
  },
  {
    desc: 'M632 char_init 等级段的逐级 st_up 删（循环体空转）',
    file: 'ere/system/chara/chara-init.js',
    find: '    for (let i = 0; i < lv; i += 1) {\n      st_up(cid, rand_n);\n    }',
    replace:
      '    for (let i = 0; i < lv; i += 1) {\n      // 变异：逐级 ST_UP 删\n    }',
    tests: ['chara-init'],
    must_mention: '基础攻击 +5（5 级 × 1）',
  },
  // —— #177（H8）：迷宫房间与设施（M600-M619 + M633/M634）——
  {
    desc: 'M600 dungeon_room 分发·店遭遇的 RESULT 1 改坏（战斗照发生）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '    await dungeon_shop_itemsell(arg0, rand_n);\n    return 1;',
    replace:
      '    await dungeon_shop_itemsell(arg0, rand_n);\n    return 0; // 变异：RESULT 1 改 0',
    tests: ['dungeon-room'],
    must_mention: 'RESULT 1 = 戦闘が発生しないフラグ',
  },
  {
    desc: 'M601 dungeon_room 分发·店遭遇掷删（RAND:10 == 0 恒不中）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '  if (rand_n(10) === 0) {\n    await dungeon_shop_itemsell(arg0, rand_n);',
    replace:
      '  if (rand_n(10) === -1) {\n    await dungeon_shop_itemsell(arg0, rand_n);',
    tests: ['dungeon-room'],
    must_mention: 'RESULT 1 = 戦闘が発生しないフラグ',
  },
  {
    desc: 'M602 dungeon_swamp 的伤害基数 +10 删（DMG 少 10 点）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '  let dmg = EraChara.get(0).cflag.level + 10;',
    replace: '  let dmg = EraChara.get(0).cflag.level; // 变异：+10 删',
    tests: ['dungeon-room', 'dungeon-main'],
    must_mention: 'DMG = 0（魔王等级）+ 10',
  },
  {
    desc: 'M603 dungeon_ice 的攻击衰减改坏（×9/10 → ×10/10 不衰减）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '  const atk = EraChara.get(a).cflag.attack;\n  EraChara.get(a).cflag.attack = Math.floor((atk * 9) / 10);',
    replace:
      '  const atk = EraChara.get(a).cflag.attack;\n  EraChara.get(a).cflag.attack = Math.floor((atk * 10) / 10); // 变异：不衰减',
    tests: ['dungeon-room'],
    must_mention: 'CFLAG:11 = floor(945/10)',
  },
  {
    desc: 'M604 dungeon_heat 的防御衰减改坏（×9/10 → ×10/10 不衰减）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '  const def = EraChara.get(a).cflag.defense;\n  EraChara.get(a).cflag.defense = Math.floor((def * 9) / 10);',
    replace:
      '  const def = EraChara.get(a).cflag.defense;\n  EraChara.get(a).cflag.defense = Math.floor((def * 10) / 10); // 变异：不衰减',
    tests: ['dungeon-room'],
    must_mention: 'CFLAG:12 = floor(945/10)',
  },
  {
    desc: 'M605 dungeon_mase 的 D:20 写删（ctx 不再回写 -BACK）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '  // D:20 -= BACK（ctx 回写，文件头）\n  if (ctx) {\n    ctx.d20 -= back;\n  }',
    replace:
      '  // D:20 -= BACK——变异：写删\n  // if (ctx) {\n  //   ctx.d20 -= back;\n  // }',
    tests: ['dungeon-room'],
    must_mention: 'dungeon_mase 的 -10 从房间段活到写回',
  },
  {
    desc: 'M606 dungeon_mase 的迷惑状態立位删（CFLAG:509 不写）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '  EraChara.get(a).cflag.lost_state = 1;',
    replace: '  // EraChara.get(a).cflag.lost_state = 1; // 变异：立位删',
    tests: ['dungeon-room'],
    must_mention: '迷惑状態',
  },
  {
    desc: 'M607 dungeon_museum 的陈列架位 5 立起删（CFLAG:503 不 +32）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '      EraChara.get(a).cflag.rest_flag += 32;',
    replace: '      // EraChara.get(a).cflag.rest_flag += 32; // 变异：立位删',
    tests: ['dungeon-room'],
    must_mention: '位 5（32）立起',
  },
  {
    desc: 'M608 dungeon_hotel 的入账删（MONEY += COST 不写）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '  era_flag.money += cost;\n  era_exflag.legit_money += cost;\n  EraChara.get(a).cflag.money -= cost;\n\n  // CALL karma, A, -1',
    replace:
      '  // era_flag.money += cost; // 变异：入账删\n  // era_exflag.legit_money += cost;\n  EraChara.get(a).cflag.money -= cost;\n\n  // CALL karma, A, -1（域内延迟 require，文件头）',
    tests: ['dungeon-room'],
    must_mention: 'MONEY += COST',
  },
  {
    desc: 'M609 SHOP 逛街档的体力 +20 删',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '  EraChara.get(a).base.stamina += 20; // BASE:A:0 += 20',
    replace: '  // EraChara.get(a).base.stamina += 20; // 变异：+20 删',
    tests: ['dungeon-room'],
    must_mention: '体力 +20',
  },
  {
    desc: 'M610 dungeon_shop_day 岌岌可危档的归零删（低收入仍入账）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: "    era.print('威望值是【岌岌可危】'); // PRINTL\n    income = 0;",
    replace:
      "    era.print('威望值是【岌岌可危】'); // PRINTL\n    // income = 0; // 变异：归零删",
    tests: ['dungeon-room'],
    must_mention: '岌岌可危 → 税入 0',
  },
  {
    desc: 'M611 dungeon_room_day 的牧场分支删（502 不再走 dungeon_farm）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '    } else if (room === 502) {\n      await dungeon_farm(extra, rand_n);\n    }',
    replace:
      '    } // 变异：牧场分支删\n    // } else if (room === 502) {\n    //   await dungeon_farm(extra, rand_n);\n    // }',
    tests: ['dungeon-room'],
    must_mention: '牧场播报',
  },
  {
    desc: 'M612 dungeon_farm 的只数写回删（ITEM:MON_ID 不写）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '  era.set(`item:${mon_id}`, mon_num);',
    replace: '  // era.set(`item:${mon_id}`, mon_num); // 变异：写回删',
    tests: ['dungeon-room'],
    must_mention: 'ITEM:100 += 5',
  },
  {
    desc: 'M615 dungeon_room_build 的拡張位写入删（FLAG:ROOMID 不 +1）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '    era_flag.set(room_id + 10, extra + 1); // FLAG:ROOMID += 1',
    replace: '    // era_flag.set(room_id + 10, extra + 1); // 变异：写入删',
    tests: ['dungeon-room'],
    must_mention: 'FLAG:360 += 1',
  },
  {
    desc: 'M616 dungeon_shop_itemsell 的否定の珠换钱删（JUEL/580 不动）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '    EraChara.get(a).jewel.negation = EraChara.get(a).jewel.negation - 500;\n    EraChara.get(a).cflag.money += 500;',
    replace:
      '    // EraChara.get(a).jewel.negation = EraChara.get(a).jewel.negation - 500; // 变异：换钱删\n    // EraChara.get(a).cflag.money += 500;',
    tests: ['dungeon-room'],
    must_mention: 'JUEL:100 -= 500',
  },
  {
    desc: 'M617 dungeon_heat 绿洲分支的 TARGET 写删（JUEL:6 / 好感度不动）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '    const target = era_flag.target;\n    EraChara.get(target).jewel.submission += EraChara.get(0).cflag.level * 4;\n    EraChara.get(target).cflag.affection += 20; // CFLAG:TARGET:2 += 20',
    replace:
      '    const target = era_flag.target;\n    // 变异：TARGET 写删\n    // era.set(\n    //   `juel:${target}:6`,\n    //   EraChara.get(target).jewel.submission + EraChara.get(0).cflag.level * 4,\n    // );\n    // EraChara.get(target).cflag.affection += 20;',
    tests: ['dungeon-room'],
    must_mention: 'JUEL:TARGET:6 += 16',
  },
  {
    desc: 'M618 dungeon_museum 的气力伤害删（BASE:A:1 不减 MDMG）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '  EraChara.get(a).base.willpower -= mdmg;\n  if (dmg > 0) {',
    replace:
      '  // EraChara.get(a).base.willpower -= mdmg; // 变异：伤害删\n  if (dmg > 0) {',
    tests: ['dungeon-room'],
    must_mention: 'BASE:A:1 -= 50',
  },
  {
    desc: 'M619 event-nextday 的 ROOM_DAY 调用删（日结算不接入）',
    file: 'ere/event/event-nextday.js',
    find: '  await room_day_mod.dungeon_room_day();',
    replace: '  // await room_day_mod.dungeon_room_day(); // 变异：调用删',
    tests: ['dungeon-room'],
    must_mention: '日循环真的结了设施账',
  },
  {
    desc: 'M633 dungeon.js 的房间调用删（不再进设施）',
    file: 'ere/system/dungeon/dungeon.js',
    find: `  ctx.move_ctx = { d20: ctx.walk20 };
  ctx.no_battle += await room_mod.dungeon_room(a, rand_n, ctx.move_ctx);
  ctx.walk20 = ctx.move_ctx.d20;`,
    replace: `  ctx.move_ctx = { d20: ctx.walk20 };
  // 变异：房间调用删
  // ctx.no_battle += await room_mod.dungeon_room(a, rand_n, ctx.move_ctx);
  // ctx.walk20 = ctx.move_ctx.d20;`,
    tests: ['dungeon-main', 'dungeon-room'],
    must_mention: '房间设施真身（毒沼 10 点伤害恰一次）',
  },
  {
    desc: 'M634 滞留分支的階層滞在カウント +1 删（event-turnend 新观测点自证）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '  // 階層滞在カウントを+1（CFLAG:514）\n  EraChara.get(arg0).cflag.floor_stay_count += 1;',
    replace:
      '  // 階層滞在カウントを+1——变异：+1 删\n  // EraChara.get(arg0).cflag.floor_stay_count += 1;',
    tests: ['event-turnend', 'enter-enemy'],
    must_mention: '状态 12 恰好一次 DUNGEON',
  },
  {
    desc: 'M640 还债利息整除改 floor（-1234/10 = -124，负债多计一成利息）',
    file: 'ere/system/dungeon/dungeon-town.js',
    find: '    const interest = Math.trunc(loan / 10); // 利率 = CFLAG:582 / 10（截断）',
    replace:
      '    const interest = Math.floor(loan / 10); // 变异：截断改 floor',
    tests: ['dungeon-town'],
    must_mention: '-1234 + trunc(-1234/10) = -1357',
  },
  {
    desc: 'M641 还款额的债务上限钳删（还超债务清成正值）',
    file: 'ere/system/dungeon/dungeon-town.js',
    find: '  local = Math.min(\n    local,\n    Math.abs(EraChara.get(arg).cflag.debt),\n    Math.trunc(cash / 2),\n  );',
    replace:
      '  local = Math.min(local, Math.trunc(cash / 2)); // 变异：债务钳删',
    tests: ['dungeon-town'],
    must_mention: '借金の金額は越えないように',
  },
  {
    desc: 'M642 担保人背债方向反（债务递减而非递增）',
    file: 'ere/system/dungeon/dungeon-town.js',
    find: '  EraChara.get(arg).cflag.debt -= local; // CFLAG:582 -= LOCAL（patch 门面）',
    replace: '  EraChara.get(arg).cflag.debt += local; // 变异：背债方向反',
    tests: ['dungeon-town'],
    must_mention: '担保人按魔王等级背债',
  },
  {
    desc: 'M643 借款判定反（< 50 改 >= 50：低善恶反而借不到）',
    file: 'ere/system/dungeon/dungeon-town.js',
    find: '  if (rand_n(260 + EraChara.get(arg).cflag.karma) < 50) {',
    replace:
      '  if (rand_n(260 + EraChara.get(arg).cflag.karma) >= 50) { // 变异',
    tests: ['dungeon-town'],
    must_mention: '（260 + 善恶）面骰 < 50 借入 1000',
  },
  {
    desc: 'M644 fi_funding 补正改读 ARG（TARGET 语义改坏）',
    file: 'ere/system/dungeon/dungeon-town.js',
    find: '  let local = 0; // VARSET LOCAL\n  // 故郷や家族からの補助金（以下全读 TARGET，文件头）\n  const t = era_flag.target;',
    replace:
      '  let local = 0; // VARSET LOCAL\n  // 变异：TARGET 残留读改 ARG 读\n  const t = arg;',
    tests: ['dungeon-town'],
    must_mention: '按 TARGET（勇者）算，不按 ARG（贝丝）',
  },
  {
    desc: 'M645 宴会预算收集改读本人（收集/支付不对称的有意行为改坏）',
    file: 'ere/system/dungeon/dungeon-town.js',
    find: '    const cash = EraChara.get(budget_target).cflag.money; // CFLAG:580（TARGET）',
    replace:
      '    const cash = EraChara.get(pm[lcount]).cflag.money; // 变异：逐人读',
    tests: ['dungeon-town'],
    must_mention: '贝丝被记了同一份飲み代（不对称）',
  },
  {
    desc: 'M647 城镇主流程散会概率反（9/10 散会改 1/10）',
    file: 'ere/system/dungeon/dungeon-town.js',
    find: '  if (rand_n(10) > 0) {',
    replace: '  if (rand_n(10) === 0) { // 变异',
    tests: ['dungeon-town'],
    must_mention: 'rand(10) > 0 散会不开宴',
  },
  {
    desc: 'M649 受注计数递减删（任务永不超时）',
    file: 'ere/system/dungeon/dungeon-quest.js',
    find: '    if (EraChara.get(cid).cflag.quest_accept_count > 0) {',
    replace: '    if (false) { // 变异：539 递减删',
    tests: ['dungeon-quest'],
    must_mention: '计数在掷点前递减',
  },
  {
    desc: 'M650 任务报酬资金公式改坏（等级×10+100 改 ×10）',
    file: 'ere/system/dungeon/dungeon-quest.js',
    find: '        const local = EraChara.get(cid).cflag.level * 10 + 100;',
    replace:
      '        const local = EraChara.get(cid).cflag.level * 10; // 变异',
    tests: ['dungeon-quest'],
    must_mention: 'LV5 × 10 + 100',
  },
  {
    desc: 'M651 result_quest 的 E 列匹配删（无讨伐对象也结算）',
    file: 'ere/system/dungeon/dungeon-quest.js',
    find: '    if (found === 0) {\n      continue;\n    }\n\n    // PRINTW *クエスト結果*',
    replace:
      '    if (false) { // 变异：E 列匹配删\n      continue;\n    }\n\n    // PRINTW *クエスト結果*',
    tests: ['dungeon-quest'],
    must_mention: '534 原样（未结算）',
  },
  {
    desc: 'M652 性奉侍完结的 534 置位删（交涉成立也不完结任务）',
    file: 'ere/system/dungeon/dungeon-quest.js',
    find: "        era.print('*任务成功*'); // PRINTFORML\n        EraChara.get(cid).cflag.accepted_quest = setbit(\n          EraChara.get(cid).cflag.accepted_quest,\n          1,\n        );\n        return 1;",
    replace:
      "        era.print('*任务成功*'); // PRINTFORML\n        // 变异：SETBIT 534,1 删\n        return 1;",
    tests: ['dungeon-quest'],
    must_mention: '534 置成功完结位',
  },
  {
    desc: 'M653 quest_bitch 失贞判定改读 ARG（TARGET 语义改坏）',
    file: 'ere/system/dungeon/dungeon-quest.js',
    find: '  const t = era_flag.target;\n  if (\n    EraChara.get(t).exp.vagina_exp > 0 &&',
    replace:
      '  const t = arg; // 变异：TARGET 读改 ARG 读\n  if (\n    EraChara.get(t).exp.vagina_exp > 0 &&',
    tests: ['dungeon-quest'],
    must_mention: '失贞：处女素质消去',
  },
  {
    desc: 'M6722 魔法伤害封顶的负等级差下限改坏（-99 改 -100）',
    file: 'ere/system/dungeon/magic.js',
    find: '    cap_bonus = -99;',
    replace: '    cap_bonus = -100; // 变异',
    tests: ['dungeon-magic'],
    must_mention: '等级差调整上限',
  },
  {
    desc: 'M6723 魔法伤害最低效果改坏（1 改 0）',
    file: 'ere/system/dungeon/magic.js',
    find: '  return damage <= 0 ? 1 : damage;',
    replace: '  return damage <= 0 ? 0 : damage; // 变异',
    tests: ['dungeon-magic'],
    must_mention: '非正伤害抬到 1',
  },
  {
    desc: 'M6724 角色对 Boss 的魔法减伤改坏（十分之一改五分之一）',
    file: 'ere/system/dungeon/magic.js',
    find: '  if (battle_column(monster_head).boss === 1) {\n    damage = idiv_trunc(damage, 10);',
    replace:
      '  if (battle_column(monster_head).boss === 1) {\n    damage = idiv_trunc(damage, 5); // 变异',
    tests: ['dungeon-magic'],
    must_mention: 'Boss',
  },
  {
    desc: 'M6725 怪物魔法减益的自然衰减删坏',
    file: 'ere/system/dungeon/magic.js',
    find: "}\n  if (talent(cid, 257)) {\n    damage -= idiv_trunc(damage, 3);\n    if (show_log()) {\n      era.print('魔法耐性！　');\n    }\n  }\n  if (talent(cid, 253)) {\n    damage -",
    replace:
      '    // 变异：低段魔法减益不写回衰减\n  }\n  if (EraChara.get(cid).cflag.ravish_fear_monster === battle_column(monster_head).id) {',
    tests: ['dungeon-magic'],
    must_mention: '魔法减益',
  },
  {
    desc: 'M6726 角色对角色的目标魔法耐性删坏',
    file: 'ere/system/dungeon/magic.js',
    find: '    if (talent(defender, 257)) {',
    replace: '    if (false) { // 变异：目标耐性删',
    tests: ['dungeon-magic'],
    must_mention: '耐性',
  },
  {
    desc: 'M6727 普通魔法选择映射改坏（索引 4 不再选吸收）',
    file: 'ere/system/dungeon/magic.js',
    find: '  return [0, 3, 2, 1, 4, 5, 5][magic_lv];',
    replace: '  return [0, 3, 2, 1, 3, 5, 5][magic_lv]; // 变异',
    tests: ['dungeon-magic'],
    must_mention: 'magic_select',
  },
  {
    desc: 'M6728 魔力暴走的 HP 扣减方向改坏',
    file: 'ere/system/dungeon/magic.js',
    find: '    add_base(caster, 0, -hp_damage);',
    replace: '    add_base(caster, 0, hp_damage); // 变异',
    tests: ['dungeon-magic'],
    must_mention: '暴走伤害',
  },
  {
    desc: 'M6729 咒术选择映射改坏（索引 2 不再选诅咒）',
    file: 'ere/system/dungeon/magic.js',
    find: '  return [0, 3, 7, 1, 8, 9, 9][magic_lv];',
    replace: '  return [0, 3, 6, 1, 8, 9, 9][magic_lv]; // 变异',
    tests: ['dungeon-magic'],
    must_mention: 'shaman_select',
  },
  {
    desc: 'M6730 法术编号 3 的调度改坏（魔法箭改魔法吸收）',
    file: 'ere/system/dungeon/magic.js',
    find: '    3: () => energy_bolt_magic(target_type, a, b),',
    replace: '    3: () => energy_drain_magic(target_type, a, b), // 变异',
    tests: ['dungeon-magic'],
    must_mention: '调度怪物的魔法箭',
  },
  {
    desc: 'M6731 传送术不再写回侵攻度',
    file: 'ere/system/dungeon/magic.js',
    find: '    move_ctx.d20 = rand(100);\n    return 999;',
    replace: '    // 变异：D:20 写回删除\n    return 999;',
    tests: ['dungeon-magic'],
    must_mention: '写回侵攻度',
  },
  {
    desc: 'M6732 勇者对奴隶传送的 CFLAG:3 写入删坏',
    file: 'ere/system/dungeon/magic.js',
    find: '    EraChara.get(b).cflag.public_masturbation_exp = rand(100); // CFLAG:3',
    replace: '    // 变异：CFLAG:3 写入删除',
    tests: ['dungeon-magic'],
    must_mention: 'CFLAG:3',
  },
  {
    desc: 'M6733 睡眠咒语的攻击力削减方向改坏',
    file: 'ere/system/dungeon/magic.js',
    find: '  const value = EraChara.get(defender).cflag.attack - rand(damage);',
    replace:
      '  const value = EraChara.get(defender).cflag.attack + rand(damage); // 变异',
    tests: ['dungeon-magic'],
    must_mention: '削攻击与防御',
  },
  {
    desc: 'M6734 诅咒术的防御力削减方向改坏',
    file: 'ere/system/dungeon/magic.js',
    find: '\n  const value =\n    EraChara.get(defender).cflag.defense - idiv_trunc(rand(damage), 2);',
    replace:
      '  const value = EraChara.get(defender).cflag.defense + idiv_trunc(rand(damage), 2); // 变异',
    tests: ['dungeon-magic'],
    must_mention: '削攻击与防御',
  },
  {
    desc: 'M6735 对人格斗魔法箭的倍率改坏（五倍改四倍）',
    file: 'ere/system/dungeon/magic.js',
    find: '  await print_wait(`${chara_name(caster)}咏唱了魔法箭！`);\n  add_base(caster, 1, -15);\n  damage = magic_bonus_c_to_c(caster, get_cflag(caster, 9) * 5, defender);',
    replace:
      '  await print_wait(`${chara_name(caster)}咏唱了魔法箭！`);\n  add_base(caster, 1, -15);\n  damage = magic_bonus_c_to_c(caster, get_cflag(caster, 9) * 4, defender); // 变异',
    tests: ['dungeon-magic'],
    must_mention: '造成伤害并消灭怪物',
  },
  {
    desc: 'M6736 火球术的怪物数量扣减删坏',
    file: 'ere/system/dungeon/magic.js',
    find: "    );\n    const killed = kill_monsters(a, b, damage);\n    await print_wait(\n      killed <= 0 ? '火球术好像完全没有效果' : `火球术烧尽了${killed}只怪物！`,",
    replace:
      "    );\n    const killed = 0; // 变异：不消灭怪物\n    await print_wait(\n      killed <= 0 ? '火球术好像完全没有效果' : `火球术烧尽了${killed}只怪物！`,",
    tests: ['dungeon-magic'],
    must_mention: '消灭怪物',
  },
  {
    desc: 'M6737 魔法吸收的施法者体力回复删坏',
    file: 'ere/system/dungeon/magic.js',
    find: '  add_base(caster, 0, damage);\n  await print_wait(`魔法吸取了${damage}气力！`);\n  await print_wait(`恢复了HP${damage}点！`);',
    replace:
      '  // 变异：施法者体力回复删除\n  await print_wait(`魔法吸取了${damage}气力！`);\n  await print_wait(`恢复了HP${damage}点！`);',
    tests: ['dungeon-magic'],
    must_mention: '回复体力或气力',
  },
  {
    desc: 'M6738 精神吸收的施法者气力回复删坏',
    file: 'ere/system/dungeon/magic.js',
    find: '  add_base(defender, 1, -damage);\n  add_base(caster, 1, damage);\n  await print_wait(`精神吸收了${damage}点气力！`);',
    replace:
      '  add_base(defender, 1, -damage);\n  // 变异：施法者气力回复删除\n  await print_wait(`精神吸收了${damage}点气力！`);',
    tests: ['dungeon-magic'],
    must_mention: '回复体力或气力',
  },
  {
    desc: 'M6739 治疗术不再选择队列中最后一个重伤成员',
    file: 'ere/system/dungeon/magic.js',
    find: '        patient = cid;',
    replace: '        patient ||= cid; // 变异：固定第一个',
    tests: ['dungeon-magic'],
    must_mention: '最后一个重伤成员',
  },
  {
    desc: 'M6740 无参 shield_magic 被擅自赋予效果',
    file: 'ere/system/dungeon/magic.js',
    find: 'async function shield_magic() {\n  return 0;\n}',
    replace:
      'async function shield_magic() {\n  chara(1).dungeon.防御力 += 1; // 变异\n  return 0;\n}',
    tests: ['dungeon-magic'],
    must_mention: '无效果语义',
  },
  {
    desc: 'M6741 经验吸取的手动降级删坏',
    file: 'ere/system/dungeon/magic.js',
    find: '    EraChara.get(cid).cflag.level -= 1;',
    replace: '    // 变异：等级递减删除',
    tests: ['dungeon-magic'],
    must_mention: '同步等级四维',
  },
  {
    desc: 'M6742 怪物经验吸取不给魔王分一半经验',
    file: 'ere/system/dungeon/magic.js',
    find: '    add_exp(0, idiv_trunc(damage, 2));',
    replace: '    // 变异：魔王经验加算删除',
    tests: ['dungeon-magic'],
    must_mention: '一半经验给魔王',
  },
  {
    desc: 'M6744 决斗的无参 magic 被擅自传成 X:1 战斗类型',
    file: 'ere/system/dungeon/dungeon-battle2.js',
    find: '  if ((await battle.magic(0, magic_a, magic_b, rand, move_ctx)) === 999) {',
    replace:
      '  if ((await battle.magic(reverse_ab ? 3 : 4, magic_a, magic_b, rand, move_ctx)) === 999) { // 变异',
    tests: ['dungeon-magic'],
    must_mention: '无参 magic 保留 target_type=0',
  },
  {
    desc: 'M6745 群体法术过量击杀按理论值播报（不钳现存怪物数）',
    file: 'ere/system/dungeon/magic.js',
    find: '    add_exp(a, battle_column(b).level * killed);\n    return killed;',
    replace:
      '    add_exp(a, battle_column(b).level * killed);\n    return kill_mons; // 变异',
    tests: ['dungeon-magic'],
    must_mention: '过量击杀按现存怪物数播报',
  },
  {
    desc: 'M6746 怪物火球漏掉等级差伤害上限',
    file: 'ere/system/dungeon/magic.js',
    find: '      (battle_column(b).level + get_cflag(0, 9)) * 10,\n      b,\n    );\n    damage = magic_damage_cap(\n      battle_column(b).level,\n      get_cflag(a, 9),\n      damage,\n      800,\n    );\n    add_base(a, 0, -damage);',
    replace:
      '      (battle_column(b).level + get_cflag(0, 9)) * 10,\n      b,\n    );\n    // 变异：删掉等级差伤害上限\n    add_base(a, 0, -damage);',
    tests: ['dungeon-magic'],
    must_mention: '怪物火球同样受等级差伤害上限约束',
  },
  {
    desc: 'M6747 魔法箭把未知 TARGET_TYPE 当成角色对角色分支',
    file: 'ere/system/dungeon/magic.js',
    find: '  if (target_type !== 3 && target_type !== 4) {\n    return 0;\n  }\n  const caster = target_type === 3 ? b : a;\n  const defender = target_type === 3 ? a : b;\n  await print_wait(`${chara_name(caster)}咏唱了魔法箭！`);',
    replace:
      '  if (false) { // 变异：未知类型落进角色法术\n    return 0;\n  }\n  const caster = target_type === 3 ? b : a;\n  const defender = target_type === 3 ? a : b;\n  await print_wait(`${chara_name(caster)}咏唱了魔法箭！`);',
    tests: ['dungeon-magic'],
    must_mention: '未命中任何法术分支',
  },
  {
    desc: 'M6748 治疗术把未知 TARGET_TYPE 当成角色 3 分支',
    file: 'ere/system/dungeon/magic.js',
    find: '  if (target_type !== 3) {\n    return 0;\n  }\n  // 条件方向如此：低于六成反而直接返回。',
    replace:
      '  if (false) { // 变异：未知类型落进治疗\n    return 0;\n  }\n  // 条件方向如此：低于六成反而直接返回。',
    tests: ['dungeon-magic'],
    must_mention: '未命中任何法术分支',
  },
  {
    desc: 'M6749 怪物对角色的高段魔法减益阈值分支删坏',
    file: 'ere/system/dungeon/magic.js',
    find: '  let debuff = get_cflag(cid, 682);\n  if (debuff > 50) {\n    damage += idiv_trunc(damage, 2);',
    replace:
      '  let debuff = get_cflag(cid, 682);\n  if (false) { // 变异：高段减益分支删除\n    damage += idiv_trunc(damage, 2);',
    tests: ['dungeon-magic'],
    must_mention: '魔法减益',
  },
  {
    desc: 'M6750 怪物目标误入 shaman_select 的角色随机分派',
    file: 'ere/system/dungeon/magic.js',
    find: '  if (target_type === 2) {\n    return 0;\n  }\n  let magic_lv = 0;',
    replace:
      '  if (false) { // 变异：怪物目标检查删除\n    return 0;\n  }\n  let magic_lv = 0;',
    tests: ['dungeon-magic'],
    must_mention: 'shaman_select',
  },
  {
    desc: 'M6751 sleep_magic 角色对怪物分支的返回值改坏',
    file: 'ere/system/dungeon/magic.js',
    find: "      await print_wait('咒语的效果消失了'); // Y 默认 0，文件头\n    }\n    return 0;\n  }\n  if (target_type === 2) {",
    replace:
      "      await print_wait('咒语的效果消失了'); // Y 默认 0，文件头\n    }\n    return 1; // 变异\n  }\n  if (target_type === 2) {",
    tests: ['dungeon-magic'],
    must_mention: 'sleep_magic',
  },
  {
    desc: 'M6752 energy_drain_magic 把未知目标当角色对角色分支',
    file: 'ere/system/dungeon/magic.js',
    find: '  if (target_type !== 3 && target_type !== 4) {\n    return 0;\n  }\n  const caster = target_type === 3 ? b : a;\n  const defender = target_type === 3 ? a : b;\n  await print_wait(`${chara_name(caster)}咏唱了魔法吸取！`);',
    replace:
      '  if (false) { // 变异：目标检查删除\n    return 0;\n  }\n  const caster = target_type === 3 ? b : a;\n  const defender = target_type === 3 ? a : b;\n  await print_wait(`${chara_name(caster)}咏唱了魔法吸取！`);',
    tests: ['dungeon-magic'],
    must_mention: '未命中任何法术分支',
  },
  {
    desc: 'M6753 怪物传送不再给勇者写迷惑状态',
    file: 'ere/system/dungeon/magic.js',
    find: '    EraChara.get(a).cflag.lost_state = 1; // CFLAG:509 = 迷惑状态（dungeon 域）',
    replace: '    // 变异：迷惑状态写入删除',
    tests: ['dungeon-magic'],
    must_mention: '怪物传送写迷惑',
  },
  {
    desc: 'M6754 怪物睡眠术打到怪物列号而非勇者',
    file: 'ere/system/dungeon/magic.js',
    find: '    const value = EraChara.get(a).cflag.attack - rand(damage);',
    replace:
      '    const value = EraChara.get(b).cflag.attack - rand(damage); // 变异',
    tests: ['dungeon-magic'],
    must_mention: '睡眠按目标类型命中',
  },
  {
    desc: 'M6755 怪物魔法箭不再扣勇者体力',
    file: 'ere/system/dungeon/magic.js',
    find: '    add_base(a, 0, -damage);\n    await print_wait(`魔法箭造成了${damage}伤害！`);',
    replace:
      '    add_base(b, 0, -damage); // 变异：打到怪物列号\n    await print_wait(`魔法箭造成了${damage}伤害！`);',
    tests: ['dungeon-magic'],
    must_mention: '魔法箭按目标类型命中',
  },
  {
    desc: 'M6756 角色对怪物的魔法吸收不回复施法者体力',
    file: 'ere/system/dungeon/magic.js',
    find: '    add_base(a, 0, damage);\n    await print_wait(`恢复了HP${damage}点！`);',
    replace:
      '    // 变异：施法者体力回复删除\n    await print_wait(`恢复了HP${damage}点！`);',
    tests: ['dungeon-magic'],
    must_mention: '按目标回复施法者体力',
  },
  {
    desc: 'M6757 奴隶火球误伤施法者而非勇者',
    file: 'ere/system/dungeon/magic.js',
    find: '  const caster = target_type === 3 ? b : a;\n  const defender = target_type === 3 ? a : b;\n  await print_wait(`${chara_name(caster)}咏唱了火球术！`);',
    replace:
      '  const caster = target_type === 3 ? b : a;\n  const defender = b; // 变异：type 3 也打 B\n  await print_wait(`${chara_name(caster)}咏唱了火球术！`);',
    tests: ['dungeon-magic'],
    must_mention: '按目标类型伤害角色或怪物群',
  },
  {
    desc: 'M6758 怪物治疗漏掉固定增加的一点',
    file: 'ere/system/dungeon/magic.js',
    find: '    battle_column(b).defense += 1 + idiv_trunc(damage, 60);',
    replace: '    battle_column(b).defense += idiv_trunc(damage, 60); // 变异',
    tests: ['dungeon-magic'],
    must_mention: '治疗 2',
  },
  {
    desc: 'M6759 角色诅咒不再削怪物防御槽',
    file: 'ere/system/dungeon/magic.js',
    find: '    battle_column(b).defense = value;',
    replace: '    // 变异：怪物防御槽写回删除',
    tests: ['dungeon-magic'],
    must_mention: '诅咒 1',
  },
  {
    desc: 'M6760 对人格斗的精神吸收不回复施法者气力',
    file: 'ere/system/dungeon/magic.js',
    find: '  add_base(caster, 1, damage);',
    replace: '  // 变异：施法者气力回复删除',
    tests: ['dungeon-magic'],
    must_mention: '按目标削气力并回复施法者气力',
  },
  {
    desc: 'M6761 对人格斗的经验吸取把经验给受术者',
    file: 'ere/system/dungeon/magic.js',
    find: '  add_exp(caster, idiv_trunc(damage, 2));',
    replace: '  add_exp(defender, idiv_trunc(damage, 2)); // 变异',
    tests: ['dungeon-magic'],
    must_mention: '按目标削经验与体力并给施法者经验',
  },
  {
    desc: 'M6682 enter_lover 的受理集漏掉表里的 200（隐藏的恋人类型被 rule 拒收）',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: "  const accepted = `(?:0|${LOVERS_CANCEL_KEY}|${[...LOVER_NAMES.keys()].join('|')})`;",
    replace:
      "  const accepted = '(?:0|${LOVERS_CANCEL_KEY}|1|2|3|4|21|22|23|24|41|42|43|44|61|62|63|64|81|82|83|84)'; // 变异：漏掉 200",
    tests: ['dungeon-lovers'],
    must_mention: '自由输入保留隐藏的角色恋人编号 200',
  },
  {
    desc: 'M6683 enter_lover 重置爱情的类型比较取反',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '  if (selected !== previous) {',
    replace: '  if (selected === previous) { // 变异：换人反而不重置',
    tests: ['dungeon-lovers'],
    must_mention: '换类型写恋人并重置爱情',
  },
  {
    desc: 'M6684 已婚三十日阈值改成三百日',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    if (love_lv < 30) return 1;',
    replace: '    if (love_lv < 300) return 1; // 变异：三十日档不可达',
    tests: ['dungeon-lovers'],
    must_mention: '结婚阶段不降低善恶并等待按键',
  },
  {
    desc: 'M6685 贞操封印删除 V 到 A 的转移',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    love_exp[5] += love_exp[4];\n    love_exp[4] = 0;',
    replace: '    love_exp[4] = 0; // 变异：V 直接丢弃，不转成 A',
    tests: ['dungeon-lovers'],
    must_mention: '贞操封印把 V 全转 A',
  },
  {
    desc: 'M6687 接吻初吻对象误记成口交编号 101',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    EraChara.get(cid).cflag.first_kiss_partner = 1; // CFLAG:16（跨域写，属主 train）',
    replace:
      '    EraChara.get(cid).cflag.first_kiss_partner = 101; // 变异：接吻对象编号错误',
    tests: ['dungeon-lovers'],
    must_mention: '普通恋人按阶段演出、结算并降低善恶',
  },
  {
    desc: 'M6688 处女丧失不再清除处女素质',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    EraChara.get(cid).talent.virgin = 0; // TALENT:0（跨域写，属主 chara）',
    replace: '    // 变异：TALENT:0 不清除',
    tests: ['dungeon-lovers'],
    must_mention: '普通恋人按阶段演出、结算并降低善恶',
  },
  {
    desc: 'M6689 成人恋人的妊娠相手从客人改成犬',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '      race = 4;\n      EraChara.get(cid).cflag.customer_vaginal_ejaculation = love_exp[4]; // CFLAG:105',
    replace:
      '      race = 5; // 变异：成人男性误作犬\n      EraChara.get(cid).cflag.customer_vaginal_ejaculation = love_exp[4]; // CFLAG:105',
    tests: ['dungeon-lovers'],
    must_mention: '两次 V 行为写客人射精槽并调用妊娠检查',
  },
  {
    desc: 'M6690 未婚恋人事件删除善恶值下降',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    karma(cid, -1);',
    replace: '    // karma(cid, -1); // 变异：善恶值不下降',
    tests: ['dungeon-lovers'],
    must_mention: '普通恋人按阶段演出、结算并降低善恶',
  },
  {
    desc: 'M6691 恋人爱情每次错误增加两点',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '  EraChara.get(cid).cflag.lover_love += 1; // CFLAG:607',
    replace: '  EraChara.get(cid).cflag.lover_love += 2; // 变异',
    tests: ['dungeon-lovers'],
    must_mention: '未知正数沿用 ERROR 并继续结算',
  },
  {
    desc: 'M6692 角色恋爱系统开关从 FLAG:8 bit2 改成 bit3',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '  if ((era_flag.adventurer_flags & 4) === 0) return 0; // FLAG:8 bit2 = 角色间恋爱',
    replace:
      '  if ((era_flag.adventurer_flags & 8) === 0) return 0; // 变异：读错 bit',
    tests: ['dungeon-lovers'],
    must_mention: '条件满足时双向记录恋人',
  },
  {
    desc: 'M6693 候选的恋人 ID 错写成候选自己的识别号',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '  EraChara.get(candidate).cflag.lover_id = chara_id_output(cid); // CFLAG:LOCAL:610',
    replace:
      '  EraChara.get(candidate).cflag.lover_id = chara_id_output(candidate); // 变异：方向错误',
    tests: ['dungeon-lovers'],
    must_mention: '条件满足时双向记录恋人',
  },
  {
    desc: 'M6694 撮合成功只给候选写恋人标志',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '  EraChara.get(candidate).cflag.lover = 200;\n  EraChara.get(cid).cflag.lover = 200;',
    replace:
      '  EraChara.get(candidate).cflag.lover = 200;\n  // 变异：source 的 CFLAG:606 不写',
    tests: ['dungeon-lovers'],
    must_mention: '条件满足时双向记录恋人',
  },
  {
    desc: 'M6695 未知恋人类型错误提前返回',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: "  if (!profile) return 'ERROR';",
    replace: '  if (!profile) return null; // 变异：继续结算改成早退',
    tests: ['dungeon-lovers'],
    must_mention: '未知正数沿用 ERROR 并继续结算',
  },
  {
    desc: 'M6696 城镇日常删除恋人真身调用',
    file: 'ere/system/dungeon/dungeon-town.js',
    find: '    await lovers_mod.dungeon_town_lover(pm[lcount]); // CALL dungeon_town_lover',
    replace: '    // 变异：DUNGEON_TOWN_LOVER 调用删除',
    tests: ['dungeon-town'],
    must_mention: '日常段换手 TARGET 并调用恋人真身',
  },
  {
    desc: 'M6697 角色撮合删除侵攻队伍一致性限制',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '  if (\n    EraChara.get(cid).cflag.state === 2 &&\n    EraChara.get(cid).cflag.leader_memory !==\n      EraChara.get(candidate).cflag.leader_memory // CFLAG:533 = 队伍编号\n  ) {',
    replace: '  if (false) { // 变异：侵攻中不同队伍也能撮合',
    tests: ['dungeon-lovers'],
    must_mention: '侵攻中必须处于同一队伍',
  },
  {
    desc: 'M6698 love_exp 接吻十日档累计删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '  if (love_lv >= 10) love_exp[0] += 1;',
    replace: '  if (love_lv >= 10) love_exp[0] += 0; // 变异',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：0 接吻累计',
  },
  {
    desc: 'M6699 love_exp 口交四项能力加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    love_exp[3] += abl(12) + abl(13) + abl(16) + abl(32);',
    replace: '    love_exp[3] += 0; // 变异：四项能力加成删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：3 口交加成',
  },
  {
    desc: 'M6700 love_exp 口交舌使加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    if (talent(52)) love_exp[3] += 1;',
    replace: '    if (false) love_exp[3] += 1; // 变异：舌使加成删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：3 口交加成',
  },
  {
    desc: 'M6701 love_exp 污臭敏感与精液中毒复合加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    if (talent(62) && abl(32) > 0) love_exp[3] += abl(32) * 3;',
    replace: '    if (false) love_exp[3] += abl(32) * 3; // 变异',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：3 口交加成',
  },
  {
    desc: 'M6702 love_exp 私处感觉能力加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    love_exp[4] += abl(2);',
    replace: '    love_exp[4] += 0; // 变异：私处感觉加成删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：4 私处性交加成',
  },
  {
    desc: 'M6703 love_exp 淫壶私处加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    if (talent(232)) love_exp[4] += 1;',
    replace: '    if (false) love_exp[4] += 1; // 变异：淫壶加成删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：4 私处性交加成',
  },
  {
    desc: 'M6704 love_exp 肛门感觉能力加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    love_exp[5] += abl(3);',
    replace: '    love_exp[5] += 0; // 变异：肛门感觉加成删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：5 肛门性交加成',
  },
  {
    desc: 'M6705 love_exp 淫肛加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    if (talent(233)) love_exp[5] += 1;',
    replace: '    if (false) love_exp[5] += 1; // 变异：淫肛加成删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：5 肛门性交加成',
  },
  {
    desc: 'M6706 love_exp 百合两项能力加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    love_exp[6] += abl(22) + abl(33);',
    replace: '    love_exp[6] += 0; // 变异：百合能力加成删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：6 百合加成',
  },
  {
    desc: 'M6707 love_exp 厌男百合加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    if (talent(82)) love_exp[6] += 1;',
    replace: '    if (false) love_exp[6] += 1; // 变异：厌男加成删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：6 百合加成',
  },
  {
    desc: 'M6708 love_exp 人狼兽奸加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: "    if (talent('种族') === 2) love_exp[7] += 1;",
    replace: '    if (false) love_exp[7] += 1; // 变异：人狼加成删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：7 兽奸加成及口交回填',
  },
  {
    desc: 'M6709 love_exp 兽奸中毒能力加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    love_exp[7] += abl(39);',
    replace: '    love_exp[7] += 0; // 变异：兽奸中毒加成删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：7 兽奸加成及口交回填',
  },
  {
    desc: 'M6710 love_exp 兽奸对口交的回填删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    if (love_exp[3] > 0) love_exp[3] += love_exp[7];',
    replace: '    if (love_exp[3] > 0) love_exp[3] += 0; // 变异',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：7 兽奸加成及口交回填',
  },
  {
    desc: 'M6711 love_exp 胆怯拍摄减分删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '  if (talent(10)) love_exp[8] -= 1;',
    replace: '  if (false) love_exp[8] -= 1; // 变异：胆怯减分删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：8 拍摄倾向',
  },
  {
    desc: 'M6712 love_exp 露出狂拍摄加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '  if (talent(89)) love_exp[8] += 3;',
    replace: '  if (false) love_exp[8] += 3; // 变异：露出狂加成删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：8 拍摄倾向',
  },
  {
    desc: 'M6713 love_exp 露出癖能力加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '  love_exp[8] += abl(17);',
    replace: '  love_exp[8] += 0; // 变异：露出癖加成删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：8 拍摄倾向',
  },
  {
    desc: 'M6714 love_exp 前戏基础三维合计删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '  love_exp[9] += love_exp[5] + love_exp[4] + love_exp[6];',
    replace: '  love_exp[9] += 0; // 变异：A、V、百合不再计入前戏',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：9 前戏加成',
  },
  {
    desc: 'M6715 love_exp 淫核前戏加成误读成淫乳',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    if (talent(230)) love_exp[9] += 1;',
    replace: '    if (talent(231)) love_exp[9] += 1; // 变异：读错素质',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：9 淫核独立加成',
  },
  {
    desc: 'M6716 love_exp 吸烟次数结算删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '  if (love_exp[1] > 0) summary.push(`吸烟：${love_exp[1]}根 `);',
    replace: '  if (false) summary.push(`吸烟：${love_exp[1]}根 `); // 变异',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：1 吸烟次数',
  },
  {
    desc: 'M6717 love_exp 暗黑精灵的药物经验删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '            [1, 2],\n            [2, 1],',
    replace: '            [1, 2],\n            [2, 0], // 变异：药物经验删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：2 药物经验',
  },
  {
    desc: 'M6718 love_exp 男性错误取得百合加成',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '  if (love_exp[6] > 0 && talent(122) === 0) {',
    replace: '  if (love_exp[6] > 0) { // 变异：删除非男性限制',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：6 男性不吃百合加成',
  },
  {
    desc: 'M6719 love_exp 兽奸对私处性交的回填删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    if (love_exp[4] > 0) love_exp[4] += love_exp[7];',
    replace: '    if (love_exp[4] > 0) love_exp[4] += 0; // 变异',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：7 兽奸加成及口交回填',
  },
  {
    desc: 'M6720 love_exp 前戏两项感觉能力加成删除',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    love_exp[9] += abl(0) + abl(1);',
    replace: '    love_exp[9] += 0; // 变异：感觉能力加成删除',
    tests: ['dungeon-lovers'],
    must_mention: '恋人加成维度表：9 前戏加成',
  },
  {
    desc: 'M6842 monster_setup 错误放行 99 号物品',
    file: 'ere/system/dungeon/monster-data.js',
    find: '  if (id === 999 || id < 100 || id > 199) return 999;',
    replace: '  if (id === 999 || id < 99 || id > 199) return 999;',
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP 拒绝非法编号',
  },
  {
    desc: 'M6843 monster_setup 楼层设施槽偏移一位',
    file: 'ere/system/dungeon/monster-data.js',
    find: 'era_flag.get(floor + 349)',
    replace: 'era_flag.get(floor + 350)',
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP 购买改造时',
  },
  {
    desc: 'M6844 土地适应错误放行骷髅',
    file: 'ere/system/dungeon/monster-data.js',
    find: '  if (selection === 2 && id < 190) return 1;',
    replace: '  if (selection === 2 && id <= 190) return 1;',
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP_ABLE 按种族',
  },
  {
    desc: 'M6845 酸性化不再放行史莱姆',
    file: 'ere/system/dungeon/monster-data.js',
    find: '  if ((type === 2 || type === 5) && selection === 3) return 1;',
    replace: '  if ((type === 3 || type === 5) && selection === 3) return 1;',
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP_ABLE 按种族',
  },
  {
    desc: 'M6846 装甲化判断条件反转为仅史莱姆',
    file: 'ere/system/dungeon/monster-data.js',
    find: '  if (type !== 2 && selection === 5) return 1;',
    replace: '  if (type === 2 && selection === 5) return 1;',
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP_ABLE 按种族',
  },
  {
    desc: 'M6847 亚人被排除出兵种选择',
    file: 'ere/system/dungeon/monster-data.js',
    find: '  const humanoid = [1, 6, 7, 8, 9].includes(type);',
    replace: '  const humanoid = [6, 7, 8, 9].includes(type);',
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP_ABLE 按种族',
  },
  {
    desc: 'M6848 会睡眠术仍可转催眠师',
    file: 'ere/system/dungeon/monster-data.js',
    find: '    if (selection === 53 && magic !== 2) return 1;',
    replace: '    if (selection === 53) return 1;',
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP_ABLE 按种族',
  },
  {
    desc: 'M6849 会能量箭仍可转魔导兵',
    file: 'ere/system/dungeon/monster-data.js',
    find: '    if (selection === 52 && magic !== 3) return 1;',
    replace: '    if (selection === 52) return 1;',
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP_ABLE 按种族',
  },
  {
    desc: 'M6850 非人形猛毒菜单号错位',
    file: 'ere/system/dungeon/monster-data.js',
    find: '  } else if (selection === 4) {',
    replace: '  } else if (selection === 6) {',
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP_ABLE 按种族',
  },
  {
    desc: 'M6851 怪物改造所持金少扣 100',
    file: 'ere/system/dungeon/monster-data.js',
    find: '    era_flag.money -= 1000;',
    replace: '    era_flag.money -= 900;',
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP 购买改造时',
  },
  {
    desc: 'M6852 怪物改造非作弊资金少扣 100',
    file: 'ere/system/dungeon/monster-data.js',
    find: '    era_exflag.legit_money -= 1000;',
    replace: '    era_exflag.legit_money -= 900;',
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP 购买改造时',
  },
  {
    desc: 'M6853 基础改造错误清除兵种百位',
    file: 'ere/system/dungeon/monster-data.js',
    find: '      next_extra = Math.trunc(extra / 100) * 100 + selection;',
    replace: '      next_extra = Math.trunc(extra / 1000) * 1000 + selection;',
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP 购买改造时',
  },
  {
    desc: 'M6854 兵种改造错误清除万位遗留值',
    file: 'ere/system/dungeon/monster-data.js',
    find: '        Math.trunc(extra / 10000) * 10000 +',
    replace: '        Math.trunc(extra / 100000) * 100000 +',
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP 拒绝非法编号',
  },
  {
    desc: 'M6855 怪物列表起点错过 100',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  for (let id = 100; id < 200; id += 1) {',
    replace: '  for (let id = 101; id < 200; id += 1) {',
    tests: ['monster-play'],
    must_mention: 'MONSTERPLAY_LIST 只列出持有',
  },
  {
    desc: 'M6856 怪物列表终点错过已声明的 193',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  for (let id = 100; id < 200; id += 1) {',
    replace: '  for (let id = 100; id < 193; id += 1) {',
    tests: ['monster-play'],
    must_mention: 'MONSTERPLAY_LIST 只列出持有',
  },
  {
    desc: 'M6857 怪物列表错误隐藏库存恰为一',
    file: 'ere/system/dungeon/monster-play.js',
    find: "    if (item_count(id) >= 1 && era.get('itemkeys').includes(id)) {",
    replace:
      "    if (item_count(id) > 1 && era.get('itemkeys').includes(id)) {",
    tests: ['monster-play'],
    must_mention: 'MONSTERPLAY_LIST 只列出持有',
  },
  {
    desc: 'M6858 怪物列表四项才换行',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  print_button_grid(items, 3);',
    replace: '  print_button_grid(items, 4); // 变异：四项才换行',
    tests: ['monster-play'],
    must_mention: 'MONSTERPLAY_LIST 只列出持有',
  },
  {
    desc: 'M6859 怪物列表显示下一号名字',
    file: 'ere/system/dungeon/monster-play.js',
    find: '      items.push([id, item_name(id)]);',
    replace: '      items.push([id, item_name(id + 1)]);',
    tests: ['monster-play'],
    must_mention: 'MONSTERPLAY_LIST 只列出持有',
  },
  {
    desc: 'M6860 野狗私处经验写到肛门经验',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  EraChara.get(cid).exp.vagina_exp += y; // EXP:A:0 = 私处经验\n  await print_wait(`兽奸经验+${y}`);\n  EraChara.get(cid).exp.bestiality_exp += y; // EXP:A:56 = 兽奸经验\n  EraChara.get(cid).cflag.dog_vaginal_ejaculation += y;',
    replace:
      '  EraChara.get(cid).exp.anal_exp += y; // 变异：写错经验\n  await print_wait(`兽奸经验+${y}`);\n  EraChara.get(cid).exp.bestiality_exp += y; // EXP:A:56 = 兽奸经验\n  EraChara.get(cid).cflag.dog_vaginal_ejaculation += y;',
    tests: ['monster-play'],
    must_mention: '野狗、魔兽与马分支',
  },
  {
    desc: 'M6861 野狗兽奸经验写到触手经验',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  EraChara.get(cid).exp.bestiality_exp += y; // EXP:A:56 = 兽奸经验\n  EraChara.get(cid).cflag.dog_vaginal_ejaculation += y;',
    replace:
      '  EraChara.get(cid).exp.tentacle_exp += y; // 变异：写错经验\n  EraChara.get(cid).cflag.dog_vaginal_ejaculation += y;',
    tests: ['monster-play'],
    must_mention: '野狗、魔兽与马分支',
  },
  {
    desc: 'M6862 野狗受精计数错写怪物计数',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  EraChara.get(cid).cflag.dog_vaginal_ejaculation += y; // CFLAG:A:106 = 野狗受精计数',
    replace:
      '  EraChara.get(cid).cflag.monster_vaginal_ejaculation += y; // 变异：写错计数',
    tests: ['monster-play'],
    must_mention: '野狗、魔兽与马分支',
  },
  {
    desc: 'M6863 魔兽受精计数错写野狗计数',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  EraChara.get(cid).cflag.monster_vaginal_ejaculation += y; // CFLAG:A:107 = 阴道内射精计数\n  return 0;\n}\n\n/** horse_monster_play',
    replace:
      '  EraChara.get(cid).cflag.dog_vaginal_ejaculation += y; // 变异：写错计数\n  return 0;\n}\n\n/** horse_monster_play',
    tests: ['monster-play'],
    must_mention: '野狗、魔兽与马分支',
  },
  {
    desc: 'M6864 马的恐怖点数写错槽',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  EraChara.get(cid).jewel.fear += y * 10; // JUEL:A:10 = 恐怖点数\n  EraChara.get(cid).cflag.monster_vaginal_ejaculation += y;',
    replace:
      '  EraChara.get(cid).jewel.shame += y * 10; // 变异：写错点数\n  EraChara.get(cid).cflag.monster_vaginal_ejaculation += y;',
    tests: ['monster-play'],
    must_mention: '野狗、魔兽与马分支',
  },
  {
    desc: 'M6865 兽人两种结算分支反转',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  await print_wait(greetings[rand(5)]);\n  if (rand(2) === 0) {',
    replace: '  await print_wait(greetings[rand(5)]);\n  if (rand(2) !== 0) {',
    tests: ['monster-play'],
    must_mention: '兽人分支按第二骰',
  },
  {
    desc: 'M6866 兽人口交经验写错槽',
    file: 'ere/system/dungeon/monster-play.js',
    find: "    EraChara.get(cid).exp.oral_exp += y; // EXP:A:22 = 口交经验\n    EraChara.get(cid).exp.semen_exp += y; // EXP:A:20 = 精液经验\n  } else {\n    await print_wait('『大家，一起向魔王大人齐射…！』');",
    replace:
      "    EraChara.get(cid).exp.service_pleasure_exp += y; // 变异：写错经验\n    EraChara.get(cid).exp.semen_exp += y; // EXP:A:20 = 精液经验\n  } else {\n    await print_wait('『大家，一起向魔王大人齐射…！』');",
    tests: ['monster-play'],
    must_mention: '兽人分支按第二骰',
  },
  {
    desc: 'M6867 史莱姆肛门经验写到私处',
    file: 'ere/system/dungeon/monster-play.js',
    find: '    EraChara.get(cid).exp.anal_exp += y; // EXP:A:1 = 肛门经验\n  }\n  await era.waitAnyKey();\n  return 0;\n}\n\n/** insect_monster_play',
    replace:
      '    EraChara.get(cid).exp.vagina_exp += y; // 变异：写错经验\n  }\n  await era.waitAnyKey();\n  return 0;\n}\n\n/** insect_monster_play',
    tests: ['monster-play'],
    must_mention: '史莱姆、昆虫、藤蔓与触手',
  },
  {
    desc: 'M6868 昆虫产卵经验写到私处',
    file: 'ere/system/dungeon/monster-play.js',
    find: '    EraChara.get(cid).exp.anal_exp += y; // EXP:A:1 = 肛门经验\n  }\n  await era.waitAnyKey();\n  return 0;\n}\n\n/** ivy_monster_play',
    replace:
      '    EraChara.get(cid).exp.vagina_exp += y; // 变异：写错经验\n  }\n  await era.waitAnyKey();\n  return 0;\n}\n\n/** ivy_monster_play',
    tests: ['monster-play'],
    must_mention: '史莱姆、昆虫、藤蔓与触手',
  },
  {
    desc: 'M6869 藤蔓恐怖点数写错槽',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  EraChara.get(cid).jewel.fear += y * 10; // JUEL:A:10 = 恐怖点数\n  await era.waitAnyKey();',
    replace:
      '  EraChara.get(cid).jewel.shame += y * 10; // 变异：写错点数\n  await era.waitAnyKey();',
    tests: ['monster-play'],
    must_mention: '史莱姆、昆虫、藤蔓与触手',
  },
  {
    desc: 'M6870 触手经验错写兽奸经验',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  EraChara.get(cid).exp.tentacle_exp += y; // EXP:A:55 = 触手经验',
    replace: '  EraChara.get(cid).exp.bestiality_exp += y; // 变异：写错经验',
    tests: ['monster-play'],
    must_mention: '史莱姆、昆虫、藤蔓与触手',
  },
  {
    desc: 'M6871 巨人扩张经验错写槽',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  EraChara.get(cid).exp.anal_dilation_exp += y; // EXP:A:53 = 阴道扩张经验',
    replace:
      '  EraChara.get(cid).exp.vagina_dilation_exp += y; // 变异：写错经验',
    tests: ['monster-play'],
    must_mention: '妖精、巨人、男女魔族',
  },
  {
    desc: 'M6872 男魔族两种结算分支反转',
    file: 'ere/system/dungeon/monster-play.js',
    find: "  await print_wait('『真，真的可以吗！？魔王大人！…真不敢相信…』');\n  if (rand(2) === 0) {",
    replace:
      "  await print_wait('『真，真的可以吗！？魔王大人！…真不敢相信…』');\n  if (rand(2) !== 0) {",
    tests: ['monster-play'],
    must_mention: '妖精、巨人、男女魔族',
  },
  {
    desc: 'M6873 女魔族百合经验反向扣减',
    file: 'ere/system/dungeon/monster-play.js',
    find: '    EraChara.get(cid).exp.lesbian_exp += y;',
    replace: '    EraChara.get(cid).exp.lesbian_exp -= y;',
    tests: ['monster-play'],
    must_mention: '妖精、巨人、男女魔族',
  },
  {
    desc: 'M6874 食脑魔错误消费死代码随机数',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  void rand;\n  await print_wait',
    replace: '  rand(40); // 变异：执行死代码随机数\n  await print_wait',
    tests: ['monster-play'],
    must_mention: '食脑魔保留无条件返回',
  },
  {
    desc: 'M6875 monster_play 怪物数据写入第 4 列',
    file: 'ere/system/dungeon/monster-play.js',
    find: '    monster_data(selected, 5, -1, -1, -1, rand);',
    replace: '    monster_data(selected, 4, -1, -1, -1, rand);',
    tests: ['monster-play'],
    must_mention: 'MONSTER_PLAY 非狗先生成第 5 列',
  },
  {
    desc: 'M6876 monster_play 经验增量下界少一',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  const y = rand(5) + 3; // Y = RAND:5 + 3',
    replace: '  const y = rand(5) + 2; // 变异：增量下界',
    tests: ['monster-play'],
    must_mention: 'MONSTER_PLAY 取消返回 0',
  },
  {
    desc: 'M6877 monster_play 处女丧失门槛错误抬高',
    file: 'ere/system/dungeon/monster-play.js',
    find: 'EraChara.get(cid).talent.virgin === 1 &&\n    EraChara.get(cid).exp.vagina_exp > 0',
    replace:
      'EraChara.get(cid).talent.virgin === 1 && EraChara.get(cid).exp.vagina_exp > 5',
    tests: ['monster-play'],
    must_mention: 'MONSTER_PLAY 取消返回 0',
  },
  {
    desc: 'M6878 monster_play 回合结束错转据点',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  return begin(STATE.TURNEND); // 其后的 RETURN 1 因本次返回而不可达',
    replace: '  return begin(STATE.SHOP); // 变异：错转据点',
    tests: ['monster-play'],
    must_mention: 'MONSTER_PLAY 取消返回 0',
  },
  {
    desc: 'M6879 select_target 的怪物玩弄真身调用删除',
    file: 'ere/page/page-select-target.js',
    find: '      return monster_play_mod.monster_play();',
    replace: '      return 0; // 变异：删除怪物玩弄调用',
    tests: ['page-select-target'],
    must_mention: '1002 其它：进入 monster_play 真身',
  },
  {
    desc: 'M6880 DUNGEON_INFO2 的怪物改造真身调用删除',
    file: 'ere/page/page-dungeon-info2.js',
    find: '          await monster_setup(sub_result);',
    replace:
      '          await Promise.resolve(sub_result); // 变异：删除怪物改造调用',
    tests: ['page-dungeon-info'],
    must_mention: 'INFO2：部下状态总览',
  },
  {
    desc: 'M6882 结婚日主函数整体删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function marriage_day(cid, rand = default_rand, restart_turnend = true) {',
    replace:
      'async function marriage_day(cid, rand = default_rand, restart_turnend = true) {\n  return 0; // 变异：主函数删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '主函数：野狗婚姻完成分支后清记录并发出 TURNEND',
  },
  {
    desc: 'M6883 野狗婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function marriage_day_dog(cid, y = 1, rand = default_rand) {',
    replace:
      'async function marriage_day_dog(cid, y = 1, rand = default_rand) {\n  return 0; // 变异：野狗结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '身体分流写入不同经验，后者另有显式等待',
  },
  {
    desc: 'M6884 魔王配偶婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function marriage_day_you(cid, y = 1) {',
    replace:
      'async function marriage_day_you(cid, y = 1) {\n  return 0; // 变异：魔王配偶结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '身体分流写入不同经验，后者另有显式等待',
  },
  {
    desc: 'M6885 恋人配偶婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function marriage_day_lovers(lover_type, cid, rand = default_rand) {',
    replace:
      'async function marriage_day_lovers(lover_type, cid, rand = default_rand) {\n  return 0; // 变异：恋人配偶结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '角色与恋人配偶分支沿用现有名字并执行等待',
  },
  {
    desc: 'M6886 角色配偶婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function marriage_day_slave(cid, spouse) {',
    replace:
      'async function marriage_day_slave(cid, spouse) {\n  return 0; // 变异：角色配偶结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '角色与恋人配偶分支沿用现有名字并执行等待',
  },
  {
    desc: 'M6887 兽人婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function orc_marriage_day(cid, y = 1, rand = default_rand) {',
    replace:
      'async function orc_marriage_day(cid, y = 1, rand = default_rand) {\n  return 0; // 变异：兽人结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '种族正文按确定性随机源结算经验',
  },
  {
    desc: 'M6888 史莱姆婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function slime_marriage_day(cid, y = 1) {',
    replace:
      'async function slime_marriage_day(cid, y = 1) {\n  return 0; // 变异：史莱姆结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '种族正文按确定性随机源结算经验',
  },
  {
    desc: 'M6889 虫族婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function insect_marriage_day(cid, y = 1, rand = default_rand) {',
    replace:
      'async function insect_marriage_day(cid, y = 1, rand = default_rand) {\n  return 0; // 变异：虫族结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '母乳进化经属主门面写素质与寄生经验',
  },
  {
    desc: 'M6890 藤蔓婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function ivy_marriage_day(cid, y = 1) {',
    replace:
      'async function ivy_marriage_day(cid, y = 1) {\n  return 0; // 变异：藤蔓结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '高欲望与身体分流分别结算',
  },
  {
    desc: 'M6891 触手婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function syokusyu_marriage_day(cid, y = 1) {',
    replace:
      'async function syokusyu_marriage_day(cid, y = 1) {\n  return 0; // 变异：触手结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '高欲望与身体分流分别结算',
  },
  {
    desc: 'M6892 妖精婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function faily_marriage_day(cid, y = 1, rand = default_rand) {',
    replace:
      'async function faily_marriage_day(cid, y = 1, rand = default_rand) {\n  return 0; // 变异：妖精结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '依次授予魅惑，并用同一随机源决定教学',
  },
  {
    desc: 'M6893 巨人婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function giant_marriage_day(cid, y = 1, rand = default_rand) {',
    replace:
      'async function giant_marriage_day(cid, y = 1, rand = default_rand) {\n  return 0; // 变异：巨人结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '三种人形配偶都执行可区分的初婚结算',
  },
  {
    desc: 'M6894 男性婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function man_marriage_day(cid, y = 1, rand = default_rand) {',
    replace:
      'async function man_marriage_day(cid, y = 1, rand = default_rand) {\n  return 0; // 变异：男性结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '三种人形配偶都执行可区分的初婚结算',
  },
  {
    desc: 'M6895 女性婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function girl_marriage_day(cid, y = 1, rand = default_rand) {',
    replace:
      'async function girl_marriage_day(cid, y = 1, rand = default_rand) {\n  return 0; // 变异：女性结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '三种人形配偶都执行可区分的初婚结算',
  },
  {
    desc: 'M6896 兽类婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function beast_marriage_day(cid, y = 1) {',
    replace:
      'async function beast_marriage_day(cid, y = 1) {\n  return 0; // 变异：兽类结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '兽类、脑寄生与马匹分支写各自状态',
  },
  {
    desc: 'M6897 脑寄生婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function brain_marriage_day(cid, y = 1, rand = default_rand) {',
    replace:
      'async function brain_marriage_day(cid, y = 1, rand = default_rand) {\n  return 0; // 变异：脑寄生结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '兽类、脑寄生与马匹分支写各自状态',
  },
  {
    desc: 'M6898 马匹婚后结算删除',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'async function horse_marriage_day(cid, y = 1, rand = default_rand) {',
    replace:
      'async function horse_marriage_day(cid, y = 1, rand = default_rand) {\n  return 0; // 变异：马匹结算删除',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '兽类、脑寄生与马匹分支写各自状态',
  },
  {
    desc: 'M6899 TURNEND 结婚日调用断线',
    file: 'ere/system/turnend-settle.js',
    find: '    await marriage_day(cid, undefined, false);',
    replace: '    // 变异：结婚日调用断线',
    tests: ['event-turnend'],
    must_mention: '结婚日接入：普通档逐角色调用真身，妊娠角色看到婚后生活',
  },
  {
    desc: 'M6900 怪物库存零仍执行婚后事件',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '    if (monster_stock(monster_id) <= 0) return 0;',
    replace:
      '    if (monster_stock(monster_id) < 0) return 0; // 变异：零库存放行',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '主函数：怪物库存不足时爱情已增加，但不进入婚后事件',
  },
  {
    desc: 'M6901 婚后不清异种妊娠对象记录',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '  EraChara.get(cid).cflag.fetus_monster_index = 0; // CFLAG[112] = 异种妊娠对象',
    replace: '  // 变异：不清异种妊娠对象记录',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '主函数：野狗婚姻完成分支后清记录并发出 TURNEND',
  },
  {
    desc: 'M6902 婚后错误回到商店而非继续日结算',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '  if (restart_turnend) return begin(STATE.TURNEND);',
    replace:
      '  if (restart_turnend) return begin(STATE.SHOP); // 变异：婚后错误回到商店',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '主函数：野狗婚姻完成分支后清记录并发出 TURNEND',
  },
  {
    desc: 'M6903 种族分支修改后的 Y 未回传售乳结算',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '    if (branch) final_y = await branch(cid, y, rand);',
    replace: '    if (branch) await branch(cid, y, rand); // 变异：丢掉 Y 回传',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '主函数：种族分支修改后的 Y 用于售乳双账本',
  },
  {
    desc: 'M6904 非主角误入野狗的主角专属分支',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '    cid === 0 &&\n    EraChara.get(cid).talent.bitch == 0 &&\n    (EraChara.get(cid).abl.bestiality_addiction <= 1 ||',
    replace:
      '    cid >= 0 && // 变异：所有角色都视为 A == 0\n    EraChara.get(cid).talent.bitch == 0 &&\n    (EraChara.get(cid).abl.bestiality_addiction <= 1 || EraChara.get(cid).cflag.spousal_love < 50)',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '身体分流写入不同经验，后者另有显式等待',
  },
  {
    desc: 'M6905 TURNEND 接入把结婚日的转场当出口（同状态重入，主循环无限重进 TURNEND）',
    file: 'ere/system/turnend-settle.js',
    find: '    await marriage_day(cid, undefined, false);',
    replace: '    return marriage_day(cid); // 变异：把结婚日的转场当出口上抛',
    tests: ['event-turnend'],
    must_mention: '结婚日接入：完成婚后事件后顺接剩余结算并回到 SHOP',
  },
  {
    desc: 'M6906 种类零漏掉角色配偶回退',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '    else await marriage_day_slave(cid, marriage_chara);',
    replace: '    // 变异：漏掉最终 ELSE 的角色配偶回退',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '主函数：种类零回退到默认角色的同居正文',
  },
  {
    desc: 'M6907 未知恋人类型错误补齐空白',
    file: 'ere/system/dungeon/marriage-day.js',
    find: "  return name ? name.padEnd(14, '　') : '';",
    replace: "  return name.padEnd(14, '　'); // 变异：空名字也补齐",
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '角色与恋人配偶分支沿用现有名字并执行等待',
  },
  {
    desc: 'M6908 野狗婚后动态正文拆成多行',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '  } else if (EraChara.get(cid).talent.bitch == 1) {\n    let description = chara_name(cid);',
    replace:
      "  } else if (EraChara.get(cid).talent.bitch == 1) {\n    era.print(chara_name(cid));\n    let description = ''; // 变异：拆开同一显示行",
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '身体分流写入不同经验，后者另有显式等待',
  },
  {
    desc: 'M6909 主标题只输出结婚生活后缀',
    file: 'ere/kojo/marriage-day/common.kojo',
    find: 'marriage_day_1:\n- "*%TARGET%和%SPOUSE_NAME%的结婚生活*"',
    replace: 'marriage_day_1:\n- "的结婚生活*" // 变异：标题前段丢失',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '主函数：种类零回退到默认角色的同居正文',
  },
  {
    desc: 'M6910 魔王未声明状态误阻断共同生活',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '  if (EraChara.get(cid).cflag.state != 0 || EraChara.get(0).cflag.state != 0) {',
    replace:
      "  if (EraChara.get(cid).cflag.state != 0 || era.get('cflag:0:9998') != 0) { // 变异：未声明值不兜零",
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '身体分流写入不同经验，后者另有显式等待',
  },
  {
    desc: 'M6911 兽人低爱情误跳高爱情标签',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '    } else if (EraChara.get(cid).cflag.spousal_love > 40) {\n      // RAW: GOTO ORC_MARRIAGE_DAY40',
    replace:
      '    } else if (EraChara.get(cid).cflag.spousal_love > 30) {\n      // 变异：低爱情误跳高爱情标签',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '低爱情的随机分支不会误跳高爱情标签',
  },
  {
    desc: 'M6912 巨人高爱情展示漏加肛门经验',
    file: 'ere/system/dungeon/marriage-day.js',
    find: "        marriage_giant_kojo['giant_marriage_day_10']({ Y: String(y) });\n        // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）\n        EraChara.get(cid).exp.anal_exp += y;\n        // EXP[5] + = y（变量语义：EXP 族，(cid)[5] +）",
    replace:
      "        marriage_giant_kojo['giant_marriage_day_10']({ Y: String(y) });\n        // 变异：漏加肛门经验\n        // EXP[5] + = y（变量语义：EXP 族，(cid)[5] +）",
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '高爱情展示的肛交分支增加肛门经验',
  },
  {
    desc: 'M6913 男性配偶高爱情分支颠倒私处封印',
    file: 'ere/system/dungeon/marriage-day.js',
    find: "      description += '和睦地相拥着，';\n    }\n\n    if (\n      EraChara.get(cid).talent.vagina_seal == 1 ||",
    replace:
      "      description += '和睦地相拥着，';\n    }\n\n    if (\n      EraChara.get(cid).talent.vagina_seal == 0 || // 变异：颠倒私处封印",
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '高爱情夫妻分支尊重私处封印',
  },
  {
    desc: 'M6914 女性配偶百合气质门槛抬高',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '  } else if (EraChara.get(cid).abl.lesbian_temper >= 1) {',
    replace:
      '  } else if (EraChara.get(cid).abl.lesbian_temper > 1) { // 变异：门槛抬高',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '百合气质角色接受妻子且不进入惩罚分支',
  },
  {
    desc: 'M6915 史莱姆低欲望误加自慰经验',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '  if (EraChara.get(cid).abl.lust >= 3) {\n    // EXP:cid[10] + = y（变量语义：EXP 族，cid[10] +）',
    replace:
      '  if (EraChara.get(cid).abl.lust >= 2) { // 变异：低欲望也加自慰经验\n    // EXP:cid[10] + = y（变量语义：EXP 族，cid[10] +）',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '低欲望不会获得自慰经验',
  },
  {
    desc: 'M6916 虫族男性误入母乳进化分支',
    file: 'ere/system/dungeon/marriage-day.js',
    find: 'id).cflag.spousal_love * y + 10;\n    // JUEL:cid[14] + = (CFLAG:cid[602] * y ',
    replace:
      'if (EraChara.get(cid).talent.virgin == 0 && EraChara.get(cid).talent.male == 1) { // 变异：男性误入',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '男性不会进入母乳进化分支',
  },
  {
    desc: 'M6917 藤蔓低欲望误入主动侍奉分支',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '  if (EraChara.get(cid).abl.lust >= 4) {',
    replace:
      '  if (EraChara.get(cid).abl.lust >= 3) { // 变异：降低主动侍奉门槛',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '低欲望不会进入主动侍奉分支',
  },
  {
    desc: 'M6918 触手把未封印女性误判为封印分支',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '    EraChara.get(cid).talent.male == 1\n  ) {\n    era.print(\n      `${clitoris_word(cid)},乳房,肛门点数+',
    replace:
      '    EraChara.get(cid).talent.male == 0 // 变异：颠倒身体分流\n  ) {\n    era.print(\n      `${clitoris_word(cid)},乳房,肛门点数+',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '未封印女性获得私处经验',
  },
  {
    desc: 'M6919 妖精教学随机范围扩大',
    file: 'ere/system/dungeon/marriage-day.js',
    find: "  if (rand(10) == 0) {\n    await marriage_faily_kojo['faily_marriage_day_3']({",
    replace:
      "  if (rand(10) <= 1) { // 变异：扩大教学随机范围\n    await marriage_faily_kojo['faily_marriage_day_3']({",
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '教学随机未命中时不会授予魅惑',
  },
  {
    desc: 'M6920 兽类高爱情错误要求同时具备兽奸中毒',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '.get(cid).talent.male || EraChara.get(cid).talent.futanari) {\n    if (EraChara.get(cid).talent.penis_state == 2) {\n      if (\n        marriage_partner_status(cid) == 0 &&\n        rand(10) == 0 &&\n        era_flag.game_settings & SETTING_MASK.NTR\n      ) {\n        // CFLAG[603]  = 1（变量语义：CFLAG 族，(cid)[603]）\n        EraChara.get(cid).cflag.spouse_status = 1;\n      } else if (marriage_partner_status(cid) == 1 && rand(10) == 0) {\n        // CFLAG[603]  = 2（变量语义',
    replace:
      '} else if (EraChara.get(cid).abl.bestiality_addiction >= 1 && EraChara.get(cid).cflag.spousal_love > 40) { // 变异：错用且\n    if (\n      EraChara.get(cid).talent.vagina_seal == 1 ||\n      (EraChara.get(cid).cflag.special_costume_type == 79 &&\n        EraChara.get(cid).cflag.clothing_state & 64 &&\n        era_flag.clothing_system) ||\n      EraChara.get(cid).talent.male == 1\n    ) {\n      await era.printAndWait(\n        `${chara_name(cid)}如牝犬一般吐着舌头兴奋地扭动腰肢迎接着${marriage_name(cid)}。`,',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '高爱情角色进入高收益兽奸分支',
  },
  {
    desc: 'M6921 脑寄生扩大漏尿随机命中范围',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '  if (EraChara.get(cid).talent.incontinence_fetish == 1 || rand(20) == 0) {',
    replace:
      '  if (EraChara.get(cid).talent.incontinence_fetish == 1 || rand(20) <= 1) { // 变异：扩大漏尿随机范围',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '漏尿随机未命中时进入脑侵与幻觉分支',
  },
  {
    desc: 'M6922 马匹把饮精随机误判为交合',
    file: 'ere/system/dungeon/marriage-day.js',
    find: '  if (EraChara.get(cid).talent.bitch == 1 || cid === 0) {\n    if (rand(2) == 0) {\n      if (',
    replace:
      '  if (EraChara.get(cid).talent.bitch == 1 || cid === 0) {\n    if (rand(2) <= 1) { // 变异：饮精随机误入交合\n      if (',
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention: '饮精分支获得五倍口交与兽奸经验',
  },
  {
    desc: 'M10116 campaign_quest：剧情推进门槛 off-by-one（> 改 >=，重复推进，#469）',
    file: 'ere/system/dungeon/dungeon-campaign.js',
    find: 'ber} cid 队长（ARG:0）\n * @returns {Promise<number>} RESULT（FLAG:400 < 1 时恒 0）\n */',
    replace:
      '  if (EraChara.get(cid).cflag.invasion_floor >= era_flag.campaign_story_progress) {',
    tests: ['dungeon-main'],
    must_mention: '楼层未超过剧情进度时不重复推进剧情',
  },
  {
    desc: 'M10117 campaign_quest：剧情进度计数删除（FLAG:401 停在 0，#469）',
    file: 'ere/system/dungeon/dungeon-campaign.js',
    find: `    await campaign_story_family.call(active, { whenMissing: 0, args: [] });
    era_flag.campaign_story_progress += 1;`,
    replace: `    await campaign_story_family.call(active, { whenMissing: 0, args: [] });
    // 变异：进度计数删除`,
    tests: ['dungeon-main'],
    must_mention: 'FLAG:401 += 1',
  },
  {
    desc: 'M10118 campaign_ending：全员取消派遣判断条件失效（=== 12 改 === 1200，#469）',
    file: 'ere/system/dungeon/dungeon-campaign.js',
    find: '  for (const cid of era.getAddedCharacters()) {\n    if (EraChara.get(cid).cflag.state === 12) {\n      party_del(cid);\n      EraChara.get(cid).cflag.state = 0;\n      EraChara.get(cid).cflag.returned_to_town = 0;\n    }\n  }',
    replace:
      '  for (const cid of era.getAddedCharacters()) {\n    if (EraChara.get(cid).cflag.state === 1200) {\n      // 变异：判断条件失效\n      party_del(cid);\n      EraChara.get(cid).cflag.state = 0;\n      EraChara.get(cid).cflag.returned_to_town = 0;\n    }\n  }',
    tests: ['dungeon-main'],
    must_mention: '无条件取消全员派遣',
  },
  {
    desc: 'M10119 campaign_room：FLAG:400 早退检查失效（<1 改 <0，#469）',
    file: 'ere/system/dungeon/dungeon-campaign.js',
    find: `async function campaign_room(floor) {
  const active = era_flag.hero_campaign_active;
  if (active < 1) {
    return 0;
  }`,
    replace: `async function campaign_room(floor) {
  const active = era_flag.hero_campaign_active;
  if (active < 0) {
    // 变异：检查失效
    return 0;
  }`,
    tests: ['dungeon-room'],
    must_mention: 'FLAG:400 < 1 时恒 0（未在战役中）',
  },
  {
    desc: 'M10120 campaign_room_extra：FLAG:400 早退检查失效（<1 改 <0，#469）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: `async function campaign_room_extra(floor) {
  const active = era_flag.hero_campaign_active;
  if (active < 1) {
    return 0;
  }`,
    replace: `async function campaign_room_extra(floor) {
  const active = era_flag.hero_campaign_active;
  if (active < 0) {
    // 变异：检查失效
    return 0;
  }`,
    tests: ['dungeon-room'],
    must_mention: 'FLAG:400 < 1 时恒 0（未在战役中）',
  },
  {
    desc: 'M10121 campaign_trap：whenMissing 从预置值 0 改回旧存根的 -1（#469）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: `  return campaign_trap_family.call(active, {
    whenMissing: 0,
    args: [trap_num],
  });`,
    replace: `  return campaign_trap_family.call(active, {
    whenMissing: -1, // 变异：倒退回旧存根的 -1
    args: [trap_num],
  });`,
    tests: ['dungeon-trap'],
    must_mention: '按 campaign_trap_1 的映射表返回陷阱 ID',
  },
  {
    desc: 'M10122 campaign_monster_list：FLAG:400 未置位时骸骨缺省改错（190 改 0，#469）',
    file: 'ere/system/dungeon/dungeon-campaign.js',
    find: `  const active = era_flag.hero_campaign_active;
  if (active < 1) {
    return 190;
  }`,
    replace: `  const active = era_flag.hero_campaign_active;
  if (active < 1) {
    return 0; // 变异：骸骨缺省改错
  }`,
    tests: ['dungeon-battle'],
    must_mention: '骸骨缺省',
  },
  {
    desc: 'M10123 campaign_monster_list：whenMissing 骸骨缺省改错（190 改 0，#469）',
    file: 'ere/system/dungeon/dungeon-campaign.js',
    find: `  return campaign_monster_list_family.call(active, {
    whenMissing: 190,
    args: [floor, rand],
  });`,
    replace: `  return campaign_monster_list_family.call(active, {
    whenMissing: 0, // 变异：骸骨缺省改错
    args: [floor, rand],
  });`,
    tests: ['dungeon-battle'],
    must_mention: 'whenMissing 骸骨缺省',
  },
  {
    desc: 'M9882 source_check_auto 接入退回存根（不再直接调真实处理器）',
    file: 'ere/system/dungeon/dungeon-battle.js',
    // #889：真身迁到 system/train/autotrain.js，本文件只留同名转发；
    // 条目仍锚在这里——「接入是否转发」正是本文件的契约
    find: `async function source_check_auto() {
  return autotrain_mod.source_check_auto();
}`,
    replace: `async function source_check_auto() {
  // 变异：不再转发真实处理器（回合循环的 UPCHECK 等价步也没了）
}`,
    tests: ['dungeon-battle'],
    must_mention: '真实处理器执行',
  },
  {
    desc: 'M10620 再起点分支：CFLAG:520 的门面名退回未登记的「到达阶层」（写不落 era.set，#484）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '      EraChara.get(arg0).cflag.target_floor = 8; // CFLAG:520 = 8',
    replace:
      '      chara(arg0).dungeon.到达阶层 = 8; // 变异：退回未登记的门面名',
    tests: ['dungeon-main'],
    must_mention: '再起点分支的 CFLAG:520 = 8 真的落进变量',
  },
  {
    desc: 'M10621 再起点分支：CFLAG:520 的目标值改错（8 改 7，#484）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '      EraChara.get(arg0).cflag.target_floor = 8; // CFLAG:520 = 8',
    replace:
      '      EraChara.get(arg0).cflag.target_floor = 7; // 变异：目标值改错',
    tests: ['dungeon-main'],
    must_mention: '再起点分支的 CFLAG:520 = 8 真的落进变量',
  },
  {
    desc: 'M10622 体力富余分支：CFLAG:520 的写值改错（FLOOR 改 FLOOR + 1，#484 抽查补位）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '      EraChara.get(arg0).cflag.target_floor = ctx.floor; // CFLAG:520 = FLOOR',
    replace:
      '      EraChara.get(arg0).cflag.target_floor = ctx.floor + 1; // 变异：写值改错',
    tests: ['dungeon-main'],
    must_mention: '体力富余分支：状态良好时 CFLAG:520 记下当前阶层并下潜一层',
  },

  // —— #500 四个 _AUTO 变体的调用点接入（守两类：调用点退回占位、
  //    调错变体）。九处调用点里两处战斗入口各一条、淫虫/史莱姆/肛门虫
  //    各一条、催眠两档各一条、宴会风俗两条；「调错变体」按变体各给一条
  //    （换成一个效果可区分的同类变体，测试的输出/常量断言当场红）——
  {
    desc: 'M10713 com3_auto 深档调用点退回占位（不再执行真身——自动调教回数与专属文本都不出）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '    const com3_auto = autotrain_mod.com3_auto; // CALL com3_auto\n    com3_auto();\n    await autotrain_mod.source_check_auto();\n    if (show) {\n      era.print(\n        `${name}连怪物跑到面前的声音都听不到了。（攻击力和防御力降为0！）`,',
    replace:
      '    // 变异：调用点退回占位（不执行 COM3_AUTO 真身）\n    await autotrain_mod.source_check_auto();\n    if (show) {\n      era.print(\n        `${name}连怪物跑到面前的声音都听不到了。（攻击力和防御力降为0！）`,',
    tests: ['dungeon-trap'],
    must_mention: 'com3_auto 真身被调',
  },
  {
    desc: 'M10714 com3_auto 深档调错变体（com3_auto 换成 com0_auto——自动调教回数照涨，文本与常量露馅）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '    const com3_auto = autotrain_mod.com3_auto; // CALL com3_auto\n    com3_auto();\n    await autotrain_mod.source_check_auto();\n    if (show) {\n      era.print(\n        `${name}连怪物跑到面前的声音都听不到了。（攻击力和防御力降为0！）`,',
    replace:
      '    const com0_auto = autotrain_mod.com0_auto; // 变异：调错变体\n    com0_auto();\n    await autotrain_mod.source_check_auto();\n    if (show) {\n      era.print(\n        `${name}连怪物跑到面前的声音都听不到了。（攻击力和防御力降为0！）`,',
    tests: ['dungeon-trap'],
    must_mention: 'com3_auto 真身被调',
  },
  {
    desc: 'M10715 com3_auto 浅档调用点退回占位（不再执行真身——浅度催眠档的回数停在 1）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '    const com3_auto = autotrain_mod.com3_auto; // CALL com3_auto\n    com3_auto();\n    await autotrain_mod.source_check_auto();\n    if (show) {\n      era.print(\n        `${name}连怪物跑到面前的声音都听不到了。（攻击力和防御力下降一半！）`,',
    replace:
      '    // 变异：浅度档的调用点退回占位\n    await autotrain_mod.source_check_auto();\n    if (show) {\n      era.print(\n        `${name}连怪物跑到面前的声音都听不到了。（攻击力和防御力下降一半！）`,',
    tests: ['dungeon-trap'],
    must_mention: '浅度档同样接真身',
  },
  {
    desc: 'M10716 com50_auto 调用点退回占位（不再执行真身——液体追加/露出与专属文本都不出）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '  const com50_auto = autotrain_mod.com50_auto; // CALL com50_auto\n  com50_auto();',
    replace: `  // 变异：调用点退回占位（不执行 COM50_AUTO 真身）`,
    tests: ['dungeon-trap'],
    must_mention: 'com50_auto 真身被调',
  },
  {
    desc: 'M10717 com50_auto 调错变体（com50_auto 换成 com3_auto——回数照涨，液体追加/露出落空）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '  const com50_auto = autotrain_mod.com50_auto; // CALL com50_auto\n  com50_auto();',
    replace: `  const com3_auto = autotrain_mod.com3_auto; // 变异：调错变体
  com3_auto();`,
    tests: ['dungeon-trap'],
    must_mention: 'com50_auto 真身被调',
  },
  {
    desc: 'M10718 com13_auto 肛门虫陷阱调用点退回占位（不再执行真身——losebase 与逃离常量都不出）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: `    const com13_auto = autotrain_mod.com13_auto;
    com13_auto();`,
    replace: '    // 变异：调用点退回占位（不执行 COM13_AUTO 真身）',
    tests: ['dungeon-trap'],
    must_mention:
      'com13_auto 真身被调（本体只在 TEQUIP:90 时改说「肛门触手」）',
  },
  {
    desc: 'M10719 com13_auto 调错变体（com13_auto 换成 com0_auto——回数照涨，本体文本换人）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: `    const com13_auto = autotrain_mod.com13_auto;
    com13_auto();`,
    replace: `    const com0_auto = autotrain_mod.com0_auto; // 变异：调错变体
    com0_auto();`,
    tests: ['dungeon-trap'],
    must_mention:
      'com13_auto 真身被调（本体只在 TEQUIP:90 时改说「肛门触手」）',
  },
  {
    desc: 'M10720 com0_auto 淫虫陷阱调用点退回占位（不再执行真身——性行为 60 与 losebase 常量都不出）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: `  const com0_auto = autotrain_mod.com0_auto;
  com0_auto();`,
    replace: `  // 变异：调用点退回占位（不执行 COM0_AUTO 真身）`,
    tests: ['dungeon-trap'],
    must_mention: 'com0_auto 真身被调',
  },
  {
    desc: 'M10721 com0_auto 调错变体（com0_auto 换成 com63_auto——回数照涨，专属文本与常量落空）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: `  const com0_auto = autotrain_mod.com0_auto;
  com0_auto();`,
    replace: `  const com63_auto = autotrain_mod.com63_auto; // 变异：调错变体
  com63_auto();`,
    tests: ['dungeon-trap'],
    must_mention: 'com0_auto 真身被调',
  },
  {
    desc: 'M10722 com0_auto 宴会风俗（娼婦購入分支）调用点退回占位（不再执行真身）',
    file: 'ere/system/dungeon/dungeon-town.js',
    find: '          autotrain_mod.com0_auto(); // CALL com0_auto',
    replace: `          // 变异：调用点退回占位（不执行 com0_auto 真身）`,
    tests: ['dungeon-town'],
    must_mention: 'com0_auto 真身被调',
  },
  {
    desc: 'M10723 com0_auto 宴会风俗（少年风俗分支）调用点退回占位（不再执行真身）',
    file: 'ere/system/dungeon/dungeon-town.js',
    find: '        await before_autotrain();\n        autotrain_mod.com0_auto(); // CALL com0_auto',
    replace: `        await before_autotrain();\n        // 变异：调用点退回占位（不执行 com0_auto 真身）`,
    tests: ['dungeon-town'],
    must_mention: 'com0_auto 真身被调',
  },
  {
    desc: 'M10724 com13_auto 勇者侧攻击调用点退回占位（不再执行真身）',
    file: 'ere/system/dungeon/dungeon-battle.js',
    find: '    autotrain_mod.com13_auto();',
    replace: `    // 变异：调用点退回占位（不执行 COM13_AUTO 真身）`,
    tests: ['dungeon-battle'],
    must_mention: 'LOSEBASE:0 = 10（COM13 专属，结算后 2000 - 10）',
  },
  {
    desc: 'M10725 com13_auto 角色对角色的攻击调用点退回占位（不再执行真身）',
    file: 'ere/system/dungeon/dungeon-battle2.js',
    find: `    const com13_auto = autotrain_mod.com13_auto;
    com13_auto();`,
    replace: `    // 变异：调用点退回占位（不执行 COM13_AUTO 真身）`,
    tests: ['dungeon-battle'],
    must_mention: 'LOSEBASE:0 = 10（COM13 专属，结算后 2000 - 10）',
  },
  // —— #508：迷宫自动调教链的 UPCHECK 等价步 ——
  {
    desc: 'M11007 自动调教结算后不补 nextTurnInTrain（NOWEX→EX 不合并、SOURCE 不消费）',
    file: 'ere/system/train/autotrain.js',
    find: '  era.nextTurnInTrain();',
    replace: '  // 变异：不补 UPCHECK 等价步',
    tests: ['dungeon-trap'],
    must_mention: '已被第三站清零',
  },
  {
    desc: 'M11485 bedroom_battle_male 男人位判断条件取反（TALENT:0:122 非 0 改成取反：男女魔王的 MODE 互换）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '  if (EraChara.get(0).talent.male) {',
    replace: '  if (!EraChara.get(0).talent.male) { // 变异：判断条件取反',
    tests: ['dungeon-bedroom'],
    must_mention: 'MODE 2',
  },
  {
    desc: 'M11486 bedroom_battle_male 欲望门槛 > 8 改成 > 7（8 档被错升一档）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '  if (EraChara.get(0).abl.lust > 8) {',
    replace: '  if (EraChara.get(0).abl.lust > 7) { // 变异：门槛错',
    tests: ['dungeon-bedroom'],
    must_mention: '欲望恰为 8',
  },
  {
    desc: 'M11487 bedroom_battle_male 睡着分支文案错（MODE 0 也返回「察觉到了气息」）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '    ? `${chara_name(0)}从睡梦中醒了过来。`',
    replace:
      '    ? `${chara_name(0)}察觉到了${chara_name(cid)}的气息。` // 变异：MODE 0 文案错',
    tests: ['dungeon-bedroom'],
    must_mention: 'MODE 0',
  },
  {
    desc: 'M11489 bedroom_battle_male 挑战分支漏掉函数返回的后半句（只打调用方那一句——两句本应同一行，#548）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '          (await bedroom_battle_male(arg0)),',
    replace: "          '', // 变异：漏掉函数返回的后半句",
    tests: ['dungeon-bedroom'],
    must_mention: '两句拼成同一行',
  },
  // —— #572：迷宫战果结算奖惩菜单的选项按钮化 ——
  {
    desc: 'M12030 奖赏三选退回纯文本行（引擎里点不动）',
    file: 'ere/system/dungeon/dungeon-after.js',
    find: "  era.printButton('授予勋章', 1);",
    replace: "  era.print('[1] 授予勋章'); // 变异",
    tests: ['dungeon-after'],
    must_mention: '白名单＝三枚按钮',
  },
  {
    desc: 'M12031 惩罚九选退回纯文本行（同上）',
    file: 'ere/system/dungeon/dungeon-after.js',
    find: "  era.printButton('低压电椅刑', 1);",
    replace: "  era.print('[1] 低压电椅刑'); // 变异",
    tests: ['dungeon-after'],
    must_mention: '白名单＝九枚按钮',
  },
  // —— #597：收尾的 PRINTL 只结束上一行，不是空行。十一条各把空行
  //    补回去（旧写法），三条守真空行不许删 ——
  {
    desc: 'M12100 落穴段收尾补回空行（收尾 PRINTL 只收那串 PRINTFORM 拼出的一行）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '  // 的 PRINTL 只结束上面那串 `PRINTFORM` 拼起来的一行（PRINTFORM\n  // 不换行），**不是空行**——ere 侧每段各自一次 print，故不补空行（#597）\n\n  return 0;\n}\n\n/**\n * arrow_trap：射箭陷阱（ITEM:61）。',
    replace:
      '  era.println(); // 变异：照「收尾 PRINTL 再补一条」翻译的旧写法\n  // 的 PRINTL 只结束上面那串 `PRINTFORM` 拼起来的一行（PRINTFORM\n  // 不换行），**不是空行**——ere 侧每段各自一次 print，故不补空行（#597）\n\n  return 0;\n}\n\n/**\n * arrow_trap：射箭陷阱（ITEM:61）。',
    tests: ['dungeon-trap'],
    must_mention: '落穴：收尾的 PRINTL 不是空行',
  },
  {
    desc: 'M12101 瞬移段收尾无条件补空行（去掉 FLAG:85 > 0 条件——主路径多出一个空行）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '  if (diff > 0 && show) {\n    era.println();',
    replace:
      '  if (show) {\n    era.println(); // 变异：真空行改成无条件（条件分支丢掉）',
    tests: ['dungeon-trap'],
    must_mention: '瞬移：收尾的 PRINTL 不是空行',
  },
  {
    desc: 'M12102 单向通行段收尾补回空行（收尾 PRINTL 只收那串 PRINTFORM 拼出的一行）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '  // 的 PRINTL 只结束上面那串 `PRINTFORM` 拼起来的一行（PRINTFORM\n  // 不换行），**不是空行**——ere 侧每段各自一次 print，故不补空行（#597）\n\n  return 0;\n}\n\n/**\n * love_gas_trap：催淫陷阱（ITEM:64）——淫堕型。',
    replace:
      '  era.println(); // 变异：照「收尾 PRINTL 再补一条」翻译的旧写法\n  // 的 PRINTL 只结束上面那串 `PRINTFORM` 拼起来的一行（PRINTFORM\n  // 不换行），**不是空行**——ere 侧每段各自一次 print，故不补空行（#597）\n\n  return 0;\n}\n\n/**\n * love_gas_trap：催淫陷阱（ITEM:64）——淫堕型。',
    tests: ['dungeon-trap'],
    must_mention: '单向通行：收尾的 PRINTL 不是空行',
  },
  {
    desc: 'M12103 催情气体收尾无条件补空行（去掉 TALENT:60 条件——主路径多出一个空行）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '  if (self_masturbation && show) {\n    era.println();',
    replace:
      '  if (show) {\n    era.println(); // 变异：真空行改成无条件（条件分支丢掉）',
    tests: ['dungeon-trap'],
    must_mention: '催情气体：收尾的 PRINTL 不是空行',
  },
  {
    desc: 'M12104 蜘蛛网段收尾补回空行（收尾 PRINTL 只收那串 PRINTFORM 拼出的一行）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '    EraChara.get(a).base.stamina -= local;\n  }\n\n  // 的 PRINTL 只结束上面那串 `PRINTFORM` 拼起来的一行（PRINTFORM',
    replace:
      '    EraChara.get(a).base.stamina -= local;\n  }\n\n  era.println(); // 变异：照「收尾 PRINTL 再补一条」翻译的旧写法\n  // 的 PRINTL 只结束上面那串 `PRINTFORM` 拼起来的一行（PRINTFORM',
    tests: ['dungeon-trap'],
    must_mention: '蜘蛛网：收尾的 PRINTL 不是空行',
  },
  {
    desc: 'M12105 爱虫段收尾补回空行（收尾 PRINTL 只收那串 PRINTFORM 拼出的一行）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '  // 的 PRINTL 只结束上面那串 `PRINTFORM` 拼起来的一行\n  // （PRINTFORM 不换行），**不是空行**——ere 侧每段各自一次 print，',
    replace:
      '  era.println(); // 变异：照「收尾 PRINTL 再补一条」翻译的旧写法\n  // 的 PRINTL 只结束上面那串 `PRINTFORM` 拼起来的一行\n  // （PRINTFORM 不换行），**不是空行**——ere 侧每段各自一次 print，',
    tests: ['dungeon-trap'],
    must_mention: '爱虫：收尾的 PRINTL 不是空行',
  },
  {
    desc: 'M12106 2D 地图每行补回空行（行尾 PRINTL 只收本行 32 个 chip_draw 的 PRINT）',
    file: 'ere/system/dungeon/labo-map.js',
    find: '    // 的 PRINTL 只结束这一行的 32 个 chip_draw `PRINT` 串（PRINT 不换',
    replace:
      '    era.println(); // 变异：照「行尾 PRINTL 要再补一条」翻译的旧写法\n    // 的 PRINTL 只结束这一行的 32 个 chip_draw `PRINT` 串（PRINT 不换',
    tests: ['dungeon-labo'],
    must_mention: 'PRINTL 只结束本行，不是空行（#597）',
  },
  {
    desc: 'M12107 调色测试行尾补回空行（行尾 PRINTL 只收 8 个 c_out 的 PRINT）',
    file: 'ere/system/dungeon/labo.js',
    find: '  // 的 PRINTL 只结束段里那 8 个 c_out 的 `PRINT` 串（PRINT 不换',
    replace:
      '  era.println(); // 变异：照「行尾 PRINTL 要再补一条」翻译的旧写法\n  // 的 PRINTL 只结束段里那 8 个 c_out 的 `PRINT` 串（PRINT 不换',
    tests: ['dungeon-labo'],
    must_mention: 'PRINTL 不是空行',
  },
  {
    desc: 'M12108 geo_output 每行补回空行（行尾 PRINTL 只收本行 32 个 c_out 的 PRINT）',
    file: 'ere/system/dungeon/labo.js',
    find: '    // 的 PRINTL 只结束这一行的 32 个 c_out `PRINT` 串（PRINT 不换',
    replace:
      '    era.println(); // 变异：照「行尾 PRINTL 要再补一条」翻译的旧写法\n    // 的 PRINTL 只结束这一行的 32 个 c_out `PRINT` 串（PRINT 不换',
    tests: ['dungeon-labo'],
    must_mention: 'PRINTL 不是空行',
  },
  {
    desc: 'M12109 LABO [007] 图片之后补回空行（PRINTL 只收 PRINT_IMG 那一行）',
    file: 'ere/system/dungeon/labo.js',
    find: '      // 的 PRINTL 只结束 PRINT_IMG 那一行（PRINT_IMG 不换行），',
    replace:
      '      era.println(); // 变异：照「行尾 PRINTL 要再补一条」翻译的旧写法\n      // 的 PRINTL 只结束 PRINT_IMG 那一行（PRINT_IMG 不换行），',
    tests: ['dungeon-labo'],
    must_mention: '图片之后直接是重绘菜单的分隔线',
  },
  {
    desc: 'M12110 地下城模式状态行补回空行（状态行 PRINTL 只收状态那一行的 PRINT）',
    file: 'ere/system/dungeon/labo-dungeon-map.js',
    find: '  // 的 PRINTL 只结束 `PRINT ２Ｄ` / `PRINT 普通` 那一行',
    replace:
      '  era.println(); // 变异：照「行尾 PRINTL 要再补一条」翻译的旧写法\n  // 的 PRINTL 只结束 `PRINT ２Ｄ` / `PRINT 普通` 那一行',
    tests: ['dungeon-labo'],
    must_mention: 'PRINTL 不是空行（#597）',
  },
  {
    desc: 'M12111 休憩演出的真空行删除（PRINTFORMW 已收尾，空行由它来）',
    file: 'ere/system/dungeon/labo-dungeon-map.js',
    find: '      era.drawLine();\n      era.println(); // 真空行：PRINTFORMW 已收尾',
    replace: '      era.drawLine();\n      // 变异：真空行删除',
    tests: ['dungeon-labo'],
    must_mention: '段中真空行紧随其后、段尾真空行紧跟（删掉或补多都算错）',
  },
  {
    desc: 'M12112 商店街税入前的真空行删除（威望行的 PRINTL 已收尾，空行由它来）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '  era.println(); // PRINTL 真空行：威望行已收尾',
    replace: '  // 变异：真空行删除',
    tests: ['dungeon-room'],
    must_mention: '真空行在税入行之前',
  },
  {
    desc: 'M12113 背叛提问前的真空行删除（PRINTFORMW 已收尾）',
    file: 'ere/system/dungeon/dungeon-battle2.js',
    find: '      party_del(leader);\n      era.println(); // 真空行：PRINTFORMW 已收尾（PRINTL 落在空行上）',
    replace: '      party_del(leader);\n      // 变异：真空行删除',
    tests: ['dungeon-battle'],
    must_mention: '真空行在提问行之前',
  },
  {
    desc: 'M12122 瞬移段 FLAG:85 > 0 支的真空行删除（347 行的 PRINTFORML 已收尾）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '  if (diff > 0 && show) {\n    era.println();\n  }',
    replace: '  // 变异：FLAG:85 > 0 支的真空行删除',
    tests: ['dungeon-trap'],
    must_mention: '瞬移（FLAG:85 > 0）：那一支里的收尾 PRINTL 是真空行',
  },
  {
    desc: 'M12123 催情气体 TALENT:60 支的真空行删除（445 行的 PRINTL 已收尾）',
    file: 'ere/system/dungeon/dungeon-trap.js',
    find: '  if (self_masturbation && show) {\n    era.println();\n  }',
    replace: '  // 变异：TALENT:60 支的真空行删除',
    tests: ['dungeon-trap'],
    must_mention: '催情气体（TALENT:60）：那一支里的收尾 PRINTL 是真空行',
  },

  {
    desc: 'M12906 LABO 野外战斗调用复活（dungeon_battle 调用点打回——#638 删除的缺失调用不得回潮；函数已删，回潮即 ReferenceError）',
    file: 'ere/system/dungeon/labo-dungeon-map.js',
    find: '      return 0; // 魔王軍は仲間\n    }\n    // 野外战斗调用（函数缺失，文件头）随 #638 删除：撞上怪物该',
    replace:
      "      return 0; // 魔王軍は仲間\n    }\n    era.print('野外战斗（DUNGEON_BATTLE）开始……'); // 变异：野外战斗行复活\n    // 野外战斗调用（函数缺失，文件头）随 #638 删除：撞上怪物该",
    tests: ['dungeon-labo'],
    must_mention: '不再打印任何战斗行',
  },
  {
    desc: 'M13150 monster_attack 取列错位一列（修好不回潮，#651）',
    file: 'ere/system/dungeon/dungeon-battle.js',
    find: '  // monid 即列号（0/100/200 的列头走法不再需要）\n  const mon = battle_column(monid);',
    replace:
      '  // 变异：取列错位（读下一列的数据，DMG 恒 0）\n  const mon = battle_column(monid + 1);',
    tests: ['dungeon-battle'],
    must_mention: 'HP -10',
  },
  {
    desc: 'M13151 victory_get 骄傲低扣减重印段复活（#651 删的重复段不回潮）',
    file: 'ere/system/dungeon/dungeon-battle.js',
    find: '  if (EraChara.get(arg0).talent.humble !== 0) {\n    will -= 1; // プライド低い\n  }',
    replace:
      '  if (EraChara.get(arg0).talent.humble !== 0) {\n    will -= 1; // プライド低い\n  }\n  if (EraChara.get(arg0).talent.humble !== 0) {\n    will -= 1; // 变异：重印段复活（骄傲低多扣一次）\n  }',
    tests: ['dungeon-battle'],
    must_mention: 'will 6 > 5，RETURN 0',
  },
  {
    desc: 'M13152 defence_chara_extra_dmg 的低位判断条件回退 CFLAG:681（#651 修好的笔误不回潮）',
    file: 'ere/system/dungeon/dungeon-battle.js',
    find: '\n  } else if (debuff > 0) {\n    dmg = Math.floor((dmg * (100 + debuff)) / 100);\n    EraChara.get(arg0).cflag.defense_down_rate =\n      debuff - (Math.floor(debuff / 10) + 1);',
    replace:
      '  } else if (EraChara.get(arg0).cflag.attack_down_rate > 0) { // 变异：判断条件回退 681\n    dmg = Math.floor((dmg * (100 + debuff)) / 100);\n    EraChara.get(arg0).cflag.defense_down_rate = debuff - (Math.floor(debuff / 10) + 1);',
    tests: ['dungeon-battle'],
    must_mention: 'DMG 100 × 110%',
  },
  {
    desc: 'M13153 dungeon_farm 卖孩子检查失效（无条件加钱回归，#651 修好的 SIF 作用域事故不回潮）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '  if (sell_baby) {\n    era_flag.money += meat_count * 10;',
    replace:
      '  if (true) { // 变异：卖孩子检查失效\n    era_flag.money += meat_count * 10;',
    tests: ['dungeon-room'],
    must_mention: 'FLAG:614 = 0 不加钱',
  },
  {
    desc: 'M13154 dungeon_farm_rescue 战役检查删（恒救走，#651 修好的按本人状态判定不回潮）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '  if (EraChara.get(arg0).cflag.state !== 12) {\n    era_flag.meat_toilet_count -= 1;\n  }',
    replace: '  era_flag.meat_toilet_count -= 1; // 变异：战役检查删（恒救走）',
    tests: ['dungeon-room'],
    must_mention: '战役中的勇者不停留',
  },
  {
    desc: 'M13155 dungeon_farm_rescue 分发实参回退扩张位域（#651 修好的实参不回潮）',
    file: 'ere/system/dungeon/dungeon-room.js',
    find: '    await dungeon_farm_rescue(arg0);',
    replace: '    await dungeon_farm_rescue(extra); // 变异：实参回退扩张位域',
    tests: ['dungeon-room'],
    must_mention: '实参是勇者 1（侵攻中）→ 救走一只',
  },
  {
    desc: 'M13156 town_pt_planning 重度借债 GOAL 赋值收回调试检查（#651 修好的笔误不回潮）',
    file: 'ere/system/dungeon/dungeon-town.js',
    find: "      if (show) {\n        era.print(\n          '因为欠债实在太多了，抱着一获千金的目的向着比之前更深的阶层前进。',\n        );\n      }\n      goal = floor_max + 1;\n      start_floor = floor_max + 1;",
    replace:
      "      if (show) {\n        era.print(\n          '因为欠债实在太多了，抱着一获千金的目的向着比之前更深的阶层前进。',\n        );\n        goal = floor_max + 1; // 变异：赋值收回显示开关内（开关关 → 闲逛）\n        start_floor = floor_max + 1;\n      }",
    tests: ['dungeon-town'],
    must_mention: 'GOAL = FLOOR_MAX + 1',
  },
  {
    desc: 'M13157 set_quest 受注计数判断条件回退 bit3（#651 修好的笔误不回潮）',
    file: 'ere/system/dungeon/dungeon-quest.js',
    find: '    if (getbit(EraChara.get(cid).cflag.quest_obstacle_bits, 2) !== 0) {',
    replace:
      '    if (getbit(EraChara.get(cid).cflag.quest_obstacle_bits, 3) !== 0) { // 变异：判断条件回退 bit3',
    tests: ['dungeon-quest'],
    must_mention: 'bit2（时限）',
  },
  {
    desc: 'M13158 settle_love_exp 前戏珠回退遗留字面量 250（#651 修好的 LOCAL×5 不回潮）',
    file: 'ere/system/dungeon/dungeon-lovers.js',
    find: '    EraChara.get(cid).jewel.clitoris += love_exp[9] * 5;',
    replace:
      '    EraChara.get(cid).jewel.clitoris += 250; // 变异：回退遗留字面量',
    tests: ['dungeon-lovers'],
    must_mention: '前戏数 2 × 5',
  },
  {
    desc: 'M13159 energy_bolt_magic 封顶删（kill_monsters 改裸算，怪物数可负，#651 修好的负怪物数不回潮）',
    file: 'ere/system/dungeon/magic.js',
    find: '    // 过量击杀按现存怪物数封顶（kill_monsters 内 min）：怪物数不跌破 0\n    const killed = kill_monsters(a, b, damage);',
    replace:
      '    const killed = idiv_trunc(damage, battle_column(b).count); // 变异：封顶删（怪物数可负）',
    tests: ['dungeon-magic'],
    must_mention: '怪物数不跌破 0',
  },
  // —— #710：确认框与怪物列表的按钮化 ——
  {
    desc: 'M14245 dungeon_spy 的「回来吗」两枚确认键退回纯文本行',
    file: 'ere/system/dungeon/dungeon-battle2.js',
    find: "      era.printButton('- 好的', 0);\n      era.printButton('- 不要', 1);",
    replace:
      "      era.print(' [0] - 好的'); // 变异：纯文本\n      era.print(' [1] - 不要');",
    tests: ['dungeon-battle'],
    must_mention: '回来确认是按钮',
  },
  {
    desc: 'M14239 部下总览补回逐层 waitAnyKey（早先打印的按钮会被等键禁用）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '    if (z % 10 === 0) {\n      floor = z / 10 + 1;\n      era.drawLine();',
    replace:
      '    if (z % 10 === 0) {\n      floor = z / 10 + 1;\n      await era.waitAnyKey(); // 变异：补回逐层等键\n      era.drawLine();',
    tests: ['page-dungeon-info'],
    // 第 2 层的等键清掉了第 1 层按钮的白名单，输入 104 当场被拒收
    // （白名单只剩第 2 层的 114 与返回），走不到版面与等键的断言
    must_mention: '输入不合法！请输入以下值之一：',
  },
  {
    desc: 'M14255 部下总览的怪物按钮挪到循环之后统一打印（版面顺序丢回去）',
    file: 'ere/page/page-dungeon-info2.js',
    find: "    const a = z + 100;\n    const b = item_count(a);\n    if (b > 0 && era.get('itemkeys').includes(a)) {\n      // 原 PRINTFORML [{A}] {B}只%MONSTERNAME(A)% 的一行；正文只写库存与\n      // 名字，编号交给引擎按 showAcc 拼\n      era.printButton(`${b}只${monstername(a)}`, a);\n    }\n    z += 1;\n    r -= 1;\n  }\n  era.drawLine();",
    replace:
      "    const a = z + 100;\n    const b = item_count(a);\n    if (b > 0 && era.get('itemkeys').includes(a)) {\n      var moved_rows = moved_rows ?? []; // 变异：var 提升到函数作用域，收集到循环之后\n      moved_rows.push([a, `${b}只${monstername(a)}`]);\n    }\n    z += 1;\n    r -= 1;\n  }\n  for (const [accelerator, content] of moved_rows ?? []) {\n    era.printButton(content, accelerator); // 变异：挪到循环之后统一打印\n  }\n  era.drawLine();",
    tests: ['page-dungeon-info'],
    must_mention: '104 排在第 1 层头之后、第 2 层头之前',
  },
  {
    desc: 'M14240 部下总览的 [999] 返回退回纯文本（只按钮化怪物行）',
    file: 'ere/page/page-dungeon-info2.js',
    find: "  era.printButton('返回', INFO_BACK_KEY);\n  // INPUT\n  return era.input();",
    replace:
      "  era.print('[999] 返回'); // 变异：只按钮化怪物行\n  // INPUT\n  return era.input();",
    tests: ['page-dungeon-info'],
    // 只按钮化怪物行 → 白名单＝怪物编号，输入 999（与 104 之后的回程）被拒收
    must_mention: '输入不合法！请输入以下值之一：',
  },
  // —— #723：回主菜单换屏前的按键确认（ADR-0009 的段尾等键） ——
  {
    desc: 'M14410 回合结算衰减段尾的换屏确认等键删除（链尾播报未读就被清）',
    file: 'ere/system/turnend-settle.js',
    find: `  // 收尾带等键。waitAnyKey 只在有未读输出时才等，不会多出按键。
  await era.waitAnyKey();

  // 魔王的回复：午前结算（TIME==0，日推进的回合）+1400，午后结算`,
    replace: `  // 收尾带等键。waitAnyKey 只在有未读输出时才等，不会多出按键。

  // 魔王的回复：午前结算（TIME==0，日推进的回合）+1400，午后结算`,
    tests: ['event-turnend', 'event-daycycle-e2e'],
    // 最小世界（只有魔王）里晨间事件全部早退，段尾等键是链上最后一处等待；
    must_mention: '衰减段分隔行要先经按键确认',
  },
  {
    desc: 'M14411 尿床播报段尾的换屏确认等键删除（裸 print 未读就被清）',
    file: 'ere/event/event-nextday.js',
    find: `  // 没人尿床的回合不等多余的键
  await era.waitAnyKey();
  return 1;`,
    replace: `  // 没人尿床的回合不等多余的键
  return 1;`,
    tests: ['event-nextday'],
    must_mention: '换屏不得抹掉未读的晨间播报',
  },
  {
    desc: 'M14412 巨人婚后结算段尾的换屏确认等键删除（结算数字未读就被清）',
    file: 'ere/system/dungeon/marriage-day.js',
    find: `  // 菜单换屏前要经按键确认（waitAnyKey 只在有未读输出时才等）
  await era.waitAnyKey();

  return y;
}

// man_marriage_day,cid`,
    replace: `  // 菜单换屏前要经按键确认（waitAnyKey 只在有未读输出时才等）

  return y;
}

// man_marriage_day,cid`,
    tests: ['marriage-day'],
    // 正文在 .kojo 篇目里：marriage-day 用例已按引擎门控（#900）。
    engine: true,
    must_mention:
      '巨人婚后结算的收尾裸 print 是本段最后一批输出，换屏前必须已确认',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14492 部下总览每轮换屏调用删除',
    file: 'ere/page/page-dungeon-info2.js',
    find: `  // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
  await change_screen();
  era.drawLine({ isSolid: true });
  era.print('地下城内的部下');`,
    replace: `  // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
  era.drawLine({ isSolid: true });
  era.print('地下城内的部下');`,
    tests: ['page-dungeon-info', 'subpage-clear-screen'],
    must_mention:
      '迷宫概况换屏：部下总览每轮重画，主屏与总览屏各自行数相同（#724）',
  },
  // —— #724：子页面换屏 ——
  {
    desc: 'M14493 迷宫概况主屏每轮换屏调用删除',
    file: 'ere/page/page-dungeon-info2.js',
    find: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await change_screen();
    await draw_screen();`,
    replace: `    // 每轮绘制前换屏：画面上只有当前这一屏（ADR-0009）
    await draw_screen();`,
    tests: ['page-dungeon-info', 'subpage-clear-screen'],
    must_mention: '迷宫概况换屏：选择位图反复切换，各轮主屏行数相同（#724）',
  },
  {
    desc: 'M16500 怪物改造的受理集漏掉 [999] 返回（rule 只写改造项）',
    file: 'ere/system/dungeon/monster-data.js',
    find: "      rule: `(?:${[...choices, 999].join('|')})`,",
    replace: "      rule: `(?:${choices.join('|')})`, // 变异：999 不在受理集",
    tests: ['monster-play'],
    must_mention: 'MONSTER_SETUP 只接受本轮打印出来的改造项与兵种',
  },
  {
    desc: 'M16501 MONSTER_PLAY 撤销名单即受理集的收紧（重新开放手输编号）',
    file: 'ere/system/dungeon/monster-play.js',
    find: '  const selected = await era.input();',
    replace:
      '  const selected = await era.input({ useRule: false }); // 变异：手输编号重新放行',
    tests: ['monster-play'],
    must_mention: '22 不是本轮的按钮',
  },
  {
    desc: 'M16550 侵攻度三分支的踏破门槛改坏（>= 100 → >= 0：滞留也当踏破）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '  if (ctx.walk20 >= 100) {',
    replace: '  if (ctx.walk20 >= 0) {',
    tests: ['dungeon-benki-flow'],
    must_mention: '随机上界的消费顺序',
  },
  {
    desc: 'M16551 撤退分支的休憩加算删（队长不再歇一口气）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '    // 休憩 +1（队长与同伴）\n    EraChara.get(arg0).cflag.rest_flag += 1;',
    replace: '    // 休憩 +1（队长与同伴）\n    // 变异：队长的休憩加算删除',
    tests: ['dungeon-benki-flow'],
    must_mention: '变量写序列',
  },
  {
    desc: 'M16552 设施受者的第二掷上界改坏（rand_n(2) 改 rand_n(3)）',
    file: 'ere/system/dungeon/dungeon.js',
    find: '  if (rand_n(2) === 0 && sideb > 0) {',
    replace: '  if (rand_n(3) === 0 && sideb > 0) {',
    tests: ['dungeon-benki-flow'],
    must_mention: '随机上界的消费顺序',
  },
  // —— #883：战斗状态从 E 表搬成普通对象（M16850-M16859）——
  // 目标文件是 ere/system/dungeon/battle-state.js（列枚举与列对象）、
  // ere/system/dungeon/monster-data.js（唯一写者）与 ere/system/chara/chara-body.js
  // （删掉的那处 e:1 临时写）。tests 一律是 test/dungeon-battle-state.test.js。
  {
    desc: 'M16850 battle_column 的越界回落删掉（越界列返回 undefined）',
    file: 'ere/system/dungeon/battle-state.js',
    find: '  const row = columns[column];\n  return row === undefined ? out_of_range : row;',
    replace: '  return columns[column];',
    tests: ['dungeon-battle-state'],
    must_mention: '列号越界读全 0 列而不抛错',
  },
  {
    desc: 'M16851 reset_battle_state 换成新数组（列引用脱开）',
    file: 'ere/system/dungeon/battle-state.js',
    find: '  for (const row of [...columns, out_of_range]) {',
    replace:
      '  columns = columns.map(() => new_column());\n  for (const row of [out_of_range]) {',
    tests: ['dungeon-battle-state'],
    must_mention: '复位后必须还是同一个对象',
  },
  {
    desc: 'M16852 battle_column 恒取第 0 列（列与列串写）',
    file: 'ere/system/dungeon/battle-state.js',
    find: '  const row = columns[column];',
    replace: '  const row = columns[0];',
    tests: ['dungeon-battle-state'],
    must_mention: '各列必须是各自的对象，不能共用一个',
  },
  {
    desc: 'M16853 列枚举的 RAVISH 号写错（5 改 4）',
    file: 'ere/system/dungeon/battle-state.js',
    find: '  RAVISH: 5,',
    replace: '  RAVISH: 4,',
    tests: ['dungeon-battle-state'],
    must_mention: '六列都是同一形状的全 0 对象',
  },
  {
    desc: 'M16854 列的 resistance 字段漏写（字段集少一项）',
    file: 'ere/system/dungeon/battle-state.js',
    find: '    status: 0,\n    resistance: 0,\n',
    replace: '    status: 0,\n',
    tests: ['dungeon-battle-state'],
    must_mention: '字段恰是原偏移表的十二项',
  },
  {
    desc: 'M16855 monster_data 把数量写进等级槽（字段错位）',
    file: 'ere/system/dungeon/monster-data.js',
    find: '  row.count = second_count;',
    replace: '  row.level = second_count;',
    tests: ['dungeon-battle-state'],
    must_mention: '数量落在 count',
  },
  {
    desc: 'M16856 monster_data 的 Boss 化门槛改坏（<= 1 改 < 1）',
    file: 'ere/system/dungeon/monster-data.js',
    find: '  } else if (first_count <= 1 && line < 3) {',
    replace: '  } else if (first_count < 1 && line < 3) {',
    tests: ['dungeon-battle-state'],
    must_mention: '单体 Boss 化',
  },
  {
    desc: 'M16857 monster_data 的等级缩放系数改坏（攻防 ×2 改 ×3）',
    file: 'ere/system/dungeon/monster-data.js',
    find: '  row.attack = row.attack * 2 + lvup;\n  row.defense = row.defense * 2 + lvup;',
    replace:
      '  row.attack = row.attack * 3 + lvup;\n  row.defense = row.defense * 2 + lvup;',
    tests: ['dungeon-battle-state'],
    must_mention: '攻击 = 基础 1 × 2 + 等级骰 0',
  },
  {
    desc: 'M16858 skeleton 的等级少加一点（lv + 1 改 lv）',
    file: 'ere/system/dungeon/monster-data.js',
    find: '  row.level = lv + 1; // 等级',
    replace: '  row.level = lv; // 等级',
    tests: ['dungeon-battle-state'],
    must_mention: 'skeleton：等级、攻击、防御一起写对象',
  },
  {
    desc: 'M16859 身体生成的重量差又写回第 1 列等级槽（e:1 的临时用法复辟）',
    file: 'ere/system/chara/chara-body.js',
    find: '    bust_weight -= previous;\n  }',
    replace:
      "    bust_weight -= previous;\n    require('#/system/dungeon/battle-state').battle_column(0).level = bust_weight; // 变异\n  }",
    tests: ['dungeon-battle-state'],
    must_mention: '第 1 列等级槽不该被身体生成写入',
  },
  // —— #852 标题循环：迷宫两侧的 ENDING_2 回标题必须上抛 ——
  {
    desc: 'M17320 run_dungeon 丢掉回合的转场（第 9 层 ENDING_2 回标题后照常收尾）',
    file: 'ere/system/dungeon/dungeon.js',
    find: `  const turn = await run_dungeon_turn(ctx);
  // 结局回了标题（#852）：迷宫深处的 ENDING_2 给出转场目标，原样上抛
  // ——本回合的收尾段不再执行
  if (is_state(turn)) {
    return turn;
  }`,
    replace: `  const turn = await run_dungeon_turn(ctx); // 变异：结局的转场被吞`,
    tests: ['dungeon-main'],
    must_mention: '第 9 层踏破 → ENDING_2 → 回标题的转场目标',
  },
  {
    desc: 'M17321 2D 地图的 ENDING_2 转场在 dungeon_map 被吞（走到中心后照常扣疲劳）',
    file: 'ere/system/dungeon/labo-dungeon-map.js',
    find: `  if (is_state(walk20)) {
    return walk20;
  }`,
    replace: `  // 变异：ENDING_2 的转场被吞`,
    tests: ['dungeon-labo'],
    must_mention: '走到中心以 TITLE 转场离开 dungeon_map',
  },
  // —— #936 防御侧选列：永假的全灭守卫删除后，守住剩下的选列逻辑 ——
  {
    desc: 'M18450 pick_defender_column 的存活判据写成恒真（count > 0 改 >= 0）',
    file: 'ere/system/dungeon/dungeon-battle.js',
    find: `    if (battle_column(column).count > 0) {
      return column;`,
    replace: `    if (battle_column(column).count >= 0) {
      return column;`,
    tests: ['dungeon-battle'],
    must_mention: '第 1 列空 → 第 2 列',
  },
  {
    desc: 'M18451 三列全空时回落列 0（-1 改 0——往空列上打）',
    file: 'ere/system/dungeon/dungeon-battle.js',
    find: '  return -1; // 三列全空：没有可打的列',
    replace: '  return 0; // 变异：三列全空回落列 0',
    tests: ['dungeon-battle'],
    must_mention: '三列全空 → 越界列号 -1',
  },
  {
    desc: 'M18452 扫描只扫前两列（column < 3 改 < 2——第 3 列永不选中）',
    file: 'ere/system/dungeon/dungeon-battle.js',
    find: `  for (let column = 0; column < 3; column += 1) {
    if (battle_column(column).count > 0) {
      return column;
    }
  }
  return -1; // 三列全空：没有可打的列`,
    replace: `  for (let column = 0; column < 2; column += 1) {
    if (battle_column(column).count > 0) {
      return column;
    }
  }
  return -1; // 三列全空：没有可打的列`,
    tests: ['dungeon-battle'],
    must_mention: '前两列空 → 第 3 列',
  },
  {
    desc: 'M18453 slave_monster_attack 无视选列、固定打第 1 列',
    file: 'ere/system/dungeon/dungeon-battle.js',
    find: `  // 防御侧选择（同 ENEMY_ATTACK）
  const c = pick_defender_column();

  // 个体防御与群防御（boss 时 RAND:(Y*30)）
  const target = battle_column(c);`,
    replace: `  // 防御侧选择（同 ENEMY_ATTACK）
  const c = pick_defender_column();

  // 个体防御与群防御（boss 时 RAND:(Y*30)）
  const target = battle_column(0); // 变异：无视选列，固定打第 1 列`,
    tests: ['dungeon-battle'],
    must_mention: '打穿但没全灭',
  },
  // —— #991 读未声明序号：改号与状态筛选 ——
  {
    desc: 'M18502 enemy_attack 的肉便器判定读回 TALENT:178（那一格没有条目、没有写点，演出恒走武器文）（#991）',
    file: 'ere/system/dungeon/dungeon-battle.js',
    find: '    EraChara.get(arg0).talent.cum_dump !== 0 &&',
    replace: '    EraChara.get(arg0).talent.get(178) !== 0 &&',
    tests: ['dungeon-battle'],
    must_mention: '应有诱惑文',
  },
  {
    desc: 'M18503 enemy_exist2 把近卫（EX_TALENT:1）当纳入条件（待机中的近卫被列进部下总览）（#991）',
    file: 'ere/page/page-dungeon-info2.js',
    find: '    if (cflag_get(cid, 1) !== 2 && cflag_get(cid, 1) !== 3) {',
    replace:
      '    if (\n      cflag_get(cid, 1) !== 2 &&\n      cflag_get(cid, 1) !== 3 &&\n      !era.get(`ex_talent:${cid}:1`)\n    ) {',
    tests: ['page-dungeon-info'],
    must_mention: '近卫在待机状态下不列进部下总览',
  },
];
