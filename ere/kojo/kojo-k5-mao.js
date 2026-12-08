/* eslint-disable no-irregular-whitespace, no-dupe-else-if, no-unreachable */
/**
 * @file マオ（村娘A）口上 K5（issue #236）。
 *
 * 转译初稿 products/kojo/kojo-k5-mao.js（#107）经逐段复核后移入。
 *
 * == 头部检查（K5 与 K3 顺序不同，逐文件不同） ==
 *
 * KojoK5.header_checks()（基类的模板方法先跑它、再进指令分支）：
 *   1. ASSI > 0 && ASSIPLAY（助手调教）→ 跳过；
 *   2. TEQUIP:45 && SELECTCOM != 45（口塞）→ 跳过；
 *   3. TFLAG:899（失神）→ 跳过；
 *   4. TEQUIP:89（兽奸）→ **静默跳过，无 dog_kojo 调用**；
 *   5. TEQUIP:90（触手）→ 跳过；
 *   6. TEQUIP:55（死斗场）→ **岔去本文件真身 colosseum_kojo_5**；
 *   7. TALENT:9（崩坏）→ 跳过。
 *
 * == 状态机（CFLAG:301-400） ==
 *
 * 与 K3 同构但阈值是个位数：初回 → 1；二回目以降按「淫乱(76) → 爱慕(85) →
 * 屈服刻印Lv3 → Lv2 → それ以外」取首个命中。FLAG:7 == 2（默认）时上限被
 * 旁路、同支每次出声；FLAG:7 == 1 时逐阶段各出一次声。
 *
 * 出售口上：本文件无 SELL_MATURO 调用。
 *
 * == 正文已归一为简体（issue #60） ==
 *
 * == 口上子类（#855） ==
 *
 * 文件末尾的 KojoK5 是口上基类（`ere/kojo/kojo-base.js`）的子类：钩子各自转交
 * 本文件的口上本体，注册进工厂后由 `run_kojo` 取实例执行。台词本体没有搬家
 * （#891/#892 迁 .kojo 时整体替换），本票只把「K5 在哪个时机说话」收成一张清单。
 * K5 没有 dog_kojo 真身（兽奸在头部检查里静默跳过），该钩子留给基类默认实现。
 *
 * == 指令口上（#862） ==
 *
 * 指令口上不再是一个按 SELECTCOM 逐段 if 的巨型函数：每个指令一个
 * `com_<编号>` 方法，由工厂的 `run_select_com` 按训练指令枚举
 * （`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND`）反查；共用读取面沿用
 * `bind_ctx(rand)`。模块导出的 `kojo_message_com_5` 是薄壳，走基类模板方法
 * （头部检查 → 指令方法）。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const era_item = require('#/era-utils/era-item');
const { piercing_state } = require('#/system/train/piercing-state');
const era_flag = require('#/era-utils/era-flag');
const { KojoBase } = require('#/kojo/kojo-base');
const { register_kojo, run_select_com } = require('#/kojo/kojo-factory');
const { heart, self_call, self_call_first } = require('#/kojo/kojo-text');
const { gobi_text } = require('#/data/gobi-koujo-const');
const kojo_event = require('#/utils/self-kojo-event');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { PALAMLV } = require('#/data/palam-level-const');
const k5_event_train_kojo = require('#/kojo/kojo-k5-mao/event-train.kojo');
const k5_fuku_kojo = require('#/kojo/kojo-k5-mao/fuku.kojo');
const k5_event_end_kojo = require('#/kojo/kojo-k5-mao/event-end.kojo');
const k5_palamcng_kojo = require('#/kojo/kojo-k5-mao/palamcng.kojo');
const k5_markcng_kojo = require('#/kojo/kojo-k5-mao/markcng.kojo');
const k5_self_kojo = require('#/kojo/kojo-k5-mao/self.kojo');
const k5_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k5-mao/dungeon-ryouzyoku.kojo');
const k5_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k5-mao/dungeon-ryouzyoku-after.kojo');
const k5_benki_kojo = require('#/kojo/kojo-k5-mao/benki.kojo');
const k5_dungeon_victory_kojo = require('#/kojo/kojo-k5-mao/dungeon-victory.kojo');
const k5_dungeon_attack_kojo = require('#/kojo/kojo-k5-mao/dungeon-attack.kojo');
const k5_colosseum_kojo = require('#/kojo/kojo-k5-mao/colosseum.kojo');
const k5_ntr_kojo = require('#/kojo/kojo-k5-mao/ntr.kojo');
const k5_execution_kojo = require('#/kojo/kojo-k5-mao/execution.kojo');
const k5_museum_kojo = require('#/kojo/kojo-k5-mao/museum.kojo');
const k5_banishment_kojo = require('#/kojo/kojo-k5-mao/banishment.kojo');
const k5_public_execution_kojo = require('#/kojo/kojo-k5-mao/public-execution.kojo');
const k5_enterenemy_kojo = require('#/kojo/kojo-k5-mao/enterenemy.kojo');
const k5_gohoubi_request_kojo = require('#/kojo/kojo-k5-mao/gohoubi-request.kojo');
const k5_gohoubi_after_kojo = require('#/kojo/kojo-k5-mao/gohoubi-after.kojo');
const k5_osioki_kojo = require('#/kojo/kojo-k5-mao/osioki.kojo');
const k5_com_kojo = require('#/kojo/kojo-k5-mao/com.kojo');

/**
 * 口上函数共用的读取面：随机源、当前角色名、自称、门面。
 * @param {(n: number) => number} [rand]
 */
function bind_ctx(rand, target = era_flag.target) {
  const rand_n = rand ?? default_rand;
  const assi = era_flag.assi;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const assi_name = assi >= 0 ? chara_name(assi) : ''; // %SAVESTR:ASSI%
  const master_name = chara_name(0); // %NAME:MASTER%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  const scf = () => self_call_first(target); // %SELF_CALL_FIRST(TARGET)%
  return {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  };
}

// eventtrain_k5：EVENTTRAIN NORMAL 档
async function eventtrain_k5(rand) {
  const { target, target_name, master_name } = bind_ctx(rand);

  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  if (EraChara.get(target).cflag.get(201) === 0) {
    await k5_event_train_kojo['event-train-1']();

    if (EraChara.get(target).talent.get(314) === 9) {
      await k5_event_train_kojo['event-train-2']({ MASTER: master_name });
      EraChara.get(target).cflag.set(201, 1);

      EraChara.get(target).cflag.set(370, 1);
    } else {
      await k5_event_train_kojo['event-train-3']({ MASTER: master_name });
      EraChara.get(target).cflag.set(201, 1);
      return 1;
    }
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).cflag.get(370) === 0 &&
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_train_kojo['event-train-4']({
      TARGET: target_name,
      MASTER: master_name,
    });

    EraChara.get(target).cflag.set(370, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) >= 1 &&
    EraChara.get(target).cflag.get(650) === 1
  ) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      await k5_event_train_kojo['event-train-5']({
        TARGET: target_name,
        MASTER: master_name,
      });

      EraChara.get(target).cflag.set(650, 0);
    } else {
      await k5_event_train_kojo['event-train-6']({
        TARGET: target_name,
        MASTER: master_name,
      });

      EraChara.get(target).cflag.set(650, 0);
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) === 1 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_train_kojo['event-train-7']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_train_kojo['event-train-8']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_train_kojo['event-train-9']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).talent.get(314) !== 9
  ) {
    await k5_event_train_kojo['event-train-10']({
      TARGET: target_name,
      MASTER: master_name,
    });
    if (EraChara.get(target).talent.get(0) === 1) {
      await k5_event_train_kojo['event-train-11']();
    }
    await k5_event_train_kojo['event-train-12']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 1
  ) {
    await k5_event_train_kojo['event-train-13']();

    if (EraChara.get(target).cflag.get(370) === 1) {
      await k5_event_train_kojo['event-train-14']({
        TARGET: target_name,
        MASTER: master_name,
      });
      if (EraChara.get(target).talent.get(0) === 1) {
        await k5_event_train_kojo['event-train-15']();
      }
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      await k5_event_train_kojo['event-train-16']({
        TARGET: target_name,
        MASTER: master_name,
      });
      if (EraChara.get(target).talent.get(0) === 1) {
        await k5_event_train_kojo['event-train-17']();
      }
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else {
      await k5_event_train_kojo['event-train-18']({
        TARGET: target_name,
        MASTER: master_name,
      });
      if (EraChara.get(target).talent.get(0) === 1) {
        await k5_event_train_kojo['event-train-19']();
      } else {
        await k5_event_train_kojo['event-train-20']();
      }
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    }
  } else if (
    EraChara.get(target).cflag.get(201) < 7 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(314) !== 9 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_train_kojo['event-train-21']({
      TARGET: target_name,
      MASTER: master_name,
    });
    EraChara.get(target).cflag.set(201, 7);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).cflag.get(201) < 8 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_train_kojo['event-train-22']();

    if (EraChara.get(target).cflag.get(370) === 1) {
      await k5_event_train_kojo['event-train-23']({
        TARGET: target_name,
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      await k5_event_train_kojo['event-train-24']({
        TARGET: target_name,
        MASTER: master_name,
      });

      if (era_flag.love_or_lewd_count >= 5) {
        await k5_event_train_kojo['event-train-25']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_event_train_kojo['event-train-26']();
        }
      } else if (era_flag.love_or_lewd_count >= 2) {
        await k5_event_train_kojo['event-train-27']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k5_event_train_kojo['event-train-28']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else {
      await k5_event_train_kojo['event-train-29']({
        TARGET: target_name,
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    }
  } else if (
    EraChara.get(target).talent.get(9) === 1 &&
    EraChara.get(target).cflag.get(201) < 9
  ) {
    await k5_event_train_kojo['event-train-30']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 9);
    return 1;
  } else if (era_flag.assi < 0) {
    await k5_kojo2(rand);
    await k5_fuku(rand);
  } else {
    await k5_kojo2(rand);
    await k5_fuku(rand);
  }
}

// k5_kojo2
async function k5_kojo2(rand) {
  const { rand_n, target, target_name, master_name } = bind_ctx(rand);

  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    await k5_event_train_kojo['repeat-1']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    era_flag.kojo_switch === 2
  ) {
    await k5_event_train_kojo['repeat-2']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 0 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_train_kojo['repeat-3']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 1 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_train_kojo['repeat-4']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_train_kojo['repeat-5']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_train_kojo['repeat-6']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k5_event_train_kojo['repeat-7']();

    if (era_flag.clothing_system !== 0) {
      if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 1
      ) {
        await k5_event_train_kojo['repeat-8']({ TARGET: target_name });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 101
      ) {
        await k5_event_train_kojo['repeat-9']({ TARGET: target_name });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 209
      ) {
        await k5_event_train_kojo['repeat-10']({
          TARGET: target_name,
          MASTER: master_name,
        });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 203
      ) {
        await k5_event_train_kojo['repeat-11']({
          TARGET: target_name,
          MASTER: master_name,
        });
        return 1;
      }
    }

    if (EraChara.get(target).talent.get(314) === 9) {
      if (rand_n(3) === 0) {
        await k5_event_train_kojo['repeat-12']({ TARGET: target_name });
      } else if (rand_n(2) === 0) {
        await k5_event_train_kojo['repeat-13']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k5_event_train_kojo['repeat-14']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (EraChara.get(target).abl.get(32) >= 3) {
          await k5_event_train_kojo['repeat-15']();
        }
        if (EraChara.get(target).abl.get(32) >= 3) {
          await k5_event_train_kojo['repeat-16']();
        }
      }
    } else {
      if (rand_n(3) === 0) {
        await k5_event_train_kojo['repeat-17']({ TARGET: target_name });
      } else if (rand_n(2) === 0) {
        await k5_event_train_kojo['repeat-18']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k5_event_train_kojo['repeat-19']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (EraChara.get(target).abl.get(32) >= 3) {
          await k5_event_train_kojo['repeat-20']();
        }
        if (EraChara.get(target).abl.get(32) >= 3) {
          await k5_event_train_kojo['repeat-21']();
        }
      }
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k5_event_train_kojo['repeat-22']();

    if (
      EraChara.get(target).cflag.get(42) === 91 &&
      EraChara.get(target).cflag.get(40) & 64 &&
      EraChara.get(target).cflag.get(601) === 901 &&
      era_flag.clothing_system !== 0
    ) {
      await k5_event_train_kojo['repeat-23']({
        TARGET: target_name,
        MASTER: master_name,
      });
      await era.print('');
    }

    if (era_flag.clothing_system !== 0) {
      if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 1
      ) {
        await k5_event_train_kojo['repeat-24']({ TARGET: target_name });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 101
      ) {
        await k5_event_train_kojo['repeat-25']();
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 209
      ) {
        await k5_event_train_kojo['repeat-26']({
          TARGET: target_name,
          MASTER: master_name,
        });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 203
      ) {
        await k5_event_train_kojo['repeat-27']({
          TARGET: target_name,
          MASTER: master_name,
        });
        return 1;
      }
    }

    if (EraChara.get(target).talent.get(314) === 9) {
      if (rand_n(3) === 0) {
        await k5_event_train_kojo['repeat-28']({ TARGET: target_name });
      } else if (rand_n(2) === 0) {
        await k5_event_train_kojo['repeat-29']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k5_event_train_kojo['repeat-30']({ TARGET: target_name });
      }
    } else {
      if (rand_n(3) === 0) {
        await k5_event_train_kojo['repeat-31']({ TARGET: target_name });
      } else if (rand_n(2) === 0) {
        await k5_event_train_kojo['repeat-32']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k5_event_train_kojo['repeat-33']({ TARGET: target_name });
      }
    }
    return 1;
  }
}

// k5_fuku
async function k5_fuku(rand) {
  const { rand_n, target, target_name } = bind_ctx(rand);

  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    return 1;
  }

  if (era_flag.clothing_system === 0) {
    return 1;
  }

  if (
    EraChara.get(target).cflag.get(42) <= 50 &&
    EraChara.get(target).cflag.get(42) !== 0
  ) {
    return 1;
  }

  if (
    (EraChara.get(target).cflag.get(40) & 28) === 0 &&
    EraChara.get(target).cflag.get(41) === 0
  ) {
    if (
      EraChara.get(target).mark.get(3) === 3 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      await k5_fuku_kojo['fuku-1']({ TARGET: target_name });
    } else if (
      EraChara.get(target).mark.get(2) === 0 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      await k5_fuku_kojo['fuku-2']();
    } else if (
      EraChara.get(target).mark.get(2) === 1 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      await k5_fuku_kojo['fuku-3']();
    } else if (
      EraChara.get(target).mark.get(2) === 2 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      await k5_fuku_kojo['fuku-4']();
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      await k5_fuku_kojo['fuku-5']();
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      await k5_fuku_kojo['fuku-6']();

      if (rand_n(3) === 0) {
        await k5_fuku_kojo['fuku-7']();
        if (rand_n(5) === 0 && EraChara.get(target).cflag.get(42) !== 91) {
          await k5_fuku_kojo['fuku-8']();
        }
      }
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 1
    ) {
      await k5_fuku_kojo['fuku-9']();

      if (rand_n(3) === 0) {
        await k5_fuku_kojo['fuku-10']();
      }
    }
  }
  return 1;

  return 0;
}

