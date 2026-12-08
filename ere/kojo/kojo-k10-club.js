/* eslint-disable no-irregular-whitespace, no-dupe-else-if */
/**
 * @file 俱乐部性格口上 K10：EVENTTRAIN 主体 + 指令口上（issue #241）。
 *
 * 「口上存在标志」一档（EVENTTRAIN #PRI 置位、EVENTEND #LATER 清零）随 #859
 * 删除：分发改由工厂按 `get_kojo_num` 的编号取实例，模块装没装就是标志本身。
 * == 头部七道检查（kojo_message_com_10，与 K3/K7 顺序不同） ==
 *
 * ①ASSI>0 && ASSIPLAY → return 0；②TEQUIP:45 && SELECTCOM!=45 → return 0；
 * ③TFLAG:899（失神）→ return 0；④TEQUIP:89 → CALL DOG_KOJO_10, return 0；
 * ⑤TEQUIP:55 → CALL COLOSSEUM_KOJO_10, return 0；⑥TALENT:TARGET:9==1 →
 * return 0；⑦TEQUIP:90 → return 0。COLOSSEUM_KOJO_10/DOG_KOJO_10 是本文件
 * 内本地函数（K3 colosseum_kojo_3/dog_kojo_3 同构先例），不进 family。
 *
 * == 状态机（CFLAG:301，K3 kojo-k3-noble.js 惯例） ==
 *
 * 爱抚/舔阴/肛门爱抚/自慰/口交_主/胸爱抚/接吻等各自一条 CFLAG 计数器状态
 * 机，FLAG:7 == 2（默认）时上限旁路、每次都出声；FLAG:7 == 1 时逐阶段推进。
 * 门槛按素质（TALENT:76 淫乱 / TALENT:85 爱慕）与刻印/润滑档位分支，写法
 * 与 K3 一致，此处不重复展开。
 *
 * == ntr_koujo_k10 ==
 *
 * P 由外部调用方传入（K1/K3/K5/K7 同族先例），本文件内暂无调用点——与
 * 其余已实现的 K 文件同构现状，不属这张工单的缺陷。
 *
 * == 空台词槽 ==
 *
 * MUSEUM_KOUJO_K10（展品编号）、BANISHMENT_KOUJO_K10（处分号）、
 * GROTESQUE_KOUJO_K10（处分方式）都有未填写正文的台词档（哪些档为空见
 * 各函数头），这些档输出空行，不代填台词。
 *
 * SELL_MATURO_K0 成熟出售真身已随 #338 接通。
 *
 * == 口上子类（#856） ==
 *
 * 文件末尾的 KojoK10 是口上基类（`ere/kojo/kojo-base.js`）的子类：钩子各自转交
 * 本文件的口上本体，注册进工厂后由 `run_kojo` 取实例执行。台词本体没有搬家
 * （#891/#892 迁 .kojo 时整体替换），本票只把「K10 在哪个时机说话」收成一张清单。
 *
 * == 指令口上（#863） ==
 *
 * 指令口上不再是一个按 SELECTCOM 逐段 if 的巨型函数：每个指令一个
 * `com_<编号>` 方法，由工厂的 `run_select_com` 按训练指令枚举
 * （`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND`）反查；头部检查收在
 * `header_checks()`，共用读取面由 `bind_ctx(rand)` 提供。模块导出的
 * `kojo_message_com_10` 是薄壳，走基类模板方法（头部检查 → 指令方法）。
 *
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const era_item = require('#/era-utils/era-item');
const { sell_maturo_k0 } = require('#/system/stronghold/sell-maturo-k0');
const era_flag = require('#/era-utils/era-flag');
const { KojoBase } = require('#/kojo/kojo-base');
const { register_kojo, run_select_com } = require('#/kojo/kojo-factory');
const { heart } = require('#/kojo/kojo-text');
const { gobi_text } = require('#/data/gobi-koujo-const');
const kojo_event = require('#/utils/self-kojo-event');
const { chara_name, chara_nickname } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');

const { piercing_state } = require('#/system/train/piercing-state');

const { PALAMLV } = require('#/data/palam-level-const');
const k10_event_train_kojo = require('#/kojo/kojo-k10-club/event-train.kojo');
const k10_event_end_kojo = require('#/kojo/kojo-k10-club/event-end.kojo');
const k10_palamcng_kojo = require('#/kojo/kojo-k10-club/palamcng.kojo');
const k10_markcng_kojo = require('#/kojo/kojo-k10-club/markcng.kojo');
const k10_self_kojo = require('#/kojo/kojo-k10-club/self.kojo');
const k10_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k10-club/dungeon-ryouzyoku.kojo');
const k10_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k10-club/dungeon-ryouzyoku-after.kojo');
const k10_dungeon_victory_kojo = require('#/kojo/kojo-k10-club/dungeon-victory.kojo');
const k10_dungeon_attack_kojo = require('#/kojo/kojo-k10-club/dungeon-attack.kojo');
const k10_benki_kojo = require('#/kojo/kojo-k10-club/benki.kojo');
const k10_colosseum_kojo = require('#/kojo/kojo-k10-club/colosseum.kojo');
const k10_ntr_kojo = require('#/kojo/kojo-k10-club/ntr.kojo');
const k10_execution_kojo = require('#/kojo/kojo-k10-club/execution.kojo');
const k10_museum_kojo = require('#/kojo/kojo-k10-club/museum.kojo');
const k10_banishment_kojo = require('#/kojo/kojo-k10-club/banishment.kojo');
const k10_public_execution_kojo = require('#/kojo/kojo-k10-club/public-execution.kojo');
const k10_enterenemy_kojo = require('#/kojo/kojo-k10-club/enterenemy.kojo');
const k10_gohoubi_request_kojo = require('#/kojo/kojo-k10-club/gohoubi-request.kojo');
const k10_gohoubi_after_kojo = require('#/kojo/kojo-k10-club/gohoubi-after.kojo');
const k10_osioki_kojo = require('#/kojo/kojo-k10-club/osioki.kojo');
const k10_com_kojo = require('#/kojo/kojo-k10-club/com.kojo');

// EVENTTRAIN NORMAL 档：调教开始时的口上。CFLAG:201 状态机——
// 初调教（0）→ 魔族化仅一次（<5 且未魔族化）→ NTR 再捕获（>=1 &&
// CFLAG:650==1）→ 屈服刻印 Lv1/2/3（各一次）→ 淫乱 → 爱慕 → 简易助手
// 分支（NO:ASSI 直判 20/21/22）→ 二回目以降调 k10_kojo2。
async function handle_train() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const assi = era_flag.assi; // NO:ASSI（ere 角色 ID 直接对应）
  const assi_name = chara_name(assi); // %SAVESTR:ASSI%
  const master = 0; // MASTER 恒为角色 0（K1 kojo-k1-confident.js 先例）
  const time_word = era_flag.time == 0 ? '今日' : '今夜'; // 「TIME == 0 ? 今日 # 今夜」三目（K7 先例，page-main-menu.js 的 TIME 惯例）

  if ((era_flag.kojo_switch || 0) <= 0) {
    return 0;
  }

  if (EraChara.get(target).talent.get(121) != 1) {
    return 0;
  }

  if (EraChara.get(target).cflag.get(201) == 0) {
    era.drawLine();

    if (EraChara.get(target).talent.get(314) == 9) {
      await k10_event_train_kojo['event-train-1']({ TARGET: target_name });
      // 的两项 → 按钮（PR #53 通则，正文不写 [编号]；#572）
      era.printButton('- 直不起来。', 0); // （「- 」属于正文）
      era.printButton('- 就是这样才好。', 1);
      let result0;
      for (;;) {
        result0 = await era.input(); // $INPUT_LOOP / INPUT
        if (result0 < 0 || result0 > 1) {
          continue; // GOTO INPUT_LOOP
        }
        break;
      }
      if (result0 == 0) {
        await k10_event_train_kojo['event-train-2']({ TARGET: target_name });
      } else if (result0 == 1) {
        await k10_event_train_kojo['event-train-3']({ TARGET: target_name });
      }
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);

      // CFLAG:370  = 1（变量语义：CFLAG 族，370）
      EraChara.get(target).cflag.set(370, 1);
    } else {
      await k10_event_train_kojo['event-train-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // 的两项 → 按钮（同上）
      era.printButton('- 直不起来。', 0);
      era.printButton('- 就是这样才赞！', 1);
      let result1;
      for (;;) {
        result1 = await era.input(); // $INPUT_LOOP1 / INPUT
        if (result1 < 0 || result1 > 1) {
          continue; // GOTO INPUT_LOOP1
        }
        break;
      }
      if (result1 == 0) {
        await k10_event_train_kojo['event-train-5']({ TARGET: target_name });
      } else if (result1 == 1) {
        await k10_event_train_kojo['event-train-6']({ TARGET: target_name });
      }
    }
    // CFLAG:201  = 1（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 1);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).cflag.get(370) == 0 &&
    EraChara.get(target).talent.get(314) == 9 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 0
  ) {
    era.drawLine();
    await k10_event_train_kojo['event-train-7']({ TARGET: target_name });

    // CFLAG:370  = 2（变量语义：CFLAG 族，370）
    EraChara.get(target).cflag.set(370, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) >= 1 &&
    EraChara.get(target).cflag.get(650) == 1
  ) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      era.drawLine();
      await k10_event_train_kojo['event-train-8']({
        PLAYER: player_name,
        TARGET: target_name,
      });

      // CFLAG:650  = 0（变量语义：CFLAG 族，650）
      EraChara.get(target).cflag.set(650, 0);
    } else {
      era.drawLine();
      await k10_event_train_kojo['event-train-9']({
        PLAYER: player_name,
        TARGET: target_name,
      });

      // CFLAG:650  = 0（变量语义：CFLAG 族，650）
      EraChara.get(target).cflag.set(650, 0);
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) == 1
  ) {
    era.drawLine();
    await k10_event_train_kojo['event-train-10']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    // CFLAG:201  = 2（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) == 2
  ) {
    era.drawLine();
    await k10_event_train_kojo['event-train-11']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    // CFLAG:201  = 3（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) == 3 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    era.drawLine();
    await k10_event_train_kojo['event-train-12']({ TARGET: target_name });
    // CFLAG:201  = 4（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 1 &&
    EraChara.get(target).talent.get(314) != 9
  ) {
    era.drawLine();
    await k10_event_train_kojo['event-train-13']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    if (EraChara.get(target).talent.get(0) == 1) {
      await k10_event_train_kojo['event-train-14']({ TARGET: target_name });
    } else {
      await k10_event_train_kojo['event-train-15']({ TARGET: target_name });
    }
    // CFLAG:201  = 5（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) == 9 &&
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 1
  ) {
    era.drawLine();

    if (EraChara.get(target).cflag.get(370) == 1) {
      await k10_event_train_kojo['event-train-16']({ TARGET: target_name });
      if (EraChara.get(target).talent.get(0) == 1) {
        await k10_event_train_kojo['event-train-17']({ TARGET: target_name });
      } else {
        await k10_event_train_kojo['event-train-18']({ TARGET: target_name });
      }
      // CFLAG:201  = 6（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) == 2) {
      await k10_event_train_kojo['event-train-19']({ TARGET: target_name });
      if (EraChara.get(target).talent.get(0) == 1) {
        await k10_event_train_kojo['event-train-20']({ TARGET: target_name });
      } else {
        await k10_event_train_kojo['event-train-21']({ TARGET: target_name });
      }
      // CFLAG:201  = 6（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else {
      await k10_event_train_kojo['event-train-22']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:201  = 6（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    }
  } else if (
    EraChara.get(target).cflag.get(201) < 7 &&
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).talent.get(314) != 9 &&
    EraChara.get(target).talent.get(76) == 0
  ) {
    era.drawLine();
    await k10_event_train_kojo['event-train-23']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    // CFLAG:201  = 7（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 7);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) == 9 &&
    EraChara.get(target).cflag.get(201) < 8 &&
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).talent.get(76) == 0
  ) {
    era.drawLine();

    if (EraChara.get(target).cflag.get(370) == 1) {
      await k10_event_train_kojo['event-train-24']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:201  = 8（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) == 2) {
      await k10_event_train_kojo['event-train-25']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:201  = 8（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else {
      await k10_event_train_kojo['event-train-26']({ TARGET: target_name });
      // CFLAG:201  = 8（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    }
  } else if (
    EraChara.get(target).talent.get(9) == 1 &&
    EraChara.get(target).cflag.get(201) < 9
  ) {
    era.drawLine();
    await k10_event_train_kojo['event-train-27']({ TARGET: target_name });
    // CFLAG:201  = 9（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 9);
    return 1;
  } else if (EraChara.get(target).talent.get(9) == 1) {
    await k10_kojo2(); // 崩坏した場合は二回目以降へ
  } else if (era_flag.assi < 0) {
    await k10_kojo2(); // 助手なしは二回目以降へ
  } else if (EraChara.get(master).talent.get(122) == 0) {
    await k10_kojo2(); // 你が男じゃなかったら二回目以降へ
  } else if (assi == 20) {
    era.drawLine();

    if (EraChara.get(target).cflag.get(202) == 0) {
      if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k10_event_train_kojo['event-train-28']({
          ASSISTANT: assi_name,
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:202  = 2（变量语义：CFLAG 族，202）
        EraChara.get(target).cflag.set(202, 2);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k10_event_train_kojo['event-train-29']({
          ASSISTANT: assi_name,
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:202  = 2（变量语义：CFLAG 族，202）
        EraChara.get(target).cflag.set(202, 2);
      } else {
        await k10_event_train_kojo['event-train-30']({
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
        // CFLAG:202  = 1（变量语义：CFLAG 族，202）
        EraChara.get(target).cflag.set(202, 1);
      }
      return 1;
    } else if (
      // `CFLAG:202 == 1 && FLAG:7 == 2 && TALENT:85 == 1 || TALENT:76 == 1`
      // 同层混写：旧引擎的 && 与 || 同优先级、左结合，读作
      // `(三项 && ) || 淫乱`——`||` 之后没有 `&&`，两种读法同值（#517）。
      // 本文件另两处同形（202/203/204 三阶）。
      (EraChara.get(target).cflag.get(202) == 1 &&
        era_flag.kojo_switch == 2 &&
        EraChara.get(target).talent.get(85) == 1) ||
      EraChara.get(target).talent.get(76) == 1
    ) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await k10_event_train_kojo['event-train-31']({
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
        // CFLAG:202  = 2（变量语义：CFLAG 族，202）
        EraChara.get(target).cflag.set(202, 2);
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await k10_event_train_kojo['event-train-32']({
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
        // CFLAG:202  = 2（变量语义：CFLAG 族，202）
        EraChara.get(target).cflag.set(202, 2);
      }
      return 1;
    } else if (
      EraChara.get(target).cflag.get(202) == 2 &&
      era_flag.kojo_switch == 2
    ) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await k10_event_train_kojo['event-train-33']({
          ASSISTANT: assi_name,
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await k10_event_train_kojo['event-train-34']({
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
      }
      return 1;
    } else {
      await k10_event_train_kojo['event-train-35']({
        ASSISTANT: assi_name,
        TARGET: target_name,
      });
      return 1;
    }
  } else if (assi == 21) {
    era.drawLine();

    if (EraChara.get(target).cflag.get(203) == 0) {
      if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k10_event_train_kojo['event-train-36']({
          PLAYER: player_name,
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
        // CFLAG:203  = 2（变量语义：CFLAG 族，203）
        EraChara.get(target).cflag.set(203, 2);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k10_event_train_kojo['event-train-37']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
        // CFLAG:203  = 2（变量语义：CFLAG 族，203）
        EraChara.get(target).cflag.set(203, 2);
      } else {
        await k10_event_train_kojo['event-train-38']({
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
        // CFLAG:203  = 1（变量语义：CFLAG 族，203）
        EraChara.get(target).cflag.set(203, 1);
      }
      return 1;
    } else if (
      (EraChara.get(target).cflag.get(203) == 1 &&
        era_flag.kojo_switch == 2 &&
        EraChara.get(target).talent.get(85) == 1) ||
      EraChara.get(target).talent.get(76) == 1
    ) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await k10_event_train_kojo['event-train-39']({
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
        // CFLAG:203  = 2（变量语义：CFLAG 族，203）
        EraChara.get(target).cflag.set(203, 2);
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await k10_event_train_kojo['event-train-40']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        // CFLAG:203  = 2（变量语义：CFLAG 族，203）
        EraChara.get(target).cflag.set(203, 2);
      }
      return 1;
    } else if (
      EraChara.get(target).cflag.get(203) == 2 &&
      era_flag.kojo_switch == 2
    ) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await k10_event_train_kojo['event-train-41']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await k10_event_train_kojo['event-train-42']({
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
      }
      return 1;
    } else {
      await k10_event_train_kojo['event-train-43']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      return 1;
    }
  } else if (assi == 22) {
    era.drawLine();

    if (EraChara.get(target).cflag.get(204) == 0) {
      if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k10_event_train_kojo['event-train-44']({
          TARGET: target_name,
          ASSISTANT: assi_name,
          PLAYER: player_name,
        });
        // CFLAG:204  = 2（变量语义：CFLAG 族，204）
        EraChara.get(target).cflag.set(204, 2);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k10_event_train_kojo['event-train-45']({
          PLAYER: player_name,
          ASSISTANT: assi_name,
          TARGET: target_name,
          TIME_WORD: time_word,
        });
        // CFLAG:204  = 2（变量语义：CFLAG 族，204）
        EraChara.get(target).cflag.set(204, 2);
      } else {
        await k10_event_train_kojo['event-train-46']({
          ASSISTANT: assi_name,
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:204  = 1（变量语义：CFLAG 族，204）
        EraChara.get(target).cflag.set(204, 1);
      }
      return 1;
    } else if (
      (EraChara.get(target).cflag.get(204) == 1 &&
        era_flag.kojo_switch == 2 &&
        EraChara.get(target).talent.get(85) == 1) ||
      EraChara.get(target).talent.get(76) == 1
    ) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await k10_event_train_kojo['event-train-47']({
          ASSISTANT: assi_name,
          TARGET: target_name,
          TIME_WORD: time_word,
        });

        // CFLAG:204  = 2（变量语义：CFLAG 族，204）
        EraChara.get(target).cflag.set(204, 2);
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await k10_event_train_kojo['event-train-48']({
          PLAYER: player_name,
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
        // CFLAG:204  = 2（变量语义：CFLAG 族，204）
        EraChara.get(target).cflag.set(204, 2);
      }
      return 1;
    } else if (
      EraChara.get(target).cflag.get(204) == 2 &&
      era_flag.kojo_switch == 2
    ) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await k10_event_train_kojo['event-train-49']({
          TARGET: target_name,
          ASSISTANT: assi_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await k10_event_train_kojo['event-train-50']({
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
      }
      return 1;
    } else {
      await k10_event_train_kojo['event-train-51']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      return 1;
    }
  } else {
    await k10_kojo2(); // 二回目以降
  }
}

/**
 * k10_kojo2：二回目以降的调教开始口上。按崩坏 / 淫乱 /
 * 爱慕（各含体力 BASE:0 高低分档）取首个命中，随机三选一收尾。
 */
