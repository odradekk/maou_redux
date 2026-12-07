/**
 * @file 名字表按序号的查询（`<表>name:<序号>` 的等价物）。
 *
 * 调教系七个指令族原先各写一份 `name_of(table, id)`，读法相同：
 * `era.get(`${table}:${id}`) ?? ''`。这里收成唯一实现，调用点仍按
 * `name_of('ablname', 11)` 的形式使用。
 */

const era = require('#/era-electron');

/**
 * 读一维名字表的名字；未声明序号返回空串。
 * @param {string} table 表名（ablname / talentname / palamname / …）
 * @param {number} id 序号
 * @returns {string}
 */
function name_of(table, id) {
  return era.get(`${table}:${id}`) ?? '';
}

module.exports = {
  name_of,
};
