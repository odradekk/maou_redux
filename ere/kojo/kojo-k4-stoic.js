/* eslint-disable no-irregular-whitespace, no-dupe-else-if */
/**
 * @file 冷徹性格口上 K4：指令口上全量 + 非调教口上。
 *
 * == 口上子类 ==
 *
 * 本文件是口上基类（`ere/kojo/kojo-base.js`）的第一个子类：KojoK4 在文件末尾
 * 注册进工厂，22 个钩子各自转交下面这些口上本体；`run_kojo` 从工厂取实例执行。
 * 台词本体没有搬家（迁 .kojo 时整体替换），本票只把「这个性格在
 * 哪个时机说话」收成一张清单。
 *
 * == 指令口上 ==
 *
 * 指令口上不再是一个按 SELECTCOM 逐段 if 的巨型函数：每个指令一个
 * `com_<编号>` 方法，由工厂的 `run_select_com` 按训练指令枚举
 * （`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND`）反查；共用读取面由
 * `bind_ctx(rand)` 提供。模块导出的 `kojo_message_com_4` 是薄壳，走基类
 * 模板方法（头部检查 → 指令方法）。
 *
 * == 头部检查（K4 与 K3/K5 不同，逐文件不同） ==
 *
 * KojoK4.header_checks（实测；基类的模板方法先跑它、再进指令分支）：
 *   1. TEQUIP:45 && SELECTCOM != 45（口塞）→ 跳过；
 *   2. TFLAG:899（失神）→ 跳过；
 *   3. TEQUIP:89（兽奸）→ **岔去本文件真身 dog_kojo_4**；
 *   4. TEQUIP:90（触手）→ 跳过；
 *   5. TEQUIP:55（死斗场）→ **岔去本文件真身 colosseum_kojo_4**。
 * K4 没有 ASSI 检查（整行注释）与 TALENT:9 检查（该素质只在
 * self_kojo_k4 的妊娠/出产分支读——契约测试按角色检查集逐条驱动。
 *
 * == 状态机（CFLAG:301-400） ==
 *
 * 指令口上按 SELECTCOM 平铺、每指令一对 CFLAG 计数器（301 爱抚 / 302 舔阴 /
 * 303 肛门爱抚 / 304 自慰 / 306 胸爱抚 / 307 接吻 / 308 自己扒开 / 309 插入
 * 手指 / 310 舔肛 / 311 振动宝石 / 312 壶虫 / 313 振动杖 / 314 肛门虫 /
 * 315 阴蒂夹 / 316 乳头夹 / 317 榨乳器 / 320 肛珠 / 321 正常位 / 322 背后位 /
 * 323 对面座位 / 324 背面座位 / 327-330 肛交四式 / 331 手淫 / 332 口交 /
 * 333 乳交 / 334 股间性交 / 335 骑乘位 / 336 全身擦洗 / 337 骑乘位肛交 /
 * 338 肛门侍奉 / 341 打屁股 / 342 鞭 / 343 针 / 344 眼罩 / 345 绳子 /
 * 346 口塞 / 347 灌肠肛塞 / 356 放置 / 357 交谈 / 381 强制口交。
 * 各支「初回 → 1；二回目以降按素质/刻印分档取首个命中」写入逐档值
 * （FLAG:7 == 2 时上限旁路、同支每次出声；== 1 时逐阶段只出一次）。
 *
 *
 * dog_kojo_4（兽奸）与 colosseum_kojo_4（死斗场）由头部检查直调（真身
 * 在本文件，不经分发族；benki_koujo_k4 / ntr_koujo_k4 / exucution_koujo_k4 /
 * museum_koujo_k4 / banishment_koujo_k4 / public_exucution_koujo_k4 /
 * grotesque_koujo_k4 / enterenemy_koujo_k4 / gohoubi_request_koujo_k4 /
 * gohoubi_after_koujo_k4 / osioski_koujo_k4 / gobi_koujo_k4 /
 * dungeon_ryouzyoku_k4 / dungeon_ryouzyoku_after_k4 / dungeon_victory_k4 /
 * dungeon_attack_k4 以 module 导出，并在文件末尾统一注册进各自的分发族
 * （self_kojo_k4 进 self_kojo_family；把此前漏掉的 12 处一并补齐）。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const era_item = require('#/era-utils/era-item');
const { sell_maturo_k0 } = require('#/system/stronghold/sell-maturo-k0');
const era_flag = require('#/era-utils/era-flag');
const { KojoBase } = require('#/kojo/kojo-base');
const { register_kojo, run_select_com } = require('#/kojo/kojo-factory');
const { gobi_text } = require('#/data/gobi-koujo-const');
const kojo_event = require('#/utils/self-kojo-event');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { PALAMLV } = require('#/data/palam-level-const');
const k4_event_train_kojo = require('#/kojo/kojo-k4-stoic/event-train.kojo');
const k4_event_end_kojo = require('#/kojo/kojo-k4-stoic/event-end.kojo');
const k4_dog_kojo = require('#/kojo/kojo-k4-stoic/dog.kojo');
const k4_palamcng_kojo = require('#/kojo/kojo-k4-stoic/palamcng.kojo');
const k4_markcng_kojo = require('#/kojo/kojo-k4-stoic/markcng.kojo');
const k4_self_kojo = require('#/kojo/kojo-k4-stoic/self.kojo');
const k4_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k4-stoic/dungeon-ryouzyoku.kojo');
const k4_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k4-stoic/dungeon-ryouzyoku-after.kojo');
const k4_benki_kojo = require('#/kojo/kojo-k4-stoic/benki.kojo');
const k4_dungeon_victory_kojo = require('#/kojo/kojo-k4-stoic/dungeon-victory.kojo');
const k4_dungeon_attack_kojo = require('#/kojo/kojo-k4-stoic/dungeon-attack.kojo');
const k4_colosseum_kojo = require('#/kojo/kojo-k4-stoic/colosseum.kojo');
const k4_ntr_kojo = require('#/kojo/kojo-k4-stoic/ntr.kojo');
const k4_execution_kojo = require('#/kojo/kojo-k4-stoic/execution.kojo');
const k4_museum_kojo = require('#/kojo/kojo-k4-stoic/museum.kojo');
const k4_banishment_kojo = require('#/kojo/kojo-k4-stoic/banishment.kojo');
const k4_public_execution_kojo = require('#/kojo/kojo-k4-stoic/public-execution.kojo');
const k4_enterenemy_kojo = require('#/kojo/kojo-k4-stoic/enterenemy.kojo');
const k4_gohoubi_request_kojo = require('#/kojo/kojo-k4-stoic/gohoubi-request.kojo');
const k4_gohoubi_after_kojo = require('#/kojo/kojo-k4-stoic/gohoubi-after.kojo');
const k4_osioski_kojo = require('#/kojo/kojo-k4-stoic/osioski.kojo');
const k4_com_kojo = require('#/kojo/kojo-k4-stoic/com.kojo');

/** 读未声明的序号返回 undefined 而非 0，口上条件一律 || 0 保底处理*/

/**
 * EVENTTRAIN NORMAL 档：调教开始时的口上。
 *
 * 检查：FLAG:7 <= 0 跳过、TALENT:164 != 1 跳过；此后按
 * CFLAG:201 状态机推进：初调教（0）→ NTR 再捕获（>=1 && CFLAG:650 == 1）→
 * 屈服刻印Lv1/2/3（各一次）→ 淫乱（一次）→ 爱慕（一次）→ 助手分支
 * （ASSI < 0 或无名助手 → K4_KOJO2；助手口上模板未填写）。
 */
async function handle_train() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const master_name = chara_name(0); // %CALLNAME:MASTER%（MASTER 恒角色 0）
  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  if (EraChara.get(target).cflag.get(201) === 0) {
    await k4_event_train_kojo['event-train-5']();
    if (EraChara.get(target).talent.get(314) === 3) {
      await k4_event_train_kojo['event-train-1']();
    } else if (EraChara.get(target).talent.get(314) === 4) {
      await k4_event_train_kojo['event-train-2']();
    } else {
      await k4_event_train_kojo['event-train-3']();
    }

    if (EraChara.get(target).cflag.get(42) === 83) {
      await k4_event_train_kojo['event-train-4']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(201, 1);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) >= 1 &&
    EraChara.get(target).cflag.get(650) === 1
  ) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      await k4_event_train_kojo['event-train-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });

      EraChara.get(target).cflag.set(650, 0);
    } else {
      await k4_event_train_kojo['event-train-7']();

      EraChara.get(target).cflag.set(650, 0);
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) === 1
  ) {
    await k4_event_train_kojo['event-train-8']();
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) === 2
  ) {
    await k4_event_train_kojo['event-train-9']();
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k4_event_train_kojo['event-train-10']();
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k4_event_train_kojo['event-train-11']({
      TARGET: target_name,
      MASTER: master_name,
    });
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) === 1
  ) {
    await k4_event_train_kojo['event-train-12']({
      TARGET: target_name,
      MASTER: master_name,
    });
    EraChara.get(target).cflag.set(201, 6);
    return 1;
  } else if (era_flag.assi < 0) {
    await k4_kojo2();
  } else {
    await k4_kojo2();
  }
}

/**
 * k4_kojo2：调教开始口上的二回目以降（助手无口上时）。
 * 按「反抗刻印Lv3 → 屈服刻印Lv0/1/2/3 → 淫乱 → 爱慕」取首个命中。
 */
