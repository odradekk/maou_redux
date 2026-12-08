/**
 * @file 高貴性格口上 K3：指令口上（issue #46 首批切片 + issue #234 全量复核）。
 *
 * == 状态机（CFLAG:301，注释「コマンド実行時のセリフ CFLAG 301～400
 *    を使用」） ==
 *
 * 二回目以降按「淫乱(76) → 爱慕(85) → 屈服刻印Lv3 → 屈服Lv2＆快乐Lv3 →
 * それ以外(MARK:2 <= 1)」的顺序取首个命中；每支的门槛除素质/刻印外还有
 * CFLAG:301 上限——**FLAG:7 == 2（默认）时上限被旁路**，同支每次都出声；
 * FLAG:7 == 1 时逐阶段推进、每阶段只出一次声（K3 用百位数分阶段：6xx/5xx/
 * 4xx/3xx/2xx，一支内再用个位数计数——追記者注释：
 * 「百の桁は大別、一の桁が回数」）。推进到阶段末尾后停在随机三选一。
 *
 * 舔阴（CFLAG:302）同构但阈值是个位数：初回 → 1；二回目以降按「淫乱 →
 * 爱慕 → 屈服刻印Lv3 → それ以外」取首个命中，写入 5/4/3/2。
 *
 * 肛门爱抚（CFLAG:303）按润滑（PALAM:3 + UP:3 对 PALAMLV:2）再分档：初回
 * → 1；二回目以降按「淫乱+润滑Lv2以上/未満 → 爱慕+润滑Lv2以上/未満 →
 * 润滑Lv2以上＋A感覚Lv3以上 → それ以外（读 CFLAG:223）」写入 7/6/5/4/3/2。
 *
 * 自慰（CFLAG:304）初回 → 1；二回目以降按「淫乱+处女 → 淫乱+自慰中毒Lv3
 * 以上/未満 → 爱慕+处女 → 爱慕+自慰中毒Lv3以上/未満 → 屈服Lv3+自慰中毒
 * Lv1以上 → それ以外」写入 9/8/7/6/5/4/3/2；壶虫/肛门虫（TEQUIP:11/13）
 * 在淫乱/爱慕的自慰中毒支上另出按摩器台词。
 *
 * 胸爱抚（CFLAG:306）初回按母乳体质 / 乳头环+抖M气质Lv3 / 爱＆淫乱 /
 * それ以外分档后推进到 1；二次以后母乳与非母乳各走「淫乱 → 爱慕 →
 * B感覚Lv3 → それ以外」，写入 5/4/3/2。
 *
 * 接吻（CFLAG:307）分三段：初吻（TFLAG:13，种族 314 / 恋人 317 / 侵攻
 * FLAG:81 分档）与调教首次均推进到 1；二次以后按「淫乱 → 爱慕 → 顺从
 * Lv2 → それ以外」写入 5/4/3/2。
 *
 * SELL_MATURO_K0 成熟出售真身已随 #338 接通。死斗场 / 兽奸 / PALAMCNG /
 * MARKCNG / 其余 SELECTCOM 与
 * 非调教入口均已随 #234 实现。
 *
 * == 口上子类（#855） ==
 *
 * 文件末尾的 KojoK3 是口上基类（`ere/kojo/kojo-base.js`）的子类：22 个钩子各自
 * 转交本文件的口上本体，注册进工厂后由 `run_kojo` 取实例执行。台词本体没有搬家
 * （#891/#892 迁 .kojo 时整体替换），本票只把「K3 在哪个时机说话」收成一张清单。
 *
 * == 指令口上（#861） ==
 *
 * 指令口上不再是一个按 SELECTCOM 逐段 if 的巨型函数：每个指令一个
 * `com_<编号>` 方法，由工厂的 `run_select_com` 按训练指令枚举
 * （`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND`）反查；头部检查收在
 * `header_checks()`，共用读取面由 `bind_ctx(rand)` 提供。模块导出的
 * `kojo_message_com_N` 是薄壳，走基类模板方法（头部检查 → 指令方法）。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const era_item = require('#/era-utils/era-item');
const { piercing_state } = require('#/system/train/piercing-state');
const benki_mod = require('#/system/train/benki');
const { sell_maturo_k0 } = require('#/system/stronghold/sell-maturo-k0');
const era_flag = require('#/era-utils/era-flag');
const { base_settled } = require('#/utils/train-settle');
const { KojoBase } = require('#/kojo/kojo-base');
const { register_kojo, run_select_com } = require('#/kojo/kojo-factory');
const { black_heart, self_call, self_call_first } = require('#/kojo/kojo-text');
const { gobi_text } = require('#/data/gobi-koujo-const');
const kojo_event = require('#/utils/self-kojo-event');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { is_virgin } = require('#/utils/chara-utils');

const { PALAMLV } = require('#/data/palam-level-const');
const k3_event_train_kojo = require('#/kojo/kojo-k3-noble/event-train.kojo');
const k3_event_end_kojo = require('#/kojo/kojo-k3-noble/event-end.kojo');
const k3_dog_kojo = require('#/kojo/kojo-k3-noble/dog.kojo');
const k3_colosseum_kojo = require('#/kojo/kojo-k3-noble/colosseum.kojo');
const k3_palamcng_kojo = require('#/kojo/kojo-k3-noble/palamcng.kojo');
const k3_markcng_kojo = require('#/kojo/kojo-k3-noble/markcng.kojo');
const k3_self_kojo = require('#/kojo/kojo-k3-noble/self.kojo');
const k3_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k3-noble/dungeon-ryouzyoku.kojo');
const k3_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k3-noble/dungeon-ryouzyoku-after.kojo');
const k3_benki_kojo = require('#/kojo/kojo-k3-noble/benki.kojo');
const k3_dungeon_victory_kojo = require('#/kojo/kojo-k3-noble/dungeon-victory.kojo');
const k3_dungeon_attack_kojo = require('#/kojo/kojo-k3-noble/dungeon-attack.kojo');
const k3_ntr_kojo = require('#/kojo/kojo-k3-noble/ntr.kojo');
const k3_execution_kojo = require('#/kojo/kojo-k3-noble/execution.kojo');
const k3_museum_kojo = require('#/kojo/kojo-k3-noble/museum.kojo');
const k3_banishment_kojo = require('#/kojo/kojo-k3-noble/banishment.kojo');
const k3_public_execution_kojo = require('#/kojo/kojo-k3-noble/public-execution.kojo');
const k3_enterenemy_kojo = require('#/kojo/kojo-k3-noble/enterenemy.kojo');
const k3_gohoubi_request_kojo = require('#/kojo/kojo-k3-noble/gohoubi-request.kojo');
const k3_gohoubi_after_kojo = require('#/kojo/kojo-k3-noble/gohoubi-after.kojo');
const k3_osioski_kojo = require('#/kojo/kojo-k3-noble/osioski.kojo');
const k3_com_kojo = require('#/kojo/kojo-k3-noble/com.kojo');

/**
 * 指令口上共用的读取面（#861）：各 com_<编号> 方法按需取用。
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
  const player_name = chara_name(player); // %SAVESTR:PLAYER%
  const master_name = chara_name(0); // %NAME:MASTER%（MASTER 恒角色 0）
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  const scf = () => self_call_first(target); // %SELF_CALL_FIRST(TARGET)%
  return {
    rand_n,
    target,
    player,
    target_name,
    player_name,
    master_name,
    sc,
    scf,
  };
}

// EVENTTRAIN NORMAL 档：初调教 CFLAG:201 状态机
async function handle_train() {
  await eventtrain_k3();
}

// EVENTEND NORMAL 档：CFLAG:301 钳回 1 + 调教结束台词
async function handle_end() {
  await eventend_k3();
}

async function eventtrain_k3(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target);
  const player_name = chara_name(era_flag.player);
  const master_name = chara_name(0);
  const assi = era_flag.assi;
  const assi_name = assi >= 0 ? chara_name(assi) : '';
  const sc = () => self_call(target);
  const scf = () => self_call_first(target);

  if (era_flag.kojo_switch <= 0) {
    return 0;
  }
  if (EraChara.get(target).talent.get(163) !== 1) {
    return 0;
  }

  if (EraChara.get(target).cflag.get(201) === 0) {
    await k3_event_train_kojo['event-train-1']();

    if (EraChara.get(target).talent.get(314) === 1) {
      if (era_flag.elf_realm_conquered >= 1) {
        await k3_event_train_kojo['event-train-2']({
          TARGET: target_name,
          SELF: sc(),
        });
      } else {
        await k3_event_train_kojo['event-train-3']({
          TARGET: target_name,
          SELF: sc(),
        });
        era.print('');
        await k3_event_train_kojo['event-train-4']({
          TARGET: target_name,
          SELF: sc(),
        });
      }
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 2) {
      await k3_event_train_kojo['event-train-5']({
        TARGET: target_name,
        SELF: sc(),
      });
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 3) {
      await k3_event_train_kojo['event-train-6']({
        TARGET: target_name,
        SELF: sc(),
      });
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 4) {
      await k3_event_train_kojo['event-train-7']({ TARGET: target_name });
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 5) {
      await k3_event_train_kojo['event-train-8']({
        TARGET: target_name,
        SELF: sc(),
      });
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 6) {
      await k3_event_train_kojo['event-train-9']({
        TARGET: target_name,
        SELF: sc(),
      });
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 9) {
      await k3_event_train_kojo['event-train-10']({
        TARGET: target_name,
        SELF: sc(),
      });
      EraChara.get(target).cflag.set(201, 1);

      EraChara.get(target).cflag.set(370, 1);
    } else if (EraChara.get(target).talent.get(314) === 10) {
      await k3_event_train_kojo['event-train-11']({
        TARGET: target_name,
        SELF: sc(),
      });
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 11) {
      await k3_event_train_kojo['event-train-12']({
        TARGET: target_name,
        SELF: sc(),
      });
      EraChara.get(target).cflag.set(201, 1);
    } else {
      await k3_event_train_kojo['event-train-13']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(201, 1);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).cflag.get(370) === 0 &&
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k3_event_train_kojo['event-train-14']({ TARGET: target_name });
    if (EraChara.get(target).mark.get(2) === 3) {
      await k3_event_train_kojo['event-train-15']({ SELF: sc() });
    }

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
      await k3_event_train_kojo['event-train-16']({
        TARGET: target_name,
        SELF: sc(),
      });

      EraChara.get(target).cflag.set(650, 0);
    } else {
      await k3_event_train_kojo['event-train-17']({ TARGET: target_name });

      EraChara.get(target).cflag.set(650, 0);
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) === 1 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k3_event_train_kojo['event-train-18']();

    if (EraChara.get(target).talent.get(314) === 1) {
      await k3_event_train_kojo['event-train-19']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else {
      await k3_event_train_kojo['event-train-20']({
        TARGET: target_name,
        SELF: sc(),
      });
    }
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k3_event_train_kojo['event-train-21']();

    if (EraChara.get(target).talent.get(314) === 1) {
      await k3_event_train_kojo['event-train-22']({
        TARGET: target_name,
        SELF: sc(),
        SELF_FIRST: scf(),
      });
    } else {
      await k3_event_train_kojo['event-train-23']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k3_event_train_kojo['event-train-24']();

    if (EraChara.get(target).talent.get(314) === 1) {
      await k3_event_train_kojo['event-train-25']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else {
      await k3_event_train_kojo['event-train-26']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).talent.get(314) !== 9
  ) {
    await k3_event_train_kojo['event-train-27']();

    if (EraChara.get(target).talent.get(314) === 7) {
      await k3_event_train_kojo['event-train-28']({
        TARGET: target_name,
        SELF: sc(),
        SELF_FIRST: scf(),
        PLAYER: player_name,
      });
    } else {
      await k3_event_train_kojo['event-train-29']({
        TARGET: target_name,
        SELF: sc(),
      });
    }
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 1
  ) {
    await k3_event_train_kojo['event-train-30']();

    if (EraChara.get(target).cflag.get(370) === 1) {
      await k3_event_train_kojo['event-train-31']({
        TARGET: target_name,
        SELF: sc(),
      });
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      await k3_event_train_kojo['event-train-32']({
        TARGET: target_name,
        SELF: sc(),
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else {
      await k3_event_train_kojo['event-train-33']({
        TARGET: target_name,
        SELF: sc(),
      });
      if (EraChara.get(target).talent.get(0) === 1) {
        await k3_event_train_kojo['event-train-34']({
          TARGET: target_name,
          SELF: sc(),
        });
      }
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    }
  } else if (
    EraChara.get(target).cflag.get(201) < 7 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(76) === 0 &&
    EraChara.get(target).talent.get(314) !== 9
  ) {
    await k3_event_train_kojo['event-train-35']();

    if (EraChara.get(target).talent.get(314) === 1) {
      await k3_event_train_kojo['event-train-36']({
        TARGET: target_name,
        SELF: sc(),
      });
      era.print('');
      await k3_event_train_kojo['event-train-37']({ SELF: sc() });
    } else {
      await k3_event_train_kojo['event-train-38']({ TARGET: target_name });
      era.print('');
      await k3_event_train_kojo['event-train-39']();
    }
    EraChara.get(target).cflag.set(201, 7);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).cflag.get(201) < 8 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k3_event_train_kojo['event-train-40']();

    if (EraChara.get(target).cflag.get(370) === 1) {
      await k3_event_train_kojo['event-train-41']({
        TARGET: target_name,
        SELF: sc(),
        MASTER: master_name,
      });
      era.print('');
      await k3_event_train_kojo['event-train-42']({
        TARGET: target_name,
        SELF: sc(),
      });
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      await k3_event_train_kojo['event-train-43']({
        TARGET: target_name,
        SELF: sc(),
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else {
      await k3_event_train_kojo['event-train-44']({ TARGET: target_name });
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    }
  } else if (
    EraChara.get(target).talent.get(9) === 1 &&
    EraChara.get(target).cflag.get(201) < 9
  ) {
    await k3_event_train_kojo['event-train-45']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 9);
    return 1;
  } else if (era_flag.assi < 0) {
    await k3_kojo2(rand_n);
  } else if (era_flag.assi === 17) {
    await k3_event_train_kojo['event-train-46']();

    if (EraChara.get(target).cflag.get(202) === 0) {
      if (EraChara.get(target).talent.get(9) === 1) {
        era.setColor('#ffccff');
        await k3_event_train_kojo['event-train-47']();
        era.setColor('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k3_event_train_kojo['event-train-48']({
          TARGET: target_name,
          MASTER: master_name,
          ASSISTANT: assi_name,
        });
        era.setColor('#ffccff');
        await k3_event_train_kojo['event-train-49']();
        era.setColor('');
        await k3_event_train_kojo['event-train-50']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).cflag.get(201) >= 7
      ) {
        await k3_event_train_kojo['event-train-51']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
          ASSISTANT: assi_name,
        });

        if (EraChara.get(assi).talent.get(85) === 1) {
          await k3_event_train_kojo['event-train-52']({
            TARGET: target_name,
            ASSISTANT: assi_name,
          });
          era.setColor('#ffccff');
          await k3_event_train_kojo['event-train-53']();
          era.setColor('');
          await k3_event_train_kojo['event-train-54']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
            MASTER: master_name,
          });
          era.setColor('#ffccff');
          await k3_event_train_kojo['event-train-55']();
          era.setColor('');
          await k3_event_train_kojo['event-train-56']({
            TARGET: target_name,
            ASSISTANT: assi_name,
          });
        } else {
          era.setColor('#ffccff');
          await k3_event_train_kojo['event-train-57']();
          era.setColor('');
          await k3_event_train_kojo['event-train-58']({
            TARGET: target_name,
            SELF: sc(),
            ASSISTANT: assi_name,
          });
          era.setColor('#ffccff');
          await k3_event_train_kojo['event-train-59']();
          era.setColor('');
        }
      } else {
        await k3_event_train_kojo['event-train-60']({
          TARGET: target_name,
          MASTER: master_name,
          ASSISTANT: assi_name,
        });
        era.setColor('#ffccff');
        await k3_event_train_kojo['event-train-61']();
        era.setColor('');
        await k3_event_train_kojo['event-train-62']();
        era.setColor('#ffccff');
        await k3_event_train_kojo['event-train-63']();
        era.setColor('');
        await k3_event_train_kojo['event-train-64']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      }
      EraChara.get(target).cflag.set(202, 1);
      return 1;
    } else if (
      EraChara.get(target).cflag.get(202) === 1 &&
      era_flag.kojo_switch === 2
    ) {
      if (EraChara.get(target).talent.get(9) === 1) {
        era.setColor('#ffccff');
        await k3_event_train_kojo['event-train-65']();
        era.setColor('');
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_event_train_kojo['event-train-66']({
          TARGET: target_name,
          MASTER: master_name,
          ASSISTANT: assi_name,
        });

        if (EraChara.get(assi).talent.get(85) === 1) {
          era.setColor('#ffccff');
          await k3_event_train_kojo['event-train-67']();
          era.setColor('');
          await k3_event_train_kojo['event-train-68']({
            TARGET: target_name,
            SELF: sc(),
            ASSISTANT: assi_name,
          });
          era.setColor('#ffccff');
          await k3_event_train_kojo['event-train-69']();
          era.setColor('');
          await k3_event_train_kojo['event-train-70']({
            TARGET: target_name,
            MASTER: master_name,
            ASSISTANT: assi_name,
          });
        } else {
          await k3_event_train_kojo['event-train-71']({
            TARGET: target_name,
            MASTER: master_name,
            ASSISTANT: assi_name,
          });
          era.setColor('#ffccff');
          await k3_event_train_kojo['event-train-72']();
          era.setColor('');
          era.setColor('#ffccff');
          await k3_event_train_kojo['event-train-73']();
          era.setColor('');
          await k3_event_train_kojo['event-train-74']({
            TARGET: target_name,
            ASSISTANT: assi_name,
          });
        }
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k3_event_train_kojo['event-train-75']({
          TARGET: target_name,
          MASTER: master_name,
          ASSISTANT: assi_name,
        });

        if (EraChara.get(assi).talent.get(76) === 1) {
          await k3_event_train_kojo['event-train-76']({ TARGET: target_name });
          era.setColor('#ffccff');
          await k3_event_train_kojo['event-train-77']();
          era.setColor('');
          await k3_event_train_kojo['event-train-78']({
            TARGET: target_name,
            ASSISTANT: assi_name,
          });
        } else {
          await k3_event_train_kojo['event-train-79']({
            TARGET: target_name,
            SELF: sc(),
            ASSISTANT: assi_name,
          });
          era.setColor('#ffccff');
          await k3_event_train_kojo['event-train-80']();
          era.setColor('');
          await k3_event_train_kojo['event-train-81']({
            TARGET: target_name,
            ASSISTANT: assi_name,
          });
        }
      } else {
        await k3_event_train_kojo['event-train-82']({
          TARGET: target_name,
          MASTER: master_name,
          ASSISTANT: assi_name,
        });
        era.setColor('#ffccff');
        await k3_event_train_kojo['event-train-83']();
        era.setColor('');
        await k3_event_train_kojo['event-train-84']({ ASSISTANT: assi_name });
        if (EraChara.get(target).mark.get(2) === 3) {
          await k3_event_train_kojo['event-train-85']({
            TARGET: target_name,
            ASSISTANT: assi_name,
          });
        } else {
          await k3_event_train_kojo['event-train-86']({
            TARGET: target_name,
            ASSISTANT: assi_name,
          });
        }
      }
      return 1;
    }
  } else {
    await k3_kojo2(rand_n);
  }
}

async function eventend_k3(rand) {
  void rand;
  const target = era_flag.target;
  const target_name = chara_name(target);
  const sc = () => self_call(target);
  if (EraChara.get(target).cflag.get(301) >= 1) {
    EraChara.get(target).cflag.set(301, 1);
  }

  if (era_flag.kojo_switch <= 0) {
    return 0;
  }
  if (EraChara.get(target).talent.get(163) !== 1) {
    return 0;
  }

  if (EraChara.get(target).base.get(0) <= 0) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    await k3_event_end_kojo['event-end-1']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k3_event_end_kojo['event-end-2']();
    return 1;
  } else if (
    (EraChara.get(target).mark.get(2) || 0) <= 1 &&
    (EraChara.get(target).talent.get(85) || 0) === 0 &&
    (EraChara.get(target).talent.get(76) || 0) === 0
  ) {
    await k3_event_end_kojo['event-end-3']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k3_event_end_kojo['event-end-4']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k3_event_end_kojo['event-end-5']();
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    await k3_event_end_kojo['event-end-6']();

    if (EraChara.get(target).talent.get(314) === 7) {
      await k3_event_end_kojo['event-end-7']({ SELF: sc() });
    } else {
      await k3_event_end_kojo['event-end-8']();
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    await k3_event_end_kojo['event-end-9']();

    if (EraChara.get(target).talent.get(314) === 7) {
      await k3_event_end_kojo['event-end-10']();
    } else {
      await k3_event_end_kojo['event-end-11']();
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    await k3_event_end_kojo['event-end-12']();

    if (EraChara.get(target).talent.get(314) === 1) {
      await k3_event_end_kojo['event-end-13']({ SELF: sc() });
    } else {
      await k3_event_end_kojo['event-end-14']({ SELF: sc() });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    await k3_event_end_kojo['event-end-15']();

    if (EraChara.get(target).talent.get(314) === 1) {
      await k3_event_end_kojo['event-end-16']();
    } else {
      await k3_event_end_kojo['event-end-17']();
    }
    return 1;
  }
  return 0;
}

async function k3_kojo2(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target);
  const player_name = chara_name(era_flag.player);
  const master_name = chara_name(0);
  const sc = () => self_call(target);

  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    await k3_event_train_kojo['repeat-1']({ TARGET: target_name, SELF: sc() });
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    era_flag.kojo_switch === 2
  ) {
    await k3_event_train_kojo['repeat-2']();

    if (EraChara.get(target).talent.get(314) === 1) {
      await k3_event_train_kojo['repeat-3']({ TARGET: target_name });
    } else {
      await k3_event_train_kojo['repeat-4']({ TARGET: target_name });
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 0 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k3_event_train_kojo['repeat-5']();

    if (EraChara.get(target).talent.get(314) === 1) {
      await k3_event_train_kojo['repeat-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      if (EraChara.get(target).talent.get(317) === 4) {
        await k3_event_train_kojo['repeat-7']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      } else {
        await k3_event_train_kojo['repeat-8']({
          TARGET: target_name,
          SELF: sc(),
        });
      }
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 1 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k3_event_train_kojo['repeat-9']();

    if (EraChara.get(target).talent.get(314) === 1) {
      await k3_event_train_kojo['repeat-10']({ TARGET: target_name });
    } else {
      if (EraChara.get(target).talent.get(317) === 4) {
        await k3_event_train_kojo['repeat-11']({ TARGET: target_name });
      } else {
        await k3_event_train_kojo['repeat-12']({ TARGET: target_name });
      }
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k3_event_train_kojo['repeat-13']();

    if (EraChara.get(target).talent.get(314) === 1) {
      await k3_event_train_kojo['repeat-14']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else {
      if (EraChara.get(target).talent.get(317) === 4) {
        await k3_event_train_kojo['repeat-15']({ TARGET: target_name });
      } else {
        await k3_event_train_kojo['repeat-16']({ TARGET: target_name });
      }
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k3_event_train_kojo['repeat-17']();

    if (EraChara.get(target).talent.get(314) === 1) {
      await k3_event_train_kojo['repeat-18']({ TARGET: target_name });
    } else {
      if (
        EraChara.get(target).talent.get(317) === 4 &&
        era_flag.human_realm_invasion >= 5000
      ) {
        await k3_event_train_kojo['repeat-19']({
          TARGET: target_name,
          SELF: sc(),
        });
      } else {
        await k3_event_train_kojo['repeat-20']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k3_event_train_kojo['repeat-21']();

    if (EraChara.get(target).talent.get(314) === 7) {
      if (rand_n(3) === 0) {
        await k3_event_train_kojo['repeat-22']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (rand_n(2) === 0) {
        await k3_event_train_kojo['repeat-23']({ TARGET: target_name });
      } else {
        await k3_event_train_kojo['repeat-24']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
      }
    } else {
      if (rand_n(3) === 0) {
        await k3_event_train_kojo['repeat-25']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k3_event_train_kojo['repeat-26']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k3_event_train_kojo['repeat-27']({ SELF: sc() });
      }
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    await k3_event_train_kojo['repeat-28']();

    if (
      EraChara.get(target).cflag.get(230) >= 1 &&
      (EraChara.get(target).talent.get(190) === 1 ||
        EraChara.get(target).talent.get(191) === 1)
    ) {
      if (rand_n(3) === 0) {
        k3_event_train_kojo['repeat-29']();
        await k3_event_train_kojo['repeat-30']({ TARGET: target_name });
      } else if (rand_n(2) === 0) {
        k3_event_train_kojo['repeat-31']();
        await k3_event_train_kojo['repeat-32']({ TARGET: target_name });
      } else {
        k3_event_train_kojo['repeat-33']({ TARGET: target_name });
        await k3_event_train_kojo['repeat-34']({ TARGET: target_name });
      }
    } else if (EraChara.get(target).talent.get(314) === 1) {
      if (rand_n(3) === 0) {
        await k3_event_train_kojo['repeat-35']({ SELF: sc() });
      } else if (rand_n(2) === 0) {
        await k3_event_train_kojo['repeat-36']();
      } else {
        await k3_event_train_kojo['repeat-37']({ SELF: sc() });
      }
    } else {
      if (rand_n(3) === 0) {
        await k3_event_train_kojo['repeat-38']({ TARGET: target_name });
      } else if (rand_n(2) === 0) {
        await k3_event_train_kojo['repeat-39']({ TARGET: target_name });
      } else {
        await k3_event_train_kojo['repeat-40']({ TARGET: target_name });
      }
    }
    return 1;
  }
  return 0;
}

async function dog_kojo_3(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target);
  const master_name = chara_name(0);
  const sc = () => self_call(target);

  if (era_flag.selectcom === 0) {
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k3_dog_kojo['dog-1']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k3_dog_kojo['dog-2']({ SELF: sc() });
      } else if (EraChara.get(target).mark.get(2) === 3) {
        await k3_dog_kojo['dog-3']();
      } else if (EraChara.get(target).mark.get(2) >= 2) {
        await k3_dog_kojo['dog-4']({ SELF: sc() });
      } else {
        await k3_dog_kojo['dog-5']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).cflag.get(601) === 900 &&
        (EraChara.get(target).cflag.get(301) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-6']();
        EraChara.get(target).cflag.set(301, 8);
      } else if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-7']({ SELF: sc() });
        EraChara.get(target).cflag.set(301, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-8']();
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-9']();
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-10']();
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-11']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-12']();
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 1) {
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k3_dog_kojo['dog-13']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k3_dog_kojo['dog-14']();
      } else if (EraChara.get(target).talent.get(0) === 1) {
        await k3_dog_kojo['dog-15']();
      } else {
        await k3_dog_kojo['dog-16']();
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).cflag.get(601) === 900 &&
        (EraChara.get(target).cflag.get(302) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-17']();
        EraChara.get(target).cflag.set(302, 7);
      } else if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-18']();
        EraChara.get(target).cflag.set(302, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-19']();
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-20']({ MASTER: master_name });
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-21']();
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_dog_kojo['dog-22']();
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 5) {
    if (EraChara.get(target).cflag.get(306) === 0) {
      if (EraChara.get(target).talent.get(130) === 1) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k3_dog_kojo['dog-23']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k3_dog_kojo['dog-24']({ SELF: sc() });
        } else {
          await k3_dog_kojo['dog-25']();
        }
      } else if (EraChara.get(target).talent.get(136) === 1) {
        await k3_dog_kojo['dog-26']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k3_dog_kojo['dog-27']();
      } else {
        await k3_dog_kojo['dog-28']();
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).cflag.get(601) === 900 &&
        EraChara.get(target).talent.get(130) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-29']();
        EraChara.get(target).cflag.set(306, 8);
      } else if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).cflag.get(601) === 900 &&
        (EraChara.get(target).cflag.get(306) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-30']({ SELF: sc() });
        EraChara.get(target).cflag.set(306, 7);
      } else if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-31']();
        EraChara.get(target).cflag.set(306, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-32']();
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-33']();
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-34']();
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_dog_kojo['dog-35']();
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
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).cflag.get(601) === 900
      ) {
        k3_dog_kojo['dog-36']({ TARGET: target_name });
        await k3_dog_kojo['dog-37']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(136) === 1) {
        await k3_dog_kojo['dog-38']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k3_dog_kojo['dog-39']();
      } else {
        await k3_dog_kojo['dog-40']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k3_dog_kojo['dog-41']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k3_dog_kojo['dog-42']();
      } else {
        await k3_dog_kojo['dog-43']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          k3_dog_kojo['dog-44']();
        } else {
          k3_dog_kojo['dog-45']();
        }
        // 同一行输出：无后缀 PRINTFORM 链，
        // 是 RAND:2 二选一的插入段，PRINTFORMW 收行（#623）
        await era.printAndWait(
          `${target_name}` +
            (rand_n(2) === 0 ? `一脸陶醉的表情` : `专心地`) +
            `和野狗用舌头缠绕在一起了。`,
        );
        EraChara.get(target).cflag.set(307, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-46']();
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k3_dog_kojo['dog-47']();
        } else {
          await k3_dog_kojo['dog-48']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k3_dog_kojo['dog-49']();
        } else {
          await k3_dog_kojo['dog-50']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_dog_kojo['dog-51']();
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 9) {
    if (EraChara.get(target).cflag.get(310) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k3_dog_kojo['dog-52']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k3_dog_kojo['dog-53']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_dog_kojo['dog-54']();
      } else {
        await k3_dog_kojo['dog-55']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 5 || era_flag.kojo_switch === 2)
      ) {
        k3_dog_kojo['dog-56']();
        await k3_dog_kojo['dog-57']({ TARGET: target_name });
        EraChara.get(target).cflag.set(310, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-58']();
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-59']({ TARGET: target_name });
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-60']();
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_dog_kojo['dog-61']();
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 21) {
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(136) === 1) {
          k3_dog_kojo['dog-62']({ SELF: sc() });
          await k3_dog_kojo['dog-63']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k3_dog_kojo['dog-64']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_dog_kojo['dog-65']({ TARGET: target_name });
        } else {
          await k3_dog_kojo['dog-66']();
        }
      } else {
        if (EraChara.get(target).talent.get(136) === 1) {
          k3_dog_kojo['dog-67']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k3_dog_kojo['dog-68']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_dog_kojo['dog-69']();
        } else {
          await k3_dog_kojo['dog-70']();
        }
      }
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).tequip.get(53)) {
          k3_dog_kojo['dog-71']({ TARGET: target_name, SELF: sc() });
          await k3_dog_kojo['dog-72']();
        } else if (rand_n(3) === 0) {
          k3_dog_kojo['dog-73']({ TARGET: target_name });
          await k3_dog_kojo['dog-74']();
        } else if (rand_n(2) === 0) {
          k3_dog_kojo['dog-75']();
          await k3_dog_kojo['dog-76']({ TARGET: target_name });
        } else {
          k3_dog_kojo['dog-77']({ TARGET: target_name });
          await k3_dog_kojo['dog-78']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(322, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-79']();
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k3_dog_kojo['dog-80']({ TARGET: target_name });
        } else {
          await k3_dog_kojo['dog-81']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-82']();
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-83']();
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_dog_kojo['dog-84']({ TARGET: target_name });
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 27) {
    if (EraChara.get(target).cflag.get(328) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        k3_dog_kojo['dog-85']({ TARGET: target_name });

        await k3_dog_kojo['dog-86']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k3_dog_kojo['dog-87']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_dog_kojo['dog-88']();
      } else {
        await k3_dog_kojo['dog-89']();
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).tequip.get(53)) {
          k3_dog_kojo['dog-90']({ TARGET: target_name, SELF: sc() });
          await k3_dog_kojo['dog-91']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          k3_dog_kojo['dog-92']({ TARGET: target_name, SELF: sc() });
          await k3_dog_kojo['dog-93']({ TARGET: target_name });
        } else {
          k3_dog_kojo['dog-94']({ TARGET: target_name, SELF: sc() });
          await k3_dog_kojo['dog-95']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-96']({ SELF: sc() });
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-97']({ SELF: sc() });
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-98']();
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_dog_kojo['dog-99']();
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_dog_kojo['dog-100']();
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 56) {
    const family = EraChara.get(target).talent.get(320) || 0;
    const local_3 = Math.floor((family % 1000) / 100);
    const local_4 = Math.floor((family % 10000) / 1000);
    const local_5 = Math.floor((family % 1000000) / 100000);
    const local_6 = Math.floor((family % 10000000) / 1000000);
    const local_7 = Math.floor((family % 100000000) / 10000000);
    const local_8 = Math.floor((family % 1000000000) / 100000000);
    const local_9 = local_5 + local_6 + local_7 + local_8;

    if (EraChara.get(target).cflag.get(357) === 0) {
      if (EraChara.get(target).tequip.get(53)) {
        if (
          EraChara.get(target).talent.get(136) === 1 &&
          EraChara.get(target).cflag.get(601) === 900
        ) {
          await k3_dog_kojo['dog-101']({ TARGET: target_name, SELF: sc() });
          if (EraChara.get(target).talent.get(157)) {
            await k3_dog_kojo['dog-102']({ SELF: sc() });
          }
          await k3_dog_kojo['dog-103']({ TARGET: target_name, SELF: sc() });

          if (local_3 && local_4) {
            await k3_dog_kojo['dog-104']({ SELF: sc() });
          } else if (local_3) {
            await k3_dog_kojo['dog-105']({ SELF: sc() });
          } else if (local_4) {
            await k3_dog_kojo['dog-106']({ SELF: sc() });
          }

          if (local_9 > 0) {
            // 同一行输出：无后缀 PRINTFORM/PRINT 链，
            // 是 15 支兄弟姊妹称呼的 IF/ELSEIF（末支 ELSE 保底处理），
            // 的 PRINTFORMW 收行（#623）
            await era.printAndWait(
              `「${sc()}是有` +
                (local_5 && local_6 && local_7 && local_8
                  ? `姐姐，哥哥，弟弟，妹妹`
                  : local_5 && local_6 && local_7
                    ? `姐姐，哥哥，妹妹`
                    : local_5 && local_6 && local_8
                      ? `姐姐，哥哥，弟弟`
                      : local_5 && local_7 && local_8
                        ? `姐姐，弟弟，妹妹`
                        : local_6 && local_7 && local_8
                          ? `哥哥，弟弟，妹妹`
                          : local_5 && local_6
                            ? `姐姐和哥哥`
                            : local_5 && local_8
                              ? `姐姐和弟弟`
                              : local_5 && local_7
                                ? `姐姐和妹妹`
                                : local_6 && local_8
                                  ? `哥哥和弟弟`
                                  : local_6 && local_7
                                    ? `哥哥和妹妹`
                                    : local_7 && local_8
                                      ? `弟弟和妹妹`
                                      : local_5
                                        ? `姐姐`
                                        : local_6
                                          ? `哥哥`
                                          : local_7
                                            ? `妹妹`
                                            : local_8
                                              ? `弟弟`
                                              : `兄弟姐妹`) +
                `的♪」`,
            );

            if (local_5 && local_6) {
              await k3_dog_kojo['dog-107']({ TARGET: target_name });
            } else if (local_5) {
              await k3_dog_kojo['dog-108']({ TARGET: target_name });
            } else if (local_6) {
              await k3_dog_kojo['dog-109']({ TARGET: target_name });
            }

            if (local_7 && local_8) {
              await k3_dog_kojo['dog-110']();
            } else if (local_7) {
              await k3_dog_kojo['dog-111']();
            } else if (local_8) {
              await k3_dog_kojo['dog-112']();
            }
          }
        } else if (EraChara.get(target).talent.get(136) === 1) {
          await k3_dog_kojo['dog-113']({ TARGET: target_name, SELF: sc() });

          if (local_3 && local_4) {
            await k3_dog_kojo['dog-114']({ SELF: sc() });
          } else if (local_3) {
            await k3_dog_kojo['dog-115']({ SELF: sc() });
          } else if (local_4) {
            await k3_dog_kojo['dog-116']({ SELF: sc() });
          }

          if (local_9 > 0) {
            // 同一行输出：无后缀 PRINTFORM/PRINT 链，
            // 是 15 支兄弟姊妹称呼的 IF/ELSEIF（末支 ELSE 保底处理），
            // 的 PRINTFORMW 收行（#623）
            await era.printAndWait(
              `「${sc()}是有` +
                (local_5 && local_6 && local_7 && local_8
                  ? `姐姐，哥哥，弟弟，妹妹`
                  : local_5 && local_6 && local_7
                    ? `姐姐，哥哥，妹妹`
                    : local_5 && local_6 && local_8
                      ? `姐姐，哥哥，弟弟`
                      : local_5 && local_7 && local_8
                        ? `姐姐，弟弟，妹妹`
                        : local_6 && local_7 && local_8
                          ? `哥哥，弟弟，妹妹`
                          : local_5 && local_6
                            ? `姐姐和哥哥`
                            : local_5 && local_8
                              ? `姐姐和弟弟`
                              : local_5 && local_7
                                ? `姐姐和妹妹`
                                : local_6 && local_8
                                  ? `哥哥和弟弟`
                                  : local_6 && local_7
                                    ? `哥哥和妹妹`
                                    : local_7 && local_8
                                      ? `弟弟和妹妹`
                                      : local_5
                                        ? `姐姐`
                                        : local_6
                                          ? `哥哥`
                                          : local_7
                                            ? `妹妹`
                                            : local_8
                                              ? `弟弟`
                                              : `兄弟姐妹`) +
                `的♪」`,
            );

            if (local_5 && local_6) {
              await k3_dog_kojo['dog-117']({ TARGET: target_name });
            } else if (local_5) {
              await k3_dog_kojo['dog-118']({ TARGET: target_name });
            } else if (local_6) {
              await k3_dog_kojo['dog-119']({ TARGET: target_name });
            }

            if (local_7 && local_8) {
              await k3_dog_kojo['dog-120']();
            } else if (local_7) {
              await k3_dog_kojo['dog-121']();
            } else if (local_8) {
              await k3_dog_kojo['dog-122']();
            }
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k3_dog_kojo['dog-123']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_dog_kojo['dog-124']({ TARGET: target_name, SELF: sc() });
        } else {
          await k3_dog_kojo['dog-125']({ TARGET: target_name, SELF: sc() });
        }
      }
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53)) {
        if (
          EraChara.get(target).talent.get(136) === 1 &&
          EraChara.get(target).cflag.get(601) === 900 &&
          (EraChara.get(target).cflag.get(306) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_dog_kojo['dog-126']({ TARGET: target_name, SELF: sc() });
          if (EraChara.get(target).talent.get(157)) {
            await k3_dog_kojo['dog-127']({ SELF: sc() });
          }
          await k3_dog_kojo['dog-128']({ TARGET: target_name, SELF: sc() });

          if (local_3 && local_4) {
            await k3_dog_kojo['dog-129']({ SELF: sc() });
          } else if (local_3) {
            await k3_dog_kojo['dog-130']({ SELF: sc() });
          } else if (local_4) {
            await k3_dog_kojo['dog-131']({ SELF: sc() });
          }

          if (local_9 > 0) {
            // 同一行输出：无后缀 PRINTFORM/PRINT 链，
            // 是 15 支兄弟姊妹称呼的 IF/ELSEIF（末支 ELSE 保底处理），
            // 的 PRINTFORMW 收行（#623）
            await era.printAndWait(
              `「${sc()}是有` +
                (local_5 && local_6 && local_7 && local_8
                  ? `姐姐，哥哥，弟弟，妹妹`
                  : local_5 && local_6 && local_7
                    ? `姐姐，哥哥，妹妹`
                    : local_5 && local_6 && local_8
                      ? `姐姐，哥哥，弟弟`
                      : local_5 && local_7 && local_8
                        ? `姐姐，弟弟，妹妹`
                        : local_6 && local_7 && local_8
                          ? `哥哥，弟弟，妹妹`
                          : local_5 && local_6
                            ? `姐姐和哥哥`
                            : local_5 && local_8
                              ? `姐姐和弟弟`
                              : local_5 && local_7
                                ? `姐姐和妹妹`
                                : local_6 && local_8
                                  ? `哥哥和弟弟`
                                  : local_6 && local_7
                                    ? `哥哥和妹妹`
                                    : local_7 && local_8
                                      ? `弟弟和妹妹`
                                      : local_5
                                        ? `姐姐`
                                        : local_6
                                          ? `哥哥`
                                          : local_7
                                            ? `妹妹`
                                            : local_8
                                              ? `弟弟`
                                              : `兄弟姐妹`) +
                `的♪」`,
            );

            if (local_5 && local_6) {
              await k3_dog_kojo['dog-132']({ TARGET: target_name });
            } else if (local_5) {
              await k3_dog_kojo['dog-133']({ TARGET: target_name });
            } else if (local_6) {
              await k3_dog_kojo['dog-134']({ TARGET: target_name });
            }

            if (local_7 && local_8) {
              await k3_dog_kojo['dog-135']();
            } else if (local_7) {
              await k3_dog_kojo['dog-136']();
            } else if (local_8) {
              await k3_dog_kojo['dog-137']();
            }
          }

          EraChara.get(target).cflag.set(357, 6);
        } else if (
          EraChara.get(target).talent.get(136) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_dog_kojo['dog-138']({ TARGET: target_name, SELF: sc() });

          if (local_3 && local_4) {
            await k3_dog_kojo['dog-139']({ SELF: sc() });
          } else if (local_3) {
            await k3_dog_kojo['dog-140']({ SELF: sc() });
          } else if (local_4) {
            await k3_dog_kojo['dog-141']({ SELF: sc() });
          }

          if (local_9 > 0) {
            // 同一行输出：无后缀 PRINTFORM/PRINT 链，
            // 是 15 支兄弟姊妹称呼的 IF/ELSEIF（末支 ELSE 保底处理），
            // 的 PRINTFORMW 收行（#623）
            await era.printAndWait(
              `「${sc()}是有` +
                (local_5 && local_6 && local_7 && local_8
                  ? `姐姐，哥哥，弟弟，妹妹`
                  : local_5 && local_6 && local_7
                    ? `姐姐，哥哥，妹妹`
                    : local_5 && local_6 && local_8
                      ? `姐姐，哥哥，弟弟`
                      : local_5 && local_7 && local_8
                        ? `姐姐，弟弟，妹妹`
                        : local_6 && local_7 && local_8
                          ? `哥哥，弟弟，妹妹`
                          : local_5 && local_6
                            ? `姐姐和哥哥`
                            : local_5 && local_8
                              ? `姐姐和弟弟`
                              : local_5 && local_7
                                ? `姐姐和妹妹`
                                : local_6 && local_8
                                  ? `哥哥和弟弟`
                                  : local_6 && local_7
                                    ? `哥哥和妹妹`
                                    : local_7 && local_8
                                      ? `弟弟和妹妹`
                                      : local_5
                                        ? `姐姐`
                                        : local_6
                                          ? `哥哥`
                                          : local_7
                                            ? `妹妹`
                                            : local_8
                                              ? `弟弟`
                                              : `兄弟姐妹`) +
                `的♪」`,
            );

            if (local_5 && local_6) {
              await k3_dog_kojo['dog-142']({ TARGET: target_name });
            } else if (local_5) {
              await k3_dog_kojo['dog-143']({ TARGET: target_name });
            } else if (local_6) {
              await k3_dog_kojo['dog-144']({ TARGET: target_name });
            }

            if (local_7 && local_8) {
              await k3_dog_kojo['dog-145']();
            } else if (local_7) {
              await k3_dog_kojo['dog-146']();
            } else if (local_8) {
              await k3_dog_kojo['dog-147']();
            }
          }

          EraChara.get(target).cflag.set(357, 5);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_dog_kojo['dog-148']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_dog_kojo['dog-149']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k3_dog_kojo['dog-150']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(357, 2);
        }
      }
      return 0;
    }
  }
  return 0;
}

async function colosseum_kojo_3(rand) {
  void rand;
  const target = era_flag.target;
  const target_name = chara_name(target);
  const master_name = chara_name(0);
  const assi = era_flag.assi;
  const assi_name = assi >= 0 ? chara_name(assi) : '';
  const sc = () => self_call(target);
  const scf = () => self_call_first(target);

  if (era_flag.selectcom === 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await k3_colosseum_kojo['colosseum-1']({ TARGET: target_name });
    } else {
      await k3_colosseum_kojo['colosseum-2']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k3_colosseum_kojo['colosseum-3']({ TARGET: target_name });
      } else {
        await k3_colosseum_kojo['colosseum-4']({ TARGET: target_name });
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k3_colosseum_kojo['colosseum-5']({
          TARGET: target_name,
          MASTER: master_name,
          ASSISTANT: assi_name,
        });
      } else {
        await k3_colosseum_kojo['colosseum-6']({ TARGET: target_name });
      }
    }
    return 0;
  }

  if (era_flag.selectcom === 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k3_colosseum_kojo['colosseum-7']();
      // 同一行输出：无后缀 PRINTFORM 链，
      // 是两个 SIF 插入段（可都为假），PRINTFORMW 收行（#623）
      const assi_penis =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_band =
        EraChara.get(assi).talent.get(121) !== 1 &&
        EraChara.get(assi).talent.get(122) !== 1 &&
        (era_item.dildo.count || 0) === 1;
      await era.printAndWait(
        `${assi_name}用` +
          (assi_penis ? `大鸡巴` : assi_band ? `假阳具` : '') +
          `让${target_name}吸着，露出了愉悦的表情……`,
      );
    } else {
      await k3_colosseum_kojo['colosseum-8']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k3_colosseum_kojo['colosseum-9']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else {
      await k3_colosseum_kojo['colosseum-10']({
        TARGET: target_name,
        SELF: sc(),
      });
    }
    return 0;
  }

  if (era_flag.selectcom === 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k3_colosseum_kojo['colosseum-11']();
      // 与上一段同型（#623）
      const assi_penis =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_band =
        EraChara.get(assi).talent.get(121) !== 1 &&
        EraChara.get(assi).talent.get(122) !== 1 &&
        (era_item.dildo.count || 0) === 1;
      await era.printAndWait(
        `${assi_name}一边听着悲鸣一边用` +
          (assi_penis ? `大鸡巴` : assi_band ? `假阳具` : '') +
          `将${target_name}的小穴毫不留情地侵犯着……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k3_colosseum_kojo['colosseum-12']({ TARGET: target_name });
    } else {
      await k3_colosseum_kojo['colosseum-13']({
        TARGET: target_name,
        SELF: sc(),
        SELF_FIRST: scf(),
      });
    }
    return 0;
  }

  if (era_flag.selectcom === 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k3_colosseum_kojo['colosseum-14']();
      // 与上一段同型（#623）
      const assi_penis =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_band =
        EraChara.get(assi).talent.get(121) !== 1 &&
        EraChara.get(assi).talent.get(122) !== 1 &&
        (era_item.dildo.count || 0) === 1;
      await era.printAndWait(
        `${assi_name}一边听着悲鸣一边用` +
          (assi_penis ? `大鸡巴` : assi_band ? `假阳具` : '') +
          `将${target_name}的肛穴毫不留情地侵犯着……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k3_colosseum_kojo['colosseum-15']({ TARGET: target_name });
    } else {
      await k3_colosseum_kojo['colosseum-16']({
        TARGET: target_name,
        SELF: sc(),
        SELF_FIRST: scf(),
      });
    }
    return 0;
  }

  if (era_flag.selectcom === 51) {
    await k3_colosseum_kojo['colosseum-17']();
    return 0;
  }

  return 0;
}

async function kojo_message_palamcng_3(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target);
  const sc = () => self_call(target);
  const scf = () => self_call_first(target);
  let p = 0;
  let a_up = 0;

  if (era_flag.assi > 0 && era_flag.assiplay) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(899)) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) === 1) {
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

  p =
    (EraChara.get(target).param.get(3) || 0) +
    EraChara.get(target).delta.get(3);
  if (p > PALAMLV[2] && EraChara.get(target).cflag.get(221) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 50) {
        await k3_palamcng_kojo['palamcng-1']();
      } else {
        await k3_palamcng_kojo['palamcng-2']();
      }
    } else {
      if (era_flag.selectcom === 50) {
        await k3_palamcng_kojo['palamcng-3']();
      } else {
        await k3_palamcng_kojo['palamcng-4']();
      }
    }
    EraChara.get(target).cflag.set(221, 1);
  }

  p =
    (EraChara.get(target).param.get(5) || 0) +
    EraChara.get(target).delta.get(5);
  if (p > PALAMLV[2] && EraChara.get(target).cflag.get(222) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 51) {
        await k3_palamcng_kojo['palamcng-5']();
      } else {
        await k3_palamcng_kojo['palamcng-6']();
      }
    } else {
      if (era_flag.selectcom === 51) {
        await k3_palamcng_kojo['palamcng-7']();
      } else {
        await k3_palamcng_kojo['palamcng-8']();
      }
    }
    EraChara.get(target).cflag.set(222, 1);
  }

  p =
    (EraChara.get(target).param.get(8) || 0) +
    (EraChara.get(target).delta.get(8) || 0); // palam:8 无 train 门面
  if (p > PALAMLV[2] && EraChara.get(target).cflag.get(223) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k3_palamcng_kojo['palamcng-9']();
    } else {
      await k3_palamcng_kojo['palamcng-10']();
    }
    EraChara.get(target).cflag.set(223, 1);
  }

  p =
    (EraChara.get(target).param.get(10) || 0) +
    (EraChara.get(target).delta.get(10) || 0); // palam:10 无 train 门面

  if (p > PALAMLV[2] && EraChara.get(target).cflag.get(224) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k3_palamcng_kojo['palamcng-11']();
    } else {
      await k3_palamcng_kojo['palamcng-12']();
    }
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    (EraChara.get(target).nowex.get(0) || 0) > 0 &&
    EraChara.get(target).cflag.get(225) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k3_palamcng_kojo['palamcng-13']({ TARGET: target_name });
    } else {
      await k3_palamcng_kojo['palamcng-14']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(225, 1);
  }

  if (
    (EraChara.get(target).nowex.get(1) || 0) > 0 &&
    EraChara.get(target).cflag.get(226) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k3_palamcng_kojo['palamcng-15']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k3_palamcng_kojo['palamcng-16']({ TARGET: target_name });
    } else {
      await k3_palamcng_kojo['palamcng-17']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(226, 1);
  }

  if (
    (EraChara.get(target).nowex.get(2) || 0) > 0 &&
    EraChara.get(target).cflag.get(227) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      if (
        era_flag.selectcom === 46 &&
        EraChara.get(target).tequip.get(46) === 0 &&
        EraChara.get(target).abl.get(3) === 0
      ) {
        await k3_palamcng_kojo['palamcng-18']({ TARGET: target_name });
      } else {
        await k3_palamcng_kojo['palamcng-19']({ TARGET: target_name });
      }
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k3_palamcng_kojo['palamcng-20']({
        TARGET: target_name,
        SELF: sc(),
      });
    } else {
      if (
        era_flag.selectcom === 46 &&
        EraChara.get(target).tequip.get(46) &&
        EraChara.get(target).abl.get(3) === 0
      ) {
        await k3_palamcng_kojo['palamcng-21']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
        });
      } else if (
        era_flag.selectcom === 46 &&
        EraChara.get(target).tequip.get(46)
      ) {
        await k3_palamcng_kojo['palamcng-22']({
          TARGET: target_name,
          SELF: sc(),
        });
      } else if (
        era_flag.selectcom === 46 &&
        EraChara.get(target).tequip.get(46) === 0 &&
        EraChara.get(target).abl.get(3) === 0 &&
        // 参数变动口上跑在 SOURCE_CHECK 的扣减之后、引擎 nextTurnInTrain 之前：
        // 本回合的 LOSEBASE 还在 deltabase 里，读结算后的值才等于改动前
        base_settled(target, 1) === 0
      ) {
        await k3_palamcng_kojo['palamcng-23']({ TARGET: target_name });

        if (EraChara.get(target).talent.get(44) === 1) {
          await k3_palamcng_kojo['palamcng-24']();
        } else {
          await k3_palamcng_kojo['palamcng-25']();
        }
        await k3_palamcng_kojo['palamcng-26']({
          SELF: sc(),
          SELF_FIRST: scf(),
        });
      } else if (
        era_flag.selectcom === 46 &&
        EraChara.get(target).tequip.get(46) === 0 &&
        EraChara.get(target).abl.get(3) === 0
      ) {
        await k3_palamcng_kojo['palamcng-27']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
        });
      } else if (
        era_flag.selectcom === 46 &&
        EraChara.get(target).tequip.get(46) === 0
      ) {
        await k3_palamcng_kojo['palamcng-28']({ TARGET: target_name });
      } else {
        await k3_palamcng_kojo['palamcng-29']({ TARGET: target_name });
      }
    }
    EraChara.get(target).cflag.set(227, 1);
  }

  if (
    (EraChara.get(target).nowex.get(3) || 0) > 0 &&
    EraChara.get(target).cflag.get(228) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k3_palamcng_kojo['palamcng-30']({ TARGET: target_name });
    } else {
      await k3_palamcng_kojo['palamcng-31']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(228, 1);
  }

  a_up =
    EraChara.get(target).delta.get(11) + EraChara.get(target).delta.get(12);
  if (era_tflag.get(3) === 1 && EraChara.get(target).cflag.get(229) === 0) {
    if (era_tflag.get(20) === 1) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (a_up < 500 || era_tflag.get(150) === 1)
      ) {
        await k3_palamcng_kojo['palamcng-32']({
          TARGET: target_name,
          SELF: sc(),
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (a_up < 500 || era_tflag.get(150) === 1)
      ) {
        await k3_palamcng_kojo['palamcng-33']({ TARGET: target_name });
      } else {
        await k3_palamcng_kojo['palamcng-34']({
          TARGET: target_name,
          SELF: sc(),
        });
      }
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_palamcng_kojo['palamcng-35']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_palamcng_kojo['palamcng-36']({ SELF: sc() });
      } else {
        await k3_palamcng_kojo['palamcng-37']({
          TARGET: target_name,
          SELF: sc(),
        });
      }
    }
    EraChara.get(target).cflag.set(229, 1);
  }

  if (
    (((EraChara.get(target).nowex.get(0) || 0) &&
      EraChara.get(target).cflag.get(225) === 1) ||
      ((EraChara.get(target).nowex.get(1) || 0) &&
        EraChara.get(target).cflag.get(226) === 1) ||
      ((EraChara.get(target).nowex.get(2) || 0) &&
        EraChara.get(target).cflag.get(227) === 1) ||
      ((EraChara.get(target).nowex.get(3) || 0) &&
        EraChara.get(target).cflag.get(228) === 1)) &&
    (EraChara.get(target).talent.get(190) === 1 ||
      EraChara.get(target).talent.get(191) === 1)
  ) {
    if (EraChara.get(target).cflag.get(230) >= 100) {
      if (rand_n(3) === 0) {
        k3_palamcng_kojo['palamcng-38']();
        await k3_palamcng_kojo['palamcng-39']({ TARGET: target_name });
      } else if (rand_n(2) === 0) {
        k3_palamcng_kojo['palamcng-40']();
      } else {
        await k3_palamcng_kojo['palamcng-41']({ TARGET: target_name });
      }
    } else if (EraChara.get(target).cflag.get(230) === 75) {
      k3_palamcng_kojo['palamcng-42']();
      await k3_palamcng_kojo['palamcng-43']();
    } else {
      if (
        EraChara.get(target).talent.get(190) === 1 &&
        EraChara.get(target).talent.get(191) === 1
      ) {
        // 同一行输出：无后缀 PRINTFORM 链，
        // 是 RAND:2 二选一的插入段，PRINTFORMW 收行（#623）
        const both_holes = rand_n(2) === 0;
        await era.printAndWait(
          `「啊啊~…我的` +
            (both_holes ? `两个小穴` : `小穴还有屁股`) +
            `都要生出来、要生出来了啊~……啊啊~！！」`,
        );
      } else if (EraChara.get(target).talent.get(190) === 1) {
        if (rand_n(1) === 0) {
          await k3_palamcng_kojo['palamcng-44']();
        } else {
          await era.printAndWait('');
        }
      } else {
        if (rand_n(2) === 0) {
          await k3_palamcng_kojo['palamcng-45']();
        } else {
          await k3_palamcng_kojo['palamcng-46']({ TARGET: target_name });
        }
      }
    }
    EraChara.get(target).cflag.set(
      230,
      EraChara.get(target).cflag.get(230) + 1,
    );
  }
}

async function kojo_message_markcng_3(rand) {
  void rand;
  const target = era_flag.target;
  const target_name = chara_name(target);
  const sc = () => self_call(target);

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
      await k3_markcng_kojo['markcng-1']({ SELF: sc() });
    } else {
      await k3_markcng_kojo['markcng-2']();
    }
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) === 3 && EraChara.get(target).cflag.get(298) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k3_markcng_kojo['markcng-3']();
    } else {
      await k3_markcng_kojo['markcng-4']();
    }
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) === 3 && EraChara.get(target).cflag.get(299) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k3_markcng_kojo['markcng-5']({ SELF: sc() });
    } else {
      await k3_markcng_kojo['markcng-6']();
    }
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) === 3 && EraChara.get(target).cflag.get(300) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k3_markcng_kojo['markcng-7']({ TARGET: target_name });
    } else {
      await k3_markcng_kojo['markcng-8']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(300, 1);
  }
}

async function self_kojo_k3(ctx, rand) {
  void rand;
  const target = era_flag.target;
  const target_name = chara_name(target);
  const sc = () => self_call(target);
  const scf = () => self_call_first(target);
  const cstr2 = EraChara.get(target).cstr.get(2) || '';

  const q = ctx.q; // 自慰妄想对象（0 主人 / 1 助手 / 2 野狗）

  if (kojo_event.first_kiss_event === 1) {
    if (q === 1) {
      k3_self_kojo['self-1']({ TARGET: target_name, SELF: sc() });
    } else if (q === 2) {
      k3_self_kojo['self-2']({ TARGET: target_name, SELF: sc() });
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_self_kojo['self-3']();
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_self_kojo['self-4']();
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_self_kojo['self-5']();
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_self_kojo['self-6']();
        EraChara.get(target).cflag.set(261, 1);
      }
    }
  }

  if (kojo_event.first_kiss_event === 2) {
    if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(262) < 5 || era_flag.kojo_switch === 2)
    ) {
      await k3_self_kojo['self-7']();
      EraChara.get(target).cflag.set(262, 5);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(262) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k3_self_kojo['self-8']();
      EraChara.get(target).cflag.set(262, 4);
    } else if (
      EraChara.get(target).abl.get(33) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k3_self_kojo['self-9']();
      EraChara.get(target).cflag.set(262, 3);
    } else if (
      EraChara.get(target).abl.get(22) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k3_self_kojo['self-10']();
      EraChara.get(target).cflag.set(262, 2);
    } else if (
      EraChara.get(target).cflag.get(262) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k3_self_kojo['self-11']();
      EraChara.get(target).cflag.set(262, 1);
    }
  }

  if (kojo_event.first_kiss_event === 3) {
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(263) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k3_self_kojo['self-12']({ TARGET: target_name });
      EraChara.get(target).cflag.set(263, 4);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k3_self_kojo['self-13']({ TARGET: target_name, SELF: sc() });
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k3_self_kojo['self-14']({ TARGET: target_name });
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k3_self_kojo['self-15']();
      EraChara.get(target).cflag.set(263, 1);
    }
  }

  if (kojo_event.first_kiss_event === 4) {
    if (
      EraChara.get(target).abl.get(2) >= 4 &&
      (EraChara.get(target).cflag.get(264) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k3_self_kojo['self-16']();
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k3_self_kojo['self-17']();
      EraChara.get(target).cflag.set(264, 1);
    }
  }

  if (kojo_event.first_kiss_event === 5) {
    if (EraChara.get(target).cflag.get(265) < 1 || era_flag.kojo_switch === 2) {
      await k3_self_kojo['self-18']({ SELF: sc(), SELF_FIRST: scf() });
      EraChara.get(target).cflag.set(265, 1);
    }
  }

  if (kojo_event.first_kiss_event === 6) {
    if (EraChara.get(target).talent.get(136)) {
      await k3_self_kojo['self-19']({ TARGET: target_name, SELF: sc() });
    } else if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).mark.get(3) < 3
    ) {
      if (EraChara.get(target).talent.get(314) === 1) {
        await k3_self_kojo['self-20']({ TARGET: target_name });
        k3_self_kojo['self-21']();
        await k3_self_kojo['self-22']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(210) ||
        EraChara.get(target).talent.get(211)
      ) {
        await k3_self_kojo['self-23']({ TARGET: target_name });
      } else {
        await k3_self_kojo['self-24']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
        });
      }
    } else if (EraChara.get(target).mark.get(3) === 3) {
      await k3_self_kojo['self-25']();
    } else if (EraChara.get(target).talent.get(76)) {
      if (EraChara.get(target).talent.get(314) === 7) {
        await k3_self_kojo['self-26']({ TARGET: target_name });
      } else {
        await k3_self_kojo['self-27']();
      }
    } else {
      await k3_self_kojo['self-28']({ SELF: sc() });
    }
    era.print('');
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
        await k3_self_kojo['self-29']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k3_self_kojo['self-30']();
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k3_self_kojo['self-31']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
          CSTR2: cstr2,
        });
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k3_self_kojo['self-32']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
          CSTR2: cstr2,
        });
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k3_self_kojo['self-33']();
        } else {
          await k3_self_kojo['self-34']({ SELF: sc() });
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k3_self_kojo['self-35']({ SELF: sc(), SELF_FIRST: scf() });
      } else {
        await k3_self_kojo['self-36']({ SELF: sc(), SELF_FIRST: scf() });
      }
      EraChara.get(target).cflag.set(271, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k3_self_kojo['self-37']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k3_self_kojo['self-38']();
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k3_self_kojo['self-39']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
          CSTR2: cstr2,
        });
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k3_self_kojo['self-40']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
          CSTR2: cstr2,
        });
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k3_self_kojo['self-41']();
        } else {
          await k3_self_kojo['self-42']({ SELF: sc() });
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k3_self_kojo['self-43']({ SELF: sc(), SELF_FIRST: scf() });
      } else {
        await k3_self_kojo['self-44']({ SELF: sc(), SELF_FIRST: scf() });
      }
      EraChara.get(target).cflag.set(271, 1);
    }
  }

  if (kojo_event.first_kiss_event === 12) {
    if (EraChara.get(target).cflag.get(272) === 0) {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k3_self_kojo['self-45']();
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k3_self_kojo['self-46']({ SELF: sc() });
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k3_self_kojo['self-47']({ SELF: sc() });
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k3_self_kojo['self-48']({ SELF: sc() });
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k3_self_kojo['self-49']();
        } else {
          await k3_self_kojo['self-50']({ SELF: sc() });
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k3_self_kojo['self-51']();
      } else {
        await k3_self_kojo['self-52']({ SELF: sc() });
      }
      EraChara.get(target).cflag.set(272, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k3_self_kojo['self-53']();
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k3_self_kojo['self-54']({ SELF: sc() });
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k3_self_kojo['self-55']({ SELF: sc() });
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k3_self_kojo['self-56']({ SELF: sc() });
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k3_self_kojo['self-57']();
        } else {
          await k3_self_kojo['self-58']({ SELF: sc() });
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k3_self_kojo['self-59']();
      } else {
        await k3_self_kojo['self-60']({ SELF: sc() });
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
        await k3_self_kojo['self-61']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(154)) {
        await k3_self_kojo['self-62']({ TARGET: target_name });
      }
    }
    EraChara.get(target).cflag.set(273, 1);
  }

  if (kojo_event.first_kiss_event === 14) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      await k3_self_kojo['self-63']({ SELF: sc() });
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

async function dungeon_ryouzyoku_k3(rand) {
  void rand;
  const target = era_flag.target;
  const sc = () => self_call(target);
  const scf = () => self_call_first(target);

  if (EraChara.get(target).talent.get(0) === 1) {
    await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1']({ SELF: sc() });

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-3']({ SELF: sc() });

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-4']();
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-5']({ SELF: sc() });
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-6']();
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-7']();
    } else {
      await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-8']({
        SELF: sc(),
        SELF_FIRST: scf(),
      });
    }
  } else {
    await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-9']({ SELF: sc() });

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-10']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-11']({ SELF: sc() });

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-12']({ SELF: sc() });
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-13']({ SELF: sc() });
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-14']();
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-15']({ SELF: sc() });
    } else {
      await k3_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-16']({ SELF: sc() });
    }
  }

  return 0;
}

async function dungeon_ryouzyoku_after_k3(rand) {
  void rand;
  const target = era_flag.target;

  if (EraChara.get(target).talent.get(0) === 1) {
    await k3_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k3_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']();

      return 0;
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k3_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k3_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k3_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']();
    }
  } else {
    await k3_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k3_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']();

      return 0;
    }

    if (EraChara.get(target).exp.get(0) > 20) {
      await k3_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']();
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k3_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k3_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-10']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k3_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-11']();
    }
  }
}

async function benki_koujo_k3(rand) {
  void rand;
  const a = era_flag.target;
  const target_name = chara_name(a);

  if (era_flag.benki_behavior === 0) {
    if (era_flag.benki_common_sense === 1) {
      await k3_benki_kojo['benki-1']({ SELF: self_call(a) });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 1) {
    if (era_flag.benki_common_sense === 1) {
      await k3_benki_kojo['benki-2']({ SELF: self_call(a) });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 2) {
    if (era_flag.benki_common_sense === 1) {
      await k3_benki_kojo['benki-3']({ SELF: self_call(a) });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 3) {
    if (era_flag.benki_common_sense === 1) {
      await k3_benki_kojo['benki-4']({ SELF: self_call(a) });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 4) {
    if (era_flag.benki_common_sense === 1) {
      await k3_benki_kojo['benki-5']({ SELF: self_call(a) });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 5) {
    if (era_flag.benki_common_sense === 1) {
      await k3_benki_kojo['benki-6']({ SELF: self_call(a) });
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 6) {
    if (era_flag.benki_common_sense === 1) {
      // 「请」、对象名与收尾三行同属一行输出（与 K0 四处同型）；名字按 #599
      // 用插值接在 CALL 的位置，拼接基准让前缀行也进锁 B/D
      const player_name_benki = benki_mod.benki_player_name();
      await k3_benki_kojo['benki-7']({
        SELF: self_call(a),
        BENKI_PLAYER: player_name_benki,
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
      await k3_benki_kojo['benki-8']({
        TARGET: target_name,
        SELF: self_call(a),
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
  } else if (era_flag.benki_behavior === 9) {
    if (era_flag.benki_common_sense === 1) {
      await k3_benki_kojo['benki-9']({
        TARGET: target_name,
        SELF: self_call(a),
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
  } else if (era_flag.benki_behavior === 12) {
    if (era_flag.benki_common_sense === 1) {
      await k3_benki_kojo['benki-10']({
        TARGET: target_name,
        SELF: self_call(a),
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
  }

  return 0;
}

async function dungeon_victory_k3(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = ctx.target;
  const a = ctx.target;

  await k3_dungeon_victory_kojo['dungeon-victory-1']();

  if (
    EraChara.get(target).talent.get(21) === 1 ||
    EraChara.get(target).talent.get(22) === 1
  ) {
    await k3_dungeon_victory_kojo['dungeon-victory-2']();

    return 0;
  } else if (
    EraChara.get(target).talent.get(11) === 1 ||
    EraChara.get(target).talent.get(12) === 1 ||
    EraChara.get(target).talent.get(15) === 1 ||
    EraChara.get(target).talent.get(30) === 1 ||
    EraChara.get(target).talent.get(34) === 1
  ) {
    if (rand_n(3) === 0) {
      await k3_dungeon_victory_kojo['dungeon-victory-3']();
    } else if (rand_n(2) === 0) {
      await k3_dungeon_victory_kojo['dungeon-victory-4']();
    } else {
      await k3_dungeon_victory_kojo['dungeon-victory-5']();
    }
  } else if (
    EraChara.get(target).talent.get(10) === 1 ||
    EraChara.get(target).talent.get(26) === 1
  ) {
    await k3_dungeon_victory_kojo['dungeon-victory-6']();

    return 0;
  } else {
    if (rand_n(3) === 0) {
      await k3_dungeon_victory_kojo['dungeon-victory-7']();
    } else if (rand_n(2) === 0) {
      await k3_dungeon_victory_kojo['dungeon-victory-8']();
    } else {
      await k3_dungeon_victory_kojo['dungeon-victory-9']();
    }
  }

  if (
    (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) < 50 ||
    (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
  ) {
    await k3_dungeon_victory_kojo['dungeon-victory-10']();
  } else {
    await k3_dungeon_victory_kojo['dungeon-victory-11']();
  }

  return 0;
}

async function dungeon_attack_k3(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = ctx.target;
  const sc = () => self_call(target);

  if (EraChara.get(target).cflag.get(1) === 2) {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k3_dungeon_attack_kojo['dungeon-attack-1']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (EraChara.get(target).talent.get(278)) {
        await k3_dungeon_attack_kojo['dungeon-attack-2']({ SELF: sc() });
      } else if (rand_n(3) === 0) {
        await k3_dungeon_attack_kojo['dungeon-attack-3']();
      } else if (rand_n(2) === 0) {
        await k3_dungeon_attack_kojo['dungeon-attack-4']();
      } else {
        await k3_dungeon_attack_kojo['dungeon-attack-5']({ SELF: sc() });
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      if (EraChara.get(target).talent.get(256)) {
        await k3_dungeon_attack_kojo['dungeon-attack-6']();
      } else {
        await k3_dungeon_attack_kojo['dungeon-attack-7']();
      }

      return 0;
    } else {
      if (EraChara.get(target).talent.get(258)) {
        await k3_dungeon_attack_kojo['dungeon-attack-8']({ SELF: sc() });
      } else if (rand_n(3) === 0) {
        await k3_dungeon_attack_kojo['dungeon-attack-9']();
      } else if (rand_n(2) === 0) {
        await k3_dungeon_attack_kojo['dungeon-attack-10']({ SELF: sc() });
      } else {
        await k3_dungeon_attack_kojo['dungeon-attack-11']();
      }
    }
  } else {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k3_dungeon_attack_kojo['dungeon-attack-12']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k3_dungeon_attack_kojo['dungeon-attack-13']();
      } else if (rand_n(2) === 0) {
        await k3_dungeon_attack_kojo['dungeon-attack-14']();
      } else {
        await k3_dungeon_attack_kojo['dungeon-attack-15']({ SELF: sc() });
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k3_dungeon_attack_kojo['dungeon-attack-16']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k3_dungeon_attack_kojo['dungeon-attack-17']();
      } else if (rand_n(2) === 0) {
        await k3_dungeon_attack_kojo['dungeon-attack-18']();
      } else {
        await k3_dungeon_attack_kojo['dungeon-attack-19']();
      }
    }
  }

  return 0;
}

async function ntr_koujo_k3(rand, p_arg = 0) {
  const target = era_flag.target;
  const target_name = chara_name(target);
  const master_name = chara_name(0);
  const sc = () => self_call(target);
  let p = 0;

  p = p_arg;

  if (EraChara.get(target).cflag.get(650) === 0) {
    EraChara.get(target).cflag.set(650, 1);
  }

  if (p === 1) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k3_ntr_kojo['ntr-1']({ TARGET: target_name, MASTER: master_name });
    } else {
      await k3_ntr_kojo['ntr-2']();
    }
    EraChara.get(target).cflag.set(651, 1);
  } else if (p === 2) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k3_ntr_kojo['ntr-3']();
    } else {
      await k3_ntr_kojo['ntr-4']();
    }
    EraChara.get(target).cflag.set(652, 1);
  } else if (p === 3) {
    if (EraChara.get(target).talent.get(136)) {
      await k3_ntr_kojo['ntr-5']({ SELF: sc() });
    } else if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k3_ntr_kojo['ntr-6']();
    } else {
      await k3_ntr_kojo['ntr-7']();
    }
    EraChara.get(target).cflag.set(653, 1);
  } else if (p === 4) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k3_ntr_kojo['ntr-8']();
    } else {
      await k3_ntr_kojo['ntr-9']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(654, 1);
  } else if (p === 5) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k3_ntr_kojo['ntr-10']({ SELF: sc() });
    } else {
      await k3_ntr_kojo['ntr-11']();
    }
    EraChara.get(target).cflag.set(655, 1);
  } else if (p === 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k3_ntr_kojo['ntr-12']();
    } else {
      await k3_ntr_kojo['ntr-13']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(656, 1);
  } else if (p === 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k3_ntr_kojo['ntr-14']({ TARGET: target_name, SELF: sc() });
    } else {
      await k3_ntr_kojo['ntr-15']({ SELF: sc() });
    }
    EraChara.get(target).cflag.set(657, 1);
  } else if (p === 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      if (EraChara.get(target).cflag.get(102) === 1) {
        await k3_ntr_kojo['ntr-16']();
      } else {
        await k3_ntr_kojo['ntr-17']({ SELF: sc() });
      }
    } else {
      await k3_ntr_kojo['ntr-18']({ SELF: sc() });
    }
  }
  return 0;
}

async function exucution_koujo_k3(event_no) {
  const target = era_flag.target;
  const sc = () => self_call(target);

  if (event_no === 4) {
    await k3_execution_kojo['execution-1']({ SELF: sc() });
  } else if (event_no === 5) {
    await k3_execution_kojo['execution-2']({ SELF: sc() });
  } else if (event_no === 6) {
    await k3_execution_kojo['execution-3']({ SELF: sc() });
  } else if (event_no === 7) {
    await era.printAndWait('');
  }
}

async function museum_koujo_k3(event_no) {
  const target = era_flag.target;
  const sc = () => self_call(target);

  if (event_no === 0) {
    await k3_museum_kojo['museum-1']({ SELF: sc() });
  } else if (event_no === 1) {
    await k3_museum_kojo['museum-2']();
  } else if (event_no === 2) {
    await era.printAndWait('');
  } else if (event_no === 3) {
    await k3_museum_kojo['museum-3']();
  } else if (event_no === 4) {
    await k3_museum_kojo['museum-4']({ SELF: sc() });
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

async function banishment_koujo_k3(event_no) {
  const target = era_flag.target;
  const sc = () => self_call(target);

  if (event_no === 0) {
    await k3_banishment_kojo['banishment-1']({ SELF: sc() });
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

async function public_exucution_koujo_k3(event_no) {
  const target = era_flag.target;
  const sc = () => self_call(target);

  if (event_no === 0) {
    await k3_public_execution_kojo['public-execution-1']({ SELF: sc() });
  } else if (event_no === 1) {
    await k3_public_execution_kojo['public-execution-2']();
  } else if (event_no === 2) {
    await era.printAndWait('');
  }
}

async function grotesque_koujo_k3(event_no) {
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

async function enterenemy_koujo_k3(ctx, rand) {
  void rand;
  const a = ctx.target;

  if (
    EraChara.get(a).talent.get(21) === 1 ||
    EraChara.get(a).talent.get(22) === 1
  ) {
    await k3_enterenemy_kojo['enterenemy-1']({ SELF: self_call(a) });
  } else if (
    EraChara.get(a).talent.get(11) === 1 ||
    EraChara.get(a).talent.get(12) === 1 ||
    EraChara.get(a).talent.get(15) === 1 ||
    EraChara.get(a).talent.get(30) === 1 ||
    EraChara.get(a).talent.get(34) === 1
  ) {
    await k3_enterenemy_kojo['enterenemy-2']({ SELF: self_call(a) });
  } else if (
    EraChara.get(a).talent.get(10) === 1 ||
    EraChara.get(a).talent.get(26) === 1
  ) {
    await k3_enterenemy_kojo['enterenemy-3']({
      SELF: self_call(a),
      SELF_FIRST: self_call_first(a),
    });
  } else {
    await k3_enterenemy_kojo['enterenemy-4']({ SELF: self_call(a) });
  }
}

async function gohoubi_request_koujo_k3(cid) {
  const a = cid;

  if (EraChara.get(a).cflag.get(504) === 0) {
    await k3_gohoubi_request_kojo['gohoubi-request-1']({ SELF: self_call(a) });
  } else if (
    EraChara.get(a).cflag.get(504) === 1 ||
    EraChara.get(a).cflag.get(504) === 2 ||
    EraChara.get(a).cflag.get(504) === 3
  ) {
    // 同一行输出：无后缀 PRINTFORM 链，
    // 是三选一的野兽名，PRINTFORMW 收行（#623）
    const beast =
      EraChara.get(a).cflag.get(504) === 1
        ? `狗`
        : EraChara.get(a).cflag.get(504) === 2
          ? `猪`
          : `马`;
    await era.printAndWait(
      `「${self_call(a)}…这场战斗完后想要跟…` +
        beast +
        `交配想得受不了了~…！」`,
    );
  } else if (EraChara.get(a).cflag.get(504) === 4) {
    await k3_gohoubi_request_kojo['gohoubi-request-2']({ SELF: self_call(a) });
  } else if (EraChara.get(a).cflag.get(504) === 5) {
    await k3_gohoubi_request_kojo['gohoubi-request-3']({ SELF: self_call(a) });
  } else if (EraChara.get(a).cflag.get(504) === 6) {
    await k3_gohoubi_request_kojo['gohoubi-request-4']({ SELF: self_call(a) });
  } else if (EraChara.get(a).cflag.get(504) === 7) {
    await k3_gohoubi_request_kojo['gohoubi-request-5']({ SELF: self_call(a) });
  } else if (EraChara.get(a).cflag.get(504) === 8) {
    await k3_gohoubi_request_kojo['gohoubi-request-6']({ SELF: self_call(a) });
  } else if (EraChara.get(a).cflag.get(504) === 9) {
    await k3_gohoubi_request_kojo['gohoubi-request-7']();
  }
}

async function gohoubi_after_koujo_k3(cid, choice) {
  const a = cid;

  if (choice === 0) {
    await k3_gohoubi_after_kojo['gohoubi-after-1']({ SELF: self_call(a) });
  } else if (choice === 1) {
    await k3_gohoubi_after_kojo['gohoubi-after-2']({ SELF: self_call(a) });
  } else if (choice === 2) {
    if (EraChara.get(a).cflag.get(504) === 0) {
      await k3_gohoubi_after_kojo['gohoubi-after-3']({ SELF: self_call(a) });
    } else if (EraChara.get(a).cflag.get(504) === 1) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k3_gohoubi_after_kojo['gohoubi-after-4']({ SELF: self_call(a) });
      } else {
        await k3_gohoubi_after_kojo['gohoubi-after-5']({ SELF: self_call(a) });
      }
    } else if (EraChara.get(a).cflag.get(504) === 2) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k3_gohoubi_after_kojo['gohoubi-after-6']({ SELF: self_call(a) });
      } else {
        await k3_gohoubi_after_kojo['gohoubi-after-7']({ SELF: self_call(a) });
      }
    } else if (EraChara.get(a).cflag.get(504) === 3) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k3_gohoubi_after_kojo['gohoubi-after-8']({ SELF: self_call(a) });
      } else {
        await k3_gohoubi_after_kojo['gohoubi-after-9']({ SELF: self_call(a) });
      }
    } else if (EraChara.get(a).cflag.get(504) === 4) {
      await k3_gohoubi_after_kojo['gohoubi-after-10']();
    } else if (EraChara.get(a).cflag.get(504) === 5) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k3_gohoubi_after_kojo['gohoubi-after-11']({ SELF: self_call(a) });
      } else {
        await k3_gohoubi_after_kojo['gohoubi-after-12']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 6) {
      await k3_gohoubi_after_kojo['gohoubi-after-13']({ SELF: self_call(a) });
    } else if (EraChara.get(a).cflag.get(504) === 7) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k3_gohoubi_after_kojo['gohoubi-after-14']();
      } else {
        await k3_gohoubi_after_kojo['gohoubi-after-15']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 8) {
      await k3_gohoubi_after_kojo['gohoubi-after-16']();
    } else if (EraChara.get(a).cflag.get(504) === 9) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k3_gohoubi_after_kojo['gohoubi-after-17']();
      } else {
        await k3_gohoubi_after_kojo['gohoubi-after-18']();
      }
    } else {
      /* empty — ELSE 无输出 */
    }
  }
}

