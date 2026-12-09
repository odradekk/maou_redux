/* eslint-disable no-irregular-whitespace, no-dupe-else-if */
/**
 * @file 知的（博士型）口上 K12：EVENTTRAIN 主体 + k12_kojo2 +
 *       EVENTEND（「存在标志一对」一档已删除——
 *       分发按 `get_kojo_num` 的编号查工厂，模块装没装就是标志本身。
 *
 * == 头部检查（KOJO_MESSAGE_COM_12，与 K3/K10 顺序不同） ==
 *
 * 助手跳过检查整行被注释（`;SIF ASSI > 0 && ASSIPLAY`），按原样不启用——
 * 与 K10 的 ASSI 检查不同，K12 助手调教不跳过、出台词。
 * 实际生效检查：① TEQUIP:45 口塞（SELECTCOM!=45）→ 跳过；
 * ② TFLAG:899 失神 → 跳过；③ TEQUIP:89 → DOG_KOJO_12 真身；④ TEQUIP:55
 * → COLOSSEUM_KOJO_12 真身。DOG_KOJO_12/COLOSSEUM_KOJO_12 是本文件内
 * 本地函数（K3 dog_kojo_3/colosseum_kojo_3 同构先例），不进 family。
 * 无 TALENT:9 崩坏检查、无 TEQUIP:90 检查（实测如此）。
 *
 * == 指令口上 ==
 *
 * 指令口上不再是一个按 SELECTCOM 逐段 if 的巨型函数：每个指令一个
 * `com_<编号>` 方法，由工厂的 `run_select_com` 按训练指令枚举
 * （`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND`）反查；上面四道检查搬进
 * `header_checks`，共用读取面由 `bind_ctx(rand)` 提供。模块导出的
 * `kojo_message_com_12` 是薄壳，走基类模板方法（头部检查 → 指令方法）。
 *
 * == 状态机（CFLAG:301 起，K3/K10 同款惯例） ==
 *
 * 每条指令一个 CFLAG 计数器状态机，FLAG:7 == 2（默认）时上限旁路、每次
 * 都出声；FLAG:7 == 1 时逐阶段推进。14-18 号指令有整段模板残骸
 * （全注释），属未填写的模板骨架、非活代码，不实现（K11
 * SELECTCOM 17 同款判定）。爱抚等带怀孕分支（TALENT:153 && CFLAG:111==0
 * 的指令保留怀孕分支判断。
 *
 * == 空台词槽 ==
 *
 * MUSEUM_KOUJO_K12（展品编号分档）、GROTESQUE_KOUJO_K12（处分方式
 * 分档等空 PRINTFORMW 台词槽未填写，保持空输出；死斗场
 * COLOSSEUM_KOJO_12 同构保留空档。
 *
 * == 跨文件调用 ==
 *
 * SELL_MATURO_K0（成熟出售口上，接通真身，K1/K3/K4/K6/
 * K9/K10 同款）直接调用；BENKI_PLAYER_NAME（四处，真身
 * ere/system/train/benki.js 的 benki_player_name，延迟 require 防
 * 顶层漏装遮蔽，K3 的延迟 require 同款先例。四处的前缀行是 PRINTFORMW
 * （自带换行与等待），名字与后文属新的一行，故拆成两条输出。
 */
'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const benki_mod = require('#/system/train/benki');
const { sell_maturo_k0 } = require('#/system/stronghold/sell-maturo-k0');
const era_flag = require('#/era-utils/era-flag');
const { self_call } = require('#/kojo/kojo-text');
const { gobi_text } = require('#/data/gobi-koujo-const');
const { piercing_state } = require('#/system/train/piercing-state');
const kojo_event = require('#/utils/self-kojo-event');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { PALAMLV } = require('#/data/palam-level-const');
const { KojoBase } = require('#/kojo/kojo-base');
const { register_kojo, run_select_com } = require('#/kojo/kojo-factory');
const k12_event_train_kojo = require('#/kojo/kojo-k12-intellectual/event-train.kojo');
const k12_event_end_kojo = require('#/kojo/kojo-k12-intellectual/event-end.kojo');
const k12_dog_kojo = require('#/kojo/kojo-k12-intellectual/dog.kojo');
const k12_palamcng_kojo = require('#/kojo/kojo-k12-intellectual/palamcng.kojo');
const k12_markcng_kojo = require('#/kojo/kojo-k12-intellectual/markcng.kojo');
const k12_self_kojo = require('#/kojo/kojo-k12-intellectual/self.kojo');
const k12_benki_kojo = require('#/kojo/kojo-k12-intellectual/benki.kojo');
const k12_dungeon_victory_kojo = require('#/kojo/kojo-k12-intellectual/dungeon-victory.kojo');
const k12_dungeon_attack_kojo = require('#/kojo/kojo-k12-intellectual/dungeon-attack.kojo');
const k12_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k12-intellectual/dungeon-ryouzyoku.kojo');
const k12_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k12-intellectual/dungeon-ryouzyoku-after.kojo');
const k12_ntr_kojo = require('#/kojo/kojo-k12-intellectual/ntr.kojo');
const k12_execution_kojo = require('#/kojo/kojo-k12-intellectual/execution.kojo');
const k12_museum_kojo = require('#/kojo/kojo-k12-intellectual/museum.kojo');
const k12_banishment_kojo = require('#/kojo/kojo-k12-intellectual/banishment.kojo');
const k12_enterenemy_kojo = require('#/kojo/kojo-k12-intellectual/enterenemy.kojo');
const k12_gohoubi_request_kojo = require('#/kojo/kojo-k12-intellectual/gohoubi-request.kojo');
const k12_gohoubi_after_kojo = require('#/kojo/kojo-k12-intellectual/gohoubi-after.kojo');
const k12_com_kojo = require('#/kojo/kojo-k12-intellectual/com.kojo');
const k12_public_execution_kojo = require('#/kojo/kojo-k12-intellectual/public-execution.kojo');
const k12_osioki_kojo = require('#/kojo/kojo-k12-intellectual/osioki.kojo');
const k12_colosseum_kojo = require('#/kojo/kojo-k12-intellectual/colosseum.kojo');

/**
 * EVENTTRAIN NORMAL 档：调教开始时的口上。头部检查：
 * FLAG:7 <= 0 跳过、TALENT:172 != 1 跳过；此后按 CFLAG:201 状态机推进：
 * 初调教（0，人狼分档）→ NTR 再捕获（>=1 && CFLAG:650==1）→ 屈服刻印
 * Lv1/2/3（各一次）→ 淫乱 → 爱慕 → 助手分支（ASSI<0 或无专属口上 →
 * CALL K12_KOJO2，真身 k12_kojo2。
 */
async function handle_train() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%

  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  if (EraChara.get(target).cflag.get(201) === 0) {
    await k12_event_train_kojo['event-train-3']();

    if (EraChara.get(target).talent.get('种族') === 2) {
      // 人狼
      await k12_event_train_kojo['event-train-1']({
        SELF: sc(),
        TARGET: target_name,
      });
    } else {
      await k12_event_train_kojo['event-train-2']({
        SELF: sc(),
        TARGET: target_name,
      });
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
      await k12_event_train_kojo['event-train-4']({ TARGET: target_name });
      // NTRスイッチ解除
      EraChara.get(target).cflag.set(650, 0);
    } else {
      await k12_event_train_kojo['event-train-5']({
        SELF: sc(),
        TARGET: target_name,
      });
      // NTRスイッチ解除
      EraChara.get(target).cflag.set(650, 0);
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) === 1
  ) {
    await k12_event_train_kojo['event-train-6']();
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) === 2
  ) {
    await k12_event_train_kojo['event-train-7']({ SELF: sc() });
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k12_event_train_kojo['event-train-8']();
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k12_event_train_kojo['event-train-9']({
      SELF: sc(),
      TARGET: target_name,
    });
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) === 1
  ) {
    await k12_event_train_kojo['event-train-10']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 6);
    return 1;
  } else if (era_flag.assi < 0) {
    await k12_kojo2();
  } else {
    await k12_kojo2(); // CALL K12_KOJO2（无专属助手口上，二回目以降）
  }
}

/**
 * k12_kojo2：二回目以降的调教开始口上。按反抗刻印 Lv3 /
 * 屈服刻印 Lv0-3（爱/淫乱无）/ 淫乱 / 爱慕（淫乱与爱慕各含 RAND 三选一
 * + 人狼分档取首个命中。
 * @param {(n: number) => number} [rand] RAND:N 的随机源（缺省均匀随机）
 * @returns {Promise<number>} 0/1（调用方不读返回值，K3/K10 同款）
 */