async function k4_kojo2() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const rand_n = default_rand;

  if (EraChara.get(target).mark.get(3) === 3 && era_flag.kojo_switch === 2) {
    await k4_event_train_kojo['repeat-1']();
    // 同一行输出：无后缀 PRINTFORM 连续不换行，末行
    // PRINTFORMW 才收行。SIF CFLAG:42 == 83 只护住前段——
    // 条件提到语句外当取值，文本留在输出语句里
    const glasses = EraChara.get(target).cflag.get(42) === 83; // 眼鏡
    await era.printAndWait(
      `${target_name}` + (glasses ? '眼镜下' : '') + `的目光异常冰冷…`,
    );
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 0 &&
    era_flag.kojo_switch === 2
  ) {
    await k4_event_train_kojo['repeat-5']();
    if (
      EraChara.get(target).talent.get(11) ||
      EraChara.get(target).talent.get(12) ||
      EraChara.get(target).talent.get(16)
    ) {
      await k4_event_train_kojo['repeat-2']();
    } else if (
      EraChara.get(target).talent.get(13) ||
      EraChara.get(target).talent.get(14)
    ) {
      await k4_event_train_kojo['repeat-3']();
    } else {
      await k4_event_train_kojo['repeat-4']();
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k4_event_train_kojo['repeat-9']();

    if (
      EraChara.get(target).talent.get(11) ||
      EraChara.get(target).talent.get(12) ||
      EraChara.get(target).talent.get(16)
    ) {
      await k4_event_train_kojo['repeat-6']();
    } else if (
      EraChara.get(target).talent.get(13) ||
      EraChara.get(target).talent.get(14)
    ) {
      await k4_event_train_kojo['repeat-7']();
    } else {
      await k4_event_train_kojo['repeat-8']();
    }

    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    era_flag.kojo_switch === 2
  ) {
    await k4_event_train_kojo['repeat-13']();

    if (
      EraChara.get(target).talent.get(11) ||
      EraChara.get(target).talent.get(12) ||
      EraChara.get(target).talent.get(16)
    ) {
      await k4_event_train_kojo['repeat-10']();
    } else if (
      EraChara.get(target).talent.get(13) ||
      EraChara.get(target).talent.get(14)
    ) {
      await k4_event_train_kojo['repeat-11']();
    } else {
      await k4_event_train_kojo['repeat-12']();
    }

    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0 &&
    era_flag.kojo_switch === 2
  ) {
    await k4_event_train_kojo['repeat-17']();

    if (
      EraChara.get(target).talent.get(11) ||
      EraChara.get(target).talent.get(12) ||
      EraChara.get(target).talent.get(16)
    ) {
      await k4_event_train_kojo['repeat-14']();
    } else if (
      EraChara.get(target).talent.get(13) ||
      EraChara.get(target).talent.get(14)
    ) {
      await k4_event_train_kojo['repeat-15']();
    } else {
      await k4_event_train_kojo['repeat-16']();
    }

    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k4_event_train_kojo['repeat-34']();

    if (EraChara.get(target).talent.get(314) === 3) {
      if (rand_n(3) === 0) {
        await k4_event_train_kojo['repeat-18']();
      } else if (rand_n(2) === 0) {
        await k4_event_train_kojo['repeat-19']();
      } else {
        await k4_event_train_kojo['repeat-20']();
      }
    } else {
      if (rand_n(3) === 0) {
        await k4_event_train_kojo['repeat-21']();
      } else if (rand_n(2) === 0) {
        await k4_event_train_kojo['repeat-22']();
      } else {
        await k4_event_train_kojo['repeat-23']();
      }
    }

    if (EraChara.get(target).talent.get(74)) {
      await k4_event_train_kojo['repeat-24']();
    } else if (EraChara.get(target).talent.get(74)) {
      await k4_event_train_kojo['repeat-25']();
    } else if (EraChara.get(target).talent.get(77)) {
      await k4_event_train_kojo['repeat-26']();
    } else if (EraChara.get(target).talent.get(78)) {
      await k4_event_train_kojo['repeat-27']();
    }

    if (EraChara.get(target).talent.get(83)) {
      await k4_event_train_kojo['repeat-28']();
    } else if (EraChara.get(target).talent.get(88)) {
      await k4_event_train_kojo['repeat-29']();
    }

    if (EraChara.get(target).talent.get(83)) {
      await k4_event_train_kojo['repeat-30']();
    }

    if (EraChara.get(target).talent.get(136)) {
      await k4_event_train_kojo['repeat-31']();
    }

    if (EraChara.get(target).talent.get(204)) {
      await k4_event_train_kojo['repeat-32']();
    }

    if (EraChara.get(target).cflag.get(42) === 83) {
      await k4_event_train_kojo['repeat-33']({ TARGET: target_name });
    }

    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k4_event_train_kojo['repeat-49']();

    if (EraChara.get(target).talent.get(314) === 4) {
      if (rand_n(3) === 0) {
        await k4_event_train_kojo['repeat-35']();
      } else if (rand_n(2) === 0) {
        await k4_event_train_kojo['repeat-36']();
      } else {
        await k4_event_train_kojo['repeat-37']();
      }
    } else {
      if (rand_n(3) === 0) {
        await k4_event_train_kojo['repeat-38']();
      } else if (rand_n(2) === 0) {
        await k4_event_train_kojo['repeat-39']();
      } else {
        await k4_event_train_kojo['repeat-40']();
      }
    }

    if (EraChara.get(target).talent.get(74)) {
      await k4_event_train_kojo['repeat-41']();
    } else if (EraChara.get(target).talent.get(74)) {
      await k4_event_train_kojo['repeat-42']();
    } else if (EraChara.get(target).talent.get(77)) {
      await k4_event_train_kojo['repeat-43']();
    } else if (EraChara.get(target).talent.get(78)) {
      await k4_event_train_kojo['repeat-44']();
    }

    if (EraChara.get(target).talent.get(83)) {
      await k4_event_train_kojo['repeat-45']();
    } else if (EraChara.get(target).talent.get(88)) {
      await k4_event_train_kojo['repeat-46']();
    }

    if (EraChara.get(target).talent.get(83)) {
      await k4_event_train_kojo['repeat-47']();
    }

    if (EraChara.get(target).cflag.get(42) === 83) {
      await k4_event_train_kojo['repeat-48']({ TARGET: target_name });
    }

    return 1;
  }
  return 0;
}

/**
 * EVENTEND NORMAL 档：调教结束时的口上。
 * 检查：FLAG:7、TALENT:164、BASE:0（死亡跳过）。
 */
async function handle_end() {
  const target = era_flag.target;
  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  if (EraChara.get(target).base.get(0) <= 0) {
    return 0;
  }

  if (
    EraChara.get(target).mark.get(3) === 3 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k4_event_end_kojo['event-end-1']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k4_event_end_kojo['event-end-2']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k4_event_end_kojo['event-end-3']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k4_event_end_kojo['event-end-4']();
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    await k4_event_end_kojo['event-end-5']();
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    await k4_event_end_kojo['event-end-6']();
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    await k4_event_end_kojo['event-end-7']();
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    await k4_event_end_kojo['event-end-8']();
    return 1;
  }
  return 0;
}

/**
 * 指令口上共用的读取面：各 com_<编号> 方法按需取用。
 *
 * 与原巨型函数开头的局部变量同义，只是每次调用取一次当前状态。
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @returns {object} 各 com 方法解构使用
 */
function bind_ctx(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const player = era_flag.player; // TALENT:PLAYER:318（手淫的调教者体型分档）
  const palam = (i) => EraChara.get(target).param.get(i) || 0;
  const delta = (i) => EraChara.get(target).delta.get(i) || 0;
  return { rand_n, target, target_name, player_name, player, palam, delta };
}

/**
 * dog_kojo_4：兽奸 PLAY 的专用口上（头部检查 TEQUIP:89 岔入）。
 * 与主 COM_4 同构：SELECTCOM 0/1/5/6/9/21/27/30/31/34/37/43/56 各支 +
 * 牝犬（TALENT:136）分档。
 *
 * @param {(n: number) => number} [rand] RAND:N 随机源
 * @returns {Promise<number>} 0
 */
async function dog_kojo_4(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%

  if (era_flag.selectcom === 0) {
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k4_dog_kojo['dog-1']();
      } else {
        await k4_dog_kojo['dog-2']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-3']();
        EraChara.get(target).cflag.set(301, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-4']();
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-5']();
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-6']();
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-7']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-8']();
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 1) {
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k4_dog_kojo['dog-9']();
      } else {
        await k4_dog_kojo['dog-10']();
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-11']();
        EraChara.get(target).cflag.set(302, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-12']();
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-13']();
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-14']();
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_dog_kojo['dog-15']();
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 5) {
    if (EraChara.get(target).cflag.get(306) === 0) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k4_dog_kojo['dog-16']();
      } else {
        await k4_dog_kojo['dog-17']();
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 5 || era_flag.kojo_switch === 2)
      ) {
        k4_dog_kojo['dog-18']();
        await k4_dog_kojo['dog-19']({ TARGET: target_name });
        EraChara.get(target).cflag.set(306, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-20']();
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-21']();
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-22']();
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_dog_kojo['dog-23']();
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 6) {
    if (
      EraChara.get(target).cflag.get(307) === 0 &&
      kojo_event.first_kiss_event
    ) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k4_dog_kojo['dog-24']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k4_dog_kojo['dog-25']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_dog_kojo['dog-26']();
      } else {
        await k4_dog_kojo['dog-27']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k4_dog_kojo['dog-28']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k4_dog_kojo['dog-29']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_dog_kojo['dog-30']();
      } else {
        await k4_dog_kojo['dog-31']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 5 || era_flag.kojo_switch === 2)
      ) {
        k4_dog_kojo['dog-32']({ TARGET: target_name });
        await k4_dog_kojo['dog-33']();
        EraChara.get(target).cflag.set(307, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-34']();
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-35']();
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-36']();
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_dog_kojo['dog-37']();
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 9) {
    if (EraChara.get(target).cflag.get(310) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k4_dog_kojo['dog-38']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k4_dog_kojo['dog-39']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_dog_kojo['dog-40']();
      } else {
        await k4_dog_kojo['dog-41']();
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 5 || era_flag.kojo_switch === 2)
      ) {
        k4_dog_kojo['dog-42']({ TARGET: target_name });
        await k4_dog_kojo['dog-43']();
        EraChara.get(target).cflag.set(310, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-44']();
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-45']();
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-46']();
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_dog_kojo['dog-47']();
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 21) {
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(136) === 1) {
          k4_dog_kojo['dog-48']({ TARGET: target_name });
          await k4_dog_kojo['dog-49']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k4_dog_kojo['dog-50']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_dog_kojo['dog-51']();
        } else {
          await k4_dog_kojo['dog-52']();
        }
      } else {
        if (EraChara.get(target).talent.get(136) === 1) {
          k4_dog_kojo['dog-53']({ TARGET: target_name });
          await k4_dog_kojo['dog-54']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k4_dog_kojo['dog-55']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_dog_kojo['dog-56']();
        } else {
          await k4_dog_kojo['dog-57']();
        }
      }
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          k4_dog_kojo['dog-58']({ TARGET: target_name });
          await k4_dog_kojo['dog-59']();
        } else if (rand_n(2) === 0) {
          k4_dog_kojo['dog-60']({ TARGET: target_name });
          await k4_dog_kojo['dog-61']({ TARGET: target_name });
        } else {
          k4_dog_kojo['dog-62']({ TARGET: target_name });
          await k4_dog_kojo['dog-63']();
        }
        EraChara.get(target).cflag.set(322, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-64']();
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-65']();
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-66']();
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-67']();
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_dog_kojo['dog-68']();

        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 27) {
    if (EraChara.get(target).cflag.get(328) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        k4_dog_kojo['dog-69']({ TARGET: target_name });
        await k4_dog_kojo['dog-70']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k4_dog_kojo['dog-71']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_dog_kojo['dog-72']();
      } else {
        await k4_dog_kojo['dog-73']();
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          k4_dog_kojo['dog-74']({ TARGET: target_name });
          await k4_dog_kojo['dog-75']({ TARGET: target_name });
        } else {
          k4_dog_kojo['dog-76']({ TARGET: target_name });
          await k4_dog_kojo['dog-77']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-78']();
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-79']();
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-80']();
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-81']();
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_dog_kojo['dog-82']();
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 30) {
    if (EraChara.get(target).cflag.get(331) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_dog_kojo['dog-83']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_dog_kojo['dog-84']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k4_dog_kojo['dog-85']();
      } else {
        await k4_dog_kojo['dog-86']();
      }
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_dog_kojo['dog-87']();
        } else {
          await k4_dog_kojo['dog-88']();
        }
        EraChara.get(target).cflag.set(331, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_dog_kojo['dog-89']();
        } else {
          await k4_dog_kojo['dog-90']();
        }
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_dog_kojo['dog-91']();
        } else {
          await k4_dog_kojo['dog-92']();
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-93']();
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-94']();
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_dog_kojo['dog-95']();
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 31) {
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_dog_kojo['dog-96']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_dog_kojo['dog-97']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k4_dog_kojo['dog-98']();
      } else {
        await k4_dog_kojo['dog-99']();
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch === 2)
      ) {
        k4_dog_kojo['dog-100']();
        await k4_dog_kojo['dog-101']({ TARGET: target_name });
        EraChara.get(target).cflag.set(332, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-102']();
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-103']();
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-104']();
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_dog_kojo['dog-105']();
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_dog_kojo['dog-106']();
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 34) {
    if (EraChara.get(target).cflag.get(335) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(136) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await era.printAndWait('');
        } else if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(335, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await era.printAndWait('');
        } else if (rand_n(3) === 0) {
          await era.printAndWait('');
        } else if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await era.print('');
        } else if (rand_n(3) === 0) {
          await era.printAndWait('');
        } else if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await era.printAndWait('');
        } else if (rand_n(3) === 0) {
          await era.printAndWait('');
        } else if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 37) {
    if (EraChara.get(target).cflag.get(338) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(338, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.print('');
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 43 && EraChara.get(target).tequip.get(43)) {
    if (EraChara.get(target).cflag.get(344) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(344, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(344) <= 9 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(344, 10);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(344, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(344, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(344) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(344, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(344, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(344, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(344) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(344, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(344, 3);
      } else if (
        EraChara.get(target).cflag.get(344) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(344, 2);
      }
      return 0;
    }
  } else if (
    era_flag.selectcom === 43 &&
    EraChara.get(target).tequip.get(43) === 0
  ) {
    if (
      EraChara.get(target).talent.get(136) === 1 &&
      (EraChara.get(target).cflag.get(380) < 3 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(380, 4);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(380) < 3 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(380, 3);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(380) < 2 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(380, 2);
    } else if (
      EraChara.get(target).cflag.get(380) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(380, 1);
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).cflag.get(357) === 0) {
      if (EraChara.get(target).tequip.get(53)) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k4_dog_kojo['dog-107']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k4_dog_kojo['dog-108']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_dog_kojo['dog-109']({ TARGET: target_name });
        } else {
          await k4_dog_kojo['dog-110']();
        }
      }
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53)) {
        if (
          EraChara.get(target).talent.get(136) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_dog_kojo['dog-111']({ TARGET: target_name });
          EraChara.get(target).cflag.set(357, 5);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_dog_kojo['dog-112']({ TARGET: target_name });
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_dog_kojo['dog-113']({ TARGET: target_name });
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(357, 2);
        }
      }
      return 0;
    }
  }

  return 0;
}

/**
 * kojo_message_palamcng_4：参数变动触发的口上（FLAG:7 > 0 才达）。
 * 检查：口塞、失神、死斗场。P = PALAM:n + UP:n 的
 * 局部在每支内计算。
 */
async function kojo_message_palamcng_4() {
  const target = era_flag.target;

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(899)) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(55)) {
    return 0;
  }

  // 赋值 P = PALAM:3 + UP:3
  let P =
    (EraChara.get(target).param.get(3) || 0) +
    (EraChara.get(target).delta.get(3) || 0); // PALAM:3 + UP:3
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(221) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 50) {
        await k4_palamcng_kojo['palamcng-1']();
      } else {
        await k4_palamcng_kojo['palamcng-2']();
      }
    } else {
      if (era_flag.selectcom === 50) {
        await k4_palamcng_kojo['palamcng-3']();
      } else {
        await k4_palamcng_kojo['palamcng-4']();
      }
    }
    EraChara.get(target).cflag.set(221, 1);
  }

  // 赋值 P = PALAM:5 + UP:5
  P =
    (EraChara.get(target).param.get(5) || 0) +
    (EraChara.get(target).delta.get(5) || 0); // PALAM:5 + UP:5
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(222) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 51) {
        await k4_palamcng_kojo['palamcng-5']();
      } else {
        await k4_palamcng_kojo['palamcng-6']();
      }
    } else {
      if (era_flag.selectcom === 51) {
        await k4_palamcng_kojo['palamcng-7']();
      } else {
        await k4_palamcng_kojo['palamcng-8']();
      }
    }
    EraChara.get(target).cflag.set(222, 1);
  }

  // 赋值 P = PALAM:8 + UP:8
  P =
    (EraChara.get(target).param.get(8) || 0) +
    (EraChara.get(target).delta.get(8) || 0); // PALAM:8 + UP:8
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(223) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k4_palamcng_kojo['palamcng-9']();
    } else {
      await k4_palamcng_kojo['palamcng-10']();
    }
    EraChara.get(target).cflag.set(223, 1);
  }

  // 赋值 P = PALAM:10 + UP:10
  P =
    (EraChara.get(target).param.get(10) || 0) +
    (EraChara.get(target).delta.get(10) || 0); // PALAM:10 + UP:10
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(224) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k4_palamcng_kojo['palamcng-11']();
    } else {
      await k4_palamcng_kojo['palamcng-12']();
    }
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    EraChara.get(target).nowex.get(0) > 0 &&
    EraChara.get(target).cflag.get(225) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k4_palamcng_kojo['palamcng-13']();
    } else {
      await k4_palamcng_kojo['palamcng-14']();
    }
    EraChara.get(target).cflag.set(225, 1);
  }

  if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k4_palamcng_kojo['palamcng-15']();
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k4_palamcng_kojo['palamcng-16']();
    } else {
      await k4_palamcng_kojo['palamcng-17']();
    }
    EraChara.get(target).cflag.set(226, 1);
  }

  if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k4_palamcng_kojo['palamcng-18']();
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k4_palamcng_kojo['palamcng-19']();
    } else {
      await k4_palamcng_kojo['palamcng-20']();
    }
    EraChara.get(target).cflag.set(227, 1);
  }

  if (
    EraChara.get(target).nowex.get(3) > 0 &&
    EraChara.get(target).cflag.get(228) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k4_palamcng_kojo['palamcng-21']();
    } else {
      await k4_palamcng_kojo['palamcng-22']();
    }
    EraChara.get(target).cflag.set(228, 1);
  }

  // 赋值 A = UP:11 + UP:12
  const A =
    (EraChara.get(target).delta.get(11) || 0) +
    (EraChara.get(target).delta.get(12) || 0);
  if (era_tflag.get(3) === 1 && EraChara.get(target).cflag.get(229) === 0) {
    if (era_tflag.get(20) === 1) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (A < 500 || era_tflag.get(150) === 1)
      ) {
        await k4_palamcng_kojo['palamcng-23']();
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (A < 500 || era_tflag.get(150) === 1)
      ) {
        await k4_palamcng_kojo['palamcng-24']();
      } else {
        await k4_palamcng_kojo['palamcng-25']();
      }
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_palamcng_kojo['palamcng-26']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_palamcng_kojo['palamcng-27']();
      } else {
        await k4_palamcng_kojo['palamcng-28']();
      }
    }
    EraChara.get(target).cflag.set(229, 1);
  }
}