async function k10_kojo2(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const glasses_word =
    EraChara.get(target).cflag.get(41) == 83 ? '扶了扶眼镜' : '向这边转了过来'; // (CFLAG:42 == 83) ? 扶了扶眼镜 # 向这边转了过来

  if (EraChara.get(target).talent.get(9) == 1 && era_flag.kojo_switch == 2) {
    era.drawLine();
    await k10_event_train_kojo['repeat-1']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 0 &&
    era_flag.kojo_switch == 2
  ) {
    era.drawLine();
    await k10_event_train_kojo['repeat-2']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 1 &&
    era_flag.kojo_switch == 2
  ) {
    era.drawLine();
    await k10_event_train_kojo['repeat-3']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 2 &&
    era_flag.kojo_switch == 2
  ) {
    era.drawLine();
    await k10_event_train_kojo['repeat-4']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 3 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 0 &&
    era_flag.kojo_switch == 2
  ) {
    era.drawLine();

    if (EraChara.get(target).mark.get(3) == 3 && era_flag.kojo_switch == 2) {
      await k10_event_train_kojo['repeat-5']({
        TARGET: target_name,
        GLASSES_WORD: glasses_word,
      });
    } else {
      await k10_event_train_kojo['repeat-6']({ TARGET: target_name });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) == 1 &&
    era_flag.kojo_switch == 2
  ) {
    era.drawLine();

    if (era_flag.clothing_system != 0) {
      if (
        !(
          EraChara.get(target).cflag.get(40) & 28 &&
          EraChara.get(target).cflag.get(41) == 1
        )
      ) {
        if (
          !(
            EraChara.get(target).cflag.get(40) & 28 &&
            EraChara.get(target).cflag.get(41) == 101
          )
        ) {
          if (
            EraChara.get(target).cflag.get(40) & 28 &&
            EraChara.get(target).cflag.get(41) == 209
          ) {
            await k10_event_train_kojo['repeat-7']({ TARGET: target_name });
            return 1;
          } else if (
            EraChara.get(target).cflag.get(40) & 28 &&
            EraChara.get(target).cflag.get(41) == 203
          ) {
            await k10_event_train_kojo['repeat-8']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            return 1;
          } else if (
            EraChara.get(target).cflag.get(40) & 28 &&
            EraChara.get(target).cflag.get(41) == 254
          ) {
            await k10_event_train_kojo['repeat-9']({ TARGET: target_name });
            return 1;
          }
        }
      }
    }

    if (EraChara.get(target).talent.get(314) == 9) {
      if (rand_n(3) == 0) {
        await k10_event_train_kojo['repeat-10']({ TARGET: target_name });
      } else if (rand_n(2) == 0) {
        await k10_event_train_kojo['repeat-11']({ TARGET: target_name });
      } else {
        await k10_event_train_kojo['repeat-12']({ TARGET: target_name });
      }
    } else {
      if (rand_n(3) == 0) {
        await k10_event_train_kojo['repeat-13']({ TARGET: target_name });
      } else if (rand_n(2) == 0) {
        await k10_event_train_kojo['repeat-14']({ TARGET: target_name });
      } else {
        await k10_event_train_kojo['repeat-15']({ TARGET: target_name });
      }
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) == 1 &&
    era_flag.kojo_switch == 2
  ) {
    era.drawLine();

    if (era_flag.clothing_system != 0) {
      if (
        !(
          EraChara.get(target).cflag.get(40) & 28 &&
          EraChara.get(target).cflag.get(41) == 1
        )
      ) {
        if (
          !(
            EraChara.get(target).cflag.get(40) & 28 &&
            EraChara.get(target).cflag.get(41) == 101
          )
        ) {
          if (
            EraChara.get(target).cflag.get(40) & 28 &&
            EraChara.get(target).cflag.get(41) == 209
          ) {
            await k10_event_train_kojo['repeat-16']({ TARGET: target_name });
            return 1;
          } else if (
            EraChara.get(target).cflag.get(40) & 28 &&
            EraChara.get(target).cflag.get(41) == 203
          ) {
            await k10_event_train_kojo['repeat-17']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            return 1;
          } else if (
            EraChara.get(target).cflag.get(40) & 28 &&
            EraChara.get(target).cflag.get(41) == 254
          ) {
            await k10_event_train_kojo['repeat-18']({ TARGET: target_name });
            return 1;
          }
        }
      }
    }

    if (EraChara.get(target).talent.get(314) == 9) {
      if (rand_n(3) == 0) {
        await k10_event_train_kojo['repeat-19']({ TARGET: target_name });
      } else if (rand_n(2) == 0) {
        await k10_event_train_kojo['repeat-20']({ TARGET: target_name });
      } else {
        await k10_event_train_kojo['repeat-21']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      if (rand_n(3) == 0) {
        await k10_event_train_kojo['repeat-22']({ TARGET: target_name });
      } else if (rand_n(2) == 0) {
        await k10_event_train_kojo['repeat-23']({ TARGET: target_name });
      } else {
        await k10_event_train_kojo['repeat-24']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    }
    return 1;
  }
  return 0;
}

// EVENTEND NORMAL 档：调教结束时的口上。死亡/崩坏跳过，随后
// 按屈服刻印 Lv0-3、淫乱/爱慕（各含体力高低分档）取首个命中。
async function handle_end() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%

  if ((era_flag.kojo_switch || 0) <= 0) {
    return 0;
  }

  if (EraChara.get(target).base.get(0) <= 0) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) == 1 && era_flag.kojo_switch == 2) {
    era.drawLine();
    await k10_event_end_kojo['event-end-1']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    EraChara.get(target).talent.get(76) == 0 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    era.drawLine();
    await k10_event_end_kojo['event-end-2']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 2 &&
    EraChara.get(target).talent.get(76) == 0 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    era.drawLine();
    await k10_event_end_kojo['event-end-3']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 3 &&
    EraChara.get(target).talent.get(76) == 0 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    era.drawLine();

    if (EraChara.get(target).mark.get(3) == 3 && era_flag.kojo_switch == 2) {
      await k10_event_end_kojo['event-end-4']({ TARGET: target_name });
    } else {
      await k10_event_end_kojo['event-end-5']({ TARGET: target_name });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) == 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();
    await k10_event_end_kojo['event-end-6']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) == 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    era.drawLine();
    await k10_event_end_kojo['event-end-7']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();
    await k10_event_end_kojo['event-end-8']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    era.drawLine();
    await k10_event_end_kojo['event-end-9']({ TARGET: target_name });
    return 1;
  }
  return 0;
}

/**
 * 指令口上共用的读取面（#863）：各 com_<编号> 方法按需取用。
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
  const master_name = chara_name(0);
  return {
    rand_n,
    target,
    player,
    target_name,
    player_name,
    master_name,
  };
}

/**
 * dog_kojo_10：兽奸PLAY专用口上（TEQUIP:89 时由 kojo_message_com_10
 * 头部检查岔入）。全篇为未填写正文的模板骨架（与 K9 的 dog_kojo_9 相同），
 * 输出语句全部落为空字符串；爱抚 CFLAG:301 起的分支状态机与
 * kojo_message_com_10 同构，计数器照常推进。
 */
async function dog_kojo_10(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;

  if (era_flag.selectcom == 0) {
    if (EraChara.get(target).cflag.get(301) == 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:301  = 1（变量语义：CFLAG 族，301）
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(301) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 7（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 6（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 5（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 4（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 3（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 2（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 1) {
    if (EraChara.get(target).cflag.get(302) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:302  = 1（变量语义：CFLAG 族，302）
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(302) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 6（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 5（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 4（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 3（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 2（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 5) {
    if (EraChara.get(target).cflag.get(306) == 0) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:306  = 1（变量语义：CFLAG 族，TARGET:306）
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(306) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 6（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 5（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 4（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 3（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 2（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 6) {
    if (
      EraChara.get(target).cflag.get(307) == 0 &&
      kojo_event.first_kiss_event
    ) {
      if (EraChara.get(target).talent.get(136) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) == 0) {
      if (EraChara.get(target).talent.get(136) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(307) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 6（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 5（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 4（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 3（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 2（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 9) {
    if (EraChara.get(target).cflag.get(310) == 0) {
      if (EraChara.get(target).talent.get(136) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:310  = 1（变量语义：CFLAG 族，TARGET:310）
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(310) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 6（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 5（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 4（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 3（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 2（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 21) {
    if (EraChara.get(target).cflag.get(322) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(136) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(136) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:322  = 1（变量语义：CFLAG 族，322）
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:322  = 7（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:322  = 6（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:322  = 5（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:322  = 4（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:322  = 3（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');

        // CFLAG:322  = 2（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 27) {
    if (EraChara.get(target).cflag.get(328) == 0) {
      if (EraChara.get(target).talent.get(136) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:328  = 1（变量语义：CFLAG 族，TARGET:328）
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:328  = 7（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:328  = 6（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:328  = 5（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 4（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 3（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 2（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 30) {
    if (EraChara.get(target).cflag.get(331) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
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
        EraChara.get(target).talent.get(136) == 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:331  = 7（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:331  = 6（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:331  = 5（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 4（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 3（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 2（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 31) {
    if (EraChara.get(target).cflag.get(332) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:332  = 1（变量语义：CFLAG 族，TARGET:332）
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 7（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 6（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 5（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        // CFLAG:332  = 4（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        // CFLAG:332  = 3（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 2（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 34) {
    if (EraChara.get(target).cflag.get(335) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(136) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(136) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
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
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(335) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:335  = 7（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(335) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(4) == 0) {
          await era.printAndWait('');
        } else if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:335  = 6（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(4) == 0) {
          await era.print('');
        } else if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:335  = 5（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(4) == 0) {
          await era.printAndWait('');
        } else if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:335  = 4（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        // CFLAG:335  = 3（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:335  = 2（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 37) {
    if (EraChara.get(target).cflag.get(338) == 0) {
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
        EraChara.get(target).talent.get(136) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 6（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 5（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.print('');
        // CFLAG:338  = 4（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 3（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 2（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 43 && EraChara.get(target).tequip.get(43)) {
    if (EraChara.get(target).cflag.get(344) == 0) {
      if (EraChara.get(target).talent.get(136) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:344  = 1（变量语义：CFLAG 族，TARGET:344）
      EraChara.get(target).cflag.set(344, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(344) <= 9 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 10（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 10);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 8 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 9（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 7 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 8（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 8);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(344) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 7（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 6（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 5（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(344) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 4（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 3（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 3);
      } else if (
        EraChara.get(target).cflag.get(344) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 2（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 2);
      }
      return 0;
    }
  } else if (
    era_flag.selectcom == 43 &&
    EraChara.get(target).tequip.get(43) == 0
  ) {
    if (
      EraChara.get(target).talent.get(136) == 1 &&
      (EraChara.get(target).cflag.get(338) < 3 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:444  = 4（变量语义：CFLAG 族，444）
      EraChara.get(target).cflag.set(444, 4);
    } else if (
      EraChara.get(target).talent.get(76) == 1 &&
      (EraChara.get(target).cflag.get(338) < 3 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:444  = 3（变量语义：CFLAG 族，444）
      EraChara.get(target).cflag.set(444, 3);
    } else if (
      EraChara.get(target).talent.get(85) == 1 &&
      (EraChara.get(target).cflag.get(338) < 2 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:444  = 2（变量语义：CFLAG 族，444）
      EraChara.get(target).cflag.set(444, 2);
    } else if (
      EraChara.get(target).cflag.get(444) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await era.printAndWait('');
      // CFLAG:444  = 1（变量语义：CFLAG 族，444）
      EraChara.get(target).cflag.set(444, 1);
    }
    return 0;
  }

  if (era_flag.selectcom == 56) {
    if (EraChara.get(target).cflag.get(357) == 0) {
      if (EraChara.get(target).tequip.get(53)) {
        if (EraChara.get(target).talent.get(136) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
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
          EraChara.get(target).talent.get(136) == 1 &&
          (EraChara.get(target).cflag.get(357) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 5（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 5);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 4（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 3（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch == 2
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

/**
 * kojo_message_palamcng_10：参数变动口上。首超润滑/欲情/
 * 耻情/恐怖 Lv2（CFLAG:221-224）+ 首次各类绝顶（CFLAG:225-228）+
 * 处女丧失（CFLAG:229）。
 */
async function kojo_message_palamcng_10(rand) {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  void rand;

  if (era_flag.assi > 0 && era_flag.assiplay) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(899)) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) == 1) {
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

  const P1 =
    EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3);

  if (P1 > PALAMLV[2] && EraChara.get(target).cflag.get(221) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      if (era_flag.selectcom == 50) {
        await k10_palamcng_kojo['palamcng-1']();
      } else {
        await k10_palamcng_kojo['palamcng-2']();
      }
    } else {
      if (era_flag.selectcom == 50) {
        await k10_palamcng_kojo['palamcng-3']();
      } else {
        await k10_palamcng_kojo['palamcng-4']();
      }
    }
    // CFLAG:TARGET:221  = 1（变量语义：CFLAG 族，TARGET:221）
    EraChara.get(target).cflag.set(221, 1);
  }

  const P2 =
    EraChara.get(target).param.get(5) + EraChara.get(target).delta.get(5);
  if (P2 > PALAMLV[2] && EraChara.get(target).cflag.get(222) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      if (era_flag.selectcom == 51) {
        await k10_palamcng_kojo['palamcng-5']();
      } else {
        await k10_palamcng_kojo['palamcng-6']({ TARGET: target_name });
      }
    } else {
      if (era_flag.selectcom == 51) {
        await k10_palamcng_kojo['palamcng-7']();
      } else {
        await k10_palamcng_kojo['palamcng-8']({ TARGET: target_name });
      }
    }
    // CFLAG:222  = 1（变量语义：CFLAG 族，222）
    EraChara.get(target).cflag.set(222, 1);
  }

  const P3 =
    EraChara.get(target).param.get(8) + EraChara.get(target).delta.get(8);
  if (P3 > PALAMLV[2] && EraChara.get(target).cflag.get(223) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await k10_palamcng_kojo['palamcng-9']();
    } else {
      await k10_palamcng_kojo['palamcng-10']();
    }
    // CFLAG:223  = 1（变量语义：CFLAG 族，223）
    EraChara.get(target).cflag.set(223, 1);
  }

  const P4 =
    EraChara.get(target).param.get(10) + EraChara.get(target).delta.get(10);
  if (P4 > PALAMLV[2] && EraChara.get(target).cflag.get(224) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await k10_palamcng_kojo['palamcng-11']();
    } else {
      await k10_palamcng_kojo['palamcng-12']();
    }
    // CFLAG:224  = 1（变量语义：CFLAG 族，224）
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    EraChara.get(target).nowex.get(0) > 0 &&
    EraChara.get(target).cflag.get(225) == 0
  ) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await k10_palamcng_kojo['palamcng-13']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k10_palamcng_kojo['palamcng-14']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    // CFLAG:225  = 1（变量语义：CFLAG 族，225）
    EraChara.get(target).cflag.set(225, 1);
  }

  if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) == 0
  ) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await k10_palamcng_kojo['palamcng-15']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) == 1) {
      await k10_palamcng_kojo['palamcng-16']({ TARGET: target_name });
    } else {
      await k10_palamcng_kojo['palamcng-17']({ TARGET: target_name });
    }
    // CFLAG:TARGET:226  = 1（变量语义：CFLAG 族，TARGET:226）
    EraChara.get(target).cflag.set(226, 1);
  } else if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) == 1
  ) {
    if (EraChara.get(target).talent.get(76) == 1 && era_tflag.get(60) == 1) {
      await k10_palamcng_kojo['palamcng-18']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(85) == 1 &&
      era_tflag.get(60) == 1
    ) {
      await k10_palamcng_kojo['palamcng-19']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else if (era_tflag.get(60) == 1) {
      await k10_palamcng_kojo['palamcng-20']({ TARGET: target_name });
    }
  }

  if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) == 0
  ) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await k10_palamcng_kojo['palamcng-21']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) == 1) {
      await k10_palamcng_kojo['palamcng-22']({ TARGET: target_name });
    } else {
      await k10_palamcng_kojo['palamcng-23']({ TARGET: target_name });
    }
    // CFLAG:227  = 1（变量语义：CFLAG 族，227）
    EraChara.get(target).cflag.set(227, 1);
  } else if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) == 1
  ) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await k10_palamcng_kojo['palamcng-24']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) == 1) {
      await k10_palamcng_kojo['palamcng-25']({ TARGET: target_name });
    } else {
      await k10_palamcng_kojo['palamcng-26']({ TARGET: target_name });
    }
  }

  if (
    EraChara.get(target).nowex.get(3) > 0 &&
    EraChara.get(target).cflag.get(228) == 0
  ) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await k10_palamcng_kojo['palamcng-27']({ TARGET: target_name });
    } else {
      await k10_palamcng_kojo['palamcng-28']({ TARGET: target_name });
    }
    // CFLAG:TARGET:228  = 1（变量语义：CFLAG 族，TARGET:228）
    EraChara.get(target).cflag.set(228, 1);
  }

  // A = 本回反感与不快的增量，只在本函数的处女丧失支里用
  const discomfort_delta =
    EraChara.get(target).delta.get(11) + EraChara.get(target).delta.get(12);

  if (era_tflag.get(3) == 1 && EraChara.get(target).cflag.get(229) == 0) {
    if (era_tflag.get(20) == 1) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (discomfort_delta < 500 || era_tflag.get(150) == 1)
      ) {
        await k10_palamcng_kojo['palamcng-29']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (discomfort_delta < 500 || era_tflag.get(150) == 1)
      ) {
        await k10_palamcng_kojo['palamcng-30']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (discomfort_delta < 500 || era_tflag.get(150) == 1) {
        await k10_palamcng_kojo['palamcng-31']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k10_palamcng_kojo['palamcng-32']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k10_palamcng_kojo['palamcng-33']({ TARGET: target_name });
      } else {
        await k10_palamcng_kojo['palamcng-34']({ TARGET: target_name });
      }
    }
    // CFLAG:TARGET:229  = 1（变量语义：CFLAG 族，TARGET:229）
    EraChara.get(target).cflag.set(229, 1);
  }
}

