/**
 * @file 道具除虫处理（issue #333）。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');

function item_detox(cid) {
  const view = EraChara.get(cid);
  const name = EraChara.get(cid).name ?? '';
  era.print(`《${name}从寄生状态中恢复了》`);
  let detail = '';
  if (view.talent.get(190)) detail += '*从私处寄生中恢复* ';
  if (view.talent.get(191)) detail += '*从肛门寄生中恢复* ';
  if (view.talent.get(192)) detail += '*蠕虫被排出了* ';
  if (view.talent.get(193)) detail += '*肛门虫被排出了* ';
  view.talent.set(190, 0);
  view.talent.set(191, 0);
  view.talent.set(192, 0);
  view.talent.set(193, 0);
  era.print(detail);
  return 0;
}

module.exports = { item_detox };
