// 变异条目表切片：ere/facade、ere/era-utils、ere/chara、ere/utils（门面与包装层）。
// 字段与运行方式见 tools/mutation-check.mjs 头注释。desc 里的 M 编号不人工
// 分配，只作引用编号，但全表必须唯一（#295；M117 曾被两票撞号，已改正）
// ——重号由 gate_shape 随 --verify 秒级核对。
/** 本分片条数（门 1）：增删条目必须同步改它，理由见 tools/mutation-check.mjs 头注 */
export const COUNT = 19; // #875 +2（M17561/M17562：juel_settled 漏加 gotjuel、base_settled 不按 maxbase 钳制）; // #874 +1（M17404：palam_settled 漏加 delta——调教收尾的欲情快照）; // #643 -1（M185：产物出处路径注释变异无行为面，出处核对用例删除）；#641 起 -4（M145、M11310–M11312 随 ere/utils/stub-line.js 删除）；#542 起 +3（M11310-M11312：stub-line 的 not_ported_line_wait——
// 话术退回、丢等键、丢 @函数名，均由 test/page-config.test.js 的 dispatch_config(26/28)
// 用例盯守）
//；#547 起 +3（M11575-M11577，era-modsave/era-global 的两个开关循环与首分支——由 test/era-modsave.test.js 与 test/era-global.test.js 盯守）
//；#567 起 +2（M11830/M11831，utils/input-text 的空输入判断条件——由 test/input-text.test.js 盯守）