/**
 * kojo_message_markcng_4：刻印变动触发的口上。
 * 检查：口塞。TFLAG:22-24 与 21 为 3 时各支发声一次（CFLAG:297-300）。
 */
async function kojo_message_markcng_4() {
  const target = era_flag.target;

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(22) === 3 && EraChara.get(target).cflag.get(297) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k4_markcng_kojo['markcng-1']();
    } else {
      await k4_markcng_kojo['markcng-2']();
    }
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) === 3 && EraChara.get(target).cflag.get(298) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k4_markcng_kojo['markcng-3']();
    } else {
      await k4_markcng_kojo['markcng-4']();
    }
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) === 3 && EraChara.get(target).cflag.get(299) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k4_markcng_kojo['markcng-5']();
    } else {
      await k4_markcng_kojo['markcng-6']();
    }
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) === 3 && EraChara.get(target).cflag.get(300) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k4_markcng_kojo['markcng-7']();
    } else {
      await k4_markcng_kojo['markcng-8']();
    }
    EraChara.get(target).cflag.set(300, 1);
  }
}

/**
 * self_kojo_k4：调教后事件口上（TFLAG:13 分派）。
 * 1 自慰 / 2 百合 / 3 朝口交 / 4 调教后性交 / 5 夜袭 / 6 卖却 / 11 妊娠发觉 /
 * 12 生产 / 13 育儿室 / 14 亲离 / 999 死亡 / 998 寿命；末行 TFLAG:13 = 0。
 * 卖却分支的 PRINTFORMW 模板未填写（空串），保持空输出不补写。
 */
async function self_kojo_k4(ctx) {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%

  if (kojo_event.first_kiss_event === 1) {
    if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(261) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k4_self_kojo['self-1']();
      EraChara.get(target).cflag.set(261, 4);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k4_self_kojo['self-2']();
      EraChara.get(target).cflag.set(261, 3);
    } else if (
      EraChara.get(target).abl.get(31) >= 3 &&
      (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k4_self_kojo['self-3']();
      EraChara.get(target).cflag.set(261, 2);
    } else if (
      EraChara.get(target).cflag.get(261) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k4_self_kojo['self-4']();
      EraChara.get(target).cflag.set(261, 1);
    }
  }

  if (kojo_event.first_kiss_event === 2) {
    if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(262) < 5 || era_flag.kojo_switch === 2)
    ) {
      await k4_self_kojo['self-5']();
      EraChara.get(target).cflag.set(262, 5);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(262) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k4_self_kojo['self-6']();
      EraChara.get(target).cflag.set(262, 4);
    } else if (
      EraChara.get(target).abl.get(33) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k4_self_kojo['self-7']();
      EraChara.get(target).cflag.set(262, 3);
    } else if (
      EraChara.get(target).abl.get(22) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k4_self_kojo['self-8']();
      EraChara.get(target).cflag.set(262, 2);
    } else if (
      EraChara.get(target).cflag.get(262) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k4_self_kojo['self-9']();
      EraChara.get(target).cflag.set(262, 1);
    }
  }

  if (kojo_event.first_kiss_event === 3) {
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k4_self_kojo['self-10']({ TARGET: target_name });
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k4_self_kojo['self-11']({ TARGET: target_name });
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k4_self_kojo['self-12']();
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k4_self_kojo['self-13']();
      EraChara.get(target).cflag.set(263, 1);
    }
  }

  if (kojo_event.first_kiss_event === 4) {
    if (
      EraChara.get(target).abl.get(2) >= 4 &&
      (EraChara.get(target).cflag.get(264) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k4_self_kojo['self-14']();
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k4_self_kojo['self-15']();
      EraChara.get(target).cflag.set(264, 1);
    }
  }

  if (kojo_event.first_kiss_event === 5) {
    if (EraChara.get(target).cflag.get(265) < 1 || era_flag.kojo_switch === 2) {
      await k4_self_kojo['self-16']();
      EraChara.get(target).cflag.set(265, 1);
    }
  }

  if (kojo_event.first_kiss_event === 6) {
    if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).mark.get(3) < 3
    ) {
      await era.printAndWait('');
    } else if (EraChara.get(target).mark.get(3) === 3) {
      await era.printAndWait('');
    } else if (EraChara.get(target).talent.get(76)) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    await era.print('');
    if (EraChara.get(target).talent.get(122) !== 1) {
      await sell_maturo_k0(target, { price: ctx.sale_price || undefined }); // CALL SELL_MATURO_K0（源行 4305）
    }
  }

  if (kojo_event.first_kiss_event === 11) {
    if (EraChara.get(target).cflag.get(271) >= 1) {
      return 0;
    }

    if (EraChara.get(target).talent.get(9) === 1) {
      await era.printAndWait('');
    } else if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).cflag.get(102) === 1
    ) {
      await era.printAndWait('');
    } else if (EraChara.get(target).cflag.get(102) === 2) {
      await era.printAndWait('');
    } else if (EraChara.get(target).cflag.get(102) === 3) {
      await era.printAndWait('');
    } else if (EraChara.get(target).cflag.get(102) === 5) {
      await era.printAndWait('');
    } else if (EraChara.get(target).cflag.get(102) === 7) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(271, 1);
  }

  if (kojo_event.first_kiss_event === 12) {
    if (EraChara.get(target).cflag.get(272) >= 1) {
      return 0;
    }

    if (EraChara.get(target).talent.get(9) === 1) {
      await era.printAndWait('');
    } else if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).cflag.get(102) === 1
    ) {
      await era.printAndWait('');
    } else if (EraChara.get(target).cflag.get(102) === 2) {
      await era.printAndWait('');
    } else if (EraChara.get(target).cflag.get(102) === 3) {
      await era.printAndWait('');
    } else if (EraChara.get(target).cflag.get(102) === 5) {
      await era.printAndWait('');
    } else if (EraChara.get(target).cflag.get(102) === 7) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(272, 1);
  }

  if (kojo_event.first_kiss_event === 13) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      if (EraChara.get(target).talent.get(153)) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(154)) {
        await era.printAndWait('');
      }
    }
    EraChara.get(target).cflag.set(273, 1);
  }

  if (kojo_event.first_kiss_event === 14) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(274, 1);
  }

  if (kojo_event.first_kiss_event === 999) {
    if (EraChara.get(target).talent.get(85)) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  if (kojo_event.first_kiss_event === 998) {
    if (EraChara.get(target).talent.get(85)) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  kojo_event.first_kiss_event = 0;

  return 0;
}

/**
 * dungeon_ryouzyoku_k4：迷宫凌辱前的口上（H13 分派，TARGET = ARG）。
 * 处女/非处女 × 性格分档（冷漠/低姿态/反抗/胆怯/其他）。
 */
async function dungeon_ryouzyoku_k4() {
  const target = era_flag.target;

  if (EraChara.get(target).talent.get(0) === 1) {
    await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-8']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-4']();

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']();
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-3']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-5']();
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-6']();
    } else {
      await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-7']();
    }
  } else {
    if (!EraChara.get(target).talent.get(122)) {
      await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-9']();
    }

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-10']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-13']();

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-11']();
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-12']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-14']();
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-15']();
    } else {
      await k4_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-16']();
    }
  }

  return 0;
}

