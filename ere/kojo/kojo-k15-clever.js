/* eslint-disable no-irregular-whitespace, no-dupe-else-if */
/**
 * @file 伶俐性格口上 K15：EVENTTRAIN 主体 + 指令口上
 *       「口上存在标志」一档已删除——分发按 `get_kojo_num` 的编号查工厂。
 *
 * == 头部检查（K15 与模板七条不同，逐文件不同） ==
 *
 * kojo_message_com_15 的检查（实测）：
 *   1. TEQUIP:45 && SELECTCOM != 45（口塞）→ 跳过；
 *   2. TFLAG:899（失神）→ 跳过；
 *   3. TEQUIP:89（兽奸）→ 岔去本文件真身 DOG_KOJO_15；
 *   4. TEQUIP:55（死斗场）→ 岔去本文件真身 COLOSSEUM_KOJO_15。
 * ASSI/ASSIPLAY 整行注释、无 TALENT:9、无 TEQUIP:90。
 *
 * == 指令口上 ==
 *
 * 指令口上不再是一个按 SELECTCOM 逐段 if 的巨型函数：每个指令一个
 * `com_<编号>` 方法，由工厂的 `run_select_com` 按训练指令枚举
 * （`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND`）反查；上面四道检查搬进
 * `header_checks`，共用读取面由 `bind_ctx(rand)` 提供。模块导出的
 * `kojo_message_com_15` 是薄壳，走基类模板方法（头部检查 → 指令方法）。
 *
 * SELL_MATURO_K0 成熟出售真身已 接通。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const era_item = require('#/era-utils/era-item');
const { piercing_state } = require('#/system/train/piercing-state');
const { sell_maturo_k0 } = require('#/system/stronghold/sell-maturo-k0');
const era_flag = require('#/era-utils/era-flag');
const { self_call } = require('#/kojo/kojo-text');
const { gobi_text } = require('#/data/gobi-koujo-const');
const kojo_event = require('#/utils/self-kojo-event');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { PALAMLV } = require('#/data/palam-level-const');
const { KojoBase } = require('#/kojo/kojo-base');
const { register_kojo, run_select_com } = require('#/kojo/kojo-factory');
const k15_event_train_kojo = require('#/kojo/kojo-k15-clever/event-train.kojo');
const k15_event_end_kojo = require('#/kojo/kojo-k15-clever/event-end.kojo');
const k15_dog_kojo = require('#/kojo/kojo-k15-clever/dog.kojo');
const k15_colosseum_kojo = require('#/kojo/kojo-k15-clever/colosseum.kojo');
const k15_palamcng_kojo = require('#/kojo/kojo-k15-clever/palamcng.kojo');
const k15_markcng_kojo = require('#/kojo/kojo-k15-clever/markcng.kojo');
const k15_self_kojo = require('#/kojo/kojo-k15-clever/self.kojo');
const k15_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k15-clever/dungeon-ryouzyoku.kojo');
const k15_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k15-clever/dungeon-ryouzyoku-after.kojo');
const k15_dungeon_victory_kojo = require('#/kojo/kojo-k15-clever/dungeon-victory.kojo');
const k15_dungeon_attack_kojo = require('#/kojo/kojo-k15-clever/dungeon-attack.kojo');
const k15_enterenemy_kojo = require('#/kojo/kojo-k15-clever/enterenemy.kojo');
const k15_gohoubi_request_kojo = require('#/kojo/kojo-k15-clever/gohoubi-request.kojo');
const k15_gohoubi_after_kojo = require('#/kojo/kojo-k15-clever/gohoubi-after.kojo');
const k15_osioki_kojo = require('#/kojo/kojo-k15-clever/osioki.kojo');
const k15_com_kojo = require('#/kojo/kojo-k15-clever/com.kojo');

/**
 * k15_kojo2：调教开始口上的二回目以降（助手无口上时）。
 * 按「反抗刻印Lv3 → 屈服刻印Lv0/1/2/3 → 淫乱 → 爱慕」取首个命中。
 * PRINTDATAL / RAND:2 走 Math.random（与 K4 相同，事件链无 rand 形参）。
 */
async function k15_kojo2() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  const rand_n = default_rand;
  const kojo_on = era_flag.kojo_switch;

  if (EraChara.get(target).mark.get(3) === 3 && kojo_on === 2) {
    era.drawLine();
    await k15_event_train_kojo['repeat-1']({ TARGET: target_name });
    return 1;
  } else if (EraChara.get(target).mark.get(2) === 0 && kojo_on === 2) {
    era.drawLine();
    await era.print(
      [
        '「可以劳驾尊贵的魔王大人优雅且安静地滚开吗？」',
        '「也许，换一只猴子来代替您来调教，效果会更好呢？」',
      ][rand_n(2)],
    ); // PRINTDATAL
    await k15_event_train_kojo['repeat-2']({ TARGET: target_name });
    return 1;
  } else if (EraChara.get(target).mark.get(2) === 1 && kojo_on === 2) {
    era.drawLine();
    await k15_event_train_kojo['repeat-3']({ TARGET: target_name });
    return 1;
  } else if (EraChara.get(target).mark.get(2) === 2 && kojo_on === 2) {
    era.drawLine();
    await k15_event_train_kojo['repeat-4']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0 &&
    kojo_on === 2
  ) {
    era.drawLine();
    await k15_event_train_kojo['repeat-5']({ TARGET: target_name, SELF: sc() });
    return 1;
  } else if (EraChara.get(target).talent.get(76) === 1 && kojo_on === 2) {
    era.drawLine();
    if (rand_n(2)) {
      // IF RAND:2（非 0 走本分支）

      await k15_event_train_kojo['repeat-6']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else {
      await k15_event_train_kojo['repeat-7']({
        TARGET: target_name,
        SELF: sc(),
      });
    }
    return 1;
  } else if (EraChara.get(target).talent.get(85) === 1 && kojo_on === 2) {
    era.drawLine();
    if (rand_n(2)) {
      await k15_event_train_kojo['repeat-8']();
    } else {
      await k15_event_train_kojo['repeat-9']();
    }
    await k15_event_train_kojo['repeat-10']({ TARGET: target_name });
    return 1;
  }
  return 0;
}

/**
 * EVENTTRAIN NORMAL 档：调教开始时的口上。
 *
 * 检查：FLAG:7 <= 0 跳过、TALENT:175 != 1 跳过；此后按

 * CFLAG:201 状态机推进：初调教（0，含暗器 TINPUT）→ NTR 再捕获
 * （>=1 && CFLAG:650 == 1）→ 屈服刻印Lv1/2/3（各一次）→ 淫乱 → 爱慕
 * → 崩坏 → 助手无 → K15_KOJO2。
 */
async function handle_train() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%

  if ((era_flag.kojo_switch || 0) <= 0) {
    return 0;
  }

  if (EraChara.get(target).cflag.get(201) === 0) {
    era.drawLine();
    if (
      !(
        EraChara.get(target).talent.get(314) === 9 ||
        EraChara.get(target).talent.get(319) === 9 ||
        EraChara.get(target).talent.get(319) === 8
      )
    ) {
      await k15_event_train_kojo['event-train-1']();
      // 两项 → 按钮：正文不写编号与键盘提示（引擎按 showAcc 拼编号），
      // 选项文字的绿色改由按钮自身的颜色承载
      era.printButton('不闪不避', 1, { color: '#98fa69' });
      era.printButton('偏头闪躲', 2, { color: '#98fa69' });
      const result0 = await era.input(); // TINPUT 1000, 1（限时由引擎侧省略，默认值测试以预置输入覆盖）
      if (result0 === 2) {
        await k15_event_train_kojo['event-train-2']({ TARGET: target_name });
        EraChara.get(target).jewel.set(
          4,
          EraChara.get(target).jewel.get(4) + 50,
        ); // JUEL:4 += 50
      } else if (result0 === 1) {
        await k15_event_train_kojo['event-train-3']({ TARGET: target_name });
      }
      await k15_event_train_kojo['event-train-4']();
      await era.printAndWait('');
      await k15_event_train_kojo['event-train-5']({ TARGET: target_name });
    }
    await era.print('');
    await k15_event_train_kojo['event-train-6']({ SELF: sc() });
    if (
      !(
        EraChara.get(target).talent.get(10) ||
        EraChara.get(target).talent.get(17)
      )
    ) {
      await k15_event_train_kojo['event-train-7']({ TARGET: target_name });
    } else {
      await k15_event_train_kojo['event-train-8']({ TARGET: target_name });
    }
    await k15_event_train_kojo['event-train-9']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 1); // CFLAG:201 = 1
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) >= 1 &&
    EraChara.get(target).cflag.get(650) === 1
  ) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      era.drawLine();
      await k15_event_train_kojo['event-train-10']({ SELF: sc() });
      EraChara.get(target).cflag.set(650, 0);
    } else {
      era.drawLine();
      await k15_event_train_kojo['event-train-11']({ SELF: sc() });
      EraChara.get(target).cflag.set(650, 0);
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) === 1
  ) {
    era.drawLine();
    await k15_event_train_kojo['event-train-12']({
      TARGET: target_name,
      SELF: sc(),
    });
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) === 2
  ) {
    era.drawLine();
    await k15_event_train_kojo['event-train-13']({
      TARGET: target_name,
      SELF: sc(),
    });
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k15_event_train_kojo['event-train-14']({
      TARGET: target_name,
      SELF: sc(),
    });
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k15_event_train_kojo['event-train-15']({
      TARGET: target_name,
      SELF: sc(),
    });
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) === 1
  ) {
    era.drawLine();
    await k15_event_train_kojo['event-train-16']();
    if (EraChara.get(target).talent.get(122)) {
      await k15_event_train_kojo['event-train-17']({ TARGET: target_name });
    } else {
      await k15_event_train_kojo['event-train-18']({ TARGET: target_name });
    }
    await k15_event_train_kojo['event-train-19']({
      TARGET: target_name,
      SELF: sc(),
    });
    EraChara.get(target).cflag.set(201, 6);
    return 1;
  } else if (
    EraChara.get(target).talent.get(9) === 1 &&
    EraChara.get(target).cflag.get(201) < 9
  ) {
    era.drawLine();
    await k15_event_train_kojo['event-train-20']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 9);
    return 1;
  } else if (era_flag.assi < 0) {
    await k15_kojo2();
  } else {
    await k15_kojo2();
  }
}

/**
 * EVENTEND NORMAL 档：调教结束时的口上。死亡跳过，随后按
 * 反抗刻印 Lv3、屈服刻印 Lv1 以下/2/3、淫乱/爱慕（各含体力高低分档）
 * 取首个命中。PRINTDATAL 走 Math.random。
 */
async function handle_end() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  const rand_n = default_rand;

  if ((era_flag.kojo_switch || 0) <= 0) {
    return 0;
  }
  if (EraChara.get(target).base.get(0) <= 0) {
    return 0;
  }

  if (
    EraChara.get(target).mark.get(3) === 3 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k15_event_end_kojo['event-end-1']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k15_event_end_kojo['event-end-2']();
    if (EraChara.get(target).talent.get(317) === 4) {
      await k15_event_end_kojo['event-end-3']({ SELF: sc() });
    }
    await k15_event_end_kojo['event-end-4']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k15_event_end_kojo['event-end-5']();
    if (EraChara.get(target).talent.get(317) === 4) {
      await k15_event_end_kojo['event-end-6']({ SELF: sc() });
    }
    await k15_event_end_kojo['event-end-7']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k15_event_end_kojo['event-end-8']();
    if (EraChara.get(target).talent.get(317) === 4) {
      await k15_event_end_kojo['event-end-9']({ SELF: sc() });
    }
    await k15_event_end_kojo['event-end-10']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();
    await k15_event_end_kojo['event-end-11']({
      TARGET: target_name,
      SELF: sc(),
    });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    era.drawLine();
    await era.print(
      [
        `「呼……只有魔王大人能把${sc()}弄成这样乱七八糟的样子呢~」`,
        `「嗯啊…啊…嗯…真不愧是魔王大人，${sc()}被调教到腰都软了呢~」`,
      ][rand_n(2)],
    ); // PRINTDATAL
    await k15_event_end_kojo['event-end-12']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();
    await k15_event_end_kojo['event-end-13']({
      TARGET: target_name,
      SELF: sc(),
    });
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    era.drawLine();
    await era.print(
      [
        `「唔…好想就这样一直和您合而为一啊…！」`,
        `「${sc()}这体力真是不行，不知您觉得还满意吗？」`,
      ][rand_n(2)],
    ); // PRINTDATAL
    await k15_event_end_kojo['event-end-14']({ TARGET: target_name });
    return 1;
  }
  return 0;
}

/**
 * dog_kojo_15：兽奸 PLAY 专用口上（TEQUIP:89 时由
 * kojo_message_com_15 头部检查岔入。
 *
 * @param {(n: number) => number} [rand] RAND:N 随机源
 * @returns {Promise<number>} 0
 */
