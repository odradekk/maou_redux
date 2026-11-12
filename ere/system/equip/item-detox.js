/**
 * @file 道具除虫处理（issue #333）。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');

function item_detox(cid) {
  const name = EraChara.get(cid).name ?? '';
  era.print(`《${name}从寄生状态中恢复了》`);
  let detail = '';
  if (EraChara.get(cid).talent.vagina_spawn) detail += '*从私处寄生中恢复* ';
  if (EraChara.get(cid).talent.rectal_spawn) detail += '*从肛门寄生中恢复* ';
  if (EraChara.get(cid).talent.worm) detail += '*蠕虫被排出了* ';
  if (EraChara.get(cid).talent.anal_worm) detail += '*肛门虫被排出了* ';
  EraChara.get(cid).talent.vagina_spawn = 0;
  EraChara.get(cid).talent.rectal_spawn = 0;
  EraChara.get(cid).talent.worm = 0;
  EraChara.get(cid).talent.anal_worm = 0;
  era.print(detail);
  return 0;
}

module.exports = { item_detox };