/**
 * dungeon_ryouzyoku_after_k4：迷宫凌辱后的口上（H13 分派）。
 * 处女/非处女 × 经验门槛（EXP:0/1/20/22 > 20）分档。
 */
async function dungeon_ryouzyoku_after_k4() {
  const target = era_flag.target;

  if (EraChara.get(target).talent.get(0) === 1) {
    await k4_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k4_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']();

      return 0;
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k4_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k4_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k4_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']();
    }
  } else {
    await k4_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-11']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k4_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']();

      return 0;
    }

    if (EraChara.get(target).exp.get(0) > 20) {
      await k4_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']();
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k4_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k4_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k4_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-10']();
    }
  }

  return 0;
}

/**
 * benki_koujo_k4：肉便器口上（benki_koujo_family 分派，TARGET = A）。
 * FLAG:62 行动 0-5 × FLAG:63 常识改写/素质分档。
 */
async function benki_koujo_k4(rand) {
  const a = era_flag.target; // A：benki_koujo_family 分派前置 TARGET = A
  const rand_n = rand ?? default_rand;

  if (era_flag.benki_behavior === 0) {
    if (era_flag.benki_common_sense === 1) {
      await k4_benki_kojo['benki-1']();
    } else if (EraChara.get(a).talent.get(76) === 1) {
      if (rand_n(2) === 0) {
        k4_benki_kojo['benki-2']();
        await k4_benki_kojo['benki-3']();
      } else {
        await k4_benki_kojo['benki-4']();
      }
    } else if (EraChara.get(a).talent.get(85)) {
      await k4_benki_kojo['benki-5']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k4_benki_kojo['benki-6']();
    } else {
      await k4_benki_kojo['benki-7']();
    }
  } else if (era_flag.benki_behavior === 1) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k4_benki_kojo['benki-8']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k4_benki_kojo['benki-9']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k4_benki_kojo['benki-10']();
    } else {
      await k4_benki_kojo['benki-11']();
    }
  } else if (era_flag.benki_behavior === 2) {
    if (era_flag.benki_common_sense === 1) {
      await k4_benki_kojo['benki-12']();
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await k4_benki_kojo['benki-13']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k4_benki_kojo['benki-14']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k4_benki_kojo['benki-15']();
    } else {
      await k4_benki_kojo['benki-16']();
    }
  } else if (era_flag.benki_behavior === 3) {
    if (era_flag.benki_common_sense === 1) {
      await k4_benki_kojo['benki-17']();
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await k4_benki_kojo['benki-18']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k4_benki_kojo['benki-19']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k4_benki_kojo['benki-20']();
    } else {
      await k4_benki_kojo['benki-21']();
    }
  } else if (era_flag.benki_behavior === 4) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k4_benki_kojo['benki-22']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k4_benki_kojo['benki-23']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k4_benki_kojo['benki-24']();
    } else {
      await k4_benki_kojo['benki-25']();
    }
  } else if (era_flag.benki_behavior === 5) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k4_benki_kojo['benki-26']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k4_benki_kojo['benki-27']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k4_benki_kojo['benki-28']();
    } else {
      await k4_benki_kojo['benki-29']();
    }
  }

  return 0;
}

/**
 * dungeon_victory_k4：战斗胜利口上（dungeon_victory_family 分派，TARGET = A）。
 * 决め台词 + 性格分档 + 残血判定（BASE:A:0/1 对 MAXBASE < 50%）。
 */
async function dungeon_victory_k4(ctx, rand) {
  const target = ctx.target;
  const a = ctx.target; // A：dungeon_victory_family 分派前置 TARGET = A
  const rand_n = rand ?? default_rand;

  await k4_dungeon_victory_kojo['dungeon-victory-11']();

  if (
    EraChara.get(target).talent.get(21) === 1 ||
    EraChara.get(target).talent.get(22) === 1
  ) {
    await k4_dungeon_victory_kojo['dungeon-victory-1']();

    return 0;
  } else if (
    EraChara.get(target).talent.get(11) === 1 ||
    EraChara.get(target).talent.get(12) === 1 ||
    EraChara.get(target).talent.get(15) === 1 ||
    EraChara.get(target).talent.get(30) === 1 ||
    EraChara.get(target).talent.get(34) === 1
  ) {
    if (rand_n(3) === 0) {
      await k4_dungeon_victory_kojo['dungeon-victory-2']();
    } else if (rand_n(2) === 0) {
      await k4_dungeon_victory_kojo['dungeon-victory-3']();
    } else {
      await k4_dungeon_victory_kojo['dungeon-victory-4']();
    }
  } else if (
    EraChara.get(target).talent.get(10) === 1 ||
    EraChara.get(target).talent.get(26) === 1
  ) {
    await k4_dungeon_victory_kojo['dungeon-victory-5']();

    return 0;
  } else {
    if (rand_n(3) === 0) {
      await k4_dungeon_victory_kojo['dungeon-victory-6']();
    } else if (rand_n(2) === 0) {
      await k4_dungeon_victory_kojo['dungeon-victory-7']();
    } else {
      await k4_dungeon_victory_kojo['dungeon-victory-8']();
    }
  }

  if (
    (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) < 50 ||
    (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
  ) {
    await k4_dungeon_victory_kojo['dungeon-victory-9']();
  } else {
    await k4_dungeon_victory_kojo['dungeon-victory-10']();
  }

  return 0;
}

/**
 * dungeon_attack_k4：战斗攻击口上（dungeon_attack_family 分派，TARGET = A）。
 * CFLAG:1 == 2（侵攻中）与其余（迎击中）各按性格分档。
 */
async function dungeon_attack_k4(ctx, rand) {
  const target = ctx.target;
  const rand_n = rand ?? default_rand;

  if (EraChara.get(target).cflag.get(1) === 2) {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k4_dungeon_attack_kojo['dungeon-attack-1']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k4_dungeon_attack_kojo['dungeon-attack-2']();
      } else if (rand_n(2) === 0) {
        await k4_dungeon_attack_kojo['dungeon-attack-3']();
      } else {
        await k4_dungeon_attack_kojo['dungeon-attack-4']();
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k4_dungeon_attack_kojo['dungeon-attack-5']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k4_dungeon_attack_kojo['dungeon-attack-6']();
      } else if (rand_n(2) === 0) {
        await k4_dungeon_attack_kojo['dungeon-attack-7']();
      } else {
        await k4_dungeon_attack_kojo['dungeon-attack-8']();
      }
    }
  } else {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k4_dungeon_attack_kojo['dungeon-attack-9']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k4_dungeon_attack_kojo['dungeon-attack-10']();
      } else if (rand_n(2) === 0) {
        await k4_dungeon_attack_kojo['dungeon-attack-11']();
      } else {
        await k4_dungeon_attack_kojo['dungeon-attack-12']();
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k4_dungeon_attack_kojo['dungeon-attack-13']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k4_dungeon_attack_kojo['dungeon-attack-14']();
      } else if (rand_n(2) === 0) {
        await k4_dungeon_attack_kojo['dungeon-attack-15']();
      } else {
        await k4_dungeon_attack_kojo['dungeon-attack-16']();
      }
    }
  }

  return 0;
}

/**
 * colosseum_kojo_4：死斗场专用口上（头部检查 TEQUIP:55 岔入）。
 * SELECTCOM 55/56/31/5/21/27/51 各支（助手调教/巨魔 TFLAG:400 == 206 分档）。
 */
async function colosseum_kojo_4() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const assi_name = chara_name(era_flag.assi); // %SAVESTR:ASSI%
  const master_name = chara_name(0); // %NAME:MASTER%
  const assi = era_flag.assi;
  // 死斗场 SC31/21/27 三处同型的武器名：TALENT:ASSI:121/122 有则「阴茎」，
  // 否则持假阳具时补「假阳具」，两段都不出时为空串。
  // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写
  const assi_has_penis =
    EraChara.get(assi).talent.get(121) === 1 ||
    EraChara.get(assi).talent.get(122) === 1;
  const assi_has_toy = (era_item.dildo.count || 0) === 1;

  if (era_flag.selectcom === 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await k4_colosseum_kojo['colosseum-1']({ TARGET: target_name });
    } else {
      await k4_colosseum_kojo['colosseum-2']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k4_colosseum_kojo['colosseum-3']({
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
      } else {
        await k4_colosseum_kojo['colosseum-4']({ TARGET: target_name });
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k4_colosseum_kojo['colosseum-5']({
          ASSISTANT: assi_name,
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k4_colosseum_kojo['colosseum-6']({ TARGET: target_name });
      }
    }
    return 0;
  }

  if (era_flag.selectcom === 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k4_colosseum_kojo['colosseum-7']();
      // 同一行输出：无后缀 PRINTFORM/PRINT 连续
      // 不换行，末行 PRINTFORMW 才收行。两条 SIF 互斥——条件提到
      // 语句外当取值（assi_has_penis/assi_has_toy），文本留在输出语句里
      await era.printAndWait(
        `${assi_name}把` +
          (assi_has_penis ? '阴茎' : assi_has_toy ? '假阳具' : '') +
          `粗暴地塞入${target_name}的嘴里，露出了心满意足的神情……`,
      );
    } else {
      await k4_colosseum_kojo['colosseum-8']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k4_colosseum_kojo['colosseum-9']({
        ASSISTANT: assi_name,
        TARGET: target_name,
      });
    } else {
      await k4_colosseum_kojo['colosseum-10']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k4_colosseum_kojo['colosseum-11']();
      // 同组的一整行
      await era.printAndWait(
        `${assi_name}听到悲鸣，更加兴奋了，继续用` +
          (assi_has_penis ? '阴茎' : assi_has_toy ? '假阳具' : '') +
          `毫不留情地蹂躏着${target_name}的私处……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k4_colosseum_kojo['colosseum-12']({ TARGET: target_name });
    } else {
      await k4_colosseum_kojo['colosseum-13']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k4_colosseum_kojo['colosseum-14']();
      // 同组的一整行
      await era.printAndWait(
        `${assi_name}听到悲鸣，更加兴奋了，继续用` +
          (assi_has_penis ? '阴茎' : assi_has_toy ? '假阳具' : '') +
          `毫不留情地蹂躏着${target_name}的肛门……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k4_colosseum_kojo['colosseum-15']({ TARGET: target_name });
    } else {
      await k4_colosseum_kojo['colosseum-16']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 51) {
    await k4_colosseum_kojo['colosseum-17']();
    return 0;
  }

  return 0;
}

/**
 * ntr_koujo_k4：NTR 口上（ntr_koujo_family 分派，P 由调用方传入）。
 * P == 1-7/20 各支（处女丧失/处女肛交/兽奸秀/V 交/VA 乱交/公厕/狂王处理/
 * NTR 公开出产。P 按 从全局单字母变量改为显式形参。
 */
async function ntr_koujo_k4(p) {
  const target = era_flag.target;

  if (EraChara.get(target).cflag.get(650) === 0) {
    EraChara.get(target).cflag.set(650, 1);
  }

  if (p === 1) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k4_ntr_kojo['ntr-1']();
    } else {
      await k4_ntr_kojo['ntr-2']();
    }
    EraChara.get(target).cflag.set(651, 1);
  } else if (p === 2) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k4_ntr_kojo['ntr-3']();
    } else {
      await k4_ntr_kojo['ntr-4']();
    }
    EraChara.get(target).cflag.set(652, 1);
  } else if (p === 3) {
    if (EraChara.get(target).talent.get(136)) {
      await k4_ntr_kojo['ntr-5']();
    } else if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k4_ntr_kojo['ntr-6']();
    } else {
      await k4_ntr_kojo['ntr-7']();
    }
    EraChara.get(target).cflag.set(653, 1);
  } else if (p === 4) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k4_ntr_kojo['ntr-8']();
    } else {
      await k4_ntr_kojo['ntr-9']();
    }
    EraChara.get(target).cflag.set(654, 1);
  } else if (p === 5) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k4_ntr_kojo['ntr-10']();
    } else {
      await k4_ntr_kojo['ntr-11']();
    }
    EraChara.get(target).cflag.set(655, 1);
  } else if (p === 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k4_ntr_kojo['ntr-12']();
    } else {
      await k4_ntr_kojo['ntr-13']();
    }
    EraChara.get(target).cflag.set(656, 1);
  } else if (p === 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k4_ntr_kojo['ntr-14']();
    } else {
      await k4_ntr_kojo['ntr-15']();
    }
    EraChara.get(target).cflag.set(657, 1);
  } else if (p === 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      if (EraChara.get(target).cflag.get(102) === 1) {
        await k4_ntr_kojo['ntr-16']();
      } else {
        await k4_ntr_kojo['ntr-17']();
      }
    } else {
      await k4_ntr_kojo['ntr-18']();
    }
  }
  return 0;
}

