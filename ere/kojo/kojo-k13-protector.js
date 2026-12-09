/* eslint-disable no-irregular-whitespace, no-dupe-else-if */
/**
 * @file 庇护者性格口上 K13：EVENTTRAIN 主体 + 指令口上
 *       「口上存在标志」一档已删除——分发按 `get_kojo_num` 的编号查工厂。
 *
 * == 头部检查（KOJO_MESSAGE_COM_13，与模板七条不同） ==
 *
 * ①TEQUIP:45 && SELECTCOM!=45 → return 0；②TFLAG:899（失神）→ return 0；
 * ③TEQUIP:89 → CALL DOG_KOJO_13, return 0；④TEQUIP:55 → CALL
 * COLOSSEUM_KOJO_13, return 0。ASSI 检查未实现（助手调教时照常出声）；
 * TALENT:9 与 TEQUIP:90 本函数不读。
 *
 * == 指令口上 ==
 *
 * 指令口上不再是一个按 SELECTCOM 逐段 if 的巨型函数：每个指令一个
 * `com_<编号>` 方法，由工厂的 `run_select_com` 按训练指令枚举
 * （`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND`）反查；上面四道检查搬进
 * `header_checks`，共用读取面由 `bind_ctx(rand)` 提供（本文件原有同名函数，
 * 补上 `clitoris_word` 一项。模块导出的 `kojo_message_com_13` 是薄壳，走
 * 基类模板方法（头部检查 → 指令方法）。
 *
 * == 混写条件的读法（运算符序列同层不交叉） ==
 *
 * EVENTTRAIN 屈服Lv2/Lv3/淫乱的 `TALENT:157 && TALENT:110 || TALENT:114 ||
 * TALENT:119`：旧引擎的 && 与 || 同优先级、左结合，读作
 * `((TALENT:157 && TALENT:110) || TALENT:114) || TALENT:119`。该层的运算符序列
 * 是「`&&` … `||` … `||`」，`||` 之后没有 `&&`，左折叠与 C 式分组得到同一棵树
 * ——两种读法在一切取值上同值，故采用当前分组写法。
 *
 * == EVENTEND 淫乱体力>=500 分支的返回值 ==
 *
 * 该分支出完台词后没有单独 return 1，落到函数末尾的 return 0。事件分发的
 * emit 不读处理器返回值，返回 0 与返回 1 在游戏内不可区分，故不补
 * return 1。
 *
 * SELL_MATURO_K0 成熟出售真身已 接通。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const { sell_maturo_k0 } = require('#/system/stronghold/sell-maturo-k0');
const era_flag = require('#/era-utils/era-flag');
const { get_look_info } = require('#/system/chara/look-info');
const { heart, self_call } = require('#/kojo/kojo-text');
const { gobi_text } = require('#/data/gobi-koujo-const');
const kojo_event = require('#/utils/self-kojo-event');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { PALAMLV } = require('#/data/palam-level-const');
const { KojoBase } = require('#/kojo/kojo-base');
const { register_kojo, run_select_com } = require('#/kojo/kojo-factory');
const k13_event_train_kojo = require('#/kojo/kojo-k13-protector/event-train.kojo');
const k13_event_end_kojo = require('#/kojo/kojo-k13-protector/event-end.kojo');
const k13_dog_kojo = require('#/kojo/kojo-k13-protector/dog.kojo');
const k13_palamcng_kojo = require('#/kojo/kojo-k13-protector/palamcng.kojo');
const k13_syasei_kojo = require('#/kojo/kojo-k13-protector/syasei.kojo');
const k13_markcng_kojo = require('#/kojo/kojo-k13-protector/markcng.kojo');
const k13_self_kojo = require('#/kojo/kojo-k13-protector/self.kojo');
const k13_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k13-protector/dungeon-ryouzyoku.kojo');
const k13_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k13-protector/dungeon-ryouzyoku-after.kojo');
const k13_benki_kojo = require('#/kojo/kojo-k13-protector/benki.kojo');
const k13_dungeon_victory_kojo = require('#/kojo/kojo-k13-protector/dungeon-victory.kojo');
const k13_dungeon_attack_kojo = require('#/kojo/kojo-k13-protector/dungeon-attack.kojo');
const k13_colosseum_kojo = require('#/kojo/kojo-k13-protector/colosseum.kojo');
const k13_ntr_kojo = require('#/kojo/kojo-k13-protector/ntr.kojo');
const k13_execution_kojo = require('#/kojo/kojo-k13-protector/execution.kojo');
const k13_museum_kojo = require('#/kojo/kojo-k13-protector/museum.kojo');
const k13_banishment_kojo = require('#/kojo/kojo-k13-protector/banishment.kojo');
const k13_public_execution_kojo = require('#/kojo/kojo-k13-protector/public-execution.kojo');
const k13_enterenemy_kojo = require('#/kojo/kojo-k13-protector/enterenemy.kojo');
const k13_gohoubi_request_kojo = require('#/kojo/kojo-k13-protector/gohoubi-request.kojo');
const k13_gohoubi_after_kojo = require('#/kojo/kojo-k13-protector/gohoubi-after.kojo');
const k13_com_kojo = require('#/kojo/kojo-k13-protector/com.kojo');

function bind_ctx(rand, target = era_flag.target) {
  const rand_n = rand ?? default_rand;
  const assi = era_flag.assi;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const assi_name = assi >= 0 ? chara_name(assi) : ''; // %SAVESTR:ASSI%
  const master_name = chara_name(0); // %NAME:MASTER%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  const clitoris_word = (cid) =>
    EraChara.get(cid).talent.get(122) !== 0 ? '阴茎' : '阴核';
  return {
    clitoris_word,
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
  };
}

// eventtrain_k13：EVENTTRAIN NORMAL 档
async function eventtrain_k13(rand) {
  const { rand_n, target, target_name, master_name, sc } = bind_ctx(rand);
  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  if (EraChara.get(target).cflag.get(201) === 0) {
    await k13_event_train_kojo['event-train-10']();

    if (rand_n(2) === 0 && EraChara.get(target).talent.get(157)) {
      await k13_event_train_kojo['event-train-7']();

      if (
        EraChara.get(target).talent.get(200) === 1 ||
        EraChara.get(target).talent.get(205) === 1
      ) {
        await k13_event_train_kojo['event-train-1']();
      } else if (
        EraChara.get(target).talent.get(201) === 1 ||
        EraChara.get(target).talent.get(206) === 1
      ) {
        await k13_event_train_kojo['event-train-2']({ SELF: sc() });
      } else if (
        EraChara.get(target).talent.get(202) === 1 ||
        EraChara.get(target).talent.get(207) === 1
      ) {
        await k13_event_train_kojo['event-train-3']();
      } else if (
        EraChara.get(target).talent.get(203) === 1 ||
        EraChara.get(target).talent.get(208) === 1
      ) {
        await k13_event_train_kojo['event-train-4']({ SELF: sc() });
      }

      if (rand_n(2) === 0) {
        await k13_event_train_kojo['event-train-5']({ TARGET: target_name });
      } else {
        await k13_event_train_kojo['event-train-6']({ TARGET: target_name });
      }
    } else {
      await k13_event_train_kojo['event-train-9']({ SELF: sc() });
      if (EraChara.get(target).talent.get(157)) {
        await k13_event_train_kojo['event-train-8']();
      }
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
      await k13_event_train_kojo['event-train-11']({ SELF: sc() });

      EraChara.get(target).cflag.set(650, 0);
    } else {
      await k13_event_train_kojo['event-train-13']({ SELF: sc() });
      if (EraChara.get(target).talent.get(157)) {
        await k13_event_train_kojo['event-train-12']();
      }

      EraChara.get(target).cflag.set(650, 0);
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) === 1
  ) {
    await k13_event_train_kojo['event-train-19']();
    if (EraChara.get(target).talent.get(157)) {
      await k13_event_train_kojo['event-train-16']({ SELF: sc() });

      if (
        EraChara.get(target).talent.get(110) ||
        EraChara.get(target).talent.get(114) ||
        EraChara.get(target).talent.get(119)
      ) {
        await k13_event_train_kojo['event-train-14']({ TARGET: target_name });
      } else {
        await k13_event_train_kojo['event-train-15']({ TARGET: target_name });
      }
      await k13_event_train_kojo['event-train-17']();
    } else {
      await k13_event_train_kojo['event-train-18']();
    }
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) === 2
  ) {
    await k13_event_train_kojo['event-train-23']();
    if (
      (EraChara.get(target).talent.get(157) &&
        EraChara.get(target).talent.get(110)) ||
      EraChara.get(target).talent.get(114) ||
      EraChara.get(target).talent.get(119)
    ) {
      await k13_event_train_kojo['event-train-20']({
        SELF: sc(),
        TARGET: target_name,
        MASTER: master_name,
      });
    } else {
      await k13_event_train_kojo['event-train-22']({
        SELF: sc(),
        TARGET: target_name,
      });
      if (EraChara.get(target).talent.get(157)) {
        await k13_event_train_kojo['event-train-21']({ SELF: sc() });
      }
    }
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k13_event_train_kojo['event-train-27']();
    if (
      (EraChara.get(target).talent.get(157) &&
        EraChara.get(target).talent.get(110)) ||
      EraChara.get(target).talent.get(114) ||
      EraChara.get(target).talent.get(119)
    ) {
      await k13_event_train_kojo['event-train-24']({
        SELF: sc(),
        MASTER: master_name,
      });
    } else {
      await k13_event_train_kojo['event-train-26']({ SELF: sc() });
      if (EraChara.get(target).talent.get(157)) {
        await k13_event_train_kojo['event-train-25']({ SELF: sc() });
      }
    }
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k13_event_train_kojo['event-train-31']();
    if (
      (EraChara.get(target).talent.get(157) &&
        EraChara.get(target).talent.get(110)) ||
      EraChara.get(target).talent.get(114) ||
      EraChara.get(target).talent.get(119)
    ) {
      await k13_event_train_kojo['event-train-28']({ SELF: sc() });
    } else {
      await k13_event_train_kojo['event-train-30']({ SELF: sc() });
      if (EraChara.get(target).talent.get(157)) {
        await k13_event_train_kojo['event-train-29']();
      }
    }
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) === 1
  ) {
    await k13_event_train_kojo['event-train-32']({ SELF: sc() });

    EraChara.get(target).cflag.set(201, 6);
    return 1;
  } else if (era_flag.assi < 0) {
    await k13_kojo2(rand);
  } else {
    await k13_kojo2(rand);
  }
}

// k13_kojo2
async function k13_kojo2(rand) {
  const { rand_n, target, sc } = bind_ctx(rand);

  if (EraChara.get(target).mark.get(3) === 3 && era_flag.kojo_switch === 2) {
    await k13_event_train_kojo['repeat-2']({ SELF: sc() });
    if (EraChara.get(target).talent.get(157)) {
      await k13_event_train_kojo['repeat-1']({ SELF: sc() });
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 0 &&
    era_flag.kojo_switch === 2
  ) {
    await k13_event_train_kojo['repeat-9']();
    if (rand_n(2) === 0) {
      k13_event_train_kojo['repeat-3']({ SELF: sc() });
      await k13_event_train_kojo['repeat-4']();
    } else {
      await k13_event_train_kojo['repeat-5']({ SELF: sc() });
    }
    if (EraChara.get(target).talent.get(157)) {
      if (rand_n(3) === 0) {
        await k13_event_train_kojo['repeat-6']({ SELF: sc() });
      } else if (rand_n(2) === 0) {
        await k13_event_train_kojo['repeat-7']({ SELF: sc() });
      } else {
        await k13_event_train_kojo['repeat-8']({ SELF: sc() });
      }
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k13_event_train_kojo['repeat-14']();
    if (rand_n(2) === 0) {
      k13_event_train_kojo['repeat-10']({ SELF: sc() });
      await k13_event_train_kojo['repeat-11']();
    } else {
      await k13_event_train_kojo['repeat-12']({ SELF: sc() });
    }
    if (EraChara.get(target).talent.get(157)) {
      await k13_event_train_kojo['repeat-13']({ SELF: sc() });
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    era_flag.kojo_switch === 2
  ) {
    await k13_event_train_kojo['repeat-16']({ SELF: sc() });
    if (EraChara.get(target).talent.get(157)) {
      await k13_event_train_kojo['repeat-15']({ SELF: sc() });
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0 &&
    era_flag.kojo_switch === 2
  ) {
    await k13_event_train_kojo['repeat-18']({ SELF: sc() });
    if (EraChara.get(target).talent.get(157)) {
      await k13_event_train_kojo['repeat-17']({ SELF: sc() });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k13_event_train_kojo['repeat-22']();

    if (rand_n(3) === 0) {
      await k13_event_train_kojo['repeat-19']({ SELF: sc() });
    } else if (rand_n(2) === 0) {
      await k13_event_train_kojo['repeat-20']({ SELF: sc() });
    } else {
      await k13_event_train_kojo['repeat-21']({ SELF: sc() });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k13_event_train_kojo['repeat-26']();

    if (rand_n(3) === 0) {
      await k13_event_train_kojo['repeat-23']({ SELF: sc() });
    } else if (rand_n(2) === 0) {
      await k13_event_train_kojo['repeat-24']({ SELF: sc() });
    } else {
      await k13_event_train_kojo['repeat-25']({ SELF: sc() });
    }
    return 1;
  }
  return 0;
}

// eventend_k13：EVENTEND NORMAL 档
async function eventend_k13(rand) {
  const { rand_n, target, target_name, sc } = bind_ctx(rand);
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
    await k13_event_end_kojo['event-end-2']({ SELF: sc() });
    if (EraChara.get(target).talent.get(157)) {
      await k13_event_end_kojo['event-end-1']({ SELF: sc() });
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k13_event_end_kojo['event-end-9']();
    if (rand_n(3) === 0) {
      k13_event_end_kojo['event-end-3']();
      await k13_event_end_kojo['event-end-4']();
    } else if (rand_n(2) === 0) {
      k13_event_end_kojo['event-end-5']();
      await k13_event_end_kojo['event-end-6']();
    } else {
      await k13_event_end_kojo['event-end-7']({ SELF: sc() });
    }
    if (EraChara.get(target).talent.get(157)) {
      await k13_event_end_kojo['event-end-8']({ SELF: sc() });
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k13_event_end_kojo['event-end-15']();
    if (
      EraChara.get(target).cflag.get(201) < 3 &&
      EraChara.get(target).mark.get(2) === 2
    ) {
      k13_event_end_kojo['event-end-10']();
      await k13_event_end_kojo['event-end-11']({
        SELF: sc(),
        TARGET: target_name,
      });
    } else {
      k13_event_end_kojo['event-end-12']({ SELF: sc() });
      await k13_event_end_kojo['event-end-13']({ SELF: sc() });
    }
    if (EraChara.get(target).talent.get(157)) {
      await k13_event_end_kojo['event-end-14']({ SELF: sc() });
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k13_event_end_kojo['event-end-17']({ SELF: sc() });
    if (EraChara.get(target).talent.get(157)) {
      await k13_event_end_kojo['event-end-16']({ SELF: sc() });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    await k13_event_end_kojo['event-end-18']({ SELF: sc() });
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    await k13_event_end_kojo['event-end-19']({ SELF: sc() });
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    await k13_event_end_kojo['event-end-20']({ SELF: sc() });
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    await k13_event_end_kojo['event-end-21']({ SELF: sc() });
    return 1;
  }
  return 0;
}

// dog_kojo_13
async function dog_kojo_13(rand) {
  const { rand_n, target, sc } = bind_ctx(rand);

  if (era_flag.selectcom === 0) {
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k13_dog_kojo['dog-1']();
      } else {
        await k13_dog_kojo['dog-2']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k13_dog_kojo['dog-3']({ SELF: sc() });
        EraChara.get(target).cflag.set(301, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k13_dog_kojo['dog-4']();
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_dog_kojo['dog-5']();
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_dog_kojo['dog-6']();
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_dog_kojo['dog-7']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k13_dog_kojo['dog-8']();
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 1) {
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(302, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 5) {
    if (EraChara.get(target).cflag.get(306) === 0) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(306, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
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
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(307, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 9) {
    if (EraChara.get(target).cflag.get(310) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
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
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(310, 6);
      } else if (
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

  if (era_flag.selectcom === 21) {
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k13_dog_kojo['dog-9']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k13_dog_kojo['dog-10']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k13_dog_kojo['dog-11']({ SELF: sc() });
        } else {
          await k13_dog_kojo['dog-12']({ SELF: sc() });
        }
      } else {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k13_dog_kojo['dog-13']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k13_dog_kojo['dog-14']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k13_dog_kojo['dog-15']();
        } else {
          await k13_dog_kojo['dog-16']();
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
          await k13_dog_kojo['dog-17']();
        } else if (rand_n(2) === 0) {
          await k13_dog_kojo['dog-18']();
        } else {
          await k13_dog_kojo['dog-19']();
        }
        EraChara.get(target).cflag.set(322, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k13_dog_kojo['dog-20']();
        } else if (rand_n(2) === 0) {
          await k13_dog_kojo['dog-21']();
        } else {
          await k13_dog_kojo['dog-22']();
        }
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k13_dog_kojo['dog-23']();
        } else if (rand_n(2) === 0) {
          await k13_dog_kojo['dog-24']();
        } else {
          await k13_dog_kojo['dog-25']();
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_dog_kojo['dog-26']();
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_dog_kojo['dog-27']();
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_dog_kojo['dog-28']();

        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 27) {
    if (EraChara.get(target).cflag.get(328) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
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
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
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
        EraChara.get(target).abl.get(16) >= 5 &&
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
        EraChara.get(target).abl.get(16) >= 5 &&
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
      (EraChara.get(target).cflag.get(338) < 3 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(444, 4);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(338) < 3 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(444, 3);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(338) < 2 || era_flag.kojo_switch === 2)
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
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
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
          await era.printAndWait('');
          EraChara.get(target).cflag.set(357, 5);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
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

// kojo_message_palamcng_13
async function kojo_message_palamcng_13(rand) {
  const { target, sc } = bind_ctx(rand);
  const clitoris_word = (cid) =>
    EraChara.get(cid).talent.get(122) !== 0 ? '阴茎' : '阴核';
  void rand;
  let P = 0;
  let A = 0;

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(899)) {
    return 0;
  }

  P = EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(221) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 50) {
        await k13_palamcng_kojo['palamcng-1']();
      } else {
        await k13_palamcng_kojo['palamcng-2']();
      }
    } else {
      if (era_flag.selectcom === 50) {
        await k13_palamcng_kojo['palamcng-3']();
      } else {
        await k13_palamcng_kojo['palamcng-4']();
      }
    }
    EraChara.get(target).cflag.set(221, 1);
  }

  P = EraChara.get(target).param.get(5) + EraChara.get(target).delta.get(5);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(222) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 51) {
        await k13_palamcng_kojo['palamcng-5']();
      } else {
        await k13_palamcng_kojo['palamcng-6']();
      }
    } else {
      if (era_flag.selectcom === 51) {
        await k13_palamcng_kojo['palamcng-7']();
      } else {
        await k13_palamcng_kojo['palamcng-8']({ SELF: sc() });
      }
    }
    EraChara.get(target).cflag.set(222, 1);
  }

  P = EraChara.get(target).param.get(8) + EraChara.get(target).delta.get(8);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(223) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k13_palamcng_kojo['palamcng-9']();
    } else {
      await k13_palamcng_kojo['palamcng-10']();
    }
    EraChara.get(target).cflag.set(223, 1);
  }

  P = EraChara.get(target).param.get(10) + EraChara.get(target).delta.get(10);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(224) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k13_palamcng_kojo['palamcng-11']({ SELF: sc() });
    } else {
      await k13_palamcng_kojo['palamcng-12']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    EraChara.get(target).nowex.get(0) > 0 &&
    EraChara.get(target).cflag.get(225) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k13_palamcng_kojo['palamcng-13']({
        CLITORIS: clitoris_word(target),
      });
    } else {
      await k13_palamcng_kojo['palamcng-14']({
        CLITORIS: clitoris_word(target),
      });
    }
    EraChara.get(target).cflag.set(225, 1);
  }

  if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k13_palamcng_kojo['palamcng-15']({ SELF: sc() });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k13_palamcng_kojo['palamcng-16']();
    } else {
      await k13_palamcng_kojo['palamcng-17']();
    }
    EraChara.get(target).cflag.set(226, 1);
  }

  if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k13_palamcng_kojo['palamcng-18']();
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k13_palamcng_kojo['palamcng-19']();
    } else {
      await k13_palamcng_kojo['palamcng-20']();
    }
    EraChara.get(target).cflag.set(227, 1);
  }

  if (
    EraChara.get(target).nowex.get(3) > 0 &&
    EraChara.get(target).cflag.get(228) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k13_palamcng_kojo['palamcng-21']();
    } else {
      await k13_palamcng_kojo['palamcng-22']();
    }
    EraChara.get(target).cflag.set(228, 1);
  }

  A = EraChara.get(target).delta.get(11) + EraChara.get(target).delta.get(12);
  if (era_tflag.get(3) === 1 && EraChara.get(target).cflag.get(229) === 0) {
    if (era_tflag.get(20) === 1) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (A < 500 || era_tflag.get(150) === 1)
      ) {
        await era.printAndWait('');
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (A < 500 || era_tflag.get(150) === 1)
      ) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    }
    EraChara.get(target).cflag.set(229, 1);
  }
}

// kojo_message_syasei_13
async function kojo_message_syasei_13(rand) {
  const { rand_n, target, sc } = bind_ctx(rand);

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(2) === 1) {
    if (EraChara.get(target).talent.get(76) === 1) {
      if (EraChara.get(target).talent.get(157)) {
        k13_syasei_kojo['syasei-1']();
        await k13_syasei_kojo['syasei-2']();
      } else {
        k13_syasei_kojo['syasei-3']();
        await k13_syasei_kojo['syasei-4']();
      }
    } else if (EraChara.get(target).talent.get(85)) {
      if (rand_n(2) === 0) {
        k13_syasei_kojo['syasei-5']();
        await k13_syasei_kojo['syasei-6']();
      } else {
        k13_syasei_kojo['syasei-7']();
        await k13_syasei_kojo['syasei-8']();
      }
      if (EraChara.get(target).talent.get(157)) {
        await k13_syasei_kojo['syasei-9']();
      }
    } else {
      if (EraChara.get(target).talent.get(157) && rand_n(3) === 0) {
        if (rand_n(2) === 0) {
          await k13_syasei_kojo['syasei-10']({ SELF: sc() });
        } else {
          await k13_syasei_kojo['syasei-11']();
        }
      } else {
        await k13_syasei_kojo['syasei-12']();
      }
    }
  }
}

// kojo_message_markcng_13
async function kojo_message_markcng_13(rand) {
  const { target, sc } = bind_ctx(rand);
  void rand;

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(22) === 3 && EraChara.get(target).cflag.get(297) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k13_markcng_kojo['markcng-1']();
    } else {
      await k13_markcng_kojo['markcng-2']();
    }
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) === 3 && EraChara.get(target).cflag.get(298) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k13_markcng_kojo['markcng-3']();
    } else {
      await k13_markcng_kojo['markcng-4']();
    }
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) === 3 && EraChara.get(target).cflag.get(299) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k13_markcng_kojo['markcng-5']({ SELF: sc() });
    } else {
      await k13_markcng_kojo['markcng-6']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) === 3 && EraChara.get(target).cflag.get(300) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k13_markcng_kojo['markcng-7']();
    } else {
      await k13_markcng_kojo['markcng-8']();
    }
    EraChara.get(target).cflag.set(300, 1);
  }
}

// self_kojo_k13
async function self_kojo_k13(ctx, rand) {
  const { target } = bind_ctx(rand);

  const Q = ctx.q;
  void rand;

  if (kojo_event.first_kiss_event === 1) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await era.printAndWait('');
    } else if (Q === 1) {
      await era.printAndWait('');
    } else if (Q === 2) {
      await era.printAndWait('');
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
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
      await era.printAndWait('');
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await era.printAndWait('');
      EraChara.get(target).cflag.set(264, 1);
    }
  }

  if (kojo_event.first_kiss_event === 5) {
    if (EraChara.get(target).cflag.get(265) < 1 || era_flag.kojo_switch === 2) {
      await era.printAndWait('');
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
    if (EraChara.get(target).talent.get(122) !== 1) {
      await sell_maturo_k0(target, {
        rand,
        price: ctx.sale_price || undefined,
      });
    }
  }

  if (kojo_event.first_kiss_event === 9) {
    await k13_self_kojo['self-1']();
    await era.printAndWait('');
    await k13_self_kojo['self-2']();
  }

  if (kojo_event.first_kiss_event === 10) {
    await k13_self_kojo['self-3']();
    await era.printAndWait('');
    await k13_self_kojo['self-4']();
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
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(272, 1);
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

// dungeon_ryouzyoku_k13
async function dungeon_ryouzyoku_k13(rand) {
  const { target, sc } = bind_ctx(rand);

  void rand;

  if (EraChara.get(target).talent.get(0) === 1) {
    await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-8']({ SELF: sc() });

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-4']({ SELF: sc() });

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']({ SELF: sc() });
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-3']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-5']({ SELF: sc() });
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-6']({ SELF: sc() });
    } else {
      await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-7']();
    }
  } else {
    await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-16']({ SELF: sc() });

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-9']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-12']({ SELF: sc() });

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-10']();
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-11']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-13']({ SELF: sc() });
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-14']({ SELF: sc() });
    } else {
      await k13_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-15']();
    }
  }

  return 0;
}

// dungeon_ryouzyoku_after_k13
async function dungeon_ryouzyoku_after_k13(rand) {
  const { target, sc } = bind_ctx(rand);

  void rand;

  if (EraChara.get(target).talent.get(0) === 1) {
    await k13_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']({
      SELF: sc(),
    });

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k13_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']();

      return 0;
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k13_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']({
        SELF: sc(),
      });
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k13_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k13_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']();
    }
  } else {
    await k13_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-11']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k13_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']();

      return 0;
    }

    if (EraChara.get(target).exp.get(0) > 20) {
      await k13_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']();
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k13_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k13_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k13_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-10']();
    }
  }

  return 0;
}

// benki_koujo_k13
async function benki_koujo_k13(rand) {
  const { target, sc } = bind_ctx(rand);
  const a = era_flag.target;
  void rand;
  void target;
  void sc;

  if (era_flag.benki_behavior === 0) {
    if (era_flag.benki_common_sense === 1) {
      await k13_benki_kojo['benki-1']({ SELF: self_call(a) });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await k13_benki_kojo['benki-2']();
    } else {
      await k13_benki_kojo['benki-3']();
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

// dungeon_victory_k13
async function dungeon_victory_k13(ctx, rand) {
  const { rand_n, target, sc } = bind_ctx(rand, ctx.target);
  const a = target;

  await k13_dungeon_victory_kojo['dungeon-victory-11']({ SELF: sc() });

  if (
    EraChara.get(target).talent.get(21) === 1 ||
    EraChara.get(target).talent.get(22) === 1
  ) {
    await k13_dungeon_victory_kojo['dungeon-victory-1']();

    return 0;
  } else if (
    EraChara.get(target).talent.get(11) === 1 ||
    EraChara.get(target).talent.get(12) === 1 ||
    EraChara.get(target).talent.get(15) === 1 ||
    EraChara.get(target).talent.get(30) === 1 ||
    EraChara.get(target).talent.get(34) === 1
  ) {
    if (rand_n(3) === 0) {
      await k13_dungeon_victory_kojo['dungeon-victory-2']({ SELF: sc() });
    } else if (rand_n(2) === 0) {
      await k13_dungeon_victory_kojo['dungeon-victory-3']({ SELF: sc() });
    } else {
      await k13_dungeon_victory_kojo['dungeon-victory-4']({ SELF: sc() });
    }
  } else if (
    EraChara.get(target).talent.get(10) === 1 ||
    EraChara.get(target).talent.get(26) === 1
  ) {
    await k13_dungeon_victory_kojo['dungeon-victory-5']();

    return 0;
  } else {
    if (rand_n(3) === 0) {
      await k13_dungeon_victory_kojo['dungeon-victory-6']();
    } else if (rand_n(2) === 0) {
      await k13_dungeon_victory_kojo['dungeon-victory-7']();
    } else {
      await k13_dungeon_victory_kojo['dungeon-victory-8']();
    }
  }

  if (
    (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) < 50 ||
    (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
  ) {
    await k13_dungeon_victory_kojo['dungeon-victory-9']();
  } else {
    await k13_dungeon_victory_kojo['dungeon-victory-10']();
  }

  return 0;
}

// dungeon_attack_k13
async function dungeon_attack_k13(ctx, rand) {
  const { rand_n, target, sc } = bind_ctx(rand, ctx.target);

  if (EraChara.get(target).cflag.get(1) === 2) {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k13_dungeon_attack_kojo['dungeon-attack-1']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k13_dungeon_attack_kojo['dungeon-attack-2']();
      } else if (rand_n(2) === 0) {
        await k13_dungeon_attack_kojo['dungeon-attack-3']();
      } else {
        await k13_dungeon_attack_kojo['dungeon-attack-4']();
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k13_dungeon_attack_kojo['dungeon-attack-5']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k13_dungeon_attack_kojo['dungeon-attack-6']();
      } else if (rand_n(2) === 0) {
        await k13_dungeon_attack_kojo['dungeon-attack-7']({ SELF: sc() });
      } else {
        await k13_dungeon_attack_kojo['dungeon-attack-8']();
      }
    }
  } else {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k13_dungeon_attack_kojo['dungeon-attack-9']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k13_dungeon_attack_kojo['dungeon-attack-10']();
      } else if (rand_n(2) === 0) {
        await k13_dungeon_attack_kojo['dungeon-attack-11']();
      } else {
        await k13_dungeon_attack_kojo['dungeon-attack-12']();
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k13_dungeon_attack_kojo['dungeon-attack-13']({ SELF: sc() });

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k13_dungeon_attack_kojo['dungeon-attack-14']();
      } else if (rand_n(2) === 0) {
        await k13_dungeon_attack_kojo['dungeon-attack-15']();
      } else {
        await k13_dungeon_attack_kojo['dungeon-attack-16']();
      }
    }
  }

  return 0;
}

// colosseum_kojo_13
async function colosseum_kojo_13(rand) {
  const { target, sc } = bind_ctx(rand);

  void rand;

  if (era_flag.selectcom === 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await k13_colosseum_kojo['colosseum-1']({ SELF: sc() });
    } else {
      await k13_colosseum_kojo['colosseum-2']();
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    }
    return 0;
  }

  if (era_flag.selectcom === 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom === 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom === 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await era.printAndWait('');
    } else if (era_tflag.get(400) === 206) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom === 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await era.printAndWait('');
    } else if (era_tflag.get(400) === 206) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom === 51) {
    await era.printAndWait('');
    return 0;
  }

  return 0;
}

// ntr_koujo_k13
async function ntr_koujo_k13(rand, P) {
  const { target, sc } = bind_ctx(rand);
  const a_name = chara_name(era_flag.target);
  P = P ?? 0;

  if (EraChara.get(target).cflag.get(650) === 0) {
    EraChara.get(target).cflag.set(650, 1);
  }

  if (P === 1) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      k13_ntr_kojo['ntr-5']({ SELF: sc() });
      await k13_ntr_kojo['ntr-6']();
      if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).talent.get(157)
      ) {
        await k13_ntr_kojo['ntr-1']({ SELF: sc() });
      }
      k13_ntr_kojo['ntr-7']({ SELF: sc() });
      // 同一行输出：无后缀 PRINTFORM/PRINT 连续
      // 不换行（后面的 PRINTW 才收行）。武器名两档的条件提到语句外、
      // 文本留在输出语句里（一条输出语句对应一整行台词）
      const king_has_penis =
        era_flag.crazylord_gender === 0 || era_flag.crazylord_gender === 2;
      // 这一行有两条互斥 PRINTW 终点。前缀段归文本序第一支的
      // 拼接基准，另一支改用同一个前缀
      // 变量——非前缀行的语句里不能再写那些字面量
      const rape_prefix =
        `狂王毫不介意${sc()}的话、邪笑了起来、将` +
        (king_has_penis ? '胯下的巨根' : '极粗的假阳具') +
        `刺穿了`;

      if (
        EraChara.get(target).talent.get(157) &&
        EraChara.get(target).exp.get(60) >= 1
      ) {
        await era.printAndWait(
          `狂王毫不介意${sc()}的话、邪笑了起来、将` +
            (king_has_penis ? '胯下的巨根' : '极粗的假阳具') +
            `刺穿了` +
            `由魔王再生的处女膜。`,
        );
      } else {
        await era.printAndWait(
          rape_prefix + `尚未经人事的小穴、蛮横地抽插着。`,
        );
      }
      if (EraChara.get(target).talent.get(157)) {
        if (EraChara.get(target).talent.get(76)) {
          k13_ntr_kojo['ntr-2']();
        }
        if (EraChara.get(target).talent.get(85)) {
          k13_ntr_kojo['ntr-3']();
        }
      } else {
        k13_ntr_kojo['ntr-4']({ SELF: sc() });
      }
      await k13_ntr_kojo['ntr-8']({ SELF: sc() });
    } else {
      k13_ntr_kojo['ntr-9']({ SELF: sc() });
      await k13_ntr_kojo['ntr-10']();
      k13_ntr_kojo['ntr-11']({ SELF: sc() });
      // 同一行输出：无后缀 PRINT 连续不换行，末行
      // PRINTL 才收行。武器名两档的条件提到语句外当取值、文本留在
      // 输出语句里
      const king_has_penis =
        era_flag.crazylord_gender === 0 || era_flag.crazylord_gender === 2;
      await era.print(
        `狂王冷笑了一番、蹂躏了一番${sc()}的屁股、将` +
          (king_has_penis ? `胯下的巨根` : `取出的极粗假阳具`) +
          `一口气刺穿了`,
      );

      // 同一行输出：IF 两支互斥（ELSE 支），
      // 末行 PRINTL 收行——条件提到语句外当取值、文本留在输出语句里
      const regen_hymen =
        EraChara.get(target).talent.get(157) &&
        EraChara.get(target).exp.get(60) >= 1;
      await era.print(
        (regen_hymen
          ? `由魔王再生的处女膜、`
          : `尚未经人事的小穴、蛮横地抽插着、`) + `纯洁的赤印将地板染红了。`,
      );
      // 同一行输出：SIF TALENT:157
      // 只护住紧跟的一段，武器名两档互斥
      const has_hymen = EraChara.get(target).talent.get(157);
      await era.printAndWait(
        (has_hymen ? `（老公……抱歉……最终还是……）` : '') +
          `不仅无视了伴随着呜咽声求饶的${sc()}、狂王还愉快地将` +
          (king_has_penis ? `腰` : `极粗假阳具`) +
          `与${a_name}亲密接触的模样记录在了水晶球中。`,
      );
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
      k13_ntr_kojo['ntr-12']();
      await k13_ntr_kojo['ntr-13']({ SELF: sc() });
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(653, 1);
  } else if (P === 4) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      // 同一行输出：无后缀 PRINTFORM 连续不换行，末行
      // PRINTFORML 才收行。SIF TALENT:157 只护住后一段——条件
      // 提到语句外当取值，文本留在输出语句里
      const has_hymen = EraChara.get(target).talent.get(157);
      await era.print(
        `「昂${heart(1)}　` +
          (has_hymen ? `比那个人、` : '') +
          `比魔王大人${heart(3)}」`,
      );
      await k13_ntr_kojo['ntr-14']();
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(654, 1);
  } else if (P === 5) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      k13_ntr_kojo['ntr-15']({ SELF: sc() });
      await k13_ntr_kojo['ntr-16']({ SELF: sc() });
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(655, 1);
  } else if (P === 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      k13_ntr_kojo['ntr-17']({ SELF: sc() });
      await k13_ntr_kojo['ntr-18']();
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(656, 1);
  } else if (P === 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k13_ntr_kojo['ntr-19']();
    } else {
      await era.printAndWait('');
    }
    EraChara.get(target).cflag.set(657, 1);
  } else if (P === 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k13_ntr_kojo['ntr-20']();
    } else {
      await era.printAndWait('');
    }
  } else if (EraChara.get(target).cflag.get(1) === 2) {
    k13_ntr_kojo['ntr-21']();
    await k13_ntr_kojo['ntr-22']();
  }

  return 0;
}

// exucution_koujo_k13
async function exucution_koujo_k13(event_no) {
  if (event_no === 4) {
    await k13_execution_kojo['execution-1']();
  } else if (event_no === 5) {
    await era.printAndWait('');
  } else if (event_no === 6) {
    await era.printAndWait('');
  } else if (event_no === 7) {
    await era.printAndWait('');
  }
}

// museum_koujo_k13
async function museum_koujo_k13(event_no) {
  const { sc } = bind_ctx();

  if (event_no === 0) {
    await era.printAndWait('');
  } else if (event_no === 1) {
    await era.printAndWait('');
  } else if (event_no === 2) {
    await era.printAndWait('');
  } else if (event_no === 3) {
    await k13_museum_kojo['museum-1']({ SELF: sc() });
  } else if (event_no === 4) {
    await k13_museum_kojo['museum-2']({ SELF: sc() });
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

// banishment_koujo_k13
async function banishment_koujo_k13(event_no) {
  if (event_no === 0) {
    await k13_banishment_kojo['banishment-1']();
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

// public_exucution_koujo_k13
async function public_exucution_koujo_k13(event_no) {
  const { sc } = bind_ctx();

  if (event_no === 0) {
    await k13_public_execution_kojo['public-execution-1']({ SELF: sc() });
  } else if (event_no === 1) {
    await k13_public_execution_kojo['public-execution-2']({ SELF: sc() });
  } else if (event_no === 2) {
    await era.printAndWait('');
  }
}

// grotesque_koujo_k13
async function grotesque_koujo_k13(event_no) {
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

// enterenemy_koujo_k13
async function enterenemy_koujo_k13(ctx, rand) {
  const a = ctx.target;
  void rand;

  if (
    EraChara.get(a).talent.get(21) === 1 ||
    EraChara.get(a).talent.get(22) === 1
  ) {
    await k13_enterenemy_kojo['enterenemy-1']();
  } else if (
    EraChara.get(a).talent.get(11) === 1 ||
    EraChara.get(a).talent.get(12) === 1 ||
    EraChara.get(a).talent.get(15) === 1 ||
    EraChara.get(a).talent.get(30) === 1 ||
    EraChara.get(a).talent.get(34) === 1
  ) {
    await k13_enterenemy_kojo['enterenemy-2']();
  } else if (
    EraChara.get(a).talent.get(10) === 1 ||
    EraChara.get(a).talent.get(26) === 1
  ) {
    await k13_enterenemy_kojo['enterenemy-3']({ SELF: self_call(a) });
  } else {
    await k13_enterenemy_kojo['enterenemy-4']({ SELF: self_call(a) });
  }
}

// gohoubi_request_koujo_k13
async function gohoubi_request_koujo_k13(cid) {
  const a = cid;
  const a_name = chara_name(a);
  const { sc } = bind_ctx(undefined, cid);

  if (EraChara.get(a).cflag.get(504) === 0) {
    await k13_gohoubi_request_kojo['gohoubi-request-1']({
      TARGET_A: a_name,
      SELF: sc(),
    });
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
        ? '犬'
        : EraChara.get(a).cflag.get(504) === 2
          ? '豚'
          : '马';
    await era.printAndWait(`${a_name}要求奖励与` + beast_word + `交尾`);
    await k13_gohoubi_request_kojo['gohoubi-request-2']();
  } else if (EraChara.get(a).cflag.get(504) === 4) {
    await k13_gohoubi_request_kojo['gohoubi-request-3']({
      TARGET_A: a_name,
      SELF: sc(),
    });
  } else if (EraChara.get(a).cflag.get(504) === 5) {
    await k13_gohoubi_request_kojo['gohoubi-request-4']({
      TARGET_A: a_name,
      SELF: sc(),
    });
  } else if (EraChara.get(a).cflag.get(504) === 6) {
    await k13_gohoubi_request_kojo['gohoubi-request-5']({
      TARGET_A: a_name,
      SELF: sc(),
    });
  } else if (EraChara.get(a).cflag.get(504) === 7) {
    await k13_gohoubi_request_kojo['gohoubi-request-6']({
      TARGET_A: a_name,
      SELF: sc(),
    });
  } else if (EraChara.get(a).cflag.get(504) === 8) {
    await k13_gohoubi_request_kojo['gohoubi-request-7']({ TARGET_A: a_name });
  } else if (EraChara.get(a).cflag.get(504) === 9) {
    await k13_gohoubi_request_kojo['gohoubi-request-8']({
      TARGET_A: a_name,
      SELF: self_call(a),
    });
  }
}

// gohoubi_after_koujo_k13
async function gohoubi_after_koujo_k13(cid, choice) {
  const a = cid;
  const { sc } = bind_ctx(undefined, cid);

  if (choice === 0) {
    await k13_gohoubi_after_kojo['gohoubi-after-1']();
    return 0;
  } else if (choice === 1) {
    await k13_gohoubi_after_kojo['gohoubi-after-2']({ SELF: sc() });
    return 0;
  } else if (choice === 2) {
    if (EraChara.get(a).cflag.get(504) === 0) {
      await k13_gohoubi_after_kojo['gohoubi-after-3']();
    } else if (EraChara.get(a).cflag.get(504) === 1) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k13_gohoubi_after_kojo['gohoubi-after-4']();
      } else {
        await k13_gohoubi_after_kojo['gohoubi-after-5']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 2) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k13_gohoubi_after_kojo['gohoubi-after-6']();
      } else {
        await k13_gohoubi_after_kojo['gohoubi-after-7']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 3) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k13_gohoubi_after_kojo['gohoubi-after-8']({ SELF: sc() });
      } else {
        await k13_gohoubi_after_kojo['gohoubi-after-9']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 4) {
      await k13_gohoubi_after_kojo['gohoubi-after-10']({ SELF: sc() });
    } else if (EraChara.get(a).cflag.get(504) === 5) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k13_gohoubi_after_kojo['gohoubi-after-11']();
      } else {
        await k13_gohoubi_after_kojo['gohoubi-after-12']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 6) {
      await k13_gohoubi_after_kojo['gohoubi-after-13']({ SELF: sc() });
    } else if (EraChara.get(a).cflag.get(504) === 7) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k13_gohoubi_after_kojo['gohoubi-after-14']();
      } else {
        await k13_gohoubi_after_kojo['gohoubi-after-15']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 8) {
      await k13_gohoubi_after_kojo['gohoubi-after-16']({ SELF: sc() });
    } else if (EraChara.get(a).cflag.get(504) === 9) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k13_gohoubi_after_kojo['gohoubi-after-17']({ SELF: sc() });
      } else {
        await k13_gohoubi_after_kojo['gohoubi-after-18']();
      }
    }
  }
}

// osioki_koujo_k13
async function osioki_koujo_k13(cid, choice) {
  const a = cid;

  if (choice === 0) {
    await era.printAndWait('');
  } else if (choice === 1) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (choice === 2) {
    if (EraChara.get(a).abl.get(17) >= 4) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (choice === 3) {
    if (EraChara.get(a).abl.get(17) >= 6) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (choice === 4) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (choice === 5) {
    if (
      EraChara.get(a).talent.get(88) === 1 ||
      EraChara.get(a).talent.get(76) === 1
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (choice === 6) {
    await era.print('');
  } else if (choice === 7) {
    await era.print('');
  } else if (choice === 8) {
    await era.printAndWait('');
  } else if (choice === 9) {
    await era.printAndWait('');
  }
}

/**
 * gobi_koujo_k13：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 13 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg_0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k13(arg_0, rand) {
  return gobi_text(13, arg_0, rand);
}

/**
 * 庇护者的口上子类（KojoK4 / KojoK19 同款：钩子各自转交本文件的口上本体）。
 *
 * 每个钩子都是**一行转交、实参原样透传**：迁移前族注册的第二参就是这些本体
 * （`self_kojo_family.register(13, self_kojo_k13)` 之类），所以调用形状与台词
 * 本体一字未动。本类因此成了「K13 在哪些时机说话」的唯一清单。
 *
 * == 指令口上为什么拆成方法 ==
 *
 * 原巨型 `kojo_message_com_13` 的函数体按 SELECTCOM 拆成 `com_<编号>` 方法：
 * 方法里只留原来 `if (era_flag.selectcom == N) { ... }` 的内部语句，分派由
 * `select_com` 一行转交工厂的 `run_select_com`。同一编号的 TEQUIP
 * 有/无两条链按原顺序合进同一个方法；四道头部检查按原顺序搬进
 * `header_checks`。模块导出的 `kojo_message_com_13` 改成薄壳，走基类
 * 模板方法，与工厂入口同一条路径。
 *
 * == 三处实参适配 ==
 *
 * `gohoubi_after_koujo` / `osioski_koujo` 的本体沿用三参旧形状（第一位是旧引擎的
 * 全局随机源，已不用，族的签名是 (cid, choice)；`gohoubi_request_koujo` 迁移前
 * 注册的是零参闭包（本体不收实参）。三处原本都写在注册处，适配现在落在钩子上。
 */