async function k12_kojo2(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%

  if (EraChara.get(target).mark.get(3) === 3 && era_flag.kojo_switch === 2) {
    await k12_event_train_kojo['repeat-1']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 0 &&
    era_flag.kojo_switch === 2
  ) {
    await k12_event_train_kojo['repeat-2']({ SELF: sc() });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k12_event_train_kojo['repeat-3']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    era_flag.kojo_switch === 2
  ) {
    await k12_event_train_kojo['repeat-4']({ SELF: sc() });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0 &&
    era_flag.kojo_switch === 2
  ) {
    await k12_event_train_kojo['repeat-5']({ SELF: sc() });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k12_event_train_kojo['repeat-11']();

    if (rand_n(3) === 0) {
      await k12_event_train_kojo['repeat-6']();
    } else if (rand_n(2) === 0) {
      await k12_event_train_kojo['repeat-7']({ SELF: sc() });
    } else {
      await k12_event_train_kojo['repeat-8']();
    }
    if (EraChara.get(target).talent.get('种族') === 2) {
      // 人狼
      await k12_event_train_kojo['repeat-9']({ TARGET: target_name });
    } else {
      await k12_event_train_kojo['repeat-10']({ TARGET: target_name });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k12_event_train_kojo['repeat-17']();

    if (rand_n(3) === 0) {
      await k12_event_train_kojo['repeat-12']();
    } else if (rand_n(2) === 0) {
      await k12_event_train_kojo['repeat-13']();
    } else {
      await k12_event_train_kojo['repeat-14']();
    }
    if (EraChara.get(target).talent.get('种族') === 2) {
      // 人狼
      await k12_event_train_kojo['repeat-15']({ TARGET: target_name });
    } else {
      await k12_event_train_kojo['repeat-16']({ TARGET: target_name });
    }
    return 1;
  }
  return 0;
}

/**
 * EVENTEND NORMAL 档：调教结束时的口上。死亡跳过（BASE:0<=0），
 * 随后按反抗刻印 Lv3 / 屈服刻印 Lv0-3（爱无）/ 淫乱（体力 500 上下）/
 * 爱慕（体力 500 上下）取首个命中。
 */
async function handle_end() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%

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
    await k12_event_end_kojo['event-end-1']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k12_event_end_kojo['event-end-2']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k12_event_end_kojo['event-end-3']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k12_event_end_kojo['event-end-4']();
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    await k12_event_end_kojo['event-end-7']({ SELF: sc() });
    if (EraChara.get(target).talent.get('种族') === 2) {
      // 人狼
      await k12_event_end_kojo['event-end-5']({ TARGET: target_name });
    } else {
      await k12_event_end_kojo['event-end-6']({ TARGET: target_name });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    await k12_event_end_kojo['event-end-10']({ SELF: sc() });
    if (EraChara.get(target).talent.get('种族') === 2) {
      // 人狼
      await k12_event_end_kojo['event-end-8']({ TARGET: target_name });
    } else {
      await k12_event_end_kojo['event-end-9']({ TARGET: target_name });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    await k12_event_end_kojo['event-end-13']();
    if (EraChara.get(target).talent.get('种族') === 2) {
      // 人狼
      await k12_event_end_kojo['event-end-11']({ TARGET: target_name });
    } else {
      await k12_event_end_kojo['event-end-12']({ TARGET: target_name });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    await k12_event_end_kojo['event-end-16']();
    if (EraChara.get(target).talent.get('种族') === 2) {
      // 人狼
      await k12_event_end_kojo['event-end-14']({ TARGET: target_name });
    } else {
      await k12_event_end_kojo['event-end-15']({ TARGET: target_name });
    }
    return 1;
  }
  return 0;
}

// dog_kojo_12：兽奸专用口上（TEQUIP:89 时由 kojo_message_com_12
// 检查岔来）。与主状态机共用 CFLAG:301-400 计数器（EraChara.get(target).cflag，
// 但只覆盖兽奸
// 语境下可用的指令（爱抚/舔阴/胸爱抚/接吻/舔肛/背后位/背后位肛交/肛珠/眼罩
// 口交/手淫/骑乘位/肛门侍奉/交谈等。本地函数，不进 family 分发。
async function dog_kojo_12(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%

  if (era_flag.selectcom === 0) {
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k12_dog_kojo['dog-1']();
      } else {
        await k12_dog_kojo['dog-2']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-3']({ SELF: sc() });
        EraChara.get(target).cflag.set(301, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-4']();
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-5']();
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-6']();
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-7']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-8']();
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 1) {
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k12_dog_kojo['dog-9']();
      } else {
        await k12_dog_kojo['dog-10']();
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-11']({ SELF: sc() });
        EraChara.get(target).cflag.set(302, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-12']();
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-13']();
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-14']();
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_dog_kojo['dog-15']();
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 5) {
    if (EraChara.get(target).cflag.get(306) === 0) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k12_dog_kojo['dog-16']();
      } else {
        await k12_dog_kojo['dog-17']();
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-18']();
        EraChara.get(target).cflag.set(306, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-19']();
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-20']();
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-21']();
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_dog_kojo['dog-22']();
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
          await k12_dog_kojo['dog-23']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k12_dog_kojo['dog-24']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_dog_kojo['dog-25']();
        } else {
          await k12_dog_kojo['dog-26']();
        }
      } else {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k12_dog_kojo['dog-27']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k12_dog_kojo['dog-28']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_dog_kojo['dog-29']();
        } else {
          await k12_dog_kojo['dog-30']();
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
          await k12_dog_kojo['dog-31']({ SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k12_dog_kojo['dog-32']({ SELF: sc() });
        } else {
          await k12_dog_kojo['dog-33']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(322, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k12_dog_kojo['dog-34']();
        } else if (rand_n(2) === 0) {
          await k12_dog_kojo['dog-35']();
        } else {
          await k12_dog_kojo['dog-36']();
        }
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k12_dog_kojo['dog-37']();
        } else if (rand_n(2) === 0) {
          await k12_dog_kojo['dog-38']();
        } else {
          await k12_dog_kojo['dog-39']();
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-40']();
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_dog_kojo['dog-41']();
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_dog_kojo['dog-42']();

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
          await k12_dog_kojo['dog-43']({ TARGET: target_name, SELF: sc() });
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
          await k12_dog_kojo['dog-44']({ TARGET: target_name, SELF: sc() });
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

// kojo_message_palamcng_12：参数变动口上（PALAM 首超 Lv2/首绝顶）
// 家族分发：kojo_message_palamcng_family.register(12, …)
async function kojo_message_palamcng_12(rand) {
  const target = era_flag.target;
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  void rand;
  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(899)) {
    return 0;
  }

  // PALAM:3 + UP:3
  const P1 =
    EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3);
  if (P1 > PALAMLV[2] && EraChara.get(target).cflag.get(221) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 50) {
        await k12_palamcng_kojo['palamcng-1']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(122)) {
        await k12_palamcng_kojo['palamcng-2']({ SELF: sc() });
      } else {
        await k12_palamcng_kojo['palamcng-3']({ SELF: sc() });
      }
    } else {
      if (era_flag.selectcom === 50) {
        await k12_palamcng_kojo['palamcng-4']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(122)) {
        await k12_palamcng_kojo['palamcng-5']({ SELF: sc() });
      } else {
        await k12_palamcng_kojo['palamcng-6']({ SELF: sc() });
      }
    }
    EraChara.get(target).cflag.set(221, 1);
  }

  // PALAM:5 + UP:5
  const P2 =
    EraChara.get(target).param.get(5) + EraChara.get(target).delta.get(5);
  if (P2 > PALAMLV[2] && EraChara.get(target).cflag.get(222) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 51) {
        await k12_palamcng_kojo['palamcng-7']({ SELF: sc() });
      } else {
        await k12_palamcng_kojo['palamcng-8']();
      }
    } else {
      if (era_flag.selectcom === 51) {
        await k12_palamcng_kojo['palamcng-9']({ SELF: sc() });
      } else {
        await k12_palamcng_kojo['palamcng-10']();
      }
    }
    EraChara.get(target).cflag.set(222, 1);
  }

  // PALAM:8 + UP:8
  const P3 =
    EraChara.get(target).param.get(8) + EraChara.get(target).delta.get(8);
  if (P3 > PALAMLV[2] && EraChara.get(target).cflag.get(223) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k12_palamcng_kojo['palamcng-11']({ SELF: sc() });
    } else {
      await k12_palamcng_kojo['palamcng-12']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(223, 1);
  }

  // PALAM:10 + UP:10
  const P4 =
    EraChara.get(target).param.get(10) + EraChara.get(target).delta.get(10);
  if (P4 > PALAMLV[2] && EraChara.get(target).cflag.get(224) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k12_palamcng_kojo['palamcng-13']();
    } else {
      await k12_palamcng_kojo['palamcng-14']();
    }
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    EraChara.get(target).nowex.get(0) ||
    (0 > 0 && EraChara.get(target).cflag.get(225) === 0)
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k12_palamcng_kojo['palamcng-15']({ SELF: sc() });
    } else {
      await k12_palamcng_kojo['palamcng-16']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(225, 1);
  }

  if (
    EraChara.get(target).nowex.get(1) ||
    (0 > 0 && EraChara.get(target).cflag.get(226) === 0)
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k12_palamcng_kojo['palamcng-17']({ SELF: sc() });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k12_palamcng_kojo['palamcng-18']({ SELF: sc() });
    } else {
      await k12_palamcng_kojo['palamcng-19']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(226, 1);
  }

  if (
    EraChara.get(target).nowex.get(2) ||
    (0 > 0 && EraChara.get(target).cflag.get(227) === 0)
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k12_palamcng_kojo['palamcng-20']({ SELF: sc() });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k12_palamcng_kojo['palamcng-21']({ SELF: sc() });
    } else {
      await k12_palamcng_kojo['palamcng-22']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(227, 1);
  }

  if (
    EraChara.get(target).nowex.get(3) ||
    (0 > 0 && EraChara.get(target).cflag.get(228) === 0)
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k12_palamcng_kojo['palamcng-23']();
    } else {
      await k12_palamcng_kojo['palamcng-24']();
    }
    EraChara.get(target).cflag.set(228, 1);
  }

  // UP:11 + UP:12
  const A =
    EraChara.get(target).delta.get(11) + EraChara.get(target).delta.get(12); // A = UP:11 + UP:12
  if (era_tflag.get(3) === 1 && EraChara.get(target).cflag.get(229) === 0) {
    // tflag:3 处女丧失事件

    if (era_tflag.get(20) === 1) {
      // tflag:20

      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (A < 500 || era_tflag.get(150) === 1) // tflag:150
      ) {
        await k12_palamcng_kojo['palamcng-25']({ SELF: sc() });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (A < 500 || era_tflag.get(150) === 1) // tflag:150
      ) {
        await k12_palamcng_kojo['palamcng-26']();
      } else {
        await k12_palamcng_kojo['palamcng-27']();
      }
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k12_palamcng_kojo['palamcng-28']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_palamcng_kojo['palamcng-29']();
      } else {
        await k12_palamcng_kojo['palamcng-30']();
      }
    }
    EraChara.get(target).cflag.set(229, 1);
  }
}

