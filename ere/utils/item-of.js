/**
 * 道具表的运行期序号访问（issue #826）。
 *
 * 开发套件给道具表生成的是**具名属性**（`era_item.<名字>.count`），没有动态
 * 下标入口；商店、怪物商店、地牢这些按运行期序号遍历的地方需要按序号取。
 * 这里用生成的名字枚举反查属性名，取的仍然是套件的具名访问器——不回到
 * 手写 `era.get('item:N')` 的数字地址。
 *
 * 两个例外：
 *
 *   一、yml/Item.yml 是稀疏声明（206 条，序号 0-1009 有很多空洞，例如地下城
 *   每层第 5 格的道具序号 105-109 未声明）。引擎的数据层对道具表允许任意数字
 *   下标读写，套件只覆盖声明集，未声明序号只能回落 era.get——这是 ADR-0010
 *   允许的「表本身稀疏、套件无覆盖」的直读面。回落点的读写都走 era.get/set
 *   且不带缺省，与旧 `era.get('item:N')` 逐位相同。
 *
 *   二、同一序号若有两个名字（重名合并的残留），两者读写的是同一个 raw 槽位，
 *   取哪一个都一样。
 */

const era = require('#/era-electron');
const era_item = require('#/era-utils/era-item');
const { eraItemEnum } = require('#/era-utils/names/era-item-names');

/** 序号 → era_item 的具名条目（只含 yml 声明过的序号） */
const ITEM_OF_ID = [];
for (const [name, id] of Object.entries(eraItemEnum)) {
  ITEM_OF_ID[id] = era_item[name];
}

// 未声明序号的回落：字段即引擎道具子表（hold / price / sales）的槽位。
// getter 不带缺省——旧代码怎么兜底（`|| 0` / `?? 0`）调用点原样保留。
function sparse_item(id) {
  return {
    get count() {
      return era.get(`item:hold:${id}`);
    },
    set count(v) {
      era.set(`item:hold:${id}`, v);
    },
    get price() {
      return era.get(`item:price:${id}`);
    },
    set price(v) {
      era.set(`item:price:${id}`, v);
    },
    get sales() {
      return era.get(`item:sales:${id}`);
    },
    set sales(v) {
      era.set(`item:sales:${id}`, v);
    },
  };
}

const SPARSE = new Map();

/**
 * @param {number|string} id 道具序号
 * @returns {{count: number, price: number, sales: number}} 套件具名条目或稀疏回落
 */
function item_of(id) {
  const known = ITEM_OF_ID[id];
  if (known !== undefined) return known;
  if (!SPARSE.has(id)) SPARSE.set(id, sparse_item(id));
  return SPARSE.get(id);
}

module.exports = { item_of };