async function osioski_koujo_k3(cid, choice) {
  const a = cid;

  if (choice === 0) {
    await k3_osioski_kojo['osioski-1']();
  } else if (choice === 1) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k3_osioski_kojo['osioski-2']();
    } else {
      await k3_osioski_kojo['osioski-3']();
    }
  } else if (choice === 2) {
    if (EraChara.get(a).abl.get(17) >= 4) {
      await k3_osioski_kojo['osioski-4']({ SELF: self_call(a) });
    } else {
      await k3_osioski_kojo['osioski-5']();
    }
  } else if (choice === 3) {
    if (EraChara.get(a).abl.get(17) >= 6) {
      await k3_osioski_kojo['osioski-6']();
    } else {
      await k3_osioski_kojo['osioski-7']();
    }
  } else if (choice === 4) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k3_osioski_kojo['osioski-8']({ SELF: self_call(a) });
    } else {
      await k3_osioski_kojo['osioski-9']();
    }
  } else if (choice === 5) {
    if (
      EraChara.get(a).talent.get(88) === 1 ||
      EraChara.get(a).talent.get(76) === 1
    ) {
      await k3_osioski_kojo['osioski-10']({ SELF: self_call(a) });
    } else {
      await k3_osioski_kojo['osioski-11']();
    }
  } else if (choice === 6) {
    await k3_osioski_kojo['osioski-12']({ SELF: self_call(a) });
  } else if (choice === 7) {
    await k3_osioski_kojo['osioski-13']();
  } else if (choice === 8) {
    await k3_osioski_kojo['osioski-14']();
  } else if (choice === 9) {
    await k3_osioski_kojo['osioski-15']();
  }
}
// #570 起返回语尾文字、不打印（PRINT 不换行，由调用方拼进同一行）。
// 形参序修正为 (arg_0, rand)：#403 起曾写反成 (rand, arg_0 = 0)，族实参
// [arg0, rand] 反接后真调用即 TypeError（当时登记的
// GOBI_KOUJO 行，随这张工单修正）。
/**
 * gobi_koujo_k3：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 3 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做（#570）。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg_0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k3(arg_0, rand) {
  return gobi_text(3, arg_0, rand);
}

/**
 * K3 高貴的口上子类（#855：与 KojoK4 同款，钩子各自转交本文件的口上本体）。
 *
 * 每个钩子都是**一行转交、实参原样透传**：迁移前族注册的第二参就是这些本体
 * （`self_kojo_family.register(3, self_kojo_k3)` 之类），所以调用形状与台词本体
 * 一字未动。本类因此成了「K3 在哪些时机说话」的唯一清单——没覆盖的钩子落到
 * 基类的默认实现（不输出）。
 *
 * == 头部检查去哪了（#861） ==
 *
 * K3 的七道检查（含死斗场 → colosseum_kojo_3、兽奸 → dog_kojo_3 两道岔路，兽奸在崩坏前）现在住在 `header_checks()`，由基类模板方法先查后分支。模块导出的 `kojo_message_com_3` 是薄壳，走基类的同一条路径，存量用例直调它（死斗场档就是这么断言的）来驱动检查本身，断言不变。
 */
