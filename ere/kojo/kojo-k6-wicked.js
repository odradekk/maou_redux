/* eslint-disable no-irregular-whitespace, no-dupe-else-if, no-unused-vars */
/**
 * @file 悪女性格口上 K6（issue #237）。
 *
 * 转译初稿 products/kojo/kojo-k6-wicked.js（#107）经逐段复核后移入。
 *
 * == 头部检查（K6 与 K2/K5 不同，逐文件不同） ==
 *
 * KojoK6.header_checks()（基类的模板方法先跑它、再进指令分支）：
 *   1. ASSI > 0 && ASSIPLAY（助手调教）→ 跳过；
 *   2. TEQUIP:45 && SELECTCOM != 45（口塞）→ 跳过；
 *   3. TFLAG:899（失神）→ 跳过；
 *   4. TALENT:9（崩坏）→ 跳过；
 *   5. TEQUIP:89（兽奸）→ **岔去本文件真身 dog_kojo_6**；
 *   6. TEQUIP:55（死斗场）→ **岔去本文件真身 colosseum_kojo_6**。
 * **无 TEQUIP:90 头部检查**（触手只在 COM 6 内部出现）。
 *
 * == 状态机（CFLAG:301～400，个位数推进） ==
 *
 * 各 SELECTCOM 分支按「初めて → 淫乱(76) → 爱慕(85) → 刻印/顺从分档 →
 * それ以外」取首个命中；FLAG:7 == 2（默认）时 CFLAG 上限被旁路、同支
 * 每次出声；FLAG:7 == 1 时逐阶段各出一次声。
 *
 * SELL_MATURO_K0 成熟出售真身已随 #338 接通。
 *
 * == 口上子类（#856） ==
 *
 * 文件末尾的 KojoK6 是口上基类（`ere/kojo/kojo-base.js`）的子类：钩子各自转交
 * 本文件的口上本体，注册进工厂后由 `run_kojo` 取实例执行。台词本体没有搬家
 * （#891/#892 迁 .kojo 时整体替换），本票只把「K6 在哪个时机说话」收成一张清单。
 *
 * == 指令口上（#862） ==
 *
 * 指令口上不再是一个按 SELECTCOM 逐段 if 的巨型函数：每个指令一个
 * `com_<编号>` 方法，由工厂的 `run_select_com` 按训练指令枚举
 * （`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND`）反查；共用读取面沿用
 * `bind_ctx(rand)`。模块导出的 `kojo_message_com_6` 是薄壳，走基类模板方法
 * （头部检查 → 指令方法）。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const era_item = require('#/era-utils/era-item');
const { piercing_state } = require('#/system/train/piercing-state');
const { sell_maturo_k0 } = require('#/system/stronghold/sell-maturo-k0');
const era_flag = require('#/era-utils/era-flag');
const { KojoBase } = require('#/kojo/kojo-base');
const { register_kojo, run_select_com } = require('#/kojo/kojo-factory');
const { heart, self_call, self_call_first } = require('#/kojo/kojo-text');
const { gobi_text } = require('#/data/gobi-koujo-const');
const kojo_event = require('#/utils/self-kojo-event');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { PALAMLV } = require('#/data/palam-level-const');
const k6_event_train_kojo = require('#/kojo/kojo-k6-wicked/event-train.kojo');
const k6_event_end_kojo = require('#/kojo/kojo-k6-wicked/event-end.kojo');
const k6_dog_kojo = require('#/kojo/kojo-k6-wicked/dog.kojo');
const k6_palamcng_kojo = require('#/kojo/kojo-k6-wicked/palamcng.kojo');
const k6_markcng_kojo = require('#/kojo/kojo-k6-wicked/markcng.kojo');
const k6_self_kojo = require('#/kojo/kojo-k6-wicked/self.kojo');
const k6_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k6-wicked/dungeon-ryouzyoku.kojo');
const k6_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k6-wicked/dungeon-ryouzyoku-after.kojo');
const k6_benki_kojo = require('#/kojo/kojo-k6-wicked/benki.kojo');
const k6_dungeon_victory_kojo = require('#/kojo/kojo-k6-wicked/dungeon-victory.kojo');
const k6_dungeon_attack_kojo = require('#/kojo/kojo-k6-wicked/dungeon-attack.kojo');
const k6_colosseum_kojo = require('#/kojo/kojo-k6-wicked/colosseum.kojo');
const k6_ntr_kojo = require('#/kojo/kojo-k6-wicked/ntr.kojo');
const k6_execution_kojo = require('#/kojo/kojo-k6-wicked/execution.kojo');
const k6_museum_kojo = require('#/kojo/kojo-k6-wicked/museum.kojo');
const k6_banishment_kojo = require('#/kojo/kojo-k6-wicked/banishment.kojo');
const k6_public_execution_kojo = require('#/kojo/kojo-k6-wicked/public-execution.kojo');
const k6_enterenemy_kojo = require('#/kojo/kojo-k6-wicked/enterenemy.kojo');
const k6_gohoubi_request_kojo = require('#/kojo/kojo-k6-wicked/gohoubi-request.kojo');
const k6_gohoubi_after_kojo = require('#/kojo/kojo-k6-wicked/gohoubi-after.kojo');
const k6_osioki_kojo = require('#/kojo/kojo-k6-wicked/osioki.kojo');
const k6_com_kojo = require('#/kojo/kojo-k6-wicked/com.kojo');

/**
 * 口上函数共用的读取面：随机源、当前角色名、自称、开发套件访问器。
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

async function eventtrain_k6(rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand);
  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  if (EraChara.get(target).cflag.get(201) === 0) {
    await k6_event_train_kojo['event-train-1']();

    if (EraChara.get(target).talent.get(314) === 1) {
      await k6_event_train_kojo['event-train-2']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 2) {
      await k6_event_train_kojo['event-train-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 3) {
      await k6_event_train_kojo['event-train-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 4) {
      await k6_event_train_kojo['event-train-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 5) {
      await k6_event_train_kojo['event-train-6']({
        TARGET: target_name,
        SELF: sc(),
      });
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 6) {
      await k6_event_train_kojo['event-train-7']({ TARGET: target_name });
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 9) {
      await k6_event_train_kojo['event-train-8']({
        TARGET: target_name,
        SELF: sc(),
        PLAYER: player_name,
      });
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);

      // CFLAG:370  = 1（变量语义：CFLAG 族，370）
      EraChara.get(target).cflag.set(370, 1);
    } else if (EraChara.get(target).talent.get(314) === 10) {
      await k6_event_train_kojo['event-train-9']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 11) {
      await k6_event_train_kojo['event-train-10']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);
    } else {
      if (rand_n(10) === 0) {
        await k6_event_train_kojo['event-train-11']({ SELF: sc() });
      } else {
        await k6_event_train_kojo['event-train-12']();
      }
      await k6_event_train_kojo['event-train-13']({ TARGET: target_name });
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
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
    await k6_event_train_kojo['event-train-14']({
      TARGET: target_name,
      PLAYER: player_name,
    });

    // CFLAG:370  = 2（变量语义：CFLAG 族，370）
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
      await k6_event_train_kojo['event-train-15']({
        TARGET: target_name,
        SELF: sc(),
      });

      // CFLAG:650  = 0（变量语义：CFLAG 族，650）
      EraChara.get(target).cflag.set(650, 0);
    } else {
      await k6_event_train_kojo['event-train-16']({ TARGET: target_name });

      // CFLAG:650  = 0（变量语义：CFLAG 族，650）
      EraChara.get(target).cflag.set(650, 0);
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) === 1
  ) {
    await k6_event_train_kojo['event-train-17']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    // CFLAG:201  = 2（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) === 2
  ) {
    await k6_event_train_kojo['event-train-18']({
      TARGET: target_name,
      SELF: sc(),
      PLAYER: player_name,
    });
    // CFLAG:201  = 3（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    await k6_event_train_kojo['event-train-19']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    // CFLAG:201  = 4（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).talent.get(314) !== 9
  ) {
    await k6_event_train_kojo['event-train-20']({
      TARGET: target_name,
      SELF: sc(),
    });
    // CFLAG:201  = 5（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 1
  ) {
    await k6_event_train_kojo['event-train-21']();

    if (EraChara.get(target).cflag.get(370) === 1) {
      await k6_event_train_kojo['event-train-22']({ TARGET: target_name });

      if (EraChara.get(target).talent.get(0) === 1) {
        await k6_event_train_kojo['event-train-23']({
          TARGET: target_name,
          SELF: sc(),
        });
      }
      await k6_event_train_kojo['event-train-24']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:201  = 6（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      await k6_event_train_kojo['event-train-25']({ TARGET: target_name });

      if (EraChara.get(target).talent.get(0) === 1) {
        await k6_event_train_kojo['event-train-26']({
          TARGET: target_name,
          SELF: sc(),
        });
      }
      await k6_event_train_kojo['event-train-27']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:201  = 6（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else {
      await k6_event_train_kojo['event-train-28']({
        TARGET: target_name,
        SELF: sc(),
        PLAYER: player_name,
      });

      if (EraChara.get(target).talent.get(0) === 0) {
        await k6_event_train_kojo['event-train-29']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      }
      // CFLAG:201  = 6（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    }
  } else if (
    EraChara.get(target).cflag.get(201) < 7 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(314) !== 9
  ) {
    await k6_event_train_kojo['event-train-30']({
      TARGET: target_name,
      SELF: sc(),
    });
    // CFLAG:201  = 7（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 7);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).cflag.get(201) < 8 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k6_event_train_kojo['event-train-31']();

    if (EraChara.get(target).cflag.get(370) === 1) {
      await k6_event_train_kojo['event-train-32']({
        TARGET: target_name,
        SELF: sc(),
        PLAYER: player_name,
      });

      if (EraChara.get(target).talent.get(0) === 1) {
        await k6_event_train_kojo['event-train-33']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      }
      // CFLAG:201  = 8（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      await k6_event_train_kojo['event-train-34']({
        TARGET: target_name,
        SELF: sc(),
        PLAYER: player_name,
      });

      if (EraChara.get(target).talent.get(0) === 1) {
        await k6_event_train_kojo['event-train-35']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      }
      // CFLAG:201  = 8（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else {
      await k6_event_train_kojo['event-train-36']({
        TARGET: target_name,
        PLAYER: player_name,
      });

      if (EraChara.get(target).talent.get(0) === 1) {
        await k6_event_train_kojo['event-train-37']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:201  = 8（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    }
  } else if (
    EraChara.get(target).talent.get(9) === 1 &&
    EraChara.get(target).cflag.get(201) < 9
  ) {
    await k6_event_train_kojo['event-train-38']({ TARGET: target_name });
    // CFLAG:201  = 9（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 9);
    return 1;
  } else if (era_flag.assi < 0) {
    await k6_kojo2(rand_n); // CALL K6_KOJO2
  } else if (assi === 17) {
    await k6_event_train_kojo['event-train-39']();
    if (EraChara.get(assi).talent.get(165)) {
      if (EraChara.get(target).cflag.get(202) === 0) {
        if (EraChara.get(target).talent.get(9) === 1) {
          era.setColor('#ffccff'); // SETCOLOR 255,204,255
          await k6_event_train_kojo['event-train-40']();
          era.setColor(''); // RESETCOLOR
          await k6_event_train_kojo['event-train-41']({
            TARGET: target_name,
            ASSISTANT: assi_name,
          });
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).cflag.get(201) >= 5
        ) {
          await k6_event_train_kojo['event-train-42']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
            ASSISTANT: assi_name,
          });
          era.setColor('#ffccff'); // SETCOLOR 255,204,255
          await k6_event_train_kojo['event-train-43']();
          era.setColor(''); // RESETCOLOR
          await k6_event_train_kojo['event-train-44']({ TARGET: target_name });
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).cflag.get(201) >= 7
        ) {
          await k6_event_train_kojo['event-train-45']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
            ASSISTANT: assi_name,
          });
          if (
            EraChara.get(assi).talent.get(85) === 1 ||
            EraChara.get(assi).talent.get(76) === 1
          ) {
            era.setColor('#ffccff'); // SETCOLOR 255,204,255
            await k6_event_train_kojo['event-train-46']();
            era.setColor(''); // RESETCOLOR
            await k6_event_train_kojo['event-train-47']({
              TARGET: target_name,
              ASSISTANT: assi_name,
            });
          } else {
            era.setColor('#ffccff'); // SETCOLOR 255,204,255
            await k6_event_train_kojo['event-train-48']();
            era.setColor(''); // RESETCOLOR
            await k6_event_train_kojo['event-train-49']({
              TARGET: target_name,
              ASSISTANT: assi_name,
            });
          }
        } else {
          await k6_event_train_kojo['event-train-50']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
            ASSISTANT: assi_name,
          });
          era.setColor('#ffccff'); // SETCOLOR 255,204,255
          await k6_event_train_kojo['event-train-51']();
          era.setColor(''); // RESETCOLOR
        }
        // CFLAG:202  = 1（变量语义：CFLAG 族，202）
        EraChara.get(target).cflag.set(202, 1);
        return 1;
      } else if (
        EraChara.get(target).cflag.get(202) === 1 &&
        era_flag.kojo_switch === 2
      ) {
        if (EraChara.get(target).talent.get(9) === 1) {
          era.setColor('#ffccff'); // SETCOLOR 255,204,255
          await k6_event_train_kojo['event-train-52']();
          era.setColor(''); // RESETCOLOR
          await k6_event_train_kojo['event-train-53']({
            TARGET: target_name,
            ASSISTANT: assi_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_event_train_kojo['event-train-54']({
            TARGET: target_name,
            SELF: sc(),
            ASSISTANT: assi_name,
          });
          era.setColor('#ffccff'); // SETCOLOR 255,204,255
          await k6_event_train_kojo['event-train-55']();
          era.setColor(''); // RESETCOLOR
          await k6_event_train_kojo['event-train-56']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            ASSISTANT: assi_name,
          });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k6_event_train_kojo['event-train-57']({
            TARGET: target_name,
            SELF: sc(),
            ASSISTANT: assi_name,
          });
          era.setColor('#ffccff'); // SETCOLOR 255,204,255
          await k6_event_train_kojo['event-train-58']();
          era.setColor(''); // RESETCOLOR
          await k6_event_train_kojo['event-train-59']({
            TARGET: target_name,
            ASSISTANT: assi_name,
          });
          era.setColor('#ffccff'); // SETCOLOR 255,204,255
          await k6_event_train_kojo['event-train-60']();
          era.setColor(''); // RESETCOLOR
          await k6_event_train_kojo['event-train-61']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            PLAYER: player_name,
            ASSISTANT: assi_name,
          });
        } else {
          await k6_event_train_kojo['event-train-62']({
            TARGET: target_name,
            ASSISTANT: assi_name,
          });
          era.setColor('#ffccff'); // SETCOLOR 255,204,255
          await k6_event_train_kojo['event-train-63']();
          era.setColor(''); // RESETCOLOR
          await k6_event_train_kojo['event-train-64']({
            TARGET: target_name,
            ASSISTANT: assi_name,
          });
        }
        return 1;
      }
    }
  } else {
    await k6_kojo2(rand_n); // CALL K6_KOJO2
  }
}

// k6_kojo2

async function k6_kojo2(rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand);

  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    await k6_event_train_kojo['repeat-1']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    era_flag.kojo_switch === 2
  ) {
    if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).mark.get(3) === 3 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      await k6_event_train_kojo['repeat-2']({ TARGET: target_name });
    } else {
      await k6_event_train_kojo['repeat-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 0 &&
    era_flag.kojo_switch === 2
  ) {
    await k6_event_train_kojo['repeat-4']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k6_event_train_kojo['repeat-5']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    era_flag.kojo_switch === 2
  ) {
    await k6_event_train_kojo['repeat-6']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0 &&
    era_flag.kojo_switch === 2
  ) {
    await k6_event_train_kojo['repeat-7']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k6_event_train_kojo['repeat-8']();

    if (rand_n(3) === 0) {
      await k6_event_train_kojo['repeat-9']({ TARGET: target_name });
    } else if (rand_n(2) === 0) {
      await k6_event_train_kojo['repeat-10']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else {
      await k6_event_train_kojo['repeat-11']({
        TARGET: target_name,
        SELF: sc(),
      });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k6_event_train_kojo['repeat-12']();

    if (rand_n(3) === 0) {
      await k6_event_train_kojo['repeat-13']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else if (rand_n(2) === 0) {
      await k6_event_train_kojo['repeat-14']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else {
      await k6_event_train_kojo['repeat-15']({
        TARGET: target_name,
        SELF: sc(),
      });
    }
    return 1;
  }
  return 0;
}

// eventend_k6：EVENTEND NORMAL 档

async function eventend_k6(rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand);
  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  if (EraChara.get(target).base.get(0) <= 0) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) === 1) {
    await k6_event_end_kojo['event-end-1']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    EraChara.get(target).mark.get(2) === 0 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k6_event_end_kojo['event-end-2']();
    if (EraChara.get(target).base.get(0) <= 500) {
      await k6_event_end_kojo['event-end-3']({ TARGET: target_name });
    }
    await k6_event_end_kojo['event-end-4']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k6_event_end_kojo['event-end-5']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k6_event_end_kojo['event-end-6']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k6_event_end_kojo['event-end-7']();
    if (EraChara.get(target).base.get(0) <= 500) {
      await k6_event_end_kojo['event-end-8']({ TARGET: target_name });
    }
    await k6_event_end_kojo['event-end-9']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).mark.get(3) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k6_event_end_kojo['event-end-10']();
    if (EraChara.get(target).base.get(0) <= 500) {
      await k6_event_end_kojo['event-end-11']({ TARGET: target_name });
    }
    await k6_event_end_kojo['event-end-12']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    await k6_event_end_kojo['event-end-13']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    await k6_event_end_kojo['event-end-14']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    await k6_event_end_kojo['event-end-15']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    await k6_event_end_kojo['event-end-16']({ TARGET: target_name });
    return 1;
  }
  return 0;
}

// dog_kojo_6

async function dog_kojo_6(rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand);

  if (era_flag.selectcom === 0) {
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k6_dog_kojo['dog-1']();
      } else {
        await k6_dog_kojo['dog-2']();
      }
      // CFLAG:301  = 1（变量语义：CFLAG 族，301）
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-3']();
        // CFLAG:301  = 7（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-4']();
        // CFLAG:301  = 6（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-5']();
        // CFLAG:301  = 5（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-6']();
        // CFLAG:301  = 4（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-7']();
        // CFLAG:301  = 3（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-8']();
        // CFLAG:301  = 2（变量语义：CFLAG 族，301）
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
      // CFLAG:302  = 1（变量语义：CFLAG 族，302）
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-9']();
        // CFLAG:302  = 6（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-10']();
        // CFLAG:302  = 5（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-11']();
        // CFLAG:302  = 4（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-12']();
        // CFLAG:302  = 3（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_dog_kojo['dog-13']();
        // CFLAG:302  = 2（变量语义：CFLAG 族，302）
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
      // CFLAG:TARGET:306  = 1（变量语义：CFLAG 族，TARGET:306）
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 6（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 5（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 4（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 3（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 2（变量语义：CFLAG 族，306）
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
        await k6_dog_kojo['dog-14']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k6_dog_kojo['dog-15']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k6_dog_kojo['dog-16']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_dog_kojo['dog-17']();
      } else {
        await era.printAndWait('');
      }
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-18']();
        // CFLAG:307  = 6（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-19']();
        // CFLAG:307  = 5（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-20']();
        // CFLAG:307  = 4（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-21']();
        // CFLAG:307  = 3（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_dog_kojo['dog-22']();
        // CFLAG:307  = 2（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 9) {
    if (EraChara.get(target).cflag.get(310) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k6_dog_kojo['dog-23']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k6_dog_kojo['dog-24']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_dog_kojo['dog-25']();
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:310  = 1（变量语义：CFLAG 族，TARGET:310）
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-26']();
        // CFLAG:310  = 6（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-27']();
        // CFLAG:310  = 5（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-28']();
        // CFLAG:310  = 4（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-29']();
        // CFLAG:310  = 3（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_dog_kojo['dog-30']();
        // CFLAG:310  = 2（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 21) {
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k6_dog_kojo['dog-31']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k6_dog_kojo['dog-32']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_dog_kojo['dog-33']();
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k6_dog_kojo['dog-34']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k6_dog_kojo['dog-35']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_dog_kojo['dog-36']();
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:322  = 1（变量语义：CFLAG 族，322）
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_dog_kojo['dog-37']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k6_dog_kojo['dog-38']({ TARGET: target_name });
        } else {
          await k6_dog_kojo['dog-39']({ TARGET: target_name, SELF: sc() });
        }
        // CFLAG:322  = 7（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await era.printAndWait('');
        } else if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:322  = 6（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await era.printAndWait('');
        } else if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:322  = 5（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:322  = 4（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:322  = 3（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');

        // CFLAG:322  = 2（变量语义：CFLAG 族，322）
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
      // CFLAG:TARGET:328  = 1（变量语义：CFLAG 族，TARGET:328）
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_dog_kojo['dog-40']();
        } else {
          await k6_dog_kojo['dog-41']({ SELF: sc() });
        }
        // CFLAG:328  = 7（变量语义：CFLAG 族，328）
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
        // CFLAG:328  = 6（变量语义：CFLAG 族，328）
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
        // CFLAG:328  = 5（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 4（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 3（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 2（变量语义：CFLAG 族，328）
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
      // CFLAG:TARGET:331  = 1（变量语义：CFLAG 族，TARGET:331）
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_dog_kojo['dog-42']();
        } else {
          await k6_dog_kojo['dog-43']();
        }
        // CFLAG:331  = 7（变量语义：CFLAG 族，331）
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
        // CFLAG:331  = 6（变量语义：CFLAG 族，331）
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
        // CFLAG:331  = 5（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 4（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 3（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 2（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 31) {
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k6_dog_kojo['dog-44']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k6_dog_kojo['dog-45']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_dog_kojo['dog-46']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k6_dog_kojo['dog-47']();
      } else {
        await k6_dog_kojo['dog-48']();
      }
      // CFLAG:TARGET:332  = 1（变量语义：CFLAG 族，TARGET:332）
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-49']();
        // CFLAG:332  = 8（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 8);
      } else if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-50']();
        // CFLAG:332  = 7（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-51']();
        // CFLAG:332  = 6（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-52']();
        // CFLAG:332  = 5（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-53']();
        // CFLAG:332  = 4（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-54']();
        // CFLAG:332  = 3（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_dog_kojo['dog-55']();
        // CFLAG:332  = 2（变量语义：CFLAG 族，332）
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
      // CFLAG:TARGET:335  = 1（变量语义：CFLAG 族，TARGET:335）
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
        // CFLAG:335  = 7（变量语义：CFLAG 族，335）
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
        // CFLAG:335  = 6（变量语义：CFLAG 族，335）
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
        // CFLAG:335  = 5（变量语义：CFLAG 族，335）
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
        // CFLAG:335  = 4（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        // CFLAG:335  = 3（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:335  = 2（变量语义：CFLAG 族，335）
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
      // CFLAG:TARGET:338  = 1（变量语义：CFLAG 族，TARGET:338）
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_dog_kojo['dog-56']();
        // CFLAG:338  = 6（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 5（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.print('');
        // CFLAG:338  = 4（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 3（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 2（变量语义：CFLAG 族，338）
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
      // CFLAG:TARGET:344  = 1（变量语义：CFLAG 族，TARGET:344）
      EraChara.get(target).cflag.set(344, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(344) <= 9 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 10（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 10);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 9（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 8（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(344) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 7（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 6（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 5（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(344) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 4（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 3（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 3);
      } else if (
        EraChara.get(target).cflag.get(344) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 2（变量语义：CFLAG 族，TARGET:344）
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
      // CFLAG:380  = 4（变量语义：CFLAG 族，380）
      EraChara.get(target).cflag.set(380, 4);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(380) < 3 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      // CFLAG:380  = 3（变量语义：CFLAG 族，380）
      EraChara.get(target).cflag.set(380, 3);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(380) < 2 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      // CFLAG:380  = 2（变量语义：CFLAG 族，380）
      EraChara.get(target).cflag.set(380, 2);
    } else if (
      EraChara.get(target).cflag.get(380) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await era.printAndWait('');
      // CFLAG:380  = 1（变量语义：CFLAG 族，380）
      EraChara.get(target).cflag.set(380, 1);
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).cflag.get(357) === 0) {
      if (EraChara.get(target).tequip.get(53)) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k6_dog_kojo['dog-57']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:357  = 1（变量语义：CFLAG 族，357）
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53)) {
        if (
          EraChara.get(target).talent.get(136) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_dog_kojo['dog-58']({ TARGET: target_name, SELF: sc() });

          if (EraChara.get(target).abl.get(39) >= 6) {
            await k6_dog_kojo['dog-59']();
          }

          if (EraChara.get(target).talent.get(317) === 4) {
            await k6_dog_kojo['dog-60']();
          }
          await k6_dog_kojo['dog-61']({ SELF: sc() });
          // CFLAG:357  = 5（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 5);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 4（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 3（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 2（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 2);
        }
      }
      return 0;
    }
  }

  return 0;
}

// kojo_message_palamcng_6

async function kojo_message_palamcng_6(rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand);
  let P = 0;
  let A = 0;

  if (era_flag.assi > 0 && era_flag.assiplay) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) === 1) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(55)) {
    return 0;
  }

  if (era_tflag.get(899)) {
    return 0;
  }

  P = EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3); // PALAM:3 + UP:3
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(221) === 0) {
    if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).talent.get(76) === 1
    ) {
      if (era_flag.selectcom === 50) {
        await k6_palamcng_kojo['palamcng-1']({ TARGET: target_name });
      } else {
        await k6_palamcng_kojo['palamcng-2']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
        });
      }
    } else {
      if (era_flag.selectcom === 50) {
        await k6_palamcng_kojo['palamcng-3']({ TARGET: target_name });
      } else {
        await k6_palamcng_kojo['palamcng-4']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
        });
      }
    }
    // CFLAG:TARGET:221  = 1（变量语义：CFLAG 族，TARGET:221）
    EraChara.get(target).cflag.set(221, 1);
  }

  P = EraChara.get(target).param.get(5) + EraChara.get(target).delta.get(5); // PALAM:5 + UP:5
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(222) === 0) {
    if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).talent.get(76) === 1
    ) {
      if (era_flag.selectcom === 51) {
        await era.print('');
        await k6_palamcng_kojo['palamcng-5']({
          TARGET: target_name,
          SELF: sc(),
        });
      } else {
        await era.print('');
        await k6_palamcng_kojo['palamcng-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      if (era_flag.selectcom === 51) {
        await era.print('');
        await k6_palamcng_kojo['palamcng-7']({ TARGET: target_name });
      } else {
        await era.print('');
        await k6_palamcng_kojo['palamcng-8']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
        });
      }
    }
    // CFLAG:222  = 1（变量语义：CFLAG 族，222）
    EraChara.get(target).cflag.set(222, 1);
  }

  P = EraChara.get(target).param.get(8) + EraChara.get(target).delta.get(8); // PALAM:8 + UP:8
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(223) === 0) {
    if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).talent.get(76) === 1
    ) {
      await era.print('');
      await k6_palamcng_kojo['palamcng-9']({ TARGET: target_name });
    } else {
      await era.print('');
      await k6_palamcng_kojo['palamcng-10']({ TARGET: target_name });
    }
    // CFLAG:223  = 1（变量语义：CFLAG 族，223）
    EraChara.get(target).cflag.set(223, 1);
  }

  P = EraChara.get(target).param.get(10) + EraChara.get(target).delta.get(10); // PALAM:10 + UP:10
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(224) === 0) {
    if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).talent.get(76) === 1
    ) {
      await era.print('');
      await k6_palamcng_kojo['palamcng-11']({ TARGET: target_name });
    } else {
      await era.print('');
      await k6_palamcng_kojo['palamcng-12']({ TARGET: target_name });
    }
    // CFLAG:224  = 1（变量语义：CFLAG 族，224）
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    EraChara.get(target).nowex.get(0) > 0 &&
    EraChara.get(target).cflag.get(225) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k6_palamcng_kojo['palamcng-13']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else {
      await k6_palamcng_kojo['palamcng-14']({ TARGET: target_name });

      if (
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0
      ) {
        await k6_palamcng_kojo['palamcng-15']();
      }
    }
    // CFLAG:225  = 1（变量语义：CFLAG 族，225）
    EraChara.get(target).cflag.set(225, 1);
  }

  if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k6_palamcng_kojo['palamcng-16']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k6_palamcng_kojo['palamcng-17']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else if (
      EraChara.get(target).mark.get(3) === 3 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      await k6_palamcng_kojo['palamcng-18']({ TARGET: target_name });
    } else {
      await k6_palamcng_kojo['palamcng-19']({ TARGET: target_name });
    }
    // CFLAG:TARGET:226  = 1（变量语义：CFLAG 族，TARGET:226）
    EraChara.get(target).cflag.set(226, 1);
  }

  if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k6_palamcng_kojo['palamcng-20']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k6_palamcng_kojo['palamcng-21']({ TARGET: target_name });
    } else if (
      EraChara.get(target).mark.get(3) === 3 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      await k6_palamcng_kojo['palamcng-22']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else {
      await k6_palamcng_kojo['palamcng-23']({ TARGET: target_name });
    }
    // CFLAG:227  = 1（变量语义：CFLAG 族，227）
    EraChara.get(target).cflag.set(227, 1);
  }

  if (
    EraChara.get(target).nowex.get(3) > 0 &&
    EraChara.get(target).cflag.get(228) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k6_palamcng_kojo['palamcng-24']({ TARGET: target_name });
    } else {
      await k6_palamcng_kojo['palamcng-25']({ TARGET: target_name });

      if (
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0
      ) {
        await k6_palamcng_kojo['palamcng-26']();
      }
    }
    // CFLAG:TARGET:228  = 1（变量语义：CFLAG 族，TARGET:228）
    EraChara.get(target).cflag.set(228, 1);
  }

  A = EraChara.get(target).delta.get(11) + EraChara.get(target).delta.get(12); // UP:11 + UP:12
  if (era_tflag.get(3) === 1 && EraChara.get(target).cflag.get(229) === 0) {
    if (era_tflag.get(20) === 1) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (A < 500 || era_tflag.get(150) === 1)
      ) {
        await k6_palamcng_kojo['palamcng-27']({
          TARGET: target_name,
          SELF: sc(),
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (A < 500 || era_tflag.get(150) === 1)
      ) {
        await k6_palamcng_kojo['palamcng-28']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
          PLAYER: player_name,
        });
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0
      ) {
        await k6_palamcng_kojo['palamcng-29']({ TARGET: target_name });
      } else {
        await k6_palamcng_kojo['palamcng-30']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_palamcng_kojo['palamcng-31']({
          TARGET: target_name,
          SELF: sc(),
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_palamcng_kojo['palamcng-32']({ TARGET: target_name });
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0
      ) {
        await k6_palamcng_kojo['palamcng-33']({ TARGET: target_name });
      } else {
        await k6_palamcng_kojo['palamcng-34']({ TARGET: target_name });
      }
    }
    // CFLAG:TARGET:229  = 1（变量语义：CFLAG 族，TARGET:229）
    EraChara.get(target).cflag.set(229, 1);
  }
}

// kojo_message_markcng_6

async function kojo_message_markcng_6(rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand);

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) === 1) {
    return 0;
  }

  if (era_tflag.get(22) === 3 && EraChara.get(target).cflag.get(297) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k6_markcng_kojo['markcng-1']({ TARGET: target_name });
    } else {
      await k6_markcng_kojo['markcng-2']({ TARGET: target_name, SELF: sc() });
    }
    // CFLAG:297  = 1（变量语义：CFLAG 族，297）
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) === 3 && EraChara.get(target).cflag.get(298) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k6_markcng_kojo['markcng-3']({
        TARGET: target_name,
        SELF: sc(),
        SELF_FIRST: scf(),
      });
    } else {
      await k6_markcng_kojo['markcng-4']({ TARGET: target_name });
    }
    // CFLAG:298  = 1（变量语义：CFLAG 族，298）
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) === 3 && EraChara.get(target).cflag.get(299) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k6_markcng_kojo['markcng-5']({ TARGET: target_name });
    } else {
      await k6_markcng_kojo['markcng-6']({ TARGET: target_name });
    }
    // CFLAG:299  = 1（变量语义：CFLAG 族，299）
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) === 3 && EraChara.get(target).cflag.get(300) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k6_markcng_kojo['markcng-7']({ TARGET: target_name, SELF: sc() });
    } else {
      await k6_markcng_kojo['markcng-8']({ TARGET: target_name });
    }
    // CFLAG:300  = 1（变量语义：CFLAG 族，300）
    EraChara.get(target).cflag.set(300, 1);
  }
}

// self_kojo_k6

async function self_kojo_k6(ctx, rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand);
  const Q = ctx.q;
  const S = ctx.s;
  const cstr2 = EraChara.get(target).cstr.get(2);

  if (kojo_event.first_kiss_event === 1) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k6_self_kojo['self-1']({ TARGET: target_name });
    } else if (Q === 1) {
      await k6_self_kojo['self-2']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else if (Q === 2) {
      await k6_self_kojo['self-3']({ TARGET: target_name });
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_self_kojo['self-4']({
          TARGET: target_name,
          MASTER: master_name,
        });
        // CFLAG:261  = 4（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_self_kojo['self-5']({ TARGET: target_name });
        // CFLAG:261  = 3（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_self_kojo['self-6']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
        });
        // CFLAG:261  = 2（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_self_kojo['self-7']({ TARGET: target_name, SELF: sc() });
        // CFLAG:261  = 1（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 1);
      }
    }
  }

  if (kojo_event.first_kiss_event === 2) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k6_self_kojo['self-8']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(262) < 5 || era_flag.kojo_switch === 2)
    ) {
      await k6_self_kojo['self-9']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 5（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 5);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(262) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k6_self_kojo['self-10']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // 同一行输出：无后缀 PRINTFORM 不换行，末行
      // PRINTFORMW 才收行；ELSE 支是同一行的另一支，前缀提到语句外共用（#621）
      const lily_front_6516 = `${assi_name}苦笑着和${target_name}以女人间特有的方式纠缠在一起，`;
      if (era_flag.time === 0) {
        await k6_self_kojo['self-11']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else {
        await era.printAndWait(lily_front_6516 + `直到夜幕渐深………`);
      }
      // CFLAG:262  = 4（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 4);
    } else if (
      EraChara.get(target).abl.get(33) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k6_self_kojo['self-12']();
      // 同型（ELSE 支）
      const lily_front_6526 = `尝到百合滋味的${target_name}嬉笑着和${assi_name}纠缠着，`;
      if (era_flag.time === 0) {
        await k6_self_kojo['self-13']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else {
        await era.printAndWait(lily_front_6526 + `直到夜幕渐深………`);
      }
      // CFLAG:262  = 3（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 3);
    } else if (
      EraChara.get(target).abl.get(22) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k6_self_kojo['self-14']({
        TARGET: target_name,
        SELF: sc(),
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 2（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 2);
    } else if (
      EraChara.get(target).cflag.get(262) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k6_self_kojo['self-15']({
        TARGET: target_name,
        SELF: sc(),
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 1（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 1);
    }
  }

  if (kojo_event.first_kiss_event === 3) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k6_self_kojo['self-16']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k6_self_kojo['self-17']({
        TARGET: target_name,
        SELF: sc(),
        MASTER: master_name,
      });
      // CFLAG:263  = 3（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k6_self_kojo['self-18']({ TARGET: target_name, SELF: sc() });
      // CFLAG:263  = 3（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k6_self_kojo['self-19']({ TARGET: target_name });
      // CFLAG:263  = 2（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k6_self_kojo['self-20']({ TARGET: target_name });
      // CFLAG:263  = 1（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 1);
    }
  }

  if (kojo_event.first_kiss_event === 4) {
    if (
      EraChara.get(target).talent.get(9) === 1 &&
      (EraChara.get(target).cflag.get(264) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k6_self_kojo['self-21']({ TARGET: target_name });
      // CFLAG:264  = 3（变量语义：CFLAG 族，264）
      EraChara.get(target).cflag.set(264, 3);
    } else if (
      EraChara.get(target).abl.get(2) >= 4 &&
      (EraChara.get(target).cflag.get(264) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k6_self_kojo['self-22']({
        TARGET: target_name,
        SELF: sc(),
        PLAYER: player_name,
      });
      if (S >= 3) {
        await era.printAndWait(`${target_name}在${S}回中出后满足了………`);
      }
      // CFLAG:264  = 2（变量语义：CFLAG 族，264）
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k6_self_kojo['self-23']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:264  = 1（变量语义：CFLAG 族，264）
      EraChara.get(target).cflag.set(264, 1);
    }
  }

  if (kojo_event.first_kiss_event === 5) {
    if (
      EraChara.get(target).talent.get(9) === 1 &&
      (EraChara.get(target).cflag.get(265) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k6_self_kojo['self-24']({
        TARGET: target_name,
        MASTER: master_name,
      });
      // CFLAG:265  = 2（变量语义：CFLAG 族，265）
      EraChara.get(target).cflag.set(265, 2);
    } else if (
      EraChara.get(target).cflag.get(265) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k6_self_kojo['self-25']({
        TARGET: target_name,
        SELF: sc(),
        MASTER: master_name,
      });
      // CFLAG:265  = 1（变量语义：CFLAG 族，265）
      EraChara.get(target).cflag.set(265, 1);
    }
  }

  if (kojo_event.first_kiss_event === 6) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k6_self_kojo['self-26']({ SELF: sc(), MASTER: master_name });
    } else if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).mark.get(3) < 3
    ) {
      await k6_self_kojo['self-27']({ TARGET: target_name });
    } else if (EraChara.get(target).mark.get(3) === 3) {
      await k6_self_kojo['self-28']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(76)) {
      await k6_self_kojo['self-29']({ TARGET: target_name, SELF: sc() });
    } else {
      await k6_self_kojo['self-30']({ TARGET: target_name, SELF: sc() });
    }
    await era.print('');
    if (EraChara.get(target).talent.get(122) !== 1) {
      await sell_maturo_k0(target, {
        rand,
        price: ctx.sale_price || undefined,
      }); // CALL SELL_MATURO_K0
    }
  }

  if (kojo_event.first_kiss_event === 11) {
    if (EraChara.get(target).cflag.get(271) === 0) {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k6_self_kojo['self-31']({ TARGET: target_name, SELF: sc() });
      } else if (EraChara.get(target).cflag.get(102) === 1) {
        if (EraChara.get(target).talent.get(85)) {
          await k6_self_kojo['self-32']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(76)) {
          await k6_self_kojo['self-33']({ TARGET: target_name });
        } else {
          await k6_self_kojo['self-34']({ TARGET: target_name, SELF: sc() });
        }
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k6_self_kojo['self-35']({ TARGET: target_name, CSTR2: cstr2 });
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k6_self_kojo['self-36']({ TARGET: target_name, CSTR2: cstr2 });
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k6_self_kojo['self-37']();
        } else {
          await k6_self_kojo['self-38']({ TARGET: target_name, SELF: sc() });
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k6_self_kojo['self-39']({ SELF: sc() });
      } else {
        await k6_self_kojo['self-40']({ SELF: sc() });
      }
      // CFLAG:271  = 1（变量语义：CFLAG 族，271）
      EraChara.get(target).cflag.set(271, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k6_self_kojo['self-41']({ TARGET: target_name, SELF: sc() });
      } else if (EraChara.get(target).cflag.get(102) === 1) {
        if (EraChara.get(target).talent.get(85)) {
          await k6_self_kojo['self-42']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(76)) {
          await k6_self_kojo['self-43']({ TARGET: target_name });
        } else {
          await k6_self_kojo['self-44']({ TARGET: target_name, SELF: sc() });
        }
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k6_self_kojo['self-45']({ TARGET: target_name, CSTR2: cstr2 });
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k6_self_kojo['self-46']({ TARGET: target_name, CSTR2: cstr2 });
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k6_self_kojo['self-47']();
        } else {
          await k6_self_kojo['self-48']({ TARGET: target_name, SELF: sc() });
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k6_self_kojo['self-49']({ SELF: sc() });
      } else {
        await k6_self_kojo['self-50']({ SELF: sc() });
      }
      // CFLAG:271  = 1（变量语义：CFLAG 族，271）
      EraChara.get(target).cflag.set(271, 1);
    }
  }

  if (kojo_event.first_kiss_event === 12) {
    if (EraChara.get(target).cflag.get(272) === 0) {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k6_self_kojo['self-51']({ TARGET: target_name, SELF: sc() });
      } else if (EraChara.get(target).cflag.get(102) === 1) {
        if (EraChara.get(target).talent.get(85)) {
          await k6_self_kojo['self-52']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(76)) {
          await k6_self_kojo['self-53']({ TARGET: target_name });
        } else {
          await k6_self_kojo['self-54']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k6_self_kojo['self-55']({ TARGET: target_name, CSTR2: cstr2 });
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k6_self_kojo['self-56']({ TARGET: target_name, CSTR2: cstr2 });
      } else if (EraChara.get(target).cflag.get(102) === 4) {
        await k6_self_kojo['self-57']();
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k6_self_kojo['self-58']({ SELF: sc() });
        } else {
          await k6_self_kojo['self-59']({ SELF: sc() });
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k6_self_kojo['self-60']({ SELF: sc() });
      } else {
        await k6_self_kojo['self-61']({ TARGET: target_name });
      }
      // CFLAG:272  = 1（变量语义：CFLAG 族，272）
      EraChara.get(target).cflag.set(272, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k6_self_kojo['self-62']({ TARGET: target_name, SELF: sc() });
      } else if (EraChara.get(target).cflag.get(102) === 1) {
        if (EraChara.get(target).talent.get(85)) {
          await k6_self_kojo['self-63']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(76)) {
          await k6_self_kojo['self-64']({ TARGET: target_name });
        } else {
          await k6_self_kojo['self-65']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k6_self_kojo['self-66']({ TARGET: target_name, CSTR2: cstr2 });
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k6_self_kojo['self-67']({ TARGET: target_name, CSTR2: cstr2 });
      } else if (EraChara.get(target).cflag.get(102) === 4) {
        await k6_self_kojo['self-68']();
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k6_self_kojo['self-69']({ SELF: sc() });
        } else {
          await k6_self_kojo['self-70']({ SELF: sc() });
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k6_self_kojo['self-71']({ SELF: sc() });
      } else {
        await k6_self_kojo['self-72']({ TARGET: target_name });
      }
      // CFLAG:272  = 1（变量语义：CFLAG 族，272）
      EraChara.get(target).cflag.set(272, 1);
    }
  }

  if (kojo_event.first_kiss_event === 13) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      if (EraChara.get(target).talent.get(153)) {
        await k6_self_kojo['self-73']({ TARGET: target_name, SELF: sc() });
      } else if (EraChara.get(target).talent.get(154)) {
        await k6_self_kojo['self-74']({ TARGET: target_name, SELF: sc() });
      }
    }
    // CFLAG:273  = 1（变量语义：CFLAG 族，273）
    EraChara.get(target).cflag.set(273, 1);
  }

  if (kojo_event.first_kiss_event === 14) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      await k6_self_kojo['self-75']();
    }
    // CFLAG:274  = 1（变量语义：CFLAG 族，274）
    EraChara.get(target).cflag.set(274, 1);
  }

  if (kojo_event.first_kiss_event === 999) {
    if (EraChara.get(target).talent.get(85)) {
      await k6_self_kojo['self-76']();
    } else {
      await k6_self_kojo['self-77']();
    }
  }

  if (kojo_event.first_kiss_event === 998) {
    if (EraChara.get(target).talent.get(85)) {
      await k6_self_kojo['self-78']();
    } else {
      await k6_self_kojo['self-79']();
    }
  }

  // TFLAG:13  = 0（变量语义：TFLAG 族，13）
  kojo_event.first_kiss_event = 0;

  return 0;
}

// dungeon_ryouzyoku_k6

async function dungeon_ryouzyoku_k6(rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand);

  if (EraChara.get(target).talent.get(0) === 1) {
    await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1']({ SELF: sc() });

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-3']();

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-4']();
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-5']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-6']();
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-7']();
    } else {
      await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-8']();
    }
  } else {
    await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-9']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-10']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-11']({ SELF: sc() });

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-12']();
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-13']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-14']();
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-15']();
    } else {
      await k6_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-16']();
    }
  }

  return 0;
}

// dungeon_ryouzyoku_after_k6

async function dungeon_ryouzyoku_after_k6(rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand);

  if (EraChara.get(target).talent.get(0) === 1) {
    await k6_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k6_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']();

      return 0;
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k6_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k6_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k6_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']();
    }
  } else {
    await k6_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k6_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']();

      return 0;
    }

    if (EraChara.get(target).exp.get(0) > 20) {
      await k6_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']();
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k6_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k6_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-10']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k6_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-11']();
    }
  }

  return 0;
}

// benki_koujo_k6

async function benki_koujo_k6(rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand);
  const a = target;

  if (era_flag.benki_behavior === 0) {
    if (era_flag.benki_common_sense === 1) {
      await k6_benki_kojo['benki-1']({ SELF: sc() });
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k6_benki_kojo['benki-2']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k6_benki_kojo['benki-3']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k6_benki_kojo['benki-4']();
    } else {
      await k6_benki_kojo['benki-5']();
    }
  } else if (era_flag.benki_behavior === 1) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k6_benki_kojo['benki-6']({ SELF: sc() });
    } else if (EraChara.get(a).talent.get(85)) {
      await k6_benki_kojo['benki-7']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k6_benki_kojo['benki-8']();
    } else {
      await k6_benki_kojo['benki-9']();
    }
  } else if (era_flag.benki_behavior === 2) {
    if (EraChara.get(target).talent.get(136) === 1) {
      await k6_benki_kojo['benki-10']({ SELF: sc() });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await k6_benki_kojo['benki-11']({ SELF: sc() });
    } else if (EraChara.get(a).talent.get(85)) {
      await k6_benki_kojo['benki-12']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k6_benki_kojo['benki-13']();
    } else {
      await k6_benki_kojo['benki-14']();
    }
  } else if (era_flag.benki_behavior === 3) {
    if (era_flag.benki_common_sense === 1) {
      await k6_benki_kojo['benki-15']();
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k6_benki_kojo['benki-16']({ SELF: sc() });
    } else if (EraChara.get(a).talent.get(85)) {
      await k6_benki_kojo['benki-17']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k6_benki_kojo['benki-18']();
    } else {
      await k6_benki_kojo['benki-19']();
    }
  } else if (era_flag.benki_behavior === 4) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k6_benki_kojo['benki-20']({ SELF: sc() });
    } else if (EraChara.get(a).talent.get(85)) {
      await k6_benki_kojo['benki-21']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k6_benki_kojo['benki-22']();
    } else {
      await k6_benki_kojo['benki-23']();
    }
  } else if (era_flag.benki_behavior === 5) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k6_benki_kojo['benki-24']({ SELF: sc() });
    } else if (EraChara.get(a).talent.get(85)) {
      await k6_benki_kojo['benki-25']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k6_benki_kojo['benki-26']();
    } else {
      await k6_benki_kojo['benki-27']();
    }
  } else if (era_flag.benki_behavior === 6) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k6_benki_kojo['benki-28']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k6_benki_kojo['benki-29']();
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k6_benki_kojo['benki-30']();
    } else {
      await k6_benki_kojo['benki-31']();
    }
  } else if (era_flag.benki_behavior === 7) {
    if (EraChara.get(target).talent.get(136) === 1) {
      await k6_benki_kojo['benki-32']({ TARGET: target_name, SELF: sc() });
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k6_benki_kojo['benki-33']({ SELF: sc() });
    } else if (EraChara.get(target).talent.get(85)) {
      await k6_benki_kojo['benki-34']({ SELF: sc() });
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k6_benki_kojo['benki-35']({ SELF: sc() });
    } else {
      await k6_benki_kojo['benki-36']({ SELF: sc() });
    }
  } else if (era_flag.benki_behavior === 8) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k6_benki_kojo['benki-37']({ TARGET: target_name, SELF: sc() });
    } else if (EraChara.get(target).talent.get(85)) {
      await k6_benki_kojo['benki-38']({ TARGET: target_name, SELF: sc() });
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k6_benki_kojo['benki-39']();
    } else {
      await k6_benki_kojo['benki-40']();
    }
  } else if (era_flag.benki_behavior === 9) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k6_benki_kojo['benki-41']({ TARGET: target_name, SELF: sc() });
    } else if (EraChara.get(target).talent.get(85)) {
      await k6_benki_kojo['benki-42']({ TARGET: target_name, SELF: sc() });
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k6_benki_kojo['benki-43']();
    } else {
      await k6_benki_kojo['benki-44']();
    }
  }

  return 0;
}

// dungeon_victory_k6

async function dungeon_victory_k6(ctx, rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand, ctx.target);
  const a = target;

  await k6_dungeon_victory_kojo['dungeon-victory-1']();

  if (
    EraChara.get(target).talent.get(21) === 1 ||
    EraChara.get(target).talent.get(22) === 1
  ) {
    if (rand_n(3) === 0) {
      await k6_dungeon_victory_kojo['dungeon-victory-2']();
    } else if (rand_n(2) === 0) {
      await k6_dungeon_victory_kojo['dungeon-victory-3']();
    } else {
      await k6_dungeon_victory_kojo['dungeon-victory-4']();
    }

    return 0;
  } else if (
    EraChara.get(target).talent.get(11) === 1 ||
    EraChara.get(target).talent.get(12) === 1 ||
    EraChara.get(target).talent.get(15) === 1 ||
    EraChara.get(target).talent.get(30) === 1 ||
    EraChara.get(target).talent.get(34) === 1
  ) {
    if (rand_n(4) === 0) {
      await k6_dungeon_victory_kojo['dungeon-victory-5']();
    } else if (rand_n(3) === 0) {
      await k6_dungeon_victory_kojo['dungeon-victory-6']();
    } else if (rand_n(2) === 0) {
      await k6_dungeon_victory_kojo['dungeon-victory-7']();
    } else {
      await k6_dungeon_victory_kojo['dungeon-victory-8']();
    }
  } else if (
    EraChara.get(target).talent.get(10) === 1 ||
    EraChara.get(target).talent.get(26) === 1
  ) {
    if (rand_n(4) === 0) {
      await k6_dungeon_victory_kojo['dungeon-victory-9']();
    } else if (rand_n(3) === 0) {
      await k6_dungeon_victory_kojo['dungeon-victory-10']();
    } else if (rand_n(2) === 0) {
      await k6_dungeon_victory_kojo['dungeon-victory-11']();
    } else {
      await k6_dungeon_victory_kojo['dungeon-victory-12']();
    }

    return 0;
  } else {
    if (rand_n(4) === 0) {
      await k6_dungeon_victory_kojo['dungeon-victory-13']();
    } else if (rand_n(3) === 0) {
      await k6_dungeon_victory_kojo['dungeon-victory-14']();
    } else if (rand_n(2) === 0) {
      await k6_dungeon_victory_kojo['dungeon-victory-15']();
    } else {
      await k6_dungeon_victory_kojo['dungeon-victory-16']();
    }
  }

  if (
    (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) < 50 ||
    (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
  ) {
    await k6_dungeon_victory_kojo['dungeon-victory-17']();
  } else {
    await k6_dungeon_victory_kojo['dungeon-victory-18']({ SELF: sc() });
  }

  return 0;
}

// dungeon_attack_k6

async function dungeon_attack_k6(ctx, rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand, ctx.target);

  if (EraChara.get(target).cflag.get(1) === 2) {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k6_dungeon_attack_kojo['dungeon-attack-1']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k6_dungeon_attack_kojo['dungeon-attack-2']();
      } else if (rand_n(2) === 0) {
        await k6_dungeon_attack_kojo['dungeon-attack-3']();
      } else {
        await k6_dungeon_attack_kojo['dungeon-attack-4']();
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k6_dungeon_attack_kojo['dungeon-attack-5']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k6_dungeon_attack_kojo['dungeon-attack-6']({ SELF: sc() });
      } else if (rand_n(2) === 0) {
        await k6_dungeon_attack_kojo['dungeon-attack-7']();
      } else {
        await k6_dungeon_attack_kojo['dungeon-attack-8']();
      }
    }
  } else {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k6_dungeon_attack_kojo['dungeon-attack-9']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k6_dungeon_attack_kojo['dungeon-attack-10']();
      } else if (rand_n(2) === 0) {
        await k6_dungeon_attack_kojo['dungeon-attack-11']();
      } else {
        await k6_dungeon_attack_kojo['dungeon-attack-12']();
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k6_dungeon_attack_kojo['dungeon-attack-13']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k6_dungeon_attack_kojo['dungeon-attack-14']();
      } else if (rand_n(2) === 0) {
        await k6_dungeon_attack_kojo['dungeon-attack-15']({ SELF: sc() });
      } else {
        await k6_dungeon_attack_kojo['dungeon-attack-16']();
      }
    }
  }

  return 0;
}

// colosseum_kojo_6

async function colosseum_kojo_6(rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand);

  if (era_flag.selectcom === 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await k6_colosseum_kojo['colosseum-1']({ TARGET: target_name });
    } else {
      await k6_colosseum_kojo['colosseum-2']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k6_colosseum_kojo['colosseum-3']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else {
        await k6_colosseum_kojo['colosseum-4']({ TARGET: target_name });
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k6_colosseum_kojo['colosseum-5']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else {
        await k6_colosseum_kojo['colosseum-6']({
          TARGET: target_name,
          SELF: sc(),
        });
      }
    }
    return 0;
  }

  if (era_flag.selectcom === 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k6_colosseum_kojo['colosseum-7']();
      // 同一行输出：三条无后缀 PRINTFORM/PRINT 连续不换行，末行
      // PRINTFORMW 才收行。两条 SIF（助手有阴茎 / 持假阳具）的条件提到语句外取值，
      // 片段文本留在输出语句里（#621）
      const assi_has_penis_7493 =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_dildo_7495 =
        !assi_has_penis_7493 && era_item.dildo.count === 1; // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写（#552）
      await era.printAndWait(
        `${assi_name}将` +
          (assi_has_penis_7493 ? `阴茎` : '') +
          (assi_dildo_7495 ? `假阳具` : '') +
          `塞入${target_name}的口中。她吞吐着，脸上带有几分愉悦的表情……`,
      );
    } else {
      await k6_colosseum_kojo['colosseum-8']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k6_colosseum_kojo['colosseum-9']({
        TARGET: target_name,
        SELF: sc(),
        ASSISTANT: assi_name,
      });
    } else {
      await k6_colosseum_kojo['colosseum-10']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k6_colosseum_kojo['colosseum-11']();
      // 同型（三条无后缀连写，末行 PRINTFORMW 收行；#621）
      const assi_has_penis_7526 =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_dildo_7528 =
        !assi_has_penis_7526 && era_item.dildo.count === 1; // ITEM:PBAND = 4 号假阳具（#552）
      await era.printAndWait(
        `${assi_name}边听着惨叫边用` +
          (assi_has_penis_7526 ? `阴茎` : '') +
          (assi_dildo_7528 ? `假阳具` : '') +
          `毫不留情地蹂躏着${target_name}的阴道……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k6_colosseum_kojo['colosseum-12']({ TARGET: target_name });
    } else {
      await k6_colosseum_kojo['colosseum-13']({
        TARGET: target_name,
        SELF: sc(),
        SELF_FIRST: scf(),
      });
    }
    return 0;
  }

  if (era_flag.selectcom === 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k6_colosseum_kojo['colosseum-14']();
      // 同型（三条无后缀连写，末行 PRINTFORMW 收行；#621）
      const assi_has_penis_7550 =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_dildo_7552 =
        !assi_has_penis_7550 && era_item.dildo.count === 1; // ITEM:PBAND = 4 号假阳具（#552）
      await era.printAndWait(
        `${assi_name}边听着惨叫边用` +
          (assi_has_penis_7550 ? `阴茎` : '') +
          (assi_dildo_7552 ? `假阳具` : '') +
          `蹂躏着${target_name}那鲜嫩的肛门……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k6_colosseum_kojo['colosseum-15']({ TARGET: target_name });
    } else {
      await k6_colosseum_kojo['colosseum-16']({
        TARGET: target_name,
        SELF: sc(),
        SELF_FIRST: scf(),
      });
    }
    return 0;
  }

  if (era_flag.selectcom === 51) {
    await k6_colosseum_kojo['colosseum-17']();
    return 0;
  }

  return 0;
}

// ntr_koujo_k6

async function ntr_koujo_k6(rand, P) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand);
  P = P ?? 0;

  if (EraChara.get(target).cflag.get(650) === 0) {
    // CFLAG:650  = 1（变量语义：CFLAG 族，650）
    EraChara.get(target).cflag.set(650, 1);
  }

  if (P === 1) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k6_ntr_kojo['ntr-1']({ SELF: sc() });
    } else {
      await k6_ntr_kojo['ntr-2']({ SELF: sc() });
    }
    // CFLAG:651  = 1（变量语义：CFLAG 族，651）
    EraChara.get(target).cflag.set(651, 1);
  } else if (P === 2) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k6_ntr_kojo['ntr-3']();
    } else {
      await k6_ntr_kojo['ntr-4']({ SELF: sc() });
    }
    // CFLAG:652  = 1（变量语义：CFLAG 族，652）
    EraChara.get(target).cflag.set(652, 1);
  } else if (P === 3) {
    if (EraChara.get(target).talent.get(136)) {
      await k6_ntr_kojo['ntr-5']({ SELF: sc() });
    } else if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k6_ntr_kojo['ntr-6']();
    } else {
      await k6_ntr_kojo['ntr-7']();
    }
    // CFLAG:653  = 1（变量语义：CFLAG 族，653）
    EraChara.get(target).cflag.set(653, 1);
  } else if (P === 4) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k6_ntr_kojo['ntr-8']({ SELF: sc() });
    } else {
      await k6_ntr_kojo['ntr-9']();
    }
    // CFLAG:654  = 1（变量语义：CFLAG 族，654）
    EraChara.get(target).cflag.set(654, 1);
  } else if (P === 5) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k6_ntr_kojo['ntr-10']({ SELF: sc() });
    } else {
      await k6_ntr_kojo['ntr-11']({ SELF: sc(), SELF_FIRST: scf() });
    }
    // CFLAG:655  = 1（变量语义：CFLAG 族，655）
    EraChara.get(target).cflag.set(655, 1);
  } else if (P === 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k6_ntr_kojo['ntr-12']({ SELF: sc() });
    } else {
      await k6_ntr_kojo['ntr-13']();
    }
    // CFLAG:656  = 1（变量语义：CFLAG 族，656）
    EraChara.get(target).cflag.set(656, 1);
  } else if (P === 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k6_ntr_kojo['ntr-14']({ SELF: sc() });
    } else {
      await k6_ntr_kojo['ntr-15']();
    }
    // CFLAG:657  = 1（变量语义：CFLAG 族，657）
    EraChara.get(target).cflag.set(657, 1);
  } else if (P === 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      if (EraChara.get(target).cflag.get(102) === 1) {
        await k6_ntr_kojo['ntr-16']({ SELF: sc() });
      } else {
        await k6_ntr_kojo['ntr-17']({ SELF: sc() });
      }
    } else {
      await k6_ntr_kojo['ntr-18']({ SELF: sc() });
    }
  }
  return 0;
}

// exucution_koujo_k6

async function exucution_koujo_k6(event_no) {
  const {
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx();

  if (event_no === 4) {
    await k6_execution_kojo['execution-1']();
  } else if (event_no === 5) {
    await k6_execution_kojo['execution-2']({ SELF: sc() });
  } else if (event_no === 6) {
    await k6_execution_kojo['execution-3']({ SELF: sc() });
  } else if (event_no === 7) {
    await era.printAndWait('');
  }
}

// museum_koujo_k6

async function museum_koujo_k6(event_no) {
  const {
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx();
  const a = target; // 源 %SAVESTR:A%（分发前 TARGET=A）

  if (event_no === 0) {
    await k6_museum_kojo['museum-1']({ TARGET: target_name });
  } else if (event_no === 1) {
    await k6_museum_kojo['museum-2']();
  } else if (event_no === 2) {
    await k6_museum_kojo['museum-3']();
  } else if (event_no === 3) {
    await k6_museum_kojo['museum-4']({ SELF: sc() });
  } else if (event_no === 4) {
    await k6_museum_kojo['museum-5']({ TARGET_A: chara_name(a), SELF: sc() });
  } else if (event_no === 5) {
    await k6_museum_kojo['museum-6']();
  } else if (event_no === 6) {
    await k6_museum_kojo['museum-7']();
  } else if (event_no === 7) {
    await k6_museum_kojo['museum-8']();
  } else if (event_no === 8) {
    await k6_museum_kojo['museum-9']();
  } else if (event_no === 9) {
    await k6_museum_kojo['museum-10']();
  }
}

// banishment_koujo_k6

async function banishment_koujo_k6(event_no) {
  const {
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx();

  if (event_no === 0) {
    await k6_banishment_kojo['banishment-1']({ SELF: sc() });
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

// public_exucution_koujo_k6

async function public_exucution_koujo_k6(event_no) {
  const {
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx();

  if (event_no === 0) {
    await k6_public_execution_kojo['public-execution-1']({ SELF: sc() });
  } else if (event_no === 1) {
    await k6_public_execution_kojo['public-execution-2']();
  } else if (event_no === 2) {
    await era.printAndWait('');
  }
}

// grotesque_koujo_k6

async function grotesque_koujo_k6(event_no) {
  const {
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx();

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

// enterenemy_koujo_k6

async function enterenemy_koujo_k6(ctx, rand) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(rand, ctx.target);
  const a = target;

  if (
    EraChara.get(a).talent.get(21) === 1 ||
    EraChara.get(a).talent.get(22) === 1
  ) {
    await k6_enterenemy_kojo['enterenemy-1']();
  } else if (
    EraChara.get(a).talent.get(11) === 1 ||
    EraChara.get(a).talent.get(12) === 1 ||
    EraChara.get(a).talent.get(15) === 1 ||
    EraChara.get(a).talent.get(30) === 1 ||
    EraChara.get(a).talent.get(34) === 1
  ) {
    await k6_enterenemy_kojo['enterenemy-2']();
  } else if (
    EraChara.get(a).talent.get(10) === 1 ||
    EraChara.get(a).talent.get(26) === 1
  ) {
    await k6_enterenemy_kojo['enterenemy-3']({ SELF: self_call(a) });
  } else {
    await k6_enterenemy_kojo['enterenemy-4']();
  }
}

// gohoubi_request_koujo_k6

async function gohoubi_request_koujo_k6(cid) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(undefined, cid);
  const a = cid;

  if (EraChara.get(a).cflag.get(504) === 0) {
    await k6_gohoubi_request_kojo['gohoubi-request-1']({ SELF: self_call(a) });
  } else if (
    EraChara.get(a).cflag.get(504) === 1 ||
    EraChara.get(a).cflag.get(504) === 2 ||
    EraChara.get(a).cflag.get(504) === 3
  ) {
    await k6_gohoubi_request_kojo['gohoubi-request-2']({ SELF: self_call(a) });
    // 同一行输出：三条无后缀 PRINT 互斥（狗/猪/马），
    // PRINTFORMW 收行（#621）
    const request_animal_7812 =
      EraChara.get(a).cflag.get(504) === 1
        ? `狗`
        : EraChara.get(a).cflag.get(504) === 2
          ? `猪`
          : `马`;
    await era.printAndWait(request_animal_7812 + `性交啦♪」`);
  } else if (EraChara.get(a).cflag.get(504) === 4) {
    await k6_gohoubi_request_kojo['gohoubi-request-3']();
  } else if (EraChara.get(a).cflag.get(504) === 5) {
    await k6_gohoubi_request_kojo['gohoubi-request-4']();
  } else if (EraChara.get(a).cflag.get(504) === 6) {
    await k6_gohoubi_request_kojo['gohoubi-request-5']();
  } else if (EraChara.get(a).cflag.get(504) === 7) {
    await k6_gohoubi_request_kojo['gohoubi-request-6']();
  } else if (EraChara.get(a).cflag.get(504) === 8) {
    await k6_gohoubi_request_kojo['gohoubi-request-7']({ SELF: self_call(a) });
  } else if (EraChara.get(a).cflag.get(504) === 9) {
    await k6_gohoubi_request_kojo['gohoubi-request-8']();
  }
}

// gohoubi_after_koujo_k6

async function gohoubi_after_koujo_k6(cid, choice) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(undefined, cid);
  const a = cid;

  if (choice === 0) {
    await k6_gohoubi_after_kojo['gohoubi-after-1']();
  } else if (choice === 1) {
    await k6_gohoubi_after_kojo['gohoubi-after-2']({ SELF: self_call(a) });
  } else if (choice === 2) {
    if (EraChara.get(a).cflag.get(504) === 0) {
      await k6_gohoubi_after_kojo['gohoubi-after-3']();
    } else if (EraChara.get(a).cflag.get(504) === 1) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k6_gohoubi_after_kojo['gohoubi-after-4']();
      } else {
        await k6_gohoubi_after_kojo['gohoubi-after-5']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 2) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k6_gohoubi_after_kojo['gohoubi-after-6']();
      } else {
        await k6_gohoubi_after_kojo['gohoubi-after-7']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 3) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k6_gohoubi_after_kojo['gohoubi-after-8']();
      } else {
        await k6_gohoubi_after_kojo['gohoubi-after-9']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 4) {
      await k6_gohoubi_after_kojo['gohoubi-after-10']({ SELF: self_call(a) });
    } else if (EraChara.get(a).cflag.get(504) === 5) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k6_gohoubi_after_kojo['gohoubi-after-11']();
      } else {
        await k6_gohoubi_after_kojo['gohoubi-after-12']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 6) {
      await k6_gohoubi_after_kojo['gohoubi-after-13']({ SELF: self_call(a) });
    } else if (EraChara.get(a).cflag.get(504) === 7) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k6_gohoubi_after_kojo['gohoubi-after-14']();
      } else {
        await k6_gohoubi_after_kojo['gohoubi-after-15']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 8) {
      await k6_gohoubi_after_kojo['gohoubi-after-16']();
    } else if (EraChara.get(a).cflag.get(504) === 9) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k6_gohoubi_after_kojo['gohoubi-after-17']();
      } else {
        await k6_gohoubi_after_kojo['gohoubi-after-18']();
      }
    }
  }
}

// osioski_koujo_k6

async function osioki_koujo_k6(cid, choice) {
  const {
    rand_n,
    target,
    assi,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  } = bind_ctx(undefined, cid);
  const a = cid;

  if (choice === 0) {
    await k6_osioki_kojo['osioki-1']({
      SELF: self_call(a),
      SELF_FIRST: self_call_first(a),
    });
  } else if (choice === 1) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k6_osioki_kojo['osioki-2']();
    } else {
      await k6_osioki_kojo['osioki-3']();
    }
  } else if (choice === 2) {
    if (EraChara.get(a).abl.get(17) >= 4) {
      await k6_osioki_kojo['osioki-4']();
    } else {
      await k6_osioki_kojo['osioki-5']();
    }
  } else if (choice === 3) {
    if (EraChara.get(a).abl.get(17) >= 6) {
      await k6_osioki_kojo['osioki-6']({ SELF: self_call(a) });
    } else {
      await k6_osioki_kojo['osioki-7']();
    }
  } else if (choice === 4) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k6_osioki_kojo['osioki-8']({ SELF: self_call(a) });
    } else {
      await k6_osioki_kojo['osioki-9']({ SELF: self_call(a) });
    }
  } else if (choice === 5) {
    if (
      EraChara.get(a).talent.get(88) === 1 ||
      EraChara.get(a).talent.get(76) === 1
    ) {
      await k6_osioki_kojo['osioki-10']();
    } else {
      await k6_osioki_kojo['osioki-11']();
    }
  } else if (choice === 6) {
    await k6_osioki_kojo['osioki-12']();
  } else if (choice === 7) {
    await k6_osioki_kojo['osioki-13']();
  } else if (choice === 8) {
    await k6_osioki_kojo['osioki-14']();
  } else if (choice === 9) {
    await k6_osioki_kojo['osioki-15']();
  }
}

/**
 * gobi_koujo_k6：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 6 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做（#570）。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg_0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k6(arg_0, rand) {
  return gobi_text(6, arg_0, rand);
}

/**
 * K6 悪女的口上子类（#856：与 KojoK4/K2 同款，钩子各自转交本文件的口上本体）。
 *
 * 每个钩子都是一行转交、实参原样透传：迁移前族注册的第二参就是这些本体
 * （`self_kojo_family.register(6, self_kojo_k6)` 之类），所以调用形状与台词本体
 * 一字未动。本类因此成了「K6 在哪些时机说话」的唯一清单——没有覆盖的钩子落到
 * 基类的默认实现（不输出）。
 *
 * 头部检查现在住在 `header_checks()`：K6 的检查（含兽奸 → dog_kojo_6、
 * 死斗场 → colosseum_kojo_6 两条岔路，见文件头）由基类模板方法先跑，顺序与
 * 结果与迁移前一致。
 *
 * == 指令口上为什么拆成方法（#862） ==
 *
 * 原巨型函数的指令分支按 SELECTCOM 拆成 `com_<编号>` 方法：方法里只留原来
 * `if (era_flag.selectcom === N) { ... }` 的内部语句，分派由 `select_com()`
 * 一行转交工厂的 `run_select_com`。同一编号的 TEQUIP 有/无两条链按原顺序
 * 合进同一个方法。
 */