// eventend_k5：EVENTEND NORMAL 档
async function eventend_k5(rand) {
  const { target, target_name } = bind_ctx(rand);

  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  if (EraChara.get(target).base.get(0) <= 0) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    await k5_event_end_kojo['event-end-1']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_end_kojo['event-end-2']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_end_kojo['event-end-3']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_end_kojo['event-end-4']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k5_event_end_kojo['event-end-5']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    await k5_event_end_kojo['event-end-6']();

    if (EraChara.get(target).talent.get(314) === 9) {
      await k5_event_end_kojo['event-end-7']({ TARGET: target_name });
    } else {
      await k5_event_end_kojo['event-end-8']({ TARGET: target_name });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    await k5_event_end_kojo['event-end-9']();

    if (EraChara.get(target).talent.get(314) === 9) {
      await k5_event_end_kojo['event-end-10']({ TARGET: target_name });
    } else {
      await k5_event_end_kojo['event-end-11']({ TARGET: target_name });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    await k5_event_end_kojo['event-end-12']();

    if (EraChara.get(target).talent.get(314) === 9) {
      await k5_event_end_kojo['event-end-13']({ TARGET: target_name });
    } else {
      await k5_event_end_kojo['event-end-14']({ TARGET: target_name });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    await k5_event_end_kojo['event-end-15']();

    if (EraChara.get(target).talent.get(314) === 9) {
      await k5_event_end_kojo['event-end-16']({ TARGET: target_name });
    } else {
      await k5_event_end_kojo['event-end-17']({ TARGET: target_name });
    }
    return 1;
  }
  return 0;
}

// kojo_message_palamcng_5
async function kojo_message_palamcng_5(rand) {
  const { target, target_name, player_name, master_name } = bind_ctx(rand);
  let P = 0;
  let A = 0;

  if (era_flag.assi > 0 && era_flag.assiplay) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(899)) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(89)) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(90)) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(55)) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) === 1) {
    return 0;
  }

  A =
    (EraChara.get(target).delta.get(11) || 0) +
    (EraChara.get(target).delta.get(12) || 0);
  if (era_tflag.get(3) === 1 && EraChara.get(target).cflag.get(229) === 0) {
    if (era_tflag.get(20) === 1) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (A < 500 || era_tflag.get(150) === 1)
      ) {
        await k5_palamcng_kojo['palamcng-1']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (A < 500 || era_tflag.get(150) === 1)
      ) {
        await k5_palamcng_kojo['palamcng-2']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k5_palamcng_kojo['palamcng-3']({ TARGET: target_name });
      }
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_palamcng_kojo['palamcng-4']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_palamcng_kojo['palamcng-5']({ TARGET: target_name });
      } else {
        await k5_palamcng_kojo['palamcng-6']({ TARGET: target_name });
      }
    }
    EraChara.get(target).cflag.set(229, 1);
  }

  P =
    (EraChara.get(target).param.get(3) || 0) +
    (EraChara.get(target).delta.get(3) || 0);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(221) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 50) {
        await k5_palamcng_kojo['palamcng-7']({ TARGET: target_name });
      } else {
        await k5_palamcng_kojo['palamcng-8']({ TARGET: target_name });
      }
    } else {
      if (era_flag.selectcom === 50) {
        await k5_palamcng_kojo['palamcng-9']({ TARGET: target_name });
      } else {
        await k5_palamcng_kojo['palamcng-10']({ TARGET: target_name });
      }
    }
    EraChara.get(target).cflag.set(221, 1);
  }

  P =
    (EraChara.get(target).param.get(5) || 0) +
    (EraChara.get(target).delta.get(5) || 0);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(222) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 51) {
        await k5_palamcng_kojo['palamcng-11']({ TARGET: target_name });
      } else {
        await k5_palamcng_kojo['palamcng-12']({ TARGET: target_name });
      }
    } else {
      if (era_flag.selectcom === 51) {
        await k5_palamcng_kojo['palamcng-13']({ TARGET: target_name });
      } else {
        await k5_palamcng_kojo['palamcng-14']({ TARGET: target_name });
      }
    }
    EraChara.get(target).cflag.set(222, 1);
  }

  P =
    (EraChara.get(target).param.get(8) || 0) +
    (EraChara.get(target).delta.get(8) || 0);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(223) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k5_palamcng_kojo['palamcng-15']();
    } else {
      await k5_palamcng_kojo['palamcng-16']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(223, 1);
  }

  P =
    (EraChara.get(target).param.get(10) || 0) +
    (EraChara.get(target).delta.get(10) || 0);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(224) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k5_palamcng_kojo['palamcng-17']({ TARGET: target_name });
    } else {
      await k5_palamcng_kojo['palamcng-18']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    (EraChara.get(target).nowex.get(0) || 0) > 0 &&
    EraChara.get(target).cflag.get(225) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k5_palamcng_kojo['palamcng-19']({ TARGET: target_name });
    } else {
      await k5_palamcng_kojo['palamcng-20']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(225, 1);
  }

  if (
    (EraChara.get(target).nowex.get(1) || 0) > 0 &&
    EraChara.get(target).cflag.get(226) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k5_palamcng_kojo['palamcng-21']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k5_palamcng_kojo['palamcng-22']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k5_palamcng_kojo['palamcng-23']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(226, 1);
  } else if (
    (EraChara.get(target).nowex.get(1) || 0) > 0 &&
    EraChara.get(target).cflag.get(226) === 1
  ) {
    if (EraChara.get(target).talent.get(76) === 1 && era_tflag.get(60) === 1) {
      await k5_palamcng_kojo['palamcng-24']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      era_tflag.get(60) === 1
    ) {
      await k5_palamcng_kojo['palamcng-25']({ TARGET: target_name });
    } else {
      await k5_palamcng_kojo['palamcng-26']({ TARGET: target_name });
    }
  }

  if (
    (EraChara.get(target).nowex.get(2) || 0) > 0 &&
    EraChara.get(target).cflag.get(227) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k5_palamcng_kojo['palamcng-27']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k5_palamcng_kojo['palamcng-28']({ TARGET: target_name });
    } else {
      await k5_palamcng_kojo['palamcng-29']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(227, 1);
  }

  if (
    (EraChara.get(target).nowex.get(3) || 0) > 0 &&
    EraChara.get(target).cflag.get(228) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      if (
        EraChara.get(target).talent.get(110) === 1 ||
        EraChara.get(target).talent.get(114) === 1 ||
        EraChara.get(target).talent.get(119) === 1
      ) {
        await k5_palamcng_kojo['palamcng-30']({ TARGET: target_name });
      } else {
        await k5_palamcng_kojo['palamcng-31']({ TARGET: target_name });
      }
    } else if (EraChara.get(target).talent.get(85) === 1) {
      if (
        EraChara.get(target).talent.get(110) === 1 ||
        EraChara.get(target).talent.get(114) === 1 ||
        EraChara.get(target).talent.get(119) === 1
      ) {
        await k5_palamcng_kojo['palamcng-32']({ TARGET: target_name });
      } else {
        await k5_palamcng_kojo['palamcng-33']({ TARGET: target_name });
      }
    } else {
      if (
        EraChara.get(target).talent.get(110) === 1 ||
        EraChara.get(target).talent.get(114) === 1 ||
        EraChara.get(target).talent.get(119) === 1
      ) {
        await k5_palamcng_kojo['palamcng-34']({ TARGET: target_name });
      } else {
        await k5_palamcng_kojo['palamcng-35']({ TARGET: target_name });
      }
    }
    EraChara.get(target).cflag.set(228, 1);
  }
}

// kojo_message_markcng_5
async function kojo_message_markcng_5(rand) {
  const { target, target_name, master_name } = bind_ctx(rand);

  if (era_flag.assi > 0 && era_flag.assiplay) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(899)) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(89)) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(90)) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) === 1) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(55)) {
    return 0;
  }

  if (era_tflag.get(22) === 3 && EraChara.get(target).cflag.get(297) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k5_markcng_kojo['markcng-1']({ TARGET: target_name });
    } else {
      await k5_markcng_kojo['markcng-2']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) === 3 && EraChara.get(target).cflag.get(298) === 0) {
    if (
      EraChara.get(target).talent.get(85) === 1 ||
      EraChara.get(target).talent.get(76) === 1
    ) {
      await k5_markcng_kojo['markcng-3']({ TARGET: target_name });
    } else {
      await k5_markcng_kojo['markcng-4']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) === 3 && EraChara.get(target).cflag.get(299) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k5_markcng_kojo['markcng-5']({
        TARGET: target_name,
        MASTER: master_name,
      });
    } else {
      await k5_markcng_kojo['markcng-6']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) === 3 && EraChara.get(target).cflag.get(300) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k5_markcng_kojo['markcng-7']({
        TARGET: target_name,
        MASTER: master_name,
      });
    } else {
      await k5_markcng_kojo['markcng-8']({
        TARGET: target_name,
        MASTER: master_name,
      });
    }
    EraChara.get(target).cflag.set(300, 1);
  }
}