class KojoK13 extends KojoBase {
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
    return kojo_message_palamcng_13(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_13(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k13(...args);
  }

  /** 兽奸专用（头部检查 TEQUIP:89 岔入；不进族，与迁移前同） */
  async dog_kojo(...args) {
    return dog_kojo_13(...args);
  }

  /** 死斗场专用（头部检查 TEQUIP:55 岔入；不进族，与迁移前同） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_13(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k13(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k13(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k13(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k13(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k13(...args);
  }

  async ntr_koujo(...args) {
    return ntr_koujo_k13(...args);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k13(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k13(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k13(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k13(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k13(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k13(...args);
  }

  /** 迁移前注册的是零参闭包：族的实参不进本体 */
  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k13(...args);
  }

  /** 本体沿用迁移时的三参形状（第一个实参是旧引擎的全局随机源，已不用） */
  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k13(...args);
  }

  /** 同上，史拼 osioki 沿旧址 */
  async osioski_koujo(...args) {
    return osioki_koujo_k13(...args);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k13(...args);
  }

  /**
   * EVENTTRAIN：调教开始时的口上（由工厂按性格编号分发一次
   * 不再每个性格各注册一份处理器。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<number>} 0（调用方不读）
   */
  async event_train(rand) {
    return eventtrain_k13(rand);
  }

  /** EVENTEND：调教结束时的口上（分发同 event_train） */
  async event_end(rand) {
    return eventend_k13(rand);
  }

  /** COM 0：爱抚 */
  async com_0(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k13_com_kojo['com-0-2']();
        if (EraChara.get(target).talent.get(157)) {
          await k13_com_kojo['com-0-1']();
        }
      } else {
        await k13_com_kojo['com-0-4']({ SELF: sc() });
        if (EraChara.get(target).talent.get(157)) {
          await k13_com_kojo['com-0-3']();
        }
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-0-5']({ SELF: sc() });
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-0-6']({ SELF: sc() });

        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-0-8']();
        if (EraChara.get(target).talent.get(157)) {
          await k13_com_kojo['com-0-7']();
        }
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-0-9']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-0-10']();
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
        await k13_com_kojo['com-1-1']();
      } else {
        await k13_com_kojo['com-1-2']();
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-1-3']();
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-1-4']();
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-1-5']();
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-1-7']();
        if (EraChara.get(target).talent.get(157)) {
          await k13_com_kojo['com-1-6']();
        }
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { target } = bind_ctx(rand);
    let P = 0;
    if (EraChara.get(target).cflag.get(303) === 0) {
      await k13_com_kojo['com-2-1']();
      EraChara.get(target).cflag.set(303, 1);
      return 0;
    } else {
      P = EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3);

      if (
        EraChara.get(target).talent.get(76) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-2-2']();
        EraChara.get(target).cflag.set(303, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-2-3']();
        EraChara.get(target).cflag.set(303, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-2-4']();
        EraChara.get(target).cflag.set(303, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-2-5']();
        EraChara.get(target).cflag.set(303, 4);
      } else if (
        P >= PALAMLV[2] &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-2-6']();
        EraChara.get(target).cflag.set(303, 3);
      } else if (
        EraChara.get(target).cflag.get(223) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-2-7']();
        EraChara.get(target).cflag.set(303, 2);
      }
      return 0;
    }
  }

  /** COM 3：自慰 */
  async com_3(rand) {
    const { clitoris_word, rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(304) === 0) {
      await k13_com_kojo['com-3-1']({ SELF: sc() });
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-3-2']({ SELF: sc() });
        EraChara.get(target).cflag.set(304, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k13_com_kojo['com-3-3']({ SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k13_com_kojo['com-3-4']();
        } else {
          await k13_com_kojo['com-3-5']({ CLITORIS: clitoris_word(target) });
        }
        EraChara.get(target).cflag.set(304, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k13_com_kojo['com-3-6']();
        } else {
          await k13_com_kojo['com-3-7']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(304, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-3-8']();
        EraChara.get(target).cflag.set(304, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k13_com_kojo['com-3-9']({ SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k13_com_kojo['com-3-10']();
        } else {
          await k13_com_kojo['com-3-11']();
        }
        EraChara.get(target).cflag.set(304, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k13_com_kojo['com-3-12']();
        } else {
          await k13_com_kojo['com-3-13']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(304, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(31) >= 1 &&
        (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k13_com_kojo['com-3-14']();
        } else {
          await k13_com_kojo['com-3-15']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(304, 3);
      } else if (
        EraChara.get(target).cflag.get(304) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (rand_n(2) === 0) {
          await k13_com_kojo['com-3-16']();
        } else {
          await k13_com_kojo['com-3-17']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(304, 2);
      }
      return 0;
    }
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(306) === 0) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k13_com_kojo['com-5-1']({ SELF: sc() });
      } else {
        await k13_com_kojo['com-5-2']();
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-5-3']();
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-5-4']();
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-5-5']();
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-5-6']();
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  /** COM 6：接吻 */
  async com_6(rand) {
    const { sc, target } = bind_ctx(rand);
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
        await k13_com_kojo['com-6-2']();
        if (EraChara.get(target).talent.get(157)) {
          await k13_com_kojo['com-6-1']({ SELF: sc() });
        }
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        era_flag.assiplay === 0 &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        await k13_com_kojo['com-6-4']();
        if (EraChara.get(target).talent.get(157)) {
          await k13_com_kojo['com-6-3']({ SELF: sc() });
        }
      } else {
        await k13_com_kojo['com-6-6']();
        if (EraChara.get(target).talent.get(157)) {
          await k13_com_kojo['com-6-5']({ SELF: sc() });
        }
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k13_com_kojo['com-6-7']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k13_com_kojo['com-6-8']();
      } else {
        await k13_com_kojo['com-6-9']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-6-10']();
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-6-11']();
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-6-12']({ SELF: sc() });
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-6-13']();
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  /** COM 7：自己扒开 */
  async com_7(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(308) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k13_com_kojo['com-7-1']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k13_com_kojo['com-7-2']({ SELF: sc() });
      } else {
        await k13_com_kojo['com-7-3']();
      }
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-7-4']({ SELF: sc() });
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-7-5']({ SELF: sc() });
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-7-6']({ SELF: sc() });
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-7-7']();
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  /** COM 8：插入手指 */
  async com_8(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(309) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k13_com_kojo['com-8-1']();
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k13_com_kojo['com-8-2']();
      } else {
        await k13_com_kojo['com-8-3']();
      }
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-8-4']();
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-8-5']();
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-8-6']();
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-8-7']();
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
        await k13_com_kojo['com-9-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k13_com_kojo['com-9-2']();
      } else {
        await k13_com_kojo['com-9-3']();
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-9-4']();
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-9-5']();
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-9-6']();
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-9-7']();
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
        await k13_com_kojo['com-10-1']();
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k13_com_kojo['com-10-2']();
      } else {
        await k13_com_kojo['com-10-3']();
      }
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-10-4']();
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-10-5']();
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-10-6']();
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-10-7']();
        EraChara.get(target).cflag.set(311, 2);
      }
      return 0;
    }
  }

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(11)) {
      if (EraChara.get(target).cflag.get(312) === 0) {
        if (EraChara.get(target).talent.get(0) === 1) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k13_com_kojo['com-11-1']();
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k13_com_kojo['com-11-2']({ SELF: sc() });
          } else {
            await k13_com_kojo['com-11-3']();
          }
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k13_com_kojo['com-11-4']();
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k13_com_kojo['com-11-5']();
          } else {
            await k13_com_kojo['com-11-6']();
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
          await k13_com_kojo['com-11-7']();
          EraChara.get(target).cflag.set(312, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k13_com_kojo['com-11-8']();
          EraChara.get(target).cflag.set(312, 4);
        } else if (
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k13_com_kojo['com-11-9']();
          EraChara.get(target).cflag.set(312, 3);
        } else if (
          EraChara.get(target).cflag.get(312) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k13_com_kojo['com-11-10']();
          EraChara.get(target).cflag.set(312, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(11) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(372) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-11-11']();
        EraChara.get(target).cflag.set(372, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-11-12']();
        EraChara.get(target).cflag.set(372, 2);
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-11-13']();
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
        await k13_com_kojo['com-12-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k13_com_kojo['com-12-2']();
      } else {
        await k13_com_kojo['com-12-3']();
      }
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-12-4']();
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-12-5']();
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-12-6']();
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-12-7']();
        EraChara.get(target).cflag.set(313, 2);
      }
      return 0;
    }
  }

  /** COM 13：肛门虫 */
  async com_13(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(13)) {
      if (EraChara.get(target).cflag.get(314) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k13_com_kojo['com-13-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k13_com_kojo['com-13-2']();
        } else {
          await k13_com_kojo['com-13-3']();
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
          await k13_com_kojo['com-13-4']();
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k13_com_kojo['com-13-5']();
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k13_com_kojo['com-13-6']();
          EraChara.get(target).cflag.set(314, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k13_com_kojo['com-13-7']();
          EraChara.get(target).cflag.set(314, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k13_com_kojo['com-13-8']();
          EraChara.get(target).cflag.set(314, 3);
        } else if (
          EraChara.get(target).cflag.get(314) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k13_com_kojo['com-13-9']();
          EraChara.get(target).cflag.set(314, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(13) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-13-10']();
        EraChara.get(target).cflag.set(374, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-13-11']();
        EraChara.get(target).cflag.set(374, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-13-12']();
        EraChara.get(target).cflag.set(374, 2);
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-13-13']();
        EraChara.get(target).cflag.set(374, 1);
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
          await k13_com_kojo['com-19-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k13_com_kojo['com-19-2']();
        } else {
          await k13_com_kojo['com-19-3']();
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
          await k13_com_kojo['com-19-4']();
          EraChara.get(target).cflag.set(320, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k13_com_kojo['com-19-5']();
          EraChara.get(target).cflag.set(320, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k13_com_kojo['com-19-6']();
          EraChara.get(target).cflag.set(320, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k13_com_kojo['com-19-7']();
          EraChara.get(target).cflag.set(320, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k13_com_kojo['com-19-8']();
          EraChara.get(target).cflag.set(320, 3);
        } else if (
          EraChara.get(target).cflag.get(320) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k13_com_kojo['com-19-9']();
          EraChara.get(target).cflag.set(320, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(19) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-19-10']();
        EraChara.get(target).cflag.set(379, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-19-11']();
        EraChara.get(target).cflag.set(379, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-19-12']();
        EraChara.get(target).cflag.set(379, 2);
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-19-13']();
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
          await k13_com_kojo['com-20-1']();
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await k13_com_kojo['com-20-2']();
        } else {
          await k13_com_kojo['com-20-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k13_com_kojo['com-20-4']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k13_com_kojo['com-20-5']();
        } else {
          await k13_com_kojo['com-20-6']();
        }
      }
      EraChara.get(target).cflag.set(321, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-20-7']();
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-20-8']();
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).talent.get(157)) {
          if (rand_n(3) === 0) {
            await k13_com_kojo['com-20-9']();
          } else if (rand_n(2) === 0) {
            k13_com_kojo['com-20-10']();
            await k13_com_kojo['com-20-11']();
          } else {
            // 同一行输出：无后缀 PRINT 连续
            // 不换行，末行 PRINTFORMW 才收行。三档 RAND 互斥——写成取值表达式
            // （惰性求值，抽签顺序与次数不变），文本留在输出语句里
            await era.printAndWait(
              `「亲爱的…请原谅……` +
                (rand_n(3) === 0
                  ? `啊啊啊…`
                  : rand_n(2) === 0
                    ? `不行…`
                    : `噫噫…`) +
                `${heart(3)}」`,
            );
          }
        } else {
          await k13_com_kojo['com-20-12']();
        }
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k13_com_kojo['com-20-13']();
        } else if (rand_n(2) === 0) {
          await k13_com_kojo['com-20-14']();
        } else {
          await k13_com_kojo['com-20-15']();
        }
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-20-16']();
        EraChara.get(target).cflag.set(321, 2);
      }
      return 0;
    }
  }

  /** COM 21：背后位 */
  async com_21(rand) {
    const { rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k13_com_kojo['com-21-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k13_com_kojo['com-21-2']();
        } else {
          await k13_com_kojo['com-21-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k13_com_kojo['com-21-4']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k13_com_kojo['com-21-5']();
        } else {
          await k13_com_kojo['com-21-6']();
        }
      }
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k13_com_kojo['com-21-7']();
        } else if (rand_n(2) === 0) {
          await k13_com_kojo['com-21-8']();
        } else {
          await k13_com_kojo['com-21-9']();
        }
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k13_com_kojo['com-21-10']();
        } else if (rand_n(2) === 0) {
          await k13_com_kojo['com-21-11']();
        } else {
          await k13_com_kojo['com-21-12']();
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).talent.get(157)) {
          if (rand_n(2) === 0) {
            // `PRINT 「哈啊…请您` 是下面各支共同的前缀行（无后缀不换行），
            // 与动作、心形、以及各自的收行尾段同属一行。
            // 前缀与各支的长片段提到语句外当局部量，收行行只按自己那一支的行号作基准；
            // 归给普查那一组的那一支把区间内的字面量留在语句里
            // （同 k7 的 talk_front 写法）
            const moan_front = `「哈啊…请您`;
            const act_is_insert = rand_n(2) === 0; // 动作抽签（顺序第 2）
            const moan_act = act_is_insert
              ? `抽插${sc()}的时候`
              : `侵犯${sc()}的时候`;
            const moan_pat = `${heart(1)}`;
            const moan_hot = `再激烈一点…`;
            if (rand_n(3) === 0) {
              await era.print(moan_front + moan_act + moan_pat + `」`);
            } else if (rand_n(2) === 0) {
              if (rand_n(2) === 0) {
                await era.printAndWait(
                  `「哈啊…请您` +
                    (act_is_insert
                      ? `抽插${sc()}的时候`
                      : `侵犯${sc()}的时候`) +
                    `${heart(1)}` +
                    `……` +
                    `再激烈一点…` +
                    `才好啊${heart(3)}」`,
                );
              } else {
                await era.printAndWait(
                  moan_front +
                    moan_act +
                    moan_pat +
                    `……` +
                    moan_hot +
                    `更喜欢…${heart(3)}」`,
                );
              }
            } else {
              // 同属上一行的另一支
              await era.printAndWait(
                moan_front +
                  moan_act +
                  moan_pat +
                  `……` +
                  `把${sc()}` +
                  (rand_n(2) === 0 ? `弄得乱七八糟的` : `插得更加乱七八糟`) +
                  `${heart(3)}」`,
              );
            }
          } else if (rand_n(2) === 0) {
            k13_com_kojo['com-21-13']();
            await k13_com_kojo['com-21-14']();
          } else {
            // 同组的一整行
            await era.printAndWait(
              `「亲爱的…请原谅……` +
                (rand_n(3) === 0
                  ? `啊啊啊啊啊`
                  : rand_n(2) === 0
                    ? `不行`
                    : `噫噫`) +
                `${heart(3)}」`,
            );
          }
        } else {
          await k13_com_kojo['com-21-15']();
        }
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k13_com_kojo['com-21-16']();
        } else if (rand_n(2) === 0) {
          // `PRINT 「有感觉了什么的……` 是三条互斥 PRINTW 终点共同的
          // 前缀行（无后缀不换行）：前缀提到语句外当局部量，各支只按自己那一支
          // 的行号作基准；前缀行归第一支的拼接基准（普查的「前缀 + 文本序第一支」组要能
          const moan_front_1709 = `「有感觉了什么的……`;
          if (rand_n(3) === 0) {
            await k13_com_kojo['com-21-17']();
          } else if (rand_n(2) === 0) {
            await era.printAndWait(moan_front_1709 + `怎么可能……」`);
          } else {
            await era.printAndWait(moan_front_1709 + `啊啊${heart(1)}」`);
          }
        } else {
          // 是两条互斥的前缀行，与正文和两条
          // 互斥收行尾段同属一行。两处抽签按先后一次抽完，
          // 前缀与尾段提到语句外当局部量，整行归普查那一组的
          // 拼接基准，字面量留在输出语句里
          const shame_if = rand_n(3) === 0; // 头部抽签
          const shame_heart = rand_n(3) === 0; // 收尾抽签
          await era.printAndWait(
            (shame_if ? `「这副模样……` : `「`) +
              `好羞耻……` +
              (shame_heart ? `啊啊${heart(3)}」` : `」`),
          );
        }
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-21-18']();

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
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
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
          await era.printAndWait('');
        } else if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await era.printAndWait('');
        } else if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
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
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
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
          await era.printAndWait('');
        } else if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await era.printAndWait('');
        } else if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(324, 2);
      }
      return 0;
    }
  }

  /** COM 26：正常位肛交 */
  async com_26(rand) {
    const { rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(327) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k13_com_kojo['com-26-1']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k13_com_kojo['com-26-2']();
      } else {
        await k13_com_kojo['com-26-3']();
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
          await k13_com_kojo['com-26-4']();
        } else if (rand_n(2) === 0) {
          await k13_com_kojo['com-26-5']();
        } else {
          await k13_com_kojo['com-26-6']();
        }
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-26-7']();
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k13_com_kojo['com-26-8']();
        } else {
          await k13_com_kojo['com-26-9']();
        }
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-26-10']();
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-26-11']();
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-26-12']();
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
        await k13_com_kojo['com-27-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k13_com_kojo['com-27-2']();
      } else {
        await k13_com_kojo['com-27-3']();
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k13_com_kojo['com-27-4']();
        } else {
          await k13_com_kojo['com-27-5']();
        }
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-27-6']();
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-27-7']();
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-27-8']();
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
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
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
          await era.printAndWait('');
        } else if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(329, 2);
      }
      return 0;
    }
  }

  /** COM 29：背面座位肛交 */
  async com_29(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(330) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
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
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(330, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(330, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(330, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(330, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(330, 3);
      } else if (
        EraChara.get(target).cflag.get(330) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(330, 2);
      }
      return 0;
    }
  }

  /** COM 30：手淫 */
  async com_30(rand) {
    const { rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(331) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k13_com_kojo['com-30-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k13_com_kojo['com-30-2']({ SELF: sc() });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k13_com_kojo['com-30-3']({ SELF: sc() });
      } else {
        await k13_com_kojo['com-30-4']({ SELF: sc() });
      }
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k13_com_kojo['com-30-5']({ SELF: sc() });
        } else {
          await k13_com_kojo['com-30-6']();
        }
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k13_com_kojo['com-30-7']();
        } else {
          await k13_com_kojo['com-30-8']();
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-30-9']();
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-30-10']();
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-30-11']();
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k13_com_kojo['com-31-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k13_com_kojo['com-31-2']({ SELF: sc() });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k13_com_kojo['com-31-3']();
      } else {
        await k13_com_kojo['com-31-4']();
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-31-5']();
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-31-6']();
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-31-7']({ SELF: sc() });
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-31-8']({ SELF: sc() });
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-31-9']();
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  /** COM 32：乳交 */
  async com_32(rand) {
    const { rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(333) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k13_com_kojo['com-32-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k13_com_kojo['com-32-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k13_com_kojo['com-32-3']();
      } else {
        await k13_com_kojo['com-32-4']();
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
          await k13_com_kojo['com-32-5']();
        } else {
          await k13_com_kojo['com-32-6']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-32-7']();
        EraChara.get(target).cflag.set(333, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k13_com_kojo['com-32-8']();
        } else {
          await k13_com_kojo['com-32-9']();
        }
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k13_com_kojo['com-32-10']({ SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k13_com_kojo['com-32-11']();
        } else {
          await k13_com_kojo['com-32-12']();
        }
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-32-13']();
        EraChara.get(target).cflag.set(333, 2);
      }
      return 0;
    }
  }

  /** COM 33：股间性交 */
  async com_33(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(334) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k13_com_kojo['com-33-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k13_com_kojo['com-33-2']();
      } else {
        await k13_com_kojo['com-33-3']();
      }
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-33-4']({ SELF: sc() });
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-33-5']();
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-33-6']();
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-33-7']();
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-33-8']();
        EraChara.get(target).cflag.set(334, 2);
      }
      return 0;
    }
  }

  /** COM 34：骑乘位 */
  async com_34(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(335) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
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
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(336, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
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
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(337) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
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
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(337, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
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

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(341) === 0) {
      await k13_com_kojo['com-40-1']();
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-40-2']();
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-40-3']();
        EraChara.get(target).cflag.set(341, 4);
        return 0;
      } else if (
        EraChara.get(target).mark.get(0) === 3 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k13_com_kojo['com-40-4']();
        EraChara.get(target).cflag.set(341, 3);
        return 0;
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 &&
        era_flag.kojo_switch === 2
      ) {
        await k13_com_kojo['com-40-5']();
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
        EraChara.get(target).cflag.get(335) <= 1 ||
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
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(46)) {
      if (EraChara.get(target).cflag.get(347) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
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
          await era.printAndWait('');
          EraChara.get(target).cflag.set(347, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(347, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(347, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(347, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(347, 3);
        } else if (
          EraChara.get(target).cflag.get(347) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await era.printAndWait('');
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
    const { sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(357) === 0) {
      if (EraChara.get(target).tequip.get(53)) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k13_com_kojo['com-56-5']({
            GET_LOOK_INFO: get_look_info(target, '成为勇者前的生活'),
            TARGET: target_name,
            SELF: sc(),
          });
          if (EraChara.get(target).talent.get(157)) {
            await k13_com_kojo['com-56-1']({ SELF: sc() });
          } else {
            await k13_com_kojo['com-56-2']({ SELF: sc() });
          }
          await k13_com_kojo['com-56-6']();
          if (EraChara.get(target).talent.get(157)) {
            await k13_com_kojo['com-56-3']({ SELF: sc() });
          } else {
            await k13_com_kojo['com-56-4']({ SELF: sc() });
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k13_com_kojo['com-56-11']({
            GET_LOOK_INFO: get_look_info(target, '成为勇者前的生活'),
            TARGET: target_name,
            SELF: sc(),
          });
          if (EraChara.get(target).talent.get(157)) {
            await k13_com_kojo['com-56-7']({ SELF: sc() });
          } else {
            await k13_com_kojo['com-56-8']({ SELF: sc() });
          }
          await k13_com_kojo['com-56-12']();
          if (EraChara.get(target).talent.get(157)) {
            await k13_com_kojo['com-56-9']({ SELF: sc() });
          } else {
            await k13_com_kojo['com-56-10']({ SELF: sc() });
          }
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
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
          await era.printAndWait('');
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(357, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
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
    let P = 0;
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
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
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
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(365, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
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
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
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
const kojo_message_com_13 = async (rand) =>
  new KojoK13(13).kojo_message_com(rand);

// 模块装载即登记口上类（这是本模块唯一的启动副作用：分发按键查工厂
// 事件接线在 kojo-system.js 一处完成。
register_kojo(13, KojoK13);

module.exports = {
  KojoK13,
  eventtrain_k13,
  eventend_k13,
  kojo_message_com_13,
  dog_kojo_13,
  colosseum_kojo_13,
  k13_kojo2,
  self_kojo_k13,
  kojo_message_palamcng_13,
  kojo_message_markcng_13,
  kojo_message_syasei_13,
  benki_koujo_k13,
  dungeon_ryouzyoku_k13,
  dungeon_ryouzyoku_after_k13,
  dungeon_victory_k13,
  dungeon_attack_k13,
  ntr_koujo_k13,
  exucution_koujo_k13,
  museum_koujo_k13,
  banishment_koujo_k13,
  public_exucution_koujo_k13,
  grotesque_koujo_k13,
  enterenemy_koujo_k13,
  gohoubi_request_koujo_k13,
  gohoubi_after_koujo_k13,
  osioki_koujo_k13,
  gobi_koujo_k13,
};