class KojoK3 extends KojoBase {
  /**
   * 头部检查（迁移前巨型函数的前段，顺序与集合照旧）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<boolean>} true = 继续说，false = 本回合不响
   */
  async header_checks(rand) {
    const { rand_n, target } = bind_ctx(rand);
    // 死斗场中は専用口上
    if (EraChara.get(target).tequip.get(55)) {
      await colosseum_kojo_3(rand_n);
      return false;
    }

    // 助手が調教した時に口上をスキップする
    if (era_flag.assi > 0 && era_flag.assiplay) {
      return false;
    }

    // 口塞着用時（SELECTCOM == 45 自己说话不算）
    if (EraChara.get(target).tequip.get(45) && era_flag.selectcom !== 45) {
      return false;
    }

    // 失神時（TFLAG:899）
    if (era_tflag.get(899)) {
      return false;
    }

    // 兽奸PLAY中は専用口上
    if (EraChara.get(target).tequip.get(89)) {
      await dog_kojo_3(rand_n);
      return false;
    }

    // 崩坏した場合（TALENT:9）
    if (EraChara.get(target).talent.get(9) === 1) {
      return false;
    }

    // 触手調教中（TEQUIP:90）
    if (EraChara.get(target).tequip.get(90)) {
      return false;
    }
    return true;
  }