// self_kojo_k5
async function self_kojo_k5(ctx, rand) {
  const { target, target_name, assi_name, master_name } = bind_ctx(rand);
  const Q = ctx.q;
  const s = ctx.s;
  const S = ctx.sale_price;

  if (kojo_event.first_kiss_event === 1) {
    if (Q === 1) {
      await k5_self_kojo['self-1']({ ASSISTANT: assi_name });
      await k5_self_kojo['self-2']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else if (Q === 2) {
      await k5_self_kojo['self-3']();
      await k5_self_kojo['self-4']({ TARGET: target_name });
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(261) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k5_self_kojo['self-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(261, 6);
      } else if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 5 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_self_kojo['self-6']({ TARGET: target_name });
        } else {
          await k5_self_kojo['self-7']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(261, 5);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(261) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 尻穴狂
        await k5_self_kojo['self-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_self_kojo['self-9']({ TARGET: target_name });
        } else {
          await k5_self_kojo['self-10']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_self_kojo['self-11']();
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_self_kojo['self-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(261, 1);
      }
    }
  }

  if (kojo_event.first_kiss_event === 2) {
    if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(262) < 5 || era_flag.kojo_switch === 2)
    ) {
      await k5_self_kojo['self-13']({ ASSISTANT: assi_name });
      EraChara.get(target).cflag.set(262, 5);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(262) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k5_self_kojo['self-14']({ ASSISTANT: assi_name });

      if (era_tflag.get(23) === 3) {
        await k5_self_kojo['self-15']({ ASSISTANT: assi_name });
      } else {
        await k5_self_kojo['self-16']({ ASSISTANT: assi_name });
        // 的 `PRINTFORM %SAVESTR:ASSI%看着那样的少女、感到很满意` 与
        // 两条互斥 PRINTFORMW 终点同属一行：前缀提到语句外当局部量，
        // 两支各自拼同一份前缀，只记自己那一支的末行（#625）
        const assi_front_6150 = `${assi_name}看着那样的少女、感到很满意`;
        if (era_flag.time === 0) {
          await era.printAndWait(
            `${assi_name}看着那样的少女、感到很满意` +
              `直到天黑一直都在玩弄着少女………`,
          );
        } else {
          await era.printAndWait(assi_front_6150 + `整个晚上都在玩弄着少女………`);
        }
      }
      EraChara.get(target).cflag.set(262, 4);
    } else if (
      EraChara.get(target).abl.get(33) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k5_self_kojo['self-17']({ ASSISTANT: assi_name });
      EraChara.get(target).cflag.set(262, 3);
    } else if (
      EraChara.get(target).abl.get(22) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k5_self_kojo['self-18']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      EraChara.get(target).cflag.set(262, 2);
    } else if (
      EraChara.get(target).cflag.get(262) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k5_self_kojo['self-19']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      EraChara.get(target).cflag.set(262, 1);
    }
  }

  if (kojo_event.first_kiss_event === 3) {
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(263) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k5_self_kojo['self-20']({ TARGET: target_name });
      EraChara.get(target).cflag.set(263, 4);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k5_self_kojo['self-21']({
        TARGET: target_name,
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k5_self_kojo['self-22']({ TARGET: target_name });
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k5_self_kojo['self-23']({ TARGET: target_name });
      EraChara.get(target).cflag.set(263, 1);
    }
  }

  if (kojo_event.first_kiss_event === 4) {
    if (
      EraChara.get(target).abl.get(2) >= 4 &&
      (EraChara.get(target).cflag.get(264) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k5_self_kojo['self-24']({
        TARGET: target_name,
        MASTER: master_name,
      });
      if (s >= 3) {
        await k5_self_kojo['self-25']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k5_self_kojo['self-26']({ TARGET: target_name });
      EraChara.get(target).cflag.set(264, 1);
    }
  }

  if (kojo_event.first_kiss_event === 5) {
    if (EraChara.get(target).cflag.get(265) < 1 || era_flag.kojo_switch === 2) {
      await k5_self_kojo['self-27']({ TARGET: target_name });
      EraChara.get(target).cflag.set(265, 1);
    }
  }

  if (kojo_event.first_kiss_event === 6) {
    if (EraChara.get(target).talent.get(85)) {
      if (EraChara.get(target).talent.get(314) === 9) {
        if (S >= 1000000) {
          await k5_self_kojo['self-28']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (S >= 500000) {
          await k5_self_kojo['self-29']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (S >= 100000) {
          await k5_self_kojo['self-30']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-31']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else {
        if (S >= 1000000) {
          await k5_self_kojo['self-32']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (S >= 500000) {
          await k5_self_kojo['self-33']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (S >= 100000) {
          await k5_self_kojo['self-34']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-35']({ TARGET: target_name });
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_self_kojo['self-36']();
          } else {
            await k5_self_kojo['self-37']();
          }
          await k5_self_kojo['self-38']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      }
    } else if (EraChara.get(target).mark.get(3) === 3) {
      if (EraChara.get(target).talent.get(314) === 9) {
        await k5_self_kojo['self-39']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k5_self_kojo['self-40']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
    } else if (EraChara.get(target).talent.get(76)) {
      if (EraChara.get(target).talent.get(314) === 9) {
        if (S >= 1000000) {
          await k5_self_kojo['self-41']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (S >= 500000) {
          await k5_self_kojo['self-42']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (S >= 100000) {
          await k5_self_kojo['self-43']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-44']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else {
        if (S >= 1000000) {
          await k5_self_kojo['self-45']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (S >= 500000) {
          await k5_self_kojo['self-46']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (S >= 100000) {
          await k5_self_kojo['self-47']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-48']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      }
    } else {
      if (EraChara.get(target).talent.get(314) === 9) {
        await k5_self_kojo['self-49']({ TARGET: target_name });
      } else {
        await k5_self_kojo['self-50']({ TARGET: target_name });
      }
    }
  }

  if (kojo_event.first_kiss_event === 11) {
    if (EraChara.get(target).cflag.get(271) === 0) {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k5_self_kojo['self-51']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-52']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-53']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (
        EraChara.get(target).talent.get(76) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-54']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-55']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k5_self_kojo['self-56']({ TARGET: target_name });
        } else {
          await k5_self_kojo['self-57']();
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k5_self_kojo['self-58']();
      } else if (EraChara.get(target).talent.get(85)) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-59']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-60']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (EraChara.get(target).talent.get(76)) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-61']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-62']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (EraChara.get(target).mark.get(3) === 3) {
        await k5_self_kojo['self-63']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-64']({ TARGET: target_name });
        } else {
          await k5_self_kojo['self-65']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(271, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k5_self_kojo['self-66']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-67']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-68']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (
        EraChara.get(target).talent.get(76) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-69']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-70']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k5_self_kojo['self-71']({ TARGET: target_name });
        } else {
          await k5_self_kojo['self-72']();
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k5_self_kojo['self-73']();
      } else if (EraChara.get(target).talent.get(85)) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-74']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-75']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (EraChara.get(target).talent.get(76)) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-76']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-77']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (EraChara.get(target).mark.get(3) === 3) {
        await k5_self_kojo['self-78']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-79']({ TARGET: target_name });
        } else {
          await k5_self_kojo['self-80']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(271, 1);
    }
  }

  if (kojo_event.first_kiss_event === 12) {
    if (EraChara.get(target).cflag.get(272) === 0) {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k5_self_kojo['self-81']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-82']({ TARGET: target_name });
        } else {
          await k5_self_kojo['self-83']({ TARGET: target_name });
        }
      } else if (
        EraChara.get(target).talent.get(76) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-84']({ TARGET: target_name });
        } else {
          await k5_self_kojo['self-85']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k5_self_kojo['self-86']();
        } else {
          await k5_self_kojo['self-87']();
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k5_self_kojo['self-88']();
      } else if (EraChara.get(target).talent.get(85)) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-89']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-90']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (EraChara.get(target).talent.get(76)) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-91']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-92']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k5_self_kojo['self-93']({ TARGET: target_name });
      } else if (EraChara.get(target).mark.get(3) === 3) {
        await k5_self_kojo['self-94']({ TARGET: target_name });
      } else {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-95']({ TARGET: target_name });
        } else {
          await k5_self_kojo['self-96']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(272, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k5_self_kojo['self-97']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-98']({ TARGET: target_name });
        } else {
          await k5_self_kojo['self-99']({ TARGET: target_name });
        }
      } else if (
        EraChara.get(target).talent.get(76) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-100']({ TARGET: target_name });
        } else {
          await k5_self_kojo['self-101']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k5_self_kojo['self-102']();
        } else {
          await k5_self_kojo['self-103']();
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k5_self_kojo['self-104']();
      } else if (EraChara.get(target).talent.get(85)) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-105']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-106']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (EraChara.get(target).talent.get(76)) {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-107']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_self_kojo['self-108']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k5_self_kojo['self-109']({ TARGET: target_name });
      } else if (EraChara.get(target).mark.get(3) === 3) {
        await k5_self_kojo['self-110']({ TARGET: target_name });
      } else {
        if (EraChara.get(target).talent.get(314) === 9) {
          await k5_self_kojo['self-111']({ TARGET: target_name });
        } else {
          await k5_self_kojo['self-112']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(272, 1);
    }
  }

  if (kojo_event.first_kiss_event === 13) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      if (EraChara.get(target).talent.get(153)) {
        await k5_self_kojo['self-113']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(154)) {
        await k5_self_kojo['self-114']({ TARGET: target_name });
      }
    }
    EraChara.get(target).cflag.set(273, 1);
  }

  if (kojo_event.first_kiss_event === 14) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      await k5_self_kojo['self-115']();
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

// dungeon_ryouzyoku_k5
async function dungeon_ryouzyoku_k5(rand) {
  const { target, target_name } = bind_ctx(rand);

  await k5_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1']();

  if (EraChara.get(target).talent.get(0) === 1) {
    await k5_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']({
      TARGET: target_name,
    });
  } else {
    await k5_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-3']({
      TARGET: target_name,
    });
  }

  return 0;
}

// dungeon_ryouzyoku_after_k5
async function dungeon_ryouzyoku_after_k5(rand) {
  const { target, target_name } = bind_ctx(rand);

  if (EraChara.get(target).talent.get(0) === 1) {
    await k5_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']({
      TARGET: target_name,
    });

    if (EraChara.get(target).exp.get(1) > 20) {
      await k5_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k5_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k5_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']({
        TARGET: target_name,
      });
    }
  } else {
    await k5_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']({
      TARGET: target_name,
    });

    if (EraChara.get(target).exp.get(0) > 20) {
      await k5_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k5_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k5_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k5_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']({
        TARGET: target_name,
      });
    }
  }
}

// benki_koujo_k5
async function benki_koujo_k5(rand) {
  const { target } = bind_ctx(rand);
  const a = target;

  if (era_flag.benki_behavior === 0) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k5_benki_kojo['benki-1']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k5_benki_kojo['benki-2']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k5_benki_kojo['benki-3']();
    } else {
      await k5_benki_kojo['benki-4']();
    }
  } else if (era_flag.benki_behavior === 1) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k5_benki_kojo['benki-5']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k5_benki_kojo['benki-6']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k5_benki_kojo['benki-7']();
    } else {
      await k5_benki_kojo['benki-8']();
    }
  } else if (era_flag.benki_behavior === 2) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k5_benki_kojo['benki-9']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k5_benki_kojo['benki-10']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k5_benki_kojo['benki-11']();
    } else {
      await k5_benki_kojo['benki-12']();
    }
  } else if (era_flag.benki_behavior === 3) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k5_benki_kojo['benki-13']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k5_benki_kojo['benki-14']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k5_benki_kojo['benki-15']();
    } else {
      await k5_benki_kojo['benki-16']();
    }
  } else if (era_flag.benki_behavior === 4) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k5_benki_kojo['benki-17']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k5_benki_kojo['benki-18']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k5_benki_kojo['benki-19']();
    } else {
      await k5_benki_kojo['benki-20']();
    }
  } else if (era_flag.benki_behavior === 5) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k5_benki_kojo['benki-21']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k5_benki_kojo['benki-22']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k5_benki_kojo['benki-23']();
    } else {
      await k5_benki_kojo['benki-24']();
    }
  }

  return 0;
}

// dungeon_victory_k5
async function dungeon_victory_k5(ctx, rand) {
  const { target, rand_n, target_name } = bind_ctx(rand, ctx.target);
  const a = target;

  if (EraChara.get(a).talent.get(76) === 1) {
    await k5_dungeon_victory_kojo['dungeon-victory-1']();
    await era.print('');

    if (rand_n(3) === 0) {
      await k5_dungeon_victory_kojo['dungeon-victory-2']();
    } else if (rand_n(2) === 0) {
      await k5_dungeon_victory_kojo['dungeon-victory-3']();
    } else {
      await k5_dungeon_victory_kojo['dungeon-victory-4']();
    }

    if (
      (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) <
        50 ||
      (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
    ) {
      await k5_dungeon_victory_kojo['dungeon-victory-5']({
        TARGET: target_name,
      });
    } else {
      await k5_dungeon_victory_kojo['dungeon-victory-6']({
        TARGET: target_name,
      });
    }
  } else {
    await k5_dungeon_victory_kojo['dungeon-victory-7']();
    await era.print('');

    if (rand_n(3) === 0) {
      await k5_dungeon_victory_kojo['dungeon-victory-8']();
    } else if (rand_n(2) === 0) {
      await k5_dungeon_victory_kojo['dungeon-victory-9']();
    } else {
      await k5_dungeon_victory_kojo['dungeon-victory-10']();
    }

    if (
      (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) <
        50 ||
      (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
    ) {
      await k5_dungeon_victory_kojo['dungeon-victory-11']({
        TARGET: target_name,
      });
    } else {
      await k5_dungeon_victory_kojo['dungeon-victory-12']({
        TARGET: target_name,
      });
    }
  }

  return 0;
}

// dungeon_attack_k5
async function dungeon_attack_k5(ctx, rand) {
  const { rand_n, target } = bind_ctx(rand, ctx.target);

  if (EraChara.get(target).cflag.get(1) === 2) {
    if (rand_n(3) === 0) {
      await k5_dungeon_attack_kojo['dungeon-attack-1']();
    } else if (rand_n(2) === 0) {
      await k5_dungeon_attack_kojo['dungeon-attack-2']();
    } else {
      await k5_dungeon_attack_kojo['dungeon-attack-3']();
    }
  } else {
    if (rand_n(3) === 0) {
      await k5_dungeon_attack_kojo['dungeon-attack-4']();
    } else if (rand_n(2) === 0) {
      await k5_dungeon_attack_kojo['dungeon-attack-5']();
    } else {
      await k5_dungeon_attack_kojo['dungeon-attack-6']();
    }
  }

  return 0;
}

// colosseum_kojo_5
async function colosseum_kojo_5(rand) {
  const { target, assi, target_name, assi_name, master_name } = bind_ctx(rand);
  // 死斗场三处同型的武器名：
  // TALENT:ASSI:121/122 有则「阴茎」，否则持假阳具时补「假阳具」，两段都不出
  // 时为空串。
  // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写（#552）
  const assi_has_penis =
    EraChara.get(assi).talent.get(121) === 1 ||
    EraChara.get(assi).talent.get(122) === 1;
  const assi_has_toy = (era_item.dildo.count || 0) === 1;

  if (era_flag.selectcom === 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await k5_colosseum_kojo['colosseum-1']({ TARGET: target_name });
    } else {
      await k5_colosseum_kojo['colosseum-2']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k5_colosseum_kojo['colosseum-3']({ TARGET: target_name });
      } else {
        await k5_colosseum_kojo['colosseum-4']({ TARGET: target_name });
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k5_colosseum_kojo['colosseum-5']({
          TARGET: target_name,
          MASTER: master_name,
          ASSISTANT: assi_name,
        });
      } else {
        await k5_colosseum_kojo['colosseum-6']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
    }
    return 0;
  }

  if (era_flag.selectcom === 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k5_colosseum_kojo['colosseum-7']();
      // 同一行输出：无后缀 PRINTFORM/PRINT 连续
      // 不换行，末行 PRINTFORMW 才收行。两条 SIF 互斥——条件提到语句外当取值
      // （assi_has_penis/assi_has_toy），文本留在输出语句里（#625）
      await era.printAndWait(
        `舔着${assi_name}的` +
          (assi_has_penis ? `阴茎` : assi_has_toy ? `假阳具` : '') +
          `${target_name}露出心旷神怡的表情……`,
      );
    } else {
      await k5_colosseum_kojo['colosseum-8']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k5_colosseum_kojo['colosseum-9']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else {
      await k5_colosseum_kojo['colosseum-10']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k5_colosseum_kojo['colosseum-11']();
      // 同组的一整行（#625）
      await era.printAndWait(
        `${assi_name}一边听着哀嚎` +
          (assi_has_penis ? `阴茎` : assi_has_toy ? `假阳具` : '') +
          `继续毫不留情地蹂躏着${target_name}的阴道……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k5_colosseum_kojo['colosseum-12']({ TARGET: target_name });
    } else {
      await k5_colosseum_kojo['colosseum-13']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k5_colosseum_kojo['colosseum-14']();
      // 同组的一整行（#625）
      await era.printAndWait(
        `${assi_name}一边听着哀嚎` +
          (assi_has_penis ? `阴茎` : assi_has_toy ? `假阳具` : '') +
          `继续毫不留情地蹂躏着${target_name}的肛门……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k5_colosseum_kojo['colosseum-15']({ TARGET: target_name });
    } else {
      await k5_colosseum_kojo['colosseum-16']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 51) {
    await k5_colosseum_kojo['colosseum-17']();
    return 0;
  }

  return 0;
}

// ntr_koujo_k5
async function ntr_koujo_k5(rand, P) {
  const { target } = bind_ctx(rand);
  P = P ?? 0;

  if (EraChara.get(target).cflag.get(650) === 0) {
    EraChara.get(target).cflag.set(650, 1);
  }

  if (P === 1) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k5_ntr_kojo['ntr-1']();
    } else {
      await k5_ntr_kojo['ntr-2']();
    }
    EraChara.get(target).cflag.set(651, 1);
  } else if (P === 2) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k5_ntr_kojo['ntr-3']();
    } else {
      await k5_ntr_kojo['ntr-4']();
    }
    EraChara.get(target).cflag.set(652, 1);
  } else if (P === 3) {
    if (EraChara.get(target).talent.get(136)) {
      await k5_ntr_kojo['ntr-5']();
    } else if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k5_ntr_kojo['ntr-6']();
    } else {
      await k5_ntr_kojo['ntr-7']();
    }
    EraChara.get(target).cflag.set(653, 1);
  } else if (P === 4) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k5_ntr_kojo['ntr-8']();
    } else {
      await k5_ntr_kojo['ntr-9']();
    }
    EraChara.get(target).cflag.set(654, 1);
  } else if (P === 5) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k5_ntr_kojo['ntr-10']();
    } else {
      await k5_ntr_kojo['ntr-11']();
    }
    EraChara.get(target).cflag.set(655, 1);
  } else if (P === 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k5_ntr_kojo['ntr-12']();
    } else {
      await k5_ntr_kojo['ntr-13']();
    }
    EraChara.get(target).cflag.set(656, 1);
  } else if (P === 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k5_ntr_kojo['ntr-14']();
    } else {
      await k5_ntr_kojo['ntr-15']();
    }
    EraChara.get(target).cflag.set(657, 1);
  } else if (P === 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      if (EraChara.get(target).cflag.get(102) === 1) {
        await k5_ntr_kojo['ntr-16']();
      } else {
        await k5_ntr_kojo['ntr-17']();
      }
    } else {
      await k5_ntr_kojo['ntr-18']();
    }
  }
  return 0;
}