async function dog_kojo_15(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%

  if (era_flag.selectcom === 0) {
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k15_dog_kojo['dog-1']({ TARGET: target_name });
      } else {
        await k15_dog_kojo['dog-2']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(301, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (!era_flag.assiplay) {
          await k15_dog_kojo['dog-5']({ SELF: sc() });
        }
        await k15_dog_kojo['dog-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-7']();
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-8']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-9']();
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 1) {
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k15_dog_kojo['dog-10']({ TARGET: target_name });
      } else {
        await k15_dog_kojo['dog-11']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-12']();
        EraChara.get(target).cflag.set(302, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-13']();
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-14']();
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-15']();
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_dog_kojo['dog-16']();
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 5) {
    if (EraChara.get(target).cflag.get(306) === 0) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k15_dog_kojo['dog-17']();
      } else {
        await k15_dog_kojo['dog-18']();
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-19']();
        EraChara.get(target).cflag.set(306, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-20']();
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-21']({ SELF: sc() });
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-22']();
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_dog_kojo['dog-23']();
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
        await k15_dog_kojo['dog-24']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k15_dog_kojo['dog-25']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k15_dog_kojo['dog-26']({ TARGET: target_name, SELF: sc() });
      } else {
        await k15_dog_kojo['dog-27']({ TARGET: target_name, SELF: sc() });
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k15_dog_kojo['dog-28']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k15_dog_kojo['dog-29']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k15_dog_kojo['dog-30']({ TARGET: target_name, SELF: sc() });
      } else {
        await k15_dog_kojo['dog-31']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-32']({ TARGET: target_name });
        EraChara.get(target).cflag.set(307, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-33']({ TARGET: target_name });
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-34']({ TARGET: target_name });
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-35']();
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_dog_kojo['dog-36']();
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 9) {
    if (EraChara.get(target).cflag.get(310) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k15_dog_kojo['dog-37']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k15_dog_kojo['dog-38']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k15_dog_kojo['dog-39']();
      } else {
        await k15_dog_kojo['dog-40']();
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-41']();
        EraChara.get(target).cflag.set(310, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-42']();
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-43']();
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-44']();
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_dog_kojo['dog-45']();
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 21) {
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k15_dog_kojo['dog-46']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k15_dog_kojo['dog-47']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k15_dog_kojo['dog-48']({ TARGET: target_name, SELF: sc() });
        } else {
          await k15_dog_kojo['dog-49']({ TARGET: target_name });
        }
      } else {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k15_dog_kojo['dog-50']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k15_dog_kojo['dog-51']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k15_dog_kojo['dog-52']({ TARGET: target_name });
        } else {
          await k15_dog_kojo['dog-53']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「好想受精♡……啊啊……请……请灌满…精液吧…啊啊……嗯啊啊～♡」`,
            `「嗯啊啊～狗狗大人的肉棒！…全都进来了♡…啊啊……嗯啊啊～♡」`,
            `「是的！是的！${sc()}就是最喜欢被狗交配的母狗♡…啊啊……嗯啊啊～♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_dog_kojo['dog-54']({ TARGET: target_name });
        EraChara.get(target).cflag.set(322, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「嗯嗯～啊啊……狗狗的…进的好深呢♡♡…啊啊……嗯啊啊～♡」`,
            `「嗯啊啊～好烫啊……狗狗的肉棒♡……啊啊……嗯啊啊～♡」`,
            `「啊啊～好……好舒服～♡…狗狗好厉害啊…嗯啊……嗯啊啊～♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_dog_kojo['dog-55']({ TARGET: target_name });
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「嗯嗯…啊…不…不可以射在里面……啊啊……嗯啊啊……」`,
            `「嗯啊啊…好烫…狗狗的肉棒…不…不……啊啊……嗯啊啊……」`,
            `「啊啊…太……太深了…狗狗…不…不可以…嗯…啊啊……」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_dog_kojo['dog-56']({ TARGET: target_name });
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-57']({ TARGET: target_name });
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-58']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.print(
          [
            `「走开！去死啊！啊啊！啊啊啊！！」`,
            `「不！不要啊……住手！……啊啊啊！！」`,
            `「可恶！一定要杀了你！啊！啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_dog_kojo['dog-59']({ TARGET: target_name });
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 27) {
    if (EraChara.get(target).cflag.get(328) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k15_dog_kojo['dog-60']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k15_dog_kojo['dog-61']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k15_dog_kojo['dog-62']({ TARGET: target_name });
      } else {
        await k15_dog_kojo['dog-63']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「好棒♡……好棒啊……屁股…是…狗狗大人的形状了…啊啊……嗯啊啊～♡」`,
            `「嗯啊啊～狗狗大人的肉棒！…全都进来了♡…啊啊……嗯啊啊～♡」`,
            `「嗯啊啊！请…请在屁股里射精…留下记号吧♡……啊啊……嗯啊啊～♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_dog_kojo['dog-64']({ TARGET: target_name });
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「嗯嗯～啊啊……狗狗的…插进屁股里面了♡♡…啊啊……嗯啊啊～♡」`,
            `「嗯啊啊～好烫啊……狗狗的肉棒♡……啊啊……嗯啊啊～♡」`,
            `「啊啊～好……好舒服～♡…狗狗好厉害啊…嗯啊……嗯啊啊～♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_dog_kojo['dog-65']({ TARGET: target_name });
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「嗯嗯…啊…后面…好奇怪…不…不可以……啊啊……嗯啊啊……」`,
            `「嗯啊啊…好烫…狗狗的肉棒…不…不……啊啊……嗯啊啊……」`,
            `「啊啊…太……太深了…狗狗…不…不可以…嗯…啊啊……」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_dog_kojo['dog-66']({ TARGET: target_name });
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「嗯嗯…啊…后面……啊啊……嗯啊啊……」`,
            `「嗯啊啊…进……进来了……啊啊……嗯啊啊……」`,
            `「啊啊…不……那里会……嗯…啊啊……」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_dog_kojo['dog-67']({ TARGET: target_name });
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_dog_kojo['dog-68']({ TARGET: target_name });
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.print(
          [
            `「走开！去死啊！啊啊！啊啊啊！！」`,
            `「不！不要啊……住手！……啊啊啊！！」`,
            `「可恶！一定要杀了你！啊！啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_dog_kojo['dog-69']({ TARGET: target_name });
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 30) {
    if (EraChara.get(target).cflag.get(331) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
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
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(331, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 31) {
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(332, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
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
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(338) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(338, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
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
      (EraChara.get(target).cflag.get(444) < 3 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(444, 4);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(444) < 3 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(444, 3);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(444) < 2 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(444, 2);
    } else if (
      EraChara.get(target).cflag.get(444) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(444, 1);
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).cflag.get(357) === 0) {
      if (EraChara.get(target).tequip.get(53)) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k15_dog_kojo['dog-70']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k15_dog_kojo['dog-71']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k15_dog_kojo['dog-72']({ TARGET: target_name, SELF: sc() });
        } else {
          await k15_dog_kojo['dog-73']({ TARGET: target_name });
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
          await k15_dog_kojo['dog-74']({ TARGET: target_name });
          EraChara.get(target).cflag.set(357, 5);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_dog_kojo['dog-75']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_dog_kojo['dog-76']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k15_dog_kojo['dog-77']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(357, 2);
        }
      }
      return 0;
    }
  }

  return 0;
}

/**
 * colosseum_kojo_15：死斗场本地函数（非 family 分发，由
 * kojo_message_com_15 头部检查 TEQUIP:55 直接调用。
 *
 * @returns {Promise<number>} 0
 */
async function colosseum_kojo_15() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const assi = era_flag.assi;
  const assi_name = chara_name(assi); // %SAVESTR:ASSI%
  const sc = () => self_call(target); // %SELF_CALL(A)%：EVENT_K 分发前 TARGET=A

  if (era_flag.selectcom === 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await k15_colosseum_kojo['colosseum-1']({ TARGET: target_name });
    } else {
      await k15_colosseum_kojo['colosseum-2']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k15_colosseum_kojo['colosseum-3']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else {
        await k15_colosseum_kojo['colosseum-4']({ TARGET: target_name });
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k15_colosseum_kojo['colosseum-5']({
          TARGET: target_name,
          SELF: sc(),
          ASSISTANT: assi_name,
        });
      } else {
        await k15_colosseum_kojo['colosseum-6']({ TARGET: target_name });
      }
    }
    return 0;
  }

  if (era_flag.selectcom === 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k15_colosseum_kojo['colosseum-7']();
      // 同一行输出：无后缀 PRINTFORM/PRINT 连续
      // 不换行，末行 PRINTFORMW 才收行。两条 SIF 互斥（TALENT:121/122 的
      // 「有」与「无」——条件提到语句外当取值，文本留在输出语句里
      const assi_has_penis =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写
      const assi_has_toy = (era_item.dildo.count || 0) === 1;
      await era.printAndWait(
        `${assi_name}粗暴地拉起${target_name}的头发，得意地用` +
          (assi_has_penis ? '阴茎' : assi_has_toy ? '假阳具' : '') +
          `侵犯着对方的口腔……`,
      );
    } else {
      await k15_colosseum_kojo['colosseum-8']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k15_colosseum_kojo['colosseum-9']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else {
      await k15_colosseum_kojo['colosseum-10']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k15_colosseum_kojo['colosseum-11']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else if (era_tflag.get(400) === 206) {
      await k15_colosseum_kojo['colosseum-12']({ TARGET: target_name });
    } else {
      await k15_colosseum_kojo['colosseum-13']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k15_colosseum_kojo['colosseum-14']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else if (era_tflag.get(400) === 206) {
      await k15_colosseum_kojo['colosseum-15']({ TARGET: target_name });
    } else {
      await k15_colosseum_kojo['colosseum-16']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 51) {
    await k15_colosseum_kojo['colosseum-17']();
    return 0;
  }

  return 0;
}

/**
 * kojo_message_palamcng_15：参数变动口上。ASSI/ASSIPLAY
 * 整行注释，仅 TEQUIP:45 口塞检查。P = PALAM+UP vs PALAMLV[2]。
 *
 * @returns {Promise<number>} 0
 */
async function kojo_message_palamcng_15() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  const P_lube =
    EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3);
  if (P_lube > PALAMLV[2] && EraChara.get(target).cflag.get(221) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 50) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else {
      if (era_flag.selectcom === 50) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    }
    EraChara.get(target).cflag.set(221, 1);
  }

  const P_lust =
    EraChara.get(target).param.get(5) + EraChara.get(target).delta.get(5);
  if (P_lust > PALAMLV[2] && EraChara.get(target).cflag.get(222) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 51) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else {
      if (era_flag.selectcom === 51) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    }
    EraChara.get(target).cflag.set(222, 1);
  }

  const P_shame =
    EraChara.get(target).param.get(8) + EraChara.get(target).delta.get(8);
  if (P_shame > PALAMLV[2] && EraChara.get(target).cflag.get(223) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(223, 1);
  }

  const P_fear =
    EraChara.get(target).param.get(10) + EraChara.get(target).delta.get(10);
  if (P_fear > PALAMLV[2] && EraChara.get(target).cflag.get(224) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    EraChara.get(target).nowex.get(0) > 0 &&
    EraChara.get(target).cflag.get(225) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await era.printAndWait('');
    } else {
      if (
        EraChara.get(target).talent.get(121) ||
        EraChara.get(target).talent.get(122)
      ) {
        await k15_palamcng_kojo['palamcng-1']({ TARGET: target_name });
      } else {
        await k15_palamcng_kojo['palamcng-2']({ TARGET: target_name });
      }
      await k15_palamcng_kojo['palamcng-3']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(225, 1);
  }

  if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await era.printAndWait('');
    } else {
      await k15_palamcng_kojo['palamcng-4']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(226, 1);
  }

  if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await era.printAndWait('');
    } else {
      await k15_palamcng_kojo['palamcng-5']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(227, 1);
  }

  if (
    EraChara.get(target).nowex.get(3) > 0 &&
    EraChara.get(target).cflag.get(228) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await era.printAndWait('');
    } else {
      await k15_palamcng_kojo['palamcng-6']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(228, 1);
  }

  const A =
    EraChara.get(target).delta.get(11) + EraChara.get(target).delta.get(12);
  if (era_tflag.get(3) === 1 && EraChara.get(target).cflag.get(229) === 0) {
    if (era_tflag.get(20) === 1) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (A < 500 || era_tflag.get(150) === 1)
      ) {
        await k15_palamcng_kojo['palamcng-7']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (A < 500 || era_tflag.get(150) === 1)
      ) {
        await k15_palamcng_kojo['palamcng-8']({ TARGET: target_name });
      } else {
        await k15_palamcng_kojo['palamcng-9']({
          TARGET: target_name,
          SELF: sc(),
        });
      }
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k15_palamcng_kojo['palamcng-10']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k15_palamcng_kojo['palamcng-11']();
      } else {
        await k15_palamcng_kojo['palamcng-12']();
      }
    }
    EraChara.get(target).cflag.set(229, 1);
  }
}