class KojoK6 extends KojoBase {
  /**
   * 头部检查（迁移前巨型函数的前段，顺序与集合照旧）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<boolean>} true = 继续说，false = 本回合不响
   */
  async header_checks(rand) {
    const rand_n = rand ?? default_rand;
    const target = era_flag.target;
    if (era_flag.assi > 0 && era_flag.assiplay) {
      return false;
    }

    if (EraChara.get(target).tequip.get(45) && era_flag.selectcom !== 45) {
      return false;
    }

    if (era_tflag.get(899)) {
      return false;
    }

    if (EraChara.get(target).talent.get(9) === 1) {
      return false;
    }

    if (EraChara.get(target).tequip.get(89)) {
      await dog_kojo_6(rand_n); // CALL DOG_KOJO_6
      return false;
    }

    if (EraChara.get(target).tequip.get(55)) {
      await colosseum_kojo_6(rand_n); // CALL COLOSSEUM_KOJO_6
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
    return kojo_message_palamcng_6(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_6(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k6(...args);
  }

  /** 兽奸专用（由 kojo_message_com_6 的头部检查岔入） */
  async dog_kojo(...args) {
    return dog_kojo_6(...args);
  }

  /** 死斗场专用（同上） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_6(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k6(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k6(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k6(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k6(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k6(...args);
  }

  async ntr_koujo(...args) {
    return ntr_koujo_k6(...args);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k6(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k6(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k6(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k6(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k6(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k6(...args);
  }

  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k6(...args);
  }

  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k6(...args);
  }

  /** 惩罚结算后：本体沿用史拼 osioki_koujo_k6（钩子名按基类） */
  async osioski_koujo(...args) {
    return osioki_koujo_k6(...args);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k6(...args);
  }

  /**
   * EVENTTRAIN：调教开始时的口上（#859 起由工厂按性格编号分发一次，
   * 不再每个性格各注册一份处理器）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<number>} 0（调用方不读）
   */
  async event_train(rand) {
    return eventtrain_k6(rand);
  }

  /** EVENTEND：调教结束时的口上（分发同 event_train） */
  async event_end(rand) {
    return eventend_k6(rand);
  }

  // ===== 指令口上：一个 COM 一个方法（#862，由工厂按枚举反查）=====

  /** COM 0：爱抚 */
  async com_0(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k6_com_kojo['com-0-1']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-0-2']({ TARGET: target_name });
      }
      // CFLAG:301  = 1（变量语义：CFLAG 族，301）
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-0-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:301  = 6（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-0-4']({ TARGET: target_name });
        // CFLAG:301  = 5（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-0-5']({ TARGET: target_name });
        // CFLAG:301  = 4（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-0-6']({ TARGET: target_name });
        // CFLAG:301  = 3（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-0-7']({ TARGET: target_name });
        // CFLAG:301  = 2（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k6_com_kojo['com-1-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k6_com_kojo['com-1-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:302  = 1（变量语义：CFLAG 族，302）
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-1-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:302  = 5（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-1-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:302  = 4（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-1-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:302  = 3（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-1-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:302  = 2（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    let P = piercing_state.p;
    if (EraChara.get(target).cflag.get(303) === 0) {
      if (EraChara.get(target).abl.get(3) >= 3) {
        await k6_com_kojo['com-2-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k6_com_kojo['com-2-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:303  = 1（变量语义：CFLAG 族，TARGET:303）
      EraChara.get(target).cflag.set(303, 1);
      return 0;
    } else {
      P = EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3); // PALAM:3 + UP:3

      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-2-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:303  = 9（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-2-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:303  = 8（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-2-5']({ TARGET: target_name });
        // CFLAG:303  = 7（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-2-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:303  = 6（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-2-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:303  = 5（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-2-8']({ TARGET: target_name });
        // CFLAG:303  = 4（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 4);
      } else if (
        P >= PALAMLV[2] &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-2-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:303  = 3（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 3);
      } else if (
        EraChara.get(target).cflag.get(223) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-2-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:303  = 2（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 2);
      }
      return 0;
    }
  }