export default [
  {
    desc: 'M110 版本戳盖错值（PORT_DATA_VERSION 1 改 2）',
    file: 'ere/system/chara/chara-portcflag.js',
    find: 'const PORT_DATA_VERSION = 1;',
    replace: 'const PORT_DATA_VERSION = 2;',
    tests: ['event-first', 'page-title'],
    must_mention: 'portcflag',
  },
  {
    desc: 'M111 寻址族拼错（portcflag 改 portflag——族缺名字表时实机直接崩溃）',
    file: 'ere/system/chara/chara-portcflag.js',
    find: '  return EraChara.get(cid).portcflag.set(0, PORT_DATA_VERSION);',
    replace: '  return era.set(`portflag:${cid}:数据版本`, PORT_DATA_VERSION);',
    tests: ['event-first', 'page-title'],
    must_mention: 'portcflag',
  },
  {
    desc: 'M119 播种默认值改坏（音量 66 → 0，随包 global.sav 实证 66）',
    file: 'ere/era-utils/era-global.js',
    find: '  era_global.title_music_volume = 66;',
    replace: '  era_global.title_music_volume = 0;',
    tests: ['era-global', 'page-title'],
    must_mention: '66',
  },
  {
    desc: 'M120 播种标记检查删掉（每次进标题都重播、覆盖用户偏好）',
    file: 'ere/era-utils/era-global.js',
    find: `  if (era_global.audio_defaults_seeded === 1) {
    return false;
  }`,
    replace: '  // 变异：无标记检查，每次都播种',
    tests: ['era-global'],
    must_mention: '不被覆盖',
  },
  {
    desc: 'M158 未声明下标读默认值被删（undefined 泄漏给调用方）',
    file: 'ere/facade/chara-kojo.js',
    find: '    return era.get(`cflag:${this.cid}:301`) || 0;',
    replace: '    return era.get(`cflag:${this.cid}:301`);',
    tests: ['gen-facade'],
    must_mention: '读写落到正确寻址',
  },
  {
    desc: 'M159 角色视图不再按 ID 缓存（每次 chara(cid) 新对象）',
    file: 'ere/facade/chara.js',
    find: `function chara(cid) {
  const key = Number(cid);
  let view = cache.get(key);
  if (!view) {
    view = new CharaView(key);
    cache.set(key, view);
  }
  return view;
}`,
    replace: `function chara(cid) {
  return new CharaView(Number(cid));
}`,
    tests: ['gen-facade'],
    must_mention: '按 ID 缓存',
  },
  {
    desc: 'M203 一人称直设删除（CSTR:60 = 我 / CFLAG:450 = 9，#383 起真身落在 chara-self-call.js）',
    file: 'ere/system/chara/chara-self-call.js',
    find: "    EraChara.get(cid).cstr.set(60, '我')",
    replace: '    // 变异：一人称直设删除',
    tests: ['chara-self-call'],
    must_mention: 'CSTR:x:60 = 我',
  },
  {
    desc: 'M204 能力者技能检查反转（!(275||…||279)）',
    file: 'ere/system/chara/chara-init.js',
    find: '  if (!has_element) {',
    replace: '  if (has_element) { // 变异：检查反转',
    tests: ['chara-init'],
    must_mention: '检查挡住五连',
  },
  {
    desc: 'M813 tequip 门面口塞位寻址错（45 写到 46——#215 四检查位的门面目标）',
    file: 'ere/facade/chara-train.js',
    find: `  set 口塞(v) {
    era.set(\`tequip:\${this.cid}:45\`, v);
  }`,
    replace: `  set 口塞(v) {
    era.set(\`tequip:\${this.cid}:46\`, v);
  }`,
    tests: ['tequip-model'],
    must_mention: '四个口上检查位经 train 域门面可写',
  },
  // —— #493：调教域手写区补的两条 palam 访问器（ownership 无 8/10 的测量
  // 事实，生成器发不出来，改从手写区读「当前值」一侧）——
  {
    // #829 把 K12–K15 口上迁到开发套件后，耻情不再经 chara-train 门面的手写区读取，
    // 取值点搬到 k14 本体；变异跟着落到新的读取处（同 #493 的「与恐怖串位」语义）。
    desc: 'M10705 K14 口上的「耻情」寻址与「恐怖」串位（param:8 改 10，#493；#829 起改打口上内取值）',
    file: 'ere/kojo/kojo-k14-nobleman.js',
    find: 'EraChara.get(target).param.get(8) + EraChara.get(target).delta.get(8)',
    replace:
      'EraChara.get(target).param.get(10) + EraChara.get(target).delta.get(8)',
    tests: ['kojo-k14-nobleman'],
    must_mention: '首次耻情 Lv2 置 223=1',
  },
  {
    // 同 M10705：取值点已从门面手写区搬到 k14 本体。
    desc: 'M10706 K14 口上的「恐怖」寻址与「耻情」串位（param:10 改 8，#493；#829 起改打口上内取值）',
    file: 'ere/kojo/kojo-k14-nobleman.js',
    find: 'EraChara.get(target).param.get(10) + EraChara.get(target).delta.get(10)',
    replace:
      'EraChara.get(target).param.get(8) + EraChara.get(target).delta.get(10)',
    tests: ['kojo-k14-nobleman'],
    must_mention: '首次恐怖 Lv2 置 224=1',
  },
  {
    desc: 'M11575 era_modsave 的卖淫影响循环错向（0 → 2，#547）',
    file: 'ere/era-utils/era-modsave.js',
    find: `  era_modsave.prostitution_effect = v === 0 ? 1 : v === 1 ? 2 : 0;`,
    replace: `  era_modsave.prostitution_effect = v === 0 ? 2 : v === 1 ? 2 : 0; // 变异：错向`,
    tests: ['era-modsave'],
    must_mention: '0→1→2→0 三档循环',
  },
  {
    desc: 'M11576 era_modsave 的反作弊翻转恒写 1（关不掉检查，#547）',
    file: 'ere/era-utils/era-modsave.js',
    find: `  era_modsave.anti_cheat = era_modsave.anti_cheat ? 0 : 1;`,
    replace: `  era_modsave.anti_cheat = 1; // 变异：恒 1`,
    tests: ['era-modsave'],
    must_mention: '0↔1 翻转',
  },
  {
    desc: 'M11577 era_global 的冒险者性别循环首分支断掉（-1 按了不动，#547）',
    file: 'ere/era-utils/era-global.js',
    find: `  const next =
    v === -1 ? 0 : v === 0 ? 1 : v === 1 ? 2 : v === 2 ? 3 : v === 3 ? 4 : -1;`,
    replace: `  const next =
    v === -1 ? -1 : v === 0 ? 1 : v === 1 ? 2 : v === 2 ? 3 : v === 3 ? 4 : -1;`,
    tests: ['era-global'],
    must_mention: '-1→0→1→2→3→4→-1 六档循环',
  },
  // —— #567：自由文本输入的空输入判断条件（0 ＝ 空输入），目标 ere/utils/input-text.js ——
  {
    desc: 'M11830 判空漏掉 0（引擎归一后的空输入形式不再还原，全库回到 A 语义）',
    file: 'ere/utils/input-text.js',
    find: '  if (raw === undefined || raw === null || raw === 0) {',
    replace: '  if (raw === undefined || raw === null) {',
    tests: ['input-text'],
    must_mention: '0 = 空串与 "0" 的共同归一形式',
  },
  {
    desc: 'M11831 判空只认 0（undefined/null 的缺值形式漏给 String，字面量「undefined」落库）',
    file: 'ere/utils/input-text.js',
    find: '  if (raw === undefined || raw === null || raw === 0) {',
    replace: '  if (raw === 0) {',
    tests: ['input-text'],
    must_mention: 'undefined / null 的缺值输入也归空串',
  },
  {
    desc: 'M17404 palam_settled 漏加 delta（「结算后的值」退回结算前的值）',
    file: 'ere/data/palam-level-const.js',
    find: '    (EraChara.get(cid).param.get(index) || 0) +\n    (EraChara.get(cid).delta.get(index) || 0)',
    replace:
      '    (EraChara.get(cid).param.get(index) || 0) + 0 // 变异：漏加 delta',
    tests: ['palam-engine-settle'],
    must_mention: '未结算时快照把本轮的增量算进去',
  },
  {
    desc: 'M17561 juel_settled 漏加 gotjuel（珠的「结算后的值」退回旧值）',
    file: 'ere/utils/train-settle.js',
    find: '    (EraChara.get(cid).jewel.get(index) || 0) +\n    (EraChara.get(cid).gotjewel.get(index) || 0)',
    replace:
      '    (EraChara.get(cid).jewel.get(index) || 0) + 0 // 变异：漏加 gotjuel',
    tests: ['train-engine-settle'],
    must_mention: '结算表 15 行（含抵消列与表头）与改动前逐字一致',
  },
  {
    desc: 'M17562 base_settled 不按 maxbase 钳制（损耗条显示越过上限的值）',
    file: 'ere/utils/train-settle.js',
    find: '  return max > 0 ? Math.max(Math.min(next, max), 0) : next;',
    replace: '  return next; // 变异：不钳制',
    tests: ['train-engine-settle'],
    must_mention: '上界钳制',
  },
];