/**
 * kojo_message_markcng_10：刻印取得口上。
 */
async function kojo_message_markcng_10(rand) {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  void rand;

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

  if (EraChara.get(target).talent.get(9) == 1) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(55)) {
    return 0;
  }

  if (era_tflag.get(22) == 3 && EraChara.get(target).cflag.get(297) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await k10_markcng_kojo['markcng-1']({ TARGET: target_name });
    } else {
      await k10_markcng_kojo['markcng-2']({ TARGET: target_name });
    }
    // CFLAG:297  = 1（变量语义：CFLAG 族，297）
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) == 3 && EraChara.get(target).cflag.get(298) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await k10_markcng_kojo['markcng-3']({ TARGET: target_name });
    } else {
      await k10_markcng_kojo['markcng-4']({ TARGET: target_name });
    }
    // CFLAG:298  = 1（变量语义：CFLAG 族，298）
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) == 3 && EraChara.get(target).cflag.get(299) == 0) {
    await k10_markcng_kojo['markcng-5']({ TARGET: target_name });
    // CFLAG:299  = 1（变量语义：CFLAG 族，299）
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) == 3 && EraChara.get(target).cflag.get(300) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await k10_markcng_kojo['markcng-6']({ TARGET: target_name });
    } else {
      await k10_markcng_kojo['markcng-7']();
    }
    // CFLAG:300  = 1（变量语义：CFLAG 族，300）
    EraChara.get(target).cflag.set(300, 1);
  }
}

/**
 * self_kojo_k10：事件口上入口（EVENT_AFTERTRAIN 等处调用）。调教后自慰
 * CFLAG:261，NTR 调教后自慰 CFLAG:657 每次调用递减一次，归零后停止。
 * A 是 AFTERTRAIN 自慰检查算出的自慰次数，经参数对象的 masturbation_count 传入；
 * 自慰描写里「射精多次后/射精后」等措辞与精液水洼的回数都用它。
 *
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @param {number} [q] 自慰妄想对象（Q：0 主人 / 1 助手 / 2 野狗）
 */
async function self_kojo_k10(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const assi_name = chara_name(era_flag.assi); // %SAVESTR:ASSI%
  const master_name = chara_nickname(0); // %CALLNAME:MASTER%（MASTER 恒角色 0）
  let Q = ctx.q;
  const s = ctx.s; // SIF s >= 3 需要（调教后加做次数）
  const masturbation_count = ctx.masturbation_count; // AFTERTRAIN 自慰检查的自慰次数

  void rand_n;

  if (kojo_event.first_kiss_event == 1) {
    if (EraChara.get(target).talent.get(9) == 1) {
      await k10_self_kojo['self-1']({ TARGET: target_name });
    } else if (EraChara.get(target).cflag.get(657) >= 1) {
      // CFLAG:657 -= 1（NTR 调教后自慰计数递减）
      EraChara.get(target).cflag.set(
        657,
        (EraChara.get(target).cflag.get(657) || 0) - 1,
      );

      // Q = 3（跳过 AFTERTRAIN_MASTURBATION_CHECK 后续 Q==1/Q==2 分支）
      Q = 3;
      await era.print('');
      await k10_self_kojo['self-2']({ MASTER: master_name });

      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(74) == 1
      ) {
        await k10_self_kojo['self-3']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(74) == 1
      ) {
        await k10_self_kojo['self-4']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(76)) {
        await k10_self_kojo['self-5']({ TARGET: target_name });
        await era.printAndWait(
          `她的肚子上出现了${masturbation_count}回分量的精液弄成的水洼。时不时${target_name}会捧起这些精液一边舔一边继续自慰。`,
        );

        await k10_self_kojo['self-6']();
      } else if (EraChara.get(target).talent.get(85)) {
        await k10_self_kojo['self-7']({ TARGET: target_name });
      } else {
        await k10_self_kojo['self-8']({ TARGET: target_name });
      }

      if (EraChara.get(target).cflag.get(657) == 0) {
        await era.print('');
        await k10_self_kojo['self-9']({ TARGET: target_name });
      }
    } else if (Q == 1) {
      await k10_self_kojo['self-10']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else if (Q == 2) {
      await k10_self_kojo['self-11']({ TARGET: target_name });
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        EraChara.get(target).talent.get(74) == 1 &&
        (EraChara.get(target).cflag.get(261) < 6 || era_flag.kojo_switch == 2)
      ) {
        await k10_self_kojo['self-12']({ TARGET: target_name });
        await era.printAndWait(
          `${target_name}一边叫嚷着隐藏的愿望一边反复激烈自慰着。${masturbation_count > 1 ? '射精多次后' : '射精后'}精液涂满了阴茎、用手抠着秘穴。`,
        );

        await k10_self_kojo['self-13']({ TARGET: target_name });
        // CFLAG:261  = 7（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 7);
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).talent.get(74) == 1 &&
        (EraChara.get(target).cflag.get(261) < 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_self_kojo['self-14']();
        await era.printAndWait(
          `${target_name}一边激烈的撸着鸡鸡一边呻吟着。${masturbation_count > 1 ? '迎来多次绝顶的' : '迎来绝顶的'}阴茎丝毫没有萎下去的迹象。`,
        );

        await k10_self_kojo['self-15']({ TARGET: target_name });
        // CFLAG:261  = 6（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 6);
      } else if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_self_kojo['self-16']({ TARGET: target_name });
        // CFLAG:261  = 5（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 5);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_self_kojo['self-17']();
        await era.printAndWait(
          `${target_name}自慰地停不下来的样子、撸着勃起变硬的阴茎${masturbation_count > 1 ? '不断迎来绝顶' : '迎来绝顶'}。`,
        );

        await k10_self_kojo['self-18']();
        // CFLAG:261  = 4（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(74) == 1 &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_self_kojo['self-19']({ TARGET: target_name });
        // CFLAG:261  = 3（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_self_kojo['self-20']({ TARGET: target_name });
        // CFLAG:261  = 2（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_self_kojo['self-21']();
        // CFLAG:261  = 1（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 1);
      }
    }
  }

  if (kojo_event.first_kiss_event == 2) {
    if (EraChara.get(target).talent.get(9) == 1) {
      await k10_self_kojo['self-22']({
        ASSISTANT: assi_name,
        TARGET: target_name,
      });
    } else if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(262) < 5 || era_flag.kojo_switch == 2)
    ) {
      await k10_self_kojo['self-23']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 5（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 5);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(262) < 4 || era_flag.kojo_switch == 2)
    ) {
      await k10_self_kojo['self-24']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 4（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 4);
    } else if (
      EraChara.get(target).abl.get(33) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 3 || era_flag.kojo_switch == 2)
    ) {
      await k10_self_kojo['self-25']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 3（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 3);
    } else if (
      EraChara.get(target).abl.get(22) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 2 || era_flag.kojo_switch == 2)
    ) {
      await k10_self_kojo['self-26']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 2（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 2);
    } else if (
      EraChara.get(target).cflag.get(262) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await k10_self_kojo['self-27']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 1（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 1);
    }
  }

  if (kojo_event.first_kiss_event == 3) {
    if (EraChara.get(target).talent.get(9) == 1) {
      await k10_self_kojo['self-28']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(76) == 1 &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch == 2)
    ) {
      await k10_self_kojo['self-29']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:263  = 3（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch == 2)
    ) {
      await k10_self_kojo['self-30']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:263  = 3（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch == 2)
    ) {
      await k10_self_kojo['self-31']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:263  = 2（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await k10_self_kojo['self-32']();
      // CFLAG:263  = 1（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 1);
    }
  }

  if (kojo_event.first_kiss_event == 4) {
    if (
      EraChara.get(target).abl.get(2) >= 4 &&
      (EraChara.get(target).cflag.get(264) < 2 || era_flag.kojo_switch == 2)
    ) {
      await k10_self_kojo['self-33']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (s >= 3) {
        await era.printAndWait(`${target_name}被中出${s}回露出了满足的表情………`);
      }
      // CFLAG:264  = 2（变量语义：CFLAG 族，264）
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await k10_self_kojo['self-34']({
        PLAYER: player_name,
        TARGET: target_name,
      });
      await era.printAndWait(
        `然后在结束时往${target_name}的两腿之间播撒了${s}回份的精液………`,
      );

      // CFLAG:264  = 1（变量语义：CFLAG 族，264）
      EraChara.get(target).cflag.set(264, 1);
    }
  }

  if (kojo_event.first_kiss_event == 5) {
    if (EraChara.get(target).cflag.get(265) < 1 || era_flag.kojo_switch == 2) {
      if (
        EraChara.get(target).talent.get(9) == 1 &&
        (EraChara.get(target).cflag.get(265) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_self_kojo['self-35']({
          TARGET: target_name,
          MASTER: master_name,
        });
        // CFLAG:265  = 2（变量语义：CFLAG 族，265）
        EraChara.get(target).cflag.set(265, 2);
      } else {
        await k10_self_kojo['self-36']({ TARGET: target_name });
        // CFLAG:265  = 1（变量语义：CFLAG 族，265）
        EraChara.get(target).cflag.set(265, 1);
      }
    }
  }

  if (kojo_event.first_kiss_event == 6) {
    if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).mark.get(3) < 3
    ) {
      await k10_self_kojo['self-37']({ TARGET: target_name });
    } else if (EraChara.get(target).mark.get(3) == 3) {
      await k10_self_kojo['self-38']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(76)) {
      await k10_self_kojo['self-39']({ TARGET: target_name });
    } else {
      await k10_self_kojo['self-40']();
    }
    await era.print('');
    if (EraChara.get(target).talent.get(122) != 1) {
      await sell_maturo_k0(target, {
        rand,
        price: ctx.sale_price || undefined,
      }); // CALL SELL_MATURO_K0
    }
  }

  if (kojo_event.first_kiss_event == 11) {
    const cstr2 = EraChara.get(target).cstr.get(2); // %CSTR:2%（孩子生父的自定义称呼，K3 先例）
    if (EraChara.get(target).cflag.get(271) == 0) {
      if (EraChara.get(target).talent.get(9) == 1) {
        await k10_self_kojo['self-41']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) == 1
      ) {
        await k10_self_kojo['self-42']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).cflag.get(102) == 2) {
        await k10_self_kojo['self-43']({
          CSTR2: cstr2,
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).cflag.get(102) == 3) {
        await k10_self_kojo['self-44']({
          CSTR2: cstr2,
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (
        EraChara.get(target).cflag.get(102) == 5 &&
        EraChara.get(target).talent.get(136) &&
        EraChara.get(target).cflag.get(1) != 9
      ) {
        await k10_self_kojo['self-45']();
      } else if (
        EraChara.get(target).cflag.get(102) == 5 &&
        EraChara.get(target).cflag.get(1) != 9
      ) {
        await k10_self_kojo['self-46']();
      } else if (EraChara.get(target).cflag.get(102) == 7) {
        await k10_self_kojo['self-47']();
      } else {
        await k10_self_kojo['self-48']();
      }
      // CFLAG:271  = 1（变量语义：CFLAG 族，271）
      EraChara.get(target).cflag.set(271, 1);
    } else {
      if (EraChara.get(target).talent.get(9) == 1) {
        await k10_self_kojo['self-49']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) == 1
      ) {
        await k10_self_kojo['self-50']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).cflag.get(102) == 2) {
        await k10_self_kojo['self-51']({
          CSTR2: cstr2,
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).cflag.get(102) == 3) {
        await k10_self_kojo['self-52']({
          CSTR2: cstr2,
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (
        EraChara.get(target).cflag.get(102) == 5 &&
        EraChara.get(target).talent.get(136) &&
        EraChara.get(target).cflag.get(1) != 9
      ) {
        await k10_self_kojo['self-53']();
      } else if (
        EraChara.get(target).cflag.get(102) == 5 &&
        EraChara.get(target).cflag.get(1) != 9
      ) {
        await k10_self_kojo['self-54']();
      } else if (EraChara.get(target).cflag.get(102) == 7) {
        await k10_self_kojo['self-55']();
      } else {
        await k10_self_kojo['self-56']();
      }
      // CFLAG:271  = 1（变量语义：CFLAG 族，271）
      EraChara.get(target).cflag.set(271, 1);
    }
  }

  if (kojo_event.first_kiss_event == 12) {
    if (EraChara.get(target).cflag.get(272) == 0) {
      if (EraChara.get(target).talent.get(9) == 1) {
        await k10_self_kojo['self-57']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) == 1
      ) {
        await k10_self_kojo['self-58']();
      } else {
        await k10_self_kojo['self-59']();
      }
      // CFLAG:272  = 1（变量语义：CFLAG 族，272）
      EraChara.get(target).cflag.set(272, 1);
    } else {
      if (EraChara.get(target).talent.get(9) == 1) {
        await k10_self_kojo['self-60']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) == 1
      ) {
        await k10_self_kojo['self-61']();
      } else {
        await k10_self_kojo['self-62']();
      }
      // CFLAG:272  = 1（变量语义：CFLAG 族，272）
      EraChara.get(target).cflag.set(272, 1);
    }
  }

  if (kojo_event.first_kiss_event == 13) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      if (EraChara.get(target).talent.get(153)) {
        await k10_self_kojo['self-63']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(154)) {
        await k10_self_kojo['self-64']({ TARGET: target_name });
      }
    }
    // CFLAG:273  = 1（变量语义：CFLAG 族，273）
    EraChara.get(target).cflag.set(273, 1);
  }

  if (kojo_event.first_kiss_event == 14) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      await k10_self_kojo['self-65']();
    }
    // CFLAG:274  = 1（变量语义：CFLAG 族，274）
    EraChara.get(target).cflag.set(274, 1);
  }

  if (kojo_event.first_kiss_event == 999) {
    if (EraChara.get(target).talent.get(85)) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  // TFLAG:13  = 0（变量语义：TFLAG 族，13）
  kojo_event.first_kiss_event = 0;

  return 0;
}

/**
 * dungeon_ryouzyoku_k10：迷宫凌辱开场口上（ryouzyoku_kojo_family 分派，
 * era_flag.target 已由调用方设为凌辱对象）。
 */
async function dungeon_ryouzyoku_k10() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%

  if (EraChara.get(target).talent.get(0) == 1) {
    await k10_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1']({
      TARGET: target_name,
    });
  } else {
    await k10_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']({
      TARGET: target_name,
    });
  }

  return 0;
}

/**
 * dungeon_ryouzyoku_after_k10：迷宫凌辱结束口上。
 */
async function dungeon_ryouzyoku_after_k10() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%

  if (EraChara.get(target).talent.get(0) == 1) {
    await k10_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']({
      TARGET: target_name,
    });

    if (EraChara.get(target).exp.get(1) > 20) {
      await era.print('');
      await k10_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await era.print('');
      await k10_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await era.print('');
      await k10_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']({
        TARGET: target_name,
      });
    }
  } else {
    await k10_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']({
      TARGET: target_name,
    });

    if (EraChara.get(target).exp.get(0) > 20) {
      await era.print('');
      await k10_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await era.print('');
      await k10_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await era.print('');
      await k10_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await era.print('');
      await k10_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']({
        TARGET: target_name,
      });
    }
  }

  return 0;
}

/**
 * dungeon_victory_k10：迷宫战斗胜利口上。
 */