/**
 * exucution_koujo_k4：处刑口上（处分方式编号分派；7 记忆消除分支模板未填写，输出空行）。
 */
async function exucution_koujo_k4(event_no) {
  if (event_no === 4) {
    await k4_execution_kojo['execution-1']();
  } else if (event_no === 5) {
    await k4_execution_kojo['execution-2']();
  } else if (event_no === 6) {
    await k4_execution_kojo['execution-3']();
  } else if (event_no === 7) {
    await era.printAndWait('');
  }
}

/**
 * museum_koujo_k4：博物馆口上（展品编号分派；3/4 有台词，其余分支模板未填写，各输出空行）。
 */
async function museum_koujo_k4(event_no) {
  if (event_no === 0) {
    await era.printAndWait('');
  } else if (event_no === 1) {
    await era.printAndWait('');
  } else if (event_no === 2) {
    await era.printAndWait('');
  } else if (event_no === 3) {
    await k4_museum_kojo['museum-1']();
  } else if (event_no === 4) {
    await k4_museum_kojo['museum-2']();
  } else if (event_no === 5) {
    await era.printAndWait('');
  } else if (event_no === 6) {
    await era.printAndWait('');
  } else if (event_no === 7) {
    await era.printAndWait('');
  } else if (event_no === 8) {
    await era.printAndWait('');
  } else if (event_no === 9) {
    await era.printAndWait('');
  }
}

/**
 * banishment_koujo_k4：追放口上（处分号分派；0 追放有台词，其余分支模板未填写，各输出空行）。
 */
async function banishment_koujo_k4(event_no) {
  if (event_no === 0) {
    await k4_banishment_kojo['banishment-1']();
  } else if (event_no === 1) {
    await era.printAndWait('');
  } else if (event_no === 2) {
    await era.printAndWait('');
  } else if (event_no === 3) {
    await era.printAndWait('');
  } else if (event_no === 4) {
    await era.printAndWait('');
  }
}

/**
 * public_exucution_koujo_k4：公开处刑口上（处分号分派；2 魂粉碎模板未填写，输出空行）。
 */
async function public_exucution_koujo_k4(event_no) {
  if (event_no === 0) {
    await k4_public_execution_kojo['public-execution-1']();
  } else if (event_no === 1) {
    await k4_public_execution_kojo['public-execution-2']();
  } else if (event_no === 2) {
    await era.printAndWait('');
  }
}

/**
 * grotesque_koujo_k4：猎奇处刑口上（处分方式分派；全部分支模板未填写，各输出空行）。
 */
async function grotesque_koujo_k4(event_no) {
  if (event_no === 0) {
    await era.printAndWait('');
  } else if (event_no === 1) {
    await era.printAndWait('');
  } else if (event_no === 2) {
    await era.printAndWait('');
  } else if (event_no === 3) {
    await era.printAndWait('');
  } else if (event_no === 4) {
    await era.printAndWait('');
  } else if (event_no === 5) {
    await era.printAndWait('');
  } else if (event_no === 6) {
    await era.printAndWait('');
  }
}

/**
 * enterenemy_koujo_k4：迷宫攻略开始口上（enterenemy_koujo_family 分派，
 * TARGET = A。按性格分档。
 */
async function enterenemy_koujo_k4(ctx) {
  const a = ctx.target; // A：enterenemy_koujo_family 分派前置 TARGET = A

  if (
    EraChara.get(a).talent.get(21) === 1 ||
    EraChara.get(a).talent.get(22) === 1
  ) {
    await k4_enterenemy_kojo['enterenemy-1']();
  } else if (
    EraChara.get(a).talent.get(11) === 1 ||
    EraChara.get(a).talent.get(12) === 1 ||
    EraChara.get(a).talent.get(15) === 1 ||
    EraChara.get(a).talent.get(30) === 1 ||
    EraChara.get(a).talent.get(34) === 1
  ) {
    await k4_enterenemy_kojo['enterenemy-2']();
  } else if (
    EraChara.get(a).talent.get(10) === 1 ||
    EraChara.get(a).talent.get(26) === 1
  ) {
    await k4_enterenemy_kojo['enterenemy-3']();
  } else {
    await k4_enterenemy_kojo['enterenemy-4']();
  }
}

/**
 * gohoubi_request_koujo_k4：迎击时的奖赏要求口上（TARGET = A）。
 * CFLAG:504 0-9 分档。1/2/3 档共用一句兽奸台词，仅 504==1 的兽名为
 * 「狗」；504==2/3 的兽名分支本就不可达（选择变量从未赋值），已删除，
 * 两档落空串。
 */
async function gohoubi_request_koujo_k4(cid) {
  const a = cid; // A：gohoubi_request_koujo_family 分派前置 TARGET = A

  if (EraChara.get(a).cflag.get(504) === 0) {
    await k4_gohoubi_request_kojo['gohoubi-request-1']();
  } else if (
    EraChara.get(a).cflag.get(504) === 1 ||
    EraChara.get(a).cflag.get(504) === 2 ||
    EraChara.get(a).cflag.get(504) === 3
  ) {
    // 一整行结构：条件提到语句外当取值、文本留在输出语句里
    // 兽名仅 504==1 有词（狗），504==2/3 落空串
    const beast_word = EraChara.get(a).cflag.get(504) === 1 ? '狗' : '';
    await era.printAndWait(`「拜托了…让我和` + beast_word + `交配吧……！」`);
  } else if (EraChara.get(a).cflag.get(504) === 4) {
    await k4_gohoubi_request_kojo['gohoubi-request-2']();
  } else if (EraChara.get(a).cflag.get(504) === 5) {
    await k4_gohoubi_request_kojo['gohoubi-request-3']();
  } else if (EraChara.get(a).cflag.get(504) === 6) {
    await k4_gohoubi_request_kojo['gohoubi-request-4']();
  } else if (EraChara.get(a).cflag.get(504) === 7) {
    await k4_gohoubi_request_kojo['gohoubi-request-5']();
  } else if (EraChara.get(a).cflag.get(504) === 8) {
    await k4_gohoubi_request_kojo['gohoubi-request-6']();
  } else if (EraChara.get(a).cflag.get(504) === 9) {
    await k4_gohoubi_request_kojo['gohoubi-request-7']();
  }
}

/**
 * gohoubi_after_koujo_k4：迎击成功后的奖赏口上（TARGET = A）。
 * TFLAG:18 0/1/2 分档；2 内再按 CFLAG:504 0-9 分档。504==5 的 ABL:2 vs
 * ABL:3 两分支同文（模板只写了一条台词，玩家不可区分）；504==9 两分支按
 * ABL 大小分用膣/肛措辞，判定有效。
 */
async function gohoubi_after_koujo_k4(cid, choice) {
  void choice;
  const a = cid; // A：gohoubi_after_koujo_family 分派前置 TARGET = A

  if (era_tflag.get(18) === 0) {
    await k4_gohoubi_after_kojo['gohoubi-after-1']();
  } else if (era_tflag.get(18) === 1) {
    await k4_gohoubi_after_kojo['gohoubi-after-2']();
  } else if (era_tflag.get(18) === 2) {
    if (EraChara.get(a).cflag.get(504) === 0) {
      await k4_gohoubi_after_kojo['gohoubi-after-3']();
    } else if (EraChara.get(a).cflag.get(504) === 1) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k4_gohoubi_after_kojo['gohoubi-after-4']();
      } else {
        await k4_gohoubi_after_kojo['gohoubi-after-5']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 2) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k4_gohoubi_after_kojo['gohoubi-after-6']();
      } else {
        await k4_gohoubi_after_kojo['gohoubi-after-7']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 3) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k4_gohoubi_after_kojo['gohoubi-after-8']();
      } else {
        await k4_gohoubi_after_kojo['gohoubi-after-9']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 4) {
      await k4_gohoubi_after_kojo['gohoubi-after-10']();
    } else if (EraChara.get(a).cflag.get(504) === 5) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k4_gohoubi_after_kojo['gohoubi-after-11']();
      } else {
        await k4_gohoubi_after_kojo['gohoubi-after-12']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 6) {
      await k4_gohoubi_after_kojo['gohoubi-after-13']();
    } else if (EraChara.get(a).cflag.get(504) === 7) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k4_gohoubi_after_kojo['gohoubi-after-14']();
      } else {
        await k4_gohoubi_after_kojo['gohoubi-after-15']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 8) {
      await k4_gohoubi_after_kojo['gohoubi-after-16']();
    } else if (EraChara.get(a).cflag.get(504) === 9) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k4_gohoubi_after_kojo['gohoubi-after-17']();
      } else {
        await k4_gohoubi_after_kojo['gohoubi-after-18']();
      }
    } else {
      // CFLAG:504 超出 0–9 时无台词槽，不输出
    }
  }
}

/**
 * osioski_koujo_k4：迎击失败后的惩罚口上（TARGET = A）。
 * TFLAG:18 0-9 分档（受虐/露出/淫乱等素质分档）。
 */
async function osioski_koujo_k4(cid, choice) {
  void choice;
  const a = cid; // A：osioski_koujo_family 分派前置 TARGET = A

  if (era_tflag.get(18) === 0) {
    await k4_osioski_kojo['osioski-1']();
  } else if (era_tflag.get(18) === 1) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k4_osioski_kojo['osioski-2']();
    } else {
      await k4_osioski_kojo['osioski-3']();
    }
  } else if (era_tflag.get(18) === 2) {
    if (EraChara.get(a).abl.get(17) >= 4) {
      await k4_osioski_kojo['osioski-4']();
    } else {
      await k4_osioski_kojo['osioski-5']();
    }
  } else if (era_tflag.get(18) === 3) {
    if (EraChara.get(a).abl.get(17) >= 6) {
      await k4_osioski_kojo['osioski-6']();
    } else {
      await k4_osioski_kojo['osioski-7']();
    }
  } else if (era_tflag.get(18) === 4) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k4_osioski_kojo['osioski-8']();
    } else {
      await k4_osioski_kojo['osioski-9']();
    }
  } else if (era_tflag.get(18) === 5) {
    if (
      EraChara.get(a).talent.get(88) === 1 ||
      EraChara.get(a).talent.get(76) === 1
    ) {
      await k4_osioski_kojo['osioski-10']();
    } else {
      await k4_osioski_kojo['osioski-11']();
    }
  } else if (era_tflag.get(18) === 6) {
    await k4_osioski_kojo['osioski-12']();
  } else if (era_tflag.get(18) === 7) {
    await k4_osioski_kojo['osioski-13']();
  } else if (era_tflag.get(18) === 8) {
    await k4_osioski_kojo['osioski-14']();
  } else if (era_tflag.get(18) === 9) {
    await k4_osioski_kojo['osioski-15']();
  }
}

