/**
 * @file 事件域共用常量（issue #838）。
 *
 * FAMILY_VIEW 是「族名 → 角色表的开发套件访问器」的查表入口：族名是运行期
 * 参数（'abl' / 'talent' / 'exp'），套件没有「按表名取表」的入口，只能表
 * 驱动。event-banishment.js 与 event-banishment-fate.js 各写了一份。
 */

const EraChara = require('#/era-utils/era-chara');

/** 族名 → 开发套件访问器（按 cid 取表） */
const FAMILY_VIEW = {
  abl: (cid) => EraChara.get(cid).abl,
  talent: (cid) => EraChara.get(cid).talent,
  exp: (cid) => EraChara.get(cid).exp,
};

module.exports = { FAMILY_VIEW };