async function dungeon_victory_k10(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const a = ctx.target;

  if (rand_n(3) == 0) {
    await k10_dungeon_victory_kojo['dungeon-victory-1']();
  } else if (rand_n(2) == 0) {
    await k10_dungeon_victory_kojo['dungeon-victory-2']();
  } else {
    await k10_dungeon_victory_kojo['dungeon-victory-3']();
  }

  if (
    (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) < 50 ||
    (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
  ) {
    await k10_dungeon_victory_kojo['dungeon-victory-4']();
  } else {
    await k10_dungeon_victory_kojo['dungeon-victory-5']();
  }

  return 0;
}

/**
 * dungeon_attack_k10：迷宫战斗攻击口上。
 */
async function dungeon_attack_k10(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = ctx.target;

  if (EraChara.get(target).cflag.get(1) == 2) {
    if (rand_n(3) == 0) {
      await k10_dungeon_attack_kojo['dungeon-attack-1']();
    } else if (rand_n(2) == 0) {
      await k10_dungeon_attack_kojo['dungeon-attack-2']();
    } else {
      await k10_dungeon_attack_kojo['dungeon-attack-3']();
    }
  } else {
    if (rand_n(3) == 0) {
      await k10_dungeon_attack_kojo['dungeon-attack-4']();
    } else if (rand_n(2) == 0) {
      await k10_dungeon_attack_kojo['dungeon-attack-5']();
    } else {
      await k10_dungeon_attack_kojo['dungeon-attack-6']();
    }
  }

  return 0;
}

/**
 * benki_koujo_k10：肉便器行动口上（FLAG:62 五档进度）。
 */
async function benki_koujo_k10(rand) {
  void rand;
  const a = era_flag.target;

  if (era_flag.benki_behavior == 0) {
    if (EraChara.get(a).talent.get(76) == 1) {
      await k10_benki_kojo['benki-1']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k10_benki_kojo['benki-2']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k10_benki_kojo['benki-3']();
    } else {
      await k10_benki_kojo['benki-4']();
    }
  } else if (era_flag.benki_behavior == 1) {
    if (EraChara.get(a).talent.get(76) == 1) {
      await k10_benki_kojo['benki-5']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k10_benki_kojo['benki-6']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k10_benki_kojo['benki-7']();
    } else {
      await k10_benki_kojo['benki-8']();
    }
  } else if (era_flag.benki_behavior == 2) {
    if (EraChara.get(a).talent.get(76) == 1) {
      await k10_benki_kojo['benki-9']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k10_benki_kojo['benki-10']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k10_benki_kojo['benki-11']();
    } else {
      await k10_benki_kojo['benki-12']();
    }
  } else if (era_flag.benki_behavior == 3) {
    if (EraChara.get(a).talent.get(76) == 1) {
      await k10_benki_kojo['benki-13']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k10_benki_kojo['benki-14']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k10_benki_kojo['benki-15']();
    } else {
      await k10_benki_kojo['benki-16']();
    }
  } else if (era_flag.benki_behavior == 4) {
    if (EraChara.get(a).talent.get(76) == 1) {
      await k10_benki_kojo['benki-17']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k10_benki_kojo['benki-18']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k10_benki_kojo['benki-19']();
    } else {
      await k10_benki_kojo['benki-20']();
    }
  } else if (era_flag.benki_behavior == 5) {
    if (EraChara.get(a).talent.get(76) == 1) {
      await k10_benki_kojo['benki-21']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k10_benki_kojo['benki-22']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k10_benki_kojo['benki-23']();
    } else {
      await k10_benki_kojo['benki-24']();
    }
  }

  return 0;
}

/**
 * colosseum_kojo_10：死斗场本地函数（非 family 分发，由
 * kojo_message_com_10 头部检查 TEQUIP:55 直接调用，K3 colosseum_kojo_3
 * 同构先例）。SELECTCOM 55/56 两支。
 */
async function colosseum_kojo_10(rand) {
  void rand;
  const target = era_flag.target;
  const target_name = chara_name(target);
  const assi = era_flag.assi;
  const assi_name = assi >= 0 ? chara_name(assi) : '';

  if (era_flag.selectcom == 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await k10_colosseum_kojo['colosseum-1']({ TARGET: target_name });
    } else {
      await k10_colosseum_kojo['colosseum-2']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom == 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k10_colosseum_kojo['colosseum-3']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else {
        await k10_colosseum_kojo['colosseum-4']({ TARGET: target_name });
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k10_colosseum_kojo['colosseum-5']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else {
        await k10_colosseum_kojo['colosseum-6']({ TARGET: target_name });
      }
    }
    return 0;
  }

  if (era_flag.selectcom == 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k10_colosseum_kojo['colosseum-7']();
      // 同一行输出：无后缀 PRINTFORM + 两条 SIF 的 PRINT
      // + 收行的 PRINTFORMW（#622）。SIF 条件提到语句外当条件、文本留在输出语句里
      const assi_has_penis =
        EraChara.get(assi).talent.get(121) == 1 ||
        EraChara.get(assi).talent.get(122) == 1;
      const assi_has_strap =
        EraChara.get(assi).talent.get(121) != 1 &&
        EraChara.get(assi).talent.get(122) != 1 &&
        era_item.dildo.count == 1; // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写（#552）
      await era.printAndWait(
        `${assi_name}` +
          (assi_has_penis ? `坚硬的雄性器` : '') +
          (assi_has_strap ? `粗大的假阳具` : '') +
          `让${target_name}一边舔一边露出了心旷神怡的表情……`,
      );
    } else {
      await k10_colosseum_kojo['colosseum-8']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom == 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k10_colosseum_kojo['colosseum-9']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else {
      await k10_colosseum_kojo['colosseum-10']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom == 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k10_colosseum_kojo['colosseum-11']();
      // 与初回同型（#622）
      const assi_has_penis =
        EraChara.get(assi).talent.get(121) == 1 ||
        EraChara.get(assi).talent.get(122) == 1;
      const assi_has_strap =
        EraChara.get(assi).talent.get(121) != 1 &&
        EraChara.get(assi).talent.get(122) != 1 &&
        era_item.dildo.count == 1; // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写（#552）
      await era.printAndWait(
        `${assi_name}听着${target_name}的悲鸣` +
          (assi_has_penis ? `用坚硬的雄性器` : '') +
          (assi_has_strap ? `用粗大的假阳具` : '') +
          `${target_name}的肛门被无慈悲的继续蹂躏着。`,
      );
      await k10_colosseum_kojo['colosseum-12']({ TARGET: target_name });
    } else if (era_tflag.get(400) == 206) {
      await k10_colosseum_kojo['colosseum-13']({ TARGET: target_name });
    } else {
      await k10_colosseum_kojo['colosseum-14']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom == 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k10_colosseum_kojo['colosseum-15']();
      // 与初回同型（#622）
      const assi_has_penis =
        EraChara.get(assi).talent.get(121) == 1 ||
        EraChara.get(assi).talent.get(122) == 1;
      const assi_has_strap =
        EraChara.get(assi).talent.get(121) != 1 &&
        EraChara.get(assi).talent.get(122) != 1 &&
        era_item.dildo.count == 1; // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写（#552）
      await era.printAndWait(
        `${assi_name}听着${target_name}的悲鸣` +
          (assi_has_penis ? `用坚硬的雄性器` : '') +
          (assi_has_strap ? `用粗大的假阳具` : '') +
          `${target_name}的肛门被无慈悲的继续蹂躏着。`,
      );
      await k10_colosseum_kojo['colosseum-16']({ TARGET: target_name });
    } else if (era_tflag.get(400) == 206) {
      await k10_colosseum_kojo['colosseum-17']({ TARGET: target_name });
    } else {
      await k10_colosseum_kojo['colosseum-18']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom == 51) {
    await k10_colosseum_kojo['colosseum-19']();
    return 0;
  }

  return 0;
}

/**
 * ntr_koujo_k10：NTR 再捕获口上（K1/K3/K5/K7 同族先例，
 * P 由外部调用方传入，本文件内暂无调用点——与其余 K 文件同构现状）。
 */
async function ntr_koujo_k10(rand, P) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  P = P ?? 0;

  if (EraChara.get(target).cflag.get(650) == 0) {
    // CFLAG:650  = 1（变量语义：CFLAG 族，650）
    EraChara.get(target).cflag.set(650, 1);

    // CFLAG:657  = RAND:3 + 1（变量语义：CFLAG 族，657）
    EraChara.get(target).cflag.set(657, rand_n(3) + 1);
  }

  if (P == 1) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k10_ntr_kojo['ntr-1']({ TARGET: target_name });
    } else {
      await k10_ntr_kojo['ntr-2']({ TARGET: target_name });
    }
    // CFLAG:651  = 1（变量语义：CFLAG 族，651）
    EraChara.get(target).cflag.set(651, 1);
  } else if (P == 2) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k10_ntr_kojo['ntr-3']({ TARGET: target_name });
    } else {
      await k10_ntr_kojo['ntr-4']();
    }
    // CFLAG:652  = 1（变量语义：CFLAG 族，652）
    EraChara.get(target).cflag.set(652, 1);

    // CFLAG:657 + = 1（变量语义：CFLAG 族，657 +）
    EraChara.get(target).cflag.set(
      657,
      EraChara.get(target).cflag.get(657) + 1,
    );
  } else if (P == 3) {
    if (EraChara.get(target).talent.get(136)) {
      await k10_ntr_kojo['ntr-5']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k10_ntr_kojo['ntr-6']();
    } else {
      await k10_ntr_kojo['ntr-7']();
    }
    // CFLAG:653  = 1（变量语义：CFLAG 族，653）
    EraChara.get(target).cflag.set(653, 1);
  } else if (P == 4) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k10_ntr_kojo['ntr-8']();
    } else {
      await k10_ntr_kojo['ntr-9']();
    }
    // CFLAG:654  = 1（变量语义：CFLAG 族，654）
    EraChara.get(target).cflag.set(654, 1);

    // CFLAG:657 + = 1（变量语义：CFLAG 族，657 +）
    EraChara.get(target).cflag.set(
      657,
      EraChara.get(target).cflag.get(657) + 1,
    );
  } else if (P == 5) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k10_ntr_kojo['ntr-10']();
    } else {
      await k10_ntr_kojo['ntr-11']();
    }
    // CFLAG:655  = 1（变量语义：CFLAG 族，655）
    EraChara.get(target).cflag.set(655, 1);
  } else if (P == 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k10_ntr_kojo['ntr-12']({ TARGET: target_name });
    } else {
      await k10_ntr_kojo['ntr-13']({ TARGET: target_name });
    }
    // CFLAG:656  = 1（变量语义：CFLAG 族，656）
    EraChara.get(target).cflag.set(656, 1);
  } else if (P == 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k10_ntr_kojo['ntr-14']({ TARGET: target_name });
    } else {
      await k10_ntr_kojo['ntr-15']({ TARGET: target_name });
    }

    // CFLAG:657 + = 1（变量语义：CFLAG 族，657 +）
    EraChara.get(target).cflag.set(
      657,
      EraChara.get(target).cflag.get(657) + 1,
    );
  } else if (P == 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      if (EraChara.get(target).cflag.get(102) == 1) {
        await k10_ntr_kojo['ntr-16']({ TARGET: target_name });
      } else {
        await k10_ntr_kojo['ntr-17']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      await k10_ntr_kojo['ntr-18']({ TARGET: target_name });
    }
  }

  return 0;
}

/**
 * exucution_koujo_k10：处刑口上（处分方式编号）。档位 7 是未填写正文的
 * 台词槽，输出空行。
 */
async function exucution_koujo_k10(event_no) {
  if (event_no == 4) {
    await k10_execution_kojo['execution-1']();
  } else if (event_no == 5) {
    await k10_execution_kojo['execution-2']();
  } else if (event_no == 6) {
    await k10_execution_kojo['execution-3']();
  } else if (event_no == 7) {
    await era.printAndWait('');
  }
}

/**
 * museum_koujo_k10：博物馆展示口上（展品编号）。档位 2-9 是未填写
 * 正文的台词槽，输出空行。
 */
async function museum_koujo_k10(event_no) {
  if (event_no == 0) {
    await k10_museum_kojo['museum-1']();
  } else if (event_no == 1) {
    await k10_museum_kojo['museum-2']();
  } else if (event_no == 2) {
    await era.printAndWait('');
  } else if (event_no == 3) {
    await era.printAndWait('');
  } else if (event_no == 4) {
    await era.printAndWait('');
  } else if (event_no == 5) {
    await era.printAndWait('');
  } else if (event_no == 6) {
    await era.printAndWait('');
  } else if (event_no == 7) {
    await era.printAndWait('');
  } else if (event_no == 8) {
    await era.printAndWait('');
  } else if (event_no == 9) {
    await era.printAndWait('');
  }
}

/**
 * banishment_koujo_k10：放逐口上（处分号）。档位 1-4 是未填写正文的
 * 台词槽，输出空行。
 */
async function banishment_koujo_k10(event_no) {
  if (event_no == 0) {
    await k10_banishment_kojo['banishment-1']();
  } else if (event_no == 1) {
    await era.printAndWait('');
  } else if (event_no == 2) {
    await era.printAndWait('');
  } else if (event_no == 3) {
    await era.printAndWait('');
  } else if (event_no == 4) {
    await era.printAndWait('');
  }
}

/**
 * public_exucution_koujo_k10：公开处刑口上（处分号）。
 */
async function public_exucution_koujo_k10(event_no) {
  if (event_no == 0) {
    await k10_public_execution_kojo['public-execution-1']();
  } else if (event_no == 1) {
    await k10_public_execution_kojo['public-execution-2']();
  } else if (event_no == 2) {
    await era.printAndWait('');
  }
}

/**
 * grotesque_koujo_k10：猎奇处刑口上（处分方式，取值 0-6 与处刑选项
 * 一一对应）。七档均为未填写正文的台词槽，输出空行；处刑场景文本由
 * 通用处刑流程（ere/event/event-grotesque.js）统一输出。
 */
async function grotesque_koujo_k10(event_no) {
  if (event_no == 0) {
    await era.printAndWait('');
  } else if (event_no == 1) {
    await era.printAndWait('');
  } else if (event_no == 2) {
    await era.printAndWait('');
  } else if (event_no == 3) {
    await era.printAndWait('');
  } else if (event_no == 4) {
    await era.printAndWait('');
  } else if (event_no == 5) {
    await era.printAndWait('');
  } else if (event_no == 6) {
    await era.printAndWait('');
  }
}

/**
 * enterenemy_koujo_k10：魔王被俘时敌方入场口上。
 */
async function enterenemy_koujo_k10(ctx, rand) {
  void rand;
  const a = ctx.target;

  if (EraChara.get(a).talent.get(76) == 1) {
    await k10_enterenemy_kojo['enterenemy-1']();
  } else if (EraChara.get(a).talent.get(85) == 1) {
    await k10_enterenemy_kojo['enterenemy-2']();
  } else {
    await k10_enterenemy_kojo['enterenemy-3']();
  }
}

/**
 * gohoubi_request_koujo_k10：商店奖赏请求口上。
 * CFLAG:A:504（要求奖赏）分支，A 恒为当前调教目标（K3 kojo-k3-noble.js
 * 的 gohoubi_request_koujo_k3 先例）。
 */
async function gohoubi_request_koujo_k10(cid) {
  const a = cid;

  if (EraChara.get(a).cflag.get(504) == 0) {
    await k10_gohoubi_request_kojo['gohoubi-request-1']();
  } else if (
    EraChara.get(a).cflag.get(504) == 1 ||
    EraChara.get(a).cflag.get(504) == 2 ||
    EraChara.get(a).cflag.get(504) == 3
  ) {
    // 同一行输出：无后缀 PRINTFORM + IF/ELSEIF 的
    // PRINT（互斥三支）+ 收行的 PRINTFORMW（#622）。条件提到语句外、文本留在语句里
    const reward = EraChara.get(a).cflag.get(504);
    await era.printAndWait(
      `「人家想和` +
        (reward == 1 ? `犬` : reward == 2 ? `猪` : reward == 3 ? `马` : '') +
        `交尾试试看♪」`,
    );
    await k10_gohoubi_request_kojo['gohoubi-request-2']({
      NAME: chara_name(a),
    });
  } else if (EraChara.get(a).cflag.get(504) == 4) {
    await k10_gohoubi_request_kojo['gohoubi-request-3']({
      NAME: chara_name(a),
    });
  } else if (EraChara.get(a).cflag.get(504) == 5) {
    await k10_gohoubi_request_kojo['gohoubi-request-4']({
      NAME: chara_name(a),
    });
  } else if (EraChara.get(a).cflag.get(504) == 6) {
    await k10_gohoubi_request_kojo['gohoubi-request-5']({
      NAME: chara_name(a),
    });
  } else if (EraChara.get(a).cflag.get(504) == 7) {
    await k10_gohoubi_request_kojo['gohoubi-request-6']({
      NAME: chara_name(a),
    });
  } else if (EraChara.get(a).cflag.get(504) == 8) {
    await k10_gohoubi_request_kojo['gohoubi-request-7']({
      NAME: chara_name(a),
    });
  } else if (EraChara.get(a).cflag.get(504) == 9) {
    await k10_gohoubi_request_kojo['gohoubi-request-8']({
      NAME: chara_name(a),
    });
  }
}

/**
 * gohoubi_after_koujo_k10：战果奖赏口上（gohoubi_after_koujo_family 分派
 * 前置 TARGET = A）。choice 即 TFLAG:18（0=空手而归/1=有勋章未
 * 兑换/2=已兑换奖赏，按 CFLAG:A:504 再分支）。
 */
async function gohoubi_after_koujo_k10(cid, choice) {
  const a = cid;

  if (choice == 0) {
    await k10_gohoubi_after_kojo['gohoubi-after-1']();
  } else if (choice == 1) {
    await k10_gohoubi_after_kojo['gohoubi-after-2']();
  } else if (choice == 2) {
    if (EraChara.get(a).cflag.get(504) == 0) {
      await k10_gohoubi_after_kojo['gohoubi-after-3']();
    } else if (EraChara.get(a).cflag.get(504) == 1) {
      if (EraChara.get(a).talent.get(0) == 1) {
        await k10_gohoubi_after_kojo['gohoubi-after-4']();
      } else {
        await k10_gohoubi_after_kojo['gohoubi-after-5']();
      }
    } else if (EraChara.get(a).cflag.get(504) == 2) {
      if (EraChara.get(a).talent.get(0) == 1) {
        await k10_gohoubi_after_kojo['gohoubi-after-6']();
      } else {
        await k10_gohoubi_after_kojo['gohoubi-after-7']();
      }
    } else if (EraChara.get(a).cflag.get(504) == 3) {
      if (EraChara.get(a).talent.get(0) == 1) {
        await k10_gohoubi_after_kojo['gohoubi-after-8']();
      } else {
        await k10_gohoubi_after_kojo['gohoubi-after-9']();
      }
    } else if (EraChara.get(a).cflag.get(504) == 4) {
      await k10_gohoubi_after_kojo['gohoubi-after-10']();
    } else if (EraChara.get(a).cflag.get(504) == 5) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k10_gohoubi_after_kojo['gohoubi-after-11']();
      } else {
        await k10_gohoubi_after_kojo['gohoubi-after-12']();
      }
    } else if (EraChara.get(a).cflag.get(504) == 6) {
      await k10_gohoubi_after_kojo['gohoubi-after-13']({ NAME: chara_name(a) });
    } else if (EraChara.get(a).cflag.get(504) == 7) {
      if (EraChara.get(a).talent.get(0) == 1) {
        await k10_gohoubi_after_kojo['gohoubi-after-14']();
      } else {
        await k10_gohoubi_after_kojo['gohoubi-after-15']();
      }
    } else if (EraChara.get(a).cflag.get(504) == 8) {
      await k10_gohoubi_after_kojo['gohoubi-after-16']();
    } else if (EraChara.get(a).cflag.get(504) == 9) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k10_gohoubi_after_kojo['gohoubi-after-17']();
      } else {
        await k10_gohoubi_after_kojo['gohoubi-after-18']();
      }
    }
  }
}

