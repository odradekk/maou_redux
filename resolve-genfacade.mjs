import fs from 'node:fs';
const p = 'test/gen-facade.test.js';
let s = fs.readFileSync(p, 'utf8');
const c1 = s.slice(s.indexOf('<<<<<<< HEAD'));
// 第一个冲突
const b1s = s.indexOf('<<<<<<< HEAD');
const b1m = s.indexOf('=======', b1s);
const b1e = s.indexOf('>>>>>>> origin/master\r\n', b1m) >= 0 ? s.indexOf('>>>>>>> origin/master\r\n', b1m) : s.indexOf('>>>>>>> origin/master\n', b1m);
const head1 = s.slice(b1s, b1m);
const resol1 = [
  '// K3/K5（#827）与 K6/K9/K10/K11（#828）迁到开发套件：本检查改认访问器形态',
  '// （角色表动态、flag 具名、tflag 动态），门面调用只剩 game.train 的两个闭包承载',
  '// 属性——它们不属于变量门面（调教外用调用链内的事件码，见 ere/facade/game-train.js',
  '// 手写区）。',
  "test('口上样本里已有门面的读写不再拼 era.get/set 字符串', () => {",
  '  const MIGRATED = new Set([',
  "    'kojo-k3-noble.js',",
  "    'kojo-k5-mao.js',",
  "    'kojo-k6-wicked.js',",
  "    'kojo-k9-diamond.js',",
  "    'kojo-k10-club.js',",
  "    'kojo-k11-lily.js',",
  '  ]);',
  '',
].join('\n');
const eol = s.slice(b1e, b1e + 24).includes('\r\n') ? '\r\n' : '\n';
s = s.slice(0, b1s) + resol1.replaceAll('\n', eol) + s.slice(b1e + '>>>>>>> origin/master'.length + eol.length);
// 第二个冲突
const b2s = s.indexOf('<<<<<<< HEAD');
const b2m = s.indexOf('=======', b2s);
const b2e0 = s.indexOf('>>>>>>> origin/master', b2m);
const head2 = s.slice(b2s, b2m);
const resol2 = [
  '      // 单字母全局 f 没有对应的开发套件静态表，是唯一保留的直接读',
  '      // （K11 夜袭按 F 选择蜜穴或肛门，见文件内注释）。',
  '      assert.ok(',
  '        !/era\\.(get|set|add)\\(/.test(',
  '          text.replaceAll("era.get(\'f:0\') || 0", \'\'),',
  '        ),',
  '        file,',
  '      );',
  '',
].join('\n');
const eol2 = s.slice(b2e0, b2e0 + 24).includes('\r\n') ? '\r\n' : '\n';
s = s.slice(0, b2s) + resol2.replaceAll('\n', eol2) + s.slice(b2e0 + '>>>>>>> origin/master'.length + eol2.length);
fs.writeFileSync(p, s);
console.log('markers left: ' + (s.match(/^(<{7}|={7}|>{7})/gm) || []).length);