/**
 * gobi_koujo_k4：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 4 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg_0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k4(arg_0, rand) {
  return gobi_text(4, arg_0, rand);
}

/**
 * K4 冷徹的口上子类（口上基类的第一个子类）。
 *
 * == 头部检查为什么在这儿 ==
 *
 * 五道检查（口塞 / 失神 / 兽奸 / 触手 / 死斗场，顺序照 K4 模板）从
 * kojo_message_com_4 挪到这里：基类的模板方法（kojo_message_com）先跑它、
 * 通过后再进 select_com，顺序与原来一致，只是不再由每个入口各写一遍。
 * 两道岔路（兽奸 → dog_kojo、死斗场 → colosseum_kojo）走同类的钩子，子类
 * 也能像继承类那样按需替换。
 *
 * == 钩子为什么是转交 ==
 *
 * 每行的目标都是本文件顶层的口上本体（6,000 行的逐字台词）。本票只改结构，
 * 不动台词（迁 .kojo 时整体替换），所以钩子只负责「这个性格在
 * 这个时机实现了什么」——没覆盖的钩子落到基类的默认实现（不输出）。
 *
 * == 指令口上为什么拆成方法 ==
 *
 * 原巨型 `kojo_message_com_4` 的函数体按 SELECTCOM 拆成 `com_<编号>` 方法：
 * 方法里只留原来 `if (era_flag.selectcom === N) { ... }` 的内部语句，分派由
 * `select_com` 一行转交工厂的 `run_select_com`。同一编号的 TEQUIP
 * 有/无两条链按原顺序合进同一个方法。
 */
class KojoK4 extends KojoBase {
  /** 五道头部检查：口塞 → 失神 → 兽奸（岔去专用口上）→ 触手 → 死斗场（岔去专用口上） */
  async header_checks() {
    const target = era_flag.target;

    if (EraChara.get(target).tequip.get(45) && era_flag.selectcom !== 45) {
      return false;
    }

    if (era_tflag.get(899)) {
      return false;
    }

    if (EraChara.get(target).tequip.get(89)) {
      await this.dog_kojo();
      return false;
    }

    if (EraChara.get(target).tequip.get(90)) {
      return false;
    }

    if (EraChara.get(target).tequip.get(55)) {
      await this.colosseum_kojo();
      return false;
    }

    return true;
  }

  /**
   * 指令分支体：按 SELECTCOM 从工厂反查 com_<编号> 方法。
   * 没有对应方法的指令静默返回 0，与拆分前没有命中分支一致。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<number>} 0（调用方不读）
   */
  async select_com(rand) {
    return run_select_com(this, rand);
  }

  async kojo_message_palamcng() {
    return kojo_message_palamcng_4();
  }

  async kojo_message_markcng() {
    return kojo_message_markcng_4();
  }

  async self_kojo(...args) {
    return self_kojo_k4(...args);
  }

  /** 兽奸专用（头部检查 TEQUIP:89 岔入） */
  async dog_kojo(rand) {
    return dog_kojo_4(rand);
  }

  /** 死斗场专用（头部检查 TEQUIP:55 岔入） */
  async colosseum_kojo() {
    return colosseum_kojo_4();
  }

  async benki_koujo(rand) {
    return benki_koujo_k4(rand);
  }

  async dungeon_victory(ctx, rand) {
    return dungeon_victory_k4(ctx, rand);
  }

  async dungeon_attack(ctx, rand) {
    return dungeon_attack_k4(ctx, rand);
  }

  async dungeon_ryouzyoku() {
    return dungeon_ryouzyoku_k4();
  }

  async dungeon_ryouzyoku_after() {
    return dungeon_ryouzyoku_after_k4();
  }

  async ntr_koujo(rand, p) {
    return ntr_koujo_k4(p);
  }

  async exucution_koujo(event_no) {
    return exucution_koujo_k4(event_no);
  }

  async museum_koujo(event_no) {
    return museum_koujo_k4(event_no);
  }

  async banishment_koujo(event_no) {
    return banishment_koujo_k4(event_no);
  }

  async public_exucution_koujo(event_no) {
    return public_exucution_koujo_k4(event_no);
  }

  async grotesque_koujo(event_no) {
    return grotesque_koujo_k4(event_no);
  }

