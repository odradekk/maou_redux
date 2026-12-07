/**
 * @file 口上「编号 → 钩子」的测试入口（#859）。
 *
 * 生产侧的分发族（22 个 DispatchFamily）已删除：分发 = 按性格编号从工厂取
 * 实例、调同名钩子。用例里「按编号直调某一档口上」的写法仍然有意义——它
 * 绕开素质播种，直接钉某套口上的某一档（K902 那种游戏里没有的编号也只能
 * 这样测），所以这里提供与已删除的 DispatchFamily **同形**的对象：
 * `call(id, { args, whenMissing })`、`has(id)`、`register(id, fn)`、`declared`。
 *
 * `call` 落到工厂实例的同名钩子上；未注册的编号与生产侧一致（基类实例，
 * 钩子不输出），`whenMissing` 语义也照旧。`register` 只写在本对象的覆盖表里，
 * 给用例注入探针用，不进生产注册表。
 *
 * 新用例优先调入口函数（`kojo_message_com` 之类，含总开关与编号窗口），
 * 本文件只服务「按编号直调」这类断言。
 */

/** 声明编号空间：普通口上 0-39 + EX 口上 901-1600（与 kojo-system 的窗口同源） */
const DECLARED_IDS = Object.freeze([
  ...Array.from({ length: 40 }, (_, i) => i),
  ...Array.from({ length: 700 }, (_, i) => i + 901),
]);

/**
 * 需要「参数对象」的钩子（#860）：第一个实参是 `{ target, ... }`。
 *
 * 真机上由 `run_kojo(..., { with_context: true })` 组装；用例按编号直调时
 * 夹具补一个与真机同形的默认值（target 取当前 TARGET——与入口「cid 缺省 =
 * 当前 TARGET」同一条哨兵语义）。要测「参数里的 target 与 TARGET 不同」时
 * 显式传 `context`。
 */
const CONTEXT_HOOKS = new Set([
  'dungeon_victory',
  'dungeon_attack',
  'enterenemy_koujo',
  'self_kojo',
]);

/** 按编号直调时的默认参数对象（与 run_kojo 的缺省组装同形） */
function default_context(hook) {
  const era_flag = require('#/era-utils/era-flag');
  const context = { target: era_flag.target };
  if (hook === 'self_kojo') {
    // 调教后事件的遗留值（#860 阶段二改为显式参数）
    context.q = 0;
    context.s = 0;
    context.masturbation_count = 0;
    context.sale_price = 0;
  }
  return context;
}

/**
 * 造一个「编号 → 钩子」对象。
 * @param {string} hook 钩子名（KojoBase 的方法名）
 * @returns {object} 与已删除的分发族同形的对象
 */