// kojo_message_markcng_12：刻印取得后口上（苦痛/快乐/屈服/反抗 Lv3 首次取得）
// 家族分发：kojo_message_palamcng_family.register(12, …)
async function kojo_message_markcng_12(rand) {
  const target = era_flag.target;
  void rand;
  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(22) === 3 && EraChara.get(target).cflag.get(297) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k12_markcng_kojo['markcng-1']();
    } else {
      await k12_markcng_kojo['markcng-2']();
    }
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) === 3 && EraChara.get(target).cflag.get(298) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k12_markcng_kojo['markcng-3']();
    } else {
      await k12_markcng_kojo['markcng-4']();
    }
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) === 3 && EraChara.get(target).cflag.get(299) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k12_markcng_kojo['markcng-5']();
    } else {
      await k12_markcng_kojo['markcng-6']();
    }
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) === 3 && EraChara.get(target).cflag.get(300) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k12_markcng_kojo['markcng-7']();
    } else {
      await k12_markcng_kojo['markcng-8']();
    }
    EraChara.get(target).cflag.set(300, 1);
  }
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
  const player = era_flag.player;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  // %阴核(TARGET)%：TALENT:122 则「阴茎」否则「阴核」
  const clitoris_word = (cid) =>
    EraChara.get(cid).talent.get(122) !== 0 ? '阴茎' : '阴核';

  return { rand_n, target, player, target_name, sc, clitoris_word };
}

/**
 * 知的口上子类（KojoK4 / KojoK19 同款：钩子各自转交本文件的口上本体）。
 *
 * 每个钩子都是**一行转交、实参原样透传**：迁移前族注册的第二参就是这些本体
 * （`self_kojo_family.register(12, self_kojo_k12)` 之类），所以调用形状与台词
 * 本体一字未动。本类因此成了「K12 在哪些时机说话」的唯一清单。
 *
 * == 指令口上为什么拆成方法 ==
 *
 * 原巨型 `kojo_message_com_12` 的函数体按 SELECTCOM 拆成 `com_<编号>` 方法：
 * 方法里只留原来 `if (era_flag.selectcom == N) { ... }` 的内部语句，分派由
 * `select_com` 一行转交工厂的 `run_select_com`。同一编号的 TEQUIP
 * 有/无两条链按原顺序合进同一个方法；四道头部检查按原顺序搬进
 * `header_checks`。模块导出的 `kojo_message_com_12` 改成薄壳，走基类
 * 模板方法，与工厂入口同一条路径。
 *
 * == 两处实参适配 ==
 *
 * `gohoubi_after_koujo` / `osioski_koujo` 的本体沿用三参旧形状（第一位是旧引擎的
 * 全局随机源，已不用，族的签名是 (cid, choice)——迁移前就是在注册处用闭包补一个
 * undefined。适配现在落在钩子上，注册行只剩转发。
 */
