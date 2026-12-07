// 变异条目表切片：「变量读写只走开发套件」的守卫（#833）。
// 字段与运行方式见 tools/mutation-check.mjs 头注释。守护用例是
// test/devkit-only-variable-access.test.js：它扫源码里对变量表的
// era.get / set / add，套件覆盖的表被直接寻址即红；两条变异把已迁移的
// 写法退回直读，用来证明这道扫描不是空转。
export const COUNT = 2; // #833

export default [
  {
    desc: 'M18600 实验室设置位图退回直读（FLAG:5 绕过开发套件）',
    file: 'ere/system/labo/labo-calc.js',
    find: 'const settings_bitmap = () => era_flag.game_settings;',
    replace:
      "const settings_bitmap = () => era.get('flag:5') || 0; // 变异：直读",
    tests: ['devkit-only-variable-access'],
    must_mention: '这些位置仍在直接读写变量表',
  },
  {
    desc: 'M18601 死亡标记退回模板地址直读（flag:${cid + 999} 绕过开发套件）',
    file: 'ere/system/labo/labo-calc.js',
    find: '  era_flag.get(cid + 999) <= -2 &&',
    replace: '  era.get(`flag:${cid + 999}`) <= -2 && // 变异：模板地址直读',
    tests: ['devkit-only-variable-access'],
    must_mention: '这些位置仍在直接读写变量表',
  },
];