/**
 * kojo_message_markcng_15：刻印变动口上。ASSI/ASSIPLAY
 * 整行注释，仅 TEQUIP:45 口塞检查。
 *
 * @returns {Promise<number>} 0
 */
async function kojo_message_markcng_15() {
  const target = era_flag.target;
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(22) === 3 && EraChara.get(target).cflag.get(297) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k15_markcng_kojo['markcng-1']();
    } else {
      await k15_markcng_kojo['markcng-2']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) === 3 && EraChara.get(target).cflag.get(298) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k15_markcng_kojo['markcng-3']();
    } else {
      await k15_markcng_kojo['markcng-4']();
    }
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) === 3 && EraChara.get(target).cflag.get(299) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await era.printAndWait('');
    } else {
      await k15_markcng_kojo['markcng-5']();
    }
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) === 3 && EraChara.get(target).cflag.get(300) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await era.printAndWait('');
    } else {
      await k15_markcng_kojo['markcng-6']();
    }
    EraChara.get(target).cflag.set(300, 1);
  }
}

/**
 * self_kojo_k15：事件口上。TFLAG:13 分派调教后自慰 /
 * 百合 PLAY / 朝口交 / 调教后性交 / 夜袭 / 出售 / 妊娠发觉 / 生产 /
 * 育儿室 / 亲离 / 死亡 / 寿命。Q 走参数对象的 q。
 *
 * @param {(n: number) => number} [rand] RAND:N 随机源
 * @returns {Promise<number>} 0
 */
async function self_kojo_k15(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const assi_name = chara_name(era_flag.assi); // %SAVESTR:ASSI%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  const Q = ctx.q;

  if (kojo_event.first_kiss_event === 1) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k15_self_kojo['self-1']({ TARGET: target_name });
    } else if (Q === 1) {
      await k15_self_kojo['self-2']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else if (Q === 2) {
      await k15_self_kojo['self-3']({ TARGET: target_name });
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_self_kojo['self-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_self_kojo['self-5']();
        await k15_self_kojo['self-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_self_kojo['self-7']();
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_self_kojo['self-8']();
        EraChara.get(target).cflag.set(261, 1);
      }
    }
  }

  if (kojo_event.first_kiss_event === 2) {
    if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(262) < 5 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(262, 5);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(262) < 4 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(262, 4);
    } else if (
      EraChara.get(target).abl.get(33) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 3 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(262, 3);
    } else if (
      EraChara.get(target).abl.get(22) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 2 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(262, 2);
    } else if (
      EraChara.get(target).cflag.get(262) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(262, 1);
    }
  }

  if (kojo_event.first_kiss_event === 3) {
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(263, 1);
    }
  }

  if (kojo_event.first_kiss_event === 4) {
    if (
      EraChara.get(target).abl.get(2) >= 4 &&
      (EraChara.get(target).cflag.get(264) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k15_self_kojo['self-9']();
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k15_self_kojo['self-10']();
      EraChara.get(target).cflag.set(264, 1);
    }
  }

  if (kojo_event.first_kiss_event === 5) {
    if (EraChara.get(target).cflag.get(265) < 1 || era_flag.kojo_switch === 2) {
      await era.print(
        [
          `「夜晚好冷，想跟魔王大人一起睡呢……」`,
          `「一起睡的话，可以做做『运动』也可以相拥取暖，不觉得是个好主意吗？」`,
        ][rand_n(2)],
      ); // PRINTDATAL
      await era.printAndWait('');
      EraChara.get(target).cflag.set(265, 1);
    }
  }

  if (kojo_event.first_kiss_event === 6) {
    if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).mark.get(3) < 3
    ) {
      await k15_self_kojo['self-11']({ TARGET: target_name });
    } else if (EraChara.get(target).mark.get(3) === 3) {
      await k15_self_kojo['self-12']({ TARGET: target_name, SELF: sc() });
    } else if (EraChara.get(target).talent.get(76)) {
      await k15_self_kojo['self-13']({ TARGET: target_name, SELF: sc() });
    } else {
      await k15_self_kojo['self-14']({ TARGET: target_name });
    }
    if (!EraChara.get(target).talent.get(122)) {
      await sell_maturo_k0(target, {
        rand,
        price: ctx.sale_price || undefined,
      });
    }
  }

  if (kojo_event.first_kiss_event === 11) {
    if (EraChara.get(target).cflag.get(271) >= 1) {
      return 0;
    }

    if (EraChara.get(target).talent.get(9) === 1) {
      await k15_self_kojo['self-15']();
    } else if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).cflag.get(102) === 1
    ) {
      await k15_self_kojo['self-16']();
    } else {
      await k15_self_kojo['self-17']();
    }
    EraChara.get(target).cflag.set(271, 1);
  }

  if (kojo_event.first_kiss_event === 12) {
    if (EraChara.get(target).cflag.get(272) >= 1) {
      return 0;
    }

    if (EraChara.get(target).talent.get(9) === 1) {
      await k15_self_kojo['self-18']();
    } else if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).cflag.get(102) === 1
    ) {
      await k15_self_kojo['self-19']({ TARGET: target_name });
    } else {
      await k15_self_kojo['self-20']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(272, 1);
  }

  if (kojo_event.first_kiss_event === 13) {
    if (EraChara.get(target).talent.get(153)) {
      await era.printAndWait('');
    } else if (EraChara.get(target).talent.get(154)) {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(273, 1);
  }

  if (kojo_event.first_kiss_event === 14) {
    await era.printAndWait('');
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

// @dungeon_ryouzyoku_k15
async function dungeon_ryouzyoku_k15() {
  const target = era_flag.target;
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%

  if (EraChara.get(target).talent.get(0) === 1) {
    await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1']({ SELF: sc() });
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']();
      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-3']();

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-4']({ SELF: sc() });
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-5']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-6']({ SELF: sc() });
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-7']();
    } else {
      await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-8']();
    }
  } else {
    await era.printAndWait('');
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-9']();
      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-10']();

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-11']({
          SELF: sc(),
        });
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-12']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-13']({ SELF: sc() });
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-14']();
    } else {
      await k15_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-15']();
    }
  }

  return 0;
}

// @dungeon_ryouzyoku_after_k15
async function dungeon_ryouzyoku_after_k15() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%

  if (EraChara.get(target).talent.get(0) === 1) {
    await k15_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']({
      TARGET: target_name,
      SELF: sc(),
    });
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k15_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']();
      return 0;
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k15_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']();
    }
    await k15_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']({
      TARGET: target_name,
    });

    if (EraChara.get(target).exp.get(22) > 20) {
      await k15_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']();
    }
    await k15_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']({
      TARGET: target_name,
    });
  } else {
    await k15_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k15_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']();
      return 0;
    }

    if (EraChara.get(target).exp.get(0) > 20) {
      await k15_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k15_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-10']();
    }
    await k15_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-11']({
      TARGET: target_name,
    });

    if (EraChara.get(target).exp.get(22) > 20) {
      await k15_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-12']();
    }
    await k15_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-13']({
      TARGET: target_name,
    });
  }

  return 0;
}

// @benki_koujo_k15
async function benki_koujo_k15(rand) {
  void rand;
  const a = era_flag.target;

  if (era_flag.benki_behavior === 0) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 1) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 2) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 3) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 4) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 5) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  return 0;
}

// @dungeon_victory_k15
async function dungeon_victory_k15(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = ctx.target;
  const a = target;

  await era.printAndWait('');

  if (
    EraChara.get(target).talent.get(21) === 1 ||
    EraChara.get(target).talent.get(22) === 1
  ) {
    await k15_dungeon_victory_kojo['dungeon-victory-1']();

    return 0;
  } else if (
    EraChara.get(target).talent.get(11) === 1 ||
    EraChara.get(target).talent.get(12) === 1 ||
    EraChara.get(target).talent.get(15) === 1 ||
    EraChara.get(target).talent.get(30) === 1 ||
    EraChara.get(target).talent.get(34) === 1
  ) {
    if (rand_n(3) === 0) {
      await k15_dungeon_victory_kojo['dungeon-victory-2']();
    } else if (rand_n(2) === 0) {
      await k15_dungeon_victory_kojo['dungeon-victory-3']();
    } else {
      await k15_dungeon_victory_kojo['dungeon-victory-4']();
    }
  } else if (
    EraChara.get(target).talent.get(10) === 1 ||
    EraChara.get(target).talent.get(26) === 1
  ) {
    await k15_dungeon_victory_kojo['dungeon-victory-5']();

    return 0;
  } else {
    if (rand_n(3) === 0) {
      await k15_dungeon_victory_kojo['dungeon-victory-6']();
    } else if (rand_n(2) === 0) {
      await k15_dungeon_victory_kojo['dungeon-victory-7']();
    } else {
      await k15_dungeon_victory_kojo['dungeon-victory-8']();
    }
  }

  if (
    (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) < 50 ||
    (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
  ) {
    await k15_dungeon_victory_kojo['dungeon-victory-9']();
  } else {
    await k15_dungeon_victory_kojo['dungeon-victory-10']();
  }

  return 0;
}

// @dungeon_attack_k15
async function dungeon_attack_k15(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = ctx.target;

  if (EraChara.get(target).cflag.get(1) === 2) {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k15_dungeon_attack_kojo['dungeon-attack-1']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k15_dungeon_attack_kojo['dungeon-attack-2']();
      } else if (rand_n(2) === 0) {
        await k15_dungeon_attack_kojo['dungeon-attack-3']();
      } else {
        await k15_dungeon_attack_kojo['dungeon-attack-4']();
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k15_dungeon_attack_kojo['dungeon-attack-5']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k15_dungeon_attack_kojo['dungeon-attack-6']();
      } else if (rand_n(2) === 0) {
        await k15_dungeon_attack_kojo['dungeon-attack-7']();
      } else {
        await k15_dungeon_attack_kojo['dungeon-attack-8']();
      }
    }
  } else {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k15_dungeon_attack_kojo['dungeon-attack-9']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k15_dungeon_attack_kojo['dungeon-attack-10']();
      } else if (rand_n(2) === 0) {
        await k15_dungeon_attack_kojo['dungeon-attack-11']();
      } else {
        await k15_dungeon_attack_kojo['dungeon-attack-12']();
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k15_dungeon_attack_kojo['dungeon-attack-13']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k15_dungeon_attack_kojo['dungeon-attack-14']();
      } else if (rand_n(2) === 0) {
        await k15_dungeon_attack_kojo['dungeon-attack-15']();
      } else {
        await k15_dungeon_attack_kojo['dungeon-attack-16']();
      }
    }
  }

  return 0;
}

// @ntr_koujo_k15
async function ntr_koujo_k15(rand, P) {
  void rand;
  const target = era_flag.target;
  P = P ?? 0;

  if (EraChara.get(target).cflag.get(650) === 0) {
    EraChara.get(target).cflag.set(650, 1);
  }

  if (P === 1) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(651, 1);
  } else if (P === 2) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(652, 1);
  } else if (P === 3) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(653, 1);
  } else if (P === 4) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(654, 1);
  } else if (P === 5) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(655, 1);
  } else if (P === 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(656, 1);
  } else if (P === 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(657, 1);
  } else if (P === 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  return 0;
}

// @exucution_koujo_k15
async function exucution_koujo_k15(event_no) {
  if (event_no === 4) {
    await era.printAndWait('');
  } else if (event_no === 5) {
    await era.printAndWait('');
  } else if (event_no === 6) {
    await era.printAndWait('');
  } else if (event_no === 7) {
    await era.printAndWait('');
  }
}

// @museum_koujo_k15
async function museum_koujo_k15(event_no) {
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
  } else if (event_no === 7) {
    await era.printAndWait('');
  } else if (event_no === 8) {
    await era.printAndWait('');
  } else if (event_no === 9) {
    await era.printAndWait('');
  }
}

// @banishment_koujo_k15
async function banishment_koujo_k15(event_no) {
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
  }
}

// @public_exucution_koujo_k15
async function public_exucution_koujo_k15(event_no) {
  if (event_no === 0) {
    await era.printAndWait('');
  } else if (event_no === 1) {
    await era.printAndWait('');
  } else if (event_no === 2) {
    await era.printAndWait('');
  }
}