class KojoK12 extends KojoBase {
  /**
   * 头部检查（拆分前是巨型指令函数的开头几段，顺序与注释原样保留）：
   * 命中即本回合不响，false 交给基类模板方法。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<boolean>} true = 继续说，false = 本回合不响
   */
  async header_checks(rand) {
    const { rand_n, target } = bind_ctx(rand);
    // 助手跳过检查整行注释（按原样不启用）
    if (EraChara.get(target).tequip.get(45) && era_flag.selectcom !== 45) {
      return false;
    }

    if (era_tflag.get(899)) {
      return false;
    }

    if (EraChara.get(target).tequip.get(89)) {
      await this.dog_kojo(rand_n); // CALL DOG_KOJO_12（真身）
      return false;
    }

    if (EraChara.get(target).tequip.get(55)) {
      await this.colosseum_kojo(rand_n); // CALL COLOSSEUM_KOJO_12（真身）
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
    return kojo_message_palamcng_12(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_12(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k12(...args);
  }

  /** 兽奸专用（头部检查 TEQUIP:89 岔入；不进族，与迁移前同） */
  async dog_kojo(...args) {
    return dog_kojo_12(...args);
  }

  /** 死斗场专用（头部检查 TEQUIP:55 岔入；不进族，与迁移前同） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_12(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k12(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k12(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k12(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k12(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k12(...args);
  }

  async ntr_koujo(...args) {
    return ntr_koujo_k12(...args);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k12(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k12(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k12(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k12(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k12(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k12(...args);
  }

  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k12(...args);
  }

  /** 本体沿用迁移时的三参形状（第一个实参是旧引擎的全局随机源，已不用） */
  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k12(...args);
  }

  /** 同上，史拼 osioki 沿旧址 */
  async osioski_koujo(...args) {
    return osioki_koujo_k12(...args);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k12(...args);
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
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k12_com_kojo['com-0-1']();
      } else {
        await k12_com_kojo['com-0-2']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else if (
      EraChara.get(target).talent.get(153) &&
      EraChara.get(target).cflag.get(111) === 0
    ) {
      // 怀孕（主人之子，CFLAG:111==0）特例
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-0-4']();
        if (EraChara.get(target).talent.get('种族') === 2) {
          // 人狼
          await k12_com_kojo['com-0-3']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-0-7']();
        if (EraChara.get(target).talent.get('种族') === 2) {
          // 人狼
          await k12_com_kojo['com-0-5']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-0-6']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-0-8']();
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-0-9']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-0-10']({ SELF: sc() });
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-0-12']();
        if (EraChara.get(target).talent.get('种族') === 2) {
          // 人狼
          await k12_com_kojo['com-0-11']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-0-15']();
        if (EraChara.get(target).talent.get('种族') === 2) {
          // 人狼
          await k12_com_kojo['com-0-13']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-0-14']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-0-16']({ SELF: sc() });
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-0-17']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-0-18']({ SELF: sc() });
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k12_com_kojo['com-1-1']();
      } else {
        await k12_com_kojo['com-1-2']();
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-1-3']();
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-1-4']();
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-1-5']({ SELF: sc() });
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-1-6']();
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(303) === 0) {
      await k12_com_kojo['com-2-1']();
      // CFLAG:TARGET:303 = 1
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
        await k12_com_kojo['com-2-2']();
        EraChara.get(target).cflag.set(303, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-2-3']();
        EraChara.get(target).cflag.set(303, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-2-4']({ SELF: sc() });
        EraChara.get(target).cflag.set(303, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-2-5']();
        EraChara.get(target).cflag.set(303, 4);
      } else if (
        P >= PALAMLV[2] &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-2-6']();
        EraChara.get(target).cflag.set(303, 3);
      } else if (
        EraChara.get(target).cflag.get(223) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-2-7']();
        EraChara.get(target).cflag.set(303, 2);
      }
      return 0;
    }
  }

  /** COM 3：自慰 */
  async com_3(rand) {
    const { clitoris_word, rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(304) === 0) {
      await k12_com_kojo['com-3-1']({ SELF: sc() });
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-3-2']();
        EraChara.get(target).cflag.set(304, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k12_com_kojo['com-3-3']({ SELF: sc() });
        } else if (rand_n(3) === 0) {
          await k12_com_kojo['com-3-4']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-3-5']({
            CLITORIS: clitoris_word(target),
            SELF: sc(),
          });
        } else {
          await k12_com_kojo['com-3-6']();
        }
        EraChara.get(target).cflag.set(304, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k12_com_kojo['com-3-7']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-3-8']();
        }
        EraChara.get(target).cflag.set(304, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-3-9']();
        EraChara.get(target).cflag.set(304, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k12_com_kojo['com-3-10']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-3-11']({ CLITORIS: clitoris_word(target) });
        } else {
          await k12_com_kojo['com-3-12']({ CLITORIS: clitoris_word(target) });
        }
        EraChara.get(target).cflag.set(304, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k12_com_kojo['com-3-13']();
        } else {
          await k12_com_kojo['com-3-14']();
        }
        EraChara.get(target).cflag.set(304, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(31) >= 1 &&
        (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k12_com_kojo['com-3-15']();
        } else {
          await k12_com_kojo['com-3-16']({ CLITORIS: clitoris_word(target) });
        }
        EraChara.get(target).cflag.set(304, 3);
      } else if (
        EraChara.get(target).cflag.get(304) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (rand_n(2) === 0) {
          await k12_com_kojo['com-3-17']();
        } else {
          await k12_com_kojo['com-3-18']();
        }
        EraChara.get(target).cflag.set(304, 2);
      }
      return 0;
    }
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(306) === 0) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-5-1']();
      } else {
        await k12_com_kojo['com-5-2']();
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k12_com_kojo['com-5-3']();
        } else {
          await k12_com_kojo['com-5-4']();
        }
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k12_com_kojo['com-5-5']();
        } else {
          await k12_com_kojo['com-5-6']();
        }
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-5-7']();
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-5-8']();
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  /** COM 6：接吻 */
  async com_6(rand) {
    const { sc, target, target_name } = bind_ctx(rand);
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
        await k12_com_kojo['com-6-1']();
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        era_flag.assiplay === 0 &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        await k12_com_kojo['com-6-2']();
      } else {
        await k12_com_kojo['com-6-3']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k12_com_kojo['com-6-4']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-6-5']();
      } else {
        await k12_com_kojo['com-6-6']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-6-8']();
        if (EraChara.get(target).talent.get('种族') === 2) {
          await k12_com_kojo['com-6-7']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-6-10']({ SELF: sc() });
        if (EraChara.get(target).talent.get('种族') === 2) {
          await k12_com_kojo['com-6-9']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-6-11']();
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-6-12']();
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
        await k12_com_kojo['com-7-1']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-7-2']({ SELF: sc() });
      } else {
        await k12_com_kojo['com-7-3']();
      }
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-7-4']({ SELF: sc() });
        EraChara.get(target).cflag.set(308, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-7-5']({ SELF: sc() });
        EraChara.get(target).cflag.set(308, 4);
      } else if (
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-7-6']();
        EraChara.get(target).cflag.set(308, 3);
      } else if (
        EraChara.get(target).cflag.get(308) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-7-7']({ SELF: sc() });
        EraChara.get(target).cflag.set(308, 2);
      }
      return 0;
    }
  }

  /** COM 8：插入手指 */
  async com_8(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(309) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k12_com_kojo['com-8-1']();
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k12_com_kojo['com-8-2']();
      } else {
        await k12_com_kojo['com-8-3']();
      }
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-8-4']();
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-8-5']({ SELF: sc() });
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-8-6']();
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-8-7']();
        EraChara.get(target).cflag.set(309, 2);
      }
      return 0;
    }
  }

  /** COM 9：舔肛 */
  async com_9(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(310) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k12_com_kojo['com-9-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-9-2']();
      } else {
        await k12_com_kojo['com-9-3']();
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-9-4']({ SELF: sc() });
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-9-5']();
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-9-6']();
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-9-7']();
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
        await k12_com_kojo['com-10-1']();
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k12_com_kojo['com-10-2']();
      } else {
        await k12_com_kojo['com-10-3']();
      }
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-10-4']();
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-10-5']();
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-10-6']();
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-10-7']();
        EraChara.get(target).cflag.set(311, 2);
      }
      return 0;
    }
  }

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(11)) {
      if (EraChara.get(target).cflag.get(312) === 0) {
        if (EraChara.get(target).talent.get(0) === 1) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k12_com_kojo['com-11-1']();
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k12_com_kojo['com-11-2']();
          } else {
            await k12_com_kojo['com-11-3']({ TARGET: target_name });
          }
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k12_com_kojo['com-11-4']();
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k12_com_kojo['com-11-5']({ SELF: sc() });
          } else {
            await k12_com_kojo['com-11-6']();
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
          if (EraChara.get(target).talent.get(190) === 1) {
            await k12_com_kojo['com-11-7']();
          } else {
            await k12_com_kojo['com-11-8']();
          }
          EraChara.get(target).cflag.set(312, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          if (EraChara.get(target).talent.get(190) === 1) {
            await k12_com_kojo['com-11-9']();
          } else {
            await k12_com_kojo['com-11-10']();
          }
          EraChara.get(target).cflag.set(312, 4);
        } else if (
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-11-11']({ SELF: sc() });
          EraChara.get(target).cflag.set(312, 3);
        } else if (
          EraChara.get(target).cflag.get(312) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k12_com_kojo['com-11-12']();
          EraChara.get(target).cflag.set(312, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(11) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(372) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-11-13']();
        EraChara.get(target).cflag.set(372, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-11-14']();
        EraChara.get(target).cflag.set(372, 2);
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-11-15']();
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
        await k12_com_kojo['com-12-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-12-2']();
      } else {
        await k12_com_kojo['com-12-3']();
      }
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-12-4']();
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-12-5']();
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-12-6']();
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-12-7']();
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
          await k12_com_kojo['com-13-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_com_kojo['com-13-2']();
        } else {
          await k12_com_kojo['com-13-3']();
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
          await k12_com_kojo['com-13-4']();
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-13-5']();
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-13-6']();
          EraChara.get(target).cflag.set(314, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-13-7']();
          EraChara.get(target).cflag.set(314, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-13-8']();
          EraChara.get(target).cflag.set(314, 3);
        } else if (
          EraChara.get(target).cflag.get(314) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k12_com_kojo['com-13-9']();
          EraChara.get(target).cflag.set(314, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(13) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-13-10']();
        EraChara.get(target).cflag.set(374, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-13-11']();
        EraChara.get(target).cflag.set(374, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-13-12']();
        EraChara.get(target).cflag.set(374, 2);
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-13-13']();
        EraChara.get(target).cflag.set(374, 1);
      }
      return 0;
    }
  }

  /** COM 19：肛珠 */
  async com_19(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(19)) {
      if (EraChara.get(target).cflag.get(320) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k12_com_kojo['com-19-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_com_kojo['com-19-2']();
        } else {
          await k12_com_kojo['com-19-3']();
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
          await k12_com_kojo['com-19-5']();
          if (EraChara.get(target).talent.get('种族') === 2) {
            await k12_com_kojo['com-19-4']({ TARGET: target_name });
          }
          EraChara.get(target).cflag.set(320, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-19-6']();
          EraChara.get(target).cflag.set(320, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-19-8']();
          if (EraChara.get(target).talent.get('种族') === 2) {
            await k12_com_kojo['com-19-7']({ TARGET: target_name });
          }
          EraChara.get(target).cflag.set(320, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-19-9']();
          EraChara.get(target).cflag.set(320, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-19-10']();
          EraChara.get(target).cflag.set(320, 3);
        } else if (
          EraChara.get(target).cflag.get(320) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k12_com_kojo['com-19-11']();
          EraChara.get(target).cflag.set(320, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(19) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-19-12']();
        EraChara.get(target).cflag.set(379, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-19-13']();
        EraChara.get(target).cflag.set(379, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-19-14']();
        EraChara.get(target).cflag.set(379, 2);
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-19-15']();
        EraChara.get(target).cflag.set(379, 1);
      }
      return 0;
    }
  }

  /** COM 20：正常位 */
  async com_20(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(321) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k12_com_kojo['com-20-1']();
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await k12_com_kojo['com-20-2']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-20-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k12_com_kojo['com-20-4']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_com_kojo['com-20-5']();
        } else {
          await k12_com_kojo['com-20-6']();
        }
      }
      EraChara.get(target).cflag.set(321, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-20-7']();
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-20-8']();
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-20-9']();
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-20-10']({ SELF: sc() });
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-20-11']({ SELF: sc() });
        EraChara.get(target).cflag.set(321, 2);
      }
      return 0;
    }
  }

  /** COM 21：背后位 */
  async com_21(rand) {
    const { rand_n, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (EraChara.get(target).talent.get('种族') === 2) {
            await k12_com_kojo['com-21-1']();
          } else {
            await k12_com_kojo['com-21-2']();
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (EraChara.get(target).talent.get('种族') === 2) {
            await k12_com_kojo['com-21-3']();
          } else {
            await k12_com_kojo['com-21-4']();
          }
        } else {
          await k12_com_kojo['com-21-5']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k12_com_kojo['com-21-6']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_com_kojo['com-21-7']();
        } else {
          await k12_com_kojo['com-21-8']();
        }
      }
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else if (EraChara.get(target).talent.get(153) === 1) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k12_com_kojo['com-21-9']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-21-10']();
        } else {
          await k12_com_kojo['com-21-11']();
        }
        if (EraChara.get(target).talent.get('种族') === 2) {
          await k12_com_kojo['com-21-12']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k12_com_kojo['com-21-13']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-21-14']();
        } else {
          await k12_com_kojo['com-21-15']();
        }
        if (EraChara.get(target).talent.get('种族') === 2) {
          await k12_com_kojo['com-21-16']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-21-17']();
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-21-18']();
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-21-19']();

        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k12_com_kojo['com-21-20']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-21-21']();
        } else {
          await k12_com_kojo['com-21-22']();
        }
        if (EraChara.get(target).talent.get('种族') === 2) {
          await k12_com_kojo['com-21-23']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k12_com_kojo['com-21-24']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-21-25']();
        } else {
          await k12_com_kojo['com-21-26']();
        }
        if (EraChara.get(target).talent.get('种族') === 2) {
          await k12_com_kojo['com-21-27']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-21-28']();
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-21-29']();
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-21-30']();

        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  /** COM 22：对面座位 */
  async com_22(rand) {
    const { rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(323) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k12_com_kojo['com-22-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_com_kojo['com-22-2']();
        } else {
          await k12_com_kojo['com-22-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k12_com_kojo['com-22-4']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_com_kojo['com-22-5']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-22-6']();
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
          await k12_com_kojo['com-22-7']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-22-8']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-22-9']();
        }
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k12_com_kojo['com-22-10']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-22-11']();
        } else {
          await k12_com_kojo['com-22-12']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-22-13']();
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-22-14']();
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-22-15']();
        EraChara.get(target).cflag.set(323, 2);
      }
      return 0;
    }
  }

  /** COM 23：背面座位 */
  async com_23(rand) {
    const { rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(324) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k12_com_kojo['com-23-1']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_com_kojo['com-23-2']();
        } else {
          await k12_com_kojo['com-23-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k12_com_kojo['com-23-4']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_com_kojo['com-23-5']();
        } else {
          await k12_com_kojo['com-23-6']();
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
          await k12_com_kojo['com-23-7']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-23-8']();
        } else {
          await k12_com_kojo['com-23-9']();
        }
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k12_com_kojo['com-23-10']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-23-11']();
        } else {
          await k12_com_kojo['com-23-12']();
        }
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-23-13']();
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-23-14']();
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-23-15']();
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
        await k12_com_kojo['com-26-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-26-2']();
      } else {
        await k12_com_kojo['com-26-3']();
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
          await k12_com_kojo['com-26-4']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-26-5']();
        } else {
          await k12_com_kojo['com-26-6']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-26-7']();
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k12_com_kojo['com-26-8']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-26-9']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-26-10']();
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-26-11']();
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-26-12']();
        EraChara.get(target).cflag.set(327, 2);
      }
      return 0;
    }
  }

  /** COM 27：背后位肛交 */
  async com_27(rand) {
    const { rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(328) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k12_com_kojo['com-27-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-27-2']();
      } else {
        await k12_com_kojo['com-27-3']();
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k12_com_kojo['com-27-4']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-27-5']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-27-6']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-27-7']();
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k12_com_kojo['com-27-8']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-27-9']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-27-10']();
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-27-11']();
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-27-12']();
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  /** COM 28：对面座位肛交 */
  async com_28(rand) {
    const { rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(329) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k12_com_kojo['com-28-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-28-2']();
      } else {
        await k12_com_kojo['com-28-3']();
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
          await k12_com_kojo['com-28-4']({ SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-28-5']();
        } else {
          await k12_com_kojo['com-28-6']();
        }
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-28-7']({ SELF: sc() });
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k12_com_kojo['com-28-8']();
        } else {
          await k12_com_kojo['com-28-9']();
        }
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-28-10']();
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-28-11']();
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-28-12']();
        EraChara.get(target).cflag.set(329, 2);
      }
      return 0;
    }
  }

  /** COM 29：背面座位肛交 */
  async com_29(rand) {
    const { rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(330) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k12_com_kojo['com-29-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-29-2']();
      } else {
        await k12_com_kojo['com-29-3']();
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
          await k12_com_kojo['com-29-4']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-29-5']();
        }
        EraChara.get(target).cflag.set(330, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-29-6']({ SELF: sc() });
        EraChara.get(target).cflag.set(330, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k12_com_kojo['com-29-7']();
        } else {
          await k12_com_kojo['com-29-8']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(330, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-29-9']({ SELF: sc() });
        EraChara.get(target).cflag.set(330, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-29-10']();
        EraChara.get(target).cflag.set(330, 3);
      } else if (
        EraChara.get(target).cflag.get(330) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-29-11']();
        EraChara.get(target).cflag.set(330, 2);
      }
      return 0;
    }
  }

  /** COM 30：手淫 */
  async com_30(rand) {
    const { player, rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(331) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k12_com_kojo['com-30-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-30-2']({ SELF: sc() });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k12_com_kojo['com-30-3']({ SELF: sc() });
      } else {
        await k12_com_kojo['com-30-4']({ SELF: sc() });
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
          await k12_com_kojo['com-30-5']();
        } else {
          await k12_com_kojo['com-30-6']();
        }
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(player).talent.get(318) === 1) {
          await k12_com_kojo['com-30-7']();
        } else if (EraChara.get(player).talent.get(318) === 2) {
          await k12_com_kojo['com-30-8']();
        } else if (EraChara.get(player).talent.get(318) === 3) {
          await k12_com_kojo['com-30-9']();
        } else if (EraChara.get(player).talent.get(318) === 4) {
          await k12_com_kojo['com-30-10']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-30-11']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-30-12']();
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-30-13']();
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-30-14']();
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-30-15']();
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k12_com_kojo['com-31-1']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-31-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k12_com_kojo['com-31-3']();
      } else {
        await k12_com_kojo['com-31-4']();
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        k12_com_kojo['com-31-5']();
        await k12_com_kojo['com-31-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-31-7']();
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        k12_com_kojo['com-31-8']();
        await k12_com_kojo['com-31-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        k12_com_kojo['com-31-10']();
        await k12_com_kojo['com-31-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-31-12']();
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
        await k12_com_kojo['com-32-1']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-32-2']({ SELF: sc() });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k12_com_kojo['com-32-3']();
      } else {
        await k12_com_kojo['com-32-4']();
      }
      EraChara.get(target).cflag.set(333, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k12_com_kojo['com-32-5']();
        } else {
          await k12_com_kojo['com-32-6']();
        }
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(333) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-32-7']();
        EraChara.get(target).cflag.set(333, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k12_com_kojo['com-32-8']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-32-9']();
        }
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-32-10']();
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-32-11']();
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
        await k12_com_kojo['com-33-1']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-33-2']();
      } else {
        await k12_com_kojo['com-33-3']();
      }
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-33-4']({ SELF: sc() });
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-33-5']({ SELF: sc() });
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-33-6']({ SELF: sc() });
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-33-7']({ SELF: sc() });
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-33-8']();
        EraChara.get(target).cflag.set(334, 2);
      }
      return 0;
    }
  }

  /** COM 34：骑乘位 */
  async com_34(rand) {
    const { rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(335) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k12_com_kojo['com-34-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_com_kojo['com-34-2']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-34-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k12_com_kojo['com-34-4']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_com_kojo['com-34-5']();
        } else {
          await k12_com_kojo['com-34-6']();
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
          await k12_com_kojo['com-34-7']({ SELF: sc() });
        } else if (rand_n(3) === 0) {
          await k12_com_kojo['com-34-8']({ SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-34-9']();
        } else {
          await k12_com_kojo['com-34-10']();
        }
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k12_com_kojo['com-34-11']();
        } else if (rand_n(3) === 0) {
          await k12_com_kojo['com-34-12']();
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-34-13']();
        } else {
          await k12_com_kojo['com-34-14']();
        }
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k12_com_kojo['com-34-15']({ SELF: sc() });
        } else if (rand_n(3) === 0) {
          await k12_com_kojo['com-34-16']({ SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k12_com_kojo['com-34-17']();
        } else {
          await k12_com_kojo['com-34-18']();
        }
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-34-19']();
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-34-20']({ SELF: sc() });
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  /** COM 35：全身擦洗 */
  async com_35(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(336) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k12_com_kojo['com-35-1']();
      } else {
        await k12_com_kojo['com-35-2']();
      }
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-35-3']({ SELF: sc() });
        EraChara.get(target).cflag.set(336, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-35-4']();
        EraChara.get(target).cflag.set(336, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-35-5']();
        EraChara.get(target).cflag.set(336, 3);
      } else if (
        EraChara.get(target).cflag.get(336) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-35-6']();
        EraChara.get(target).cflag.set(336, 2);
      }
      return 0;
    }
  }

  /** COM 36：骑乘位肛交 */
  async com_36(rand) {
    const { rand_n, sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(337) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k12_com_kojo['com-36-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-36-2']();
      } else {
        await k12_com_kojo['com-36-3']();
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
          await k12_com_kojo['com-36-4']({ SELF: sc() });
        } else {
          await k12_com_kojo['com-36-5']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(337, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-36-6']({ SELF: sc() });
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k12_com_kojo['com-36-7']();
        } else {
          await k12_com_kojo['com-36-8']();
        }
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-36-9']();
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-36-10']({ SELF: sc() });
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-36-11']({ SELF: sc() });
        EraChara.get(target).cflag.set(337, 2);
      }
      return 0;
    }
  }

  /** COM 37：肛门侍奉 */
  async com_37(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(338) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k12_com_kojo['com-37-1']();
      } else {
        await k12_com_kojo['com-37-2']();
      }
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-37-3']();
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        k12_com_kojo['com-37-4']({ SELF: sc() });
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-37-5']();
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-37-6']();
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(341) === 0) {
      await k12_com_kojo['com-40-1']({ SELF: sc() });
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-40-2']();
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-40-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(341, 4);
        return 0;
      } else if (
        EraChara.get(target).mark.get(0) === 3 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-40-4']();
        EraChara.get(target).cflag.set(341, 3);
        return 0;
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 &&
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-40-5']({ SELF: sc() });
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
        await k12_com_kojo['com-41-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-41-2']();
      } else {
        await k12_com_kojo['com-41-3']();
      }
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-41-4']();
        EraChara.get(target).cflag.set(342, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-41-5']();
        EraChara.get(target).cflag.set(342, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-41-6']();
        EraChara.get(target).cflag.set(342, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-41-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-41-8']();
        EraChara.get(target).cflag.set(342, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-41-9']();
        EraChara.get(target).cflag.set(342, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-41-10']();
        EraChara.get(target).cflag.set(342, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-41-11']();
        EraChara.get(target).cflag.set(342, 2);
      }
      return 0;
    }
  }

  /** COM 42：针 */
  async com_42(rand) {
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(343) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k12_com_kojo['com-42-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k12_com_kojo['com-42-2']();
      } else {
        await k12_com_kojo['com-42-3']();
      }
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-42-4']({ SELF: sc() });
        EraChara.get(target).cflag.set(343, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-42-5']();
        EraChara.get(target).cflag.set(343, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-42-6']({ SELF: sc() });
        EraChara.get(target).cflag.set(343, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-42-7']({ SELF: sc() });
        EraChara.get(target).cflag.set(343, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-42-8']();
        EraChara.get(target).cflag.set(343, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-42-9']();
        EraChara.get(target).cflag.set(343, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-42-10']({ SELF: sc() });
        EraChara.get(target).cflag.set(343, 3);
      } else if (
        EraChara.get(target).cflag.get(343) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-42-11']();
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
    const { sc, target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(44)) {
      if (EraChara.get(target).cflag.get(345) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k12_com_kojo['com-44-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_com_kojo['com-44-2']();
        } else {
          await k12_com_kojo['com-44-3']();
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
          await k12_com_kojo['com-44-4']({ SELF: sc() });
          EraChara.get(target).cflag.set(345, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-44-5']();
          EraChara.get(target).cflag.set(345, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-44-6']({ SELF: sc() });
          EraChara.get(target).cflag.set(345, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-44-7']({ SELF: sc() });
          EraChara.get(target).cflag.set(345, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-44-8']();
          EraChara.get(target).cflag.set(345, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-44-9']();
          EraChara.get(target).cflag.set(345, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-44-10']();
          EraChara.get(target).cflag.set(345, 3);
        } else if (
          EraChara.get(target).cflag.get(345) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k12_com_kojo['com-44-11']();
          EraChara.get(target).cflag.set(345, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(44) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-44-12']();
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-44-13']();
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-44-14']();
        EraChara.get(target).cflag.set(385, 1);
      }
      return 0;
    }
  }

  /** COM 45：口塞 */
  async com_45(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(45)) {
      if (EraChara.get(target).cflag.get(346) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k12_com_kojo['com-45-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_com_kojo['com-45-2']();
        } else {
          await k12_com_kojo['com-45-3']();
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
          await k12_com_kojo['com-45-4']({ TARGET: target_name });
          EraChara.get(target).cflag.set(346, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-45-5']({ TARGET: target_name });
          EraChara.get(target).cflag.set(346, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-45-6']();
          EraChara.get(target).cflag.set(346, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-45-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(346, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-45-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(346, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-45-9']();
          EraChara.get(target).cflag.set(346, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-45-10']();
          EraChara.get(target).cflag.set(346, 3);
        } else if (
          EraChara.get(target).cflag.get(346) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k12_com_kojo['com-45-11']();
          EraChara.get(target).cflag.set(346, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(45) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(386) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-45-12']();
        EraChara.get(target).cflag.set(386, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_com_kojo['com-45-13']();
        EraChara.get(target).cflag.set(386, 2);
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_com_kojo['com-45-14']();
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
          await k12_com_kojo['com-56-1']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k12_com_kojo['com-56-2']({ TARGET: target_name, SELF: sc() });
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
          await k12_com_kojo['com-56-3']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k12_com_kojo['com-56-4']({ TARGET: target_name });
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
    const { sc, target } = bind_ctx(rand);
    const p = piercing_state.p; // 跨 CALL TRAIN_MESSAGE_B 存活的全局单字母变量 p（com87 写入，见 piercing-state.js）

    if (EraChara.get(target).cflag.get(348) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await era.printAndWait('');

          if (p === 1) {
            await k12_com_kojo['com-87-1']({ SELF: sc() });
          } else if (p === 2) {
            await k12_com_kojo['com-87-2']({ SELF: sc() });
          } else if (p === 4) {
            await k12_com_kojo['com-87-3']({ SELF: sc() });
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k12_com_kojo['com-87-4']({ SELF: sc() });
            } else {
              await k12_com_kojo['com-87-5']({ SELF: sc() });
            }
          } else if (p === 16) {
            await k12_com_kojo['com-87-6']();
          } else if (p === 32) {
            await era.printAndWait('');
          } else if (p === 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await era.printAndWait('');

          if (p === 1) {
            await k12_com_kojo['com-87-7']({ SELF: sc() });
          } else if (p === 2) {
            await k12_com_kojo['com-87-8']({ SELF: sc() });
          } else if (p === 4) {
            await k12_com_kojo['com-87-9']({ SELF: sc() });
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k12_com_kojo['com-87-10']({ SELF: sc() });
            } else {
              await k12_com_kojo['com-87-11']({ SELF: sc() });
            }
          } else if (p === 16) {
            await k12_com_kojo['com-87-12']();
          } else if (p === 32) {
            await era.printAndWait('');
          } else if (p === 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).cflag.get(7) & p) {
          await era.printAndWait('');

          if (p === 1) {
            await era.printAndWait('');
          } else if (p === 2) {
            await era.printAndWait('');
          } else if (p === 4) {
            await era.printAndWait('');
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (p === 16) {
            await era.printAndWait('');
          } else if (p === 32) {
            await era.printAndWait('');
          } else if (p === 64) {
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
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p === 1) {
            await k12_com_kojo['com-87-13']({ SELF: sc() });
          } else if (p === 2) {
            await k12_com_kojo['com-87-14']({ SELF: sc() });
          } else if (p === 4) {
            await k12_com_kojo['com-87-15']({ SELF: sc() });
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k12_com_kojo['com-87-16']({ SELF: sc() });
            } else {
              await k12_com_kojo['com-87-17']({ SELF: sc() });
            }
          } else if (p === 16) {
            await k12_com_kojo['com-87-18']();
          } else if (p === 32) {
            await era.printAndWait('');
          } else if (p === 64) {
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
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p === 1) {
            await k12_com_kojo['com-87-19']({ SELF: sc() });
          } else if (p === 2) {
            await k12_com_kojo['com-87-20']({ SELF: sc() });
          } else if (p === 4) {
            await k12_com_kojo['com-87-21']({ SELF: sc() });
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k12_com_kojo['com-87-22']({ SELF: sc() });
            } else {
              await k12_com_kojo['com-87-23']({ SELF: sc() });
            }
          } else if (p === 16) {
            await k12_com_kojo['com-87-24']();
          } else if (p === 32) {
            await era.printAndWait('');
          } else if (p === 64) {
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
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p === 1) {
            await era.printAndWait('');
          } else if (p === 2) {
            await era.printAndWait('');
          } else if (p === 4) {
            await era.printAndWait('');
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (p === 16) {
            await era.printAndWait('');
          } else if (p === 32) {
            await era.printAndWait('');
          } else if (p === 64) {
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
const kojo_message_com_12 = async (rand) =>
  new KojoK12(12).kojo_message_com(rand);

// 模块装载即登记口上类（这是本模块唯一的启动副作用：分发按键查工厂
// 事件接线在 kojo-system.js 一处完成。
register_kojo(12, KojoK12);

// self_kojo_k12：事件口上（self_kojo family）。TFLAG:13 事件
// 类型分档：1 调教后自慰 / 2 百合PLAY / 3 朝口交 / 4 调教后性交 / 5 夜袭
// 6 成熟出售（SELL_MATURO_K0，接通）/ 9-10 妊娠发觉前段 / 11 妊娠发觉
// 12 生产 / 999-998 育儿室·亲离。q 为自慰妄想对象（kojo-system.self_kojo 传）。
// 空 PRINTFORMW 台词槽未填写，保持空输出。
async function self_kojo_k12(ctx, rand) {
  const target = era_flag.target;
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  void rand;

  if (kojo_event.first_kiss_event === 1) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k12_self_kojo['self-1']();
    } else if (ctx.q === 1) {
      await k12_self_kojo['self-2']({ SELF: sc() });
    } else if (ctx.q === 2) {
      await k12_self_kojo['self-3']({ SELF: sc() });
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k12_self_kojo['self-4']();
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k12_self_kojo['self-5']();
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k12_self_kojo['self-6']();
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k12_self_kojo['self-7']();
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
      await k12_self_kojo['self-8']({ SELF: sc() });
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k12_self_kojo['self-9']();
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k12_self_kojo['self-10']({ SELF: sc() });
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k12_self_kojo['self-11']();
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
      await k12_self_kojo['self-12']({ SELF: sc() });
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
    await k12_self_kojo['self-13']();
    await era.printAndWait('');
    await k12_self_kojo['self-14']();
  }

  if (kojo_event.first_kiss_event === 10) {
    await k12_self_kojo['self-15']();
    await era.printAndWait('');
    await k12_self_kojo['self-16']();
  }

  if (kojo_event.first_kiss_event === 11) {
    if (EraChara.get(target).cflag.get(271) >= 1) {
      return 0;
    }

    if (EraChara.get(target).talent.get(9) === 1) {
      await era.printAndWait('');
      await k12_self_kojo['self-17']();
    } else if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).cflag.get(102) === 1
    ) {
      await k12_self_kojo['self-18']();
    } else if (
      EraChara.get(target).talent.get(136) &&
      EraChara.get(target).cflag.get(102) === 5
    ) {
      await k12_self_kojo['self-19']();
    } else {
      await k12_self_kojo['self-20']();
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

// dungeon_ryouzyoku_k12：迷宫凌辱前口上（ryouzyoku family）。处女/非处女 × 性格素质分档（冷漠/低姿态/刚强/胆怯等），含 A敏感/口交经验追加句。
async function dungeon_ryouzyoku_k12() {
  const target = era_flag.target;
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  if (EraChara.get(target).talent.get(0) === 1) {
    await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-8']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-4']();

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']();
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-3']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-5']({ SELF: sc() });
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-6']();
    } else {
      await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-7']();
    }
  } else {
    await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-16']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-9']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-12']();

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-10']();
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-11']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-13']({ SELF: sc() });
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-14']();
    } else {
      await k12_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-15']();
    }
  }

  return 0;
}

// dungeon_ryouzyoku_after_k12：迷宫凌辱后口上。处女/非处女 × EXP 经验分档感想。
async function dungeon_ryouzyoku_after_k12() {
  const target = era_flag.target;
  if (EraChara.get(target).talent.get(0) === 1) {
    await k12_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k12_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']();

      return 0;
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k12_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k12_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k12_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']();
    }
  } else {
    await k12_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-11']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k12_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']();

      return 0;
    }

    if (EraChara.get(target).exp.get(0) > 20) {
      await k12_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']();
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k12_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k12_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k12_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-10']();
    }
  }

  return 0;
}

// dungeon_victory_k12：迷宫胜利口上（victory family）。
async function dungeon_victory_k12(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = ctx.target;
  const a = ctx.target; // A（迷宫胜利时目标角色，K10 dungeon_victory_k10 同款）
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  await k12_dungeon_victory_kojo['dungeon-victory-11']({ SELF: sc() });

  if (
    EraChara.get(target).talent.get(21) === 1 ||
    EraChara.get(target).talent.get(22) === 1
  ) {
    await k12_dungeon_victory_kojo['dungeon-victory-1']();

    return 0;
  } else if (
    EraChara.get(target).talent.get(11) === 1 ||
    EraChara.get(target).talent.get(12) === 1 ||
    EraChara.get(target).talent.get(15) === 1 ||
    EraChara.get(target).talent.get(30) === 1 ||
    EraChara.get(target).talent.get(34) === 1
  ) {
    if (rand_n(3) === 0) {
      await k12_dungeon_victory_kojo['dungeon-victory-2']();
    } else if (rand_n(2) === 0) {
      await k12_dungeon_victory_kojo['dungeon-victory-3']({ SELF: sc() });
    } else {
      await k12_dungeon_victory_kojo['dungeon-victory-4']();
    }
  } else if (
    EraChara.get(target).talent.get(10) === 1 ||
    EraChara.get(target).talent.get(26) === 1
  ) {
    await k12_dungeon_victory_kojo['dungeon-victory-5']();

    return 0;
  } else {
    if (rand_n(3) === 0) {
      await k12_dungeon_victory_kojo['dungeon-victory-6']({ SELF: sc() });
    } else if (rand_n(2) === 0) {
      await k12_dungeon_victory_kojo['dungeon-victory-7']();
    } else {
      await k12_dungeon_victory_kojo['dungeon-victory-8']({ SELF: sc() });
    }
  }

  if (
    (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) < 50 ||
    (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
  ) {
    await k12_dungeon_victory_kojo['dungeon-victory-9']();
  } else {
    await k12_dungeon_victory_kojo['dungeon-victory-10']();
  }

  return 0;
}

// dungeon_attack_k12：迷宫袭击口上（attack family）。
async function dungeon_attack_k12(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = ctx.target;
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  if (EraChara.get(target).cflag.get(1) === 2) {
    // CFLAG:1 角色状态（2 = 侵攻中）

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k12_dungeon_attack_kojo['dungeon-attack-1']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k12_dungeon_attack_kojo['dungeon-attack-2']();
      } else if (rand_n(2) === 0) {
        await k12_dungeon_attack_kojo['dungeon-attack-3']();
      } else {
        await k12_dungeon_attack_kojo['dungeon-attack-4']({ SELF: sc() });
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k12_dungeon_attack_kojo['dungeon-attack-5']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k12_dungeon_attack_kojo['dungeon-attack-6']();
      } else if (rand_n(2) === 0) {
        await k12_dungeon_attack_kojo['dungeon-attack-7']({ SELF: sc() });
      } else {
        await k12_dungeon_attack_kojo['dungeon-attack-8']({ SELF: sc() });
      }
    }
  } else {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k12_dungeon_attack_kojo['dungeon-attack-9']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k12_dungeon_attack_kojo['dungeon-attack-10']();
      } else if (rand_n(2) === 0) {
        await k12_dungeon_attack_kojo['dungeon-attack-11']();
      } else {
        await k12_dungeon_attack_kojo['dungeon-attack-12']({ SELF: sc() });
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k12_dungeon_attack_kojo['dungeon-attack-13']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k12_dungeon_attack_kojo['dungeon-attack-14']();
      } else if (rand_n(2) === 0) {
        await k12_dungeon_attack_kojo['dungeon-attack-15']({ SELF: sc() });
      } else {
        await k12_dungeon_attack_kojo['dungeon-attack-16']();
      }
    }
  }

  return 0;
}

// exucution_koujo_k12：处刑口上。
async function exucution_koujo_k12(event_no) {
  const target = era_flag.target;
  const sc = (x = target) => self_call(x); // %SELF_CALL(...)%
  if (event_no === 4) {
    await k12_execution_kojo['execution-1']({ SELF: sc() });
  } else if (event_no === 5) {
    await k12_execution_kojo['execution-2']();
  } else if (event_no === 6) {
    await k12_execution_kojo['execution-3']();
  } else if (event_no === 7) {
    await era.printAndWait('');
  }
}

// museum_koujo_k12：博物馆口上（展品编号分档）。
async function museum_koujo_k12(event_no) {
  if (event_no === 0) {
    await k12_museum_kojo['museum-1']();
  } else if (event_no === 1) {
    await k12_museum_kojo['museum-2']();
  } else if (event_no === 2) {
    await k12_museum_kojo['museum-3']();
  } else if (event_no === 3) {
    await k12_museum_kojo['museum-4']();
  } else if (event_no === 4) {
    await k12_museum_kojo['museum-5']();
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

// banishment_koujo_k12：流放口上（处分号）。
async function banishment_koujo_k12(event_no) {
  const target = era_flag.target;
  const sc = (x = target) => self_call(x); // %SELF_CALL(...)%
  if (event_no === 0) {
    await k12_banishment_kojo['banishment-1']({ SELF: sc() });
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

// public_exucution_koujo_k12：公开处刑口上（处分号）。
async function public_exucution_koujo_k12(event_no) {
  if (event_no === 0) {
    await k12_public_execution_kojo['public-execution-1']();
  } else if (event_no === 1) {
    await k12_public_execution_kojo['public-execution-2']();
  } else if (event_no === 2) {
    await era.printAndWait('');
  }
}

// grotesque_koujo_k12：猎奇处刑口上（处分方式）。
async function grotesque_koujo_k12(event_no) {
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

// enterenemy_koujo_k12：遭遇敌人口上。
async function enterenemy_koujo_k12(ctx, rand) {
  void rand;
  const target = ctx.target;
  const a = ctx.target; // A（目标角色）
  const sc = (x = target) => self_call(x); // %SELF_CALL(...)%
  if (
    EraChara.get(a).talent.get(21) === 1 ||
    EraChara.get(a).talent.get(22) === 1
  ) {
    await k12_enterenemy_kojo['enterenemy-1']({ SELF: sc(a) });
  } else if (
    EraChara.get(a).talent.get(11) === 1 ||
    EraChara.get(a).talent.get(12) === 1 ||
    EraChara.get(a).talent.get(15) === 1 ||
    EraChara.get(a).talent.get(30) === 1 ||
    EraChara.get(a).talent.get(34) === 1
  ) {
    await k12_enterenemy_kojo['enterenemy-2']({ SELF: sc(a) });
  } else if (
    EraChara.get(a).talent.get(10) === 1 ||
    EraChara.get(a).talent.get(26) === 1
  ) {
    await k12_enterenemy_kojo['enterenemy-3']();
  } else {
    await k12_enterenemy_kojo['enterenemy-4']({ SELF: sc(a) });
  }
}

// gohoubi_request_koujo_k12：请求褒美口上。
async function gohoubi_request_koujo_k12(cid) {
  const target = cid;
  const a = cid; // A（目标角色）
  const sc = (x = target) => self_call(x); // %SELF_CALL(...)%
  if (EraChara.get(a).cflag.get(504) === 0) {
    await k12_gohoubi_request_kojo['gohoubi-request-1']({
      TARGET_A: chara_name(a),
    });
  } else if (
    EraChara.get(a).cflag.get(504) === 1 ||
    EraChara.get(a).cflag.get(504) === 2 ||
    EraChara.get(a).cflag.get(504) === 3
  ) {
    // 同一行输出：无后缀 PRINTFORM/PRINT 连续
    // 不换行，末行 PRINTFORMW 才收行。兽名三档的条件提到
    // 语句外当取值、文本留在输出语句里（一条输出语句对应一整行台词）
    const beast_word =
      EraChara.get(a).cflag.get(504) === 1
        ? '狗'
        : EraChara.get(a).cflag.get(504) === 2
          ? '猪'
          : '马';
    await era.printAndWait(
      `${chara_name(a)}提出了与` + beast_word + `交尾的要求`,
    );
    await k12_gohoubi_request_kojo['gohoubi-request-2']();
  } else if (EraChara.get(a).cflag.get(504) === 4) {
    await k12_gohoubi_request_kojo['gohoubi-request-3']({
      TARGET_A: chara_name(a),
    });
  } else if (EraChara.get(a).cflag.get(504) === 5) {
    await k12_gohoubi_request_kojo['gohoubi-request-4']({
      TARGET_A: chara_name(a),
    });
  } else if (EraChara.get(a).cflag.get(504) === 6) {
    await k12_gohoubi_request_kojo['gohoubi-request-5']({
      TARGET_A: chara_name(a),
    });
  } else if (EraChara.get(a).cflag.get(504) === 7) {
    await k12_gohoubi_request_kojo['gohoubi-request-6']({
      TARGET_A: chara_name(a),
    });
  } else if (EraChara.get(a).cflag.get(504) === 8) {
    await k12_gohoubi_request_kojo['gohoubi-request-7']({
      TARGET_A: chara_name(a),
    });
  } else if (EraChara.get(a).cflag.get(504) === 9) {
    await k12_gohoubi_request_kojo['gohoubi-request-8']({
      TARGET_A: chara_name(a),
      SELF: sc(a),
    });
  }
}

// gohoubi_after_koujo_k12：奖赏结算后口上（choice 参数分档，TFLAG:18 改经 choice 参数传递——kojo-dungeon-after.js 头注结论）。
async function gohoubi_after_koujo_k12(cid, choice) {
  const target = cid;
  const a = cid; // 源 A（目标角色经 cid 传入）
  const sc = (x = target) => self_call(x); // %SELF_CALL(A)%
  if (choice === 0) {
    await k12_gohoubi_after_kojo['gohoubi-after-1']();
    return 0;
  } else if (choice === 1) {
    await k12_gohoubi_after_kojo['gohoubi-after-2']({ SELF: sc(a) });
    return 0;
  } else if (choice === 2) {
    if (EraChara.get(a).cflag.get(504) === 0) {
      await k12_gohoubi_after_kojo['gohoubi-after-3']();
    } else if (EraChara.get(a).cflag.get(504) === 1) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k12_gohoubi_after_kojo['gohoubi-after-4']();
      } else {
        await k12_gohoubi_after_kojo['gohoubi-after-5']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 2) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k12_gohoubi_after_kojo['gohoubi-after-6']();
      } else {
        await k12_gohoubi_after_kojo['gohoubi-after-7']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 3) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k12_gohoubi_after_kojo['gohoubi-after-8']();
      } else {
        await k12_gohoubi_after_kojo['gohoubi-after-9']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 4) {
      await k12_gohoubi_after_kojo['gohoubi-after-10']();
    } else if (EraChara.get(a).cflag.get(504) === 5) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k12_gohoubi_after_kojo['gohoubi-after-11']();
      } else {
        await k12_gohoubi_after_kojo['gohoubi-after-12']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 6) {
      await k12_gohoubi_after_kojo['gohoubi-after-13']();
    } else if (EraChara.get(a).cflag.get(504) === 7) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k12_gohoubi_after_kojo['gohoubi-after-14']();
      } else {
        await k12_gohoubi_after_kojo['gohoubi-after-15']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 8) {
      await k12_gohoubi_after_kojo['gohoubi-after-16']();
    } else if (EraChara.get(a).cflag.get(504) === 9) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k12_gohoubi_after_kojo['gohoubi-after-17']();
      } else {
        await k12_gohoubi_after_kojo['gohoubi-after-18']();
      }
    }
  }
}

// osioki_koujo_k12：惩罚结算后口上（choice 参数分档，同 gohoubi_after 结论）。
async function osioki_koujo_k12(cid, choice) {
  const target = cid;
  const a = cid; // 源 A（目标角色经 cid 传入）
  const sc = (x = target) => self_call(x); // %SELF_CALL(A)%
  if (choice === 0) {
    await k12_osioki_kojo['osioki-1']();
  } else if (choice === 1) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k12_osioki_kojo['osioki-2']();
    } else {
      await k12_osioki_kojo['osioki-3']();
    }
  } else if (choice === 2) {
    if (EraChara.get(a).abl.get(17) >= 4) {
      await k12_osioki_kojo['osioki-4']();
    } else {
      await k12_osioki_kojo['osioki-5']();
    }
  } else if (choice === 3) {
    if (EraChara.get(a).abl.get(17) >= 6) {
      await k12_osioki_kojo['osioki-6']({ SELF: sc(a) });
    } else {
      await k12_osioki_kojo['osioki-7']();
    }
  } else if (choice === 4) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k12_osioki_kojo['osioki-8']();
    } else {
      await k12_osioki_kojo['osioki-9']();
    }
  } else if (choice === 5) {
    if (
      EraChara.get(a).talent.get(88) === 1 ||
      EraChara.get(a).talent.get(76) === 1
    ) {
      await k12_osioki_kojo['osioki-10']({ SELF: sc(a) });
    } else {
      await k12_osioki_kojo['osioki-11']({ SELF: sc(a) });
    }
  } else if (choice === 6) {
    k12_osioki_kojo['osioki-12']();
  } else if (choice === 7) {
    k12_osioki_kojo['osioki-13']();
  } else if (choice === 8) {
    await k12_osioki_kojo['osioki-14']();
  } else if (choice === 9) {
    await era.printAndWait('');
  }
}

/**
 * gobi_koujo_k12：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 12 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k12(arg0, rand) {
  return gobi_text(12, arg0, rand);
}

// colosseum_kojo_12：死斗场专用口上（TEQUIP:55 时由头部检查岔来）。
// 本地函数不进 family 分发（同 dog_kojo_12）。
async function colosseum_kojo_12(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  void rand_n;
  if (era_flag.selectcom === 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k12_colosseum_kojo['colosseum-1']();
      } else {
        await k12_colosseum_kojo['colosseum-2']();
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k12_colosseum_kojo['colosseum-3']({ SELF: sc() });
      } else {
        await k12_colosseum_kojo['colosseum-4']({ SELF: sc() });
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
      // tflag:400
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
      // tflag:400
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

// ntr_koujo_k12：NTR 事件口上（ntr_koujo_family）。P = NTR 事件
// 类型（1 处女献出 / 2 肛门 / 3 家畜 / 4 授精 / 5+ 绝顶等），记位 CFLAG:650-657。
async function ntr_koujo_k12(rand, P) {
  void rand;
  const target = era_flag.target;
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  P = P ?? 0;
  if (EraChara.get(target).cflag.get(650) === 0) {
    EraChara.get(target).cflag.set(650, 1);
  }

  if (P === 1) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k12_ntr_kojo['ntr-1']({ SELF: sc() });
    } else {
      await k12_ntr_kojo['ntr-2']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(651, 1);
  } else if (P === 2) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k12_ntr_kojo['ntr-3']({ SELF: sc() });
    } else {
      await k12_ntr_kojo['ntr-4']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(652, 1);
  } else if (P === 3) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k12_ntr_kojo['ntr-5']({ SELF: sc() });
    } else {
      await k12_ntr_kojo['ntr-6']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(653, 1);
  } else if (P === 4) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k12_ntr_kojo['ntr-7']({ SELF: sc() });
    } else {
      await k12_ntr_kojo['ntr-8']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(654, 1);
  } else if (P === 5) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k12_ntr_kojo['ntr-9']();
    } else {
      await k12_ntr_kojo['ntr-10']();
    }
    EraChara.get(target).cflag.set(655, 1);
  } else if (P === 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k12_ntr_kojo['ntr-11']();
    } else {
      await k12_ntr_kojo['ntr-12']();
    }
    EraChara.get(target).cflag.set(656, 1);
  } else if (P === 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k12_ntr_kojo['ntr-13']();
    } else {
      await k12_ntr_kojo['ntr-14']();
    }
    EraChara.get(target).cflag.set(657, 1);
  } else if (P === 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k12_ntr_kojo['ntr-15']({ SELF: sc() });
    } else {
      await k12_ntr_kojo['ntr-16']();
    }
  }

  return 0;
}

// benki_koujo_k12：肉便器行动口上（benki_koujo_family）。A = 目标角色
// （era_flag.target）。FLAG:62 行动类型 0-12 档 × 常识改写（FLAG:63==1）/淫乱/爱慕
// 侍奉Lv5/それ以外 五选一。CALL BENKI_PLAYER_NAME 输出玩家称呼——真身
// ere/system/train/benki.js 的 benki_player_name 返回字符串，调用点自行 print
// （K3 同款延迟 require）。
async function benki_koujo_k12(rand) {
  void rand;
  const target = era_flag.target;
  const a = era_flag.target; // A（肉便器行动对象）
  const target_name = chara_name(a);
  const sc = (x = target) => self_call(x); // %SELF_CALL(A)%
  const benki_player_name = () => benki_mod.benki_player_name();
  if (era_flag.benki_behavior === 0) {
    if (era_flag.benki_common_sense === 1) {
      await k12_benki_kojo['benki-1']({ SELF: sc(a) });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await k12_benki_kojo['benki-2']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k12_benki_kojo['benki-3']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k12_benki_kojo['benki-4']();
    } else {
      await k12_benki_kojo['benki-5']();
    }
  } else if (era_flag.benki_behavior === 1) {
    if (era_flag.benki_common_sense === 1) {
      await k12_benki_kojo['benki-6']({ SELF: sc(a) });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await k12_benki_kojo['benki-7']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k12_benki_kojo['benki-8']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k12_benki_kojo['benki-9']();
    } else {
      await k12_benki_kojo['benki-10']();
    }
  } else if (era_flag.benki_behavior === 2) {
    if (era_flag.benki_common_sense === 1) {
      await k12_benki_kojo['benki-11']({ SELF: sc(a) });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await k12_benki_kojo['benki-12']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k12_benki_kojo['benki-13']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k12_benki_kojo['benki-14']();
    } else {
      await k12_benki_kojo['benki-15']();
    }
  } else if (era_flag.benki_behavior === 3) {
    if (era_flag.benki_common_sense === 1) {
      // 前缀是 PRINTFORMW（自带换行与等待：本行到此为止），接着的 CALL
      // BENKI_PLAYER_NAME（名字）与后文落在**新的一行**——拆成两条
      // 语句按两行输出（同句式的 K0/K3 前缀是 PRINTFORM，那才是同一行）；
      // 名字 用插值接在 CALL 的位置
      await k12_benki_kojo['benki-16']({
        BENKI_PLAYER: benki_player_name(),
        SELF: sc(a),
      });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await k12_benki_kojo['benki-17']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k12_benki_kojo['benki-18']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k12_benki_kojo['benki-19']();
    } else {
      await k12_benki_kojo['benki-20']();
    }
  } else if (era_flag.benki_behavior === 4) {
    if (era_flag.benki_common_sense === 1) {
      // 同型的第二处（前缀 PRINTFORMW + CALL + 后续）；名字 插值
      await k12_benki_kojo['benki-21']({
        BENKI_PLAYER: benki_player_name(),
        SELF: sc(a),
      });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await k12_benki_kojo['benki-22']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k12_benki_kojo['benki-23']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k12_benki_kojo['benki-24']();
    } else {
      await k12_benki_kojo['benki-25']();
    }
  } else if (era_flag.benki_behavior === 5) {
    if (era_flag.benki_common_sense === 1) {
      // 同型的第三处（前缀 PRINTFORMW + CALL + 后续）；名字 插值
      await k12_benki_kojo['benki-26']({
        BENKI_PLAYER: benki_player_name(),
        SELF: sc(a),
      });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await k12_benki_kojo['benki-27']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k12_benki_kojo['benki-28']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k12_benki_kojo['benki-29']();
    } else {
      await k12_benki_kojo['benki-30']();
    }
  } else if (era_flag.benki_behavior === 6) {
    if (era_flag.benki_common_sense === 1) {
      // 同型的第四处（前缀 PRINTFORMW + CALL + 后续）；名字 插值
      await k12_benki_kojo['benki-31']({
        BENKI_PLAYER: benki_player_name(),
        SELF: sc(a),
      });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 7) {
    if (era_flag.benki_common_sense === 1) {
      await k12_benki_kojo['benki-32']();
      // IF/ELSEIF 的勇者/冒险者段与后文同属一行——PRINTFORM 不换行
      const hero_word =
        EraChara.get(a).talent.get(122) === 0
          ? '勇者'
          : EraChara.get(a).talent.get(122)
            ? '冒险者'
            : '';
      await era.printAndWait(
        hero_word +
          `${target_name}哟♪」「${sc(a)}败给了伟大的魔王大人之后…毫无抵抗地被洗脑成牝犬家畜肉便器啦♪」`,
      );
      await k12_benki_kojo['benki-33']({ SELF: sc(a) });
    } else if (EraChara.get(a).talent.get('牝犬')) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 9) {
    if (era_flag.benki_common_sense === 1) {
      await k12_benki_kojo['benki-34']();
      // IF/ELSEIF 的勇者/冒险者段与后文同属一行——PRINTFORM 不换行
      const hero_word =
        EraChara.get(a).talent.get(122) === 0
          ? '勇者'
          : EraChara.get(a).talent.get(122)
            ? '冒险者'
            : '';
      await era.printAndWait(
        hero_word +
          `${target_name}哟♪」「${sc(a)}败给了伟大的魔王大人之后…被彻头彻尾地调教并洗脑咯♪」`,
      );
      await k12_benki_kojo['benki-35']();
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 12) {
    if (era_flag.benki_common_sense === 1) {
      await k12_benki_kojo['benki-36']();
      // IF/ELSEIF 的勇者/冒险者段与后文同属一行——PRINTFORM 不换行
      const hero_word =
        EraChara.get(a).talent.get(122) === 0
          ? '勇者'
          : EraChara.get(a).talent.get(122)
            ? '冒险者'
            : '';
      await era.printAndWait(
        hero_word +
          `${target_name}哟♪」「${sc(a)}被伟大的魔王大人打败了之后…毫无抵抗的被开发了身体的每个角落啦♪」`,
      );
      await k12_benki_kojo['benki-37']({ SELF: sc(a) });
    } else if (EraChara.get(a).talent.get(76) === 1) {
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

module.exports = {
  KojoK12,
  k12_kojo2,
  kojo_message_com_12,
  kojo_message_palamcng_12,
  kojo_message_markcng_12,
  self_kojo_k12,
  dungeon_ryouzyoku_k12,
  dungeon_ryouzyoku_after_k12,
  dungeon_victory_k12,
  dungeon_attack_k12,
  exucution_koujo_k12,
  museum_koujo_k12,
  banishment_koujo_k12,
  public_exucution_koujo_k12,
  grotesque_koujo_k12,
  enterenemy_koujo_k12,
  gohoubi_request_koujo_k12,
  gohoubi_after_koujo_k12,
  osioki_koujo_k12,
  gobi_koujo_k12,
  ntr_koujo_k12,
  benki_koujo_k12,
  colosseum_kojo_12,
  dog_kojo_12,
};
