/**
 * @file 角色显示名的读取助手。
 *
 * 角色显示名的读数源是 callname 表（#5 决议），本模块把寻址与空值处理收在
 * 一处。**两个键的归属以引擎为准**（app.asar 的 addCharacter 方法体）：
 *
 *     data.callname[id][-1] = staticData.chara[id].name              // 名前
 *     data.callname[id][-2] = staticData.chara[id].callname ?? name  // 呼び名
 *
 * 即 -1 是姓名、-2 是称呼；`callname:c:u` 未设定时的回落取的正是 u 的 -2
 * （CONTEXT.md「称呼」行说的就是这条回落）。
 *
 * 两个读取函数按引擎术语命名：真名（名前）走 chara_name，称呼（呼び名）走
 * chara_nickname。游戏侧的两处姓名消费者都落在真名上：
 *   - `NAME:MASTER` 本身就是名前；
 *   - `SAVESTR:x` 在本作里由 `%NAME:x%` 赋值，所以它等价于名前。
 *
 * 读未声明键返回 undefined（#13），消费者要空串——一律 ?? '' 取空串。
 */

const era = require('#/era-electron');

/**
 * 角色的姓名（NAME:x / SAVESTR:x 的等价物 = 名前）。
 * @param {number} cid 角色 ID
 * @returns {string}
 */
function chara_name(cid) {
  return era.get(`callname:${cid}:-1`) ?? '';
}

/**
 * 角色的呼び名（CALLNAME:x 的等价物）。
 * @param {number} cid 角色 ID
 * @returns {string}
 */
function chara_nickname(cid) {
  return era.get(`callname:${cid}:-2`) ?? '';
}

module.exports = {
  chara_name,
  chara_nickname,
  // 旧名，仅 K6–K11 六个口上文件仍用（它们与在飞的改造分支重叠，本工单
  // 不改）；那个分支合并后把这行和六个文件里的调用点一起删掉。
  chara_callname: chara_name,
};