// @grotesque_koujo_k15
async function grotesque_koujo_k15(event_no) {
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

// @enterenemy_koujo_k15
async function enterenemy_koujo_k15(ctx, rand) {
  void rand;
  const a = ctx.target;
  const sc = () => self_call(a); // %SELF_CALL(A)%：EVENT_K 分发前 TARGET=A

  if (
    EraChara.get(a).talent.get(21) === 1 ||
    EraChara.get(a).talent.get(22) === 1
  ) {
    await k15_enterenemy_kojo['enterenemy-1']();
  } else if (
    EraChara.get(a).talent.get(11) === 1 ||
    EraChara.get(a).talent.get(12) === 1 ||
    EraChara.get(a).talent.get(15) === 1 ||
    EraChara.get(a).talent.get(30) === 1 ||
    EraChara.get(a).talent.get(34) === 1
  ) {
    await k15_enterenemy_kojo['enterenemy-2']({ SELF: sc() });
  } else if (
    EraChara.get(a).talent.get(10) === 1 ||
    EraChara.get(a).talent.get(26) === 1
  ) {
    await k15_enterenemy_kojo['enterenemy-3']();
  } else {
    await k15_enterenemy_kojo['enterenemy-4']();
  }
}

// @gohoubi_request_koujo_k15
async function gohoubi_request_koujo_k15(cid) {
  const a = cid;
  const a_name = chara_name(a); // %SAVESTR:A%
  const sc = () => self_call(a); // %SELF_CALL(TARGET)%：EVENT_K 分发前 TARGET=A

  if (EraChara.get(a).cflag.get(504) === 0) {
    await k15_gohoubi_request_kojo['gohoubi-request-1']({ SELF: sc() });
  } else if (
    EraChara.get(a).cflag.get(504) === 1 ||
    EraChara.get(a).cflag.get(504) === 2 ||
    EraChara.get(a).cflag.get(504) === 3
  ) {
    // 同一行输出：无后缀 PRINTFORM/PRINT 连续
    // 不换行，末行 PRINTFORMW 才收行。兽名三档的条件提到
    // 语句外当取值、文本留在输出语句里
    const beast_word =
      EraChara.get(a).cflag.get(504) === 1
        ? '狗'
        : EraChara.get(a).cflag.get(504) === 2
          ? '猪'
          : '马';
    await era.printAndWait(
      `「迎击成功的话，请让${sc()}跟` + beast_word + `进行交配好吗？」`,
    );
  } else if (EraChara.get(a).cflag.get(504) === 4) {
    await k15_gohoubi_request_kojo['gohoubi-request-2']({ SELF: sc() });
  } else if (EraChara.get(a).cflag.get(504) === 5) {
    await k15_gohoubi_request_kojo['gohoubi-request-3']({ SELF: sc() });
  } else if (EraChara.get(a).cflag.get(504) === 6) {
    await k15_gohoubi_request_kojo['gohoubi-request-4']({ SELF: sc() });
  } else if (EraChara.get(a).cflag.get(504) === 7) {
    await k15_gohoubi_request_kojo['gohoubi-request-5']({ SELF: sc() });
  } else if (EraChara.get(a).cflag.get(504) === 8) {
    await k15_gohoubi_request_kojo['gohoubi-request-6']({ SELF: sc() });
  } else if (EraChara.get(a).cflag.get(504) === 9) {
    await k15_gohoubi_request_kojo['gohoubi-request-7']({ TARGET_A: a_name });
  }
}

// @gohoubi_after_koujo_k15
async function gohoubi_after_koujo_k15(cid, choice) {
  const a = cid;
  const target_name = chara_name(a); // %SAVESTR:TARGET%
  const sc = () => self_call(a); // %SELF_CALL(TARGET)%

  if (choice === 0) {
    await era.printAndWait('');
    return 0;
  } else if (choice === 1) {
    await k15_gohoubi_after_kojo['gohoubi-after-1']({
      TARGET: target_name,
      SELF: sc(),
    });
    return 0;
  } else if (choice === 2) {
    if (EraChara.get(a).cflag.get(504) === 0) {
      await k15_gohoubi_after_kojo['gohoubi-after-2']({ TARGET: target_name });
    } else if (EraChara.get(a).cflag.get(504) === 1) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k15_gohoubi_after_kojo['gohoubi-after-3']({
          TARGET: target_name,
        });
      } else {
        await k15_gohoubi_after_kojo['gohoubi-after-4']({
          TARGET: target_name,
        });
      }
    } else if (EraChara.get(a).cflag.get(504) === 2) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k15_gohoubi_after_kojo['gohoubi-after-5']({
          TARGET: target_name,
        });
      } else {
        await k15_gohoubi_after_kojo['gohoubi-after-6']({
          TARGET: target_name,
        });
      }
    } else if (EraChara.get(a).cflag.get(504) === 3) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k15_gohoubi_after_kojo['gohoubi-after-7']({
          TARGET: target_name,
        });
      } else {
        await k15_gohoubi_after_kojo['gohoubi-after-8']({
          TARGET: target_name,
        });
      }
    } else if (EraChara.get(a).cflag.get(504) === 4) {
      await k15_gohoubi_after_kojo['gohoubi-after-9']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else if (EraChara.get(a).cflag.get(504) === 5) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k15_gohoubi_after_kojo['gohoubi-after-10']({
          TARGET: target_name,
          SELF: sc(),
        });
      } else {
        await k15_gohoubi_after_kojo['gohoubi-after-11']({
          TARGET: target_name,
        });
      }
    } else if (EraChara.get(a).cflag.get(504) === 6) {
      await k15_gohoubi_after_kojo['gohoubi-after-12']({ TARGET: target_name });
    } else if (EraChara.get(a).cflag.get(504) === 7) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k15_gohoubi_after_kojo['gohoubi-after-13']({
          TARGET: target_name,
        });
      } else {
        await k15_gohoubi_after_kojo['gohoubi-after-14']({
          TARGET: target_name,
        });
      }
    } else if (EraChara.get(a).cflag.get(504) === 8) {
      await k15_gohoubi_after_kojo['gohoubi-after-15']({ TARGET: target_name });
    } else if (EraChara.get(a).cflag.get(504) === 9) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k15_gohoubi_after_kojo['gohoubi-after-16']({
          TARGET: target_name,
          SELF: sc(),
        });
      } else {
        await k15_gohoubi_after_kojo['gohoubi-after-17']({
          TARGET: target_name,
          SELF: sc(),
        });
      }
    }
  }
}

// @osioki_koujo_k15
async function osioki_koujo_k15(cid, choice) {
  const a = cid;
  const target_name = chara_name(a); // %SAVESTR:TARGET%
  const sc = () => self_call(a); // %SELF_CALL(TARGET)%

  if (choice === 0) {
    await k15_osioki_kojo['osioki-1']({ SELF: sc() });
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k15_osioki_kojo['osioki-2']({ TARGET: target_name });
    }
  } else if (choice === 1) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k15_osioki_kojo['osioki-3']({ TARGET: target_name });
    } else {
      await k15_osioki_kojo['osioki-4']({ TARGET: target_name, SELF: sc() });
    }
  } else if (choice === 2) {
    if (EraChara.get(a).abl.get(17) >= 3) {
      await k15_osioki_kojo['osioki-5']();
    } else {
      await k15_osioki_kojo['osioki-6']();
    }
  } else if (choice === 3) {
    if (EraChara.get(a).abl.get(17) >= 6) {
      await k15_osioki_kojo['osioki-7']();
    } else {
      await k15_osioki_kojo['osioki-8']();
    }
  } else if (choice === 4) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k15_osioki_kojo['osioki-9']();
    } else {
      await k15_osioki_kojo['osioki-10']({ SELF: sc() });
    }
  } else if (choice === 5) {
    if (
      EraChara.get(a).talent.get(88) === 1 ||
      EraChara.get(a).talent.get(76) === 1
    ) {
      await k15_osioki_kojo['osioki-11']({ TARGET: target_name });
    } else {
      await k15_osioki_kojo['osioki-12']();
    }
  } else if (choice === 6) {
    await k15_osioki_kojo['osioki-13']();
  } else if (choice === 7) {
    await k15_osioki_kojo['osioki-14']();
  } else if (choice === 8) {
    await k15_osioki_kojo['osioki-15']({ TARGET: target_name });
  } else if (choice === 9) {
    await era.printAndWait('');
  }
}

/**
 * gobi_koujo_k15：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 15 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k15(arg0, rand) {
  return gobi_text(15, arg0, rand);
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
  const master_name = chara_name(0); // %NAME:MASTER%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  return { rand_n, target, target_name, player_name, master_name, sc };
}

/**
 * 伶俐的口上子类（KojoK4 / KojoK19 同款：钩子各自转交本文件的口上本体）。
 *
 * 每个钩子都是**一行转交、实参原样透传**：迁移前族注册的第二参就是这些本体
 * （`benki_koujo_family.register(15, benki_koujo_k15)` 之类），所以调用形状与
 * 台词本体一字未动。本类因此成了「K15 在哪些时机说话」的唯一清单。
 *
 * == 指令口上为什么拆成方法 ==
 *
 * 原巨型 `kojo_message_com_15` 的函数体按 SELECTCOM 拆成 `com_<编号>` 方法：
 * 方法里只留原来 `if (era_flag.selectcom == N) { ... }` 的内部语句，分派由
 * `select_com` 一行转交工厂的 `run_select_com`。同一编号的 TEQUIP
 * 有/无两条链按原顺序合进同一个方法；四道头部检查按原顺序搬进
 * `header_checks`。模块导出的 `kojo_message_com_15` 改成薄壳，走基类
 * 模板方法，与工厂入口同一条路径。
 *
 * == 三处实参适配 ==
 *
 * `gohoubi_after_koujo` / `osioski_koujo` 的本体沿用三参旧形状（第一位是旧引擎的
 * 全局随机源，已不用，族的签名是 (cid, choice)；`gohoubi_request_koujo` 迁移前
 * 注册的是零参闭包（本体不收实参）。三处原本都写在注册处，适配现在落在钩子上。
 */
class KojoK15 extends KojoBase {
  /**
   * 头部检查（拆分前是巨型指令函数的开头几段，顺序与注释原样保留）：
   * 命中即本回合不响，false 交给基类模板方法。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<boolean>} true = 继续说，false = 本回合不响
   */
  async header_checks(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(45) && era_flag.selectcom !== 45) {
      return false;
    }
    if (era_tflag.get(899)) {
      // TFLAG:899（失神）
      return false;
    }
    if (EraChara.get(target).tequip.get(89)) {
      await this.dog_kojo(rand_n);
      return false;
    }
    if (EraChara.get(target).tequip.get(55)) {
      await this.colosseum_kojo(rand_n);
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

  async kojo_message_palamcng(...args) {
    return kojo_message_palamcng_15(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_15(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k15(...args);
  }

  /** 兽奸专用（头部检查 TEQUIP:89 岔入；不进族，与迁移前同） */
  async dog_kojo(...args) {
    return dog_kojo_15(...args);
  }

  /** 死斗场专用（头部检查 TEQUIP:55 岔入；不进族，与迁移前同） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_15(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k15(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k15(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k15(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k15(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k15(...args);
  }

  async ntr_koujo(...args) {
    return ntr_koujo_k15(...args);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k15(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k15(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k15(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k15(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k15(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k15(...args);
  }

  /** 迁移前注册的是零参闭包：族的实参不进本体 */
  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k15(...args);
  }

  /** 本体沿用迁移时的三参形状（第一个实参是旧引擎的全局随机源，已不用） */
  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k15(...args);
  }

  /** 同上，史拼 osioki 沿旧址 */
  async osioski_koujo(...args) {
    return osioki_koujo_k15(...args);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k15(...args);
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

  /** COM 0：爱抚 */
  async com_0(rand) {
    const { player_name, rand_n, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k15_com_kojo['com-0-1']({ TARGET: target_name });
      } else {
        await k15_com_kojo['com-0-2']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「啊……好…好舒服……这样子……摸的话…会…会很快高潮的…嗯…啊啊～♡」`,
            `「啊……嗯啊啊～身体好热……变得好想要了呢～♡」`,
          ][rand_n(2)],
        ); // PRINTDATAL
        await k15_com_kojo['com-0-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 ||
          era_flag.kojo_switch === 2) &&
        !era_flag.assiplay
      ) {
        await era.print(
          [
            `「嗯……好…好舒服……请随意地……抚摸……嗯…啊啊～♡」`,
            `「啊……嗯啊啊～身体好热……好喜欢被这样子抚摸～♡」`,
          ][rand_n(2)],
        ); // PRINTDATAL
        await k15_com_kojo['com-0-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-0-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-0-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「住手！这么摸很恶心……不……」`,
            `「技术这么差！难道没有自觉吗？」`,
            `「一点也不舒服！可以劳驾您把脏手拿开吗？」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-0-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { player_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k15_com_kojo['com-1-1']({ TARGET: target_name });
      } else {
        await k15_com_kojo['com-1-2']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-1-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 ||
          era_flag.kojo_switch === 2) &&
        !era_flag.assiplay
      ) {
        await k15_com_kojo['com-1-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-1-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.print(
          [
            `「恶心死了！滚开啊！」`,
            `「不要！可恶！走开啊！听不懂人话吗！」`,
            `「可恶！做的事情真是令人作呕！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-1-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(303) === 0) {
      await k15_com_kojo['com-2-1']({ TARGET: target_name });
      EraChara.get(target).cflag.set(303, 1);
      return 0;
    } else {
      const P =
        EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3); // PALAM:3 + UP:3
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-2-2']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(303, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-2-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 4 ||
          era_flag.kojo_switch === 2) &&
        !era_flag.assiplay
      ) {
        await k15_com_kojo['com-2-4']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(303, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 3 ||
          era_flag.kojo_switch === 2) &&
        !era_flag.assiplay
      ) {
        await k15_com_kojo['com-2-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 4);
      } else if (
        P >= PALAMLV[2] &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-2-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 3);
      } else if (
        EraChara.get(target).cflag.get(303) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.print(
          [
            `「恶心死了！这么喜欢屁股的话，不会摸你自己的吗！」`,
            `「不要！可恶！走开啊！听不懂人话吗！」`,
            `「可恶！做的事情真是令人作呕！」`,
            `「为何要摸这种地方？简直变态！」`,
            `「对这个地方有兴趣？真不愧是变态中的翘楚呢！」`,
          ][rand_n(5)],
        ); // PRINTDATAL
        await k15_com_kojo['com-2-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 2);
      }
      return 0;
    }
  }