/**
 * osioki_koujo_k10：惩罚口上。choice 即 TFLAG:18。
 */
async function osioki_koujo_k10(cid, choice) {
  const a = cid;

  if (choice == 0) {
    await k10_osioki_kojo['osioki-1']();
  } else if (choice == 1) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k10_osioki_kojo['osioki-2']();
    } else {
      await k10_osioki_kojo['osioki-3']();
    }
  } else if (choice == 2) {
    if (EraChara.get(a).abl.get(17) >= 4) {
      await k10_osioki_kojo['osioki-4']();
    } else {
      await k10_osioki_kojo['osioki-5']();
    }
  } else if (choice == 3) {
    if (EraChara.get(a).abl.get(17) >= 6) {
      await k10_osioki_kojo['osioki-6']();
    } else {
      await k10_osioki_kojo['osioki-7']();
    }
  } else if (choice == 4) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k10_osioki_kojo['osioki-8']();
    } else {
      await k10_osioki_kojo['osioki-9']();
    }
  } else if (choice == 5) {
    if (
      EraChara.get(a).talent.get(88) == 1 ||
      EraChara.get(a).talent.get(76) == 1
    ) {
      await k10_osioki_kojo['osioki-10']({ NAME: chara_name(a) });
    } else {
      await k10_osioki_kojo['osioki-11']();
    }
  } else if (choice == 6) {
    await k10_osioki_kojo['osioki-12']();
  } else if (choice == 7) {
    await k10_osioki_kojo['osioki-13']();
  } else if (choice == 8) {
    await k10_osioki_kojo['osioki-14']();
  } else if (choice == 9) {
    await k10_osioki_kojo['osioki-15']();
  }
}

/**
 * gobi_koujo_k10：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 10 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做（#570）。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k10(arg0, rand) {
  return gobi_text(10, arg0, rand);
}

/**
 * K10 俱乐部的口上子类（#856：与 KojoK4/K2 同款，钩子各自转交本文件的口上本体）。
 *
 * 每个钩子都是一行转交：迁移前族注册的第二参就是这些本体
 * （`benki_koujo_family.register(10, benki_koujo_k10)` 之类），实参原样透传，
 * 所以调用形状与台词本体一字未动。奖赏请求 / 奖赏结算后 / 惩罚结算后三处的族
 * 实参与本体形参位不同，转交时照搬迁移前注册适配器的实参表（本体首个 rand 位
 * 由调用方留空）。
 *
 * 本类因此成了「K10 在哪些时机说话」的唯一清单——没有覆盖的钩子落到基类的默认
 * 实现（不输出）。兽奸与死斗场两个钩子没有分发入口（由 kojo_message_com_10 的
 * 头部检查岔入本文件的真身），这里只作声明。
 *
 * == 头部检查（#863） ==
 *
 * 迁移前巨型函数前段的检查现在住在 `header_checks()`（顺序与集合照旧），由基类
 * 模板方法先查后分支；存量用例直调模块导出的 `kojo_message_com_10` 薄壳，
 * 走同一条路径。
 */
class KojoK10 extends KojoBase {
  /**
   * 头部检查（迁移前巨型函数的前段，顺序与集合照旧）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<boolean>} true = 继续说，false = 本回合不响
   */
  async header_checks(rand) {
    const { rand_n, target } = bind_ctx(rand);

    // %NAME:MASTER%（MASTER 恒角色 0）

    if (era_flag.assi > 0 && era_flag.assiplay) {
      return false;
    }

    if (EraChara.get(target).tequip.get(45) && era_flag.selectcom != 45) {
      return false;
    }

    if (era_tflag.get(899)) {
      // TFLAG:899（失神）
      return false;
    }

    if (EraChara.get(target).tequip.get(89)) {
      await dog_kojo_10(rand_n);
      return false;
    }

    if (EraChara.get(target).tequip.get(55)) {
      await colosseum_kojo_10(rand_n);
      return false;
    }

    if (EraChara.get(target).talent.get(9) == 1) {
      return false;
    }

    if (EraChara.get(target).tequip.get(90)) {
      return false;
    }
    return true;
  }

  /**
   * 指令分支体：按 SELECTCOM 从工厂反查 com_<编号> 方法（#863）。
   * 没有对应方法的指令静默返回 0，与拆分前没有命中分支一致。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<number>} 指令口上返回值
   */
  async select_com(rand) {
    return run_select_com(this, rand);
  }

  async kojo_message_palamcng(...args) {
    return kojo_message_palamcng_10(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_10(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k10(...args);
  }

  /** 兽奸专用；本文件内本地函数，不进分发族（见文件头） */
  async dog_kojo(...args) {
    return dog_kojo_10(...args);
  }

  /** 死斗场专用（由 kojo_message_com_10 的头部检查岔入） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_10(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k10(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k10(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k10(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k10(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k10(...args);
  }

  async ntr_koujo(...args) {
    return ntr_koujo_k10(...args);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k10(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k10(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k10(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k10(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k10(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k10(...args);
  }

  /** 族实参只有角色号；本体的随机源位由调用方留空（迁移前的注册适配器同形） */
  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k10(...args);
  }

  /** 族实参是 (cid, choice)，本体还要随机源在前 */
  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k10(...args);
  }

