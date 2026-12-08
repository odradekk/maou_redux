/**
 * @file 口上工厂（#854）：按编号选口上类、缓存实例。
 *
 * 形状照官方写法（`dev-guides/14-lines.md` 的 `get_custom_lines`）：
 * `cons_dict`（编号 → 类）+ `obj_dict`（编号 → 实例），实例只构造一次。
 * 口上对象不带状态（`id` 之外不存东西），所以缓存不会在存档变动后过期。
 *
 * 编号从哪来：`kojo-system.js` 的 `get_kojo_num`（按素质 160-179 与
 * EX_TALENT 101-800 算 LOCAL，减 100 得键）。工厂自己不算编号——它只认
 * 分发键，素质扫描留在原处，避免两处各写一份扫描。
 *
 * 未注册的编号退回**基类实例**（官方写法）：基类的钩子一律不输出，等价于
 * 「这个性格在这个时机没有口上」。编号在窗口内却取不到本体时（素质指向一个
 * 没装口上文件的性格），玩家侧看到的是沉默，与 TRYCALL 落空同款。
 *
 * 注册发生在各口上模块的顶层：模块没装 = 该性格没有口上。
 */

const era_flag = require('#/era-utils/era-flag');
const { KojoBase } = require('#/kojo/kojo-base');
const {
  ADVANCED_COM_IDS,
  TRAIN_COMMAND_IDS,
} = require('#/data/train-command-const');

/** 编号 → 口上类 */
const cons_dict = new Map();

/** 编号 → 实例（一次构造，全局复用） */
const obj_dict = new Map();

/**
 * 注册一套口上（模块顶层调用）。
 * @param {number} id 口上编号（= LOCAL - 100）
 * @param {typeof KojoBase} Ctor 口上类（必须继承 KojoBase）
 * @throws {TypeError} 编号不是整数、或类没有继承 KojoBase
 * @throws {Error} 同编号重复注册——后注册的会静默遮蔽前一个，必须启动期即报
 */
function register_kojo(id, Ctor) {
  if (!Number.isInteger(id)) {
    throw new TypeError(`口上编号必须是整数，收到 ${id}`);
  }
  if (typeof Ctor !== 'function' || !(Ctor.prototype instanceof KojoBase)) {
    throw new TypeError(`口上编号 ${id} 的类必须继承 KojoBase`);
  }
  if (cons_dict.has(id)) {
    throw new Error(`口上编号 ${id} 重复注册（同名遮蔽，启动期即报）`);
  }
  cons_dict.set(id, Ctor);
}

/**
 * 取编号对应的口上对象（实例缓存）。
 * @param {number} id 口上编号（= LOCAL - 100）
 * @returns {KojoBase} 未注册的编号返回基类实例（钩子全部不输出）
 */
function get_kojo(id) {
  const cached = obj_dict.get(id);
  if (cached !== undefined) {
    return cached;
  }
  const Ctor = cons_dict.get(id) ?? KojoBase;
  const instance = new Ctor(id);
  obj_dict.set(id, instance);
  return instance;
}

/**
 * 指令口上的方法名（#861）：SELECTCOM 编号 → 口上类里的方法名。
 *
 * 编号域是训练指令枚举的全部编号（`TRAIN_COMMAND` 可直选 + `ADVANCED_TRAIN_COMMAND`
 * 只能升格抵达，见 `ere/data/train-command-const.js`）；方法名的编号部分与枚举
 * 同源，不另写数字。方法名保留选择子前缀 `com_`，是因为 `TRAIN_COMMAND` 只有
 * 玩家可见的中文名、没有英文标识符可用。
 */
const SELECT_COM_METHODS = new Map(
  [...TRAIN_COMMAND_IDS, ...ADVANCED_COM_IDS].map((id) => [id, `com_${id}`]),
);

/**
 * 训练指令枚举之外的指令编号（#864）：K14 的 SELECTCOM 114 分支是旧状态机
 * 遗留的一号，`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND` 里都没有它。方法表
 * 不补这一号，工厂反查就落空，该分支随 #862 的拆分一起静默。
 */
SELECT_COM_METHODS.set(114, 'com_114');

/**
 * 按 SELECTCOM 调口上对象的指令方法（#861）。
 *
 * 工厂负责「枚举 → 方法名」的反查，口上类只实现 `com_<编号>` 方法；编号表外
 * 或该类没有实现该指令时静默返回 0，与拆分前「没有命中分支」一致。
 *
 * @param {KojoBase} kojo 口上对象（子类实例）
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @returns {Promise<number>} 指令口上返回值（0 = 没有说话）
 */
async function run_select_com(kojo, rand) {
  const method = SELECT_COM_METHODS.get(era_flag.selectcom);
  if (method === undefined) {
    return 0;
  }
  const impl = kojo[method];
  return typeof impl === 'function' ? impl.call(kojo, rand) : 0;
}

/**
 * 已注册的编号（升序）。启动装配的核对用它：模块漏被 require 时该号不会出现，
 * 整性格的口上会静默失声。
 * @returns {number[]} 编号数组
 */
function registered_kojo_ids() {
  return [...cons_dict.keys()].sort((a, b) => a - b);
}

module.exports = {
  get_kojo,
  register_kojo,
  registered_kojo_ids,
  run_select_com,
};