  /** COM 3：自慰 */
  async com_3(rand) {
    const { rand_n, target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(304) === 0) {
      await k6_com_kojo['com-3-1']();
      // CFLAG:TARGET:304  = 1（变量语义：CFLAG 族，TARGET:304）
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-3-2']({ TARGET: target_name, SELF: sc() });
        // CFLAG:304  = 9（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-3-3']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-3-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-3-5']({ TARGET: target_name });
        }
        // CFLAG:304  = 8（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-3-6']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-3-7']({ TARGET: target_name });
        }
        // CFLAG:304  = 7（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-3-8']({ TARGET: target_name, SELF: sc() });
        // CFLAG:304  = 6（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-3-9']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-3-10']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-3-11']({ TARGET: target_name, SELF: sc() });
        }
        // CFLAG:304  = 5（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-3-12']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-3-13']({ TARGET: target_name });
        }
        // CFLAG:304  = 4（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(31) >= 1 &&
        (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-3-14']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-3-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:304  = 3（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 3);
      } else if (
        EraChara.get(target).cflag.get(304) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-3-16']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-3-17']({ TARGET: target_name, SELF: sc() });
        }
        // CFLAG:304  = 2（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 2);
      }
      return 0;
    }
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { target, target_name, player_name, sc } = bind_ctx(rand);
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
            await k6_com_kojo['com-5-1']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            await k6_com_kojo['com-5-2']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          }
        } else {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k6_com_kojo['com-5-3']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k6_com_kojo['com-5-4']({ TARGET: target_name });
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
            await k6_com_kojo['com-5-5']({ TARGET: target_name, SELF: sc() });
          } else {
            await k6_com_kojo['com-5-6']({ TARGET: target_name });
          }
        } else {
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k6_com_kojo['com-5-7']({ TARGET: target_name, SELF: sc() });
          } else {
            await k6_com_kojo['com-5-8']({ TARGET: target_name });
          }
        }
      }
      // CFLAG:TARGET:306  = 1（变量语义：CFLAG 族，TARGET:306）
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
            await k6_com_kojo['com-5-9']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            await k6_com_kojo['com-5-10']({ TARGET: target_name, SELF: sc() });
          }
          // CFLAG:306  = 5（变量语义：CFLAG 族，306）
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
            await k6_com_kojo['com-5-11']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            await k6_com_kojo['com-5-12']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          }
          // CFLAG:306  = 4（变量语义：CFLAG 族，306）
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
            await k6_com_kojo['com-5-13']({ TARGET: target_name });
          } else {
            await k6_com_kojo['com-5-14']({ TARGET: target_name });
          }
          // CFLAG:306  = 3（变量语义：CFLAG 族，306）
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
            await k6_com_kojo['com-5-15']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k6_com_kojo['com-5-16']({ TARGET: target_name });
          }
          // CFLAG:306  = 2（变量语义：CFLAG 族，306）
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
            await k6_com_kojo['com-5-17']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            await k6_com_kojo['com-5-18']({ TARGET: target_name, SELF: sc() });
          }
          // CFLAG:306  = 5（变量语义：CFLAG 族，306）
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
            await k6_com_kojo['com-5-19']({ TARGET: target_name, SELF: sc() });
          } else {
            await k6_com_kojo['com-5-20']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          }
          // CFLAG:306  = 4（变量语义：CFLAG 族，306）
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
            await k6_com_kojo['com-5-21']({ TARGET: target_name, SELF: sc() });
          } else {
            await k6_com_kojo['com-5-22']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          // CFLAG:306  = 3（变量语义：CFLAG 族，306）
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
            await k6_com_kojo['com-5-23']({ TARGET: target_name });
          } else {
            await k6_com_kojo['com-5-24']({ TARGET: target_name });
          }
          // CFLAG:306  = 2（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 2);
        }
      }
      return 0;
    }
  }

  /** COM 6：接吻 */
  async com_6(rand) {
    const { target, target_name, player_name, sc, scf } = bind_ctx(rand);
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
        await k6_com_kojo['com-6-1']({ TARGET: target_name, SELF: sc() });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        era_flag.assiplay === 0 &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        await k6_com_kojo['com-6-2']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      } else {
        await k6_com_kojo['com-6-3']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
        });
      }
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-6-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-6-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k6_com_kojo['com-6-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-6-7']({ TARGET: target_name, SELF: sc() });
        // CFLAG:307  = 5（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-6-8']({ TARGET: target_name });
        // CFLAG:307  = 4（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-6-9']({ TARGET: target_name });
        // CFLAG:307  = 3（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-6-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:307  = 2（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  /** COM 7：自己扒开 */
  async com_7(rand) {
    const { target, target_name, player_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(308) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-7-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k6_com_kojo['com-7-2']();
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-7-3']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k6_com_kojo['com-7-4']();
        }
      } else {
        await k6_com_kojo['com-7-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:308  = 1（变量语义：CFLAG 族，TARGET:308）
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-7-6']({ TARGET: target_name, SELF: sc() });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k6_com_kojo['com-7-7']();
        }
        // CFLAG:306  = 5（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-7-8']({ TARGET: target_name, SELF: sc() });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k6_com_kojo['com-7-9']({ SELF: sc(), SELF_FIRST: scf() });
        }
        // CFLAG:306  = 4（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-7-10']({ TARGET: target_name });
        // CFLAG:306  = 3（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-7-11']({ TARGET: target_name });
        // CFLAG:306  = 2（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  /** COM 8：插入手指 */
  async com_8(rand) {
    const { target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(309) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-8-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-8-2']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-8-3']({ TARGET: target_name });
      }
      // CFLAG:TARGET:309  = 1（变量语义：CFLAG 族，TARGET:309）
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-8-4']({ TARGET: target_name, SELF: sc() });
        // CFLAG:309  = 6（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-8-5']({ TARGET: target_name, SELF: sc() });
        // CFLAG:309  = 5（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-8-6']({ TARGET: target_name });
        // CFLAG:309  = 4（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-8-7']({ TARGET: target_name });
        // CFLAG:309  = 3（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-8-8']({ TARGET: target_name });
        // CFLAG:309  = 2（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 2);
      }
      return 0;
    }
  }

  /** COM 9：舔肛 */
  async com_9(rand) {
    const { target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(310) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-9-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-9-2']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-9-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:310  = 1（变量语义：CFLAG 族，TARGET:310）
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-9-4']({ TARGET: target_name });
        // CFLAG:310  = 7（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-9-5']({ TARGET: target_name });
        // CFLAG:310  = 6（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 6);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-9-6']({ TARGET: target_name });
        // CFLAG:310  = 5（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-9-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:310  = 4（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-9-8']({ TARGET: target_name, SELF: sc() });
        // CFLAG:310  = 3（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-9-9']({ TARGET: target_name });
        // CFLAG:310  = 2（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  /** COM 10：振动宝石 */
  async com_10(rand) {
    const { rand_n, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(311) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-10-1']({ TARGET: target_name });
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k6_com_kojo['com-10-2']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-10-3']({ TARGET: target_name });
      }
      // CFLAG:TARGET:311  = 1（变量语义：CFLAG 族，TARGET:311）
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-10-4']({ TARGET: target_name });
        // CFLAG:311  = 5（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-10-5']({ TARGET: target_name });
        // CFLAG:311  = 4（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-10-6']({ TARGET: target_name });
        // CFLAG:311  = 3（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-10-7']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-10-8']({ TARGET: target_name });
        }
        // CFLAG:311  = 2（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 2);
      }
      return 0;
    }
  }

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { target, target_name, player_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(11)) {
      if (EraChara.get(target).cflag.get(312) === 0) {
        if (EraChara.get(target).talent.get(0) === 1) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k6_com_kojo['com-11-1']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k6_com_kojo['com-11-2']({ TARGET: target_name });
          } else {
            await k6_com_kojo['com-11-3']({ TARGET: target_name, SELF: sc() });
          }
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k6_com_kojo['com-11-4']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k6_com_kojo['com-11-5']({ TARGET: target_name });
          } else {
            await k6_com_kojo['com-11-6']({ TARGET: target_name });
          }
        }
        // CFLAG:312  = 1（变量语义：CFLAG 族，312）
        EraChara.get(target).cflag.set(312, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-11-7']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
          // CFLAG:312  = 5（变量语义：CFLAG 族，312）
          EraChara.get(target).cflag.set(312, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-11-8']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
          // CFLAG:312  = 4（变量语义：CFLAG 族，312）
          EraChara.get(target).cflag.set(312, 4);
        } else if (
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-11-9']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
          // CFLAG:312  = 3（变量语义：CFLAG 族，312）
          EraChara.get(target).cflag.set(312, 3);
        } else if (
          EraChara.get(target).cflag.get(312) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k6_com_kojo['com-11-10']({ TARGET: target_name });
          // CFLAG:312  = 2（变量语义：CFLAG 族，312）
          EraChara.get(target).cflag.set(312, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(11) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(372) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-11-11']({ TARGET: target_name });
        // CFLAG:372  = 3（变量语义：CFLAG 族，372）
        EraChara.get(target).cflag.set(372, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-11-12']({ TARGET: target_name });
        // CFLAG:372  = 2（变量语义：CFLAG 族，372）
        EraChara.get(target).cflag.set(372, 2);
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-11-13']({ TARGET: target_name });
        // CFLAG:372  = 1（变量语义：CFLAG 族，372）
        EraChara.get(target).cflag.set(372, 1);
      }
      return 0;
    }
  }

  /** COM 12：振动杖 */
  async com_12(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(313) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-12-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-12-2']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-12-3']({ TARGET: target_name });
      }
      // CFLAG:313  = 1（变量语义：CFLAG 族，313）
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-12-4']({ TARGET: target_name });
        // CFLAG:313  = 5（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-12-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:313  = 4（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-12-6']({ TARGET: target_name });
        // CFLAG:313  = 3（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-12-7']({ TARGET: target_name });
        // CFLAG:313  = 2（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 2);
      }
      return 0;
    }
  }

  /** COM 13：肛门虫 */
  async com_13(rand) {
    const { target, target_name, player_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(13)) {
      if (EraChara.get(target).cflag.get(314) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k6_com_kojo['com-13-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-13-2']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-13-3']({ TARGET: target_name });
        }
        // CFLAG:TARGET:314  = 1（变量语义：CFLAG 族，TARGET:314）
        EraChara.get(target).cflag.set(314, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-13-4']({ TARGET: target_name });
          // CFLAG:314  = 9（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-13-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:314  = 8（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-13-6']({ TARGET: target_name });
          // CFLAG:314  = 7（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 7);
        } else if (
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-13-7']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
          // CFLAG:314  = 6（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-13-8']({ TARGET: target_name });
          // CFLAG:314  = 5（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-13-9']({ TARGET: target_name });
          // CFLAG:314  = 4（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-13-10']({ TARGET: target_name });
          // CFLAG:314  = 3（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 3);
        } else if (
          EraChara.get(target).cflag.get(314) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k6_com_kojo['com-13-11']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
          // CFLAG:314  = 2（变量语义：CFLAG 族，314）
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
        await k6_com_kojo['com-13-12']();
        // CFLAG:374  = 6（变量语义：CFLAG 族，374）
        EraChara.get(target).cflag.set(374, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(374) < 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-13-13']();
        // CFLAG:374  = 5（变量语义：CFLAG 族，374）
        EraChara.get(target).cflag.set(374, 5);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-13-14']();
        // CFLAG:374  = 4（变量语义：CFLAG 族，374）
        EraChara.get(target).cflag.set(374, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-13-15']();
        // CFLAG:374  = 3（变量语义：CFLAG 族，374）
        EraChara.get(target).cflag.set(374, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-13-16']();
        // CFLAG:374  = 2（变量语义：CFLAG 族，374）
        EraChara.get(target).cflag.set(374, 2);
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-13-17']();
        // CFLAG:374  = 1（变量语义：CFLAG 族，374）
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
          await k6_com_kojo['com-14-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-14-2']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-14-3']({ TARGET: target_name });
        }
        // CFLAG:315  = 1（变量语义：CFLAG 族，315）
        EraChara.get(target).cflag.set(315, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-14-4']({ TARGET: target_name });
          // CFLAG:315  = 5（变量语义：CFLAG 族，315）
          EraChara.get(target).cflag.set(315, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-14-5']({ TARGET: target_name });
          // CFLAG:315  = 4（变量语义：CFLAG 族，315）
          EraChara.get(target).cflag.set(315, 4);
        } else if (
          EraChara.get(target).abl.get(0) >= 3 &&
          (EraChara.get(target).cflag.get(315) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-14-6']({ TARGET: target_name });
          // CFLAG:315  = 3（变量语义：CFLAG 族，315）
          EraChara.get(target).cflag.set(315, 3);
        } else if (
          EraChara.get(target).cflag.get(315) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k6_com_kojo['com-14-7']({ TARGET: target_name });
          // CFLAG:315  = 2（变量语义：CFLAG 族，315）
          EraChara.get(target).cflag.set(315, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(14) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(375) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-14-8']();
        // CFLAG:375  = 4（变量语义：CFLAG 族，375）
        EraChara.get(target).cflag.set(375, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(375) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-14-9']();
        // CFLAG:375  = 3（变量语义：CFLAG 族，375）
        EraChara.get(target).cflag.set(375, 3);
      } else if (
        EraChara.get(target).abl.get(0) >= 3 &&
        (EraChara.get(target).cflag.get(375) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-14-10']();
        // CFLAG:375  = 2（变量语义：CFLAG 族，375）
        EraChara.get(target).cflag.set(375, 2);
      } else if (
        EraChara.get(target).cflag.get(375) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-14-11']();
        // CFLAG:375  = 1（变量语义：CFLAG 族，375）
        EraChara.get(target).cflag.set(375, 1);
      }
      return 0;
    }
  }

  /** COM 15：乳头夹 */
  async com_15(rand) {
    const { target, target_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(15)) {
      if (EraChara.get(target).cflag.get(316) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k6_com_kojo['com-15-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-15-2']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-15-3']({ TARGET: target_name, SELF: sc() });
        }
        // CFLAG:316  = 1（变量语义：CFLAG 族，316）
        EraChara.get(target).cflag.set(316, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-15-4']({ TARGET: target_name, SELF: sc() });
          // CFLAG:316  = 5（变量语义：CFLAG 族，316）
          EraChara.get(target).cflag.set(316, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-15-5']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
          // CFLAG:316  = 4（变量语义：CFLAG 族，316）
          EraChara.get(target).cflag.set(316, 4);
        } else if (
          EraChara.get(target).abl.get(1) >= 3 &&
          (EraChara.get(target).cflag.get(316) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-15-6']({ TARGET: target_name });
          // CFLAG:316  = 3（变量语义：CFLAG 族，316）
          EraChara.get(target).cflag.set(316, 3);
        } else if (
          EraChara.get(target).cflag.get(316) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k6_com_kojo['com-15-7']({ TARGET: target_name });
          // CFLAG:316  = 2（变量语义：CFLAG 族，316）
          EraChara.get(target).cflag.set(316, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(15) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(376) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-15-8']();
        // CFLAG:376  = 4（变量语义：CFLAG 族，376）
        EraChara.get(target).cflag.set(376, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(376) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-15-9']({ SELF: sc() });
        // CFLAG:376  = 3（变量语义：CFLAG 族，376）
        EraChara.get(target).cflag.set(376, 3);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(376) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-15-10']({ SELF: sc() });
        // CFLAG:376  = 2（变量语义：CFLAG 族，376）
        EraChara.get(target).cflag.set(376, 2);
      } else if (
        EraChara.get(target).cflag.get(376) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-15-11']();
        // CFLAG:376  = 1（变量语义：CFLAG 族，376）
        EraChara.get(target).cflag.set(376, 1);
      }
      return 0;
    }
  }

  /** COM 16：榨乳器 */
  async com_16(rand) {
    const { target, target_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(16)) {
      if (EraChara.get(target).cflag.get(317) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k6_com_kojo['com-16-1']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-16-2']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-16-3']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
        }
        // CFLAG:317  = 1（变量语义：CFLAG 族，317）
        EraChara.get(target).cflag.set(317, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-16-4']({ TARGET: target_name, SELF: sc() });
          // CFLAG:317  = 4（变量语义：CFLAG 族，317）
          EraChara.get(target).cflag.set(317, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-16-5']({ TARGET: target_name, SELF: sc() });
          // CFLAG:317  = 3（变量语义：CFLAG 族，317）
          EraChara.get(target).cflag.set(317, 3);
        } else if (
          EraChara.get(target).cflag.get(317) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k6_com_kojo['com-16-6']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
          // CFLAG:317  = 2（变量语义：CFLAG 族，317）
          EraChara.get(target).cflag.set(317, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(16) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(377) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-16-7']();
        // CFLAG:377  = 3（变量语义：CFLAG 族，377）
        EraChara.get(target).cflag.set(377, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(377) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-16-8']();
        // CFLAG:377  = 2（变量语义：CFLAG 族，377）
        EraChara.get(target).cflag.set(377, 2);
      } else if (
        EraChara.get(target).cflag.get(377) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-16-9']({ SELF: sc() });
        // CFLAG:377  = 1（变量语义：CFLAG 族，377）
        EraChara.get(target).cflag.set(377, 1);
      }
      return 0;
    }
  }

  /** COM 17：飞机杯 */
  async com_17(rand) {
    const { target, target_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(17)) {
      if (EraChara.get(target).cflag.get(318) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k6_com_kojo['com-17-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-17-2']();
        } else {
          await k6_com_kojo['com-17-3']();
        }
        // CFLAG:318  = 1（变量语义：CFLAG 族，318）
        EraChara.get(target).cflag.set(318, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(318) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-17-4']({ TARGET: target_name });
          // CFLAG:318  = 4（变量语义：CFLAG 族，318）
          EraChara.get(target).cflag.set(318, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(318) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-17-5']({ TARGET: target_name });
          // CFLAG:318  = 3（变量语义：CFLAG 族，318）
          EraChara.get(target).cflag.set(318, 3);
        } else if (
          EraChara.get(target).cflag.get(318) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k6_com_kojo['com-17-6']({ TARGET: target_name, SELF: sc() });
          // CFLAG:318  = 2（变量语义：CFLAG 族，318）
          EraChara.get(target).cflag.set(318, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(17) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(378) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-17-7']();
        // CFLAG:378  = 3（变量语义：CFLAG 族，378）
        EraChara.get(target).cflag.set(378, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(378) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-17-8']();
        // CFLAG:378  = 2（变量语义：CFLAG 族，378）
        EraChara.get(target).cflag.set(378, 2);
      } else if (
        EraChara.get(target).cflag.get(378) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-17-9']();
        // CFLAG:378  = 1（变量语义：CFLAG 族，378）
        EraChara.get(target).cflag.set(378, 1);
      }
      return 0;
    }
  }

  /** COM 19：肛珠 */
  async com_19(rand) {
    const { target, target_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(19)) {
      if (EraChara.get(target).cflag.get(320) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k6_com_kojo['com-19-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-19-2']();
        } else {
          await k6_com_kojo['com-19-3']();
        }
        // CFLAG:TARGET:320  = 1（变量语义：CFLAG 族，TARGET:320）
        EraChara.get(target).cflag.set(320, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-19-4']({ TARGET: target_name });
          // CFLAG:320  = 9（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-19-5']({ TARGET: target_name, SELF: sc() });
          // CFLAG:320  = 8（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-19-6']({ TARGET: target_name });
          // CFLAG:320  = 7（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 7);
        } else if (
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-19-7']({ TARGET: target_name });
          // CFLAG:320  = 6（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-19-8']({ TARGET: target_name, SELF: sc() });
          // CFLAG:320  = 5（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-19-9']({ TARGET: target_name });
          // CFLAG:320  = 4（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-19-10']({ TARGET: target_name, SELF: sc() });
          // CFLAG:320  = 3（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 3);
        } else if (
          EraChara.get(target).cflag.get(320) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k6_com_kojo['com-19-11']({ TARGET: target_name });
          // CFLAG:320  = 2（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(19) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-19-12']({ TARGET: target_name });
        // CFLAG:379  = 4（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-19-13']({ TARGET: target_name, SELF: sc() });
        // CFLAG:379  = 3（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-19-14']({ TARGET: target_name });
        // CFLAG:379  = 2（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 2);
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-19-15']({ TARGET: target_name });
        // CFLAG:379  = 1（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 1);
      }
      return 0;
    }
  }

  /** COM 20：正常位 */
  async com_20(rand) {
    const { rand_n, target, target_name, player_name, sc, scf } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(321) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k6_com_kojo['com-20-1']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            await k6_com_kojo['com-20-2']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k6_com_kojo['com-20-3']({
              TARGET: target_name,
              SELF: sc(),
              SELF_FIRST: scf(),
            });
          } else {
            await k6_com_kojo['com-20-4']({
              TARGET: target_name,
              SELF: sc(),
              SELF_FIRST: scf(),
              PLAYER: player_name,
            });
          }
        } else {
          await k6_com_kojo['com-20-5']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k6_com_kojo['com-20-6']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-20-7']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-20-8']({ TARGET: target_name });
        }
      }
      // CFLAG:321  = 1（变量语义：CFLAG 族，321）
      EraChara.get(target).cflag.set(321, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-20-9']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-20-10']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-20-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:321  = 7（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-20-12']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-20-13']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-20-14']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        }
        // CFLAG:321  = 6（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-20-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-20-16']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-20-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:321  = 5（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-20-18']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        // CFLAG:321  = 4（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-20-19']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        // CFLAG:321  = 3（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-20-20']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:321  = 2（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 2);
      }
      return 0;
    }
  }

  /** COM 21：背后位 */
  async com_21(rand) {
    const { rand_n, target, target_name, player_name, sc, scf } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k6_com_kojo['com-21-1']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            await k6_com_kojo['com-21-2']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k6_com_kojo['com-21-3']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            await k6_com_kojo['com-21-4']({
              TARGET: target_name,
              SELF: sc(),
              SELF_FIRST: scf(),
              PLAYER: player_name,
            });
          }
        } else {
          await k6_com_kojo['com-21-5']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k6_com_kojo['com-21-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-21-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-21-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:322  = 1（变量语义：CFLAG 族，322）
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-21-9']({ TARGET: target_name, SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-21-10']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-21-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:322  = 7（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-21-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-21-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-21-14']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        }
        // CFLAG:322  = 6（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-21-15']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-21-16']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
        } else {
          await k6_com_kojo['com-21-17']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        }
        // CFLAG:322  = 5（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-21-18']({ TARGET: target_name });
        // CFLAG:322  = 4（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-21-19']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:322  = 3（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-21-20']({ TARGET: target_name });
        // CFLAG:322  = 2（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  /** COM 22：对面座位 */
  async com_22(rand) {
    const { rand_n, target, target_name, player_name, sc } = bind_ctx(rand);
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
          await k6_com_kojo['com-22-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-22-2']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-22-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:323  = 1（变量语义：CFLAG 族，323）
      EraChara.get(target).cflag.set(323, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-22-4']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-22-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-22-6']({ TARGET: target_name });
        }
        // CFLAG:323  = 7（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-22-7']({ TARGET: target_name, SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-22-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-22-9']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        }
        // CFLAG:323  = 6（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(5) === 0) {
          await k6_com_kojo['com-22-10']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-22-11']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-22-12']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        }
        // CFLAG:323  = 5（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-22-13']({ TARGET: target_name });
        // CFLAG:323  = 4（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-22-14']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:323  = 3（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-22-15']({ TARGET: target_name });
        // CFLAG:323  = 2（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 2);
      }
      return 0;
    }
  }

  /** COM 23：背面座位 */
  async com_23(rand) {
    const { rand_n, target, target_name, player_name, sc } = bind_ctx(rand);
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
          await k6_com_kojo['com-23-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-23-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-23-3']();
        }
      }
      // CFLAG:324  = 1（变量语义：CFLAG 族，324）
      EraChara.get(target).cflag.set(324, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-23-4']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-23-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-23-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:324  = 7（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-23-7']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-23-8']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-23-9']({ TARGET: target_name });
        }
        // CFLAG:324  = 6（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-23-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-23-11']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-23-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:324  = 5（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-23-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:324  = 4（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-23-14']({ TARGET: target_name });
        // CFLAG:324  = 3（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-23-15']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:324  = 2（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 2);
      }
      return 0;
    }
  }

  /** COM 26：正常位肛交 */
  async com_26(rand) {
    const { rand_n, target, target_name, player_name, sc, scf } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(327) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-26-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-26-2']({ TARGET: target_name, SELF: sc() });
      } else {
        await k6_com_kojo['com-26-3']();
      }
      // CFLAG:TARGET:327  = 1（变量语义：CFLAG 族，TARGET:327）
      EraChara.get(target).cflag.set(327, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-26-4']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(77) === 1) {
            await k6_com_kojo['com-26-5']({ SELF: sc() });
          }
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-26-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(77) === 1) {
            await k6_com_kojo['com-26-7']({ SELF: sc() });
          }
        } else {
          await k6_com_kojo['com-26-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(77) === 1) {
            await k6_com_kojo['com-26-9']();
          }
        }
        // CFLAG:327  = 8（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-26-10']({ TARGET: target_name });
        // CFLAG:327  = 7（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-26-11']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(77) === 1) {
            await k6_com_kojo['com-26-12']({ SELF: sc() });
          }
        } else {
          await k6_com_kojo['com-26-13']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(77) === 1) {
            await k6_com_kojo['com-26-14']();
          }
        }
        // CFLAG:327  = 6（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-26-15']({ TARGET: target_name });
        // CFLAG:327  = 5（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-26-16']({ TARGET: target_name, SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-26-17']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-26-18']({ TARGET: target_name });
        }
        // CFLAG:327  = 4（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-26-19']({ TARGET: target_name });
        // CFLAG:327  = 3（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-26-20']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:327  = 2（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 2);
      }
      return 0;
    }
  }

  /** COM 27：背后位肛交 */
  async com_27(rand) {
    const { rand_n, target, target_name, player_name, sc, scf } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(328) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-27-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-27-2']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-27-3']({ TARGET: target_name });
      }
      // CFLAG:TARGET:328  = 1（变量语义：CFLAG 族，TARGET:328）
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-27-4']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-27-5']({
              TARGET: target_name,
              SELF: sc(),
              SELF_FIRST: scf(),
            });
          }
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-27-6']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-27-7']({ TARGET: target_name, SELF: sc() });
          }
        } else {
          await k6_com_kojo['com-27-8']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-27-9']({ TARGET: target_name });
          }
        }
        // CFLAG:328  = 8（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-27-10']({ TARGET: target_name });
        // CFLAG:328  = 7（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-27-11']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-27-12']({ TARGET: target_name });
          }
        } else {
          await k6_com_kojo['com-27-13']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-27-14']({ TARGET: target_name, SELF: sc() });
          }
        }
        // CFLAG:328  = 6（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-27-15']({ TARGET: target_name });
        // CFLAG:328  = 5（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-27-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-27-17']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-27-18']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            PLAYER: player_name,
          });
        }
        // CFLAG:328  = 4（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-27-19']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        // CFLAG:328  = 3（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-27-20']({ TARGET: target_name });
        // CFLAG:328  = 2（变量语义：CFLAG 族，328）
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
        await k6_com_kojo['com-28-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-28-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k6_com_kojo['com-28-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:329  = 1（变量语义：CFLAG 族，TARGET:329）
      EraChara.get(target).cflag.set(329, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-28-4']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-28-5']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-28-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-28-7']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k6_com_kojo['com-28-8']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-28-9']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
        // CFLAG:329  = 8（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-28-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:329  = 7（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-28-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-28-12']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k6_com_kojo['com-28-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-28-14']({ TARGET: target_name });
          }
        }
        // CFLAG:329  = 6（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-28-15']({ TARGET: target_name });
        // CFLAG:329  = 5（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-28-16']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-28-17']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-28-18']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:329  = 4（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-28-19']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:329  = 3（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-28-20']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:329  = 2（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 2);
      }
      return 0;
    }
  }

  /** COM 29：背面座位肛交 */
  async com_29(rand) {
    const { rand_n, target, target_name, player_name, sc, scf } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(330) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-29-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-29-2']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-29-3']({ TARGET: target_name });
      }
      // CFLAG:TARGET:330  = 1（变量语义：CFLAG 族，TARGET:330）
      EraChara.get(target).cflag.set(330, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-29-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-29-5']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          }
        } else {
          await k6_com_kojo['com-29-6']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-29-7']({ TARGET: target_name });
          }
        }
        // CFLAG:330  = 8（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-29-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:330  = 7（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-29-9']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-29-10']({ TARGET: target_name });
          }
        } else {
          await k6_com_kojo['com-29-11']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(77) === 1) {
            await era.print('');
            await k6_com_kojo['com-29-12']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
        // CFLAG:330  = 6（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-29-13']({ TARGET: target_name });
        // CFLAG:330  = 5（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 5);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-29-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-29-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:330  = 4（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-29-16']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:330  = 3（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 3);
      } else if (
        EraChara.get(target).cflag.get(330) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-29-17']({ TARGET: target_name });
        // CFLAG:330  = 2（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 2);
      }
      return 0;
    }
  }

  /** COM 30：手淫 */
  async com_30(rand) {
    const { rand_n, target, target_name, player_name, sc, scf } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(331) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-30-1']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-30-2']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k6_com_kojo['com-30-3']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-30-4']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
        });
      }
      // CFLAG:TARGET:331  = 1（变量语义：CFLAG 族，TARGET:331）
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-30-5']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-30-6']({ TARGET: target_name });
        }
        // CFLAG:331  = 7（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-30-7']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        // CFLAG:331  = 6（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-30-8']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-30-9']({ TARGET: target_name, SELF: sc() });
        }
        // CFLAG:331  = 5（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-30-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:331  = 4（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-30-11']({ TARGET: target_name });
        // CFLAG:331  = 3（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-30-12']({ TARGET: target_name });
        // CFLAG:331  = 2（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { rand_n, target, target_name, player_name, sc, scf } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-31-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-31-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k6_com_kojo['com-31-3']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-31-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:332  = 1（变量语义：CFLAG 族，TARGET:332）
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-31-5']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-31-6']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-31-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:332  = 6（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-31-8']({ TARGET: target_name, SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-31-9']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
        } else {
          await k6_com_kojo['com-31-10']({ TARGET: target_name, SELF: sc() });
        }
        // CFLAG:332  = 5（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-31-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:332  = 4（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-31-12']({ TARGET: target_name, SELF: sc() });
        // CFLAG:332  = 3（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-31-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:332  = 2（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  /** COM 32：乳交 */
  async com_32(rand) {
    const { rand_n, target, target_name, player_name, sc, scf } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(333) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-32-1']({ SELF: sc() });
        if (
          EraChara.get(target).talent.get(110) ||
          EraChara.get(target).talent.get(114) ||
          EraChara.get(target).talent.get(119)
        ) {
          await k6_com_kojo['com-32-2']({ TARGET: target_name, SELF: sc() });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-32-3']();
        if (
          EraChara.get(target).talent.get(110) ||
          EraChara.get(target).talent.get(114) ||
          EraChara.get(target).talent.get(119)
        ) {
          await k6_com_kojo['com-32-4']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k6_com_kojo['com-32-5']();
        if (
          EraChara.get(target).talent.get(110) ||
          EraChara.get(target).talent.get(114) ||
          EraChara.get(target).talent.get(119)
        ) {
          await k6_com_kojo['com-32-6']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            PLAYER: player_name,
          });
        }
      } else {
        await k6_com_kojo['com-32-7']({ SELF: sc() });
      }
      // CFLAG:TARGET:333  = 1（变量语义：CFLAG 族，TARGET:333）
      EraChara.get(target).cflag.set(333, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-32-8']({ TARGET: target_name, SELF: sc() });
          if (
            EraChara.get(target).talent.get(110) ||
            EraChara.get(target).talent.get(114) ||
            EraChara.get(target).talent.get(119)
          ) {
            await k6_com_kojo['com-32-9']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          }
        } else {
          await k6_com_kojo['com-32-10']({ TARGET: target_name });
          if (
            EraChara.get(target).talent.get(110) ||
            EraChara.get(target).talent.get(114) ||
            EraChara.get(target).talent.get(119)
          ) {
            await k6_com_kojo['com-32-11']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
        // CFLAG:333  = 6（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-32-12']({ TARGET: target_name, SELF: sc() });
        if (
          EraChara.get(target).talent.get(110) ||
          EraChara.get(target).talent.get(114) ||
          EraChara.get(target).talent.get(119)
        ) {
          await k6_com_kojo['com-32-13']({ TARGET: target_name, SELF: sc() });
        }
        // CFLAG:333  = 5（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-32-14']({ TARGET: target_name, SELF: sc() });
          if (
            EraChara.get(target).talent.get(110) ||
            EraChara.get(target).talent.get(114) ||
            EraChara.get(target).talent.get(119)
          ) {
            await k6_com_kojo['com-32-15']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k6_com_kojo['com-32-16']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
          if (
            EraChara.get(target).talent.get(110) ||
            EraChara.get(target).talent.get(114) ||
            EraChara.get(target).talent.get(119)
          ) {
            await k6_com_kojo['com-32-17']({ TARGET: target_name, SELF: sc() });
          }
        }
        // CFLAG:333  = 4（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-32-18']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (
          EraChara.get(target).talent.get(110) ||
          EraChara.get(target).talent.get(114) ||
          EraChara.get(target).talent.get(119)
        ) {
          await k6_com_kojo['com-32-19']({ TARGET: target_name, SELF: sc() });
        }
        // CFLAG:333  = 3（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-32-20']({ TARGET: target_name });
        // CFLAG:333  = 2（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 2);
      }
      return 0;
    }
  }

  /** COM 33：股间性交 */
  async com_33(rand) {
    const { target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(334) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-33-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-33-2']();
      } else {
        await k6_com_kojo['com-33-3']();
      }
      // CFLAG:TARGET:334  = 1（变量语义：CFLAG 族，TARGET:334）
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-33-4']({ TARGET: target_name });
        // CFLAG:334  = 6（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-33-5']({ TARGET: target_name });
        // CFLAG:334  = 5（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-33-6']({ TARGET: target_name, SELF: sc() });
        // CFLAG:334  = 4（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-33-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:334  = 3（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-33-8']({ TARGET: target_name, SELF: sc() });
        // CFLAG:334  = 2（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 2);
      }
      return 0;
    }
  }

  /** COM 34：骑乘位 */
  async com_34(rand) {
    const { rand_n, target, target_name, player_name, sc, scf } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(335) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k6_com_kojo['com-34-1']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            await k6_com_kojo['com-34-2']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k6_com_kojo['com-34-3']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            await k6_com_kojo['com-34-4']({
              TARGET: target_name,
              SELF: sc(),
              SELF_FIRST: scf(),
              PLAYER: player_name,
            });
          }
        } else {
          await k6_com_kojo['com-34-5']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k6_com_kojo['com-34-6']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-34-7']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-34-8']({ TARGET: target_name });
        }
      }
      // CFLAG:TARGET:335  = 1（变量语义：CFLAG 族，TARGET:335）
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k6_com_kojo['com-34-9']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            PLAYER: player_name,
          });
        } else if (rand_n(3) === 0) {
          await k6_com_kojo['com-34-10']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-34-11']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-34-12']({ TARGET: target_name, SELF: sc() });
        }
        // CFLAG:335  = 7（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k6_com_kojo['com-34-13']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else if (rand_n(3) === 0) {
          await k6_com_kojo['com-34-14']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-34-15']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-34-16']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        }
        // CFLAG:335  = 6（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-34-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-34-18']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-34-19']({ TARGET: target_name });
        }
        // CFLAG:335  = 5（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-34-20']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-34-21']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:335  = 4（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-34-22']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:335  = 3（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-34-23']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:335  = 2（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  /** COM 35：全身擦洗 */
  async com_35(rand) {
    const { target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(336) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k6_com_kojo['com-35-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k6_com_kojo['com-35-2']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:336  = 1（变量语义：CFLAG 族，TARGET:336）
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-35-3']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        // CFLAG:336  = 6（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-35-4']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        // CFLAG:336  = 5（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 5);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        (EraChara.get(target).cflag.get(336) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-35-5']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        // CFLAG:336  = 4（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-35-6']({ TARGET: target_name });
        // CFLAG:336  = 3（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 3);
      } else if (
        EraChara.get(target).cflag.get(336) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-35-7']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        // CFLAG:336  = 2（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 2);
      }
      return 0;
    }
  }

  /** COM 36：骑乘位肛交 */
  async com_36(rand) {
    const { rand_n, target, target_name, player_name, sc, scf } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(337) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k6_com_kojo['com-36-1']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
        } else {
          await k6_com_kojo['com-36-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k6_com_kojo['com-36-3']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-36-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k6_com_kojo['com-36-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k6_com_kojo['com-36-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:TARGET:337  = 1（变量语义：CFLAG 族，TARGET:337）
      EraChara.get(target).cflag.set(337, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-36-7']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
          if (EraChara.get(target).talent.get(77) === 1) {
            await k6_com_kojo['com-36-8']();
          }
        } else {
          await k6_com_kojo['com-36-9']({ TARGET: target_name, SELF: sc() });
          if (EraChara.get(target).talent.get(77) === 1) {
            await k6_com_kojo['com-36-10']({ SELF: sc() });
          }
        }
        // CFLAG:337  = 8（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-36-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:337  = 7（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k6_com_kojo['com-36-12']({ TARGET: target_name, SELF: sc() });
          if (EraChara.get(target).talent.get(77) === 1) {
            await k6_com_kojo['com-36-13']();
          }
        } else {
          await k6_com_kojo['com-36-14']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(77) === 1) {
            await k6_com_kojo['com-36-15']();
          }
        }
        // CFLAG:337  = 6（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-36-16']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:337  = 5（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k6_com_kojo['com-36-17']({ TARGET: target_name, SELF: sc() });
          if (EraChara.get(target).talent.get(77) === 1) {
            await k6_com_kojo['com-36-18']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else if (rand_n(2) === 0) {
          await k6_com_kojo['com-36-19']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(77) === 1) {
            await k6_com_kojo['com-36-20']({ TARGET: target_name, SELF: sc() });
          }
        } else {
          await k6_com_kojo['com-36-21']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(77) === 1) {
            await k6_com_kojo['com-36-22']({ TARGET: target_name });
          }
        }
        // CFLAG:337  = 4（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-36-23']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:337  = 3（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-36-24']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:337  = 2（变量语义：CFLAG 族，337）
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
        await k6_com_kojo['com-37-1']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-37-2']({ TARGET: target_name });
      }
      // CFLAG:TARGET:338  = 1（变量语义：CFLAG 族，TARGET:338）
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-37-3']({ TARGET: target_name });
        // CFLAG:338  = 5（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-37-4']();
        await k6_com_kojo['com-37-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:338  = 4（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-37-6']({ TARGET: target_name });
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-37-7']({ TARGET: target_name });
        // CFLAG:338  = 3（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-37-8']({ TARGET: target_name });
        // CFLAG:338  = 2（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(341) === 0) {
      await k6_com_kojo['com-40-1']();
      // CFLAG:TARGET:341  = 1（变量语义：CFLAG 族，TARGET:341）
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).cflag.get(42) === 11 &&
        EraChara.get(target).cflag.get(40) & 64
      ) {
        return 0;
      }

      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-40-2']({ TARGET: target_name, SELF: sc() });
        // CFLAG:TARGET:341  = 6（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-40-3']({ TARGET: target_name });
        // CFLAG:TARGET:341  = 5（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-40-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:TARGET:341  = 4（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 4);
      } else if (
        EraChara.get(target).mark.get(0) === 3 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-40-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:TARGET:341  = 3（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 3);
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 &&
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-40-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:TARGET:341  = 2（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 2);
      }
      return 0;
    }
  }

  /** COM 41：鞭 */
  async com_41(rand) {
    const { target, target_name, player_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(342) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-41-1']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-41-2']({ SELF: sc() });
      } else {
        await k6_com_kojo['com-41-3']();
      }
      // CFLAG:TARGET:342  = 1（变量语义：CFLAG 族，TARGET:342）
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).cflag.get(42) === 11 &&
        EraChara.get(target).cflag.get(40) & 64
      ) {
        return 0;
      }

      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 9 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-41-4']({ TARGET: target_name, SELF: sc() });
        // CFLAG:TARGET:342  = 10（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 10);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-41-5']({ TARGET: target_name });
        // CFLAG:TARGET:342  = 9（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-41-6']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        // CFLAG:TARGET:342  = 8（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 8);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-41-7']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        // CFLAG:TARGET:342  = 7（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-41-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:TARGET:342  = 6（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-41-9']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
        });
        // CFLAG:TARGET:342  = 5（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-41-10']({ TARGET: target_name });
        // CFLAG:TARGET:342  = 4（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-41-11']({ TARGET: target_name });
        // CFLAG:TARGET:342  = 3（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 3);
      } else if (
        EraChara.get(target).cflag.get(342) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-41-12']({ TARGET: target_name, SELF: sc() });
        // CFLAG:TARGET:342  = 2（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 2);
      }
      return 0;
    }
  }

  /** COM 42：针 */
  async com_42(rand) {
    const { target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(343) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-42-1']({ TARGET: target_name, SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-42-2']({ TARGET: target_name, SELF: sc() });
      } else {
        await k6_com_kojo['com-42-3']({ TARGET: target_name, SELF: sc() });
      }
      // CFLAG:TARGET:343  = 1（变量语义：CFLAG 族，TARGET:343）
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 9 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-42-4']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 10（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 10);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-42-5']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 9（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-42-6']({ TARGET: target_name, SELF: sc() });
        // CFLAG:TARGET:343  = 8（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 8);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-42-7']({ TARGET: target_name, SELF: sc() });
        // CFLAG:TARGET:343  = 7（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-42-8']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 6（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-42-9']({ TARGET: target_name, SELF: sc() });
        // CFLAG:TARGET:343  = 5（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-42-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:TARGET:343  = 4（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-42-11']({ TARGET: target_name, SELF: sc() });
        // CFLAG:TARGET:343  = 3（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 3);
      } else if (
        EraChara.get(target).cflag.get(343) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-42-12']({ TARGET: target_name, SELF: sc() });
        // CFLAG:TARGET:343  = 2（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 2);
      }
      return 0;
    }
  }

  /** COM 43：眼罩 */
  async com_43(rand) {
    const { target, target_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(43)) {
      if (EraChara.get(target).cflag.get(344) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k6_com_kojo['com-43-1']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-43-2']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-43-3']({ TARGET: target_name });
        }
        // CFLAG:TARGET:344  = 1（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-43-4']({ TARGET: target_name, SELF: sc() });
          // CFLAG:TARGET:344  = 9（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-43-5']({ TARGET: target_name, SELF: sc() });
          // CFLAG:TARGET:344  = 8（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-43-6']({ TARGET: target_name, SELF: sc() });
          // CFLAG:TARGET:344  = 7（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-43-7']({ TARGET: target_name });
          // CFLAG:TARGET:344  = 6（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-43-8']({ TARGET: target_name });
          // CFLAG:TARGET:344  = 5（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-43-9']({ TARGET: target_name });
          // CFLAG:TARGET:344  = 4（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-43-10']({ TARGET: target_name });
          // CFLAG:TARGET:344  = 3（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 3);
        } else if (
          EraChara.get(target).cflag.get(344) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k6_com_kojo['com-43-11']({ TARGET: target_name });
          // CFLAG:TARGET:344  = 2（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(43) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(380) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-43-12']();
        // CFLAG:380  = 3（变量语义：CFLAG 族，380）
        EraChara.get(target).cflag.set(380, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(380) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-43-13']();
        // CFLAG:380  = 2（变量语义：CFLAG 族，380）
        EraChara.get(target).cflag.set(380, 2);
      } else if (
        EraChara.get(target).cflag.get(380) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-43-14']();
        // CFLAG:380  = 1（变量语义：CFLAG 族，380）
        EraChara.get(target).cflag.set(380, 1);
      }
      return 0;
    }
  }

  /** COM 44：绳子 */
  async com_44(rand) {
    const { target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(44)) {
      if (EraChara.get(target).cflag.get(345) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k6_com_kojo['com-44-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-44-2']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-44-3']({ TARGET: target_name });
        }
        // CFLAG:TARGET:345  = 1（变量语义：CFLAG 族，TARGET:345）
        EraChara.get(target).cflag.set(345, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 9 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-44-4']({ TARGET: target_name, SELF: sc() });
          // CFLAG:TARGET:345  = 10（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 10);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-44-5']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 9（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-44-6']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 8（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 8);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-44-7']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 7（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-44-8']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 6（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-44-9']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 5（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 5);
        } else if (
          EraChara.get(target).mark.get(2) === 3 &&
          EraChara.get(target).mark.get(3) >= 2 &&
          EraChara.get(target).talent.get(85) === 0 &&
          EraChara.get(target).talent.get(76) === 0 &&
          (EraChara.get(target).cflag.get(345) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-44-10']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
          // CFLAG:TARGET:345  = 4（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-44-11']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 3（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 3);
        } else if (
          EraChara.get(target).cflag.get(345) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k6_com_kojo['com-44-12']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 2（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(44) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-44-13']();
        // CFLAG:385  = 2（变量语义：CFLAG 族，385）
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-44-14']();
        // CFLAG:385  = 2（变量语义：CFLAG 族，385）
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-44-15']();
        // CFLAG:385  = 1（变量语义：CFLAG 族，385）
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
          await k6_com_kojo['com-45-1']();
          // 同一行输出：无后缀 PRINTFORM 不换行，末行
          // PRINTL 才收行；ELSE 支是同一行的另一支。前缀提到语句外
          // 共用——ELSE 那条语句只列本支，前缀留在里面会多出一段
          // 不属于本支的插值记号（#621）
          const mouth_front_3953 = `配合地戴上口塞的${target_name}带着期待`;
          const blindfold_3954 = EraChara.get(target).tequip.get(43);
          if (blindfold_3954) {
            await k6_com_kojo['com-45-2']({ TARGET: target_name });
          } else {
            await era.print(mouth_front_3953 + `${player_name}………`);
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-45-3']();
          // 同型（ELSE 支）
          const mouth_front_3962 = `配合地戴上口塞的${target_name}带着温柔的眼神`;
          const blindfold_3963 = EraChara.get(target).tequip.get(43);
          if (blindfold_3963) {
            await k6_com_kojo['com-45-4']({ TARGET: target_name });
          } else {
            await era.print(mouth_front_3962 + `看着${player_name}………`);
          }
        } else {
          await k6_com_kojo['com-45-5']();
          // 同型（ELSE 支）
          const mouth_front_3971 = `戴上口塞的${target_name}`;
          const blindfold_3972 = EraChara.get(target).tequip.get(43);
          if (blindfold_3972) {
            await k6_com_kojo['com-45-6']({ TARGET: target_name });
          } else {
            await era.print(mouth_front_3971 + `瞪着你………`);
          }
        }
        // CFLAG:TARGET:346  = 1（变量语义：CFLAG 族，TARGET:346）
        EraChara.get(target).cflag.set(346, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-45-7']();
          // 同型（ELSE 支）
          const mouth_front_3985 = `配合地戴上口塞的${target_name}粗重急促地喘息`;
          const blindfold_3986 = EraChara.get(target).tequip.get(43);
          if (blindfold_3986) {
            await k6_com_kojo['com-45-8']({ TARGET: target_name });
          } else {
            await era.print(
              mouth_front_3985 + `着，眼中闪耀着畅快淋漓的神色………`,
            );
          }
          // CFLAG:TARGET:346  = 9（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-45-9']({ TARGET: target_name });
          // CFLAG:TARGET:346  = 8（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-45-10']();
          // 同型（ELSE 支）
          const mouth_front_4000 = `配合地戴上口塞的${target_name}带着期待`;
          const blindfold_4001 = EraChara.get(target).tequip.get(43);
          if (blindfold_4001) {
            await k6_com_kojo['com-45-11']({ TARGET: target_name });
          } else {
            await era.print(mouth_front_4000 + `看着${player_name}………`);
          }
          // CFLAG:TARGET:346  = 7（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-45-12']({ TARGET: target_name });
          // CFLAG:TARGET:346  = 6（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-45-13']({ TARGET: target_name });
          // CFLAG:TARGET:346  = 5（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-45-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:346  = 4（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-45-15']();
          // 同型（ELSE 支）
          const mouth_front_4025 = `${target_name}习以为常地被口塞塞住嘴`;
          const blindfold_4026 = EraChara.get(target).tequip.get(43);
          if (blindfold_4026) {
            await k6_com_kojo['com-45-16']({ TARGET: target_name });
          } else {
            await era.print(mouth_front_4025 + `看着${player_name}………`);
          }
          // CFLAG:TARGET:346  = 3（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 3);
        } else if (
          EraChara.get(target).cflag.get(346) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k6_com_kojo['com-45-17']();
          // 同型（ELSE 支）
          const mouth_front_4035 = `戴上口塞的${target_name}`;
          const blindfold_4036 = EraChara.get(target).tequip.get(43);
          if (blindfold_4036) {
            await k6_com_kojo['com-45-18']({ TARGET: target_name });
          } else {
            await era.print(mouth_front_4035 + `瞪着你………`);
          }
          // CFLAG:TARGET:346  = 2（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(45) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(386) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-45-19']();
        // CFLAG:386  = 3（变量语义：CFLAG 族，386）
        EraChara.get(target).cflag.set(386, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-45-20']();
        // CFLAG:386  = 2（变量语义：CFLAG 族，386）
        EraChara.get(target).cflag.set(386, 2);
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-45-21']();
        // CFLAG:386  = 1（变量语义：CFLAG 族，386）
        EraChara.get(target).cflag.set(386, 1);
      }
      return 0;
    }
  }

  /** COM 46：灌肠+肛塞 */
  async com_46(rand) {
    const { target, target_name, player_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(46)) {
      if (EraChara.get(target).cflag.get(347) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k6_com_kojo['com-46-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-46-2']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
        } else {
          await k6_com_kojo['com-46-3']({ TARGET: target_name });
        }
        // CFLAG:TARGET:347  = 1（变量语义：CFLAG 族，TARGET:347）
        EraChara.get(target).cflag.set(347, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-46-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:347  = 8（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-46-5']({ TARGET: target_name });
          // CFLAG:347  = 7（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-46-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:347  = 6（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-46-7']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
          // CFLAG:347  = 5（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 5);
        } else if (
          EraChara.get(target).mark.get(2) >= 2 &&
          EraChara.get(target).mark.get(3) === 3 &&
          EraChara.get(target).talent.get(85) === 0 &&
          EraChara.get(target).talent.get(76) === 0 &&
          (EraChara.get(target).cflag.get(347) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-46-8']({ TARGET: target_name });
          // CFLAG:347  = 4（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k6_com_kojo['com-46-9']({ TARGET: target_name });
          // CFLAG:347  = 3（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 3);
        } else if (
          EraChara.get(target).cflag.get(347) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k6_com_kojo['com-46-10']({ TARGET: target_name });
          // CFLAG:347  = 2（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 2);
        }
        return 0;
      }
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(347) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-46-11']({ TARGET: target_name });
        // CFLAG:347  = 8（变量语义：CFLAG 族，347）
        EraChara.get(target).cflag.set(347, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(347) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-46-12']({ TARGET: target_name });
        // CFLAG:347  = 7（变量语义：CFLAG 族，347）
        EraChara.get(target).cflag.set(347, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(347) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-46-13']({ TARGET: target_name, SELF: sc() });
        // CFLAG:347  = 6（变量语义：CFLAG 族，347）
        EraChara.get(target).cflag.set(347, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(347) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-46-14']({ TARGET: target_name, SELF: sc() });
        // CFLAG:347  = 5（变量语义：CFLAG 族，347）
        EraChara.get(target).cflag.set(347, 5);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        (EraChara.get(target).cflag.get(347) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-46-15']({ TARGET: target_name });
        // CFLAG:347  = 4（变量语义：CFLAG 族，347）
        EraChara.get(target).cflag.set(347, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(347) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-46-16']({ TARGET: target_name });
        // CFLAG:347  = 3（变量语义：CFLAG 族，347）
        EraChara.get(target).cflag.set(347, 3);
      } else if (
        EraChara.get(target).cflag.get(347) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-46-17']({ TARGET: target_name });
        // CFLAG:347  = 2（变量语义：CFLAG 族，347）
        EraChara.get(target).cflag.set(347, 2);
      }
      return 0;
    }
  }

  /** COM 55：放置ＰＬＡＹ */
  async com_55(rand) {
    const { target, target_name, player_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(356) === 0) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-55-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-55-2']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-55-3']({ TARGET: target_name });
      }
      await era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k6_com_kojo['com-55-4']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k6_com_kojo['com-55-5']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k6_com_kojo['com-55-6']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k6_com_kojo['com-55-7']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k6_com_kojo['com-55-8']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(16)) {
        await k6_com_kojo['com-55-9']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k6_com_kojo['com-55-10']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k6_com_kojo['com-55-11']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k6_com_kojo['com-55-12']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k6_com_kojo['com-55-13']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k6_com_kojo['com-55-14']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k6_com_kojo['com-55-15']({ TARGET: target_name });
      }
      // CFLAG:356  = 1（变量语义：CFLAG 族，356）
      EraChara.get(target).cflag.set(356, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-55-16']({ TARGET: target_name });
        // CFLAG:356  = 7（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-55-17']({ TARGET: target_name });
        // CFLAG:356  = 6（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-55-18']({ TARGET: target_name });
        // CFLAG:356  = 5（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-55-19']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
          PLAYER: player_name,
        });
        // CFLAG:356  = 4（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 4);
      } else if (
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-55-20']({ TARGET: target_name });
        // CFLAG:356  = 3（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 3);
      } else if (
        EraChara.get(target).cflag.get(356) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-55-21']({ TARGET: target_name });
        // CFLAG:356  = 2（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 2);
      }
      await era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k6_com_kojo['com-55-22']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k6_com_kojo['com-55-23']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k6_com_kojo['com-55-24']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k6_com_kojo['com-55-25']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k6_com_kojo['com-55-26']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(16)) {
        await k6_com_kojo['com-55-27']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k6_com_kojo['com-55-28']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k6_com_kojo['com-55-29']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k6_com_kojo['com-55-30']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k6_com_kojo['com-55-31']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k6_com_kojo['com-55-32']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k6_com_kojo['com-55-33']({ TARGET: target_name });
      }
      return 0;
    }
  }

  /** COM 56：交谈 */
  async com_56(rand) {
    const { rand_n, target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(357) === 0) {
      if (EraChara.get(target).tequip.get(53) === 1) {
        await k6_com_kojo['com-56-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (
          rand_n(3) === 0 &&
          (EraChara.get(target).talent.get(89) ||
            EraChara.get(target).abl.get(17) >= 5)
        ) {
          // 同一行输出：无后缀 PRINTFORM 连续不换行，末行
          // PRINTFORML 才收行；SIF ABL:31 >= 3 的条件片段提到语句外
          // 取值（#621）
          const dirty_exp = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `面带微笑的${target_name}介绍了自己的本名和性经验` +
              (dirty_exp ? `，甚至还有手淫的时候想到的内容` : '') +
              `……`,
          );
          await k6_com_kojo['com-56-2']();
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k6_com_kojo['com-56-3']({ TARGET: target_name, SELF: sc() });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-56-4']({ TARGET: target_name, SELF: sc() });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          await k6_com_kojo['com-56-5']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          await k6_com_kojo['com-56-6']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k6_com_kojo['com-56-7']({ TARGET: target_name });
        }
      } else {
        // 起是一整行：无后缀 PRINTFORM 不换行，各支的 PRINTL/W 才收行。
        // 前缀提到语句外共用——除了第一条合成的语句，各支自己
        // 的语句只列本支，前缀留在里面会多出一段不属于本支的插值记号（#621）
        const talk_front_4342 = `在和${player_name}`;
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k6_com_kojo['com-56-8']({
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
            talk_front_4342 +
              `会话的过程中，${target_name}扭动着腰叫嚷着淫猥的话语。`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).abl.get(10) >= 5 ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).talent.get(76)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 也同属一行：三条无后缀 PRINT 连续不换行，
          // 的 PRINTFORML 才收行；两档语调的条件提到语句外取值（#621）
          const excited_4349 =
            EraChara.get(target).tequip.get(11) ||
            EraChara.get(target).tequip.get(13) ||
            EraChara.get(target).tequip.get(14) ||
            EraChara.get(target).tequip.get(15) ||
            EraChara.get(target).tequip.get(16) ||
            EraChara.get(target).tequip.get(17);
          const painful_4351 =
            EraChara.get(target).tequip.get(44) ||
            EraChara.get(target).tequip.get(49);
          await era.print(
            talk_front_4342 +
              `会话的过程中，${target_name}` +
              (excited_4349
                ? `带着快乐的语调`
                : painful_4351
                  ? `带着痛苦的语调`
                  : '') +
              `拼命地回应着。`,
          );
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.print(
            talk_front_4342 +
              `会话的过程中，${target_name}一副想要做爱胜过说话的样子。`,
          );
          await k6_com_kojo['com-56-9']();
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await era.print(
            talk_front_4342 +
              `会话的过程中，${target_name}交谈还算融洽的样子。`,
          );
          await k6_com_kojo['com-56-10']();
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          EraChara.get(target).abl.get(10) >= 3
        ) {
          await era.print(
            talk_front_4342 +
              `会话的过程中，${target_name}时不时会给出一些回应。`,
          );
          await k6_com_kojo['com-56-11']();
        } else {
          await era.print(
            talk_front_4342 + `会话的过程中，${target_name}一副心不在焉的样子…`,
          );
        }
      }
      // CFLAG:357  = 1（变量语义：CFLAG 族，357）
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53) === 1) {
        await k6_com_kojo['com-56-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k6_com_kojo['com-56-13']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5) &&
          era_tflag.get(60)
        ) {
          await k6_com_kojo['com-56-14']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          rand_n(3) === 0 &&
          (EraChara.get(target).talent.get(89) ||
            EraChara.get(target).abl.get(17) >= 5)
        ) {
          // 同型：三条无后缀 PRINTFORM/PRINT 连续不换行，末行
          // PRINTFORML 才收行；SIF ABL:31 >= 3 的条件片段（#621）
          const dirty_exp_4384 = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}面带微笑地介绍了自己的本名和性经验` +
              (dirty_exp_4384 ? `，甚至还有手淫的时候想到的内容` : '') +
              `……`,
          );
          await k6_com_kojo['com-56-15']();
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k6_com_kojo['com-56-16']({ TARGET: target_name, SELF: sc() });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k6_com_kojo['com-56-17']({ TARGET: target_name, SELF: sc() });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          await k6_com_kojo['com-56-18']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          await k6_com_kojo['com-56-19']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k6_com_kojo['com-56-20']({ TARGET: target_name });
        }
      } else {
        // 起是一整行，同一行：前缀提到语句外共用（#621）
        const talk_front_4414 = `在和${player_name}`;
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k6_com_kojo['com-56-21']({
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
            talk_front_4414 +
              `会话的过程中，${target_name}扭动着腰叫嚷着淫猥的话语`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).abl.get(10) >= 5 ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).talent.get(76)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 也同属一行；两档语调的条件提到语句外取值（#621）
          const excited_4421 =
            EraChara.get(target).tequip.get(11) ||
            EraChara.get(target).tequip.get(13) ||
            EraChara.get(target).tequip.get(14) ||
            EraChara.get(target).tequip.get(15) ||
            EraChara.get(target).tequip.get(16) ||
            EraChara.get(target).tequip.get(17);
          const painful_4423 =
            EraChara.get(target).tequip.get(44) ||
            EraChara.get(target).tequip.get(49);
          await era.print(
            talk_front_4414 +
              `会话的过程中，${target_name}` +
              (excited_4421
                ? `带着快乐的语调`
                : painful_4423
                  ? `带着痛苦的语调`
                  : '') +
              `拼命地回应着。`,
          );
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.print(
            talk_front_4414 +
              `会话的过程中，${target_name}露出一副想要做爱胜过说话的样子。`,
          );
          await k6_com_kojo['com-56-22']();
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await era.print(
            talk_front_4414 +
              `会话的过程中，与${target_name}的交谈还算融洽的样子。`,
          );
          await k6_com_kojo['com-56-23']();
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          EraChara.get(target).abl.get(10) >= 3
        ) {
          await era.print(
            talk_front_4414 +
              `会话的过程中，${target_name}时不时会给出一些回应`,
          );
          await k6_com_kojo['com-56-24']();
        } else {
          await era.print(
            talk_front_4414 + `会话的过程中，${target_name}只是认真地听着…`,
          );
        }
      }
      return 0;
    }
  }

  /** COM 69：六九式 */
  async com_69(rand) {
    const { target, target_name, player_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(364) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-69-1']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-69-2']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k6_com_kojo['com-69-3']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-69-4']({ TARGET: target_name });
      }
      // CFLAG:TARGET:364  = 1（变量语义：CFLAG 族，TARGET:364）
      EraChara.get(target).cflag.set(364, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-69-5']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        // CFLAG:364  = 5（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-69-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:364  = 4（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(364) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-69-7']({ TARGET: target_name });
        // CFLAG:364  = 3（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 3);
      } else if (
        EraChara.get(target).cflag.get(364) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-69-8']({ TARGET: target_name });
        // CFLAG:364  = 2（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 2);
      }
      return 0;
    }
  }

  /** COM 80：强制口交 */
  async com_80(rand) {
    const { target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(381) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-80-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-80-2']({ TARGET: target_name, SELF: sc() });
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0
      ) {
        await k6_com_kojo['com-80-3']({ TARGET: target_name, SELF: sc() });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k6_com_kojo['com-80-4']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-80-5']({ TARGET: target_name });
      }
      // CFLAG:TARGET:381  = 1（变量语义：CFLAG 族，TARGET:381）
      EraChara.get(target).cflag.set(381, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(381) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-80-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:381  = 6（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(381) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-80-7']({ TARGET: target_name, SELF: sc() });
        // CFLAG:381  = 5（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 5);
      } else if (
        EraChara.get(target).mark.get(2) >= 2 &&
        EraChara.get(target).mark.get(3) === 3 &&
        EraChara.get(target).talent.get(85) === 0 &&
        EraChara.get(target).talent.get(76) === 0 &&
        (EraChara.get(target).cflag.get(381) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-80-8']({ TARGET: target_name });
        // CFLAG:381  = 4（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(381) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-80-9']({ TARGET: target_name });
        // CFLAG:381  = 3（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 3);
      } else if (
        EraChara.get(target).cflag.get(381) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-80-10']({ TARGET: target_name });
        // CFLAG:381  = 2（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 2);
      }
      return 0;
    }
  }

  /** COM 87：穿环 */
  async com_87(rand) {
    const { target, target_name, player_name, sc, scf } = bind_ctx(rand);
    let P = piercing_state.p;
    if (EraChara.get(target).cflag.get(348) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await k6_com_kojo['com-87-1']({ TARGET: target_name });
          } else if (P === 2) {
            await k6_com_kojo['com-87-2']({ TARGET: target_name });
          } else if (P === 4) {
            await k6_com_kojo['com-87-3']({ TARGET: target_name, SELF: sc() });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k6_com_kojo['com-87-4']({ TARGET: target_name });
            } else {
              await k6_com_kojo['com-87-5']({ TARGET: target_name });
            }
          } else if (P === 16) {
            await k6_com_kojo['com-87-6']({ TARGET: target_name });
          } else if (P === 32) {
            await k6_com_kojo['com-87-7']({ TARGET: target_name });
          } else if (P === 64) {
            await k6_com_kojo['com-87-8']({ TARGET: target_name });
          }
        } else {
          await k6_com_kojo['com-87-9']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await k6_com_kojo['com-87-10']({ TARGET: target_name });
          } else if (P === 2) {
            await k6_com_kojo['com-87-11']({ TARGET: target_name });
          } else if (P === 4) {
            await k6_com_kojo['com-87-12']({
              TARGET: target_name,
              SELF: sc(),
              SELF_FIRST: scf(),
            });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k6_com_kojo['com-87-13']({ TARGET: target_name });
            } else {
              await k6_com_kojo['com-87-14']({
                TARGET: target_name,
                SELF: sc(),
                SELF_FIRST: scf(),
              });
            }
          } else if (P === 16) {
            await k6_com_kojo['com-87-15']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else if (P === 32) {
            await k6_com_kojo['com-87-16']({ TARGET: target_name });
          } else if (P === 64) {
            await k6_com_kojo['com-87-17']({ TARGET: target_name });
          }
        } else {
          await k6_com_kojo['com-87-18']({ TARGET: target_name });
        }
      } else {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await k6_com_kojo['com-87-19']({ TARGET: target_name, SELF: sc() });
          } else if (P === 2) {
            await k6_com_kojo['com-87-20']({ TARGET: target_name });
          } else if (P === 4) {
            await k6_com_kojo['com-87-21']({ TARGET: target_name, SELF: sc() });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k6_com_kojo['com-87-22']({ TARGET: target_name });
            } else {
              await k6_com_kojo['com-87-23']({ TARGET: target_name });
            }
          } else if (P === 16) {
            await k6_com_kojo['com-87-24']({ TARGET: target_name });
          } else if (P === 32) {
            await k6_com_kojo['com-87-25']({ TARGET: target_name });
          } else if (P === 64) {
            await k6_com_kojo['com-87-26']({
              TARGET: target_name,
              SELF: sc(),
              SELF_FIRST: scf(),
            });
          }
        } else {
          await k6_com_kojo['com-87-27']({ TARGET: target_name });
        }
      }
      // CFLAG:TARGET:348  = 1（变量语义：CFLAG 族，TARGET:348）
      EraChara.get(target).cflag.set(348, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await k6_com_kojo['com-87-28']({ TARGET: target_name });
          } else if (P === 2) {
            await k6_com_kojo['com-87-29']({ TARGET: target_name });
          } else if (P === 4) {
            await k6_com_kojo['com-87-30']({ TARGET: target_name, SELF: sc() });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k6_com_kojo['com-87-31']({ TARGET: target_name });
            } else {
              await k6_com_kojo['com-87-32']({ TARGET: target_name });
            }
          } else if (P === 16) {
            await k6_com_kojo['com-87-33']({ TARGET: target_name });
          } else if (P === 32) {
            await k6_com_kojo['com-87-34']({ TARGET: target_name });
          } else if (P === 64) {
            await k6_com_kojo['com-87-35']({ TARGET: target_name });
          }
        } else {
          await k6_com_kojo['com-87-36']({ TARGET: target_name });
        }
        // CFLAG:348  = 4（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await k6_com_kojo['com-87-37']({ TARGET: target_name });
          } else if (P === 2) {
            await k6_com_kojo['com-87-38']({ TARGET: target_name });
          } else if (P === 4) {
            await k6_com_kojo['com-87-39']({ TARGET: target_name });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k6_com_kojo['com-87-40']({ TARGET: target_name });
            } else {
              await k6_com_kojo['com-87-41']({ TARGET: target_name });
            }
          } else if (P === 16) {
            await k6_com_kojo['com-87-42']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else if (P === 32) {
            await k6_com_kojo['com-87-43']({ TARGET: target_name });
          } else if (P === 64) {
            await k6_com_kojo['com-87-44']({ TARGET: target_name });
          }
        } else {
          await k6_com_kojo['com-87-45']({ TARGET: target_name });
        }
        // CFLAG:348  = 3（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 3);
      } else if (
        EraChara.get(target).cflag.get(348) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await k6_com_kojo['com-87-46']({ TARGET: target_name, SELF: sc() });
          } else if (P === 2) {
            await k6_com_kojo['com-87-47']({ TARGET: target_name });
          } else if (P === 4) {
            await k6_com_kojo['com-87-48']({ TARGET: target_name, SELF: sc() });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k6_com_kojo['com-87-49']({ TARGET: target_name });
            } else {
              await k6_com_kojo['com-87-50']({ TARGET: target_name });
            }
          } else if (P === 16) {
            await k6_com_kojo['com-87-51']({ TARGET: target_name });
          } else if (P === 32) {
            await k6_com_kojo['com-87-52']({ TARGET: target_name });
          } else if (P === 64) {
            await k6_com_kojo['com-87-53']({
              TARGET: target_name,
              SELF: sc(),
              SELF_FIRST: scf(),
            });
          }
        } else {
          await k6_com_kojo['com-87-54']({ TARGET: target_name });
        }
        // CFLAG:348  = 2（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 2);
      }
    }
    return 0;
  }

  /** COM 123：乳夹口交 */
  async com_123(rand) {
    const { target, target_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(360) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-123-1']();
        if (EraChara.get(target).talent.get(109)) {
          await k6_com_kojo['com-123-2']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(110)) {
          await k6_com_kojo['com-123-3']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(114)) {
          await k6_com_kojo['com-123-4']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-123-5']({ TARGET: target_name, SELF: sc() });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-123-6']();
        if (EraChara.get(target).talent.get(109)) {
          await k6_com_kojo['com-123-7']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(110)) {
          await k6_com_kojo['com-123-8']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(114)) {
          await k6_com_kojo['com-123-9']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-123-10']({ TARGET: target_name, SELF: sc() });
        }
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k6_com_kojo['com-123-11']();
        if (EraChara.get(target).talent.get(109)) {
          await k6_com_kojo['com-123-12']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(110)) {
          await k6_com_kojo['com-123-13']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(114)) {
          await k6_com_kojo['com-123-14']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-123-15']({ TARGET: target_name });
        }
      } else {
        await k6_com_kojo['com-123-16']({ SELF: sc(), SELF_FIRST: scf() });
        if (EraChara.get(target).talent.get(109)) {
          await k6_com_kojo['com-123-17']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(110)) {
          await k6_com_kojo['com-123-18']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(114)) {
          await k6_com_kojo['com-123-19']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-123-20']({ TARGET: target_name });
        }
      }
      // CFLAG:TARGET:360  = 1（变量语义：CFLAG 族，TARGET:360）
      EraChara.get(target).cflag.set(360, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-123-21']();
        if (EraChara.get(target).talent.get(109)) {
          await k6_com_kojo['com-123-22']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(110)) {
          await k6_com_kojo['com-123-23']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(114)) {
          await k6_com_kojo['com-123-24']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-123-25']({ TARGET: target_name, SELF: sc() });
        }
        // CFLAG:360  = 5（变量语义：CFLAG 族，360）
        EraChara.get(target).cflag.set(360, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-123-26']();
        if (EraChara.get(target).talent.get(109)) {
          await k6_com_kojo['com-123-27']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(110)) {
          await k6_com_kojo['com-123-28']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(114)) {
          await k6_com_kojo['com-123-29']({ TARGET: target_name });
        } else {
          await k6_com_kojo['com-123-30']({ TARGET: target_name, SELF: sc() });
        }
        // CFLAG:360  = 4（变量语义：CFLAG 族，360）
        EraChara.get(target).cflag.set(360, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(360) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-123-31']();
        if (EraChara.get(target).talent.get(109)) {
          await k6_com_kojo['com-123-32']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(110)) {
          await k6_com_kojo['com-123-33']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(114)) {
          await k6_com_kojo['com-123-34']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-123-35']({ TARGET: target_name });
        }
        // CFLAG:360  = 3（变量语义：CFLAG 族，360）
        EraChara.get(target).cflag.set(360, 3);
      } else if (
        EraChara.get(target).cflag.get(360) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-123-36']({ SELF: sc(), SELF_FIRST: scf() });
        if (EraChara.get(target).talent.get(109)) {
          await k6_com_kojo['com-123-37']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(110)) {
          await k6_com_kojo['com-123-38']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(114)) {
          await k6_com_kojo['com-123-39']({ TARGET: target_name, SELF: sc() });
        } else {
          await k6_com_kojo['com-123-40']({ TARGET: target_name });
        }
        // CFLAG:360  = 2（变量语义：CFLAG 族，360）
        EraChara.get(target).cflag.set(360, 2);
      }
      return 0;
    }
  }

  /** COM 124：深喉 */
  async com_124(rand) {
    const { target, target_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(365) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-124-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-124-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k6_com_kojo['com-124-3']({ TARGET: target_name });
      } else {
        await k6_com_kojo['com-124-4']({ TARGET: target_name });
      }
      // CFLAG:TARGET:365  = 1（变量语义：CFLAG 族，TARGET:365）
      EraChara.get(target).cflag.set(365, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-124-5']({ TARGET: target_name });
        // CFLAG:365  = 5（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-124-6']({ TARGET: target_name, SELF: sc() });
        // CFLAG:365  = 4（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-124-7']({ TARGET: target_name });
        // CFLAG:365  = 3（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-124-8']({ TARGET: target_name });
        // CFLAG:365  = 2（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 2);
      }
      return 0;
    }
  }

  /** COM 125：口交时自慰 */
  async com_125(rand) {
    const { target, target_name, player_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(361) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-125-1']();
        // 同一行输出：无后缀 PRINTFORM 不换行，末行 PRINTL
        // 才收行；ELSEIF/ELSE 三支是同一行的另三支。前缀提到
        // 语句外共用——各支自己的语句只列本支，前缀留在里面会多出一段
        // 不属于本支的插值记号（#621）
        const mouth_front_4594 = `${target_name}含住${player_name}的阴茎显得十分兴奋，`;
        if (
          EraChara.get(target).tequip.get(11) &&
          EraChara.get(target).tequip.get(13)
        ) {
          await k6_com_kojo['com-125-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).tequip.get(11)) {
          await era.print(
            mouth_front_4594 + `用手摆弄着插入私处的蠕虫，激烈地抽插着……`,
          );
        } else if (EraChara.get(target).tequip.get(13)) {
          await era.print(
            mouth_front_4594 + `用手摆弄着插入肛门的蠕虫，激烈地抽插着……`,
          );
        } else {
          await era.print(mouth_front_4594 + `自慰仍在继续着………`);
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-125-3']();
        // 同型（ELSEIF/ELSE 三支）
        const tongue_front_4607 = `${target_name}用舌头纠缠着${player_name}的阴茎，`;
        if (
          EraChara.get(target).tequip.get(11) &&
          EraChara.get(target).tequip.get(13)
        ) {
          await k6_com_kojo['com-125-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).tequip.get(11)) {
          await era.print(
            tongue_front_4607 + `小穴里的壶虫蠕动着，自慰激烈的继续………`,
          );
        } else if (EraChara.get(target).tequip.get(13)) {
          await era.print(
            tongue_front_4607 + `肛门里的肛门虫蠕动着，自慰激烈地继续………`,
          );
        } else {
          await era.print(tongue_front_4607 + `自慰仍在继续着………`);
        }
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k6_com_kojo['com-125-5']({ SELF: sc(), SELF_FIRST: scf() });
        // 同型（ELSEIF/ELSE 三支）
        const serve_front_4620 = `${target_name}被命令用口服侍${player_name}的阴茎，`;
        if (
          EraChara.get(target).tequip.get(11) &&
          EraChara.get(target).tequip.get(13)
        ) {
          await k6_com_kojo['com-125-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).tequip.get(11)) {
          await era.print(
            serve_front_4620 + `小穴里的壶虫蠕动着，自慰仍在继续………`,
          );
        } else if (EraChara.get(target).tequip.get(13)) {
          await era.print(
            serve_front_4620 + `肛门里的肛门虫蠕动着，自慰仍在继续………`,
          );
        } else {
          await era.print(serve_front_4620 + `自慰仍在继续着………`);
        }
      } else {
        await k6_com_kojo['com-125-7']({ SELF: sc() });
        // 同型（ELSEIF/ELSE 三支）
        const serve_front_4633 = `${target_name}被命令用口服侍${player_name}的阴茎，`;
        if (
          EraChara.get(target).tequip.get(11) &&
          EraChara.get(target).tequip.get(13)
        ) {
          await k6_com_kojo['com-125-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).tequip.get(11)) {
          await era.print(
            serve_front_4633 + `小穴里的壶虫蠕动着，自慰仍在继续………`,
          );
        } else if (EraChara.get(target).tequip.get(13)) {
          await era.print(
            serve_front_4633 + `肛门里的肛门虫蠕动着，自慰仍在继续………`,
          );
        } else {
          await era.print(serve_front_4633 + `自慰仍在继续着………`);
        }
      }
      // CFLAG:TARGET:361  = 1（变量语义：CFLAG 族，TARGET:361）
      EraChara.get(target).cflag.set(361, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-125-9']();
        // 同型（ELSEIF/ELSE 三支）
        const mouth_front_4651 = `${target_name}含住${player_name}的阴茎显得十分兴奋，`;
        if (
          EraChara.get(target).tequip.get(11) &&
          EraChara.get(target).tequip.get(13)
        ) {
          await k6_com_kojo['com-125-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).tequip.get(11)) {
          await era.print(
            mouth_front_4651 + `小穴里的壶虫蠕动着，自慰激烈的继续………`,
          );
        } else if (EraChara.get(target).tequip.get(13)) {
          await era.print(
            mouth_front_4651 + `肛门里的肛门虫蠕动着，自慰激烈地继续………`,
          );
        } else {
          await era.print(mouth_front_4651 + `自慰仍在继续着………`);
        }
        await k6_com_kojo['com-125-11']();
        // CFLAG:361  = 5（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-125-12']();
        // 同型（ELSEIF/ELSE 三支）
        const tongue_front_4667 = `${target_name}用舌头纠缠着${player_name}的阴茎，`;
        if (
          EraChara.get(target).tequip.get(11) &&
          EraChara.get(target).tequip.get(13)
        ) {
          await k6_com_kojo['com-125-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).tequip.get(11)) {
          await era.print(
            tongue_front_4667 + `任私处的蠕虫蠕动，摇动着纤腰………`,
          );
        } else if (EraChara.get(target).tequip.get(13)) {
          await era.print(
            tongue_front_4667 + `任肛门里的肛门虫蠕动，摇动着纤腰………`,
          );
        } else {
          await era.print(tongue_front_4667 + `继续用手指在阴唇上抚摸着。`);
        }
        await k6_com_kojo['com-125-14']({ SELF: sc() });
        // CFLAG:361  = 4（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(361) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-125-15']({ SELF: sc(), SELF_FIRST: scf() });
        // 同型（ELSEIF/ELSE 三支）
        const serve_front_4683 = `${target_name}被命令用口服侍${player_name}的阴茎，`;
        if (
          EraChara.get(target).tequip.get(11) &&
          EraChara.get(target).tequip.get(13)
        ) {
          await k6_com_kojo['com-125-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).tequip.get(11)) {
          await era.print(
            serve_front_4683 + `小穴里的壶虫蠕动着，自慰激烈的继续………`,
          );
        } else if (EraChara.get(target).tequip.get(13)) {
          await era.print(
            serve_front_4683 + `肛门里的肛门虫蠕动着，自慰激烈地继续………`,
          );
        } else {
          await era.print(serve_front_4683 + `自慰仍在继续着………`);
        }
        await k6_com_kojo['com-125-17']({ SELF: sc() });
        // CFLAG:361  = 3（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 3);
      } else if (
        EraChara.get(target).cflag.get(361) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-125-18']({ SELF: sc() });
        // 同型（ELSEIF/ELSE 三支）
        const serve_front_4699 = `${target_name}被命令用口服侍${player_name}的阴茎，`;
        if (
          EraChara.get(target).tequip.get(11) &&
          EraChara.get(target).tequip.get(13)
        ) {
          await k6_com_kojo['com-125-19']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).tequip.get(11)) {
          await era.print(
            serve_front_4699 + `小穴里的壶虫蠕动着，自慰激烈的继续………`,
          );
        } else if (EraChara.get(target).tequip.get(13)) {
          await era.print(
            serve_front_4699 + `肛门里的肛门虫蠕动着，自慰激烈地继续………`,
          );
        } else {
          await era.print(serve_front_4699 + `自慰仍在继续着………`);
        }
        // CFLAG:361  = 2（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 2);
      }
      return 0;
    }
  }

  /** COM 126：手搓口交 */
  async com_126(rand) {
    const { target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(362) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k6_com_kojo['com-126-1']({ TARGET: target_name, SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-126-2']({ TARGET: target_name, SELF: sc() });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k6_com_kojo['com-126-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k6_com_kojo['com-126-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:362  = 1（变量语义：CFLAG 族，TARGET:362）
      EraChara.get(target).cflag.set(362, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-126-5']({ TARGET: target_name, SELF: sc() });
        // CFLAG:362  = 5（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-126-6']({ TARGET: target_name, SELF: sc() });
        // CFLAG:362  = 4（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(362) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-126-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:362  = 3（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 3);
      } else if (
        EraChara.get(target).cflag.get(362) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-126-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:362  = 2（变量语义：CFLAG 族，362）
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
        await k6_com_kojo['com-127-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k6_com_kojo['com-127-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k6_com_kojo['com-127-3']();
      } else {
        await k6_com_kojo['com-127-4']();
      }
      // CFLAG:TARGET:363  = 1（变量语义：CFLAG 族，TARGET:363）
      EraChara.get(target).cflag.set(363, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-127-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:363  = 5（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-127-6']({ TARGET: target_name });
        // CFLAG:363  = 4（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k6_com_kojo['com-127-7']({ TARGET: target_name });
        // CFLAG:363  = 3（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k6_com_kojo['com-127-8']({ TARGET: target_name });
        // CFLAG:363  = 2（变量语义：CFLAG 族，363）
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
const kojo_message_com_6 = async (rand) => new KojoK6(6).kojo_message_com(rand);

// 模块装载即登记口上类（#859 起这是本模块唯一的启动副作用：分发按键查工厂，
// 事件接线在 kojo-system.js 一处完成）。
register_kojo(6, KojoK6);

module.exports = {
  KojoK6,
  kojo_message_com_6,
  dog_kojo_6,
  colosseum_kojo_6,
  k6_kojo2,
  self_kojo_k6,
  kojo_message_palamcng_6,
  kojo_message_markcng_6,
  benki_koujo_k6,
  dungeon_ryouzyoku_k6,
  dungeon_ryouzyoku_after_k6,
  dungeon_victory_k6,
  dungeon_attack_k6,
  ntr_koujo_k6,
  exucution_koujo_k6,
  museum_koujo_k6,
  banishment_koujo_k6,
  public_exucution_koujo_k6,
  grotesque_koujo_k6,
  enterenemy_koujo_k6,
  gohoubi_request_koujo_k6,
  gohoubi_after_koujo_k6,
  osioki_koujo_k6,
  gobi_koujo_k6,
};