function make_family(hook) {
  /** 用例注入的探针（不进生产注册表） */
  const overrides = new Map();
  const with_context = CONTEXT_HOOKS.has(hook);
  /** 把「参数对象 + 实参」拼成一次钩子调用的实参表 */
  const hook_args_of = (options) => {
    const { args = [], context } = options;
    if (!with_context) return args;
    return [{ ...default_context(hook), ...context }, ...args];
  };
  return {
    declared: DECLARED_IDS,
    /**
     * 该编号在这个「族」里有没有实现。
     * @param {number} id 口上编号（= LOCAL - 100）
     * @returns {boolean} true = 有（工厂注册过，或用例注入过探针）
     */
    has(id) {
      return (
        overrides.has(id) ||
        require('#/kojo/kojo-factory').registered_kojo_ids().includes(id)
      );
    },
    /**
     * 已注册的编号 → 处理器（用例按编号遍历时用；探针优先）。
     * @returns {Map<number, Function>} 编号 → 处理器
     */
    get implemented() {
      const factory = require('#/kojo/kojo-factory');
      const out = new Map();
      for (const id of factory.registered_kojo_ids()) {
        out.set(id, (...args) =>
          factory
            .get_kojo(id)
            [hook](...(with_context ? [default_context(hook)] : []), ...args),
        );
      }
      for (const [id, fn] of overrides) {
        out.set(id, fn);
      }
      return out;
    },
    /**
     * 注册探针（用例专用；后注册的覆盖先注册的，与工厂的「重复即炸」不同）。
     * @param {number} id 口上编号
     * @param {Function} fn 处理器
     */
    register(id, fn) {
      overrides.set(id, fn);
      // 入口（run_kojo）只认**工厂实例**上的钩子，所以探针同时装到实例上：
      // 用例的意图是「把这个编号这一档换成探针」，入口路径也必须看见它
      require('#/kojo/kojo-factory').get_kojo(id)[hook] = fn;
    },
    /**
     * 调该编号的钩子。
     * @param {number} id 口上编号
     * @param {object} [options] 实参、参数对象与缺席语义
     * @param {any[]} [options.args=[]] 钩子实参
     * @param {object} [options.context] 参数对象（只对需要参数的钩子生效；
     *   缺省按当前 TARGET 组装，与真机入口的 cid 缺省语义一致）
     * @param {any} [options.whenMissing] 未注册时的返回值
     * @returns {Promise<any>} 钩子返回值
     */
    async call(id, options = {}) {
      const { whenMissing } = options;
      const args = hook_args_of(options);
      if (overrides.has(id)) {
        return overrides.get(id)(...args);
      }
      const factory = require('#/kojo/kojo-factory');
      if (!factory.registered_kojo_ids().includes(id)) {
        return whenMissing;
      }
      return factory.get_kojo(id)[hook](...args);
    },
  };
}

/** 22 个钩子各一份（名字沿用删除前的族名，调用点不用改） */
module.exports = {
  kojo_message_com_family: make_family('kojo_message_com'),
  kojo_message_palamcng_family: make_family('kojo_message_palamcng'),
  kojo_message_markcng_family: make_family('kojo_message_markcng'),
  self_kojo_family: make_family('self_kojo'),
  dog_kojo_family: make_family('dog_kojo'),
  colosseum_kojo_family: make_family('colosseum_kojo'),
  benki_koujo_family: make_family('benki_koujo'),
  dungeon_victory_family: make_family('dungeon_victory'),
  dungeon_attack_family: make_family('dungeon_attack'),
  ryouzyoku_kojo_family: make_family('dungeon_ryouzyoku'),
  ryouzyoku_after_kojo_family: make_family('dungeon_ryouzyoku_after'),
  ntr_koujo_family: make_family('ntr_koujo'),
  exucution_koujo_family: make_family('exucution_koujo'),
  museum_koujo_family: make_family('museum_koujo'),
  banishment_koujo_family: make_family('banishment_koujo'),
  public_exucution_koujo_family: make_family('public_exucution_koujo'),
  grotesque_koujo_family: make_family('grotesque_koujo'),
  enterenemy_koujo_family: make_family('enterenemy_koujo'),
  gohoubi_request_koujo_family: make_family('gohoubi_request_koujo'),
  gohoubi_after_koujo_family: make_family('gohoubi_after_koujo'),
  osioski_koujo_family: make_family('osioski_koujo'),
  gobi_koujo_family: make_family('gobi_koujo'),
  /** 钩子名表（契约测试用） */
  HOOKS: [
    'kojo_message_com',
    'kojo_message_palamcng',
    'kojo_message_markcng',
    'self_kojo',
    'dog_kojo',
    'colosseum_kojo',
    'benki_koujo',
    'dungeon_victory',
    'dungeon_attack',
    'dungeon_ryouzyoku',
    'dungeon_ryouzyoku_after',
    'ntr_koujo',
    'exucution_koujo',
    'museum_koujo',
    'banishment_koujo',
    'public_exucution_koujo',
    'grotesque_koujo',
    'enterenemy_koujo',
    'gohoubi_request_koujo',
    'gohoubi_after_koujo',
    'osioski_koujo',
    'gobi_koujo',
  ],
};