// exucution_koujo_k5
async function exucution_koujo_k5(event_no) {
  bind_ctx();

  if (event_no === 4) {
    await k5_execution_kojo['execution-1']();
  } else if (event_no === 5) {
    await k5_execution_kojo['execution-2']();
  } else if (event_no === 6) {
    await k5_execution_kojo['execution-3']();
  } else if (event_no === 7) {
    await era.printAndWait('');
  }
}

// museum_koujo_k5
async function museum_koujo_k5(event_no) {
  bind_ctx();

  if (event_no === 0) {
    await k5_museum_kojo['museum-1']();
  } else if (event_no === 1) {
    await k5_museum_kojo['museum-2']();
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

// banishment_koujo_k5
async function banishment_koujo_k5(event_no) {
  bind_ctx();

  if (event_no === 0) {
    await k5_banishment_kojo['banishment-1']();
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

// public_exucution_koujo_k5
async function public_exucution_koujo_k5(event_no) {
  bind_ctx();

  if (event_no === 0) {
    await k5_public_execution_kojo['public-execution-1']();
  } else if (event_no === 1) {
    await k5_public_execution_kojo['public-execution-2']();
  } else if (event_no === 2) {
    await era.printAndWait('');
  }
}

// grotesque_koujo_k5
async function grotesque_koujo_k5(event_no) {
  bind_ctx();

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

// enterenemy_koujo_k5
async function enterenemy_koujo_k5(ctx, rand) {
  const { target } = bind_ctx(rand, ctx.target);
  const a = target;

  if (EraChara.get(a).talent.get(76) === 1) {
    await k5_enterenemy_kojo['enterenemy-1']();
  } else {
    await k5_enterenemy_kojo['enterenemy-2']();
  }
}

// gohoubi_request_koujo_k5
async function gohoubi_request_koujo_k5(cid) {
  const a = cid;

  if (EraChara.get(a).cflag.get(504) === 0) {
    await k5_gohoubi_request_kojo['gohoubi-request-1']();
  } else if (
    EraChara.get(a).cflag.get(504) === 1 ||
    EraChara.get(a).cflag.get(504) === 2 ||
    EraChara.get(a).cflag.get(504) === 3
  ) {
    // 同一行输出：无后缀 PRINTFORM/PRINT 连续
    // 不换行，末行 PRINTFORMW 才收行——条件提到语句外当取值、文本留在输出
    // 语句里（#625）
    const beast_word =
      EraChara.get(a).cflag.get(504) === 1
        ? '犬'
        : EraChara.get(a).cflag.get(504) === 2
          ? '豚'
          : '马';
    await era.printAndWait(
      `「如果打倒勇者姐姐的话请给我奖赏、好想和` + beast_word + `做爱啊♪」`,
    );
  } else if (EraChara.get(a).cflag.get(504) === 4) {
    await k5_gohoubi_request_kojo['gohoubi-request-2']();
  } else if (EraChara.get(a).cflag.get(504) === 5) {
    await k5_gohoubi_request_kojo['gohoubi-request-3']();
  } else if (EraChara.get(a).cflag.get(504) === 6) {
    await k5_gohoubi_request_kojo['gohoubi-request-4']();
  } else if (EraChara.get(a).cflag.get(504) === 7) {
    await k5_gohoubi_request_kojo['gohoubi-request-5']();
  } else if (EraChara.get(a).cflag.get(504) === 8) {
    await k5_gohoubi_request_kojo['gohoubi-request-6']();
  } else if (EraChara.get(a).cflag.get(504) === 9) {
    await k5_gohoubi_request_kojo['gohoubi-request-7']();
  }
}

// gohoubi_after_koujo_k5
async function gohoubi_after_koujo_k5(cid, choice) {
  const { target } = bind_ctx(undefined, cid);
  const a = target;

  if (choice === 0) {
    await k5_gohoubi_after_kojo['gohoubi-after-1']();
  } else if (choice === 1) {
    await k5_gohoubi_after_kojo['gohoubi-after-2']();
  } else if (choice === 2) {
    if (EraChara.get(a).cflag.get(504) === 0) {
      await k5_gohoubi_after_kojo['gohoubi-after-3']();
    } else if (EraChara.get(a).cflag.get(504) === 1) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k5_gohoubi_after_kojo['gohoubi-after-4']();
      } else {
        await k5_gohoubi_after_kojo['gohoubi-after-5']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 2) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k5_gohoubi_after_kojo['gohoubi-after-6']();
      } else {
        await k5_gohoubi_after_kojo['gohoubi-after-7']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 3) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k5_gohoubi_after_kojo['gohoubi-after-8']();
      } else {
        await k5_gohoubi_after_kojo['gohoubi-after-9']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 4) {
      await k5_gohoubi_after_kojo['gohoubi-after-10']();
    } else if (EraChara.get(a).cflag.get(504) === 5) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k5_gohoubi_after_kojo['gohoubi-after-11']();
      } else {
        await k5_gohoubi_after_kojo['gohoubi-after-12']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 6) {
      await k5_gohoubi_after_kojo['gohoubi-after-13']();
    } else if (EraChara.get(a).cflag.get(504) === 7) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k5_gohoubi_after_kojo['gohoubi-after-14']();
      } else {
        await k5_gohoubi_after_kojo['gohoubi-after-15']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 8) {
      await k5_gohoubi_after_kojo['gohoubi-after-16']();
    } else if (EraChara.get(a).cflag.get(504) === 9) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k5_gohoubi_after_kojo['gohoubi-after-17']();
      } else {
        await k5_gohoubi_after_kojo['gohoubi-after-18']();
      }
    } else {
      // 源空 ELSE 支
    }
  }
}

// osioski_koujo_k5
async function osioki_koujo_k5(cid, choice) {
  const { target } = bind_ctx(undefined, cid);
  const a = target;

  if (choice === 0) {
    await k5_osioki_kojo['osioki-1']();
  } else if (choice === 1) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k5_osioki_kojo['osioki-2']();
    } else {
      await k5_osioki_kojo['osioki-3']();
    }
  } else if (choice === 2) {
    if (EraChara.get(a).abl.get(17) >= 4) {
      await k5_osioki_kojo['osioki-4']();
    } else {
      await k5_osioki_kojo['osioki-5']();
    }
  } else if (choice === 3) {
    if (EraChara.get(a).abl.get(17) >= 6) {
      await k5_osioki_kojo['osioki-6']();
    } else {
      await k5_osioki_kojo['osioki-7']();
    }
  } else if (choice === 4) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k5_osioki_kojo['osioki-8']();
    } else {
      await k5_osioki_kojo['osioki-9']();
    }
  } else if (choice === 5) {
    if (
      EraChara.get(a).talent.get(88) === 1 ||
      EraChara.get(a).talent.get(76) === 1
    ) {
      await k5_osioki_kojo['osioki-10']();
    } else {
      await k5_osioki_kojo['osioki-11']();
    }
  } else if (choice === 6) {
    await k5_osioki_kojo['osioki-12']();
  } else if (choice === 7) {
    await k5_osioki_kojo['osioki-13']();
  } else if (choice === 8) {
    await k5_osioki_kojo['osioki-14']();
  } else if (choice === 9) {
    await k5_osioki_kojo['osioki-15']();
  }
}

/**
 * gobi_koujo_k5：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 5 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做（#570）。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg_0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k5(arg_0, rand) {
  return gobi_text(5, arg_0, rand);
}

/**
 * K5 マオ（村娘A）的口上子类（#855：与 KojoK4 同款，钩子各自转交本文件的口上
 * 本体）。
 *
 * 每个钩子都是**一行转交、实参原样透传**：迁移前族注册的第二参就是这些本体
 * （`self_kojo_family.register(5, self_kojo_k5)` 之类），所以调用形状与台词本体
 * 一字未动。本类因此成了「K5 在哪些时机说话」的唯一清单——没覆盖的钩子落到
 * 基类的默认实现（不输出）；`dog_kojo` 就是其中之一（K5 兽奸静默跳过）。
 *
 * == 头部检查为什么在 header_checks() 里（#862） ==
 *
 * 七道检查（顺序见文件头）原来是 kojo_message_com_5 的前段，现在住在
 * `header_checks()`：基类模板方法先跑它、通过后再进 select_com，顺序与
 * 结果与迁移前一致。模块导出的 `kojo_message_com_5` 是薄壳，存量用例直调它
 * 时仍走同一条路径（头部检查 → 指令方法）。
 *
 * == 指令口上为什么拆成方法（#862） ==
 *
 * 原巨型函数的指令分支按 SELECTCOM 拆成 `com_<编号>` 方法：方法里只留原来
 * `if (era_flag.selectcom === N) { ... }` 的内部语句，分派由 `select_com()`
 * 一行转交工厂的 `run_select_com`。同一编号的 TEQUIP 有/无两条链按原顺序
 * 合进同一个方法。
 */
class KojoK5 extends KojoBase {
  /**
   * 头部检查（迁移前巨型函数的前段，顺序与集合照旧）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<boolean>} true = 继续说，false = 本回合不响
   */
  async header_checks(rand) {
    const rand_n = rand ?? default_rand;
    const target = era_flag.target;
    // 助手が調教した時に口上をスキップする
    if (era_flag.assi > 0 && era_flag.assiplay) {
      return false;
    }
    // ボールギャグ着用時（SELECTCOM == 45 自己说话不算）
    if (EraChara.get(target).tequip.get(45) && era_flag.selectcom !== 45) {
      return false;
    }
    // 失神時（TFLAG:899）
    if (era_tflag.get(899)) {
      return false;
    }
    // 獣姦プレイ中（K5 是静默跳过，无 DOG_KOJO 调用）
    if (EraChara.get(target).tequip.get(89)) {
      return false;
    }
    // 触手調教中（TEQUIP:90）
    if (EraChara.get(target).tequip.get(90)) {
      return false;
    }
    // コロシアム中は専用口上
    if (EraChara.get(target).tequip.get(55)) {
      await colosseum_kojo_5(rand_n);
      return false;
    }
    // 崩坏した場合（TALENT:9）
    if (EraChara.get(target).talent.get(9) === 1) {
      return false;
    }
    return true;
  }

  /**
   * 指令分支体：按 SELECTCOM 从工厂反查 com_<编号> 方法（#862）。
   * 没有对应方法的指令静默返回 0，与拆分前没有命中分支一致。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<number>} 0（调用方不读）
   */
  async select_com(rand) {
    return run_select_com(this, rand);
  }