  /**
   * 指令分支体：按 SELECTCOM 从工厂反查 com_<编号> 方法（#861）。
   * 没有对应方法的指令静默返回 0，与拆分前没有命中分支一致。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<number>} 0（调用方不读）
   */
  async select_com(rand) {
    return run_select_com(this, rand);
  }

  async kojo_message_palamcng(...args) {
    return kojo_message_palamcng_3(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_3(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k3(...args);
  }

  /** 兽奸专用（由 kojo_message_com_3 的头部检查岔入） */
  async dog_kojo(...args) {
    return dog_kojo_3(...args);
  }

  /** 死斗场专用（同上） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_3(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k3(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k3(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k3(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k3(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k3(...args);
  }

  async ntr_koujo(...args) {
    return ntr_koujo_k3(...args);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k3(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k3(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k3(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k3(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k3(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k3(...args);
  }

  /** 奖赏请求：迁移前的族注册不带实参（rand 恒 undefined），照旧 */
  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k3(...args);
  }

  /** 奖赏结算后：迁移前的族注册只接 (cid, choice)，rand 传 undefined（照旧） */
  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k3(...args);
  }

  /** 惩罚结算后：同 gohoubi_after_koujo 的实参形状（照旧） */
  async osioski_koujo(...args) {
    return osioski_koujo_k3(...args);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k3(...args);
  }