  async enterenemy_koujo(ctx) {
    return enterenemy_koujo_k4(ctx);
  }

  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k4(...args);
  }

  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k4(...args);
  }

  async osioski_koujo(...args) {
    return osioski_koujo_k4(...args);
  }

  async gobi_koujo(arg_0, rand) {
    return gobi_koujo_k4(arg_0, rand);
  }

  /**
   * EVENTTRAIN：调教开始时的口上（由工厂按性格编号分发一次
   * 不再每个性格各注册一份处理器。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<number>} 0（调用方不读）
   */
  async event_train(rand) {
    return handle_train(rand);
  }

  /** EVENTEND：调教结束时的口上（分发同 event_train） */
  async event_end(rand) {
    return handle_end(rand);
  }

  // ===== 指令口上：一个 COM 一个方法（由工厂按枚举反查）=====

  /** COM 0：爱抚 */
  async com_0(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k4_com_kojo['com-0-1']();
      } else {
        await k4_com_kojo['com-0-2']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-0-3']();
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-0-4']();
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-0-5']();
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-0-6']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-0-7']();
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k4_com_kojo['com-1-1']();
      } else {
        await k4_com_kojo['com-1-2']();
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-1-3']();
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-1-4']();
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-1-5']();
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-1-6']();
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { target, palam, delta } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(303) === 0) {
      await k4_com_kojo['com-2-1']();
      EraChara.get(target).cflag.set(303, 1);
      return 0;
    } else {
      // 赋值 P = PALAM:3 + UP:3
      const P = palam(3) + delta(3);

      if (
        EraChara.get(target).talent.get(76) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-2-2']();
        EraChara.get(target).cflag.set(303, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-2-3']();
        EraChara.get(target).cflag.set(303, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-2-4']();
        EraChara.get(target).cflag.set(303, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-2-5']();
        EraChara.get(target).cflag.set(303, 4);
      } else if (
        P >= PALAMLV[2] &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-2-6']();
        EraChara.get(target).cflag.set(303, 3);
      } else if (
        EraChara.get(target).cflag.get(223) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-2-7']();
        EraChara.get(target).cflag.set(303, 2);
      }
      return 0;
    }
  }

  /** COM 3：自慰 */
  async com_3(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(304) === 0) {
      await k4_com_kojo['com-3-1']();
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-3-2']();
        EraChara.get(target).cflag.set(304, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k4_com_kojo['com-3-3']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-3-4']();
        } else {
          await k4_com_kojo['com-3-5']();
        }
        EraChara.get(target).cflag.set(304, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-3-6']();
        } else {
          await k4_com_kojo['com-3-7']();
        }
        EraChara.get(target).cflag.set(304, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-3-8']();
        EraChara.get(target).cflag.set(304, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k4_com_kojo['com-3-9']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-3-10']();
        } else {
          await k4_com_kojo['com-3-11']();
        }
        EraChara.get(target).cflag.set(304, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-3-12']();
        } else {
          await k4_com_kojo['com-3-13']();
        }
        EraChara.get(target).cflag.set(304, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(31) >= 1 &&
        (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-3-14']();
        } else {
          await k4_com_kojo['com-3-15']();
        }
        EraChara.get(target).cflag.set(304, 3);
      } else if (
        EraChara.get(target).cflag.get(304) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-3-16']();
        } else {
          await k4_com_kojo['com-3-17']();
        }
        EraChara.get(target).cflag.set(304, 2);
      }
      return 0;
    }
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(306) === 0) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-5-1']();
      } else {
        await k4_com_kojo['com-5-2']();
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-5-3']();
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-5-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-5-5']();
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-5-6']();
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  /** COM 6：接吻 */
  async com_6(rand) {
    const { target } = bind_ctx(rand);
    if (
      EraChara.get(target).cflag.get(307) === 0 &&
      kojo_event.first_kiss_event
    ) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        era_flag.assiplay === 0 &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        await k4_com_kojo['com-6-1']();
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        era_flag.assiplay === 0 &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        await k4_com_kojo['com-6-2']();
      } else {
        await k4_com_kojo['com-6-3']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-6-4']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-6-5']();
      } else {
        await k4_com_kojo['com-6-6']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-6-7']();
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-6-8']();
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-6-9']();
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-6-10']();
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  /** COM 7：自己扒开 */
  async com_7(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(308) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-7-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-7-2']();
      } else {
        await k4_com_kojo['com-7-3']();
      }
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-7-4']();
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-7-5']();
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-7-6']();
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-7-7']();
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  /** COM 8：插入手指 */
  async com_8(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(309) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-8-1']();
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k4_com_kojo['com-8-2']();
      } else {
        await k4_com_kojo['com-8-3']();
      }
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-8-4']();
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-8-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-8-6']();
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-8-7']();
        EraChara.get(target).cflag.set(309, 2);
      }
      return 0;
    }
  }

  /** COM 9：舔肛 */
  async com_9(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(310) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-9-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-9-2']();
      } else {
        await k4_com_kojo['com-9-3']();
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-9-4']();
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-9-5']();
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-9-6']();
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-9-7']();
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  /** COM 10：振动宝石 */
  async com_10(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(311) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-10-1']();
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k4_com_kojo['com-10-2']();
      } else {
        await k4_com_kojo['com-10-3']();
      }
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-10-4']();
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-10-5']();
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-10-6']();
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-10-7']();
        EraChara.get(target).cflag.set(311, 2);
      }
      return 0;
    }
  }

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(11)) {
      if (EraChara.get(target).cflag.get(312) === 0) {
        if (EraChara.get(target).talent.get(0) === 1) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k4_com_kojo['com-11-1']();
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k4_com_kojo['com-11-2']();
          } else {
            await k4_com_kojo['com-11-3']();
          }
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k4_com_kojo['com-11-4']();
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k4_com_kojo['com-11-5']();
          } else {
            await k4_com_kojo['com-11-6']();
          }
        }
        EraChara.get(target).cflag.set(312, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-11-7']();
          EraChara.get(target).cflag.set(312, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-11-8']();
          EraChara.get(target).cflag.set(312, 4);
        } else if (
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-11-9']();
          EraChara.get(target).cflag.set(312, 3);
        } else if (
          EraChara.get(target).cflag.get(312) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k4_com_kojo['com-11-10']();
          EraChara.get(target).cflag.set(312, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(11) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(372) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-11-11']();
        EraChara.get(target).cflag.set(372, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-11-12']();
        EraChara.get(target).cflag.set(372, 2);
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-11-13']();
        EraChara.get(target).cflag.set(372, 1);
      }
      return 0;
    }
  }

  /** COM 12：振动杖 */
  async com_12(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(313) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-12-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-12-2']();
      } else {
        await k4_com_kojo['com-12-3']();
      }
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-12-4']();
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-12-5']();
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-12-6']();
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-12-7']();
        EraChara.get(target).cflag.set(313, 2);
      }
      return 0;
    }
  }

  /** COM 13：肛门虫 */
  async com_13(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(13)) {
      if (EraChara.get(target).cflag.get(314) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-13-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-13-2']();
        } else {
          await k4_com_kojo['com-13-3']();
        }
        EraChara.get(target).cflag.set(314, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-13-4']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-13-5']();
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-13-6']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-13-7']();
          EraChara.get(target).cflag.set(314, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-13-8']();
          EraChara.get(target).cflag.set(314, 3);
        } else if (
          EraChara.get(target).cflag.get(314) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k4_com_kojo['com-13-9']();
          EraChara.get(target).cflag.set(314, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(13) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-13-10']();
        EraChara.get(target).cflag.set(374, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-13-11']();
        EraChara.get(target).cflag.set(374, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-13-12']();
        EraChara.get(target).cflag.set(374, 2);
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-13-13']();
        EraChara.get(target).cflag.set(374, 1);
      }
      return 0;
    }
  }

  /** COM 14：阴蒂夹 */
  async com_14(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(14)) {
      if (EraChara.get(target).cflag.get(315) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-14-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-14-2']();
        } else {
          await k4_com_kojo['com-14-3']();
        }
        EraChara.get(target).cflag.set(315, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-14-4']();
          EraChara.get(target).cflag.set(315, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-14-5']();
          EraChara.get(target).cflag.set(315, 3);
        } else if (
          EraChara.get(target).cflag.get(315) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k4_com_kojo['com-14-6']();
          EraChara.get(target).cflag.set(315, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(14) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(375) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-14-7']();
        EraChara.get(target).cflag.set(375, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(375) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-14-8']();
        EraChara.get(target).cflag.set(375, 2);
      } else if (
        EraChara.get(target).cflag.get(375) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-14-9']();
        EraChara.get(target).cflag.set(375, 1);
      }
      return 0;
    }
  }

  /** COM 15：乳头夹 */
  async com_15(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(15)) {
      if (EraChara.get(target).cflag.get(316) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-15-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-15-2']();
        } else {
          await k4_com_kojo['com-15-3']();
        }
        EraChara.get(target).cflag.set(316, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-15-4']();
          EraChara.get(target).cflag.set(316, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-15-5']();
          EraChara.get(target).cflag.set(316, 3);
        } else if (
          EraChara.get(target).cflag.get(316) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k4_com_kojo['com-15-6']();
          EraChara.get(target).cflag.set(316, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(15) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(376) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-15-7']();
        EraChara.get(target).cflag.set(376, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(376) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-15-8']();
        EraChara.get(target).cflag.set(376, 2);
      } else if (
        EraChara.get(target).cflag.get(376) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-15-9']();
        EraChara.get(target).cflag.set(376, 1);
      }
      return 0;
    }
  }

  /** COM 16：榨乳器 */
  async com_16(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(16)) {
      if (EraChara.get(target).cflag.get(317) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-16-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-16-2']();
        } else {
          await k4_com_kojo['com-16-3']();
        }
        EraChara.get(target).cflag.set(317, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-16-4']();
          EraChara.get(target).cflag.set(317, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-16-5']();
          EraChara.get(target).cflag.set(317, 3);
        } else if (
          EraChara.get(target).cflag.get(317) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k4_com_kojo['com-16-6']();
          EraChara.get(target).cflag.set(317, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(16) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(377) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-16-7']();
        EraChara.get(target).cflag.set(377, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(377) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-16-8']();
        EraChara.get(target).cflag.set(377, 2);
      } else if (
        EraChara.get(target).cflag.get(377) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-16-9']();
        EraChara.get(target).cflag.set(377, 1);
      }
      return 0;
    }
  }

  /** COM 19：肛珠 */
  async com_19(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(19)) {
      if (EraChara.get(target).cflag.get(320) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-19-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-19-2']();
        } else {
          await k4_com_kojo['com-19-3']();
        }
        EraChara.get(target).cflag.set(320, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-19-4']();
          EraChara.get(target).cflag.set(320, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-19-5']();
          EraChara.get(target).cflag.set(320, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-19-6']();
          EraChara.get(target).cflag.set(320, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-19-7']();
          EraChara.get(target).cflag.set(320, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-19-8']();
          EraChara.get(target).cflag.set(320, 3);
        } else if (
          EraChara.get(target).cflag.get(320) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k4_com_kojo['com-19-9']();
          EraChara.get(target).cflag.set(320, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(19) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-19-10']();
        EraChara.get(target).cflag.set(379, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-19-11']();
        EraChara.get(target).cflag.set(379, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-19-12']();
        EraChara.get(target).cflag.set(379, 2);
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-19-13']();
        EraChara.get(target).cflag.set(379, 1);
      }
      return 0;
    }
  }

  /** COM 20：正常位 */
  async com_20(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(321) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-20-1']();
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await k4_com_kojo['com-20-2']();
        } else {
          await k4_com_kojo['com-20-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-20-4']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-20-5']();
        } else {
          await k4_com_kojo['com-20-6']();
        }
      }
      EraChara.get(target).cflag.set(321, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-20-7']();
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k4_com_kojo['com-20-8']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-20-9']();
        } else {
          await k4_com_kojo['com-20-10']();
        }
        await k4_com_kojo['com-20-11']();
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-20-12']();
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-20-13']();
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-20-14']();
        EraChara.get(target).cflag.set(321, 2);
      }
      return 0;
    }
  }

  /** COM 21：背后位 */
  async com_21(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-21-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-21-2']();
        } else {
          await k4_com_kojo['com-21-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-21-4']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-21-5']();
        } else {
          await k4_com_kojo['com-21-6']();
        }
      }
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else if (EraChara.get(target).talent.get(153)) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k4_com_kojo['com-21-7']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-21-8']();
        } else {
          await k4_com_kojo['com-21-9']();
        }
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k4_com_kojo['com-21-10']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-21-11']();
        } else {
          await k4_com_kojo['com-21-12']();
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-21-13']();
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-21-14']();
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-21-15']();

        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k4_com_kojo['com-21-16']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-21-17']();
        } else {
          await k4_com_kojo['com-21-18']();
        }
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k4_com_kojo['com-21-19']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-21-20']();
        } else {
          await k4_com_kojo['com-21-21']();
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-21-22']();
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-21-23']();
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-21-24']();

        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  /** COM 22：对面座位 */
  async com_22(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(323) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-22-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-22-2']();
        } else {
          await k4_com_kojo['com-22-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-22-4']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-22-5']();
        } else {
          await k4_com_kojo['com-22-6']();
        }
      }
      EraChara.get(target).cflag.set(323, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k4_com_kojo['com-22-7']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-22-8']();
        } else {
          await k4_com_kojo['com-22-9']();
        }
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k4_com_kojo['com-22-10']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-22-11']();
        } else {
          await k4_com_kojo['com-22-12']();
        }
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-22-13']();
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-22-14']();
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-22-15']();
        EraChara.get(target).cflag.set(323, 2);
      }
      return 0;
    }
  }

  /** COM 23：背面座位 */
  async com_23(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(324) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-23-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-23-2']();
        } else {
          await k4_com_kojo['com-23-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-23-4']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-23-5']();
        } else {
          await k4_com_kojo['com-23-6']();
        }
      }
      EraChara.get(target).cflag.set(324, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k4_com_kojo['com-23-7']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-23-8']();
        } else {
          await k4_com_kojo['com-23-9']();
        }
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k4_com_kojo['com-23-10']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-23-11']();
        } else {
          await k4_com_kojo['com-23-12']();
        }
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-23-13']();
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-23-14']();
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-23-15']();
        EraChara.get(target).cflag.set(324, 2);
      }
      return 0;
    }
  }

  /** COM 26：正常位肛交 */
  async com_26(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(327) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-26-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-26-2']();
      } else {
        await k4_com_kojo['com-26-3']();
      }
      EraChara.get(target).cflag.set(327, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k4_com_kojo['com-26-4']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-26-5']();
        } else {
          await k4_com_kojo['com-26-6']();
        }
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-26-7']();
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-26-8']();
        } else {
          await k4_com_kojo['com-26-9']();
        }
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-26-10']();
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-26-11']();
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-26-12']();
        EraChara.get(target).cflag.set(327, 2);
      }
      return 0;
    }
  }

  /** COM 27：背后位肛交 */
  async com_27(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(328) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-27-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-27-2']();
      } else {
        await k4_com_kojo['com-27-3']();
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-27-4']();
        } else {
          await k4_com_kojo['com-27-5']();
        }
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-27-6']();
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-27-7']();
        } else {
          await k4_com_kojo['com-27-8']();
        }
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-27-9']();
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-27-10']();
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-27-11']();
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  /** COM 28：对面座位肛交 */
  async com_28(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(329) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-28-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-28-2']();
      } else {
        await k4_com_kojo['com-28-3']();
      }
      EraChara.get(target).cflag.set(329, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k4_com_kojo['com-28-4']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-28-5']();
        } else {
          await k4_com_kojo['com-28-6']();
        }
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-28-7']();
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-28-8']();
        } else {
          await k4_com_kojo['com-28-9']();
        }
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-28-10']();
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-28-11']();
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-28-12']();
        EraChara.get(target).cflag.set(329, 2);
      }
      return 0;
    }
  }

  /** COM 29：背面座位肛交 */
  async com_29(rand) {
    const { rand_n, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(330) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-29-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-29-2']();
      } else {
        await k4_com_kojo['com-29-3']();
      }
      EraChara.get(target).cflag.set(330, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-29-4']();
        } else {
          await k4_com_kojo['com-29-5']();
        }
        EraChara.get(target).cflag.set(330, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-29-6']();
        EraChara.get(target).cflag.set(330, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-29-7']();
        } else {
          await k4_com_kojo['com-29-8']();
        }
        EraChara.get(target).cflag.set(330, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-29-9']();
        EraChara.get(target).cflag.set(330, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-29-10']();
        EraChara.get(target).cflag.set(330, 3);
      } else if (
        EraChara.get(target).cflag.get(330) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-29-11']();
        EraChara.get(target).cflag.set(330, 2);
      }
      return 0;
    }
  }

  /** COM 30：手淫 */
  async com_30(rand) {
    const { rand_n, target, player } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(331) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-30-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-30-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k4_com_kojo['com-30-3']();
      } else {
        await k4_com_kojo['com-30-4']();
      }
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(player).talent.get(318) === 1) {
          await k4_com_kojo['com-30-5']();
        } else if (EraChara.get(player).talent.get(318) === 2) {
          await k4_com_kojo['com-30-6']();
        } else if (EraChara.get(player).talent.get(318) === 3) {
          await k4_com_kojo['com-30-7']();
        } else if (EraChara.get(player).talent.get(318) === 4) {
          await k4_com_kojo['com-30-8']();
        }
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-30-9']();
        } else {
          await k4_com_kojo['com-30-10']();
        }
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(player).talent.get(318) === 1) {
          await k4_com_kojo['com-30-11']();
        } else if (EraChara.get(player).talent.get(318) === 2) {
          await k4_com_kojo['com-30-12']();
        } else if (EraChara.get(player).talent.get(318) === 3) {
          await k4_com_kojo['com-30-13']();
        } else if (EraChara.get(player).talent.get(318) === 4) {
          await k4_com_kojo['com-30-14']();
        }
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-30-15']();
        } else {
          await k4_com_kojo['com-30-16']();
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-30-17']();
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-30-18']();
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-30-19']();
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-31-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-31-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k4_com_kojo['com-31-3']();
      } else {
        await k4_com_kojo['com-31-4']();
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-31-5']();
        k4_com_kojo['com-31-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-31-7']();
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-31-8']();
        k4_com_kojo['com-31-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-31-10']();
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-31-11']();
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  /** COM 32：乳交 */
  async com_32(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(333) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-32-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-32-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k4_com_kojo['com-32-3']();
      } else {
        await k4_com_kojo['com-32-4']();
      }
      EraChara.get(target).cflag.set(333, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-32-5']();
        } else {
          await k4_com_kojo['com-32-6']();
        }
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-32-7']();
        EraChara.get(target).cflag.set(333, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-32-8']();
        } else {
          await k4_com_kojo['com-32-9']();
        }
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-32-10']();
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-32-11']();
        EraChara.get(target).cflag.set(333, 2);
      }
      return 0;
    }
  }

  /** COM 33：股间性交 */
  async com_33(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(334) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-33-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-33-2']();
      } else {
        await k4_com_kojo['com-33-3']();
      }
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-33-4']();
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-33-5']();
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-33-6']();
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-33-7']();
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-33-8']();
        EraChara.get(target).cflag.set(334, 2);
      }
      return 0;
    }
  }

  /** COM 34：骑乘位 */
  async com_34(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(335) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-34-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-34-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k4_com_kojo['com-34-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-34-4']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-34-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k4_com_kojo['com-34-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k4_com_kojo['com-34-7']();
        } else if (rand_n(3) === 0) {
          await k4_com_kojo['com-34-8']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-34-9']();
        } else {
          await k4_com_kojo['com-34-10']();
        }
        await k4_com_kojo['com-34-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          k4_com_kojo['com-34-12']();
        } else if (rand_n(3) === 0) {
          await k4_com_kojo['com-34-13']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-34-14']();
        } else {
          await k4_com_kojo['com-34-15']();
        }
        await k4_com_kojo['com-34-16']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k4_com_kojo['com-34-17']();
        } else if (rand_n(3) === 0) {
          await k4_com_kojo['com-34-18']();
        } else if (rand_n(2) === 0) {
          await k4_com_kojo['com-34-19']();
        } else {
          await k4_com_kojo['com-34-20']();
        }
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
      ) {
        k4_com_kojo['com-34-21']({ TARGET: target_name, PLAYER: player_name });
        await k4_com_kojo['com-34-22']();
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-34-23']();
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  /** COM 35：全身擦洗 */
  async com_35(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(336) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k4_com_kojo['com-35-1']();
      } else {
        await k4_com_kojo['com-35-2']();
      }
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-35-3']();
        EraChara.get(target).cflag.set(336, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-35-4']();
        EraChara.get(target).cflag.set(336, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-35-5']();
        EraChara.get(target).cflag.set(336, 3);
      } else if (
        EraChara.get(target).cflag.get(336) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-35-6']();
        EraChara.get(target).cflag.set(336, 2);
      }
      return 0;
    }
  }

  /** COM 36：骑乘位肛交 */
  async com_36(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(337) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-36-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-36-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k4_com_kojo['com-36-3']();
      }
      EraChara.get(target).cflag.set(337, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-36-4']();
        } else {
          await k4_com_kojo['com-36-5']();
        }
        await k4_com_kojo['com-36-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(337, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-36-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k4_com_kojo['com-36-8']();
        } else {
          await k4_com_kojo['com-36-9']();
        }
        await k4_com_kojo['com-36-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-36-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-36-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-36-13']();
        EraChara.get(target).cflag.set(337, 2);
      }
      return 0;
    }
  }

  /** COM 37：肛门侍奉 */
  async com_37(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(338) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k4_com_kojo['com-37-1']();
      } else {
        await k4_com_kojo['com-37-2']();
      }
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-37-3']();
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        k4_com_kojo['com-37-4']();
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-37-5']();
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-37-6']();
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(341) === 0) {
      await k4_com_kojo['com-40-1']();
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-40-2']({ TARGET: target_name });
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-40-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(341, 4);
        return 0;
      } else if (
        EraChara.get(target).mark.get(0) === 3 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-40-4']();
        EraChara.get(target).cflag.set(341, 3);
        return 0;
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 &&
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-40-5']();
        EraChara.get(target).cflag.set(341, 2);
      }
      return 0;
    }
  }

  /** COM 41：鞭 */
  async com_41(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(342) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-41-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-41-2']();
      } else {
        await k4_com_kojo['com-41-3']();
      }
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-41-4']();
        EraChara.get(target).cflag.set(342, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-41-5']();
        EraChara.get(target).cflag.set(342, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-41-6']();
        EraChara.get(target).cflag.set(342, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-41-7']();
        EraChara.get(target).cflag.set(342, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-41-8']();
        EraChara.get(target).cflag.set(342, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-41-9']();
        EraChara.get(target).cflag.set(342, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-41-10']();
        EraChara.get(target).cflag.set(342, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-41-11']();
        EraChara.get(target).cflag.set(342, 2);
      }
      return 0;
    }
  }

  /** COM 42：针 */
  async com_42(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(343) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-42-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-42-2']();
      } else {
        await k4_com_kojo['com-42-3']();
      }
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-42-4']();
        EraChara.get(target).cflag.set(343, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-42-5']();
        EraChara.get(target).cflag.set(343, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-42-6']();
        EraChara.get(target).cflag.set(343, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-42-7']();
        EraChara.get(target).cflag.set(343, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-42-8']();
        EraChara.get(target).cflag.set(343, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-42-9']();
        EraChara.get(target).cflag.set(343, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-42-10']();
        EraChara.get(target).cflag.set(343, 3);
      } else if (
        EraChara.get(target).cflag.get(343) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-42-11']();
        EraChara.get(target).cflag.set(343, 2);
      }
      return 0;
    }
  }

  /** COM 43：眼罩 */
  async com_43(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(43)) {
      if (EraChara.get(target).cflag.get(344) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-43-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-43-2']();
        } else {
          await k4_com_kojo['com-43-3']();
        }
        EraChara.get(target).cflag.set(344, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-43-4']();
          EraChara.get(target).cflag.set(344, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-43-5']();
          EraChara.get(target).cflag.set(344, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-43-6']();
          EraChara.get(target).cflag.set(344, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-43-7']();
          EraChara.get(target).cflag.set(344, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-43-8']();
          EraChara.get(target).cflag.set(344, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-43-9']();
          EraChara.get(target).cflag.set(344, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-43-10']();
          EraChara.get(target).cflag.set(344, 3);
        } else if (
          EraChara.get(target).cflag.get(344) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k4_com_kojo['com-43-11']();
          EraChara.get(target).cflag.set(344, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(43) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(380) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-43-12']();
        EraChara.get(target).cflag.set(380, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(380) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-43-13']();
        EraChara.get(target).cflag.set(380, 2);
      } else if (
        EraChara.get(target).cflag.get(380) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-43-14']();
        EraChara.get(target).cflag.set(380, 1);
      }
      return 0;
    }
  }

  /** COM 44：绳子 */
  async com_44(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(44)) {
      if (EraChara.get(target).cflag.get(345) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-44-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-44-2']();
        } else {
          await k4_com_kojo['com-44-3']();
        }
        EraChara.get(target).cflag.set(345, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-44-4']();
          EraChara.get(target).cflag.set(345, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-44-5']();
          EraChara.get(target).cflag.set(345, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-44-6']();
          EraChara.get(target).cflag.set(345, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-44-7']();
          EraChara.get(target).cflag.set(345, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-44-8']();
          EraChara.get(target).cflag.set(345, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-44-9']();
          EraChara.get(target).cflag.set(345, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-44-10']();
          EraChara.get(target).cflag.set(345, 3);
        } else if (
          EraChara.get(target).cflag.get(345) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k4_com_kojo['com-44-11']();
          EraChara.get(target).cflag.set(345, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(44) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-44-12']();
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-44-13']();
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-44-14']();
        EraChara.get(target).cflag.set(385, 1);
      }
      return 0;
    }
  }

  /** COM 45：口塞 */
  async com_45(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(45)) {
      if (EraChara.get(target).cflag.get(346) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-45-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-45-2']();
        } else {
          await k4_com_kojo['com-45-3']();
        }
        EraChara.get(target).cflag.set(346, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-45-4']();
          EraChara.get(target).cflag.set(346, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-45-5']();
          EraChara.get(target).cflag.set(346, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-45-6']();
          EraChara.get(target).cflag.set(346, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-45-7']();
          EraChara.get(target).cflag.set(346, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-45-8']();
          EraChara.get(target).cflag.set(346, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-45-9']();
          EraChara.get(target).cflag.set(346, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-45-10']();
          EraChara.get(target).cflag.set(346, 3);
        } else if (
          EraChara.get(target).cflag.get(346) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k4_com_kojo['com-45-11']();
          EraChara.get(target).cflag.set(346, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(45) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(386) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-45-12']();
        EraChara.get(target).cflag.set(386, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-45-13']();
        EraChara.get(target).cflag.set(386, 2);
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-45-14']();
        EraChara.get(target).cflag.set(386, 1);
      }
      return 0;
    }
  }

  /** COM 46：灌肠+肛塞 */
  async com_46(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(46)) {
      if (EraChara.get(target).cflag.get(347) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-46-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-46-2']();
        } else {
          await k4_com_kojo['com-46-3']();
        }
        EraChara.get(target).cflag.set(347, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-46-4']();
          EraChara.get(target).cflag.set(347, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-46-5']();
          EraChara.get(target).cflag.set(347, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-46-6']();
          EraChara.get(target).cflag.set(347, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-46-7']();
          EraChara.get(target).cflag.set(347, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-46-8']();
          EraChara.get(target).cflag.set(347, 3);
        } else if (
          EraChara.get(target).cflag.get(347) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k4_com_kojo['com-46-9']();
          EraChara.get(target).cflag.set(347, 2);
        }
        return 0;
      }
    }
  }

  /** COM 55：放置ＰＬＡＹ */
  async com_55(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(356) === 0) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k4_com_kojo['com-55-1']();
      } else {
        await k4_com_kojo['com-55-2']();
      }
      EraChara.get(target).cflag.set(356, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-55-3']();
        EraChara.get(target).cflag.set(356, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-55-4']();
        EraChara.get(target).cflag.set(356, 3);
      } else if (
        EraChara.get(target).cflag.get(356) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-55-5']();
        EraChara.get(target).cflag.set(356, 2);
      }
      return 0;
    }
  }

  /** COM 56：交谈 */
  async com_56(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(357) === 0) {
      if (EraChara.get(target).tequip.get(53)) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-56-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-56-2']({ TARGET: target_name });
        } else {
          await k4_com_kojo['com-56-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k4_com_kojo['com-56-4']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k4_com_kojo['com-56-5']();
        } else {
          await k4_com_kojo['com-56-6']();
        }
      }
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53)) {
        if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-56-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-56-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k4_com_kojo['com-56-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(357, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-56-10']();
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k4_com_kojo['com-56-11']({ TARGET: target_name });
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k4_com_kojo['com-56-12']();
          EraChara.get(target).cflag.set(357, 2);
        }
      }
      return 0;
    }
  }

  /** COM 80：强制口交 */
  async com_80(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(381) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k4_com_kojo['com-80-1']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k4_com_kojo['com-80-2']();
      } else {
        await k4_com_kojo['com-80-3']();
      }
      EraChara.get(target).cflag.set(381, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(381) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-80-4']();
        EraChara.get(target).cflag.set(381, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(381) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-80-5']();
        EraChara.get(target).cflag.set(381, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(381) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k4_com_kojo['com-80-6']();
        EraChara.get(target).cflag.set(381, 3);
      } else if (
        EraChara.get(target).cflag.get(381) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k4_com_kojo['com-80-7']();
        EraChara.get(target).cflag.set(381, 2);
      }
      return 0;
    }
  }
}

/**
 * 兼容导出：口上测试直调本函数驱动头部检查与指令分支。
 * 与工厂入口同一条路径：基类模板方法 → header_checks → select_com。
 * 适配器不是口上本体——指令口上的接线由工厂的 run_select_com 完成。
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @returns {Promise<number>} 0（调用方不读）
 */
const kojo_message_com_4 = async (rand) => new KojoK4(4).kojo_message_com(rand);

// 模块装载即登记口上类（这是本模块唯一的启动副作用：分发按键查工厂
// 事件接线在 kojo-system.js 一处完成。
register_kojo(4, KojoK4);

module.exports = {
  KojoK4,
  kojo_message_com_4,
  dog_kojo_4,
  kojo_message_palamcng_4,
  kojo_message_markcng_4,
  self_kojo_k4,
  dungeon_ryouzyoku_k4,
  dungeon_ryouzyoku_after_k4,
  benki_koujo_k4,
  dungeon_victory_k4,
  dungeon_attack_k4,
  colosseum_kojo_4,
  ntr_koujo_k4,
  exucution_koujo_k4,
  museum_koujo_k4,
  banishment_koujo_k4,
  public_exucution_koujo_k4,
  grotesque_koujo_k4,
  enterenemy_koujo_k4,
  gohoubi_request_koujo_k4,
  gohoubi_after_koujo_k4,
  osioski_koujo_k4,
  gobi_koujo_k4,
};