  async kojo_message_palamcng(...args) {
    return kojo_message_palamcng_5(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_5(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k5(...args);
  }

  /** 死斗场专用（由 kojo_message_com_5 的头部检查岔入） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_5(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k5(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k5(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k5(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k5(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k5(...args);
  }

  async ntr_koujo(...args) {
    return ntr_koujo_k5(...args);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k5(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k5(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k5(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k5(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k5(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k5(...args);
  }

  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k5(...args);
  }

  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k5(...args);
  }

  /** 惩罚结算后：本体沿用史拼 osioki_koujo_k5（钩子名按基类） */
  async osioski_koujo(...args) {
    return osioki_koujo_k5(...args);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k5(...args);
  }

  /**
   * EVENTTRAIN：调教开始时的口上（#859 起由工厂按性格编号分发一次，
   * 不再每个性格各注册一份处理器）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<number>} 0（调用方不读）
   */
  async event_train(rand) {
    return eventtrain_k5(rand);
  }

  /** EVENTEND：调教结束时的口上（分发同 event_train） */
  async event_end(rand) {
    return eventend_k5(rand);
  }

  // ===== 指令口上：一个 COM 一个方法（#862，由工厂按枚举反查）=====

  /** COM 0：爱抚 */
  async com_0(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    const mark = (i) => EraChara.get(target).mark.get(i) || 0;

    // 初めて（CFLAG:301 == 0）
    if (EraChara.get(target).cflag.get(301) === 0) {
      // 屈服刻印Lv2以上
      if (mark(2) >= 2) {
        await k5_com_kojo['com-0-1']();
      } else {
        await k5_com_kojo['com-0-2']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    }

    // 二回目以降
    // 淫乱（TALENT:76）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
    ) {
      await k5_com_kojo['com-0-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(301, 6);
    } else if (
      // 愛慕（TALENT:85）
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k5_com_kojo['com-0-4']({ TARGET: target_name });
      EraChara.get(target).cflag.set(301, 5);
    } else if (
      // 屈服刻印Lv3
      mark(2) === 3 &&
      (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k5_com_kojo['com-0-5']({ TARGET: target_name });
      EraChara.get(target).cflag.set(301, 4);
    } else if (
      // 屈服刻印Lv2
      mark(2) === 2 &&
      (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k5_com_kojo['com-0-6']({ TARGET: target_name });
      EraChara.get(target).cflag.set(301, 3);
    } else if (
      // それ以外（MARK:2 <= 1）
      mark(2) <= 1 &&
      (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
    ) {
      await k5_com_kojo['com-0-7']({ TARGET: target_name });
      EraChara.get(target).cflag.set(301, 2);
    }
    return 0;
  }

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k5_com_kojo['com-1-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k5_com_kojo['com-1-2']({
          TARGET: target_name,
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
        await k5_com_kojo['com-1-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-1-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-1-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-1-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    let P = 0;
    if (EraChara.get(target).cflag.get(303) === 0) {
      if (EraChara.get(target).abl.get(3) >= 3) {
        await k5_com_kojo['com-2-1']({ TARGET: target_name });
      } else {
        await k5_com_kojo['com-2-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(303, 1);
      return 0;
    } else {
      P =
        (EraChara.get(target).param.get(3) || 0) +
        (EraChara.get(target).delta.get(3) || 0);

      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-2-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-2-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-2-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-2-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-2-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-2-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 4);
      } else if (
        P >= PALAMLV[2] &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-2-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 3);
      } else if (
        EraChara.get(target).cflag.get(303) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-2-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(303, 2);
      }
      return 0;
    }
  }

  /** COM 3：自慰 */
  async com_3(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(304) === 0) {
      await k5_com_kojo['com-3-1']();
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-3-2']({ TARGET: target_name });
        EraChara.get(target).cflag.set(304, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-3-3']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-3-4']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-3-5']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(304, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k5_com_kojo['com-3-6']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-3-7']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(304, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-3-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(304, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-3-9']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-3-10']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-3-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(304, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k5_com_kojo['com-3-12']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-3-13']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(304, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(31) >= 1 &&
        (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k5_com_kojo['com-3-14']();
        } else {
          await k5_com_kojo['com-3-15']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(304, 3);
      } else if (
        EraChara.get(target).cflag.get(304) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (rand_n(2) === 0) {
          await k5_com_kojo['com-3-16']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-3-17']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(304, 2);
      }
      return 0;
    }
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(306) === 0) {
      if (
        EraChara.get(target).talent.get(130) === 1 &&
        EraChara.get(target).param.get(5) > PALAMLV[3] &&
        EraChara.get(target).tequip.get(16) === 0 &&
        EraChara.get(target).tequip.get(15) === 0
      ) {
        if (
          EraChara.get(target).talent.get(85) === 1 ||
          EraChara.get(target).talent.get(76) === 1
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-5-1']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k5_com_kojo['com-5-2']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-5-3']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k5_com_kojo['com-5-4']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
      } else {
        if (
          EraChara.get(target).talent.get(85) === 1 ||
          EraChara.get(target).talent.get(76) === 1
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-5-5']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-5-6']({ PLAYER: player_name });
          }
        } else {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-5-7']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-5-8']();
          }
        }
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(130) === 1 &&
        EraChara.get(target).param.get(5) > PALAMLV[3] &&
        EraChara.get(target).tequip.get(16) === 0 &&
        EraChara.get(target).tequip.get(15) === 0
      ) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(306) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-5-9']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k5_com_kojo['com-5-10']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          EraChara.get(target).cflag.set(306, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(306) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-5-11']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k5_com_kojo['com-5-12']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          EraChara.get(target).cflag.set(306, 4);
        } else if (
          EraChara.get(target).abl.get(1) >= 3 &&
          (EraChara.get(target).cflag.get(306) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-5-13']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k5_com_kojo['com-5-14']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          EraChara.get(target).cflag.set(306, 3);
        } else if (
          EraChara.get(target).cflag.get(306) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-5-15']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k5_com_kojo['com-5-16']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          EraChara.get(target).cflag.set(306, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(306) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-5-17']();
            if (EraChara.get(target).talent.get(114) === 1) {
              await k5_com_kojo['com-5-18']();
            }
            await k5_com_kojo['com-5-19']({ TARGET: target_name });
            if (EraChara.get(target).cflag.get(7) & 1) {
              await k5_com_kojo['com-5-20']();
            }
          } else {
            await k5_com_kojo['com-5-21']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            if (EraChara.get(target).cflag.get(7) & 1) {
              await k5_com_kojo['com-5-22']();
            }
          }
          EraChara.get(target).cflag.set(306, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(306) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-5-23']({ TARGET: target_name });
            if (EraChara.get(target).cflag.get(7) & 1) {
              await k5_com_kojo['com-5-24']();
            }
          } else {
            await k5_com_kojo['com-5-25']({ TARGET: target_name });
            if (EraChara.get(target).cflag.get(7) & 1) {
              await k5_com_kojo['com-5-26']();
            }
          }
          EraChara.get(target).cflag.set(306, 4);
        } else if (
          EraChara.get(target).abl.get(1) >= 3 &&
          (EraChara.get(target).cflag.get(306) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-5-27']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-5-28']({ TARGET: target_name });
          }
          EraChara.get(target).cflag.set(306, 3);
        } else if (
          EraChara.get(target).cflag.get(306) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-5-29']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-5-30']({ TARGET: target_name });
          }
          EraChara.get(target).cflag.set(306, 2);
        }
      }
      return 0;
    }
  }

  /** COM 6：接吻 */
  async com_6(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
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
        await k5_com_kojo['com-6-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        era_flag.assiplay === 0 &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        await k5_com_kojo['com-6-2']();
      } else {
        await k5_com_kojo['com-6-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-6-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-6-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k5_com_kojo['com-6-6']({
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
        await k5_com_kojo['com-6-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-6-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-6-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-6-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  /** COM 7：自己扒开 */
  async com_7(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(308) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-7-1']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_com_kojo['com-7-2']();
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-7-3']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_com_kojo['com-7-4']();
        }
      } else {
        await k5_com_kojo['com-7-5']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-7-6']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_com_kojo['com-7-7']();
        }
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-7-8']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_com_kojo['com-7-9']();
        }
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-7-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-7-11']({ TARGET: target_name });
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
        await k5_com_kojo['com-8-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-8-2']();
      } else {
        await k5_com_kojo['com-8-3']();
      }
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-8-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-8-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-8-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-8-7']();
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-8-8']();
        EraChara.get(target).cflag.set(309, 2);
      }
      return 0;
    }
  }

  /** COM 9：舔肛 */
  async com_9(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(310) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-9-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-9-2']();
      } else {
        await k5_com_kojo['com-9-3']();
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-9-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(310, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-9-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(310, 6);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-9-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-9-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-9-8']();
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-9-9']();
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  /** COM 10：振动宝石 */
  async com_10(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(311) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-10-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-10-2']();
      } else {
        await k5_com_kojo['com-10-3']();
      }
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-10-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-10-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-10-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-10-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(311, 2);
      }
      return 0;
    }
  }

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(11)) {
      if (EraChara.get(target).cflag.get(312) === 0) {
        if (EraChara.get(target).talent.get(0) === 1) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k5_com_kojo['com-11-1']();
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k5_com_kojo['com-11-2']();
          } else {
            await k5_com_kojo['com-11-3']();
          }
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k5_com_kojo['com-11-4']();
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k5_com_kojo['com-11-5']();
          } else {
            await k5_com_kojo['com-11-6']();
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
          await k5_com_kojo['com-11-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(312, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-11-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(312, 4);
        } else if (
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-11-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(312, 3);
        } else if (
          EraChara.get(target).cflag.get(312) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k5_com_kojo['com-11-10']();
          EraChara.get(target).cflag.set(312, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(11) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(372) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-11-11']();
        EraChara.get(target).cflag.set(372, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(372) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-11-12']();
        EraChara.get(target).cflag.set(372, 3);
      } else if (
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(372) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-11-13']();
        EraChara.get(target).cflag.set(372, 2);
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-11-14']();
        EraChara.get(target).cflag.set(372, 1);
      }
      return 0;
    }
  }

  /** COM 12：振动杖 */
  async com_12(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(313) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-12-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-12-2']();
      } else {
        await k5_com_kojo['com-12-3']();
      }
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-12-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-12-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-12-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-12-7']();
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
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1
        ) {
          await k5_com_kojo['com-13-1']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-13-2']();
        } else if (EraChara.get(target).talent.get(77) === 1) {
          await k5_com_kojo['com-13-3']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-13-4']();
        } else {
          if (EraChara.get(target).abl.get(3) >= 3) {
            await k5_com_kojo['com-13-5']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-13-6']();
          }
        }
        EraChara.get(target).cflag.set(314, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-13-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-13-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-13-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 7);
        } else if (
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-13-10']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-13-11']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-13-12']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-13-13']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 3);
        } else if (
          EraChara.get(target).cflag.get(314) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k5_com_kojo['com-13-14']();
          EraChara.get(target).cflag.set(314, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(13) === 0) {
      if (
        EraChara.get(target).talent.get(77) === 1 &&
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(374) < 6 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-13-15']();
        EraChara.get(target).cflag.set(374, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(374) < 5 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-13-16']();
        EraChara.get(target).cflag.set(374, 5);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-13-17']();
        EraChara.get(target).cflag.set(374, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-13-18']();
        EraChara.get(target).cflag.set(374, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-13-19']();
        EraChara.get(target).cflag.set(374, 2);
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-13-20']();
        EraChara.get(target).cflag.set(374, 1);
      }
      return 0;
    }
  }

  /** COM 14：阴蒂夹 */
  async com_14(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(14)) {
      if (EraChara.get(target).cflag.get(315) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-14-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-14-2']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-14-3']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(315, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-14-4']();
          EraChara.get(target).cflag.set(315, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-14-5']();
          EraChara.get(target).cflag.set(315, 3);
        } else if (
          EraChara.get(target).cflag.get(315) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k5_com_kojo['com-14-6']({ TARGET: target_name });
          EraChara.get(target).cflag.set(315, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(14) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(375) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-14-7']();
        EraChara.get(target).cflag.set(375, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(375) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-14-8']();
        EraChara.get(target).cflag.set(375, 2);
      } else if (
        EraChara.get(target).cflag.get(375) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-14-9']();
        EraChara.get(target).cflag.set(375, 1);
      }
      return 0;
    }
  }

  /** COM 15：乳头夹 */
  async com_15(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(15)) {
      if (EraChara.get(target).cflag.get(316) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-15-1']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-15-2']();
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await era.printAndWait('');
            await k5_com_kojo['com-15-3']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-15-4']();
          }
        } else {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await era.printAndWait('');
            await k5_com_kojo['com-15-5']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-15-6']();
          }
        }
        EraChara.get(target).cflag.set(316, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-15-7']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-15-8']({ TARGET: target_name });
          }
          EraChara.get(target).cflag.set(316, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-15-9']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-15-10']({ TARGET: target_name });
          }
          EraChara.get(target).cflag.set(316, 3);
        } else if (
          EraChara.get(target).cflag.get(316) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-15-11']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-15-12']({ TARGET: target_name });
          }
          EraChara.get(target).cflag.set(316, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(15) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(376) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-15-13']();
        EraChara.get(target).cflag.set(376, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(376) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-15-14']();
        EraChara.get(target).cflag.set(376, 2);
      } else if (
        EraChara.get(target).cflag.get(376) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-15-15']();
        EraChara.get(target).cflag.set(376, 1);
      }
      return 0;
    }
  }

  /** COM 16：榨乳器 */
  async com_16(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(16)) {
      if (EraChara.get(target).cflag.get(317) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-16-1']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-16-2']({ TARGET: target_name });
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-16-3']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-16-4']({ TARGET: target_name });
          }
        } else {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-16-5']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-16-6']();
          }
        }
        EraChara.get(target).cflag.set(317, 1);
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-16-7']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-16-8']({ TARGET: target_name });
          }
          EraChara.get(target).cflag.set(317, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-16-9']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-16-10']({ TARGET: target_name });
          }
          EraChara.get(target).cflag.set(317, 3);
        } else if (
          EraChara.get(target).cflag.get(317) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k5_com_kojo['com-16-11']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-16-12']();
          }
          EraChara.get(target).cflag.set(317, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(16) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(377) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-16-13']();
        EraChara.get(target).cflag.set(377, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(377) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-16-14']();
        EraChara.get(target).cflag.set(377, 2);
      } else if (
        EraChara.get(target).cflag.get(377) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-16-15']();
        EraChara.get(target).cflag.set(377, 1);
      }
      return 0;
    }
  }

  /** COM 17：飞机杯 */
  async com_17(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(17)) {
      if (EraChara.get(target).cflag.get(318) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-17-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-17-2']();
        } else {
          await k5_com_kojo['com-17-3']();
        }
        EraChara.get(target).cflag.set(318, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(318) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-17-4']({ TARGET: target_name });
          EraChara.get(target).cflag.set(318, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(318) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-17-5']({ TARGET: target_name });
          EraChara.get(target).cflag.set(318, 3);
        } else if (
          EraChara.get(target).cflag.get(318) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k5_com_kojo['com-17-6']({ TARGET: target_name });
          EraChara.get(target).cflag.set(318, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(17) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(378) <= 32 ||
          era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-17-7']();
        EraChara.get(target).cflag.set(378, 2);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(378) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-17-8']();
        EraChara.get(target).cflag.set(378, 2);
      } else if (
        EraChara.get(target).cflag.get(378) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-17-9']();
        EraChara.get(target).cflag.set(378, 1);
      }
      return 0;
    }
  }

  /** COM 19：肛珠 */
  async com_19(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(19)) {
      if (EraChara.get(target).cflag.get(320) === 0) {
        if (EraChara.get(target).talent.get(77) === 1) {
          await k5_com_kojo['com-19-1']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-19-2']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-19-3']();
        } else {
          if (EraChara.get(target).abl.get(3) >= 3) {
            await k5_com_kojo['com-19-4']({ TARGET: target_name });
          } else {
            await k5_com_kojo['com-19-5']({ TARGET: target_name });
          }
        }
        EraChara.get(target).cflag.set(320, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-19-6']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-19-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-19-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 7);
        } else if (
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-19-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-19-10']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-19-11']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-19-12']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 3);
        } else if (
          EraChara.get(target).cflag.get(320) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k5_com_kojo['com-19-13']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(19) === 0) {
      if (
        EraChara.get(target).talent.get(77) === 1 &&
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 6 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-19-14']();
        EraChara.get(target).cflag.set(379, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 5 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-19-15']();
        EraChara.get(target).cflag.set(379, 5);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(379) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-19-16']();
        EraChara.get(target).cflag.set(379, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-19-17']();
        EraChara.get(target).cflag.set(379, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-19-18']();
        EraChara.get(target).cflag.set(379, 2);
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-19-19']();
        EraChara.get(target).cflag.set(379, 1);
      }
      return 0;
    }
  }

  /** COM 20：正常位 */
  async com_20(rand) {
    const { rand_n, target, target_name, player_name, master_name } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(321) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (!(era_flag.assi > 0 && era_flag.assiplay)) {
            if (EraChara.get(target).talent.get(314) === 9) {
              await k5_com_kojo['com-20-1']({
                TARGET: target_name,
                PLAYER: player_name,
                MASTER: master_name,
              });
            } else {
              await k5_com_kojo['com-20-2']({ TARGET: target_name });
            }
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (!(era_flag.assi > 0 && era_flag.assiplay)) {
            if (EraChara.get(target).talent.get(314) === 9) {
              await k5_com_kojo['com-20-3']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              await k5_com_kojo['com-20-4']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          }
        } else {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await era.printAndWait('');
          } else {
            await k5_com_kojo['com-20-5']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-20-6']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-20-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-20-8']({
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
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-20-9']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-20-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-20-11']({ PLAYER: player_name });
          }
        } else {
          await k5_com_kojo['com-20-12']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-20-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-20-14']();
          }
          await k5_com_kojo['com-20-15']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-20-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-20-17']();
          }
          await k5_com_kojo['com-20-18']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-20-19']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-20-20']();
          }
        }
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-20-21']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-20-22']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-20-23']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(321, 2);
      }
      return 0;
    }
  }

  /** COM 21：背后位 */
  async com_21(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await k5_com_kojo['com-21-1']();
          } else if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-21-2']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k5_com_kojo['com-21-3']({ TARGET: target_name });
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await k5_com_kojo['com-21-4']();
          } else if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-21-5']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k5_com_kojo['com-21-6']({ TARGET: target_name });
          }
        } else {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await era.printAndWait('');
          } else {
            await k5_com_kojo['com-21-7']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-21-8']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-21-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-21-10']({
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
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-21-11']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-21-12']();
          }
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-21-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-21-14']();
          }
        } else {
          await k5_com_kojo['com-21-15']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-21-16']();
          }
        }
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-21-17']();
          }
          await k5_com_kojo['com-21-18']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-21-19']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-21-20']();
          }
        } else {
          await k5_com_kojo['com-21-21']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-21-22']();
          }
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-21-23']({ TARGET: target_name });
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-21-24']();
        }
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-21-25']({ TARGET: target_name });
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-21-26']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  /** COM 22：对面座位 */
  async com_22(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(323) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-22-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-22-2']();
        } else {
          await k5_com_kojo['com-22-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-22-4']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-22-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-22-6']({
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
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-22-7']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-22-8']();
          }
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-22-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-22-10']();
          }
        } else {
          await k5_com_kojo['com-22-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-22-12']();
          }
        }
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-22-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-22-14']();
          }
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-22-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-22-16']();
          }
        } else {
          await k5_com_kojo['com-22-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k5_com_kojo['com-22-18']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-22-19']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-22-20']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-22-21']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(323, 2);
      }
      return 0;
    }
  }

  /** COM 23：背面座位 */
  async com_23(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(324) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-23-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-23-2']();
        } else {
          await k5_com_kojo['com-23-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-23-4']();
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-23-5']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-23-6']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(119) === 1) {
            await k5_com_kojo['com-23-7']({ TARGET: target_name });
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-23-8']();
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-23-9']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-23-10']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(119) === 1) {
            await k5_com_kojo['com-23-11']({ TARGET: target_name });
          }
        } else {
          await k5_com_kojo['com-23-12']();
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-23-13']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-23-14']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(119) === 1) {
            await k5_com_kojo['com-23-15']({ TARGET: target_name });
          }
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
          await k5_com_kojo['com-23-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-23-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-23-18']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-23-19']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(119) === 1) {
            await k5_com_kojo['com-23-20']({ TARGET: target_name });
          }
          await k5_com_kojo['com-23-21']();
        } else {
          await k5_com_kojo['com-23-22']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-23-23']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-23-24']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(119) === 1) {
            await k5_com_kojo['com-23-25']({ TARGET: target_name });
          }
        }
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-23-26']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-23-27']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-23-28']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-23-29']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(119) === 1) {
            await k5_com_kojo['com-23-30']({ TARGET: target_name });
          }
        } else {
          await k5_com_kojo['com-23-31']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-23-32']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-23-33']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(119) === 1) {
            await k5_com_kojo['com-23-34']({ TARGET: target_name });
          }
        }
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-23-35']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(110) === 1) {
          await k5_com_kojo['com-23-36']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(114) === 1) {
          await k5_com_kojo['com-23-37']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(119) === 1) {
          await k5_com_kojo['com-23-38']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-23-39']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(110) === 1) {
          await k5_com_kojo['com-23-40']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(114) === 1) {
          await k5_com_kojo['com-23-41']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(119) === 1) {
          await k5_com_kojo['com-23-42']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-23-43']();
        if (EraChara.get(target).talent.get(110) === 1) {
          await k5_com_kojo['com-23-44']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(114) === 1) {
          await k5_com_kojo['com-23-45']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(119) === 1) {
          await k5_com_kojo['com-23-46']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(324, 2);
      }
      return 0;
    }
  }

  /** COM 26：正常位肛交 */
  async com_26(rand) {
    const { rand_n, target, target_name, player_name, master_name } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(327) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-26-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-26-2']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-26-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-26-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-26-5']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-26-6']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(327, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 8 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-26-7']();
          }
          await k5_com_kojo['com-26-8']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-26-9']();
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-26-10']();
          }
          await k5_com_kojo['com-26-11']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-26-12']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(327, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k5_com_kojo['com-26-13']({ TARGET: target_name });
        } else {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-26-14']();
          }
          await k5_com_kojo['com-26-15']({ PLAYER: player_name });
        }
        EraChara.get(target).cflag.set(327, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-26-16']({ TARGET: target_name });
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-26-17']();
          }
          await k5_com_kojo['com-26-18']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-26-19']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-26-20']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-26-21']();
          }
          await k5_com_kojo['com-26-22']({ TARGET: target_name });
        } else {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-26-23']();
          }
          await k5_com_kojo['com-26-24']({ MASTER: master_name });
        }
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-26-25']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_com_kojo['com-26-26']();
        }
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-26-27']({ TARGET: target_name });
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-26-28']({ TARGET: target_name });
        EraChara.get(target).cflag.set(327, 2);
      }
      return 0;
    }
  }

  /** COM 27：背后位肛交 */
  async com_27(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(328) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-27-1']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-27-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-27-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-27-4']({ TARGET: target_name });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-27-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-27-6']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 8 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-27-7']();
          }
          await k5_com_kojo['com-27-8']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-27-9']();
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-27-10']();
          }
          await k5_com_kojo['com-27-11']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-27-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(328, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k5_com_kojo['com-27-13']({ TARGET: target_name });
        } else {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-27-14']();
          }
          await k5_com_kojo['com-27-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(328, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-27-16']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          if (
            EraChara.get(target).talent.get(85) === 1 &&
            EraChara.get(target).talent.get(0) === 1
          ) {
            await k5_com_kojo['com-27-17']();
          }
          await k5_com_kojo['com-27-18']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-27-19']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-27-20']({ TARGET: target_name });
          if (
            EraChara.get(target).talent.get(85) === 1 &&
            EraChara.get(target).talent.get(0) === 1
          ) {
            await k5_com_kojo['com-27-21']();
          }
        }
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-27-22']();
          }
          await k5_com_kojo['com-27-23']({ PLAYER: player_name });
        } else {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-27-24']();
          }
          await k5_com_kojo['com-27-25']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-27-26']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_com_kojo['com-27-27']();
        }
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-27-28']({ TARGET: target_name });
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-27-29']({ TARGET: target_name });
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  /** COM 28：对面座位肛交 */
  async com_28(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(329) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-28-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-28-2']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-28-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-28-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-28-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-28-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(329, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 8 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-28-7']();
          }
          await k5_com_kojo['com-28-8']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-28-9']();
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-28-10']();
          }
          await k5_com_kojo['com-28-11']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-28-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(329, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-28-13']();
          }
          await k5_com_kojo['com-28-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-28-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(329, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-28-16']({ TARGET: target_name });
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-28-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (
            EraChara.get(target).talent.get(85) === 1 &&
            EraChara.get(target).talent.get(0) === 1
          ) {
            await k5_com_kojo['com-28-18']();
          }
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-28-19']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-28-20']({ TARGET: target_name });
          if (
            EraChara.get(target).talent.get(85) === 1 &&
            EraChara.get(target).talent.get(0) === 1
          ) {
            await k5_com_kojo['com-28-21']();
          }
        }
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-28-22']();
          }
          await k5_com_kojo['com-28-23']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-28-24']();
          }
          await k5_com_kojo['com-28-25']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-28-26']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_com_kojo['com-28-27']();
        }
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-28-28']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-28-29']({ TARGET: target_name });
        EraChara.get(target).cflag.set(329, 2);
      }
      return 0;
    }
  }

  /** COM 29：背面座位肛交 */
  async com_29(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(330) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-29-1']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-29-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-29-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-29-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-29-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-29-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(330, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 8 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-29-7']();
          }
          await k5_com_kojo['com-29-8']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-29-9']();
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-29-10']();
          }
          await k5_com_kojo['com-29-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-29-12']();
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-29-13']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-29-14']({ TARGET: target_name });
          }
          await k5_com_kojo['com-29-15']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(330, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-29-16']();
          }
          await k5_com_kojo['com-29-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-29-18']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-29-19']({ TARGET: target_name });
          }
          await k5_com_kojo['com-29-20']();
        } else {
          await k5_com_kojo['com-29-21']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-29-22']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-29-23']({ TARGET: target_name });
          }
          await k5_com_kojo['com-29-24']();
        }
        EraChara.get(target).cflag.set(330, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_com_kojo['com-29-25']();
        }
        await k5_com_kojo['com-29-26']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(110) === 1) {
          await k5_com_kojo['com-29-27']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(114) === 1) {
          await k5_com_kojo['com-29-28']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(330, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-29-29']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (
            EraChara.get(target).talent.get(85) === 1 &&
            EraChara.get(target).talent.get(0) === 1
          ) {
            await k5_com_kojo['com-29-30']();
          }
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-29-31']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-29-32']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-29-33']({ TARGET: target_name });
          }
        } else {
          await k5_com_kojo['com-29-34']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (
            EraChara.get(target).talent.get(85) === 1 &&
            EraChara.get(target).talent.get(0) === 1
          ) {
            await k5_com_kojo['com-29-35']();
          }
        }
        EraChara.get(target).cflag.set(330, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k5_com_kojo['com-29-36']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(0) === 1) {
            await k5_com_kojo['com-29-37']();
          }
          await k5_com_kojo['com-29-38']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-29-39']();
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-29-40']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-29-41']({ TARGET: target_name });
          }
          await k5_com_kojo['com-29-42']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(330, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_com_kojo['com-29-43']();
        }
        await k5_com_kojo['com-29-44']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(110) === 1) {
          await k5_com_kojo['com-29-45']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(114) === 1) {
          await k5_com_kojo['com-29-46']({ TARGET: target_name });
        }
        await k5_com_kojo['com-29-47']();
        EraChara.get(target).cflag.set(330, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-29-48']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(110) === 1) {
          await k5_com_kojo['com-29-49']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(114) === 1) {
          await k5_com_kojo['com-29-50']({ TARGET: target_name });
        }
        await k5_com_kojo['com-29-51']();
        EraChara.get(target).cflag.set(330, 3);
      } else if (
        EraChara.get(target).cflag.get(330) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-29-52']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(330, 2);
      }
      return 0;
    }
  }

  /** COM 30：手淫 */
  async com_30(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(331) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-30-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-30-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k5_com_kojo['com-30-3']();
      } else {
        await k5_com_kojo['com-30-4']();
      }
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k5_com_kojo['com-30-5']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(32) >= 3) {
            await k5_com_kojo['com-30-6']();
          }
        } else {
          await k5_com_kojo['com-30-7']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(32) >= 3) {
            await k5_com_kojo['com-30-8']();
          }
        }
        EraChara.get(target).cflag.set(331, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-30-9']({ TARGET: target_name });
        if (EraChara.get(target).abl.get(32) >= 3) {
          await k5_com_kojo['com-30-10']();
        }
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(100) >= 50) {
          await k5_com_kojo['com-30-11']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(32) >= 3) {
            await k5_com_kojo['com-30-12']();
          }
        } else {
          await k5_com_kojo['com-30-13']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(32) >= 3) {
            await k5_com_kojo['com-30-14']();
          }
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-30-15']({ TARGET: target_name });
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-30-16']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-30-17']({ TARGET: target_name });
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-31-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-31-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k5_com_kojo['com-31-3']({ TARGET: target_name });
      } else {
        await k5_com_kojo['com-31-4']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-31-5']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-31-6']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-31-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-31-8']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-31-9']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-31-10']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-31-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-31-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  /** COM 32：乳交 */
  async com_32(rand) {
    const { rand_n, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(333) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-32-1']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(110) === 1) {
          await k5_com_kojo['com-32-2']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(114) === 1) {
          await k5_com_kojo['com-32-3']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-32-4']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(110) === 1) {
          await k5_com_kojo['com-32-5']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(114) === 1) {
          await k5_com_kojo['com-32-6']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k5_com_kojo['com-32-7']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(110) === 1) {
          await k5_com_kojo['com-32-8']();
        }
        if (EraChara.get(target).talent.get(114) === 1) {
          await k5_com_kojo['com-32-9']({ TARGET: target_name });
        }
      } else {
        await k5_com_kojo['com-32-10']();
        if (EraChara.get(target).talent.get(110) === 1) {
          await k5_com_kojo['com-32-11']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(114) === 1) {
          await k5_com_kojo['com-32-12']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(333, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k5_com_kojo['com-32-13']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-32-14']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-32-15']({ TARGET: target_name });
          }
        } else {
          await k5_com_kojo['com-32-16']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-32-17']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-32-18']({ TARGET: target_name });
          }
        }
        EraChara.get(target).cflag.set(333, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-32-19']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(110) === 1) {
          await k5_com_kojo['com-32-20']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(114) === 1) {
          await k5_com_kojo['com-32-21']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k5_com_kojo['com-32-22']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-32-23']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-32-24']({ TARGET: target_name });
          }
        } else {
          await k5_com_kojo['com-32-25']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(110) === 1) {
            await k5_com_kojo['com-32-26']({ TARGET: target_name });
          }
          if (EraChara.get(target).talent.get(114) === 1) {
            await k5_com_kojo['com-32-27']({ TARGET: target_name });
          }
        }
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-32-28']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(110) === 1) {
          await k5_com_kojo['com-32-29']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(114) === 1) {
          await k5_com_kojo['com-32-30']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-32-31']();
        if (EraChara.get(target).talent.get(110) === 1) {
          await k5_com_kojo['com-32-32']({ TARGET: target_name });
        }
        if (EraChara.get(target).talent.get(114) === 1) {
          await k5_com_kojo['com-32-33']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(333, 2);
      }
      return 0;
    }
  }

  /** COM 33：股间性交 */
  async com_33(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(334) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-33-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-33-2']({ TARGET: target_name });
      } else {
        await k5_com_kojo['com-33-3']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-33-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(334, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-33-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-33-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-33-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-33-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-33-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(334, 2);
      }
      return 0;
    }
  }

  /** COM 34：骑乘位 */
  async com_34(rand) {
    const { rand_n, target, target_name, player_name, master_name } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(335) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await k5_com_kojo['com-34-1']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-34-2']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k5_com_kojo['com-34-3']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await k5_com_kojo['com-34-4']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-34-5']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k5_com_kojo['com-34-6']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await k5_com_kojo['com-34-7']({
              TARGET: target_name,
              MASTER: master_name,
            });
          } else if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-34-8']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k5_com_kojo['com-34-9']({ TARGET: target_name });
          }
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-34-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-34-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-34-12']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-34-13']({ TARGET: target_name });
          }
          await k5_com_kojo['com-34-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(3) === 0) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-34-15']();
          }
          await k5_com_kojo['com-34-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-34-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-34-18']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k5_com_kojo['com-34-19']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-34-20']();
          }
          await k5_com_kojo['com-34-21']();
        }
        EraChara.get(target).cflag.set(335, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-34-22']({ TARGET: target_name });
        EraChara.get(target).cflag.set(335, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-34-23']({ TARGET: target_name });
          }
          await k5_com_kojo['com-34-24']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(3) === 0) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-34-25']();
          }
          await k5_com_kojo['com-34-26']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-34-27']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-34-28']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k5_com_kojo['com-34-29']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(314) === 9) {
            await k5_com_kojo['com-34-30']();
          }
          await k5_com_kojo['com-34-31']();
        }
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-34-32']({ TARGET: target_name });
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-34-33']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-34-34']({ PLAYER: player_name });
        } else {
          await k5_com_kojo['com-34-35']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-34-36']({ TARGET: target_name });
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-34-37']({ TARGET: target_name });
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  /** COM 35：全身擦洗 */
  async com_35(rand) {
    const { target, target_name, player_name, master_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(336) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k5_com_kojo['com-35-1']({ TARGET: target_name });
        if (
          EraChara.get(target).talent.get(110) ||
          EraChara.get(target).talent.get(114)
        ) {
          await k5_com_kojo['com-35-2']();
        }
      } else {
        await k5_com_kojo['com-35-3']({ TARGET: target_name });
        if (
          EraChara.get(target).talent.get(110) ||
          EraChara.get(target).talent.get(114)
        ) {
          await k5_com_kojo['com-35-4']();
        }
      }
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-35-5']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (
          EraChara.get(target).talent.get(110) ||
          EraChara.get(target).talent.get(114)
        ) {
          await k5_com_kojo['com-35-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(336, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-35-7']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (
          EraChara.get(target).talent.get(110) ||
          EraChara.get(target).talent.get(114)
        ) {
          await k5_com_kojo['com-35-8']();
        }
        EraChara.get(target).cflag.set(336, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-35-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (
          EraChara.get(target).talent.get(110) ||
          EraChara.get(target).talent.get(114)
        ) {
          await k5_com_kojo['com-35-10']();
        }
        EraChara.get(target).cflag.set(336, 3);
      } else if (
        EraChara.get(target).cflag.get(336) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-35-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (
          EraChara.get(target).talent.get(110) ||
          EraChara.get(target).talent.get(114)
        ) {
          await k5_com_kojo['com-35-12']();
        }
        EraChara.get(target).cflag.set(336, 2);
      }
      return 0;
    }
  }

  /** COM 36：骑乘位肛交 */
  async com_36(rand) {
    const { rand_n, target, target_name, player_name, master_name } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(337) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-36-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-36-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-36-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-36-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k5_com_kojo['com-36-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-36-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(337, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-36-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-36-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-36-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(337, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k5_com_kojo['com-36-10']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-36-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(337, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-36-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_com_kojo['com-36-13']();
        }
        EraChara.get(target).cflag.set(337, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k5_com_kojo['com-36-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k5_com_kojo['com-36-15']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k5_com_kojo['com-36-16']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k5_com_kojo['com-36-17']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-36-18']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-36-19']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_com_kojo['com-36-20']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-36-21']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-36-22']({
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
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(338) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k5_com_kojo['com-37-1']({ TARGET: target_name });
      } else {
        await k5_com_kojo['com-37-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-37-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-37-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-37-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-37-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(341) === 0) {
      await k5_com_kojo['com-40-1']();
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-40-2']({ TARGET: target_name });
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-40-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(341, 4);
        return 0;
      } else if (
        EraChara.get(target).mark.get(0) === 3 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-40-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(341, 3);
        return 0;
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 &&
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-40-5']();
        EraChara.get(target).cflag.set(341, 2);
      }
      return 0;
    }
  }

  /** COM 41：鞭 */
  async com_41(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(342) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-41-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-41-2']();
      } else {
        await k5_com_kojo['com-41-3']();
      }
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-41-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-41-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-41-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-41-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-41-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-41-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-41-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-41-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 2);
      }
      return 0;
    }
  }

  /** COM 42：针 */
  async com_42(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(343) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-42-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-42-2']();
      } else {
        await k5_com_kojo['com-42-3']();
      }
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-42-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(343, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-42-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(343, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-42-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(343, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-42-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(343, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-42-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(343, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-42-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(343, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-42-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(343, 3);
      } else if (
        EraChara.get(target).cflag.get(343) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-42-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(343, 2);
      }
      return 0;
    }
  }

  /** COM 43：眼罩 */
  async com_43(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(43)) {
      if (EraChara.get(target).cflag.get(344) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-43-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-43-2']();
        } else {
          await k5_com_kojo['com-43-3']();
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
          await k5_com_kojo['com-43-4']({ TARGET: target_name });
          EraChara.get(target).cflag.set(344, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-43-5']({ TARGET: target_name });
          EraChara.get(target).cflag.set(344, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-43-6']();
          EraChara.get(target).cflag.set(344, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-43-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(344, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-43-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(344, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-43-9']();
          EraChara.get(target).cflag.set(344, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-43-10']({ TARGET: target_name });
          EraChara.get(target).cflag.set(344, 3);
        } else if (
          EraChara.get(target).cflag.get(344) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k5_com_kojo['com-43-11']();
          EraChara.get(target).cflag.set(344, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(43) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(380) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-43-12']();
        EraChara.get(target).cflag.set(380, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(380) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-43-13']();
        EraChara.get(target).cflag.set(380, 2);
      } else if (
        EraChara.get(target).cflag.get(380) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-43-14']();
        EraChara.get(target).cflag.set(380, 1);
      }
      return 0;
    }
  }

  /** COM 44：绳子 */
  async com_44(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(44)) {
      if (EraChara.get(target).cflag.get(345) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-44-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-44-2']();
        } else {
          await k5_com_kojo['com-44-3']();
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
          await k5_com_kojo['com-44-4']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-44-5']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-44-6']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-44-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(345, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-44-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-44-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-44-10']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 3);
        } else if (
          EraChara.get(target).cflag.get(345) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k5_com_kojo['com-44-11']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(44) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(385) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-44-12']({ TARGET: target_name });
        if (EraChara.get(target).abl.get(21) >= 3) {
          await k5_com_kojo['com-44-13']({ PLAYER: player_name });
        }
        EraChara.get(target).cflag.set(385, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-44-14']({ TARGET: target_name });
        if (EraChara.get(target).abl.get(21) >= 3) {
          await k5_com_kojo['com-44-15']({ PLAYER: player_name });
        }
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-44-16']({ TARGET: target_name });
        if (EraChara.get(target).abl.get(21) >= 3) {
          await k5_com_kojo['com-44-17']({ PLAYER: player_name });
        }
        EraChara.get(target).cflag.set(385, 1);
      }
      return 0;
    }
  }

  /** COM 45：口塞 */
  async com_45(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(45)) {
      if (EraChara.get(target).cflag.get(346) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-45-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-45-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k5_com_kojo['com-45-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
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
          await k5_com_kojo['com-45-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(346, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-45-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(346, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-45-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(346, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-45-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(346, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-45-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(346, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-45-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(346, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-45-10']({ TARGET: target_name });
          EraChara.get(target).cflag.set(346, 3);
        } else if (
          EraChara.get(target).cflag.get(346) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k5_com_kojo['com-45-11']({ TARGET: target_name });
          EraChara.get(target).cflag.set(346, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(45) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(386) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-45-12']();
        EraChara.get(target).cflag.set(386, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-45-13']();
        EraChara.get(target).cflag.set(386, 2);
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-45-14']();
        EraChara.get(target).cflag.set(386, 1);
      }
      return 0;
    }
  }

  /** COM 46：灌肠+肛塞 */
  async com_46(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(46)) {
      if (EraChara.get(target).cflag.get(347) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k5_com_kojo['com-46-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k5_com_kojo['com-46-2']();
        } else {
          await k5_com_kojo['com-46-3']();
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
          await k5_com_kojo['com-46-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(347, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-46-5']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-46-6']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-46-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k5_com_kojo['com-46-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 3);
        } else if (
          EraChara.get(target).cflag.get(347) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k5_com_kojo['com-46-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 2);
        }
        return 0;
      }
    }
  }

  /** COM 55：放置ＰＬＡＹ */
  async com_55(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(356) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-55-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-55-2']();
      } else {
        await k5_com_kojo['com-55-3']();
      }
      await era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k5_com_kojo['com-55-4']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k5_com_kojo['com-55-5']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k5_com_kojo['com-55-6']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k5_com_kojo['com-55-7']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k5_com_kojo['com-55-8']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(16)) {
        await k5_com_kojo['com-55-9']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k5_com_kojo['com-55-10']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k5_com_kojo['com-55-11']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k5_com_kojo['com-55-12']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k5_com_kojo['com-55-13']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k5_com_kojo['com-55-14']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k5_com_kojo['com-55-15']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(356, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-55-16']({ TARGET: target_name });
        EraChara.get(target).cflag.set(356, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-55-17']();
        EraChara.get(target).cflag.set(356, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-55-18']({ TARGET: target_name });
        EraChara.get(target).cflag.set(356, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-55-19']();
        EraChara.get(target).cflag.set(356, 3);
      } else if (
        EraChara.get(target).cflag.get(356) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-55-20']();
        EraChara.get(target).cflag.set(356, 2);
      }
      await era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k5_com_kojo['com-55-21']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k5_com_kojo['com-55-22']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k5_com_kojo['com-55-23']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k5_com_kojo['com-55-24']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k5_com_kojo['com-55-25']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(16)) {
        await k5_com_kojo['com-55-26']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k5_com_kojo['com-55-27']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k5_com_kojo['com-55-28']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k5_com_kojo['com-55-29']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k5_com_kojo['com-55-30']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k5_com_kojo['com-55-31']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k5_com_kojo['com-55-32']({ TARGET: target_name });
      }
      return 0;
    }
  }

  /** COM 56：交谈 */
  async com_56(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(357) === 0) {
      if (EraChara.get(target).tequip.get(53) === 1) {
        await k5_com_kojo['com-56-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (
          EraChara.get(target).talent.get(89) ||
          EraChara.get(target).abl.get(17) >= 5
        ) {
          // 同一行输出：无后缀 PRINTFORM 连续不换行，末行
          // PRINTFORML 才收行。SIF ABL:31 >= 3 只护住前段——条件提到
          // 语句外当取值，文本留在输出语句里（#625）
          const masturbation_note = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}将自己的本名和接下来要进行的性体验` +
              (masturbation_note ? `、甚至是连自慰时妄想的事情` : '') +
              `十分欣喜地全部说了出来……`,
          );
          await k5_com_kojo['com-56-2']();
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          await k5_com_kojo['com-56-3']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          await k5_com_kojo['com-56-4']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k5_com_kojo['com-56-5']();
        }
      } else {
        // 的 `PRINTFORM %SAVESTR:PLAYER%` 是下面各互斥分支共同的前缀行
        // （无后缀不换行，各支的 PRINTFORML 才收行）。前缀提到语句外当局部量、
        // 各支语句拼同一份前缀，玩家在每一支上都只看一行；前缀行归第一支的
        // 拼接基准（普查的「前缀 + 文本序第一支」组要能清），其余各支只记自己的
        // 末行（#625，同 k7 的 talk_front 写法）
        const maid_front = `${player_name}`;
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k5_com_kojo['com-56-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5) &&
          era_tflag.get(60)
        ) {
          await era.print(
            maid_front +
              `向少女搭话后、${target_name}一边晃着腰一边不停地说着下流的话语`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).abl.get(10) >= 5 ||
            EraChara.get(target).talent.get(85)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 同属上一行的另一支：工具档两档互斥
          // 且无 ELSE——条件提到语句外当取值，文本留在输出语句里（#625）
          const overwhelmed_by_tool =
            EraChara.get(target).tequip.get(11) ||
            EraChara.get(target).tequip.get(13) ||
            EraChara.get(target).tequip.get(14) ||
            EraChara.get(target).tequip.get(15) ||
            EraChara.get(target).tequip.get(16) ||
            EraChara.get(target).tequip.get(17);
          const overwhelmed_by_pain =
            EraChara.get(target).tequip.get(44) ||
            EraChara.get(target).tequip.get(49);
          await era.print(
            maid_front +
              `向少女搭话后、${target_name}发出了` +
              (overwhelmed_by_tool
                ? `快乐的`
                : overwhelmed_by_pain
                  ? `痛苦的`
                  : '') +
              `的声音、拼命地向着${player_name}说了起来`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await era.print(
            maid_front +
              `向少女搭话后、${target_name}如同打发无聊一样发起了牢骚`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          EraChara.get(target).abl.get(10) >= 3
        ) {
          await era.print(
            maid_front + `向少女搭话后、${target_name}一点一点地说起了话`,
          );
        } else {
          await era.print(
            maid_front +
              `向少女搭话后、${target_name}根本没有听进耳朵里的样子…`,
          );
        }
      }
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53) === 1) {
        await k5_com_kojo['com-56-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (
          EraChara.get(target).talent.get(89) ||
          EraChara.get(target).abl.get(17) >= 5
        ) {
          // 同组的一整行（#625）
          const masturbation_note = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}将自己的本名和接下来要进行的性体验` +
              (masturbation_note ? `、甚至是连自慰时妄想的事情` : '') +
              `十分欣喜地全部说了出来……`,
          );
          await k5_com_kojo['com-56-8']();
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          await k5_com_kojo['com-56-9']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          await k5_com_kojo['com-56-10']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k5_com_kojo['com-56-11']();
        }
      } else {
        // 同前：前缀行 + 各互斥分支的收行尾段（#625）
        const maid_front_4858 = `${player_name}`;
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k5_com_kojo['com-56-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5) &&
          era_tflag.get(60)
        ) {
          await era.print(
            maid_front_4858 +
              `向少女搭话后，${target_name}一边晃着腰一边不停地说着下流的话语`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).abl.get(10) >= 5 ||
            EraChara.get(target).talent.get(85)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 同属上一行的另一支（#625）
          const overwhelmed_by_tool =
            EraChara.get(target).tequip.get(11) ||
            EraChara.get(target).tequip.get(13) ||
            EraChara.get(target).tequip.get(14) ||
            EraChara.get(target).tequip.get(15) ||
            EraChara.get(target).tequip.get(16) ||
            EraChara.get(target).tequip.get(17);
          const overwhelmed_by_pain =
            EraChara.get(target).tequip.get(44) ||
            EraChara.get(target).tequip.get(49);
          await era.print(
            maid_front_4858 +
              `向少女搭话后，${target_name}发出了` +
              (overwhelmed_by_tool
                ? `快乐的`
                : overwhelmed_by_pain
                  ? `痛苦的`
                  : '') +
              `的声音、拼命地向着${player_name}说了起来`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await era.print(
            maid_front_4858 +
              `向少女搭话后，${target_name}如同打发无聊一样发起了牢骚`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          EraChara.get(target).abl.get(10) >= 3
        ) {
          await era.print(
            maid_front_4858 + `向少女搭话后，${target_name}十分胆怯地说起了话`,
          );
        } else {
          await era.print(
            maid_front_4858 +
              `向少女搭话后，${target_name}根本没有听进耳朵里的样子…`,
          );
        }
      }
      return 0;
    }
  }

  /** COM 69：六九式 */
  async com_69(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    const player = era_flag.player;
    if (EraChara.get(target).cflag.get(364) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        // 同一行输出：无后缀 PRINTFORM/PRINT 连续
        // 不换行，末行 PRINTFORMW 才收行——条件提到语句外当取值、文本留在
        // 输出语句里（#625）
        // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写（#552）
        const player_has_penis =
          EraChara.get(player).talent.get(122) ||
          EraChara.get(player).talent.get(121) ||
          (EraChara.get(player).talent.get(122) === 0 &&
            (era_item.dildo.count || 0) === 1);
        await era.printAndWait(
          `「啊嗯~…更加地…玩弄那里嘛~…那样的话我就会好好地吸主人的` +
            (player_has_penis ? `大鸡巴` : `花蕾`) +
            `的啦~${heart(1)}」`,
        );
        await k5_com_kojo['com-69-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-69-2']();
        // 同一行输出：三档互斥（两档 SIF 式
        // 条件 + ELSE），末行 PRINTFORMW 才收行——条件提到语句外当取值，文本
        // 留在输出语句里（#625）
        const player_has_penis =
          EraChara.get(player).talent.get(122) ||
          EraChara.get(player).talent.get(121);
        // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写（#552）
        const player_has_toy =
          EraChara.get(player).talent.get(122) === 0 &&
          (era_item.dildo.count || 0) === 1;
        await era.printAndWait(
          `${target_name}吮吸起${player_name}的` +
            (player_has_penis
              ? `阴茎`
              : player_has_toy && rand_n(3) === 0
                ? `假阳具`
                : `阴唇`) +
            `，而${player_name}也没有停下来继续着口腔侍奉。`,
        );
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k5_com_kojo['com-69-3']({ TARGET: target_name });
      } else {
        await k5_com_kojo['com-69-4']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(364, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-69-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(364, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-69-6']();
        // 同上一组的一整行（#625）
        const player_has_penis =
          EraChara.get(player).talent.get(122) ||
          EraChara.get(player).talent.get(121);
        // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写（#552）
        const player_has_toy =
          EraChara.get(player).talent.get(122) === 0 &&
          (era_item.dildo.count || 0) === 1;
        await era.printAndWait(
          `${target_name}吮吸起${player_name}的` +
            (player_has_penis
              ? `阴茎`
              : player_has_toy && rand_n(3) === 0
                ? `假阳具`
                : `阴唇`) +
            `，而${player_name}也没有停下来继续着口腔侍奉。`,
        );
        await k5_com_kojo['com-69-7']();
        EraChara.get(target).cflag.set(364, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(364) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-69-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(364, 3);
      } else if (
        EraChara.get(target).cflag.get(364) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-69-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(364, 2);
      }
      return 0;
    }
  }

  /** COM 80：强制口交 */
  async com_80(rand) {
    const { target, target_name, master_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(381) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k5_com_kojo['com-80-1']({ TARGET: target_name });
      } else {
        await k5_com_kojo['com-80-2']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(381, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(381) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-80-3']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(381) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-80-4']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(381, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(381) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-80-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(381, 3);
      } else if (
        EraChara.get(target).cflag.get(381) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-80-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(381, 2);
      }
      return 0;
    }
  }

  /** COM 87：穿环 */
  async com_87(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    let P = piercing_state.p;

    if (EraChara.get(target).cflag.get(348) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).cflag.get(7) & P) {
          await k5_com_kojo['com-87-1']({ TARGET: target_name });

          if (P === 1) {
            await k5_com_kojo['com-87-2']({ TARGET: target_name });
          } else if (P === 2) {
            await k5_com_kojo['com-87-3']({ TARGET: target_name });
          } else if (P === 4) {
            await k5_com_kojo['com-87-4']({ TARGET: target_name });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k5_com_kojo['com-87-5']({ TARGET: target_name });
            } else {
              await k5_com_kojo['com-87-6']({ TARGET: target_name });
            }
          } else if (P === 16) {
            await k5_com_kojo['com-87-7']({ TARGET: target_name });
          } else if (P === 32) {
            await k5_com_kojo['com-87-8']({ TARGET: target_name });
          } else if (P === 64) {
            await k5_com_kojo['com-87-9']({ TARGET: target_name });
          }
        } else {
          await k5_com_kojo['com-87-10']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).cflag.get(7) & P) {
          await k5_com_kojo['com-87-11']({ TARGET: target_name });

          if (P === 1) {
            await k5_com_kojo['com-87-12']({ TARGET: target_name });
          } else if (P === 2) {
            await k5_com_kojo['com-87-13']({ TARGET: target_name });
          } else if (P === 4) {
            await k5_com_kojo['com-87-14']({ TARGET: target_name });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k5_com_kojo['com-87-15']({ TARGET: target_name });
            } else {
              await k5_com_kojo['com-87-16']({ TARGET: target_name });
            }
          } else if (P === 16) {
            await k5_com_kojo['com-87-17']({ TARGET: target_name });
          } else if (P === 32) {
            await k5_com_kojo['com-87-18']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (P === 64) {
            await k5_com_kojo['com-87-19']({ TARGET: target_name });
          }
        } else {
          await k5_com_kojo['com-87-20']({ TARGET: target_name });
        }
      } else {
        if (EraChara.get(target).cflag.get(7) & P) {
          await k5_com_kojo['com-87-21']({ TARGET: target_name });

          if (P === 1) {
            await k5_com_kojo['com-87-22']({ TARGET: target_name });
          } else if (P === 2) {
            await k5_com_kojo['com-87-23']({ TARGET: target_name });
          } else if (P === 4) {
            await k5_com_kojo['com-87-24']({ TARGET: target_name });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k5_com_kojo['com-87-25']({ TARGET: target_name });
            } else {
              await k5_com_kojo['com-87-26']({ TARGET: target_name });
            }
          } else if (P === 16) {
            await k5_com_kojo['com-87-27']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (P === 32) {
            await k5_com_kojo['com-87-28']({ TARGET: target_name });
          } else if (P === 64) {
            await k5_com_kojo['com-87-29']({ TARGET: target_name });
          }
        } else {
          await k5_com_kojo['com-87-30']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(348, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await k5_com_kojo['com-87-31']({ TARGET: target_name });
          } else if (P === 2) {
            await k5_com_kojo['com-87-32']({ TARGET: target_name });
          } else if (P === 4) {
            await k5_com_kojo['com-87-33']({ TARGET: target_name });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k5_com_kojo['com-87-34']({ TARGET: target_name });
            } else {
              await k5_com_kojo['com-87-35']({ TARGET: target_name });
            }
          } else if (P === 16) {
            await k5_com_kojo['com-87-36']({ TARGET: target_name });
          } else if (P === 32) {
            await k5_com_kojo['com-87-37']({ TARGET: target_name });
          } else if (P === 64) {
            await k5_com_kojo['com-87-38']({ TARGET: target_name });
          }
        } else {
          await k5_com_kojo['com-87-39']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(348, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await k5_com_kojo['com-87-40']({ TARGET: target_name });
          } else if (P === 2) {
            await k5_com_kojo['com-87-41']({ TARGET: target_name });
          } else if (P === 4) {
            await k5_com_kojo['com-87-42']({ TARGET: target_name });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k5_com_kojo['com-87-43']({ TARGET: target_name });
            } else {
              await k5_com_kojo['com-87-44']({ TARGET: target_name });
            }
          } else if (P === 16) {
            await k5_com_kojo['com-87-45']({ TARGET: target_name });
          } else if (P === 32) {
            await k5_com_kojo['com-87-46']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (P === 64) {
            await k5_com_kojo['com-87-47']({ TARGET: target_name });
          }
        } else {
          await k5_com_kojo['com-87-48']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(348, 3);
      } else if (
        EraChara.get(target).cflag.get(348) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await k5_com_kojo['com-87-49']({ TARGET: target_name });
          } else if (P === 2) {
            await k5_com_kojo['com-87-50']({ TARGET: target_name });
          } else if (P === 4) {
            await k5_com_kojo['com-87-51']({ TARGET: target_name });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k5_com_kojo['com-87-52']({ TARGET: target_name });
            } else {
              await k5_com_kojo['com-87-53']({ TARGET: target_name });
            }
          } else if (P === 16) {
            await k5_com_kojo['com-87-54']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (P === 32) {
            await k5_com_kojo['com-87-55']({ TARGET: target_name });
          } else if (P === 64) {
            await k5_com_kojo['com-87-56']({ TARGET: target_name });
          }
        } else {
          await k5_com_kojo['com-87-57']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(348, 2);
      }
    }
    return 0;
  }

  /** COM 123：乳夹口交 */
  async com_123(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(360) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-123-1']();
        if (EraChara.get(target).talent.get(109)) {
          await k5_com_kojo['com-123-2']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(110)) {
          await k5_com_kojo['com-123-3']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(114)) {
          await k5_com_kojo['com-123-4']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-123-5']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-123-6']();
        if (EraChara.get(target).talent.get(109)) {
          await k5_com_kojo['com-123-7']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(110)) {
          await k5_com_kojo['com-123-8']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(114)) {
          await k5_com_kojo['com-123-9']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-123-10']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k5_com_kojo['com-123-11']();
        if (EraChara.get(target).talent.get(109)) {
          await k5_com_kojo['com-123-12']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(110)) {
          await k5_com_kojo['com-123-13']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(114)) {
          await k5_com_kojo['com-123-14']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-123-15']({ TARGET: target_name });
        }
      } else {
        await k5_com_kojo['com-123-16']();
        if (EraChara.get(target).talent.get(109)) {
          await k5_com_kojo['com-123-17']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(110)) {
          await k5_com_kojo['com-123-18']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(114)) {
          await k5_com_kojo['com-123-19']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-123-20']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(360, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-123-21']();
        if (EraChara.get(target).talent.get(109)) {
          await k5_com_kojo['com-123-22']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(110)) {
          await k5_com_kojo['com-123-23']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(114)) {
          await k5_com_kojo['com-123-24']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-123-25']({ TARGET: target_name });
        }
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          EraChara.get(target).cflag.set(360, 5);
        }
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-123-26']();
        if (EraChara.get(target).talent.get(109)) {
          await k5_com_kojo['com-123-27']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(110)) {
          await k5_com_kojo['com-123-28']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(114)) {
          await k5_com_kojo['com-123-29']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-123-30']({ TARGET: target_name });
        }
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(360) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-123-31']();
        if (EraChara.get(target).talent.get(109)) {
          await k5_com_kojo['com-123-32']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(110)) {
          await k5_com_kojo['com-123-33']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(114)) {
          await k5_com_kojo['com-123-34']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-123-35']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(360, 3);
      } else if (
        EraChara.get(target).cflag.get(360) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-123-36']();
        if (EraChara.get(target).talent.get(109)) {
          await k5_com_kojo['com-123-37']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(110)) {
          await k5_com_kojo['com-123-38']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(114)) {
          await k5_com_kojo['com-123-39']({ TARGET: target_name });
        } else {
          await k5_com_kojo['com-123-40']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(360, 2);
      }
      return 0;
    }
  }

  /** COM 124：深喉 */
  async com_124(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(365) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-124-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-124-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k5_com_kojo['com-124-3']({ TARGET: target_name });
      } else {
        await k5_com_kojo['com-124-4']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(365, 1);
      return 0;
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-124-5']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-124-6']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k5_com_kojo['com-124-7']({ TARGET: target_name });
      } else {
        await k5_com_kojo['com-124-8']({ TARGET: target_name });
      }
      return 0;
    }
  }

  /** COM 125：口交时自慰 */
  async com_125(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(361) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-125-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-125-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k5_com_kojo['com-125-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k5_com_kojo['com-125-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(361, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-125-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_com_kojo['com-125-6']();
        }
        EraChara.get(target).cflag.set(361, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-125-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k5_com_kojo['com-125-8']();
        }
        EraChara.get(target).cflag.set(361, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(361) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-125-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(361, 3);
      } else if (
        EraChara.get(target).cflag.get(361) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-125-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(361, 2);
      }
      return 0;
    }
  }

  /** COM 126：手搓口交 */
  async com_126(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(362) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-126-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-126-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k5_com_kojo['com-126-3']();
      } else {
        await k5_com_kojo['com-126-4']();
      }
      EraChara.get(target).cflag.set(362, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-126-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(362, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-126-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(362, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(362) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-126-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(362, 3);
      } else if (
        EraChara.get(target).cflag.get(362) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-126-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(362, 2);
      }
      return 0;
    }
  }

  /** COM 127：真空口交 */
  async com_127(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(363) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k5_com_kojo['com-127-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k5_com_kojo['com-127-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k5_com_kojo['com-127-3']();
      } else {
        await k5_com_kojo['com-127-4']();
      }
      EraChara.get(target).cflag.set(363, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-127-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(363, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-127-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(363, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k5_com_kojo['com-127-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(363, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k5_com_kojo['com-127-8']();
        EraChara.get(target).cflag.set(363, 2);
      }
      return 0;
    }
  }
}

/**
 * 兼容导出（#862）：口上测试直调本函数驱动头部检查与指令分支。
 * 与工厂入口同一条路径：基类模板方法 → header_checks → select_com。
 * 适配器不是口上本体——指令口上的接线由工厂的 run_select_com 完成。
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @returns {Promise<number>} 0（调用方不读）
 */
const kojo_message_com_5 = async (rand) => new KojoK5(5).kojo_message_com(rand);

// 模块装载即登记口上类（#859 起这是本模块唯一的启动副作用：分发按键查工厂，
// 事件接线在 kojo-system.js 一处完成）。
register_kojo(5, KojoK5);

module.exports = {
  KojoK5,
  kojo_message_com_5,
  colosseum_kojo_5,
  k5_kojo2,
  self_kojo_k5,
  kojo_message_palamcng_5,
  kojo_message_markcng_5,
  benki_koujo_k5,
  dungeon_ryouzyoku_k5,
  dungeon_ryouzyoku_after_k5,
  dungeon_victory_k5,
  dungeon_attack_k5,
  ntr_koujo_k5,
  exucution_koujo_k5,
  museum_koujo_k5,
  banishment_koujo_k5,
  public_exucution_koujo_k5,
  grotesque_koujo_k5,
  enterenemy_koujo_k5,
  gohoubi_request_koujo_k5,
  gohoubi_after_koujo_k5,
  osioki_koujo_k5,
  gobi_koujo_k5,
};