  /** COM 3：自慰 */
  async com_3(rand) {
    const { rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(304) === 0) {
      await k15_com_kojo['com-3-1']({ TARGET: target_name, SELF: sc() });
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-3-2']({ TARGET: target_name });
        EraChara.get(target).cflag.set(304, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2)) {
          await k15_com_kojo['com-3-3']();
        } else {
          await k15_com_kojo['com-3-4']();
        }
        await k15_com_kojo['com-3-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(304, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2)) {
          await k15_com_kojo['com-3-6']();
        } else {
          await k15_com_kojo['com-3-7']({ SELF: sc() });
        }
        await k15_com_kojo['com-3-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(304, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 5 ||
          era_flag.kojo_switch === 2) &&
        !era_flag.assiplay
      ) {
        await k15_com_kojo['com-3-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(304, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 4 ||
          era_flag.kojo_switch === 2) &&
        !era_flag.assiplay
      ) {
        if (rand_n(2)) {
          await k15_com_kojo['com-3-10']();
        } else {
          await k15_com_kojo['com-3-11']({ SELF: sc() });
        }
        await k15_com_kojo['com-3-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(304, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 3 ||
          era_flag.kojo_switch === 2) &&
        !era_flag.assiplay
      ) {
        if (rand_n(2) === 0) {
          await k15_com_kojo['com-3-13']({ SELF: sc() });
        } else {
          await k15_com_kojo['com-3-14']();
        }
        await k15_com_kojo['com-3-15']({ TARGET: target_name });
        EraChara.get(target).cflag.set(304, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(31) >= 1 &&
        (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k15_com_kojo['com-3-16']();
        } else {
          await k15_com_kojo['com-3-17']();
        }
        await k15_com_kojo['com-3-18']({ TARGET: target_name });
        EraChara.get(target).cflag.set(304, 3);
      } else if (
        EraChara.get(target).cflag.get(304) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (rand_n(2) === 0) {
          await k15_com_kojo['com-3-19']();
        } else {
          await k15_com_kojo['com-3-20']({ SELF: sc() });
        }
        await k15_com_kojo['com-3-21']({ TARGET: target_name });
        EraChara.get(target).cflag.set(304, 2);
      }
      return 0;
    }
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { master_name, player_name, rand_n, sc, target, target_name } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(306) === 0) {
      if (EraChara.get(target).talent.get(85) === 1 && !era_flag.assiplay) {
        await k15_com_kojo['com-5-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k15_com_kojo['com-5-2']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-5-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 ||
          era_flag.kojo_switch === 2) &&
        era_flag.assiplay
      ) {
        await k15_com_kojo['com-5-4']({
          TARGET: target_name,
          PLAYER: player_name,
          MASTER: master_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-5-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「不！不要再捏乳头了！会……唔～嗯……啊啊啊～」`,
            `「不！不要再揉胸部了！会……唔～嗯……啊啊啊～」`,
          ][rand_n(2)],
        ); // PRINTDATAL
        await era.print(
          [
            `${target_name}扭动着身体想要抵抗那异样的快感……`,
            `揉捏胸部似乎让${target_name}非常有感觉的样子……`,
          ][rand_n(2)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.print(
          [
            `「不要！可恶！走开啊！听不懂人话吗！」`,
            `「可恶！做的事情真是令人作呕！」`,
            `「脏死了！不要碰${sc()}！」`,
            `「住手！恶心死了！」`,
          ][rand_n(4)],
        ); // PRINTDATAL
        await k15_com_kojo['com-5-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  /** COM 6：接吻 */
  async com_6(rand) {
    const { master_name, player_name, target, target_name } = bind_ctx(rand);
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
        await k15_com_kojo['com-6-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        era_flag.assiplay === 0 &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        await k15_com_kojo['com-6-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k15_com_kojo['com-6-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // 同一行输出：无后缀 PRINTFORM 连续不换行，末行
        // PRINTFORMW 才收行。SIF !TEQUIP:44 只护住下一段——
        // 条件提到语句外当取值，文本留在输出语句里
        const wiped = !EraChara.get(target).tequip.get(44);
        await era.printAndWait(
          `${target_name}` +
            (wiped
              ? '像擦拭什么脏东西那样，用力地用手模擦着自己的嘴唇，'
              : '') +
            `恼怒地说着挑衅着话语……`,
        );
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k15_com_kojo['com-6-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        era_flag.assiplay
      ) {
        await k15_com_kojo['com-6-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k15_com_kojo['com-6-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k15_com_kojo['com-6-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-6-8']();
        if (EraChara.get(target).tequip.get(44)) {
          await k15_com_kojo['com-6-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k15_com_kojo['com-6-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 ||
          era_flag.kojo_switch === 2) &&
        era_flag.assiplay
      ) {
        await k15_com_kojo['com-6-11']({
          TARGET: target_name,
          PLAYER: player_name,
          MASTER: master_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-6-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-6-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_com_kojo['com-6-14']({ TARGET: target_name });
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  /** COM 7：自己扒开 */
  async com_7(rand) {
    const { player_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(308) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k15_com_kojo['com-7-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k15_com_kojo['com-7-2']({ TARGET: target_name });
      } else {
        await k15_com_kojo['com-7-3']({ TARGET: target_name, SELF: sc() });
      }
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-7-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(308, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-7-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(308, 4);
      } else if (
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-7-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(308, 3);
      } else if (
        EraChara.get(target).cflag.get(308) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_com_kojo['com-7-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(308, 2);
      }
      return 0;
    }
  }

  /** COM 8：插入手指 */
  async com_8(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(309) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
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
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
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
        await era.printAndWait('');
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(311, 2);
      }
      return 0;
    }
  }

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { player_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(11)) {
      if (EraChara.get(target).cflag.get(312) === 0) {
        if (EraChara.get(target).talent.get(0) === 1) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k15_com_kojo['com-11-1']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k15_com_kojo['com-11-2']({ TARGET: target_name, SELF: sc() });
          } else {
            await k15_com_kojo['com-11-3']({ TARGET: target_name });
          }
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k15_com_kojo['com-11-4']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k15_com_kojo['com-11-5']({ TARGET: target_name, SELF: sc() });
          } else {
            await k15_com_kojo['com-11-6']({ TARGET: target_name });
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
          await k15_com_kojo['com-11-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(312, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-11-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(312, 4);
        } else if (
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-11-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(312, 3);
        } else if (
          EraChara.get(target).cflag.get(312) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k15_com_kojo['com-11-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(312, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(11) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(372) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-11-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(372, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-11-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(372, 2);
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_com_kojo['com-11-13']({ TARGET: target_name });
        EraChara.get(target).cflag.set(372, 1);
      }
      return 0;
    }
  }

  /** COM 12：振动杖 */
  async com_12(rand) {
    const { player_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(313) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k15_com_kojo['com-12-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k15_com_kojo['com-12-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k15_com_kojo['com-12-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-12-4']();
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 ||
          era_flag.kojo_switch === 2) &&
        !era_flag.assiplay
      ) {
        await k15_com_kojo['com-12-5']({ SELF: sc() });
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-12-6']();
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_com_kojo['com-12-7']();
        EraChara.get(target).cflag.set(313, 2);
      }
      return 0;
    }
  }

  /** COM 13：肛门虫 */
  async com_13(rand) {
    const { player_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(13)) {
      if (EraChara.get(target).cflag.get(314) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-13-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k15_com_kojo['com-13-2']({ TARGET: target_name });
        } else {
          await k15_com_kojo['com-13-3']({ TARGET: target_name });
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
          await k15_com_kojo['com-13-4']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-13-5']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-13-6']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-13-7']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(314, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-13-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 3);
        } else if (
          EraChara.get(target).cflag.get(314) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k15_com_kojo['com-13-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(13) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-13-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(374, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-13-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(374, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-13-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(374, 2);
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_com_kojo['com-13-13']({ TARGET: target_name });
        EraChara.get(target).cflag.set(374, 1);
      }
      return 0;
    }
  }

  /** COM 19：肛珠 */
  async com_19(rand) {
    const { player_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(19)) {
      if (EraChara.get(target).cflag.get(320) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-19-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k15_com_kojo['com-19-2']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await k15_com_kojo['com-19-3']({ TARGET: target_name });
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
          await k15_com_kojo['com-19-4']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-19-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(320, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 4 ||
            era_flag.kojo_switch === 2) &&
          !era_flag.assiplay
        ) {
          await k15_com_kojo['com-19-6']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 3 ||
            era_flag.kojo_switch === 2) &&
          !era_flag.assiplay
        ) {
          await k15_com_kojo['com-19-7']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(320, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-19-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 3);
        } else if (
          EraChara.get(target).cflag.get(320) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k15_com_kojo['com-19-9']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(320, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(19) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-19-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(379, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-19-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(379, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-19-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(379, 2);
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_com_kojo['com-19-13']({ TARGET: target_name });
        EraChara.get(target).cflag.set(379, 1);
      }
      return 0;
    }
  }

  /** COM 20：正常位 */
  async com_20(rand) {
    const { player_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(321) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-20-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(10) >= 5 &&
          !era_flag.assiplay
        ) {
          await k15_com_kojo['com-20-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k15_com_kojo['com-20-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-20-4']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (era_flag.assiplay) {
            await k15_com_kojo['com-20-5']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k15_com_kojo['com-20-6']({ TARGET: target_name });
          }
        } else {
          await k15_com_kojo['com-20-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(321, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「果然……这种快感……是最……最棒的了♡嗯…嗯啊啊啊～♡♡」`,
            `「还……还要啊！……唔……好……好棒……快……快点啊♡嗯…嗯啊啊啊～♡♡」`,
            `「可…可以射在里面哦♡…想…想要……满满的……精液♡嗯…嗯啊啊啊～♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-20-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-20-9']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await era.print(
            [
              `「好……好厉害……还……还想要……嗯…嗯啊啊啊～♡♡」`,
              `「想要……魔王大人的孩子…请……请射在里面吧？…嗯…啊啊啊～♡♡」`,
              `「这里是…属于魔王大人的……请…请打上精液的印记～♡♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await era.print(
            [
              `${target_name}被心爱的魔王大人拥抱，不自觉地说着肉麻的情话……`,
              `能跟心爱的魔王大人交合，${target_name}露出了幸福无比的笑容……`,
              `${target_name}带着崇敬又爱慕的眼神，不停地对${player_name}倾诉着爱语……`,
            ][rand_n(3)],
          ); // PRINTDATAL
        }
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「好…好奇怪……再这样动会……唔！嗯……啊…啊啊啊！」`,
            `「太……太深了……这……这是什么！唔！……啊…啊啊啊！」`,
            `「明明……不想要的……但……但是……啊…啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await era.print(
          [
            `${target_name}脸上带着异样的嫣红，似乎渐渐从性交中得到了快感……`,
            `${target_name}像是在忍耐着什么一样，渐渐发出了断断续续的呻吟……`,
            `身体的快感背叛了${target_name}的意志，让他不由自主地发出了呻吟……`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「不…不要……再这样动会……唔！嗯……啊…啊啊啊！」`,
            `「太……太深了……不……不行！嗯……啊…啊啊啊！」`,
            `「停……停下来啊……不……不要这样……啊…啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.print(
          [
            `「不！不要…放开${sc()}！出去！拔出去啊！…啊……啊啊！」`,
            `「这种侵犯很有意思吗？混……混帐…！不！不要啊！！」`,
            `「不！不要过来！唔！啊啊！不行……啊啊啊！！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await era.print(
          [
            `${target_name}发出了凄惨的悲鸣……`,
            `挣扎无用的${target_name}流下了屈辱的泪水……`,
            `即使${target_name}死命的挣扎，也无法改变被侵犯的事实……`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(321, 2);
      }
      return 0;
    }
  }

  /** COM 21：背后位 */
  async com_21(rand) {
    const { player_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-21-1']({ TARGET: target_name });
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(10) >= 5 &&
          !era_flag.assiplay
        ) {
          await k15_com_kojo['com-21-2']({ TARGET: target_name });
        } else {
          await k15_com_kojo['com-21-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-21-4']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (era_flag.assiplay) {
            await k15_com_kojo['com-21-5']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k15_com_kojo['com-21-6']({ TARGET: target_name });
          }
        } else {
          await k15_com_kojo['com-21-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「果然……从后面来……是最……最深的了♡嗯…嗯啊啊啊～♡♡」`,
            `「还……还要啊！……唔……好……好棒……快……快点啊♡嗯…嗯啊啊啊～♡♡」`,
            `「可…可以射在里面哦♡…想…想要……满满的……精液♡嗯…嗯啊啊啊～♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-21-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-21-9']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await era.print(
            [
              `「好……好厉害……还……还想要……嗯…嗯啊啊啊～♡♡」`,
              `「想要……魔王大人的孩子…请……请射在里面吧？…嗯…啊啊啊～♡♡」`,
              `「这里是…属于魔王大人的……请…请打上精液的印记～♡♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await era.print(
            [
              `${target_name}被心爱的魔王大人拥抱，不自觉地说着肉麻的情话……`,
              `能跟心爱的魔王大人交合，${target_name}露出了幸福无比的笑容……`,
              `${target_name}带着崇敬又爱慕的眼神，不停地对${player_name}倾诉着爱语……`,
            ][rand_n(3)],
          ); // PRINTDATAL
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「好…好奇怪……再这样动会……唔！嗯……啊…啊啊啊！」`,
            `「太……太深了……这……这是什么！唔！……啊…啊啊啊！」`,
            `「明明……不想要的……但……但是……啊…啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await era.print(
          [
            `${target_name}脸上带着异样的嫣红，似乎渐渐从性交中得到了快感……`,
            `${target_name}像是在忍耐着什么一样，渐渐发出了断断续续的呻吟……`,
            `身体的快感背叛了${target_name}的意志，让他不由自主地发出了呻吟……`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「不…不要……再这样动会……唔！嗯……啊…啊啊啊！」`,
            `「太……太深了……不……不行！嗯……啊…啊啊啊！」`,
            `「停……停下来啊……不……不要这样……啊…啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.print(
          [
            `「不！不要…放开${sc()}！出去！拔出去啊！…啊……啊啊！」`,
            `「这种侵犯很有意思吗？混……混帐…！不！不要啊！！」`,
            `「不！不要过来！唔！啊啊！不行……啊啊啊！！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await era.print(
          [
            `${target_name}发出了凄惨的悲鸣……`,
            `挣扎无用的${target_name}流下了屈辱的泪水……`,
            `即使${target_name}死命的挣扎，也无法改变被侵犯的事实……`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  /** COM 22：对面座位 */
  async com_22(rand) {
    const { player_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(323) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-22-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(10) >= 5 &&
          !era_flag.assiplay
        ) {
          await k15_com_kojo['com-22-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k15_com_kojo['com-22-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-22-4']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (era_flag.assiplay) {
            await k15_com_kojo['com-22-5']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k15_com_kojo['com-22-6']({ TARGET: target_name });
          }
        } else {
          await k15_com_kojo['com-22-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(323, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「果然……这种快感……是最……最棒的了♡嗯…嗯啊啊啊～♡♡」`,
            `「还……还要啊！……唔……好……好棒……快……快点啊♡嗯…嗯啊啊啊～♡♡」`,
            `「可…可以射在里面哦♡…想…想要……满满的……精液♡嗯…嗯啊啊啊～♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-22-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-22-9']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await era.print(
            [
              `「好……好厉害……还……还想要……嗯…嗯啊啊啊～♡♡」`,
              `「想要……魔王大人的孩子…请……请射在里面吧？…嗯…啊啊啊～♡♡」`,
              `「这里是…属于魔王大人的……请…请打上精液的印记～♡♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await era.print(
            [
              `${target_name}被心爱的魔王大人拥抱，不自觉地说着肉麻的情话……`,
              `能跟心爱的魔王大人交合，${target_name}露出了幸福无比的笑容……`,
              `${target_name}带着崇敬又爱慕的眼神，不停地对${player_name}倾诉着爱语……`,
            ][rand_n(3)],
          ); // PRINTDATAL
        }
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「好…好奇怪……再这样动会……唔！嗯……啊…啊啊啊！」`,
            `「太……太深了……这……这是什么！唔！……啊…啊啊啊！」`,
            `「明明……不想要的……但……但是……啊…啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await era.print(
          [
            `${target_name}脸上带着异样的嫣红，似乎渐渐从性交中得到了快感……`,
            `${target_name}像是在忍耐着什么一样，渐渐发出了断断续续的呻吟……`,
            `身体的快感背叛了${target_name}的意志，让他不由自主地发出了呻吟……`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「不…不要……再这样动会……唔！嗯……啊…啊啊啊！」`,
            `「太……太深了……不……不行！嗯……啊…啊啊啊！」`,
            `「停……停下来啊……不……不要这样……啊…啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.print(
          [
            `「不！不要…放开${sc()}！出去！拔出去啊！…啊……啊啊！」`,
            `「这种侵犯很有意思吗？混……混帐…！不！不要啊！！」`,
            `「不！不要过来！唔！啊啊！不行……啊啊啊！！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await era.print(
          [
            `${target_name}发出了凄惨的悲鸣……`,
            `挣扎无用的${target_name}流下了屈辱的泪水……`,
            `即使${target_name}死命的挣扎，也无法改变被侵犯的事实……`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(323, 2);
      }
      return 0;
    }
  }

  /** COM 23：背面座位 */
  async com_23(rand) {
    const { player_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(324) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-23-1']({ TARGET: target_name });
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(10) >= 5 &&
          !era_flag.assiplay
        ) {
          await k15_com_kojo['com-23-2']({ TARGET: target_name });
        } else {
          await k15_com_kojo['com-23-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-23-4']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (era_flag.assiplay) {
            await k15_com_kojo['com-23-5']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k15_com_kojo['com-23-6']({ TARGET: target_name });
          }
        } else {
          await k15_com_kojo['com-23-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(324, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「果然……从后面来……是最……最深的了♡嗯…嗯啊啊啊～♡♡」`,
            `「还……还要啊！……唔……好……好棒……快……快点啊♡嗯…嗯啊啊啊～♡♡」`,
            `「可…可以射在里面哦♡…想…想要……满满的……精液♡嗯…嗯啊啊啊～♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-23-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-23-9']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await era.print(
            [
              `「好……好厉害……还……还想要……嗯…嗯啊啊啊～♡♡」`,
              `「想要……魔王大人的孩子…请……请射在里面吧？…嗯…啊啊啊～♡♡」`,
              `「这里是…属于魔王大人的……请…请打上精液的印记～♡♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await era.print(
            [
              `${target_name}被心爱的魔王大人拥抱，不自觉地说着肉麻的情话……`,
              `能跟心爱的魔王大人交合，${target_name}露出了幸福无比的笑容……`,
              `${target_name}带着崇敬又爱慕的眼神，不停地对${player_name}倾诉着爱语……`,
            ][rand_n(3)],
          ); // PRINTDATAL
        }
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「好…好奇怪……再这样动会……唔！嗯……啊…啊啊啊！」`,
            `「太……太深了……这……这是什么！唔！……啊…啊啊啊！」`,
            `「明明……不想要的……但……但是……啊…啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await era.print(
          [
            `${target_name}脸上带着异样的嫣红，似乎渐渐从性交中得到了快感……`,
            `${target_name}像是在忍耐着什么一样，渐渐发出了断断续续的呻吟……`,
            `身体的快感背叛了${target_name}的意志，让他不由自主地发出了呻吟……`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「不…不要……再这样动会……唔！嗯……啊…啊啊啊！」`,
            `「太……太深了……不……不行！嗯……啊…啊啊啊！」`,
            `「停……停下来啊……不……不要这样……啊…啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.print(
          [
            `「不！不要…放开${sc()}！出去！拔出去啊！…啊……啊啊！」`,
            `「这种侵犯很有意思吗？混……混帐…！不！不要啊！！」`,
            `「不！不要过来！唔！啊啊！不行……啊啊啊！！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await era.print(
          [
            `${target_name}发出了凄惨的悲鸣……`,
            `挣扎无用的${target_name}流下了屈辱的泪水……`,
            `即使${target_name}死命的挣扎，也无法改变被侵犯的事实……`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(324, 2);
      }
      return 0;
    }
  }

  /** COM 26：正常位肛交 */
  async com_26(rand) {
    const { player_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(327) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k15_com_kojo['com-26-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-26-2']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await k15_com_kojo['com-26-3']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        }
      } else {
        await k15_com_kojo['com-26-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(327, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「后面…被…塞得满满的感觉……真是…太棒了♡嗯…嗯啊啊啊～♡♡」`,
            `「弄…弄坏也……可以…用力……还……还要♡嗯…嗯啊啊啊～♡♡」`,
            `「用屁股……高潮的话……是不是很……变态？但……但是♡嗯…嗯啊啊啊～♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-26-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「真是…喜…喜欢……用这里吗？…唔…嗯啊…啊啊～♡♡」`,
            `「不…不要……太…用力哦…就…就是这样♡嗯…嗯啊啊啊～♡♡」`,
            `「不……不可以…太深了……轻…轻点呀♡……嗯…嗯啊啊啊～♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-26-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-26-7']({ TARGET: target_name });
        } else {
          await era.print(
            [
              `「嗯！呀！抱…抱歉…实在…是因为…太舒服了…嗯♡…嗯啊…啊啊～♡♡」`,
              `「啊～因为…是魔王大人……所以即使是……这种地方也……嗯♡…嗯啊…啊啊～♡♡」`,
              `「这里…也…想要热腾腾的……啊！${sc()}…真是太贪心了…嗯♡…嗯啊…啊啊～♡♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await era.print(
            [
              `来自后穴的快感，让${target_name}恍惚失神甚至语无论次了起来……`,
              `${target_name}因为后穴的快感，一边呻吟一边向${player_name}求饶着……`,
              `${target_name}想要专心致意地服侍${player_name}，但是快感太过强烈，似乎让他忘记了自己的目的……`,
            ][rand_n(3)],
          ); // PRINTDATAL
        }
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-26-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await era.print(
            [
              `「啊！魔王大人…喜…喜欢这里吗？那…那么……用坏了也没关系♡嗯…嗯啊啊啊～♡♡」`,
              `「虽然…用…这里…承欢……很羞耻…但是…只要您喜欢的话……${sc()}……嗯♡…嗯啊…啊啊～♡♡」`,
              `「用这个…污秽的地方……伺候尊贵的魔王大人…真的可以吗？……嗯♡…嗯啊…啊啊～♡♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await era.print(
            [
              `比起自己肉体的愉悦，${target_name}似乎先顾虑着${player_name}的感受……`,
              `${target_name}努力地摆动着腰身，竭尽全力地想要让${player_name}觉得舒服……`,
              `尽管${target_name}气喘吁吁，但仍时不时观察照顾着${player_name}的感受……`,
            ][rand_n(3)],
          ); // PRINTDATAL
        }
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「不…不要……屁股…感觉好奇怪啊…唔！嗯……啊…啊啊啊！」`,
            `「太……太深了……不……不行！嗯……啊…啊啊啊！」`,
            `「停……停下来啊……后面…会…会……啊…啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.print(
          [
            `「喜欢侵犯屁股的变态！去死！……唔！……不……好痛！……啊啊！」`,
            `「拔…拔出去啊！好痛！不…不要再进来了！……啊！……啊啊！」`,
            `「不！不要啊！要……要坏掉了……唔！……不……好痛！……啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await era.print(
          [
            `${target_name}发出了凄惨的悲鸣……`,
            `挣扎无用的${target_name}流下了屈辱的泪水……`,
            `即使${target_name}死命的挣扎，也无法改变被侵犯的事实……`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(327, 2);
      }
      return 0;
    }
  }

  /** COM 27：背后位肛交 */
  async com_27(rand) {
    const { player_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(328) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k15_com_kojo['com-27-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-27-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k15_com_kojo['com-27-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        await k15_com_kojo['com-27-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「后面…被…塞得满满的感觉……真是…太棒了♡嗯…嗯啊啊啊～♡♡」`,
            `「弄…弄坏也……可以…用力……还……还要♡嗯…嗯啊啊啊～♡♡」`,
            `「用屁股……高潮的话……是不是很……变态？但……但是♡嗯…嗯啊啊啊～♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-27-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「真是…喜…喜欢……用这里吗？…唔…嗯啊…啊啊～♡♡」`,
            `「不…不要……太…用力哦…就…就是这样♡嗯…嗯啊啊啊～♡♡」`,
            `「不……不可以…太深了……轻…轻点呀♡……嗯…嗯啊啊啊～♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-27-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-27-7']({ TARGET: target_name });
        } else {
          await era.print(
            [
              `「嗯！呀！抱…抱歉…实在…是因为…太舒服了…嗯♡…嗯啊…啊啊～♡♡」`,
              `「啊～因为…是魔王大人……所以即使是……这种地方也……嗯♡…嗯啊…啊啊～♡♡」`,
              `「这里…也…想要热腾腾的……啊！${sc()}…真是太贪心了…嗯♡…嗯啊…啊啊～♡♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await era.print(
            [
              `来自后穴的快感，让${target_name}恍惚失神甚至语无论次了起来……`,
              `${target_name}因为后穴的快感，一边呻吟一边向${player_name}求饶着……`,
              `${target_name}一心想要服侍${player_name}，但是快感太过强烈，似乎让他忘记了自己的目的……`,
            ][rand_n(3)],
          ); // PRINTDATAL
        }
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-27-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await era.print(
            [
              `「啊！魔王大人…喜…喜欢这里吗？那…那么……用坏了也没关系♡嗯…嗯啊啊啊～♡♡」`,
              `「虽然…用…这里…承欢……很羞耻…但是…只要您喜欢的话……${sc()}……嗯♡…嗯啊…啊啊～♡♡」`,
              `「用这个…污秽的地方……伺候尊贵的魔王大人…真的可以吗？……嗯♡…嗯啊…啊啊～♡♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await era.print(
            [
              `比起自己肉体的愉悦，${target_name}似乎先顾虑着${player_name}的感受……`,
              `${target_name}努力地摆动着腰身，竭尽全力地想要让${player_name}觉得舒服……`,
              `尽管${target_name}气喘吁吁，但仍时不时观察照顾着${player_name}的感受……`,
            ][rand_n(3)],
          ); // PRINTDATAL
        }
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「不…不要……屁股…感觉好奇怪啊…唔！嗯……啊…啊啊啊！」`,
            `「太……太深了……不……不行！嗯……啊…啊啊啊！」`,
            `「停……停下来啊……后面…会…会……啊…啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.print(
          [
            `「喜欢侵犯屁股的变态！去死！……唔！……不……好痛！……啊啊！」`,
            `「拔…拔出去啊！好痛！不…不要再进来了！……啊！……啊啊！」`,
            `「不！不要啊！要……要坏掉了……唔！……不……好痛！……啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await era.print(
          [
            `${target_name}发出了凄惨的悲鸣……`,
            `挣扎无用的${target_name}流下了屈辱的泪水……`,
            `即使${target_name}死命的挣扎，也无法改变被侵犯的事实……`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  /** COM 28：对面座位肛交 */
  async com_28(rand) {
    const { player_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(329) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k15_com_kojo['com-28-1']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        !era_flag.assiplay
      ) {
        await k15_com_kojo['com-28-2']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      } else {
        await k15_com_kojo['com-28-3']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(329, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「后面…被…塞得满满的感觉……真是…太棒了♡嗯…嗯啊啊啊～♡♡」`,
            `「弄…弄坏也……可以…用力……还……还要♡嗯…嗯啊啊啊～♡♡」`,
            `「用屁股……高潮的话……是不是很……变态？但……但是♡嗯…嗯啊啊啊～♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-28-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「真是…喜…喜欢……用这里吗？…唔…嗯啊…啊啊～♡♡」`,
            `「不…不要……太…用力哦…就…就是这样♡嗯…嗯啊啊啊～♡♡」`,
            `「不……不可以…太深了……轻…轻点呀♡……嗯…嗯啊啊啊～♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-28-5']({ TARGET: target_name });
        } else {
          await era.print(
            [
              `「嗯！呀！抱…抱歉…实在…是因为…太舒服了…嗯♡…嗯啊…啊啊～♡♡」`,
              `「啊～因为…是魔王大人……所以即使是……这种地方也……嗯♡…嗯啊…啊啊～♡♡」`,
              `「这里…也…想要热腾腾的……啊！${sc()}…真是太贪心了…嗯♡…嗯啊…啊啊～♡♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await era.print(
            [
              `来自后穴的快感，让${target_name}恍惚失神甚至语无论次了起来……`,
              `${target_name}因为后穴的快感，一边呻吟一边向${player_name}求饶着……`,
              `${target_name}一心想要服侍${player_name}，但是快感太过强烈，似乎让他忘记了自己的目的……`,
            ][rand_n(3)],
          ); // PRINTDATAL
        }
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-28-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await era.print(
            [
              `「啊！魔王大人…喜…喜欢这里吗？那…那么……用坏了也没关系♡嗯…嗯啊啊啊～♡♡」`,
              `「虽然…用…这里…承欢……很羞耻…但是…只要您喜欢的话……${sc()}……嗯♡…嗯啊…啊啊～♡♡」`,
              `「用这个…污秽的地方……伺候尊贵的魔王大人…真的可以吗？……嗯♡…嗯啊…啊啊～♡♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await era.print(
            [
              `比起自己肉体的愉悦，${target_name}似乎先顾虑着${player_name}的感受……`,
              `${target_name}努力地摆动着腰身，竭尽全力地想要让${player_name}觉得舒服……`,
              `尽管${target_name}气喘吁吁，但仍时不时观察照顾着${player_name}的感受……`,
            ][rand_n(3)],
          ); // PRINTDATAL
        }
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「不…不要……屁股…感觉好奇怪啊…唔！嗯……啊…啊啊啊！」`,
            `「太……太深了……不……不行！嗯……啊…啊啊啊！」`,
            `「停……停下来啊……后面…会…会……啊…啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.print(
          [
            `「喜欢侵犯屁股的变态！去死！……唔！……不……好痛！……啊啊！」`,
            `「拔…拔出去啊！好痛！不…不要再进来了！……啊！……啊啊！」`,
            `「不！不要啊！要……要坏掉了……唔！……不……好痛！……啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await era.print(
          [
            `${target_name}发出了凄惨的悲鸣……`,
            `挣扎无用的${target_name}流下了屈辱的泪水……`,
            `即使${target_name}死命的挣扎，也无法改变被侵犯的事实……`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(329, 2);
      }
      return 0;
    }
  }

  /** COM 29：背面座位肛交 */
  async com_29(rand) {
    const { player_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(330) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k15_com_kojo['com-29-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        !era_flag.assiplay
      ) {
        await k15_com_kojo['com-29-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k15_com_kojo['com-29-3']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(330, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「后面…被…塞得满满的感觉……真是…太棒了♡嗯…嗯啊啊啊～♡♡」`,
            `「弄…弄坏也……可以…用力……还……还要♡嗯…嗯啊啊啊～♡♡」`,
            `「用屁股……高潮的话……是不是很……变态？但……但是♡嗯…嗯啊啊啊～♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-29-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(330, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「真是…喜…喜欢……用这里吗？…唔…嗯啊…啊啊～♡♡」`,
            `「不…不要……太…用力哦…就…就是这样♡嗯…嗯啊啊啊～♡♡」`,
            `「不……不可以…太深了……轻…轻点呀♡……嗯…嗯啊啊啊～♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(330, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-29-5']({ TARGET: target_name });
        } else {
          await era.print(
            [
              `「嗯！呀！抱…抱歉…实在…是因为…太舒服了…嗯♡…嗯啊…啊啊～♡♡」`,
              `「啊～因为…是魔王大人……所以即使是……这种地方也……嗯♡…嗯啊…啊啊～♡♡」`,
              `「这里…也…想要热腾腾的……啊！${sc()}…真是太贪心了…嗯♡…嗯啊…啊啊～♡♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await era.print(
            [
              `来自后穴的快感，让${target_name}恍惚失神甚至语无论次了起来……`,
              `${target_name}因为后穴的快感，一边呻吟一边向${player_name}求饶着……`,
              `${target_name}一心想要服侍${player_name}，但是快感太过强烈，似乎让他忘记了自己的目的……`,
            ][rand_n(3)],
          ); // PRINTDATAL
        }
        EraChara.get(target).cflag.set(330, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-29-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await era.print(
            [
              `「啊！魔王大人…喜…喜欢这里吗？那…那么……用坏了也没关系♡嗯…嗯啊啊啊～♡♡」`,
              `「虽然…用…这里…承欢……很羞耻…但是…只要您喜欢的话……${sc()}……嗯♡…嗯啊…啊啊～♡♡」`,
              `「用这个…污秽的地方……伺候尊贵的魔王大人…真的可以吗？……嗯♡…嗯啊…啊啊～♡♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await era.print(
            [
              `比起自己肉体的愉悦，${target_name}似乎先顾虑着${player_name}的感受……`,
              `${target_name}努力地摆动着腰身，竭尽全力地想要让${player_name}觉得舒服……`,
              `尽管${target_name}气喘吁吁，但仍时不时观察照顾着${player_name}的感受……`,
            ][rand_n(3)],
          ); // PRINTDATAL
        }
        EraChara.get(target).cflag.set(330, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「不…不要……屁股…感觉好奇怪啊…唔！嗯……啊…啊啊啊！」`,
            `「太……太深了……不……不行！嗯……啊…啊啊啊！」`,
            `「停……停下来啊……后面…会…会……啊…啊啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(330, 3);
      } else if (
        EraChara.get(target).cflag.get(330) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.print(
          [
            `「喜欢侵犯屁股的变态！去死！……唔！……不……好痛！……啊啊！」`,
            `「拔…拔出去啊！好痛！不…不要再进来了！……啊！……啊啊！」`,
            `「不！不要啊！要……要坏掉了……唔！……不……好痛！……啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await era.print(
          [
            `${target_name}发出了凄惨的悲鸣……`,
            `挣扎无用的${target_name}流下了屈辱的泪水……`,
            `即使${target_name}死命的挣扎，也无法改变被侵犯的事实……`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(330, 2);
      }
      return 0;
    }
  }

  /** COM 30：手淫 */
  async com_30(rand) {
    const { player_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(331) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k15_com_kojo['com-30-1']();
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        !era_flag.assiplay
      ) {
        await k15_com_kojo['com-30-2']({ SELF: sc() });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k15_com_kojo['com-30-3']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      } else {
        await k15_com_kojo['com-30-4']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-30-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 ||
          era_flag.kojo_switch === 2) &&
        !era_flag.assiplay
      ) {
        await k15_com_kojo['com-30-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 ||
          era_flag.kojo_switch === 2) &&
        !era_flag.assiplay
      ) {
        await k15_com_kojo['com-30-7']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-30-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_com_kojo['com-30-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { player_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k15_com_kojo['com-31-1']();
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        !era_flag.assiplay
      ) {
        await k15_com_kojo['com-31-2']({ SELF: sc() });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k15_com_kojo['com-31-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k15_com_kojo['com-31-4']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-31-5']({ SELF: sc() });
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-31-6']();
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 ||
          era_flag.kojo_switch === 2) &&
        !era_flag.assiplay
      ) {
        await era.print(
          [
            `「嗯…咕啾……唔…好……好喜欢……魔王大人的………♡」`,
            `「嗯…咕啾……唔……魔王大人……舒服吗………♡」`,
            `「因为是魔王大人……所以…唔…咕啾……射…进嘴巴……也可以……♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-31-7']();
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_com_kojo['com-31-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  /** COM 32：乳交 */
  async com_32(rand) {
    const { player_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(333) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k15_com_kojo['com-32-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k15_com_kojo['com-32-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k15_com_kojo['com-32-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k15_com_kojo['com-32-4']({ TARGET: target_name, SELF: sc() });
      }
      EraChara.get(target).cflag.set(333, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「嗯啊～啊啊♡……光是用这里摩擦……就舒服到…想要高潮呢～♡♡」`,
            `「啊啊…变得好大…这么烫♡……快点啊……好想要呢～♡♡」`,
            `「还不能射吗？嗯……嗯啊～♡…好…想要热腾腾的牛奶啊～♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-32-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(333) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-32-6']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-32-7']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await era.print(
            [
              `「能服侍魔王大人实在是太幸福了！……嗯啊！这个热度……好棒……好舒服呢～♡♡」`,
              `「魔王大人觉得舒服吗？${sc()}觉得很舒服哦！似乎……一直做下去也可以呢～♡♡」`,
              `「这样子夹可以吗？如果……想要射在上面…也可以的哦～♡♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await k15_com_kojo['com-32-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-32-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_com_kojo['com-32-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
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
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        await era.printAndWait('');
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        await era.printAndWait('');
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(334, 2);
      }
      return 0;
    }
  }

  /** COM 34：骑乘位 */
  async com_34(rand) {
    const { master_name, player_name, rand_n, sc, target, target_name } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(335) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-34-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          !era_flag.assiplay
        ) {
          await k15_com_kojo['com-34-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k15_com_kojo['com-34-3']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-34-4']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          !era_flag.assiplay
        ) {
          await k15_com_kojo['com-34-5']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await k15_com_kojo['com-34-6']({
            TARGET: target_name,
            SELF: sc(),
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
        await era.print(
          [
            `「嗯…哈啊…好…好棒♡…快…快点…射进来啊♡…嗯…嗯啊……啊啊♡♡」`,
            `「嗯…啊啊♡……顶……顶进来了♡……好…好烫……还…还要！…嗯♡……啊啊♡♡」`,
            `「全部…都……都进来了♡嗯……啊！好……好舒服…嗯…嗯啊……啊啊♡♡」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-34-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-34-8']();
          await k15_com_kojo['com-34-9']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
            MASTER: master_name,
          });
        } else {
          await era.print(
            [
              `「魔王大人……觉得舒服吗？如果想要快一点……${sc()}…${sc()}也……嗯……啊啊♡」`,
              `「嗯…啊啊……顶……顶进来了♡……魔王大人…${sc()}……${sc()}……嗯♡……啊啊♡♡」`,
              `「全部…都……都进来了♡嗯……啊！好……好舒服…不愧是……魔王大人的……嗯……啊啊♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await k15_com_kojo['com-34-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.print(
          [
            `「唔…不……不要这么…顶…${sc()}…${sc()}会……嗯……啊啊……不……」`,
            `「嗯…啊啊……顶……顶进来了……好…深……不……不行……啊啊」`,
            `「要…要被顶穿了……嗯……啊啊！不…不可以动……嗯……啊啊！」`,
          ][rand_n(3)],
        ); // PRINTDATAL
        await k15_com_kojo['com-34-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-34-12']();
        await k15_com_kojo['com-34-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_com_kojo['com-34-14']({
          TARGET: target_name,
          PLAYER: player_name,
        });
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
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(336, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(336) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(336, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(336, 3);
      } else if (
        EraChara.get(target).cflag.get(336) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(336, 2);
      }
      return 0;
    }
  }

  /** COM 36：骑乘位肛交 */
  async com_36(rand) {
    const { master_name, player_name, rand_n, sc, target, target_name } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(337) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k15_com_kojo['com-36-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        !era_flag.assiplay
      ) {
        await k15_com_kojo['com-36-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k15_com_kojo['com-36-3']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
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
          await k15_com_kojo['com-36-4']();
        } else {
          await k15_com_kojo['com-36-5']();
        }
        await k15_com_kojo['com-36-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(337, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-36-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-36-8']();
          await k15_com_kojo['com-36-9']({ TARGET: target_name, SELF: sc() });
        } else {
          await era.print(
            [
              `「魔王大人…太…太棒了♡…抱…抱歉…要…要高潮了♡……啊……啊啊啊♡♡」`,
              `「嗯…啊啊……顶……顶进来了♡……魔王大人…请…请射在里面♡……嗯♡……啊啊♡♡」`,
              `「屁股…好奇怪啊♡嗯……啊！好……好棒…不愧是……魔王大人的……嗯……啊啊♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await k15_com_kojo['com-36-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assiplay) {
          await k15_com_kojo['com-36-11']();
          await k15_com_kojo['com-36-12']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
            MASTER: master_name,
          });
        } else {
          await era.print(
            [
              `「魔王大人……觉得舒服吗？如果想要快一点……${sc()}…${sc()}也……嗯……啊啊♡」`,
              `「嗯…啊啊……顶……顶进来了♡……魔王大人…${sc()}……${sc()}……嗯♡……啊啊♡♡」`,
              `「全部…都……都进来了♡嗯……啊！好……好舒服♡…不愧是……魔王大人的……嗯……啊啊♡」`,
            ][rand_n(3)],
          ); // PRINTDATAL
          await k15_com_kojo['com-36-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-36-14']({ TARGET: target_name });
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k15_com_kojo['com-36-15']({
          TARGET: target_name,
          PLAYER: player_name,
        });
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
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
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

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { sc, target, target_name } = bind_ctx(rand);
    if (
      EraChara.get(target).cflag.get(341) === 0 &&
      !(
        EraChara.get(target).talent.get(76) ||
        EraChara.get(target).talent.get(85)
      )
    ) {
      await k15_com_kojo['com-40-1']({ TARGET: target_name });
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-40-2']({ TARGET: target_name });
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-40-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(341, 4);
        return 0;
      } else if (
        EraChara.get(target).mark.get(0) === 3 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k15_com_kojo['com-40-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(341, 3);
        return 0;
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 &&
        era_flag.kojo_switch === 2
      ) {
        await k15_com_kojo['com-40-5']({ SELF: sc() });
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
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(342, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(342, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(342, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(342, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(342, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(342, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(342, 3);
      } else if (
        EraChara.get(target).cflag.get(342) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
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
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(343, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(343, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(343, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(343, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(343, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(343, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(343, 3);
      } else if (
        EraChara.get(target).cflag.get(343) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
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
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(344, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(344, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(344, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(344, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(344, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(344, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 2 ||
            era_flag.kojo_switch === 2)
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
    } else if (EraChara.get(target).tequip.get(43) === 0) {
      if (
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
  }

  /** COM 44：绳子 */
  async com_44(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(44)) {
      if (EraChara.get(target).cflag.get(345) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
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
          await era.printAndWait('');
          EraChara.get(target).cflag.set(345, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(345, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(345, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(345, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(345, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(345, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(345, 3);
        } else if (
          EraChara.get(target).cflag.get(345) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(345, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(44) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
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
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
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
          await era.printAndWait('');
          EraChara.get(target).cflag.set(346, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(346, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(346, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(346, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(346, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(346, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(346, 3);
        } else if (
          EraChara.get(target).cflag.get(346) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(346, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(45) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(386) < 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(386, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(386, 2);
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(386, 1);
      }
      return 0;
    }
  }

  /** COM 46：灌肠+肛塞 */
  async com_46(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(46)) {
      if (EraChara.get(target).cflag.get(347) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-46-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k15_com_kojo['com-46-2']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k15_com_kojo['com-46-3']();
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
          await k15_com_kojo['com-46-4']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-46-5']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-46-6']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-46-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-46-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 3);
        } else if (
          EraChara.get(target).cflag.get(347) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k15_com_kojo['com-46-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(46) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3
        ) {
          await k15_com_kojo['com-46-10']({ TARGET: target_name });
          if (EraChara.get(target).exp.get(53) >= 5) {
            await k15_com_kojo['com-46-11']();
          }
        } else {
          await k15_com_kojo['com-46-12']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3
        ) {
          await k15_com_kojo['com-46-13']({ TARGET: target_name });
        } else {
          await k15_com_kojo['com-46-14']({ TARGET: target_name });
        }
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        EraChara.get(target).abl.get(21) >= 3
      ) {
        await k15_com_kojo['com-46-15']({ TARGET: target_name });
      } else {
        await k15_com_kojo['com-46-16']({ TARGET: target_name });
      }
    }
  }

  /** COM 55：放置ＰＬＡＹ */
  async com_55(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(356) === 0) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(356, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(356, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(356, 3);
      } else if (
        EraChara.get(target).cflag.get(356) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(356, 2);
      }
      return 0;
    }
  }

  /** COM 56：交谈 */
  async com_56(rand) {
    const { player_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(357) === 0) {
      if (EraChara.get(target).tequip.get(53)) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-56-1']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k15_com_kojo['com-56-2']({ TARGET: target_name, SELF: sc() });
        } else {
          await k15_com_kojo['com-56-3']({ TARGET: target_name });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k15_com_kojo['com-56-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (era_flag.assiplay) {
            await k15_com_kojo['com-56-5']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k15_com_kojo['com-56-6']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k15_com_kojo['com-56-7']({ TARGET: target_name, SELF: sc() });
        }
      }
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53)) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-56-8']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-56-9']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k15_com_kojo['com-56-10']({ TARGET: target_name });
          EraChara.get(target).cflag.set(357, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k15_com_kojo['com-56-11']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          if (era_flag.assiplay) {
            await k15_com_kojo['com-56-12']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k15_com_kojo['com-56-13']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          }
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k15_com_kojo['com-56-14']({ TARGET: target_name });
          EraChara.get(target).cflag.set(357, 2);
        }
      }
      return 0;
    }
  }

  /** COM 69：六九式 */
  async com_69(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(364) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(364, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(364, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(364, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(364) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(364, 3);
      } else if (
        EraChara.get(target).cflag.get(364) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(364, 2);
      }
      return 0;
    }
  }

  /** COM 80：强制口交 */
  async com_80(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(381) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(381, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(381) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(381, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(381) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(381, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(381) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(381, 3);
      } else if (
        EraChara.get(target).cflag.get(381) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(381, 2);
      }
      return 0;
    }
  }

  /** COM 87：穿环 */
  async com_87(rand) {
    const { target } = bind_ctx(rand);
    const P = piercing_state.p;

    if (EraChara.get(target).cflag.get(348) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).cflag.get(7) & P) {
          await era.printAndWait('');

          if (P === 1) {
            await era.printAndWait('');
          } else if (P === 2) {
            await era.printAndWait('');
          } else if (P === 4) {
            await era.printAndWait('');
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (P === 16) {
            await era.printAndWait('');
          } else if (P === 32) {
            await era.printAndWait('');
          } else if (P === 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).cflag.get(7) & P) {
          await era.printAndWait('');

          if (P === 1) {
            await era.printAndWait('');
          } else if (P === 2) {
            await era.printAndWait('');
          } else if (P === 4) {
            await era.printAndWait('');
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (P === 16) {
            await era.printAndWait('');
          } else if (P === 32) {
            await era.printAndWait('');
          } else if (P === 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).cflag.get(7) & P) {
          await era.printAndWait('');

          if (P === 1) {
            await era.printAndWait('');
          } else if (P === 2) {
            await era.printAndWait('');
          } else if (P === 4) {
            await era.printAndWait('');
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (P === 16) {
            await era.printAndWait('');
          } else if (P === 32) {
            await era.printAndWait('');
          } else if (P === 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
      }
      EraChara.get(target).cflag.set(348, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await era.printAndWait('');
          } else if (P === 2) {
            await era.printAndWait('');
          } else if (P === 4) {
            await era.printAndWait('');
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (P === 16) {
            await era.printAndWait('');
          } else if (P === 32) {
            await era.printAndWait('');
          } else if (P === 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(348, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await era.printAndWait('');
          } else if (P === 2) {
            await era.printAndWait('');
          } else if (P === 4) {
            await era.printAndWait('');
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (P === 16) {
            await era.printAndWait('');
          } else if (P === 32) {
            await era.printAndWait('');
          } else if (P === 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(348, 3);
      } else if (
        EraChara.get(target).cflag.get(348) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await era.printAndWait('');
          } else if (P === 2) {
            await era.printAndWait('');
          } else if (P === 4) {
            await era.printAndWait('');
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (P === 16) {
            await era.printAndWait('');
          } else if (P === 32) {
            await era.printAndWait('');
          } else if (P === 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(348, 2);
      }
    }
    return 0;
  }

  /** COM 123：乳夹口交 */
  async com_123(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(360) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(360, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(360, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(360, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(360) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(360, 3);
      } else if (
        EraChara.get(target).cflag.get(360) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(360, 2);
      }
      return 0;
    }
  }

  /** COM 124：深喉 */
  async com_124(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(365) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(365, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(365) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(365, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(365, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(365) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(365, 3);
      } else if (
        EraChara.get(target).cflag.get(365) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(365, 2);
      }
      return 0;
    }
  }

  /** COM 125：口交时自慰 */
  async com_125(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(361) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(361, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(361, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(361, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(361) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(361, 3);
      } else if (
        EraChara.get(target).cflag.get(361) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(361, 2);
      }
      return 0;
    }
  }

  /** COM 126：手搓口交 */
  async com_126(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(362) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(362, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(362, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(362, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(362) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(362, 3);
      } else if (
        EraChara.get(target).cflag.get(362) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(362, 2);
      }
      return 0;
    }
  }

  /** COM 127：真空口交 */
  async com_127(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(363) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(363, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(363, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(365) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(363, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        EraChara.get(target).cflag.set(363, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(363, 2);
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
const kojo_message_com_15 = async (rand) =>
  new KojoK15(15).kojo_message_com(rand);

// 模块装载即登记口上类（这是本模块唯一的启动副作用：分发按键查工厂
// 事件接线在 kojo-system.js 一处完成。
register_kojo(15, KojoK15);

module.exports = {
  KojoK15,
  kojo_message_com_15,
  k15_kojo2,
  dog_kojo_15,
  colosseum_kojo_15,
  kojo_message_palamcng_15,
  kojo_message_markcng_15,
  self_kojo_k15,
  dungeon_ryouzyoku_k15,
  dungeon_ryouzyoku_after_k15,
  benki_koujo_k15,
  dungeon_victory_k15,
  dungeon_attack_k15,
  ntr_koujo_k15,
  exucution_koujo_k15,
  museum_koujo_k15,
  banishment_koujo_k15,
  public_exucution_koujo_k15,
  grotesque_koujo_k15,
  enterenemy_koujo_k15,
  gohoubi_request_koujo_k15,
  gohoubi_after_koujo_k15,
  osioki_koujo_k15,
  gobi_koujo_k15,
};