  /**
   * EVENTTRAIN：调教开始时的口上（#859 起由工厂按性格编号分发一次，
   * 不再每个性格各注册一份处理器）。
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

  // ===== 指令口上：一个 COM 一个方法（#861，由工厂按枚举反查）=====

  /** COM 0：爱抚 */
  async com_0(rand) {
    const { rand_n, target, target_name, player_name, master_name, sc, scf } =
      bind_ctx(rand);
    const mark = (i) => EraChara.get(target).mark.get(i) || 0;

    // 初めて（CFLAG:301 == 0）
    if (EraChara.get(target).cflag.get(301) === 0) {
      // 屈服刻印Lv2以上
      if (mark(2) >= 2) {
        await k3_com_kojo['com-0-1']();
      } else {
        await k3_com_kojo['com-0-2']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    }

    // 二回目以降
    // 淫乱（TALENT:76）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(301) <= 599 || era_flag.kojo_switch === 2)
    ) {
      // ;;ランダムで口上が変化する
      if (rand_n(3) === 0) {
        await k3_com_kojo['com-0-3']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k3_com_kojo['com-0-4']();
        k3_com_kojo['com-0-5']({ TARGET: target_name, PLAYER: player_name }); // PRINTFORML
        await k3_com_kojo['com-0-6']({ TARGET: target_name });
      } else {
        await k3_com_kojo['com-0-7']();
        k3_com_kojo['com-0-8']({ TARGET: target_name, PLAYER: player_name }); // PRINTFORML
        await k3_com_kojo['com-0-9']({ TARGET: target_name, SELF: sc() });
      }
      EraChara.get(target).cflag.set(301, 600);
    } else if (
      // 爱慕（TALENT:85）
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(301) <= 499 || era_flag.kojo_switch === 2)
    ) {
      // ;;ランダムで口上が変化する
      if (rand_n(3) === 0) {
        await k3_com_kojo['com-0-10']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
          MASTER: master_name,
        });
      } else if (rand_n(2) === 0) {
        await k3_com_kojo['com-0-11']({ PLAYER: player_name });
        k3_com_kojo['com-0-12']({ TARGET: target_name, PLAYER: player_name }); // PRINTFORML
        k3_com_kojo['com-0-13'](); // PRINTFORML
        await k3_com_kojo['com-0-14']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k3_com_kojo['com-0-15']({ PLAYER: player_name });
        k3_com_kojo['com-0-16']({ TARGET: target_name, PLAYER: player_name }); // PRINTFORML
        await k3_com_kojo['com-0-17']({ SELF: sc(), PLAYER: player_name });
      }
      EraChara.get(target).cflag.set(301, 500);
    } else if (
      // 屈服刻印Lv3（百位 4xx 阶段，个位数推进）
      mark(2) === 3 &&
      (EraChara.get(target).cflag.get(301) <= 399 || era_flag.kojo_switch === 2)
    ) {
      // ;;追記者／回数で口上が進む
      if (EraChara.get(target).cflag.get(301) <= 400) {
        // ;;快乐刻印Lv3
        if (mark(1) === 3) {
          await k3_com_kojo['com-0-18']({ SELF: sc(), SELF_FIRST: scf() });
          k3_com_kojo['com-0-19']({ TARGET: target_name }); // PRINTFORML
          await k3_com_kojo['com-0-20']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await k3_com_kojo['com-0-21']();
        }
        EraChara.get(target).cflag.set(301, 401);
      } else if (EraChara.get(target).cflag.get(301) === 401) {
        // ;;快乐刻印Lv3
        if (mark(1) === 3) {
          await k3_com_kojo['com-0-22']();
          k3_com_kojo['com-0-23']({ TARGET: target_name }); // PRINTFORML
          await k3_com_kojo['com-0-24']({ SELF: sc() });
        } else {
          await k3_com_kojo['com-0-25']();
          k3_com_kojo['com-0-26']({ TARGET: target_name }); // PRINTFORML
          await k3_com_kojo['com-0-27']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(301, 402);
      } else if (EraChara.get(target).cflag.get(301) === 402) {
        await k3_com_kojo['com-0-28']();
        k3_com_kojo['com-0-29']({ TARGET: target_name }); // PRINTFORML
        await k3_com_kojo['com-0-30']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(301, 403);
      } else {
        // ;;ランダムで口上が変化する
        if (rand_n(3) === 0) {
          await k3_com_kojo['com-0-31']({ SELF: sc() }); // （%SELF_CALL(TARGET, 1)% 与 %SELF_CALL(TARGET)% 同值）
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-0-32']({ SELF: sc() });
        } else {
          await k3_com_kojo['com-0-33']();
        }
      }
    } else if (
      // 屈服刻印Lv2＆快乐刻印Lv3（百位 3xx 阶段）
      mark(2) === 2 &&
      mark(1) === 3 &&
      (EraChara.get(target).cflag.get(301) <= 299 || era_flag.kojo_switch === 2)
    ) {
      // ;;追記者／回数で口上が進む
      if (EraChara.get(target).cflag.get(301) <= 300) {
        await k3_com_kojo['com-0-34']();
        k3_com_kojo['com-0-35']({ TARGET: target_name }); // PRINTFORML
        await k3_com_kojo['com-0-36']();
        EraChara.get(target).cflag.set(301, 301);
      } else if (EraChara.get(target).cflag.get(301) === 301) {
        await k3_com_kojo['com-0-37']();
        k3_com_kojo['com-0-38']({ TARGET: target_name, PLAYER: player_name }); // PRINTFORML
        await k3_com_kojo['com-0-39']({ SELF: sc(), PLAYER: player_name });
        EraChara.get(target).cflag.set(301, 302);
      } else if (EraChara.get(target).cflag.get(301) === 302) {
        await k3_com_kojo['com-0-40']();
        k3_com_kojo['com-0-41']({ TARGET: target_name }); // PRINTFORML
        await k3_com_kojo['com-0-42']({ SELF: sc(), SELF_FIRST: scf() });
        EraChara.get(target).cflag.set(301, 303);
      } else {
        // ;;ランダムで口上が変化する
        if (rand_n(3) === 0) {
          await k3_com_kojo['com-0-43']();
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-0-44']();
        } else {
          await k3_com_kojo['com-0-45']();
        }
      }
    } else if (
      // それ以外（百位 2xx 阶段；典型样本在此）
      mark(2) <= 1 &&
      (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
    ) {
      // ;;追記者／回数で口上が進む
      if (EraChara.get(target).cflag.get(301) <= 200) {
        // ;;快乐刻印Lv3 分档
        if (mark(1) === 3) {
          await k3_com_kojo['com-0-46']();
          k3_com_kojo['com-0-47']({ TARGET: target_name }); // PRINTFORML
          await k3_com_kojo['com-0-48']({ PLAYER: player_name });
        } else {
          await k3_com_kojo['com-0-49']();
        }
        EraChara.get(target).cflag.set(301, 201);
      } else if (EraChara.get(target).cflag.get(301) === 201) {
        // ;;快乐刻印Lv3
        if (mark(1) === 3) {
          await k3_com_kojo['com-0-50']();
        } else {
          await k3_com_kojo['com-0-51']();
        }
        k3_com_kojo['com-0-52']({ TARGET: target_name }); // PRINTFORML
        await k3_com_kojo['com-0-53']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(301, 202);
      } else if (EraChara.get(target).cflag.get(301) === 202) {
        // ;;快乐刻印Lv3
        if (mark(1) === 3) {
          await k3_com_kojo['com-0-54']();
          k3_com_kojo['com-0-55']({ TARGET: target_name }); // PRINTFORML
          await k3_com_kojo['com-0-56']({ TARGET: target_name });
        } else {
          await k3_com_kojo['com-0-57']();
          k3_com_kojo['com-0-58']({ TARGET: target_name }); // PRINTFORML
          await k3_com_kojo['com-0-59']();
        }
        await k3_com_kojo['com-0-60']();
        EraChara.get(target).cflag.set(301, 203);
      } else {
        // ;;ランダムで口上が変化する——样本记录
        if (rand_n(3) === 0) {
          await k3_com_kojo['com-0-61']();
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-0-62']({ TARGET: target_name }); // 与样本比对（test/kojo-k3-noble.test.js）
        } else {
          await k3_com_kojo['com-0-63']();
        }
      }
    }
    return 0;
  }

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    const mark = (i) => EraChara.get(target).mark.get(i) || 0;

    // 初めて（CFLAG:302 == 0）
    if (EraChara.get(target).cflag.get(302) === 0) {
      // 处女分档
      if (EraChara.get(target).talent.get(0) === 1) {
        await k3_com_kojo['com-1-1']();
      } else {
        await k3_com_kojo['com-1-2']();
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    }

    // 二回目以降
    // 淫乱（TALENT:76）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-1-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(302, 5);
    } else if (
      // 爱慕（TALENT:85）
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-1-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(302, 4);
    } else if (
      // 屈服刻印Lv3
      mark(2) === 3 &&
      (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-1-5']();
      EraChara.get(target).cflag.set(302, 3);
    } else if (
      EraChara.get(target).cflag.get(302) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（屈服刻印Lv3未満）
      await k3_com_kojo['com-1-6']();
      EraChara.get(target).cflag.set(302, 2);
    }
    return 0;
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    const p =
      EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3); // P = PALAM:3 + UP:3

    // 初めて（CFLAG:303 == 0）
    if (EraChara.get(target).cflag.get(303) === 0) {
      await k3_com_kojo['com-2-1']();
      EraChara.get(target).cflag.set(303, 1);
      return 0;
    }

    // 二回目以降
    // 淫乱+润滑Lv2以上
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      p >= PALAMLV[2] &&
      (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-2-2']({ TARGET: target_name });
      EraChara.get(target).cflag.set(303, 7);
    } else if (
      // 淫乱+润滑Lv2未満
      EraChara.get(target).talent.get(76) === 1 &&
      p < PALAMLV[2] &&
      (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-2-3']({ TARGET: target_name });
      EraChara.get(target).cflag.set(303, 6);
    } else if (
      // 爱慕+润滑Lv2以上
      EraChara.get(target).talent.get(85) === 1 &&
      p >= PALAMLV[2] &&
      (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-2-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(303, 5);
    } else if (
      // 爱慕+润滑Lv2未満
      EraChara.get(target).talent.get(85) === 1 &&
      p < PALAMLV[2] &&
      (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-2-5']();
      EraChara.get(target).cflag.set(303, 4);
    } else if (
      // 润滑Lv2以上＋A感覚Lv3以上
      p >= PALAMLV[2] &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-2-6']({ TARGET: target_name });
      EraChara.get(target).cflag.set(303, 3);
    } else if (
      EraChara.get(target).cflag.get(303) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、润滑Lv2未満、A感覚Lv3未満）
      await k3_com_kojo['com-2-7']();
      EraChara.get(target).cflag.set(303, 2);
    }
    return 0;
  }

  /** COM 3：自慰 */
  async com_3(rand) {
    const { rand_n, target, target_name, master_name, sc } = bind_ctx(rand);
    const mark = (i) => EraChara.get(target).mark.get(i) || 0;

    // 初めて（CFLAG:304 == 0）
    if (EraChara.get(target).cflag.get(304) === 0) {
      await k3_com_kojo['com-3-1']();
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    }

    // 二回目以降
    // 淫乱＋处女
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).talent.get(0) === 1 &&
      (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-3-2']({
        TARGET: target_name,
        SELF: sc(),
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(304, 9);
    } else if (
      // 淫乱＋自慰中毒Lv3以上
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(31) >= 3 &&
      (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch === 2)
    ) {
      // 壶虫or肛门虫
      if (
        EraChara.get(target).tequip.get(11) ||
        EraChara.get(target).tequip.get(13)
      ) {
        await k3_com_kojo['com-3-3']({ TARGET: target_name });
      } else if (rand_n(3) === 0) {
        await k3_com_kojo['com-3-4']();
      } else if (rand_n(2) === 0) {
        await k3_com_kojo['com-3-5']({ TARGET: target_name });
      } else {
        await k3_com_kojo['com-3-6']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(304, 8);
    } else if (
      // 淫乱＋自慰中毒Lv3未満
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(31) < 3 &&
      (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 壶虫or肛门虫
      if (
        EraChara.get(target).tequip.get(11) ||
        EraChara.get(target).tequip.get(13)
      ) {
        await k3_com_kojo['com-3-7']({ TARGET: target_name });
      } else if (rand_n(2) === 0) {
        await k3_com_kojo['com-3-8']();
      } else {
        await k3_com_kojo['com-3-9']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(304, 7);
    } else if (
      // 爱＋处女
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).talent.get(0) === 1 &&
      (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-3-10']({ TARGET: target_name });
      EraChara.get(target).cflag.set(304, 6);
    } else if (
      // 爱＋自慰中毒Lv3以上
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(31) >= 3 &&
      (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 壶虫or肛门虫
      if (
        EraChara.get(target).tequip.get(11) ||
        EraChara.get(target).tequip.get(13)
      ) {
        await k3_com_kojo['com-3-11']({ TARGET: target_name });
      } else if (rand_n(3) === 0) {
        await k3_com_kojo['com-3-12']({ TARGET: target_name });
      } else if (rand_n(2) === 0) {
        await k3_com_kojo['com-3-13']({ TARGET: target_name, SELF: sc() });
      } else {
        await k3_com_kojo['com-3-14']();
      }
      EraChara.get(target).cflag.set(304, 5);
    } else if (
      // 爱＋自慰中毒Lv3未満
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(31) < 3 &&
      (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(2) === 0) {
        await k3_com_kojo['com-3-15']({ SELF: sc() });
      } else {
        await k3_com_kojo['com-3-16']({ SELF: sc() });
      }
      EraChara.get(target).cflag.set(304, 4);
    } else if (
      // 屈服刻印Lv3+自慰中毒Lv1以上
      mark(2) === 3 &&
      EraChara.get(target).abl.get(31) >= 1 &&
      (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(2) === 0) {
        await k3_com_kojo['com-3-17']();
      } else {
        await k3_com_kojo['com-3-18']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      EraChara.get(target).cflag.set(304, 3);
    } else if (
      EraChara.get(target).cflag.get(304) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、自慰中毒Lv1未満）
      if (rand_n(2) === 0) {
        await k3_com_kojo['com-3-19']();
      } else {
        await k3_com_kojo['com-3-20']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(304, 2);
    }
    return 0;
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { target, target_name, master_name, sc } = bind_ctx(rand);
    const milk =
      EraChara.get(target).talent.get(130) === 1 &&
      EraChara.get(target).param.get(5) > PALAMLV[3] &&
      (EraChara.get(target).tequip.get(16) || 0) === 0 &&
      (EraChara.get(target).tequip.get(15) || 0) === 0;

    // 初めて（CFLAG:306 == 0）
    if (EraChara.get(target).cflag.get(306) === 0) {
      if (milk) {
        // 母乳体质
        if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).talent.get(76) === 1
        ) {
          await k3_com_kojo['com-5-1']();
        } else {
          await k3_com_kojo['com-5-2']();
        }
      } else if (
        // 乳头ピアス+抖M气质Lv3
        EraChara.get(target).cflag.get(7) & 1 &&
        EraChara.get(target).abl.get(21) >= 3
      ) {
        k3_com_kojo['com-5-3'](); // PRINTFORML
        await k3_com_kojo['com-5-4']();
        if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-5-5']({ TARGET: target_name });
        }
      } else if (
        // 愛＆淫乱
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(76) === 1
      ) {
        await k3_com_kojo['com-5-6']({ MASTER: master_name });
      } else {
        await k3_com_kojo['com-5-7']();
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    }

    // 二回目以降
    if (milk) {
      // 母乳体质
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-5-8']();
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-5-9']({ SELF: sc() });
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-5-10']({ SELF: sc() });
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-5-11']();
        EraChara.get(target).cflag.set(306, 2);
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-5-12']();
      EraChara.get(target).cflag.set(306, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-5-13']();
      EraChara.get(target).cflag.set(306, 4);
    } else if (
      EraChara.get(target).abl.get(1) >= 3 &&
      (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-5-14']();
      EraChara.get(target).cflag.set(306, 3);
    } else if (
      EraChara.get(target).cflag.get(306) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k3_com_kojo['com-5-15']();
      EraChara.get(target).cflag.set(306, 2);
    }
    return 0;
  }

  /** COM 6：接吻 */
  async com_6(rand) {
    const { target, target_name, master_name, sc, scf } = bind_ctx(rand);
    const first_kiss = kojo_event.first_kiss_event;
    const assiplay = era_flag.assiplay;
    const no_beast_tentacle =
      (EraChara.get(target).tequip.get(89) || 0) === 0 &&
      (EraChara.get(target).tequip.get(90) || 0) === 0;

    // 初吻（CFLAG:307 == 0 && TFLAG:13）
    if (EraChara.get(target).cflag.get(307) === 0 && first_kiss) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        assiplay === 0 &&
        no_beast_tentacle
      ) {
        // 淫乱かつ主人
        if (EraChara.get(target).talent.get(314) === 7) {
          // 高贵ダークエルフ
          await k3_com_kojo['com-6-1']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        } else if (EraChara.get(target).talent.get(317) === 4) {
          // 故郷に恋人がいる場合
          await k3_com_kojo['com-6-2']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k3_com_kojo['com-6-3']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        assiplay === 0 &&
        no_beast_tentacle
      ) {
        // 爱かつ主人
        if (EraChara.get(target).talent.get(314) === 1) {
          // 高贵エルフ
          await k3_com_kojo['com-6-4']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        } else if (EraChara.get(target).talent.get(317) === 4) {
          // 故郷に恋人がいる場合
          await k3_com_kojo['com-6-5']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        } else {
          await k3_com_kojo['com-6-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (
        EraChara.get(target).talent.get(317) === 4 &&
        era_flag.human_realm_invasion >= 5000
      ) {
        // 故郷に恋人がいる場合、なおかつ侵攻度が５０００を越えている場合
        await k3_com_kojo['com-6-7']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
          MASTER: master_name,
        });
      } else {
        await k3_com_kojo['com-6-8']({ SELF: sc() });
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    }

    // （調教では）初めて
    if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-6-9']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-6-10']();
      } else {
        await k3_com_kojo['com-6-11']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    }

    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-6-12']({
        TARGET: target_name,
        SELF: sc(),
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(307, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-6-13']({ TARGET: target_name });
      EraChara.get(target).cflag.set(307, 4);
    } else if (
      EraChara.get(target).abl.get(10) >= 2 &&
      (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k3_com_kojo['com-6-14']();
      EraChara.get(target).cflag.set(307, 3);
    } else if (
      EraChara.get(target).cflag.get(307) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k3_com_kojo['com-6-15']();
      EraChara.get(target).cflag.set(307, 2);
    }
    return 0;
  }

  /** COM 7：自己扒开 */
  async com_7(rand) {
    const { target, target_name, master_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(308) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-7-1']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-7-2']();
      } else {
        await k3_com_kojo['com-7-3']({ SELF: sc() });
      }
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    } else if (EraChara.get(target).tequip.get(53) === 1) {
      if (
        EraChara.get(target).talent.get(76) === 0 &&
        EraChara.get(target).talent.get(85) === 0
      ) {
        if (EraChara.get(target).abl.get(17) >= 5) {
          await k3_com_kojo['com-7-4']({ TARGET: target_name });
        } else {
          await k3_com_kojo['com-7-5']({ TARGET: target_name });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k3_com_kojo['com-7-6']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-7-7']({ MASTER: master_name });
        }

        if (
          EraChara.get(target).talent.get(0) === 1 &&
          EraChara.get(target).talent.get(136) === 1 &&
          EraChara.get(target).talent.get(271) === 1
        ) {
          k3_com_kojo['com-7-8']({ TARGET: target_name, SELF: sc() });
        } else if (
          EraChara.get(target).talent.get(0) === 1 &&
          EraChara.get(target).talent.get(271) === 1
        ) {
          k3_com_kojo['com-7-9']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(0) === 1) {
          k3_com_kojo['com-7-10']({ TARGET: target_name, SELF: sc() });
        } else if (
          EraChara.get(target).talent.get(136) === 1 &&
          EraChara.get(target).talent.get(271) === 1
        ) {
          k3_com_kojo['com-7-11']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(136) === 1) {
          k3_com_kojo['com-7-12']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(271) === 1) {
          k3_com_kojo['com-7-13']({ TARGET: target_name, SELF: sc() });
        } else {
          k3_com_kojo['com-7-14']({ TARGET: target_name, SELF: sc() });
        }

        if (EraChara.get(target).talent.get(89) === 1) {
          k3_com_kojo['com-7-15']();
        }

        if (
          EraChara.get(target).talent.get(78) === 1 &&
          EraChara.get(target).talent.get(0) === 0
        ) {
          k3_com_kojo['com-7-16']({ SELF: sc() });
        } else if (
          EraChara.get(target).talent.get(78) === 1 &&
          EraChara.get(target).talent.get(0) === 1
        ) {
          k3_com_kojo['com-7-17']({ SELF: sc() });
        }

        if (
          EraChara.get(target).talent.get(75) === 1 &&
          EraChara.get(target).talent.get(0) === 0
        ) {
          k3_com_kojo['com-7-18']();
        } else if (
          EraChara.get(target).talent.get(75) === 1 &&
          EraChara.get(target).talent.get(0) === 1
        ) {
          k3_com_kojo['com-7-19']();
        }

        if (EraChara.get(target).talent.get(74) === 1) {
          k3_com_kojo['com-7-20']();
        }

        if (
          EraChara.get(target).talent.get(88) === 1 &&
          EraChara.get(target).talent.get(0) === 0
        ) {
          k3_com_kojo['com-7-21']({ SELF: sc() });
        } else if (
          EraChara.get(target).talent.get(88) === 1 &&
          EraChara.get(target).talent.get(0) === 1
        ) {
          k3_com_kojo['com-7-22']({ SELF: sc() });
        }

        if (
          EraChara.get(target).talent.get(77) === 1 &&
          EraChara.get(target).tequip.get(13)
        ) {
          k3_com_kojo['com-7-23']({ SELF: sc() });

          if (EraChara.get(target).talent.get(0) === 1) {
            k3_com_kojo['com-7-24']({ SELF: sc() });
          } else {
            k3_com_kojo['com-7-25']();
          }
        } else if (EraChara.get(target).talent.get(77) === 1) {
          k3_com_kojo['com-7-26']({ SELF: sc() });

          if (EraChara.get(target).talent.get(0) === 1) {
            k3_com_kojo['com-7-27']({ SELF: sc() });
          } else {
            k3_com_kojo['com-7-28']();
          }
        }
        // 同一行输出：无后缀 PRINTFORM 五段 SIF 后缀连续不换行，
        // 末行 PRINTFORML 才收行（#600）。五条 SIF 的条件提到语句外当条件、
        // 文本留在输出语句里
        const devoted = EraChara.get(target).talent.get(85) === 1; // 爱慕
        const lewd = EraChara.get(target).talent.get(76) === 1; // 淫乱
        const female_dog = EraChara.get(target).talent.get(136) === 1; // 牝犬
        const greedy = EraChara.get(target).talent.get(271) === 1; // 时常发情
        era.print(
          `${'\u3000'}只要是魔王大人的命令来的话、${sc()}一定会在这里…用这个` +
            (devoted ? '魔王大人专用' : '') +
            (lewd ? '淫乱' : '') +
            (female_dog ? '牝犬' : '') +
            (greedy ? '贪欲' : '') +
            (is_virgin(target) ? '处女' : '') +
            `小穴来、给今天看到的大家侍奉也说不定呢。`,
        );
        k3_com_kojo['com-7-29']();

        if (
          EraChara.get(target).talent.get(82) === 1 &&
          EraChara.get(target).abl.get(39) >= 5
        ) {
          k3_com_kojo['com-7-30']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(82) === 1) {
          k3_com_kojo['com-7-31']({ SELF: sc() });
        }
        await k3_com_kojo['com-7-32']();
      }
    } else if (
      EraChara.get(target).cflag.get(308) <= 99 &&
      (EraChara.get(target).talent.get(76) === 1 ||
        EraChara.get(target).talent.get(85) === 1)
    ) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-7-33']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-7-34']({ MASTER: master_name });
      }

      if (
        EraChara.get(target).talent.get(0) === 1 &&
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).talent.get(271) === 1
      ) {
        k3_com_kojo['com-7-35']();
      } else if (
        EraChara.get(target).talent.get(0) === 1 &&
        EraChara.get(target).talent.get(271) === 1
      ) {
        k3_com_kojo['com-7-36']();
      } else if (EraChara.get(target).talent.get(0) === 1) {
        k3_com_kojo['com-7-37']();
      } else if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).talent.get(271) === 1
      ) {
        k3_com_kojo['com-7-38']();
      } else if (EraChara.get(target).talent.get(136) === 1) {
        k3_com_kojo['com-7-39']();
      } else if (EraChara.get(target).talent.get(271) === 1) {
        k3_com_kojo['com-7-40']();
      } else if (EraChara.get(target).talent.get(89) === 1) {
        k3_com_kojo['com-7-41']({ SELF: sc() });
      } else {
        k3_com_kojo['com-7-42']({ SELF: sc() });
      }

      if (
        EraChara.get(target).talent.get(78) === 1 &&
        EraChara.get(target).talent.get(0) === 0
      ) {
        k3_com_kojo['com-7-43']();
      } else if (
        EraChara.get(target).talent.get(78) === 1 &&
        EraChara.get(target).talent.get(0) === 1
      ) {
        k3_com_kojo['com-7-44']();
      }

      if (
        EraChara.get(target).talent.get(75) === 1 &&
        EraChara.get(target).talent.get(0) === 0
      ) {
        k3_com_kojo['com-7-45']();
      } else if (
        EraChara.get(target).talent.get(75) === 1 &&
        EraChara.get(target).talent.get(0) === 1
      ) {
        k3_com_kojo['com-7-46']({ SELF: sc() });
      }

      if (EraChara.get(target).talent.get(74) === 1) {
        k3_com_kojo['com-7-47']();
      }

      if (EraChara.get(target).talent.get(88) === 1) {
        k3_com_kojo['com-7-48']({ SELF: sc() });
      }
      if (
        EraChara.get(target).tequip.get(11) ||
        EraChara.get(target).tequip.get(13)
      ) {
        k3_com_kojo['com-7-49']();
      }

      if (EraChara.get(target).talent.get(77) === 1) {
        k3_com_kojo['com-7-50']({ SELF: sc() });
      }

      if (EraChara.get(target).talent.get(76) === 1) {
        k3_com_kojo['com-7-51']();
        await k3_com_kojo['com-7-52']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        k3_com_kojo['com-7-53']({ MASTER: master_name });
        await k3_com_kojo['com-7-54']({ SELF: sc() });
      }
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 104 ||
          era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-7-55']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(306, 105);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 103 ||
          era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-7-56']({ TARGET: target_name });
        EraChara.get(target).cflag.set(306, 104);
      } else if (
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 102 ||
          era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-7-57']();
        EraChara.get(target).cflag.set(306, 103);
      } else if (
        EraChara.get(target).cflag.get(306) <= 101 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-7-58']();
        EraChara.get(target).cflag.set(306, 102);
      }
      return 0;
    }
  }

  /** COM 8：插入手指 */
  async com_8(rand) {
    const { target, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(309) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-8-1']({ SELF: sc() });
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k3_com_kojo['com-8-2']({ SELF: sc() });
      } else {
        await k3_com_kojo['com-8-3']();
      }
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-8-4']({ SELF: sc() });
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-8-5']({ SELF: sc() });
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-8-6']();
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-8-7']();
        EraChara.get(target).cflag.set(309, 2);
      }
      return 0;
    }
  }

  /** COM 9：舔肛 */
  async com_9(rand) {
    const { target, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(310) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-9-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-9-2']();
      } else {
        await k3_com_kojo['com-9-3']();
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-9-4']();
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-9-5']({ SELF: sc() });
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-9-6']();
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-9-7']();
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  /** COM 10：振动宝石 */
  async com_10(rand) {
    const { target, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(311) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-10-1']();
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k3_com_kojo['com-10-2']({ SELF: sc() });
      } else {
        await k3_com_kojo['com-10-3']();
      }
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-10-4']({ SELF: sc() });
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-10-5']({ SELF: sc() });
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-10-6']({ SELF: sc() });
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-10-7']();
        EraChara.get(target).cflag.set(311, 2);
      }
      return 0;
    }
  }

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { target, target_name, master_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(11)) {
      if (EraChara.get(target).cflag.get(312) === 0) {
        if (EraChara.get(target).talent.get(0) === 1) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k3_com_kojo['com-11-1']({
              TARGET: target_name,
              SELF: sc(),
              MASTER: master_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k3_com_kojo['com-11-2']({
              TARGET: target_name,
              MASTER: master_name,
            });
          } else {
            await k3_com_kojo['com-11-3']({ SELF: sc() });
          }
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k3_com_kojo['com-11-4']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k3_com_kojo['com-11-5']({ TARGET: target_name });
          } else {
            await k3_com_kojo['com-11-6']();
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
          await k3_com_kojo['com-11-7']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(312, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-11-8']();
          EraChara.get(target).cflag.set(312, 4);
        } else if (
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-11-9']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(312, 3);
        } else if (
          EraChara.get(target).cflag.get(312) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k3_com_kojo['com-11-10']({ SELF: sc() });
          EraChara.get(target).cflag.set(312, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(11) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(372) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-11-11']();
        EraChara.get(target).cflag.set(372, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-11-12']();
        EraChara.get(target).cflag.set(372, 2);
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-11-13']();
        EraChara.get(target).cflag.set(372, 1);
      }
      return 0;
    }
  }

  /** COM 12：振动杖 */
  async com_12(rand) {
    const { target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(313) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-12-1']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-12-2']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      } else {
        await k3_com_kojo['com-12-3']();
      }
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-12-4']({ SELF: sc() });
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-12-5']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-12-6']({ SELF: sc() });
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-12-7']({ SELF: sc() });
        EraChara.get(target).cflag.set(313, 2);
      }
      return 0;
    }
  }

  /** COM 13：肛门虫 */
  async com_13(rand) {
    const { target, target_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(13)) {
      if (EraChara.get(target).cflag.get(314) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k3_com_kojo['com-13-1']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-13-2']({ SELF: sc() });
        } else {
          await k3_com_kojo['com-13-3']();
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
          await k3_com_kojo['com-13-4']();
          EraChara.get(target).cflag.set(314, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-13-5']({ SELF: sc() });
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-13-6']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(314, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-13-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-13-8']({ SELF: sc() });
          EraChara.get(target).cflag.set(314, 3);
        } else if (
          EraChara.get(target).cflag.get(314) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k3_com_kojo['com-13-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(13) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-13-10']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(374, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-13-11']();
        EraChara.get(target).cflag.set(374, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-13-12']();
        EraChara.get(target).cflag.set(374, 2);
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-13-13']();
        EraChara.get(target).cflag.set(374, 1);
      }
      return 0;
    }
  }

  /** COM 14：阴蒂夹 */
  async com_14(rand) {
    const { target, sc } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(14)) {
      if (EraChara.get(target).cflag.get(315) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k3_com_kojo['com-14-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-14-2']();
        } else {
          await k3_com_kojo['com-14-3']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(315, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-14-4']();
          EraChara.get(target).cflag.set(315, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-14-5']();
          EraChara.get(target).cflag.set(315, 3);
        } else if (
          EraChara.get(target).cflag.get(315) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k3_com_kojo['com-14-6']();
          EraChara.get(target).cflag.set(315, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(14) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(375) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-14-7']();
        EraChara.get(target).cflag.set(375, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(375) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-14-8']({ SELF: sc() });
        EraChara.get(target).cflag.set(375, 2);
      } else if (
        EraChara.get(target).cflag.get(375) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-14-9']();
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
          await k3_com_kojo['com-15-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-15-2']();
        } else {
          await k3_com_kojo['com-15-3']();
        }
        EraChara.get(target).cflag.set(316, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-15-4']();
          EraChara.get(target).cflag.set(316, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-15-5']();
          EraChara.get(target).cflag.set(316, 3);
        } else if (
          EraChara.get(target).cflag.get(316) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k3_com_kojo['com-15-6']();
          EraChara.get(target).cflag.set(316, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(15) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(376) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-15-7']();
        EraChara.get(target).cflag.set(376, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(376) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-15-8']();
        EraChara.get(target).cflag.set(376, 2);
      } else if (
        EraChara.get(target).cflag.get(376) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-15-9']();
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
          await k3_com_kojo['com-16-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-16-2']({ TARGET: target_name });
        } else {
          await k3_com_kojo['com-16-3']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(317, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-16-4']({ TARGET: target_name });
          EraChara.get(target).cflag.set(317, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-16-5']({ TARGET: target_name });
          EraChara.get(target).cflag.set(317, 3);
        } else if (
          EraChara.get(target).cflag.get(317) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k3_com_kojo['com-16-6']({ TARGET: target_name });
          EraChara.get(target).cflag.set(317, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(16) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(377) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-16-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(377, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(377) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-16-8']();
        EraChara.get(target).cflag.set(377, 2);
      } else if (
        EraChara.get(target).cflag.get(377) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-16-9']();
        EraChara.get(target).cflag.set(377, 1);
      }
      return 0;
    }
  }

  /** COM 19：肛珠 */
  async com_19(rand) {
    const { target, target_name, master_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(19)) {
      if (EraChara.get(target).cflag.get(320) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k3_com_kojo['com-19-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-19-2']();
        } else {
          await k3_com_kojo['com-19-3']();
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
          await k3_com_kojo['com-19-4']({ SELF: sc() });
          EraChara.get(target).cflag.set(320, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-19-5']();
          EraChara.get(target).cflag.set(320, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-19-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(320, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-19-7']();
          EraChara.get(target).cflag.set(320, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-19-8']();
          EraChara.get(target).cflag.set(320, 3);
        } else if (
          EraChara.get(target).cflag.get(320) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k3_com_kojo['com-19-9']();
          EraChara.get(target).cflag.set(320, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(19) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-19-10']();
        EraChara.get(target).cflag.set(379, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-19-11']();
        EraChara.get(target).cflag.set(379, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-19-12']();
        EraChara.get(target).cflag.set(379, 2);
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-19-13']();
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
          if (EraChara.get(target).talent.get(314) === 7) {
            await k3_com_kojo['com-20-1']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            if (EraChara.get(target).talent.get(317) === 4) {
              await k3_com_kojo['com-20-2']({ TARGET: target_name });
            } else {
              await k3_com_kojo['com-20-3']({
                TARGET: target_name,
                SELF: sc(),
              });
            }
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (EraChara.get(target).talent.get(314) === 1) {
            await k3_com_kojo['com-20-4']({
              TARGET: target_name,
              SELF: sc(),
              SELF_FIRST: scf(),
              PLAYER: player_name,
            });
          } else {
            if (EraChara.get(target).talent.get(317) === 4) {
              await k3_com_kojo['com-20-5']({
                TARGET: target_name,
                SELF: sc(),
                PLAYER: player_name,
              });
            } else {
              await k3_com_kojo['com-20-6']({
                TARGET: target_name,
                SELF: sc(),
                SELF_FIRST: scf(),
                PLAYER: player_name,
              });
            }
          }
        } else {
          if (EraChara.get(target).talent.get(317) === 4) {
            await k3_com_kojo['com-20-7']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            await k3_com_kojo['com-20-8']({ SELF: sc() });
          }
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k3_com_kojo['com-20-9']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-20-10']();
        } else {
          await k3_com_kojo['com-20-11']();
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
          await k3_com_kojo['com-20-12']({ TARGET: target_name, SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-20-13']({ TARGET: target_name, SELF: sc() });
        } else {
          await k3_com_kojo['com-20-14']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k3_com_kojo['com-20-15']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-20-16']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await k3_com_kojo['com-20-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-20-18']({ TARGET: target_name });
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-20-19']();
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-20-20']();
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
          if (EraChara.get(target).talent.get(314) === 7) {
            await k3_com_kojo['com-21-1']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            await era.printAndWait('');
            await k3_com_kojo['com-21-2']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            if (EraChara.get(target).talent.get(317) === 4) {
              await k3_com_kojo['com-21-3']({
                TARGET: target_name,
                SELF: sc(),
                PLAYER: player_name,
              });
            } else {
              await k3_com_kojo['com-21-4']({
                TARGET: target_name,
                SELF: sc(),
                SELF_FIRST: scf(),
                PLAYER: player_name,
              });
            }
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (EraChara.get(target).talent.get(314) === 1) {
            await k3_com_kojo['com-21-5']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            if (EraChara.get(target).talent.get(317) === 4) {
              await k3_com_kojo['com-21-6']({
                TARGET: target_name,
                SELF: sc(),
                SELF_FIRST: scf(),
                PLAYER: player_name,
              });
            } else {
              await k3_com_kojo['com-21-7']({
                TARGET: target_name,
                SELF: sc(),
                PLAYER: player_name,
              });
              era.print('');
              await k3_com_kojo['com-21-8']();
            }
          }
        } else {
          if (EraChara.get(target).talent.get(317) === 4) {
            await k3_com_kojo['com-21-9']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            await k3_com_kojo['com-21-10']({
              TARGET: target_name,
              SELF: sc(),
              SELF_FIRST: scf(),
              PLAYER: player_name,
            });
          }
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k3_com_kojo['com-21-11']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-21-12']();
        } else {
          await k3_com_kojo['com-21-13']({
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
        if (EraChara.get(target).tequip.get(44) === 1) {
          if (rand_n(2) === 0) {
            await k3_com_kojo['com-21-14']({ TARGET: target_name });
          } else {
            await k3_com_kojo['com-21-15']({ TARGET: target_name });
          }
          if (rand_n(3) === 0) {
            await k3_com_kojo['com-21-16']();
          } else if (rand_n(2) === 0) {
            await k3_com_kojo['com-21-17']();
          } else {
            await k3_com_kojo['com-21-18']({ SELF: sc() });
          }
        } else {
          if (rand_n(3) === 0) {
            await k3_com_kojo['com-21-19']({ TARGET: target_name });
          } else if (rand_n(2) === 0) {
            await k3_com_kojo['com-21-20']({ SELF: sc() });
          } else {
            await k3_com_kojo['com-21-21']({ TARGET: target_name });
          }
        }
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k3_com_kojo['com-21-22']();
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-21-23']({ SELF: sc() });
        } else {
          await k3_com_kojo['com-21-24']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-21-25']({ SELF: sc(), SELF_FIRST: scf() });
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-21-26']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-21-27']({ SELF: sc() });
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
          await k3_com_kojo['com-22-1']({ TARGET: target_name, SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-22-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k3_com_kojo['com-22-3']();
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
          await k3_com_kojo['com-22-4']({ TARGET: target_name, SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-22-5']({ SELF: sc() });
        } else {
          await k3_com_kojo['com-22-6']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k3_com_kojo['com-22-7']({ TARGET: target_name, SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-22-8']({ TARGET: target_name, SELF: sc() });
        } else {
          await k3_com_kojo['com-22-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-22-10']();
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-22-11']();
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-22-12']();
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
          await k3_com_kojo['com-23-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-23-2']();
        } else {
          await k3_com_kojo['com-23-3']();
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
          await k3_com_kojo['com-23-4']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-23-5']({ TARGET: target_name, SELF: sc() });
        } else {
          await k3_com_kojo['com-23-6']();
        }
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k3_com_kojo['com-23-7']({ SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-23-8']({ TARGET: target_name, SELF: sc() });
        } else {
          await k3_com_kojo['com-23-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-23-10']();
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-23-11']();
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-23-12']();
        EraChara.get(target).cflag.set(324, 2);
      }
      return 0;
    }
  }

  /** COM 24：逆强奸 */
  async com_24(rand) {
    const { rand_n, target, player, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(325) === 0) {
      if (EraChara.get(player).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k3_com_kojo['com-24-1']({ SELF: sc(), PLAYER: player_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await k3_com_kojo['com-24-2']();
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
      EraChara.get(target).cflag.set(325, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(325) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(325, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(325) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(325, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(20) >= 3 &&
        (EraChara.get(target).cflag.get(325) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-24-3']({ SELF: sc() });
        } else {
          await k3_com_kojo['com-24-4']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(325, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(325) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-24-5']({ SELF: sc() });
        EraChara.get(target).cflag.set(325, 3);
      } else if (
        EraChara.get(target).cflag.get(325) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-24-6']();
        } else {
          await k3_com_kojo['com-24-7']();
        }
        EraChara.get(target).cflag.set(325, 2);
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
        if (EraChara.get(target).talent.get(314) === 7) {
          await k3_com_kojo['com-26-1']({ TARGET: target_name, SELF: sc() });
        } else {
          await k3_com_kojo['com-26-2']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).talent.get(314) === 1) {
          await k3_com_kojo['com-26-3']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
        } else {
          await k3_com_kojo['com-26-4']();
        }
      } else {
        await k3_com_kojo['com-26-5']();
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
          await k3_com_kojo['com-26-6']();
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-26-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k3_com_kojo['com-26-8']();
        }
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-26-9']({ SELF: sc() });
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-26-10']({ SELF: sc() });
        } else {
          await k3_com_kojo['com-26-11']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-26-12']();
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-26-13']();
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-26-14']();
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
        if (EraChara.get(target).talent.get(314) === 7) {
          await k3_com_kojo['com-27-1']({
            TARGET: target_name,
            SELF: sc(),
            PLAYER: player_name,
          });
        } else {
          await k3_com_kojo['com-27-2']({ PLAYER: player_name });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).talent.get(314) === 1) {
          await k3_com_kojo['com-27-3']({
            TARGET: target_name,
            SELF: sc(),
            SELF_FIRST: scf(),
          });
        } else {
          await k3_com_kojo['com-27-4']();
        }
      } else {
        await k3_com_kojo['com-27-5']({ SELF: sc() });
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
          await k3_com_kojo['com-27-6']();
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-27-7']({ TARGET: target_name, SELF: sc() });
        } else {
          await k3_com_kojo['com-27-8']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-27-9']();
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-27-10']();
        } else {
          await k3_com_kojo['com-27-11']();
        }
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-27-12']({ SELF: sc() });
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-27-13']({ SELF: sc() });
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-27-14']({ SELF: sc() });
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  /** COM 28：对面座位肛交 */
  async com_28(rand) {
    const { rand_n, target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(329) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-28-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-28-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k3_com_kojo['com-28-3']();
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
          await k3_com_kojo['com-28-4']({ TARGET: target_name, SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-28-5']({ TARGET: target_name, SELF: sc() });
        } else {
          await k3_com_kojo['com-28-6']();
        }
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-28-7']();
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
          await k3_com_kojo['com-28-8']({ SELF: sc() });
        } else {
          await k3_com_kojo['com-28-9']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-28-10']();
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-28-11']();
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-28-12']();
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
        await k3_com_kojo['com-29-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-29-2']();
      } else {
        await k3_com_kojo['com-29-3']();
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
          await k3_com_kojo['com-29-4']();
        } else {
          await k3_com_kojo['com-29-5']();
        }
        EraChara.get(target).cflag.set(330, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-29-6']();
        EraChara.get(target).cflag.set(330, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-29-7']();
        } else {
          await k3_com_kojo['com-29-8']();
        }
        EraChara.get(target).cflag.set(330, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-29-9']();
        EraChara.get(target).cflag.set(330, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-29-10']();
        EraChara.get(target).cflag.set(330, 3);
      } else if (
        EraChara.get(target).cflag.get(330) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-29-11']();
        EraChara.get(target).cflag.set(330, 2);
      }
      return 0;
    }
  }

  /** COM 30：手淫 */
  async com_30(rand) {
    const { rand_n, target, player, target_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(331) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-30-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-30-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k3_com_kojo['com-30-3']();
      } else {
        await k3_com_kojo['com-30-4']();
      }
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(player).talent.get(318) === 1) {
          await k3_com_kojo['com-30-5']();
        } else if (EraChara.get(player).talent.get(318) === 2) {
          await k3_com_kojo['com-30-6']();
        } else if (EraChara.get(player).talent.get(318) === 3) {
          await k3_com_kojo['com-30-7']();
        } else if (EraChara.get(player).talent.get(318) === 4) {
          await k3_com_kojo['com-30-8']();
        }
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-30-9']({ SELF: sc() });
        } else {
          await k3_com_kojo['com-30-10']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(331, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-30-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(player).talent.get(318) === 1) {
          await k3_com_kojo['com-30-12']({ SELF: sc() });
        } else if (EraChara.get(player).talent.get(318) === 2) {
          await k3_com_kojo['com-30-13']();
        } else if (EraChara.get(player).talent.get(318) === 3) {
          await k3_com_kojo['com-30-14']();
        } else if (EraChara.get(player).talent.get(318) === 4) {
          await k3_com_kojo['com-30-15']();
        }
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-30-16']({ TARGET: target_name });
        } else {
          await k3_com_kojo['com-30-17']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-30-18']({ SELF: sc() });
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-30-19']();
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-30-20']();
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { rand_n, target, target_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-31-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-31-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k3_com_kojo['com-31-3']();
      } else {
        await k3_com_kojo['com-31-4']({ SELF: sc(), SELF_FIRST: scf() });
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k3_com_kojo['com-31-5']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-31-6']({ TARGET: target_name });
        } else {
          await k3_com_kojo['com-31-7']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k3_com_kojo['com-31-8']({ TARGET: target_name, SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-31-9']();
        } else {
          await k3_com_kojo['com-31-10']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        k3_com_kojo['com-31-11']();
        await k3_com_kojo['com-31-12']();
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-31-13']();
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  /** COM 32：乳交 */
  async com_32(rand) {
    const { rand_n, target, target_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(333) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-32-1']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-32-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k3_com_kojo['com-32-3']();
      } else {
        await k3_com_kojo['com-32-4']();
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
          await k3_com_kojo['com-32-5']();
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k3_com_kojo['com-32-6']({ SELF: sc() });
          }
          await k3_com_kojo['com-32-7']({ TARGET: target_name });
        } else {
          await k3_com_kojo['com-32-8']({ TARGET: target_name, SELF: sc() });
        }
        EraChara.get(target).cflag.set(333, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-32-9']();
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k3_com_kojo['com-32-10']({ SELF: sc() });
        }
        await k3_com_kojo['com-32-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-32-12']({ SELF: sc() });
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k3_com_kojo['com-32-13']();
          }
          await k3_com_kojo['com-32-14']();
        } else {
          await k3_com_kojo['com-32-15']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(333, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-32-16']({ SELF: sc() });
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k3_com_kojo['com-32-17']();
        }
        await k3_com_kojo['com-32-18']();
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-32-19']();
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-32-20']();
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
        await k3_com_kojo['com-33-1']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-33-2']({ TARGET: target_name });
      } else {
        await k3_com_kojo['com-33-3']({ SELF: sc() });
      }
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-33-4']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-33-5']();
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-33-6']({ SELF: sc() });
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-33-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-33-8']();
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
          if (EraChara.get(target).talent.get(314) === 7) {
            await k3_com_kojo['com-34-1']({
              TARGET: target_name,
              SELF: sc(),
              PLAYER: player_name,
            });
          } else {
            if (EraChara.get(target).talent.get(317) === 4) {
              await k3_com_kojo['com-34-2']({
                TARGET: target_name,
                SELF: sc(),
              });
            } else {
              await k3_com_kojo['com-34-3']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (EraChara.get(target).talent.get(314) === 1) {
            await k3_com_kojo['com-34-4']({ TARGET: target_name });
          } else {
            if (EraChara.get(target).talent.get(317) === 4) {
              await k3_com_kojo['com-34-5']({
                TARGET: target_name,
                SELF: sc(),
                PLAYER: player_name,
              });
            } else {
              await k3_com_kojo['com-34-6']({
                TARGET: target_name,
                SELF: sc(),
                PLAYER: player_name,
              });
            }
          }
        } else {
          if (EraChara.get(target).talent.get(317) === 4) {
            await k3_com_kojo['com-34-7']({
              TARGET: target_name,
              SELF: sc(),
              SELF_FIRST: scf(),
              PLAYER: player_name,
            });
          } else {
            await k3_com_kojo['com-34-8']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k3_com_kojo['com-34-9']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-34-10']();
        } else {
          await k3_com_kojo['com-34-11']();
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
          await k3_com_kojo['com-34-12']();
        } else if (rand_n(3) === 0) {
          await k3_com_kojo['com-34-13']({ SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-34-14']({ SELF: sc() });
        } else {
          await k3_com_kojo['com-34-15']();
        }
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k3_com_kojo['com-34-16']({ SELF: sc() });
          k3_com_kojo['com-34-17']({ SELF: sc() });
        } else if (rand_n(3) === 0) {
          await k3_com_kojo['com-34-18']();
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-34-19']();
        } else {
          await k3_com_kojo['com-34-20']();
        }
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k3_com_kojo['com-34-21']();
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-34-22']();
        } else {
          await k3_com_kojo['com-34-23']();
        }
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-34-24']({ SELF: sc() });
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-34-25']({ SELF: sc() });
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  /** COM 35：全身擦洗 */
  async com_35(rand) {
    const { target, target_name, player_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(336) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k3_com_kojo['com-35-1']();
      } else {
        await k3_com_kojo['com-35-2']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-35-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(336, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-35-4']({ SELF: sc() });
        EraChara.get(target).cflag.set(336, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-35-5']();
        EraChara.get(target).cflag.set(336, 3);
      } else if (
        EraChara.get(target).cflag.get(336) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-35-6']();
        EraChara.get(target).cflag.set(336, 2);
      }
      return 0;
    }
  }

  /** COM 36：骑乘位肛交 */
  async com_36(rand) {
    const { rand_n, target, target_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(337) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-36-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-36-2']();
      } else {
        await k3_com_kojo['com-36-3']();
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
          await k3_com_kojo['com-36-4']({ SELF: sc() });
        } else {
          await k3_com_kojo['com-36-5']({ TARGET: target_name, SELF: sc() });
        }
        EraChara.get(target).cflag.set(337, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-36-6']({ SELF: sc() });
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-36-7']();
        } else {
          await k3_com_kojo['com-36-8']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-36-9']({ SELF: sc() });
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-36-10']({ SELF: sc() });
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-36-11']();
        EraChara.get(target).cflag.set(337, 2);
      }
      return 0;
    }
  }

  /** COM 37：肛门侍奉 */
  async com_37(rand) {
    const { target, target_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(338) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k3_com_kojo['com-37-1']({ TARGET: target_name, SELF: sc() });
      } else {
        await k3_com_kojo['com-37-2']();
      }
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-37-3']({ SELF: sc() });
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        k3_com_kojo['com-37-4']();
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-37-5']({ SELF: sc() });
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-37-6']();
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  /** COM 38：足交 */
  async com_38(rand) {
    const { rand_n, target, scf } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(339) === 0) {
      await k3_com_kojo['com-38-1']();
      EraChara.get(target).cflag.set(339, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(20) >= 3 &&
        (EraChara.get(target).cflag.get(339) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          k3_com_kojo['com-38-2']();
        } else {
          k3_com_kojo['com-38-3']();
        }
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-38-4']();
        } else {
          await k3_com_kojo['com-38-5']({ SELF_FIRST: scf() });
        }
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-38-6']();
        } else {
          await k3_com_kojo['com-38-7']();
        }
        EraChara.get(target).cflag.set(339, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(20) >= 3 &&
        (EraChara.get(target).cflag.get(339) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await k3_com_kojo['com-38-8']({ SELF_FIRST: scf() });
        } else {
          await k3_com_kojo['com-38-9']();
        }
        EraChara.get(target).cflag.set(339, 4);
        return 0;
      } else if (
        EraChara.get(target).abl.get(20) >= 1 &&
        (EraChara.get(target).cflag.get(339) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-38-10']();
        } else {
          await k3_com_kojo['com-38-11']({ SELF_FIRST: scf() });
        }
        if (rand_n(3) === 0) {
          await k3_com_kojo['com-38-12']();
        } else if (rand_n(2) === 0) {
          await k3_com_kojo['com-38-13']();
        } else {
          await k3_com_kojo['com-38-14']();
        }
        EraChara.get(target).cflag.set(339, 3);
        return 0;
      } else if (
        EraChara.get(target).cflag.get(339) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-38-15']();
        } else {
          await k3_com_kojo['com-38-16']();
        }
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-38-17']();
        } else {
          await k3_com_kojo['com-38-18']();
        }
        EraChara.get(target).cflag.set(339, 2);
      }
      return 0;
    }
  }

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { target, target_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(341) === 0) {
      await k3_com_kojo['com-40-1']({ TARGET: target_name });
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-40-2']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-40-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(341, 4);
        return 0;
      } else if (
        EraChara.get(target).mark.get(0) === 3 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-40-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(341, 3);
        return 0;
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-40-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(341, 2);
      }
      return 0;
    }
  }

  /** COM 41：鞭 */
  async com_41(rand) {
    const { target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(342) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-41-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-41-2']();
      } else {
        await k3_com_kojo['com-41-3']();
      }
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-41-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-41-5']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(342, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-41-6']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(342, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-41-7']({ SELF: sc() });
        EraChara.get(target).cflag.set(342, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-41-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-41-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-41-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-41-11']();
        EraChara.get(target).cflag.set(342, 2);
      }
      return 0;
    }
  }

  /** COM 42：针 */
  async com_42(rand) {
    const { target, target_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(343) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-42-1']({ SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-42-2']({ SELF: sc(), SELF_FIRST: scf() });
      } else {
        await k3_com_kojo['com-42-3']();
      }
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-42-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(343, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-42-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(343, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-42-6']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(343, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-42-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(343, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-42-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(343, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-42-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(343, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-42-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(343, 3);
      } else if (
        EraChara.get(target).cflag.get(343) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-42-11']();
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
    }
    if (EraChara.get(target).tequip.get(43) === 0) {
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
    const { target, target_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(44)) {
      if (EraChara.get(target).cflag.get(345) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k3_com_kojo['com-44-1']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-44-2']({ SELF: sc() });
        } else {
          await k3_com_kojo['com-44-3']();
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
          await k3_com_kojo['com-44-4']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-44-5']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-44-6']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-44-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-44-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-44-9']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(345, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-44-10']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 3);
        } else if (
          EraChara.get(target).cflag.get(345) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k3_com_kojo['com-44-11']();
          EraChara.get(target).cflag.set(345, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(44) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-44-12']();
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-44-13']();
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-44-14']();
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
          await k3_com_kojo['com-45-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-45-2']();
        } else {
          await k3_com_kojo['com-45-3']();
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
          await k3_com_kojo['com-45-4']();
          EraChara.get(target).cflag.set(346, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-45-5']();
          EraChara.get(target).cflag.set(346, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-45-6']();
          EraChara.get(target).cflag.set(346, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-45-7']();
          EraChara.get(target).cflag.set(346, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-45-8']();
          EraChara.get(target).cflag.set(346, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-45-9']();
          EraChara.get(target).cflag.set(346, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-45-10']();
          EraChara.get(target).cflag.set(346, 3);
        } else if (
          EraChara.get(target).cflag.get(346) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k3_com_kojo['com-45-11']();
          EraChara.get(target).cflag.set(346, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(45) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(386) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-45-12']();
        EraChara.get(target).cflag.set(386, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-45-13']();
        EraChara.get(target).cflag.set(386, 2);
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-45-14']();
        EraChara.get(target).cflag.set(386, 1);
      }
      return 0;
    }
  }

  /** COM 46：灌肠+肛塞 */
  async com_46(rand) {
    const { rand_n, target, target_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(46)) {
      if (EraChara.get(target).cflag.get(347) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k3_com_kojo['com-46-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-46-2']({ SELF: sc(), SELF_FIRST: scf() });
        } else {
          await k3_com_kojo['com-46-3']();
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
          await k3_com_kojo['com-46-4']();
          EraChara.get(target).cflag.set(347, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-46-5']();
          EraChara.get(target).cflag.set(347, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-46-6']();
          EraChara.get(target).cflag.set(347, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-46-7']();
          EraChara.get(target).cflag.set(347, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-46-8']({ SELF: sc() });
          EraChara.get(target).cflag.set(347, 3);
        } else if (
          EraChara.get(target).cflag.get(347) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          if (
            EraChara.get(target).tequip.get(54) === 1 &&
            era_flag.prevcom === 46
          ) {
            await k3_com_kojo['com-46-9']();
          } else if (era_flag.prevcom === 46) {
            await k3_com_kojo['com-46-10']();
          } else {
            await k3_com_kojo['com-46-11']({ SELF: sc() });
          }
          EraChara.get(target).cflag.set(347, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(46) === 0) {
      if (EraChara.get(target).cflag.get(387) === 0) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3
        ) {
          if (
            EraChara.get(target).tequip.get(54) === 1 &&
            EraChara.get(target).tequip.get(53) === 1
          ) {
            if (EraChara.get(target).tequip.get(44) === 0) {
              await k3_com_kojo['com-46-12']({ TARGET: target_name });
            }
            await k3_com_kojo['com-46-13']();
          } else if (EraChara.get(target).tequip.get(54) === 1) {
            await k3_com_kojo['com-46-14']({ SELF: sc() });
          } else if (EraChara.get(target).tequip.get(53) === 1) {
            await k3_com_kojo['com-46-15']({ TARGET: target_name, SELF: sc() });
          } else {
            await k3_com_kojo['com-46-16']({ TARGET: target_name, SELF: sc() });
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k3_com_kojo['com-46-17']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k3_com_kojo['com-46-18']();
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3
        ) {
          if (
            EraChara.get(target).talent.get('成为勇者前的生活') === 5 ||
            EraChara.get(target).talent.get('成为勇者前的生活') === 7 ||
            EraChara.get(target).talent.get('成为勇者前的生活') === 9 ||
            EraChara.get(target).talent.get('成为勇者前的生活') === 20
          ) {
            // 同一行输出：无后缀 PRINTFORM 链，
            // 是四选一的出身（IF 链收行，#623）
            const former_life =
              EraChara.get(target).talent.get('成为勇者前的生活');
            await era.printAndWait(
              (former_life === 5
                ? `「从娼妇`
                : former_life === 7
                  ? `「从乞丐`
                  : former_life === 9
                    ? `「从贫民`
                    : `「从奴隶`) +
                `成为了勇者，就能摆脱以前的生活…才对的啊…」`,
            );
            await k3_com_kojo['com-46-19']({ SELF: sc(), SELF_FIRST: scf() });
            if (EraChara.get(target).tequip.get(53) === 1) {
              await k3_com_kojo['com-46-20']({ SELF: sc() });
            }
            await k3_com_kojo['com-46-21']();
          } else {
            k3_com_kojo['com-46-22']({ TARGET: target_name });
            await k3_com_kojo['com-46-23']();
          }
        } else {
          if (
            EraChara.get(target).talent.get('成为勇者前的生活') === 5 ||
            EraChara.get(target).talent.get('成为勇者前的生活') === 7 ||
            EraChara.get(target).talent.get('成为勇者前的生活') === 9 ||
            EraChara.get(target).talent.get('成为勇者前的生活') === 20
          ) {
            // 同一行输出（与上一段同型，
            // IF 链收行，#623）
            const former_life =
              EraChara.get(target).talent.get('成为勇者前的生活');
            const origin_word =
              former_life === 5
                ? `娼妇`
                : former_life === 7
                  ? `乞丐`
                  : former_life === 9
                    ? `贫民`
                    : `奴隶`;
            await era.printAndWait(
              `「不、不要啊！${'\u3000'}这这这、这样子的、比` +
                origin_word +
                `还不如的待遇！！」`,
            );
            await k3_com_kojo['com-46-24']({ SELF: sc(), SELF_FIRST: scf() });
            if (EraChara.get(target).tequip.get(53) === 1) {
              await k3_com_kojo['com-46-25']({ SELF: sc() });
            }
            await k3_com_kojo['com-46-26']();
          } else if (
            EraChara.get(target).tequip.get(54) === 1 &&
            EraChara.get(target).tequip.get(53) === 1
          ) {
            k3_com_kojo['com-46-27']({ TARGET: target_name });
            await k3_com_kojo['com-46-28']();
          } else if (EraChara.get(target).tequip.get(54) === 1) {
            await k3_com_kojo['com-46-29']();
          } else if (EraChara.get(target).tequip.get(53) === 1) {
            k3_com_kojo['com-46-30']({ TARGET: target_name });
            await k3_com_kojo['com-46-31']();
          } else {
            await k3_com_kojo['com-46-32']({ SELF: sc() });
          }
        }
        EraChara.get(target).cflag.set(387, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(387) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          if (EraChara.get(target).tequip.get(54) === 1) {
            if (rand_n(2) === 0) {
              k3_com_kojo['com-46-33']();
            } else {
              k3_com_kojo['com-46-34']();
            }
            if (rand_n(2) === 0) {
              k3_com_kojo['com-46-35']();
            } else {
              k3_com_kojo['com-46-36']();
            }
            if (rand_n(2) === 0) {
              await k3_com_kojo['com-46-37']();
            } else {
              await k3_com_kojo['com-46-38']();
            }

            for (const count of era.getAddedCharacters()) {
              if (
                EraChara.get(count).cflag.get(1) === 2 &&
                EraChara.get(count).cflag.get(501) === 9 &&
                EraChara.get(target).abl.get(17) >= 5
              ) {
                if (rand_n(3) === 0) {
                  // 同一行输出：无后缀
                  // PRINTFORM 链，三选一遭遇的 RAND 链
                  // 按原序先抽，末尾收行（#623）
                  await era.printAndWait(
                    `「…哈、啊哈${black_heart(1)}${'\u3000'}一想到${sc()}拉出来的东西、要是让探索中的勇者` +
                      (rand_n(3) === 0
                        ? `找到`
                        : rand_n(2) === 0
                          ? `一不小心捡到`
                          : `无意中踩到`) +
                      `了的话…吼吼噢噢噢噢${black_heart(1)}」`,
                  );
                  await k3_com_kojo['com-46-39']();
                } else if (rand_n(2) === 0) {
                  await k3_com_kojo['com-46-40']({ SELF: sc() });
                } else {
                  await k3_com_kojo['com-46-41']({ TARGET: target_name });
                }
                EraChara.get(target).cflag.set(387, 7);
                return 0;
              }
            }

            if (EraChara.get(target).tequip.get(53) === 1) {
              if (rand_n(3) === 0) {
                await k3_com_kojo['com-46-42']({ TARGET: target_name });
              } else if (rand_n(2) === 0) {
                await k3_com_kojo['com-46-43']();
              } else {
                await k3_com_kojo['com-46-44']();
              }
            } else {
              if (rand_n(3) === 0) {
                await k3_com_kojo['com-46-45']({ SELF: sc() });
              } else if (rand_n(2) === 0) {
                await k3_com_kojo['com-46-46']({ SELF: sc() });
              } else {
                await k3_com_kojo['com-46-47']();
              }
            }
          } else {
            if (rand_n(2) === 0) {
              await k3_com_kojo['com-46-48']();
            } else {
              await k3_com_kojo['com-46-49']();
            }
          }
          EraChara.get(target).cflag.set(387, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(387) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          if (EraChara.get(target).tequip.get(54) === 1) {
            if (rand_n(2) === 0) {
              k3_com_kojo['com-46-50']();
            } else {
              k3_com_kojo['com-46-51']();
            }
            if (rand_n(2) === 0) {
              k3_com_kojo['com-46-52']();
            } else {
              k3_com_kojo['com-46-53']();
            }
            if (rand_n(2) === 0) {
              await k3_com_kojo['com-46-54']();
            } else {
              await k3_com_kojo['com-46-55']();
            }
            if (rand_n(2) === 0) {
              await k3_com_kojo['com-46-56']();
            } else {
              await k3_com_kojo['com-46-57']({ SELF_FIRST: scf() });
            }
          } else {
            await k3_com_kojo['com-46-58']();
          }
          EraChara.get(target).cflag.set(387, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(387) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k3_com_kojo['com-46-59']();
          EraChara.get(target).cflag.set(387, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(387) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          for (const count of era.getAddedCharacters()) {
            if (
              EraChara.get(target).tequip.get(54) === 1 &&
              EraChara.get(count).cflag.get(1) === 2 &&
              EraChara.get(count).cflag.get(501) === 9 &&
              EraChara.get(target).abl.get(17) >= 5
            ) {
              if (rand_n(3) === 0) {
                await k3_com_kojo['com-46-60']({ SELF: sc() });
              } else if (rand_n(2) === 0) {
                await k3_com_kojo['com-46-61']();
              } else {
                await k3_com_kojo['com-46-62']();
              }
              EraChara.get(target).cflag.set(387, 3);
              return 0;
            } else if (
              EraChara.get(target).tequip.get(54) === 1 &&
              EraChara.get(count).cflag.get(1) === 2 &&
              EraChara.get(count).cflag.get(501) === 9
            ) {
              await k3_com_kojo['com-46-63']();
              EraChara.get(target).cflag.set(387, 3);
              return 0;
            }
          }

          if (EraChara.get(target).tequip.get(54) === 1) {
            if (rand_n(3) === 0) {
              await k3_com_kojo['com-46-64']({ SELF: sc(), SELF_FIRST: scf() });
            } else if (rand_n(2) === 0) {
              await k3_com_kojo['com-46-65']();
            } else {
              await k3_com_kojo['com-46-66']();
            }
          } else {
            // 同一行输出：PRINTFORM 不换行，三支的
            // PRINTFORMW 各自收行。前缀提到语句外共用——各支语句只列本支的基准，
            // 前缀留在里面会多出一段不属于本支的插值记号（抽签顺序不变，#623）
            const crying_out = rand_n(3) === 0;
            const line_head = `「不、骗人的吧！${'\u3000'}像这样子动着…慢慢排出来、菊穴、还蠕动`;
            if (crying_out) {
              await era.printAndWait(line_head + `着……竟然…」`);
            } else if (rand_n(2) === 0) {
              await era.printAndWait(line_head + `着……唔！」`);
            } else {
              await era.printAndWait(line_head + `着…明明不可以的……」`);
            }
          }
          EraChara.get(target).cflag.set(387, 3);
        } else if (
          EraChara.get(target).cflag.get(387) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          if (EraChara.get(target).mark.get(2) === 3) {
            for (const count of era.getAddedCharacters()) {
              if (
                EraChara.get(target).tequip.get(54) === 1 &&
                EraChara.get(count).cflag.get(1) === 2 &&
                EraChara.get(count).cflag.get(501) === 9
              ) {
                await k3_com_kojo['com-46-67']({ SELF: sc() });
                EraChara.get(target).cflag.set(387, 2);
                return 0;
              }
            }

            if (
              EraChara.get(target).tequip.get(54) === 1 &&
              EraChara.get(target).tequip.get(53) === 1
            ) {
              k3_com_kojo['com-46-68']({ TARGET: target_name });
              await k3_com_kojo['com-46-69']({ SELF: sc() });
            } else if (EraChara.get(target).tequip.get(54) === 1) {
              await k3_com_kojo['com-46-70']();
            } else if (EraChara.get(target).tequip.get(53) === 1) {
              await k3_com_kojo['com-46-71']();
            } else {
              // 三条支合成同一行输出：前缀不换行（行尾的全角空格是行
              // 排版的一部分，保留），三支各自的语句各自收行。前缀为三
              // 支共用，提到语句外（#623）
              const birth_shown = rand_n(3) === 0;
              const line_head = `「原、原谅我…啊啊啊啊！！${'\u3000'}`;
              if (birth_shown) {
                await era.printAndWait(
                  line_head + `又要…出来了、出…快停下来啊……！！」`,
                );
              } else if (rand_n(2) === 0) {
                await era.printAndWait(
                  line_head +
                    `请、请怜悯下…！${'\u3000'}啊？${'\u3000'}啊啊、不要啊啊……」`,
                );
              } else {
                await era.printAndWait(
                  line_head + `不要…请原俩…啊啊啊！${'\u3000'}啊啊啊……」」`,
                );
              }
            }
          } else {
            for (const count of era.getAddedCharacters()) {
              if (
                EraChara.get(target).tequip.get(54) === 1 &&
                EraChara.get(count).cflag.get(1) === 2 &&
                EraChara.get(count).cflag.get(501) === 9
              ) {
                await k3_com_kojo['com-46-72']({ SELF: sc() });
                EraChara.get(target).cflag.set(387, 2);
                return 0;
              }
            }

            if (
              EraChara.get(target).tequip.get(54) === 1 &&
              EraChara.get(target).tequip.get(53) === 1
            ) {
              await k3_com_kojo['com-46-73']();
            } else if (EraChara.get(target).tequip.get(54) === 1) {
              await k3_com_kojo['com-46-74']();
            } else if (EraChara.get(target).tequip.get(53) === 1) {
              await k3_com_kojo['com-46-75']();
            } else {
              await k3_com_kojo['com-46-76']();
            }
          }
          EraChara.get(target).cflag.set(387, 2);
        }
        return 0;
      }
    }
  }

  /** COM 55：放置ＰＬＡＹ */
  async com_55(rand) {
    const { target, target_name, player_name, sc, scf } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(356) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k3_com_kojo['com-55-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-55-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-55-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k3_com_kojo['com-55-4']({ TARGET: target_name });
      }
      era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k3_com_kojo['com-55-5']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k3_com_kojo['com-55-6']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k3_com_kojo['com-55-7']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k3_com_kojo['com-55-8']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k3_com_kojo['com-55-9']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(16)) {
        k3_com_kojo['com-55-10']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k3_com_kojo['com-55-11']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k3_com_kojo['com-55-12']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k3_com_kojo['com-55-13']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k3_com_kojo['com-55-14']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k3_com_kojo['com-55-15']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k3_com_kojo['com-55-16']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(356, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k3_com_kojo['com-55-17']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-55-18']({
          TARGET: target_name,
          SELF: sc(),
          SELF_FIRST: scf(),
        });
        EraChara.get(target).cflag.set(356, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-55-19']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(356, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-55-20']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(356, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-55-21']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(356, 3);
      } else if (
        EraChara.get(target).cflag.get(356) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-55-22']({ TARGET: target_name });
        EraChara.get(target).cflag.set(356, 2);
      }
      era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k3_com_kojo['com-55-23']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k3_com_kojo['com-55-24']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k3_com_kojo['com-55-25']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k3_com_kojo['com-55-26']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k3_com_kojo['com-55-27']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(16)) {
        k3_com_kojo['com-55-28']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k3_com_kojo['com-55-29']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k3_com_kojo['com-55-30']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k3_com_kojo['com-55-31']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k3_com_kojo['com-55-32']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k3_com_kojo['com-55-33']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k3_com_kojo['com-55-34']({ TARGET: target_name });
      }
      return 0;
    }
  }

  /** COM 56：交谈 */
  async com_56(rand) {
    const { rand_n, target, target_name, player_name, master_name, sc } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(357) === 0) {
      if (EraChara.get(target).tequip.get(53) === 1) {
        k3_com_kojo['com-56-1']({ TARGET: target_name, MASTER: master_name });
        if (
          rand_n(3) === 0 &&
          (EraChara.get(target).talent.get(89) ||
            EraChara.get(target).abl.get(17) >= 5)
        ) {
          // 同一行输出（#600）
          const masturbation = (EraChara.get(target).abl.get(31) || 0) >= 3;
          era.print(
            `${target_name}将自己的本名、接下来要进行的性体验` +
              (masturbation ? '还有手淫时妄想的内容' : '') +
              `之类的兴高采烈地说个不停……`,
          );
          k3_com_kojo['com-56-2']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          k3_com_kojo['com-56-3']({ TARGET: target_name });
          await k3_com_kojo['com-56-4']({ SELF: sc() });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          k3_com_kojo['com-56-5']({ TARGET: target_name });
          await k3_com_kojo['com-56-6']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          k3_com_kojo['com-56-7']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          k3_com_kojo['com-56-8']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k3_com_kojo['com-56-9']({ TARGET: target_name });
        }
      } else {
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          // 同一行输出：PRINTFORM 不换行、
          // PRINTFORML 收行（前缀与支文本本来就在同一条语句里，只是基准漏了
          // ——#623 按各支的末行各记各的，其余支仍是各自的行）
          k3_com_kojo['com-56-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5) &&
          era_tflag.get(60)
        ) {
          era.print(
            player_name + `向其搭话后，${target_name}摇晃着腰说起了淫猥的话语`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).abl.get(10) >= 5 ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).talent.get(76)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 同一行输出：中段 IF/ELSEIF 二选一（
          // 都不中时那一截就是空的，末行 PRINTFORML 收行（#600）
          const excited =
            EraChara.get(target).tequip.get(11) ||
            EraChara.get(target).tequip.get(13) ||
            EraChara.get(target).tequip.get(14) ||
            EraChara.get(target).tequip.get(15) ||
            EraChara.get(target).tequip.get(16) ||
            EraChara.get(target).tequip.get(17);
          const painful =
            EraChara.get(target).tequip.get(44) ||
            EraChara.get(target).tequip.get(49);
          era.print(
            player_name +
              `向其搭话后，${target_name}发出了` +
              (excited ? '欢喜的' : painful ? '苦痛的' : '') +
              `叫声，拼命地向你回话了。`,
          );
        } else if (EraChara.get(target).talent.get(76) === 1) {
          era.print(
            player_name +
              `向其搭话后，${target_name}有点害羞地向你撒娇地一样靠近过来了。`,
          );
          await k3_com_kojo['com-56-11']({ SELF: sc() });
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5
        ) {
          era.print(
            player_name + `向其搭话后，${target_name}融洽地向你回话了。`,
          );
          await k3_com_kojo['com-56-12']({ SELF: sc() });
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          EraChara.get(target).abl.get(10) >= 3
        ) {
          era.print(
            player_name +
              `向其搭话后，${target_name}就担惊受怕地样子向你回话了`,
          );
          await k3_com_kojo['com-56-13']();
        } else {
          era.print(
            player_name + `向其搭话后，${target_name}好像根本没有听到一样………`,
          );
        }
      }
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53) === 1) {
        k3_com_kojo['com-56-14']({ TARGET: target_name, MASTER: master_name });
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          k3_com_kojo['com-56-15']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5) &&
          era_tflag.get(60)
        ) {
          k3_com_kojo['com-56-16']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          rand_n(3) === 0 &&
          (EraChara.get(target).talent.get(89) ||
            EraChara.get(target).abl.get(17) >= 5)
        ) {
          // 与上一段同型（#600）
          const masturbation = (EraChara.get(target).abl.get(31) || 0) >= 3;
          era.print(
            `${target_name}将自己的本名、接下来要进行的性体验` +
              (masturbation ? '还有手淫时妄想的内容' : '') +
              `之类的兴高采烈地说个不停……`,
          );
          k3_com_kojo['com-56-17']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          k3_com_kojo['com-56-18']({ TARGET: target_name });
          await k3_com_kojo['com-56-19']({ SELF: sc() });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          k3_com_kojo['com-56-20']({ TARGET: target_name });
          await k3_com_kojo['com-56-21']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          k3_com_kojo['com-56-22']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          k3_com_kojo['com-56-23']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k3_com_kojo['com-56-24']({ TARGET: target_name });
        }
      } else {
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          // 与上一段同型（二回目，基准漏了一段，#623）
          k3_com_kojo['com-56-25']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5) &&
          era_tflag.get(60)
        ) {
          era.print(
            player_name + `向其搭话后，${target_name}摇晃着腰说起了淫猥的话语`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).abl.get(10) >= 5 ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).talent.get(76)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 与上一段同型（#600）
          const excited =
            EraChara.get(target).tequip.get(11) ||
            EraChara.get(target).tequip.get(13) ||
            EraChara.get(target).tequip.get(14) ||
            EraChara.get(target).tequip.get(15) ||
            EraChara.get(target).tequip.get(16) ||
            EraChara.get(target).tequip.get(17);
          const painful =
            EraChara.get(target).tequip.get(44) ||
            EraChara.get(target).tequip.get(49);
          era.print(
            player_name +
              `向其搭话后，${target_name}发出了` +
              (excited ? '欢喜的' : painful ? '苦痛的' : '') +
              `叫声，拼命地向你回话了。`,
          );
        } else if (EraChara.get(target).talent.get(76) === 1) {
          era.print(
            player_name +
              `向其搭话后，${target_name}有点害羞地向你撒娇地一样靠近过来了。`,
          );
          await k3_com_kojo['com-56-26']({ SELF: sc() });
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5
        ) {
          era.print(
            player_name + `向其搭话后，${target_name}融洽地向你回话了。`,
          );
          await k3_com_kojo['com-56-27']({ SELF: sc() });
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          EraChara.get(target).abl.get(10) >= 3
        ) {
          era.print(
            player_name +
              `向其搭话后，${target_name}就担惊受怕地样子向你回话了`,
          );
          await k3_com_kojo['com-56-28']();
        } else {
          era.print(
            player_name + `向其搭话后，${target_name}好像根本没有听到一样………`,
          );
        }
      }
      return 0;
    }
  }

  /** COM 69：六九式 */
  async com_69(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(364) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-69-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-69-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k3_com_kojo['com-69-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k3_com_kojo['com-69-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(364, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-69-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(364, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-69-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(364, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(364) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-69-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(364, 3);
      } else if (
        EraChara.get(target).cflag.get(364) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-69-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(364, 2);
      }
      return 0;
    }
  }

  /** COM 80：强制口交 */
  async com_80(rand) {
    const { target, target_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(381) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-80-1']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k3_com_kojo['com-80-2']({ TARGET: target_name });
      } else {
        await k3_com_kojo['com-80-3']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(381, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(381) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-80-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(381, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(381) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-80-5']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(381, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(381) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-80-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(381, 3);
      } else if (
        EraChara.get(target).cflag.get(381) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-80-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(381, 2);
      }
      return 0;
    }
  }

  /** COM 87：穿环 */
  async com_87(rand) {
    const { target, target_name, player_name, sc, scf } = bind_ctx(rand);
    let p = 0;
    p = piercing_state.p;

    if (EraChara.get(target).cflag.get(348) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k3_com_kojo['com-87-1']({ TARGET: target_name });

          if (p === 1) {
            await k3_com_kojo['com-87-2']({ TARGET: target_name });
          } else if (p === 2) {
            await k3_com_kojo['com-87-3']({ TARGET: target_name });
          } else if (p === 4) {
            await k3_com_kojo['com-87-4']({ TARGET: target_name });
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k3_com_kojo['com-87-5']({ TARGET: target_name });
            } else {
              await k3_com_kojo['com-87-6']({
                TARGET: target_name,
                SELF: sc(),
              });
            }
          } else if (p === 16) {
            await k3_com_kojo['com-87-7']({ SELF: sc() });
          } else if (p === 32) {
            await k3_com_kojo['com-87-8']({ TARGET: target_name });
          } else if (p === 64) {
            await k3_com_kojo['com-87-9']({ TARGET: target_name });
          }
        } else {
          await k3_com_kojo['com-87-10']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k3_com_kojo['com-87-11']({ TARGET: target_name });

          if (p === 1) {
            await k3_com_kojo['com-87-12']({ TARGET: target_name, SELF: sc() });
          } else if (p === 2) {
            await k3_com_kojo['com-87-13']({ TARGET: target_name, SELF: sc() });
          } else if (p === 4) {
            await k3_com_kojo['com-87-14']({ TARGET: target_name });
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k3_com_kojo['com-87-15']({
                TARGET: target_name,
                SELF: sc(),
              });
            } else {
              await k3_com_kojo['com-87-16']({
                TARGET: target_name,
                SELF: sc(),
              });
            }
          } else if (p === 16) {
            await k3_com_kojo['com-87-17']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (p === 32) {
            await k3_com_kojo['com-87-18']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (p === 64) {
            await k3_com_kojo['com-87-19']({ TARGET: target_name });
          }
        } else {
          await k3_com_kojo['com-87-20']({ TARGET: target_name });
        }
      } else {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k3_com_kojo['com-87-21']({ TARGET: target_name });

          if (p === 1) {
            await k3_com_kojo['com-87-22']({ TARGET: target_name });
          } else if (p === 2) {
            await k3_com_kojo['com-87-23']({ TARGET: target_name });
          } else if (p === 4) {
            await k3_com_kojo['com-87-24']({ TARGET: target_name });
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k3_com_kojo['com-87-25']({ TARGET: target_name });
            } else {
              await k3_com_kojo['com-87-26']({
                TARGET: target_name,
                SELF: sc(),
                SELF_FIRST: scf(),
              });
            }
          } else if (p === 16) {
            await k3_com_kojo['com-87-27']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (p === 32) {
            await k3_com_kojo['com-87-28']({ TARGET: target_name, SELF: sc() });
          } else if (p === 64) {
            await k3_com_kojo['com-87-29']({ TARGET: target_name, SELF: sc() });
          }
        } else {
          await k3_com_kojo['com-87-30']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(348, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p === 1) {
            await k3_com_kojo['com-87-31']({ TARGET: target_name });
          } else if (p === 2) {
            await k3_com_kojo['com-87-32']({ TARGET: target_name });
          } else if (p === 4) {
            await k3_com_kojo['com-87-33']({ TARGET: target_name });
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k3_com_kojo['com-87-34']({ TARGET: target_name });
            } else {
              await k3_com_kojo['com-87-35']({
                TARGET: target_name,
                SELF: sc(),
              });
            }
          } else if (p === 16) {
            await k3_com_kojo['com-87-36']({ SELF: sc() });
          } else if (p === 32) {
            await k3_com_kojo['com-87-37']({ TARGET: target_name });
          } else if (p === 64) {
            await k3_com_kojo['com-87-38']({ TARGET: target_name });
          }
        } else {
          await k3_com_kojo['com-87-39']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(348, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p === 1) {
            await k3_com_kojo['com-87-40']({ TARGET: target_name, SELF: sc() });
          } else if (p === 2) {
            await k3_com_kojo['com-87-41']({ TARGET: target_name, SELF: sc() });
          } else if (p === 4) {
            await k3_com_kojo['com-87-42']({ TARGET: target_name });
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k3_com_kojo['com-87-43']({
                TARGET: target_name,
                SELF: sc(),
              });
            } else {
              await k3_com_kojo['com-87-44']({
                TARGET: target_name,
                SELF: sc(),
              });
            }
          } else if (p === 16) {
            await k3_com_kojo['com-87-45']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (p === 32) {
            await k3_com_kojo['com-87-46']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (p === 64) {
            await k3_com_kojo['com-87-47']({ TARGET: target_name });
          }
        } else {
          await k3_com_kojo['com-87-48']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(348, 3);
      } else if (
        EraChara.get(target).cflag.get(348) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p === 1) {
            await k3_com_kojo['com-87-49']({ TARGET: target_name });
          } else if (p === 2) {
            await k3_com_kojo['com-87-50']({ TARGET: target_name });
          } else if (p === 4) {
            await k3_com_kojo['com-87-51']({ TARGET: target_name });
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k3_com_kojo['com-87-52']({ TARGET: target_name });
            } else {
              await k3_com_kojo['com-87-53']({
                TARGET: target_name,
                SELF: sc(),
                SELF_FIRST: scf(),
              });
            }
          } else if (p === 16) {
            await k3_com_kojo['com-87-54']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (p === 32) {
            await k3_com_kojo['com-87-55']({ TARGET: target_name, SELF: sc() });
          } else if (p === 64) {
            await k3_com_kojo['com-87-56']({ TARGET: target_name, SELF: sc() });
          }
        } else {
          await k3_com_kojo['com-87-57']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(348, 2);
      }
    }
    return 0;
  }

  /** COM 123：乳夹口交 */
  async com_123(rand) {
    const { rand_n, target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(360) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-123-1']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-123-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k3_com_kojo['com-123-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k3_com_kojo['com-123-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(360, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-123-5']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(360, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-123-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(360, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(360) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-123-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k3_com_kojo['com-123-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        if (rand_n(2) === 0) {
          await k3_com_kojo['com-123-9']({ SELF: sc() });
        } else {
          await k3_com_kojo['com-123-10']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(360, 3);
      } else if (
        EraChara.get(target).cflag.get(360) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-123-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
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
        await k3_com_kojo['com-124-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-124-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k3_com_kojo['com-124-3']({ TARGET: target_name });
      } else {
        await k3_com_kojo['com-124-4']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(365, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-124-5']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(365, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-124-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(365, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-124-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(365, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-124-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(365, 2);
      }
      return 0;
    }
  }

  /** COM 125：口交时自慰 */
  async com_125(rand) {
    const { target, target_name, player_name, sc } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(361) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-125-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-125-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k3_com_kojo['com-125-3']({ TARGET: target_name });
      } else {
        await k3_com_kojo['com-125-4']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(361, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-125-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(361, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-125-6']({
          TARGET: target_name,
          SELF: sc(),
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(361, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(361) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-125-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(361, 3);
      } else if (
        EraChara.get(target).cflag.get(361) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-125-8']({ TARGET: target_name });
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
        await k3_com_kojo['com-126-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-126-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k3_com_kojo['com-126-3']({ TARGET: target_name });
      } else {
        await k3_com_kojo['com-126-4']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(362, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-126-5']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(362, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-126-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(362, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(362) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-126-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(362, 3);
      } else if (
        EraChara.get(target).cflag.get(362) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-126-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(362, 2);
      }
      return 0;
    }
  }

  /** COM 127：真空口交 */
  async com_127(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(363) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k3_com_kojo['com-127-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k3_com_kojo['com-127-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k3_com_kojo['com-127-3']({ TARGET: target_name });
      } else {
        await k3_com_kojo['com-127-4']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(363, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-127-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(363, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-127-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(363, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k3_com_kojo['com-127-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(363, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k3_com_kojo['com-127-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(363, 2);
      }
      return 0;
    }
  }
}

/**
 * 兼容导出（#861）：口上测试直调本函数驱动头部检查与指令分支。
 * 与工厂入口同一条路径：基类模板方法 → header_checks → select_com。
 * 适配器不是口上本体——指令口上的接线由工厂的 run_select_com 完成。
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @returns {Promise<number>} 0（调用方不读）
 */
const kojo_message_com_3 = async (rand) => new KojoK3(3).kojo_message_com(rand);

// 模块装载即登记口上类（#859 起这是本模块唯一的启动副作用：分发按键查工厂，
// 事件接线在 kojo-system.js 一处完成）。
register_kojo(3, KojoK3);

module.exports = {
  KojoK3,
  kojo_message_com_3,
  dog_kojo_3,
  colosseum_kojo_3,
  k3_kojo2,
};