  /** 同上；本体沿用史拼 osioki_koujo_k10（钩子名按基类） */
  async osioski_koujo(...args) {
    return osioki_koujo_k10(...args);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k10(...args);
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

  // ===== 指令口上：一个 COM 一个方法（#863，由工厂按枚举反查）=====

  /** COM 0：爱抚 */
  async com_0(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(301) == 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k10_com_kojo['com-0-1']();
      } else {
        await k10_com_kojo['com-0-2']();
      }
      // CFLAG:301  = 1（变量语义：CFLAG 族，301）
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-0-3']({ TARGET: target_name });
        // CFLAG:301  = 6（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-0-4']({ TARGET: target_name });
        // CFLAG:301  = 5（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-0-5']({ TARGET: target_name });
        // CFLAG:301  = 4（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-0-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:301  = 3（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-0-7']({ TARGET: target_name });
        // CFLAG:301  = 2（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(302) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        await k10_com_kojo['com-1-1']();
      } else {
        await k10_com_kojo['com-1-2']({ TARGET: target_name });
      }
      // CFLAG:302  = 1（变量语义：CFLAG 族，302）
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-1-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:302  = 5（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-1-4']({ TARGET: target_name });
        // CFLAG:302  = 4（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-1-5']({ TARGET: target_name });
        // CFLAG:302  = 3（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-1-6']({ TARGET: target_name });
        // CFLAG:302  = 2（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(303) == 0) {
      await k10_com_kojo['com-2-1']({ TARGET: target_name });
      // CFLAG:TARGET:303  = 1（变量语义：CFLAG 族，TARGET:303）
      EraChara.get(target).cflag.set(303, 1);
      return 0;
    } else {
      const P =
        EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3);

      if (
        (EraChara.get(target).tequip.get(13) ||
          EraChara.get(target).tequip.get(19) ||
          EraChara.get(target).tequip.get(46) ||
          EraChara.get(target).tequip.get(49)) &&
        (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch == 2)
      ) {
        // 同一行输出：无后缀 PRINT + IF 首支的 PRINTFORM 收行（#622）。
        // 各支自带收行，前缀在分支外取值；首支那句把整行写在一起
        const anal_prefix = `「啊嗯～、啊啊～`;
        if (EraChara.get(target).talent.get(76)) {
          await k10_com_kojo['com-2-2']();
        } else if (EraChara.get(target).talent.get(85)) {
          await era.printAndWait(
            anal_prefix + `${heart(1)}唔.. 这、这里…好厉害………${heart(1)}」`,
          );
        } else {
          await era.printAndWait(
            anal_prefix + `、这样欺负那里的话..不、不行了…啊～…啊啊～………」`,
          );
        }
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-2-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-2-4']({ TARGET: target_name });
        }
        // CFLAG:303  = 7（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-2-5']({ TARGET: target_name });
        // CFLAG:303  = 6（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-2-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-2-7']({ TARGET: target_name });
        }
        // CFLAG:303  = 5（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-2-8']({ TARGET: target_name });
        // CFLAG:303  = 4（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 4);
      } else if (
        P >= PALAMLV[2] &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-2-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:303  = 3（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 3);
      } else if (
        EraChara.get(target).cflag.get(223) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-2-10']({ TARGET: target_name });
        // CFLAG:303  = 2（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 2);
      }
      return 0;
    }
  }

  /** COM 3：自慰 */
  async com_3(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(304) == 0) {
      await k10_com_kojo['com-3-1']({ TARGET: target_name });
      // CFLAG:TARGET:304  = 1（变量语义：CFLAG 族，TARGET:304）
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(0) == 1 &&
        (EraChara.get(target).cflag.get(304) <= 10 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-3-2']({ TARGET: target_name });
        // CFLAG:304  = 11（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 11);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(74) == 1 &&
        (EraChara.get(target).cflag.get(304) <= 9 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k10_com_kojo['com-3-3']({ TARGET: target_name });
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-3-4']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-3-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:304  = 10（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 10);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k10_com_kojo['com-3-6']({ TARGET: target_name });
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-3-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-3-8']({ TARGET: target_name });
        }
        // CFLAG:304  = 9（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-3-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-3-10']({ TARGET: target_name });
        }
        // CFLAG:304  = 8（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 8);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(0) == 1 &&
        (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-3-11']({ TARGET: target_name });
        // CFLAG:304  = 7（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(74) == 1 &&
        (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k10_com_kojo['com-3-12']({ TARGET: target_name });
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-3-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-3-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:304  = 6（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k10_com_kojo['com-3-15']({ TARGET: target_name });
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-3-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-3-17']({ TARGET: target_name });
        }
        // CFLAG:304  = 5（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-3-18']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-3-19']({ TARGET: target_name });
        }
        // CFLAG:304  = 4（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(31) >= 1 &&
        (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-3-20']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-3-21']({ TARGET: target_name });
        }
        // CFLAG:304  = 3（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 3);
      } else if (
        EraChara.get(target).cflag.get(304) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-3-22']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-3-23']({ TARGET: target_name });
        }
        // CFLAG:304  = 2（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 2);
      }
      return 0;
    }
  }

  /** COM 4：口交(主) */
  async com_4(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(305) == 0) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await k10_com_kojo['com-4-1']();
      } else {
        await k10_com_kojo['com-4-2']({ TARGET: target_name });
      }
      // CFLAG:TARGET:305  = 1（变量语义：CFLAG 族，TARGET:305）
      EraChara.get(target).cflag.set(305, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(305) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-4-3']({ PLAYER: player_name });
        // CFLAG:305  = 5（变量语义：CFLAG 族，305）
        EraChara.get(target).cflag.set(305, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(305) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-4-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:305  = 4（变量语义：CFLAG 族，305）
        EraChara.get(target).cflag.set(305, 4);
      } else if (
        EraChara.get(target).abl.get(0) >= 3 &&
        (EraChara.get(target).cflag.get(305) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-4-5']({ TARGET: target_name });
        // CFLAG:305  = 3（变量语义：CFLAG 族，305）
        EraChara.get(target).cflag.set(305, 3);
      } else if (
        EraChara.get(target).cflag.get(305) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-4-6']();
        // CFLAG:305  = 2（变量语义：CFLAG 族，305）
        EraChara.get(target).cflag.set(305, 2);
      }
      return 0;
    }
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(306) == 0) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await k10_com_kojo['com-5-1']();
      } else {
        await k10_com_kojo['com-5-2']();
      }
      // CFLAG:TARGET:306  = 1（变量语义：CFLAG 族，TARGET:306）
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(130) == 1 &&
        EraChara.get(target).param.get(5) > PALAMLV[3] &&
        EraChara.get(target).tequip.get(16) == 0 &&
        EraChara.get(target).tequip.get(15) == 0
      ) {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(306) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-5-3']({ TARGET: target_name });
          // CFLAG:306  = 5（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(306) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-5-4']({ TARGET: target_name });
          // CFLAG:306  = 4（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 4);
        } else if (
          EraChara.get(target).abl.get(1) >= 3 &&
          (EraChara.get(target).cflag.get(306) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-5-5']();
          // CFLAG:306  = 3（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 3);
        } else if (
          EraChara.get(target).cflag.get(306) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k10_com_kojo['com-5-6']();
          // CFLAG:306  = 2（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(306) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-5-7']({ TARGET: target_name });
          // CFLAG:306  = 5（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(306) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-5-8']({ TARGET: target_name });
          // CFLAG:306  = 4（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 4);
        } else if (
          EraChara.get(target).abl.get(1) >= 3 &&
          (EraChara.get(target).cflag.get(306) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-5-9']({ TARGET: target_name });
          // CFLAG:306  = 3（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 3);
        } else if (
          EraChara.get(target).cflag.get(306) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k10_com_kojo['com-5-10']({ TARGET: target_name });
          // CFLAG:306  = 2（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 2);
        }
      }
      return 0;
    }
  }

  /** COM 6：接吻 */
  async com_6(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (
      EraChara.get(target).cflag.get(307) == 0 &&
      kojo_event.first_kiss_event
    ) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        era_flag.assiplay == 0 &&
        EraChara.get(target).tequip.get(89) == 0 &&
        EraChara.get(target).tequip.get(90) == 0
      ) {
        await k10_com_kojo['com-6-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        era_flag.assiplay == 0 &&
        EraChara.get(target).tequip.get(89) == 0 &&
        EraChara.get(target).tequip.get(90) == 0
      ) {
        await k10_com_kojo['com-6-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k10_com_kojo['com-6-3']({ TARGET: target_name });
      }
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k10_com_kojo['com-6-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k10_com_kojo['com-6-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k10_com_kojo['com-6-6']();
      }
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-6-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:307  = 5（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-6-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (rand_n(3) == 0) {
          await k10_com_kojo['com-6-9']();
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-6-10']();
        } else {
          await k10_com_kojo['com-6-11']();
        }
        // CFLAG:307  = 4（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-6-12']({ TARGET: target_name });
        // CFLAG:307  = 3（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-6-13']({ TARGET: target_name });
        // CFLAG:307  = 2（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  /** COM 7：自己扒开 */
  async com_7(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(308) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k10_com_kojo['com-7-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k10_com_kojo['com-7-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k10_com_kojo['com-7-3']({ TARGET: target_name });
      }
      // CFLAG:TARGET:308  = 1（变量语义：CFLAG 族，TARGET:308）
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(74) == 1 &&
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-7-4']({ TARGET: target_name });
        // CFLAG:306  = 7（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(308) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-7-5']({ TARGET: target_name });
        // CFLAG:306  = 6（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(74) == 1 &&
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-7-6']({ TARGET: target_name });
        // CFLAG:306  = 5（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-7-7']({ TARGET: target_name });
        // CFLAG:306  = 4（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-7-8']({ TARGET: target_name });
        // CFLAG:306  = 3（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-7-9']({ TARGET: target_name });
        // CFLAG:306  = 2（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  /** COM 8：插入手指 */
  async com_8(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(309) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k10_com_kojo['com-8-1']({ TARGET: target_name });
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).talent.get(85) == 1
      ) {
        await k10_com_kojo['com-8-2']();
      } else {
        await k10_com_kojo['com-8-3']({ TARGET: target_name });
      }
      // CFLAG:TARGET:309  = 1（变量语义：CFLAG 族，TARGET:309）
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-8-4']({ TARGET: target_name });
        // CFLAG:309  = 5（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-8-5']({ TARGET: target_name });
        // CFLAG:309  = 4（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-8-6']({ TARGET: target_name });
        // CFLAG:309  = 3（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-8-7']({ TARGET: target_name });
        // CFLAG:309  = 2（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 2);
      }
      return 0;
    }
  }

  /** COM 9：舔肛 */
  async com_9(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(310) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k10_com_kojo['com-9-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k10_com_kojo['com-9-2']({ TARGET: target_name });
      } else {
        await k10_com_kojo['com-9-3']();
      }
      // CFLAG:TARGET:310  = 1（变量语义：CFLAG 族，TARGET:310）
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-9-4']();
        // CFLAG:310  = 5（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-9-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:310  = 4（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-9-6']();
        // CFLAG:310  = 3（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-9-7']();
        // CFLAG:310  = 2（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  /** COM 10：振动宝石 */
  async com_10(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(311) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k10_com_kojo['com-10-1']();
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).talent.get(85) == 1
      ) {
        await k10_com_kojo['com-10-2']();
      } else {
        await k10_com_kojo['com-10-3']();
      }
      // CFLAG:TARGET:311  = 1（变量语义：CFLAG 族，TARGET:311）
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-10-4']();
        // CFLAG:311  = 5（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-10-5']({ TARGET: target_name });
        // CFLAG:311  = 4（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-10-6']({ TARGET: target_name });
        // CFLAG:311  = 3（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-10-7']();
        // CFLAG:311  = 2（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 2);
      }
      return 0;
    }
  }

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(11)) {
      if (EraChara.get(target).cflag.get(312) == 0) {
        if (EraChara.get(target).talent.get(0) == 1) {
          if (EraChara.get(target).talent.get(76) == 1) {
            await k10_com_kojo['com-11-1']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) == 1) {
            await k10_com_kojo['com-11-2']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k10_com_kojo['com-11-3']({ TARGET: target_name });
          }
        } else {
          if (EraChara.get(target).talent.get(76) == 1) {
            await k10_com_kojo['com-11-4']();
          } else if (EraChara.get(target).talent.get(85) == 1) {
            await k10_com_kojo['com-11-5']();
          } else {
            await k10_com_kojo['com-11-6']();
          }
        }
        // CFLAG:312  = 1（变量语义：CFLAG 族，312）
        EraChara.get(target).cflag.set(312, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-11-7']({ TARGET: target_name });
          // CFLAG:312  = 5（变量语义：CFLAG 族，312）
          EraChara.get(target).cflag.set(312, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-11-8']({ TARGET: target_name });
          // CFLAG:312  = 4（变量语义：CFLAG 族，312）
          EraChara.get(target).cflag.set(312, 4);
        } else if (
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-11-9']({ TARGET: target_name });
          // CFLAG:312  = 3（变量语义：CFLAG 族，312）
          EraChara.get(target).cflag.set(312, 3);
        } else if (
          EraChara.get(target).cflag.get(312) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k10_com_kojo['com-11-10']({ TARGET: target_name });
          // CFLAG:312  = 2（变量语义：CFLAG 族，312）
          EraChara.get(target).cflag.set(312, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(11) == 0) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(372) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-11-11']();
        // CFLAG:372  = 3（变量语义：CFLAG 族，372）
        EraChara.get(target).cflag.set(372, 3);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-11-12']();
        // CFLAG:372  = 2（变量语义：CFLAG 族，372）
        EraChara.get(target).cflag.set(372, 2);
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-11-13']();
        // CFLAG:372  = 1（变量语义：CFLAG 族，372）
        EraChara.get(target).cflag.set(372, 1);
      }
      return 0;
    }
  }

  /** COM 12：振动杖 */
  async com_12(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(313) == 0) {
      await k10_com_kojo['com-12-1']({
        PLAYER: player_name,
        TARGET: target_name,
      });
      // CFLAG:313  = 1（变量语义：CFLAG 族，313）
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-12-2']({ TARGET: target_name });
        // CFLAG:313  = 5（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-12-3']({ TARGET: target_name });
        // CFLAG:313  = 4（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-12-4']({ TARGET: target_name });
        // CFLAG:313  = 3（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-12-5']({ TARGET: target_name });
        // CFLAG:313  = 2（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 2);
      }
      return 0;
    }
  }

  /** COM 13：肛门虫 */
  async com_13(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(13)) {
      if (EraChara.get(target).cflag.get(314) == 0) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k10_com_kojo['com-13-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k10_com_kojo['com-13-2']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-13-3']({ TARGET: target_name });
        }
        // CFLAG:TARGET:314  = 1（变量语义：CFLAG 族，TARGET:314）
        EraChara.get(target).cflag.set(314, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 6 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-13-4']({ TARGET: target_name });
          // CFLAG:314  = 6（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(314) <= 5 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-13-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:314  = 6（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-13-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:314  = 5（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(314) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-13-7']({ TARGET: target_name });
          // CFLAG:314  = 4（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-13-8']({ TARGET: target_name });
          // CFLAG:314  = 3（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 3);
        } else if (
          EraChara.get(target).cflag.get(314) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k10_com_kojo['com-13-9']({ TARGET: target_name });
          // CFLAG:314  = 2（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(13) == 0) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-13-10']();
        // CFLAG:374  = 4（变量语义：CFLAG 族，374）
        EraChara.get(target).cflag.set(374, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-13-11']();
        // CFLAG:374  = 3（变量语义：CFLAG 族，374）
        EraChara.get(target).cflag.set(374, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-13-12']();
        // CFLAG:374  = 2（变量语义：CFLAG 族，374）
        EraChara.get(target).cflag.set(374, 2);
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-13-13']();
        // CFLAG:374  = 1（变量语义：CFLAG 族，374）
        EraChara.get(target).cflag.set(374, 1);
      }
      return 0;
    }
  }

  /** COM 15：乳头夹 */
  async com_15(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(15)) {
      if (EraChara.get(target).cflag.get(316) == 0) {
        await k10_com_kojo['com-15-1']({ TARGET: target_name });
        // CFLAG:316  = 1（变量语义：CFLAG 族，316）
        EraChara.get(target).cflag.set(316, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(316) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-15-2']({ TARGET: target_name });
          // CFLAG:316  = 4（变量语义：CFLAG 族，316）
          EraChara.get(target).cflag.set(316, 4);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(316) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-15-3']({ TARGET: target_name });
          // CFLAG:316  = 3（变量语义：CFLAG 族，316）
          EraChara.get(target).cflag.set(316, 3);
        } else if (
          EraChara.get(target).cflag.get(316) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k10_com_kojo['com-15-4']({ TARGET: target_name });
          // CFLAG:316  = 2（变量语义：CFLAG 族，316）
          EraChara.get(target).cflag.set(316, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(15) == 0) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(376) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-15-5']();
        // CFLAG:376  = 3（变量语义：CFLAG 族，376）
        EraChara.get(target).cflag.set(376, 3);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(376) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-15-6']();
        // CFLAG:376  = 2（变量语义：CFLAG 族，376）
        EraChara.get(target).cflag.set(376, 2);
      } else if (
        EraChara.get(target).cflag.get(376) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-15-7']();
        // CFLAG:376  = 1（变量语义：CFLAG 族，376）
        EraChara.get(target).cflag.set(376, 1);
      }
      return 0;
    }
  }

  /** COM 16：榨乳器 */
  async com_16(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(16)) {
      if (EraChara.get(target).cflag.get(317) == 0) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k10_com_kojo['com-16-1']();
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k10_com_kojo['com-16-2']();
        } else {
          await k10_com_kojo['com-16-3']();
        }
        // CFLAG:317  = 1（变量语义：CFLAG 族，317）
        EraChara.get(target).cflag.set(317, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(317) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-16-4']({ TARGET: target_name });
          // CFLAG:317  = 4（变量语义：CFLAG 族，317）
          EraChara.get(target).cflag.set(317, 4);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(317) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-16-5']({ TARGET: target_name });
          // CFLAG:317  = 3（变量语义：CFLAG 族，317）
          EraChara.get(target).cflag.set(317, 3);
        } else if (
          EraChara.get(target).cflag.get(317) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k10_com_kojo['com-16-6']({ TARGET: target_name });
          // CFLAG:317  = 2（变量语义：CFLAG 族，317）
          EraChara.get(target).cflag.set(317, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(16) == 0) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(377) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-16-7']();
        // CFLAG:377  = 3（变量语义：CFLAG 族，377）
        EraChara.get(target).cflag.set(377, 3);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(377) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-16-8']();
        // CFLAG:377  = 2（变量语义：CFLAG 族，377）
        EraChara.get(target).cflag.set(377, 2);
      } else if (
        EraChara.get(target).cflag.get(377) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-16-9']();
        // CFLAG:377  = 1（变量语义：CFLAG 族，377）
        EraChara.get(target).cflag.set(377, 1);
      }
      return 0;
    }
  }

  /** COM 17：飞机杯 */
  async com_17(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(17)) {
      if (EraChara.get(target).cflag.get(318) == 0) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k10_com_kojo['com-17-1']();
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k10_com_kojo['com-17-2']();
        } else {
          await k10_com_kojo['com-17-3']();
        }
        // CFLAG:318  = 1（变量语义：CFLAG 族，318）
        EraChara.get(target).cflag.set(318, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(318) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-17-4']({ TARGET: target_name });
          // CFLAG:318  = 4（变量语义：CFLAG 族，318）
          EraChara.get(target).cflag.set(318, 4);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(318) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-17-5']({ TARGET: target_name });
          // CFLAG:318  = 3（变量语义：CFLAG 族，318）
          EraChara.get(target).cflag.set(318, 3);
        } else if (
          EraChara.get(target).cflag.get(318) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k10_com_kojo['com-17-6']({ TARGET: target_name });
          // CFLAG:318  = 2（变量语义：CFLAG 族，318）
          EraChara.get(target).cflag.set(318, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(17) == 0) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(378) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-17-7']({ TARGET: target_name });
        // CFLAG:378  = 3（变量语义：CFLAG 族，378）
        EraChara.get(target).cflag.set(378, 3);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(378) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-17-8']();
        // CFLAG:378  = 2（变量语义：CFLAG 族，378）
        EraChara.get(target).cflag.set(378, 2);
      } else if (
        EraChara.get(target).cflag.get(378) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-17-9']();
        // CFLAG:378  = 1（变量语义：CFLAG 族，378）
        EraChara.get(target).cflag.set(378, 1);
      }
      return 0;
    }
  }

  /** COM 19：肛珠 */
  async com_19(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(19)) {
      if (EraChara.get(target).cflag.get(320) == 0) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k10_com_kojo['com-19-1']();
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k10_com_kojo['com-19-2']();
        } else {
          await k10_com_kojo['com-19-3']();
        }
        // CFLAG:TARGET:320  = 1（变量语义：CFLAG 族，TARGET:320）
        EraChara.get(target).cflag.set(320, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 6 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-19-4']();
          // CFLAG:320  = 7（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 7);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(320) <= 5 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-19-5']();
          // CFLAG:320  = 6（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 6);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-19-6']();
          // CFLAG:320  = 5（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(320) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-19-7']();
          // CFLAG:320  = 4（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-19-8']();
          // CFLAG:320  = 3（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 3);
        } else if (
          EraChara.get(target).cflag.get(320) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k10_com_kojo['com-19-9']();
          // CFLAG:320  = 2（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(19) == 0) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(379) < 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-19-10']();
        // CFLAG:379  = 4（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-19-11']();
        // CFLAG:379  = 3（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-19-12']();
        // CFLAG:379  = 2（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 2);
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-19-13']();
        // CFLAG:379  = 1（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 1);
      }
      return 0;
    }
  }

  /** COM 20：正常位 */
  async com_20(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(321) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          if (EraChara.get(target).talent.get(314) == 9) {
            await k10_com_kojo['com-20-1']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k10_com_kojo['com-20-2']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else if (EraChara.get(target).talent.get(85) == 1) {
          if (EraChara.get(target).talent.get(314) == 9) {
            await k10_com_kojo['com-20-3']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k10_com_kojo['com-20-4']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k10_com_kojo['com-20-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k10_com_kojo['com-20-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k10_com_kojo['com-20-7']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k10_com_kojo['com-20-8']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      }
      // CFLAG:321  = 1（变量语义：CFLAG 族，321）
      EraChara.get(target).cflag.set(321, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(321) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k10_com_kojo['com-20-9']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-20-10']();
          }
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-20-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-20-12']();
          }
        } else {
          await k10_com_kojo['com-20-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-20-14']();
          }
        }
        // CFLAG:321  = 6（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k10_com_kojo['com-20-15']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-20-16']();
          }
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-20-17']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-20-18']();
          }
        } else {
          await k10_com_kojo['com-20-19']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-20-20']();
          }
        }
        // CFLAG:321  = 5（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-20-21']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:321  = 4（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-20-22']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:321  = 3（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-20-23']({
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
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(322) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          if (EraChara.get(target).talent.get(314) == 9) {
            await k10_com_kojo['com-21-1']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k10_com_kojo['com-21-2']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          }
        } else if (EraChara.get(target).talent.get(85) == 1) {
          if (EraChara.get(target).talent.get(314) == 9) {
            await k10_com_kojo['com-21-3']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k10_com_kojo['com-21-4']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          }
        } else {
          await k10_com_kojo['com-21-5']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k10_com_kojo['com-21-6']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k10_com_kojo['com-21-7']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k10_com_kojo['com-21-8']({ TARGET: target_name });
        }
      }
      // CFLAG:322  = 1（变量语义：CFLAG 族，322）
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k10_com_kojo['com-21-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-21-10']({ TARGET: target_name });
          }
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-21-11']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-21-12']();
          }
        } else {
          await k10_com_kojo['com-21-13']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-21-14']({ PLAYER: player_name });
          }
        }
        // CFLAG:322  = 6（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k10_com_kojo['com-21-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-21-16']();
          }
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-21-17']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-21-18']({ TARGET: target_name });
          }
        } else {
          await k10_com_kojo['com-21-19']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-21-20']();
          }
        }
        // CFLAG:322  = 5（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-21-21']({ TARGET: target_name });
        // CFLAG:322  = 4（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-21-22']({ TARGET: target_name });
        // CFLAG:322  = 3（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-21-23']({ TARGET: target_name });
        // CFLAG:322  = 2（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  /** COM 22：对面座位 */
  async com_22(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(323) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k10_com_kojo['com-22-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k10_com_kojo['com-22-2']({ PLAYER: player_name });
        } else {
          await k10_com_kojo['com-22-3']({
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
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(323) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k10_com_kojo['com-22-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-22-5']();
          }
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-22-6']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-22-7']();
          }
        } else {
          if (EraChara.get(target).cflag.get(16) >= 0) {
            await k10_com_kojo['com-22-8']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          await k10_com_kojo['com-22-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-22-10']();
          }
        }
        // CFLAG:323  = 6（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k10_com_kojo['com-22-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-22-12']();
          }
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-22-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-22-14']();
          }
          if (EraChara.get(target).cflag.get(16) >= 0) {
            await k10_com_kojo['com-22-15']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k10_com_kojo['com-22-16']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-22-17']();
          }
        }
        // CFLAG:323  = 5（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-22-18']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:323  = 4（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-22-19']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:323  = 3（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-22-20']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:323  = 2（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 2);
      }
      return 0;
    }
  }

  /** COM 23：背面座位 */
  async com_23(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(324) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k10_com_kojo['com-23-1']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k10_com_kojo['com-23-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-23-3']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k10_com_kojo['com-23-4']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k10_com_kojo['com-23-5']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k10_com_kojo['com-23-6']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      }
      // CFLAG:324  = 1（变量语义：CFLAG 族，324）
      EraChara.get(target).cflag.set(324, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(324) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k10_com_kojo['com-23-7']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-23-8']();
          }
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-23-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-23-10']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k10_com_kojo['com-23-11']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-23-12']();
          }
        }
        if (
          EraChara.get(target).tequip.get(57) &&
          EraChara.get(target).abl.get(17) >= 1
        ) {
          await k10_com_kojo['com-23-13']({ TARGET: target_name });
        }
        // CFLAG:324  = 6（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k10_com_kojo['com-23-14']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-23-15']();
          }
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-23-16']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-23-17']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k10_com_kojo['com-23-18']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k10_com_kojo['com-23-19']();
          }
        }
        if (
          EraChara.get(target).tequip.get(57) &&
          EraChara.get(target).abl.get(17) >= 1
        ) {
          await k10_com_kojo['com-23-20']({ TARGET: target_name });
        }
        // CFLAG:324  = 5（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-23-21']({ TARGET: target_name });
        // CFLAG:324  = 4（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-23-22']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:324  = 3（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-23-23']();
        // CFLAG:324  = 2（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 2);
      }
      return 0;
    }
  }

  /** COM 24：逆强奸 */
  async com_24(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(325) == 0) {
      if (EraChara.get(target).talent.get(1) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k10_com_kojo['com-24-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k10_com_kojo['com-24-2']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-24-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k10_com_kojo['com-24-4']();
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k10_com_kojo['com-24-5']();
        } else {
          await k10_com_kojo['com-24-6']();
        }
      }
      // CFLAG:325  = 1（变量语义：CFLAG 族，325）
      EraChara.get(target).cflag.set(325, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(325) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-24-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:325  = 5（变量语义：CFLAG 族，325）
        EraChara.get(target).cflag.set(325, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(325) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-24-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:325  = 4（变量语义：CFLAG 族，325）
        EraChara.get(target).cflag.set(325, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(0) >= 3 &&
        (EraChara.get(target).cflag.get(325) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-24-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:325  = 3（变量语义：CFLAG 族，325）
        EraChara.get(target).cflag.set(325, 3);
      } else if (
        EraChara.get(target).cflag.get(325) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-24-10']({ TARGET: target_name });
        // CFLAG:325  = 2（变量语义：CFLAG 族，325）
        EraChara.get(target).cflag.set(325, 2);
      }
      return 0;
    }
  }

  /** COM 25：逆肛门强奸 */
  async com_25(rand) {
    const { target, player, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(326) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k10_com_kojo['com-25-1']();
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k10_com_kojo['com-25-2']();
      } else {
        await k10_com_kojo['com-25-3']();
      }
      // CFLAG:326  = 1（变量语义：CFLAG 族，326）
      EraChara.get(target).cflag.set(326, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(326) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-25-4']();
        if (EraChara.get(player).talent.get(122)) {
          await k10_com_kojo['com-25-5']();
        }
        await k10_com_kojo['com-25-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:326  = 5（变量语义：CFLAG 族，326）
        EraChara.get(target).cflag.set(326, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(326) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-25-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(player).talent.get(122)) {
          await k10_com_kojo['com-25-8']();
        }
        // CFLAG:326  = 4（变量语义：CFLAG 族，326）
        EraChara.get(target).cflag.set(326, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(0) >= 3 &&
        (EraChara.get(target).cflag.get(326) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-25-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(player).talent.get(122)) {
          await k10_com_kojo['com-25-10']();
        }
        // CFLAG:326  = 3（变量语义：CFLAG 族，326）
        EraChara.get(target).cflag.set(326, 3);
      } else if (
        EraChara.get(target).cflag.get(326) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-25-11']();
        if (EraChara.get(player).talent.get(122)) {
          await k10_com_kojo['com-25-12']();
        }
        await k10_com_kojo['com-25-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:326  = 2（变量语义：CFLAG 族，326）
        EraChara.get(target).cflag.set(326, 2);
      }
      return 0;
    }
  }

  /** COM 26：正常位肛交 */
  async com_26(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(327) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-26-1']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-26-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-26-3']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-26-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-26-5']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-26-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:TARGET:327  = 1（变量语义：CFLAG 族，TARGET:327）
      EraChara.get(target).cflag.set(327, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-26-7']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-26-8']({ TARGET: target_name });
        }
        // CFLAG:327  = 7（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-26-9']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:327  = 6（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-26-10']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-26-11']({ TARGET: target_name });
        }
        // CFLAG:327  = 5（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-26-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:327  = 4（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-26-13']({ TARGET: target_name });
        // CFLAG:327  = 3（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-26-14']({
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
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(328) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-27-1']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-27-2']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-27-3']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-27-4']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-27-5']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-27-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:TARGET:328  = 1（变量语义：CFLAG 族，TARGET:328）
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-27-7']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-27-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:328  = 7（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-27-9']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:328  = 6（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-27-10']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-27-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:328  = 5（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-27-12']({ TARGET: target_name });
        // CFLAG:328  = 4（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-27-13']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:328  = 3（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-27-14']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:328  = 2（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  /** COM 28：对面座位肛交 */
  async com_28(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(329) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-28-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-28-2']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-28-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-28-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-28-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-28-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:TARGET:329  = 1（变量语义：CFLAG 族，TARGET:329）
      EraChara.get(target).cflag.set(329, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-28-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-28-8']({ TARGET: target_name });
        }
        // CFLAG:329  = 7（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-28-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:329  = 6（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-28-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-28-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:329  = 5（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-28-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:329  = 4（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-28-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:329  = 3（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-28-14']({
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
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(330) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-29-1']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-29-2']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-29-3']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-29-4']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-29-5']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-29-6']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      }
      // CFLAG:TARGET:330  = 1（变量语义：CFLAG 族，TARGET:330）
      EraChara.get(target).cflag.set(330, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-29-7']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-29-8']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
        // CFLAG:330  = 7（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-29-9']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:330  = 6（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-29-10']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-29-11']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
        // CFLAG:330  = 5（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-29-12']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:330  = 4（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-29-13']({ TARGET: target_name });
        // CFLAG:330  = 3（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 3);
      } else if (
        EraChara.get(target).cflag.get(330) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-29-14']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:330  = 2（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 2);
      }

      if (
        EraChara.get(target).tequip.get(57) &&
        EraChara.get(target).abl.get(17) >= 1 &&
        EraChara.get(target).talent.get(85)
      ) {
        await k10_com_kojo['com-29-15']({ TARGET: target_name });
      } else if (
        EraChara.get(target).tequip.get(57) &&
        EraChara.get(target).abl.get(17) >= 1 &&
        EraChara.get(target).talent.get(76)
      ) {
        await k10_com_kojo['com-29-16']({ TARGET: target_name });
      } else if (EraChara.get(target).tequip.get(57)) {
        await k10_com_kojo['com-29-17']({ TARGET: target_name });
      }
      return 0;
    }
  }

  /** COM 30：手淫 */
  async com_30(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(331) == 0) {
      await k10_com_kojo['com-30-1']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:TARGET:331  = 1（变量语义：CFLAG 族，TARGET:331）
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-30-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:331  = 6（变量语义：CFLAG 族，331）
          EraChara.get(target).cflag.set(331, 6);
        } else {
          await k10_com_kojo['com-30-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          // CFLAG:331  = 7（变量语义：CFLAG 族，331）
          EraChara.get(target).cflag.set(331, 7);
        }
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-30-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:331  = 6（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-30-5']();
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-30-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-30-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:331  = 5（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-30-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:331  = 4（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-30-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:331  = 3（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-30-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:331  = 2（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(332) == 0) {
      await k10_com_kojo['com-31-1']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:TARGET:332  = 1（变量语义：CFLAG 族，TARGET:332）
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-31-2']({ TARGET: target_name });
        // CFLAG:332  = 6（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-31-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:332  = 5（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-31-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:332  = 4（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-31-5']({ TARGET: target_name });
        // CFLAG:332  = 3（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-31-6']({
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
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (
      EraChara.get(target).cflag.get(333) == 0 &&
      EraChara.get(target).talent.get(109)
    ) {
      await k10_com_kojo['com-32-1']({ TARGET: target_name });
      // CFLAG:TARGET:333  = 1（变量语义：CFLAG 族，TARGET:333）
      EraChara.get(target).cflag.set(333, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 5 ||
          era_flag.kojo_switch == 2) &&
        EraChara.get(target).talent.get(109)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-32-2']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-32-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:333  = 6（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 ||
          era_flag.kojo_switch == 2) &&
        EraChara.get(target).talent.get(109)
      ) {
        await k10_com_kojo['com-32-4']({ TARGET: target_name });
        // CFLAG:333  = 5（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 3 ||
          era_flag.kojo_switch == 2) &&
        EraChara.get(target).talent.get(109)
      ) {
        await k10_com_kojo['com-32-5']();
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-32-6']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-32-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:333  = 4（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 ||
          era_flag.kojo_switch == 2) &&
        EraChara.get(target).talent.get(109)
      ) {
        await k10_com_kojo['com-32-8']({ TARGET: target_name });
        // CFLAG:333  = 3（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        (EraChara.get(target).cflag.get(333) <= 1 ||
          era_flag.kojo_switch == 2) &&
        EraChara.get(target).talent.get(109)
      ) {
        await k10_com_kojo['com-32-9']({ TARGET: target_name });
        // CFLAG:333  = 2（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 2);
      }
      return 0;
    }
  }

  /** COM 33：股间性交 */
  async com_33(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(334) == 0) {
      await k10_com_kojo['com-33-1']({ TARGET: target_name });
      // CFLAG:TARGET:334  = 1（变量语义：CFLAG 族，TARGET:334）
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(0) == 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-33-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:334  = 6（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-33-3']({ TARGET: target_name });
        // CFLAG:334  = 5（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(0) == 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-33-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:334  = 4（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-33-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:334  = 3（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-33-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:334  = 2（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 2);
      }
      return 0;
    }
  }

  /** COM 34：骑乘位 */
  async com_34(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(335) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          if (EraChara.get(target).talent.get(314) == 9) {
            await k10_com_kojo['com-34-1']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k10_com_kojo['com-34-2']({ TARGET: target_name });
          }
        } else if (EraChara.get(target).talent.get(85) == 1) {
          if (EraChara.get(target).talent.get(314) == 9) {
            await k10_com_kojo['com-34-3']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k10_com_kojo['com-34-4']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k10_com_kojo['com-34-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k10_com_kojo['com-34-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k10_com_kojo['com-34-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-34-8']({ TARGET: target_name });
        }
      }
      // CFLAG:TARGET:335  = 1（变量语义：CFLAG 族，TARGET:335）
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(4) == 0) {
          await k10_com_kojo['com-34-9']({ TARGET: target_name });
        } else if (rand_n(3) == 0) {
          await k10_com_kojo['com-34-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(314) == 9) {
            await k10_com_kojo['com-34-11']({ TARGET: target_name });
          }
          await k10_com_kojo['com-34-12']();
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-34-13']({ TARGET: target_name });
          if (EraChara.get(target).talent.get(314) == 9) {
            await k10_com_kojo['com-34-14']({ TARGET: target_name });
          }
          await k10_com_kojo['com-34-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-34-16']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
        // CFLAG:335  = 6（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(4) == 0) {
          await k10_com_kojo['com-34-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(3) == 0) {
          await k10_com_kojo['com-34-18']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (EraChara.get(target).talent.get(314) == 9) {
            await k10_com_kojo['com-34-19']({ TARGET: target_name });
          }
          await k10_com_kojo['com-34-20']();
        } else if (rand_n(2) == 0) {
          await k10_com_kojo['com-34-21']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k10_com_kojo['com-34-22']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (EraChara.get(target).talent.get(314) == 9) {
            await k10_com_kojo['com-34-23']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          await k10_com_kojo['com-34-24']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
        // CFLAG:335  = 5（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-34-25']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k10_com_kojo['com-34-26']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:335  = 4（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-34-27']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:335  = 3（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-34-28']({ TARGET: target_name });
        // CFLAG:335  = 2（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  /** COM 35：全身擦洗 */
  async com_35(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(336) == 0) {
      await k10_com_kojo['com-35-1']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:TARGET:336  = 1（变量语义：CFLAG 族，TARGET:336）
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-35-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:336  = 5（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-35-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:336  = 4（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-35-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:336  = 3（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 3);
      } else if (
        EraChara.get(target).cflag.get(336) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-35-5']({
          TARGET: target_name,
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
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(337) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-36-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-36-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-36-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-36-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k10_com_kojo['com-36-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k10_com_kojo['com-36-6']({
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
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-36-7']({ TARGET: target_name });
        } else {
          await k10_com_kojo['com-36-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:337  = 7（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(337) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-36-9']({ TARGET: target_name });
        // CFLAG:337  = 6（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k10_com_kojo['com-36-10']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k10_com_kojo['com-36-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:337  = 5（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-36-12']({ TARGET: target_name });
        // CFLAG:337  = 4（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-36-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:337  = 3（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-36-14']({ TARGET: target_name });
        // CFLAG:337  = 2（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 2);
      }
      return 0;
    }
  }

  /** COM 37：肛门侍奉 */
  async com_37(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(338) == 0) {
      await k10_com_kojo['com-37-1']();
      // CFLAG:TARGET:338  = 1（变量语义：CFLAG 族，TARGET:338）
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-37-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:338  = 5（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-37-3']({ TARGET: target_name });
        // CFLAG:338  = 4（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-37-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:338  = 3（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-37-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:338  = 2（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(341) == 0) {
      await k10_com_kojo['com-40-1']();
      // CFLAG:TARGET:341  = 1（变量语义：CFLAG 族，TARGET:341）
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-40-2']({ TARGET: target_name });
        // CFLAG:TARGET:341  = 5（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-40-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:TARGET:341  = 4（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 4);
      } else if (
        EraChara.get(target).mark.get(0) == 3 &&
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-40-4']({ TARGET: target_name });
        // CFLAG:TARGET:341  = 3（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 3);
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 &&
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-40-5']({ TARGET: target_name });
        // CFLAG:TARGET:341  = 2（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 2);
      }
      return 0;
    }
  }

  /** COM 41：鞭 */
  async com_41(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(342) == 0) {
      await k10_com_kojo['com-41-1']({
        PLAYER: player_name,
        TARGET: target_name,
      });
      // CFLAG:TARGET:342  = 1（变量语义：CFLAG 族，TARGET:342）
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-41-2']({ TARGET: target_name });
        // CFLAG:TARGET:342  = 9（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-41-3']({ TARGET: target_name });
        // CFLAG:TARGET:342  = 8（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 8);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-41-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:TARGET:342  = 7（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-41-5']({ TARGET: target_name });
        // CFLAG:TARGET:342  = 6（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-41-6']({ TARGET: target_name });
        // CFLAG:TARGET:342  = 5（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(342) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-41-7']({ PLAYER: player_name });
        // CFLAG:TARGET:342  = 4（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-41-8']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:TARGET:342  = 3（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-41-9']({ PLAYER: player_name });
        // CFLAG:TARGET:342  = 2（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 2);
      }
      return 0;
    }
  }

  /** COM 42：针 */
  async com_42(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(343) == 0) {
      await k10_com_kojo['com-42-1']();
      // CFLAG:TARGET:343  = 1（变量语义：CFLAG 族，TARGET:343）
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-42-2']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 9（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-42-3']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 8（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 8);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-42-4']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:TARGET:343  = 7（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-42-5']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 6（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-42-6']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 5（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-42-7']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:TARGET:343  = 4（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-42-8']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 3（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 3);
      } else if (
        EraChara.get(target).cflag.get(343) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-42-9']();
        // CFLAG:TARGET:343  = 2（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 2);
      }
      return 0;
    }
  }

  /** COM 43：眼罩 */
  async com_43(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(43)) {
      if (EraChara.get(target).cflag.get(344) == 0) {
        await k10_com_kojo['com-43-1']();
        // CFLAG:TARGET:344  = 1（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 8 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-43-2']();
          // CFLAG:TARGET:344  = 9（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 9);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 7 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-43-3']();
          // CFLAG:TARGET:344  = 8（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 8);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(344) <= 6 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-43-4']();
          // CFLAG:TARGET:344  = 7（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 7);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 5 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-43-5']();
          // CFLAG:TARGET:344  = 6（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 6);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-43-6']();
          // CFLAG:TARGET:344  = 5（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(344) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-43-7']();
          // CFLAG:TARGET:344  = 4（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-43-8']();
          // CFLAG:TARGET:344  = 3（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 3);
        } else if (
          EraChara.get(target).cflag.get(344) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k10_com_kojo['com-43-9']();
          // CFLAG:TARGET:344  = 2（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(43) == 0) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(380) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-43-10']();
        // CFLAG:380  = 3（变量语义：CFLAG 族，380）
        EraChara.get(target).cflag.set(380, 3);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(380) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-43-11']();
        // CFLAG:380  = 2（变量语义：CFLAG 族，380）
        EraChara.get(target).cflag.set(380, 2);
      } else if (
        EraChara.get(target).cflag.get(380) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-43-12']();
        // CFLAG:380  = 1（变量语义：CFLAG 族，380）
        EraChara.get(target).cflag.set(380, 1);
      }
      return 0;
    }
  }

  /** COM 44：绳子 */
  async com_44(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(44)) {
      if (EraChara.get(target).cflag.get(345) == 0) {
        await k10_com_kojo['com-44-1']();
        // CFLAG:TARGET:345  = 1（变量语义：CFLAG 族，TARGET:345）
        EraChara.get(target).cflag.set(345, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 8 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-44-2']();
          // CFLAG:TARGET:345  = 9（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 9);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 7 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-44-3']();
          // CFLAG:TARGET:345  = 8（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 8);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(345) <= 6 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-44-4']();
          // CFLAG:TARGET:345  = 7（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 7);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 5 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-44-5']();
          // CFLAG:TARGET:345  = 6（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 6);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-44-6']();
          // CFLAG:TARGET:345  = 5（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(345) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-44-7']();
          // CFLAG:TARGET:345  = 4（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-44-8']();
          // CFLAG:TARGET:345  = 3（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 3);
        } else if (
          EraChara.get(target).cflag.get(345) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k10_com_kojo['com-44-9']();
          // CFLAG:TARGET:345  = 2（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(44) == 0) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-44-10']();
        // CFLAG:385  = 2（变量语义：CFLAG 族，385）
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-44-11']();
        // CFLAG:385  = 2（变量语义：CFLAG 族，385）
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-44-12']();
        // CFLAG:385  = 1（变量语义：CFLAG 族，385）
        EraChara.get(target).cflag.set(385, 1);
      }
      return 0;
    }
  }

  /** COM 45：口塞 */
  async com_45(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(45)) {
      if (EraChara.get(target).cflag.get(346) == 0) {
        await k10_com_kojo['com-45-1']();
        // CFLAG:TARGET:346  = 1（变量语义：CFLAG 族，TARGET:346）
        EraChara.get(target).cflag.set(346, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 8 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-45-2']();
          if (EraChara.get(target).tequip.get(43)) {
            await k10_com_kojo['com-45-3']({ TARGET: target_name });
          } else {
            await k10_com_kojo['com-45-4']({ TARGET: target_name });
          }
          // CFLAG:TARGET:346  = 9（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 9);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 7 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-45-5']();
          // CFLAG:TARGET:346  = 8（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 8);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(346) <= 6 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-45-6']();
          // CFLAG:TARGET:346  = 7（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 7);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 5 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-45-7']();
          // CFLAG:TARGET:346  = 6（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 6);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-45-8']();
          // CFLAG:TARGET:346  = 5（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(346) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-45-9']();
          // CFLAG:TARGET:346  = 4（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-45-10']();
          // CFLAG:TARGET:346  = 3（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 3);
        } else if (
          EraChara.get(target).cflag.get(346) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k10_com_kojo['com-45-11']();
          // CFLAG:TARGET:346  = 2（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(45) == 0) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(386) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-45-12']();
        // CFLAG:386  = 3（变量语义：CFLAG 族，386）
        EraChara.get(target).cflag.set(386, 3);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-45-13']();
        // CFLAG:386  = 2（变量语义：CFLAG 族，386）
        EraChara.get(target).cflag.set(386, 2);
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-45-14']();
        // CFLAG:386  = 1（变量语义：CFLAG 族，386）
        EraChara.get(target).cflag.set(386, 1);
      }
      return 0;
    }
  }

  /** COM 46：灌肠+肛塞 */
  async com_46(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(46)) {
      if (EraChara.get(target).cflag.get(347) == 0) {
        await k10_com_kojo['com-46-1']({ PLAYER: player_name });
        // CFLAG:TARGET:347  = 1（变量语义：CFLAG 族，TARGET:347）
        EraChara.get(target).cflag.set(347, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 6 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-46-2']({ TARGET: target_name });
          // CFLAG:347  = 7（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 7);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(347) <= 5 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-46-3']({ TARGET: target_name });
          // CFLAG:347  = 6（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 6);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-46-4']({ TARGET: target_name });
          // CFLAG:347  = 5（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(347) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-46-5']({ TARGET: target_name });
          // CFLAG:347  = 4（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-46-6']({ TARGET: target_name });
          // CFLAG:347  = 3（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 3);
        } else if (
          EraChara.get(target).cflag.get(347) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k10_com_kojo['com-46-7']({ TARGET: target_name });
          // CFLAG:347  = 2（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 2);
        }
        return 0;
      }
    }
  }

  /** COM 55：放置ＰＬＡＹ */
  async com_55(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(356) == 0) {
      await k10_com_kojo['com-55-1']({ TARGET: target_name });
      // CFLAG:356  = 1（变量语义：CFLAG 族，356）
      EraChara.get(target).cflag.set(356, 1);
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-55-2']({ TARGET: target_name });
        // CFLAG:356  = 6（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(356) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-55-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:356  = 5（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-55-4']({ TARGET: target_name });
        // CFLAG:356  = 4（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(356) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-55-5']({ TARGET: target_name });
        // CFLAG:356  = 3（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 3);
      } else if (
        EraChara.get(target).cflag.get(356) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-55-6']({ TARGET: target_name });
        // CFLAG:356  = 2（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 2);
      }
    }
    await era.print('');

    if (EraChara.get(target).tequip.get(11)) {
      await k10_com_kojo['com-55-7']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(13)) {
      await k10_com_kojo['com-55-8']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(19)) {
      await k10_com_kojo['com-55-9']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(14)) {
      await k10_com_kojo['com-55-10']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(15)) {
      await k10_com_kojo['com-55-11']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(16)) {
      await k10_com_kojo['com-55-12']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(17)) {
      await k10_com_kojo['com-55-13']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(43)) {
      await k10_com_kojo['com-55-14']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(44)) {
      await k10_com_kojo['com-55-15']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(46)) {
      await k10_com_kojo['com-55-16']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(49)) {
      await k10_com_kojo['com-55-17']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(53)) {
      await k10_com_kojo['com-55-18']({ TARGET: target_name });
    }
    return 0;
  }

  /** COM 56：交谈 */
  async com_56(rand) {
    const { rand_n, target, target_name, player_name, master_name } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(357) == 0) {
      if (EraChara.get(target).tequip.get(53) == 1) {
        await k10_com_kojo['com-56-1']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        if (
          EraChara.get(target).talent.get(89) ||
          EraChara.get(target).abl.get(17) >= 5
        ) {
          // 同一行输出：无后缀 PRINTFORM + SIF 的 PRINTFORM
          // + 收行的 PRINTFORML（#622）。SIF 条件提到语句外当条件、文本留在语句里
          const masturbation = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}将自己的本名、至今为止的性经验` +
              (masturbation ? `甚至自慰时想的什么` : '') +
              `都微笑地讲了出来……`,
          );
          await k10_com_kojo['com-56-2']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          await k10_com_kojo['com-56-3']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          await k10_com_kojo['com-56-4']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k10_com_kojo['com-56-5']({ TARGET: target_name });
        }
      } else {
        // 无后缀 PRINTFORM 前缀（和%SAVESTR:PLAYER%），与 IF 链首支的
        // 收行同属一行（#622）。各支自带收行，前缀在分支外取值
        const chat_prefix = `在和${player_name}`;
        // 快感装备（11/13/14/15/16/17 任一）→「带着快乐的语调」、
        // 痛苦装备（44/49）→「带着痛苦的语调」
        const equip_pleasure =
          EraChara.get(target).tequip.get(11) ||
          EraChara.get(target).tequip.get(13) ||
          EraChara.get(target).tequip.get(14) ||
          EraChara.get(target).tequip.get(15) ||
          EraChara.get(target).tequip.get(16) ||
          EraChara.get(target).tequip.get(17);
        const equip_pain =
          EraChara.get(target).tequip.get(44) ||
          EraChara.get(target).tequip.get(49);
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k10_com_kojo['com-56-6']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5) &&
          era_tflag.get(60)
        ) {
          await era.print(
            chat_prefix +
              `会话的过程中，${target_name}扭动着腰叫嚷着淫猥的话语。`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).abl.get(10) >= 5 ||
            EraChara.get(target).talent.get(85)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 同一行输出：无后缀 PRINTFORM + IF/ELSEIF 的
          // PRINT（互斥两支）+ 收行的 PRINTFORML（#622）
          await era.print(
            chat_prefix +
              `会话的过程中，${target_name}` +
              (equip_pleasure
                ? `带着快乐的语调`
                : equip_pain
                  ? `带着痛苦的语调`
                  : '') +
              `拼命地回应着。`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await era.print(
            chat_prefix + `会话的过程中，${target_name}交谈还算融洽的样子。`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          EraChara.get(target).abl.get(10) >= 3
        ) {
          await era.print(
            chat_prefix + `会话的过程中，${target_name}时不时会给出一些回应。`,
          );
        } else {
          await era.print(
            chat_prefix + `会话的过程中，${target_name}一副心不在焉的样子…`,
          );
        }
      }
      // CFLAG:357  = 1（变量语义：CFLAG 族，357）
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53) == 1) {
        await k10_com_kojo['com-56-7']({
          MASTER: master_name,
          TARGET: target_name,
        });
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k10_com_kojo['com-56-8']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5) &&
          era_tflag.get(60)
        ) {
          await k10_com_kojo['com-56-9']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          rand_n(3) == 0 &&
          (EraChara.get(target).talent.get(89) ||
            EraChara.get(target).abl.get(17) >= 5)
        ) {
          // 与初回同型（#622）
          const masturbation = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}将自己的本名、至今为止的性经验` +
              (masturbation ? `甚至手淫时想到的什么` : '') +
              `都微笑地讲了出来……`,
          );
          await k10_com_kojo['com-56-10']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          await k10_com_kojo['com-56-11']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          await k10_com_kojo['com-56-12']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k10_com_kojo['com-56-13']({ TARGET: target_name });
        }
      } else {
        // 与初回同型（#622）：无后缀 PRINTFORM 前缀与 IF 链首支的
        // 收行同属一行，各支自带收行、前缀在分支外取值
        const chat_prefix = `在和${master_name}`;
        // 快感装备→「带着快乐的语调」、痛苦装备→「带着痛苦的语调」
        const equip_pleasure =
          EraChara.get(target).tequip.get(11) ||
          EraChara.get(target).tequip.get(13) ||
          EraChara.get(target).tequip.get(14) ||
          EraChara.get(target).tequip.get(15) ||
          EraChara.get(target).tequip.get(16) ||
          EraChara.get(target).tequip.get(17);
        const equip_pain =
          EraChara.get(target).tequip.get(44) ||
          EraChara.get(target).tequip.get(49);
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k10_com_kojo['com-56-14']({
            MASTER: master_name,
            TARGET: target_name,
          });
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5) &&
          era_tflag.get(60)
        ) {
          await era.print(
            chat_prefix +
              `会话的过程中，${target_name}扭动着腰叫嚷着淫猥的话语。`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).abl.get(10) >= 5 ||
            EraChara.get(target).talent.get(85)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 与初回同型（#622）
          await era.print(
            chat_prefix +
              `会话的过程中，${target_name}` +
              (equip_pleasure
                ? `带着快乐的语调`
                : equip_pain
                  ? `带着痛苦的语调`
                  : '') +
              `拼命地回应着。`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await era.print(
            chat_prefix + `会话的过程中，${target_name}交谈还算融洽的样子。`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          EraChara.get(target).abl.get(10) >= 3
        ) {
          await era.print(
            chat_prefix + `会话的过程中，${target_name}时不时会给出一些回应。`,
          );
        } else {
          await era.print(
            chat_prefix + `会话的过程中，${target_name}一副心不在焉的样子…`,
          );
        }
      }
      return 0;
    }
  }

  /** COM 123：乳夹口交 */
  async com_123(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).talent.get(109)) {
      if (EraChara.get(target).cflag.get(360) == 0) {
        await k10_com_kojo['com-123-1']({ TARGET: target_name });
        // CFLAG:TARGET:360  = 1（变量语义：CFLAG 族，TARGET:360）
        EraChara.get(target).cflag.set(360, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(360) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-123-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:360  = 5（变量语义：CFLAG 族，360）
          EraChara.get(target).cflag.set(360, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(360) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-123-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:360  = 4（变量语义：CFLAG 族，360）
          EraChara.get(target).cflag.set(360, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(360) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k10_com_kojo['com-123-4']({ TARGET: target_name });
          // CFLAG:360  = 3（变量语义：CFLAG 族，360）
          EraChara.get(target).cflag.set(360, 3);
        } else if (
          EraChara.get(target).cflag.get(360) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k10_com_kojo['com-123-5']({ TARGET: target_name });
          // CFLAG:360  = 2（变量语义：CFLAG 族，360）
          EraChara.get(target).cflag.set(360, 2);
        }
        return 0;
      }
    }
  }

  /** COM 125：口交时自慰 */
  async com_125(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(361) == 0) {
      await k10_com_kojo['com-125-1']({ TARGET: target_name });
      // CFLAG:TARGET:361  = 1（变量语义：CFLAG 族，TARGET:361）
      EraChara.get(target).cflag.set(361, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(361) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-125-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:361  = 5（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(361) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-125-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:361  = 4（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(361) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-125-4']({ TARGET: target_name });
        // CFLAG:361  = 3（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 3);
      } else if (
        EraChara.get(target).cflag.get(361) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-125-5']({ TARGET: target_name });
        // CFLAG:361  = 2（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 2);
      }
      return 0;
    }
  }

  /** COM 126：手搓口交 */
  async com_126(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(362) == 0) {
      await k10_com_kojo['com-126-1']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:TARGET:362  = 1（变量语义：CFLAG 族，TARGET:362）
      EraChara.get(target).cflag.set(362, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(362) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (
          EraChara.get(target).cflag.get(331) == 7 &&
          era_flag.prevcom == 30
        ) {
          await k10_com_kojo['com-126-2']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:331  = 6（变量语义：CFLAG 族，331）
          EraChara.get(target).cflag.set(331, 6);
        } else {
          await k10_com_kojo['com-126-3']({ TARGET: target_name });
        }
        // CFLAG:362  = 5（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(362) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-126-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:362  = 4（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(362) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-126-5']({ TARGET: target_name });
        // CFLAG:362  = 3（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 3);
      } else if (
        EraChara.get(target).cflag.get(362) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-126-6']({ TARGET: target_name });
        // CFLAG:362  = 2（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 2);
      }
      return 0;
    }
  }

  /** COM 127：真空口交 */
  async com_127(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(363) == 0) {
      await k10_com_kojo['com-127-1']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:TARGET:363  = 1（变量语义：CFLAG 族，TARGET:363）
      EraChara.get(target).cflag.set(363, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-127-2']({ TARGET: target_name });
        // CFLAG:363  = 5（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-127-3']({ TARGET: target_name });
        // CFLAG:363  = 4（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-127-4']({ TARGET: target_name });
        // CFLAG:363  = 3（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-127-5']({ TARGET: target_name });
        // CFLAG:363  = 2（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 2);
      }
      return 0;
    }
  }

  /** COM 69：六九式 */
  async com_69(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(364) == 0) {
      await k10_com_kojo['com-69-1']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:TARGET:364  = 1（变量语义：CFLAG 族，TARGET:364）
      EraChara.get(target).cflag.set(364, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(364) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-69-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:364  = 5（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(364) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-69-3']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:364  = 4（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(364) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-69-4']({ TARGET: target_name });
        // CFLAG:364  = 3（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 3);
      } else if (
        EraChara.get(target).cflag.get(364) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-69-5']({ TARGET: target_name });
        // CFLAG:364  = 2（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 2);
      }
      return 0;
    }
  }

  /** COM 124：深喉 */
  async com_124(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(365) == 0) {
      await k10_com_kojo['com-124-1']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:TARGET:365  = 1（变量语义：CFLAG 族，TARGET:365）
      EraChara.get(target).cflag.set(365, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-124-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:365  = 5（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-124-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:365  = 4（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-124-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:365  = 3（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-124-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:365  = 2（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 2);
      }
      return 0;
    }
  }

  /** COM 80：强制口交 */
  async com_80(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(381) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k10_com_kojo['com-80-1']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k10_com_kojo['com-80-2']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else {
        await k10_com_kojo['com-80-3']();
      }
      // CFLAG:TARGET:381  = 1（变量语义：CFLAG 族，TARGET:381）
      EraChara.get(target).cflag.set(381, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(381) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-80-4']({ TARGET: target_name });
        // CFLAG:381  = 5（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(381) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-80-5']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:381  = 4（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(381) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k10_com_kojo['com-80-6']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:381  = 3（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 3);
      } else if (
        EraChara.get(target).cflag.get(381) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k10_com_kojo['com-80-7']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        // CFLAG:381  = 2（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 2);
      }
      return 0;
    }
  }

  /** COM 87：穿环 */
  async com_87(rand) {
    const { target, target_name } = bind_ctx(rand);
    const p = piercing_state.p; // 跨 CALL TRAIN_MESSAGE_B 存活的全局单字母变量 p（com87() 写入，见 piercing-state.js，K7 kojo-k7-heart.js 先例）

    if (EraChara.get(target).cflag.get(348) == 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k10_com_kojo['com-87-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(76) == 1) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k10_com_kojo['com-87-2']({ TARGET: target_name });

          if (p == 1) {
            await k10_com_kojo['com-87-3']({ TARGET: target_name });
          } else if (p == 2) {
            await k10_com_kojo['com-87-4']({ TARGET: target_name });
          } else if (p == 4) {
            await k10_com_kojo['com-87-5']({ TARGET: target_name });
          } else if (p == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k10_com_kojo['com-87-6']({ TARGET: target_name });
            } else {
              await era.print('');
            }
          } else if (p == 16) {
            await k10_com_kojo['com-87-7']({ TARGET: target_name });
          } else if (p == 32) {
            await k10_com_kojo['com-87-8']();
          } else if (p == 64) {
            await k10_com_kojo['com-87-9']({ TARGET: target_name });
          }
        } else {
          await k10_com_kojo['com-87-10']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k10_com_kojo['com-87-11']({ TARGET: target_name });

          if (p == 1) {
            await k10_com_kojo['com-87-12']({ TARGET: target_name });
          } else if (p == 2) {
            await k10_com_kojo['com-87-13']({ TARGET: target_name });
          } else if (p == 4) {
            await k10_com_kojo['com-87-14']({ TARGET: target_name });
          } else if (p == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k10_com_kojo['com-87-15']();
            } else {
              await era.print('');
            }
          } else if (p == 16) {
            await k10_com_kojo['com-87-16']({ TARGET: target_name });
          } else if (p == 32) {
            await k10_com_kojo['com-87-17']({ TARGET: target_name });
          } else if (p == 64) {
            await k10_com_kojo['com-87-18']();
          }
        } else {
          await k10_com_kojo['com-87-19']({ TARGET: target_name });
        }
      } else {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k10_com_kojo['com-87-20']({ TARGET: target_name });

          if (p == 1) {
            await k10_com_kojo['com-87-21']({ TARGET: target_name });
          } else if (p == 2) {
            await k10_com_kojo['com-87-22']();
          } else if (p == 4) {
            await k10_com_kojo['com-87-23']({ TARGET: target_name });
          } else if (p == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k10_com_kojo['com-87-24']({ TARGET: target_name });
            } else {
              await era.print('');
            }
          } else if (p == 16) {
            await k10_com_kojo['com-87-25']({ TARGET: target_name });
          } else if (p == 32) {
            await k10_com_kojo['com-87-26']({ TARGET: target_name });
          } else if (p == 64) {
            await k10_com_kojo['com-87-27']({ TARGET: target_name });
          }
        } else {
          await k10_com_kojo['com-87-28']({ TARGET: target_name });
        }
      }
      // CFLAG:TARGET:348  = 1（变量语义：CFLAG 族，TARGET:348）
      EraChara.get(target).cflag.set(348, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(348) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p == 1) {
            await k10_com_kojo['com-87-29']({ TARGET: target_name });
          } else if (p == 2) {
            await k10_com_kojo['com-87-30']({ TARGET: target_name });
          } else if (p == 4) {
            await k10_com_kojo['com-87-31']({ TARGET: target_name });
          } else if (p == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k10_com_kojo['com-87-32']({ TARGET: target_name });
            } else {
              await era.print('');
            }
          } else if (p == 16) {
            await k10_com_kojo['com-87-33']({ TARGET: target_name });
          } else if (p == 32) {
            await k10_com_kojo['com-87-34']();
          } else if (p == 64) {
            await k10_com_kojo['com-87-35']({ TARGET: target_name });
          }
        } else {
          await k10_com_kojo['com-87-36']({ TARGET: target_name });
        }
        // CFLAG:348  = 4（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(348) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p == 1) {
            await k10_com_kojo['com-87-37']({ TARGET: target_name });
          } else if (p == 2) {
            await k10_com_kojo['com-87-38']({ TARGET: target_name });
          } else if (p == 4) {
            await k10_com_kojo['com-87-39']({ TARGET: target_name });
          } else if (p == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k10_com_kojo['com-87-40']();
            } else {
              await era.print('');
            }
          } else if (p == 16) {
            await k10_com_kojo['com-87-41']({ TARGET: target_name });
          } else if (p == 32) {
            await k10_com_kojo['com-87-42']({ TARGET: target_name });
          } else if (p == 64) {
            await k10_com_kojo['com-87-43']();
          }
        } else {
          await k10_com_kojo['com-87-44']({ TARGET: target_name });
        }
        // CFLAG:348  = 3（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 3);
      } else if (
        EraChara.get(target).cflag.get(348) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p == 1) {
            await k10_com_kojo['com-87-45']({ TARGET: target_name });
          } else if (p == 2) {
            await k10_com_kojo['com-87-46']();
          } else if (p == 4) {
            await k10_com_kojo['com-87-47']({ TARGET: target_name });
          } else if (p == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k10_com_kojo['com-87-48']({ TARGET: target_name });
            } else {
              await era.print('');
            }
          } else if (p == 16) {
            await k10_com_kojo['com-87-49']({ TARGET: target_name });
          } else if (p == 32) {
            await k10_com_kojo['com-87-50']({ TARGET: target_name });
          } else if (p == 64) {
            await k10_com_kojo['com-87-51']({ TARGET: target_name });
          }
        } else {
          await k10_com_kojo['com-87-52']({ TARGET: target_name });
        }
        // CFLAG:348  = 2（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 2);
      }
    }
    return 0;
  }
}

/**
 * 兼容导出（#863）：口上测试直调本函数驱动头部检查与指令分支。
 * 与工厂入口同一条路径：基类模板方法 → header_checks → select_com。
 * 适配器不是口上本体——指令口上的接线由工厂的 run_select_com 完成。
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @returns {Promise<number>} 0（调用方不读）
 */
const kojo_message_com_10 = async (rand) =>
  new KojoK10(10).kojo_message_com(rand);

// 模块装载即登记口上类（#859 起这是本模块唯一的启动副作用：分发按键查工厂，
// 事件接线在 kojo-system.js 一处完成）。
register_kojo(10, KojoK10);

module.exports = {
  KojoK10,
  kojo_message_com_10,
  dog_kojo_10,
  colosseum_kojo_10,
};
