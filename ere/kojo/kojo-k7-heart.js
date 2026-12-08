/* eslint-disable no-irregular-whitespace, no-dupe-else-if */
/**
 * @file 金红桃口上 K7：EVENTTRAIN 主体 + 指令口上（issue #238；
 *       「口上存在标志」一档随 #859 删除——分发按 `get_kojo_num` 的编号查工厂）。
 *
 * == 简易助手口上（NO:ASSI 直判） ==
 *
 * 三名可对话助手按 NO:ASSI 直接判角色号（21 银黑桃 / 22 黑方片 /
 * 23 白梅花，白梅花另有 TALENT:ASSI:121 检查），各自 CFLAG:202/203/204
 * 三阶（初次 → 爱或淫乱单条 → 双线合流）。黑方片「二回目以降
 * （CFLAG:203==2 && FLAG:7==2）」分支结尾不写 return：emit 不消费事件
 * 处理器的普通返回值（只有 STATE 取值才算转场），与其余同构分支的
 * 显式 return 1 输出相同。
 *
 * == 文本内嵌三目与插值（转换时未识别，人工修复） ==
 *
 * 「TIME == 0 ? 今日 # 今夜」与「RAND:2 == 0 ? 菊花 # 小穴」
 * （另有一处整句三目）是旧引擎文本内嵌三目记号，按原样保留、运行时
 * 当文本输出。`{CFLAG:10}` 同款：FORM 字符串内的数值插值同样未转换。
 * TIME 取 era_flag.time（0=上午/1=下午，page-main-menu.js 先例）。
 *
 * == 口上子类（#856） ==
 *
 * 文件末尾的 KojoK7 是口上基类（`ere/kojo/kojo-base.js`）的子类：钩子各自转交
 * 本文件的口上本体，注册进工厂后由 `run_kojo` 取实例执行。台词本体没有搬家
 * （#891/#892 迁 .kojo 时整体替换），本票只把「K7 在哪个时机说话」收成一张清单。
 *
 * == 指令口上（#862） ==
 *
 * 指令口上不再是一个按 SELECTCOM 逐段 if 的巨型函数：每个指令一个
 * `com_<编号>` 方法，由工厂的 `run_select_com` 按训练指令枚举
 * （`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND`）反查；共用读取面由
 * `bind_ctx(rand)` 提供。模块导出的 `kojo_message_com_7` 是薄壳，走基类
 * 模板方法（头部检查 → 指令方法）。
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
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { piercing_state } = require('#/system/train/piercing-state');
const { PALAMLV } = require('#/data/palam-level-const');
const k7_event_train_kojo = require('#/kojo/kojo-k7-heart/event-train.kojo');
const k7_event_end_kojo = require('#/kojo/kojo-k7-heart/event-end.kojo');
const k7_palamcng_kojo = require('#/kojo/kojo-k7-heart/palamcng.kojo');
const k7_markcng_kojo = require('#/kojo/kojo-k7-heart/markcng.kojo');
const k7_self_kojo = require('#/kojo/kojo-k7-heart/self.kojo');
const k7_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k7-heart/dungeon-ryouzyoku.kojo');
const k7_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k7-heart/dungeon-ryouzyoku-after.kojo');
const k7_benki_kojo = require('#/kojo/kojo-k7-heart/benki.kojo');
const k7_dungeon_victory_kojo = require('#/kojo/kojo-k7-heart/dungeon-victory.kojo');
const k7_dungeon_attack_kojo = require('#/kojo/kojo-k7-heart/dungeon-attack.kojo');
const k7_colosseum_kojo = require('#/kojo/kojo-k7-heart/colosseum.kojo');
const k7_ntr_kojo = require('#/kojo/kojo-k7-heart/ntr.kojo');
const k7_execution_kojo = require('#/kojo/kojo-k7-heart/execution.kojo');
const k7_museum_kojo = require('#/kojo/kojo-k7-heart/museum.kojo');
const k7_banishment_kojo = require('#/kojo/kojo-k7-heart/banishment.kojo');
const k7_public_execution_kojo = require('#/kojo/kojo-k7-heart/public-execution.kojo');
const k7_enterenemy_kojo = require('#/kojo/kojo-k7-heart/enterenemy.kojo');
const k7_gohoubi_request_kojo = require('#/kojo/kojo-k7-heart/gohoubi-request.kojo');
const k7_gohoubi_after_kojo = require('#/kojo/kojo-k7-heart/gohoubi-after.kojo');
const k7_osioki_kojo = require('#/kojo/kojo-k7-heart/osioki.kojo');
const k7_com_kojo = require('#/kojo/kojo-k7-heart/com.kojo');

/** RAND:N 的默认随机源（本文件的 on() 事件处理器不经分发注入 rand） */
const rand_n = default_rand;
/** MASTER 恒为角色 0（K1 kojo-k1-confident.js 同款先例） */
const MASTER = 0;

/**
 * EVENTTRAIN NORMAL 档：调教开始时的口上。
 *
 * 检查：FLAG:7 <= 0 跳过、TALENT:167 != 1 跳过；此后按
 * CFLAG:201 状态机推进：初调教（0）→ 魔族化仅一次（<5 且未魔族化）→
 * NTR 再捕获（>=1 && CFLAG:650==1）→ 屈服刻印 Lv1/2/3（各一次）→
 * 淫乱（含魔族化分支）→ 爱慕（含魔族化分支）→ 崩坏 → 简易助手分支
 * （TALENT:MASTER:122==0 或 ASSI<0 或无名助手 → K7_KOJO2）。
 */
async function handle_train() {
  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const assi = era_flag.assi; // NO:ASSI（ere 角色 ID 直接对应）
  const assi_name = chara_name(assi); // %SAVESTR:ASSI%

  // 初調教時 CFLAG:201
  if (EraChara.get(target).cflag.get(201) == 0) {
    era.drawLine();
    // 魔族
    if (EraChara.get(target).talent.get(314) == 9) {
      await k7_event_train_kojo['event-train-1']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(201, 1);
      EraChara.get(target).cflag.set(370, 1); // 魔族スイッチ１
    } else {
      // 人間
      await k7_event_train_kojo['event-train-2']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      await era.print('');
      await k7_event_train_kojo['event-train-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    EraChara.get(target).cflag.set(201, 1);
    await era.print('');
    await k7_event_train_kojo['event-train-4']({ TARGET: target_name });
    return 1;
  } else if (
    // 魔族化（１回のみ）初回調教後魔族化、陥落前
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).cflag.get(370) == 0 &&
    EraChara.get(target).talent.get(314) == 9 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 0
  ) {
    await k7_event_train_kojo['event-train-5']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    EraChara.get(target).cflag.set(370, 2); // 魔族スイッチ２
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) >= 1 &&
    EraChara.get(target).cflag.get(650) == 1
  ) {
    // NTR再捕獲
    era.drawLine();
    if (EraChara.get(target).talent.get(85)) {
      // 爱慕
      await k7_event_train_kojo['event-train-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(650, 0); // NTRスイッチ解除
    } else if (EraChara.get(target).talent.get(76)) {
      // 淫乱
      await k7_event_train_kojo['event-train-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(650, 0); // NTRスイッチ解除
    } else {
      await k7_event_train_kojo['event-train-8']({ TARGET: target_name });
      EraChara.get(target).cflag.set(650, 0); // NTRスイッチ解除
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) == 1
  ) {
    // 屈服刻印Lv1
    era.drawLine();
    await k7_event_train_kojo['event-train-9']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) == 2
  ) {
    // 屈服刻印Lv2
    era.drawLine();
    await k7_event_train_kojo['event-train-10']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) == 3 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    // 屈服刻印Lv3
    era.drawLine();
    await k7_event_train_kojo['event-train-11']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 1 &&
    EraChara.get(target).talent.get(314) != 9
  ) {
    // 淫乱
    era.drawLine();
    await k7_event_train_kojo['event-train-12']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    const visit_count = EraChara.get(target).cflag.get(10); // CFLAG:TARGET:10 = 会面次数
    await era.printAndWait(
      `「又来了啊…像这样和我见面…嗯，已经${visit_count}次了呢」`,
    );
    await k7_event_train_kojo['event-train-13']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    if (EraChara.get(target).talent.get(0) == 1) {
      await era.printAndWait('');
      await k7_event_train_kojo['event-train-14']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) == 9 &&
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 1
  ) {
    // 淫乱+魔族化
    era.drawLine();
    if (EraChara.get(target).cflag.get(370) == 1) {
      // 調教前から魔族
      await k7_event_train_kojo['event-train-15']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) == 2) {
      // 初回調教後に魔族
      await k7_event_train_kojo['event-train-16']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else {
      // 陥落後に魔族
      await k7_event_train_kojo['event-train-17']({ TARGET: target_name });
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    }
  } else if (
    EraChara.get(target).cflag.get(201) < 7 &&
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).talent.get(314) != 9 &&
    EraChara.get(target).talent.get(76) == 0
  ) {
    // 爱慕（忠誠を誓うように、服従気味）
    era.drawLine();
    await k7_event_train_kojo['event-train-18']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    await era.printAndWait('');
    await k7_event_train_kojo['event-train-19']();
    if (EraChara.get(target).talent.get(0) == 1) {
      await k7_event_train_kojo['event-train-20']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k7_event_train_kojo['event-train-21']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    EraChara.get(target).cflag.set(201, 7);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) == 9 &&
    EraChara.get(target).cflag.get(201) < 8 &&
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).talent.get(76) == 0
  ) {
    // 爱慕+魔族化
    era.drawLine();
    if (EraChara.get(target).cflag.get(370) == 1) {
      // 調教前から魔族
      await k7_event_train_kojo['event-train-22']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) == 2) {
      // 調教後に魔族
      await k7_event_train_kojo['event-train-23']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else {
      // 陥落後に魔族
      await k7_event_train_kojo['event-train-24']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    }
  } else if (
    EraChara.get(target).talent.get(9) == 1 &&
    EraChara.get(target).cflag.get(201) < 9
  ) {
    // 崩坏
    era.drawLine();
    await k7_event_train_kojo['event-train-25']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 9);
    return 1;
  } else if (EraChara.get(target).talent.get(9) == 1) {
    // 崩坏してたら二回目以降へ飛ぶ
    return k7_kojo2(); // CALL K7_KOJO2
  } else if (assi < 0) {
    // 助手の有無をチェック（いない場合は二回目以降へ飛ぶ）
    return k7_kojo2(); // CALL K7_KOJO2
  } else if (EraChara.get(0).talent.get(122) == 0) {
    // 你が男じゃなかったら二回目以降（MASTER 恒角色 0）
    return k7_kojo2(); // CALL K7_KOJO2
  } else if (assi == 21) {
    // 助手银黑桃
    era.drawLine();
    if (EraChara.get(target).cflag.get(202) == 0) {
      // 初めて
      if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k7_event_train_kojo['event-train-26']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(202, 2);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k7_event_train_kojo['event-train-27']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(202, 2);
      } else {
        await k7_event_train_kojo['event-train-28']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(202, 1);
      }
      return 1;
    } else if (
      // 二回目以降（爱＆淫乱取得時，银黑桃→金红桃）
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
        await k7_event_train_kojo['event-train-29']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(202, 2);
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await k7_event_train_kojo['event-train-30']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(202, 2);
      }
      return 1;
    } else if (
      EraChara.get(target).cflag.get(202) == 2 &&
      era_flag.kojo_switch == 2
    ) {
      // 二回目以降
      if (EraChara.get(target).talent.get(85) == 1) {
        await k7_event_train_kojo['event-train-31']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await k7_event_train_kojo['event-train-32']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      }
      return 1;
    } else {
      await k7_event_train_kojo['event-train-33']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      return 1;
    }
  } else if (assi == 22) {
    // 助手黑方片
    era.drawLine();
    if (EraChara.get(target).cflag.get(203) == 0) {
      // 初めて
      if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k7_event_train_kojo['event-train-34']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(203, 2);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k7_event_train_kojo['event-train-35']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(203, 2);
      } else {
        await k7_event_train_kojo['event-train-36']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(203, 1);
      }
      return 1;
    } else if (
      // 二回目以降（爱＆淫乱取得時）
      (EraChara.get(target).cflag.get(203) == 1 &&
        era_flag.kojo_switch == 2 &&
        EraChara.get(target).talent.get(85) == 1) ||
      EraChara.get(target).talent.get(76) == 1
    ) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await k7_event_train_kojo['event-train-37']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(203, 2);
      } else if (EraChara.get(target).talent.get(76) == 1) {
        const time_word = era_flag.time === 0 ? '今日' : '今夜'; // TIME 三目
        await era.printAndWait(
          `「呼…${time_word}${assi_name}来和我一起玩3p吗？」`,
        );
        await k7_event_train_kojo['event-train-38']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(203, 2);
      }
      return 1;
    } else if (
      EraChara.get(target).cflag.get(203) == 2 &&
      era_flag.kojo_switch == 2
    ) {
      // 二回目以降（结尾不写 return：emit 不消费处理器返回值，见文件头）
      if (EraChara.get(target).talent.get(85) == 1) {
        const time_word = era_flag.time === 0 ? '今日' : '今夜'; // TIME 三目
        await era.printAndWait(
          `「哎呀、${time_word}是三个人一起享受吧${heart(1)}」`,
        );
        await k7_event_train_kojo['event-train-39']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await k7_event_train_kojo['event-train-40']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      }
    } else {
      await k7_event_train_kojo['event-train-41']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      return 1;
    }
  } else if (assi == 23) {
    // 助手白梅花
    if (EraChara.get(assi).talent.get(121) == 0) {
      return 0;
    }
    era.drawLine();
    if (EraChara.get(target).cflag.get(204) == 0) {
      // 初めて
      if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k7_event_train_kojo['event-train-42']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        const time_word = era_flag.time === 0 ? '今日' : '今夜'; // TIME 三目
        await era.printAndWait(
          `「${time_word}既然你被魔王大人疼爱着的话…嘛，也罢、没关系………」`,
        );
        await k7_event_train_kojo['event-train-43']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(204, 2);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k7_event_train_kojo['event-train-44']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(204, 2);
      } else {
        await k7_event_train_kojo['event-train-45']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(204, 1);
      }
      return 1;
    } else if (
      // 二回目以降（爱＆淫乱取得時）
      (EraChara.get(target).cflag.get(204) == 1 &&
        era_flag.kojo_switch == 2 &&
        EraChara.get(target).talent.get(85) == 1) ||
      EraChara.get(target).talent.get(76) == 1
    ) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await k7_event_train_kojo['event-train-46']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(204, 2);
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await k7_event_train_kojo['event-train-47']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(204, 2);
      }
      return 1;
    } else if (
      EraChara.get(target).cflag.get(204) == 2 &&
      era_flag.kojo_switch == 2
    ) {
      // 二回目以降
      if (EraChara.get(target).talent.get(85) == 1) {
        await k7_event_train_kojo['event-train-48']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await k7_event_train_kojo['event-train-49']({ ASSISTANT: assi_name });
        const pose_a = `${target_name}四肢都贴在地上，抬起屁股左右晃着祈求两人的肉棒。`;
        const pose_b = `${target_name}躺在地上分开大腿，用手指插进小穴和肛门狠狠的搅动着、引诱着${player_name}和${assi_name}。`;
        await era.printAndWait(`${rand_n(2) === 0 ? pose_a : pose_b}`); // （RAND:2 三目：整句二选一）
        const time_word = era_flag.time === 0 ? '今日' : '今夜'; // TIME 三目
        const hole_word = rand_n(2) === 0 ? '菊花' : '小穴'; // RAND:2 三目
        await era.printAndWait(
          `『啊魔王大人…${time_word}${target_name}队长的${hole_word}就让我侵犯吧♪』`,
        );
      }
      return 1;
    } else {
      await k7_event_train_kojo['event-train-50']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      return 1;
    }
  } else {
    // 口上のある助手が居ない場合は、通常の二回目以降の口上へ飛ぶ
    return k7_kojo2(); // CALL K7_KOJO2
  }
  return 0;
}

/**
 * k7_kojo2：调教开始口上的二回目以降（崩坏 / 反抗刻印Lv3 /
 * 屈服刻印Lv0-3 / 淫乱 / 爱慕，各含着衣分支 + 魔族/それ以外分支）。
 * 未省略角色位的 MARK:N / TALENT:N 一律按旧引擎 TARGET 简写展开（#232）。
 */
async function k7_kojo2() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const assi_name = chara_name(era_flag.assi); // %SAVESTR:ASSI%

  if (EraChara.get(target).talent.get(9) == 1 && era_flag.kojo_switch == 2) {
    // 崩坏
    era.drawLine();
    await k7_event_train_kojo['repeat-1']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) == 3 &&
    era_flag.kojo_switch == 2
  ) {
    // 反抗刻印Lv3
    era.drawLine();
    await k7_event_train_kojo['repeat-2']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    if (rand_n(3) == 1) {
      await k7_event_train_kojo['repeat-3']({ TARGET: target_name });
      if (era_flag.assi > 0) {
        await k7_event_train_kojo['repeat-4']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else {
        await k7_event_train_kojo['repeat-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 0 &&
    era_flag.kojo_switch == 2
  ) {
    // 屈服刻印Lv0
    era.drawLine();
    await k7_event_train_kojo['repeat-6']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 1 &&
    era_flag.kojo_switch == 2
  ) {
    // 屈服刻印Lv1
    era.drawLine();
    await k7_event_train_kojo['repeat-7']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 2 &&
    era_flag.kojo_switch == 2
  ) {
    // 屈服刻印Lv2
    era.drawLine();
    await k7_event_train_kojo['repeat-8']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    // 屈服刻印Lv3＋爱/淫乱無し
    EraChara.get(target).mark.get(2) == 3 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 0 &&
    era_flag.kojo_switch == 2
  ) {
    era.drawLine();
    await k7_event_train_kojo['repeat-9']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    // 同一行输出：无后缀 PRINTFORM 不换行，末行 PRINTW 才收行；
    // ELSEIF 两支是同一行的另两支。前缀提到语句外共用——各支自己的
    // 语句只列本支，前缀留在里面会多出一段不属于本支的插值记号（#621）
    const approach_front_639 = `${player_name}慢慢的靠近了${target_name}`;
    if (
      EraChara.get(target).talent.get(302) >= 1 &&
      EraChara.get(target).talent.get(302) <= 100
    ) {
      await k7_event_train_kojo['repeat-10']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else if (
      EraChara.get(target).talent.get(302) >= 101 &&
      EraChara.get(target).talent.get(302) <= 200
    ) {
      await era.printAndWait(approach_front_639 + `抓过她长顺的金发嗅着。`);
    } else if (EraChara.get(target).talent.get(302) >= 201) {
      await era.printAndWait(approach_front_639 + `抓过她的金色短发嗅着。`);
    }
    await k7_event_train_kojo['repeat-11']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) == 1 &&
    era_flag.kojo_switch == 2
  ) {
    // 淫乱
    era.drawLine();
    if (era_flag.clothing_system != 0) {
      // 服分岐優先（着衣設定無しの場合は進む）
      if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) == 1
      ) {
        // 普段着・スカートタイプ（模板未填写：此装束无台词，保持空输出）
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) == 101
      ) {
        // 普段着・ズボンタイプ（同上）
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) == 209
      ) {
        // メイド服
        await k7_event_train_kojo['repeat-12']({ TARGET: target_name });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) == 203
      ) {
        // 妓女のドレス
        await k7_event_train_kojo['repeat-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) == 254
      ) {
        // バニースーツ
        await k7_event_train_kojo['repeat-14']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        return 1;
      }
    }
    if (EraChara.get(target).talent.get(314) == 9) {
      // 魔族
      if (rand_n(3) == 0) {
        await k7_event_train_kojo['repeat-15']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) == 0) {
        await k7_event_train_kojo['repeat-16']({ TARGET: target_name });
      } else {
        await k7_event_train_kojo['repeat-17']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      // それ以外
      if (rand_n(3) == 0) {
        await k7_event_train_kojo['repeat-18']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) == 0) {
        await k7_event_train_kojo['repeat-19']({ TARGET: target_name });
      } else {
        await k7_event_train_kojo['repeat-20']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) == 1 &&
    era_flag.kojo_switch == 2
  ) {
    // 爱慕
    era.drawLine();
    if (era_flag.clothing_system != 0) {
      // 服分岐優先
      if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) == 1
      ) {
        // 普段着・スカートタイプ（模板未填写：此装束无台词，保持空输出）
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) == 101
      ) {
        // 普段着・ズボンタイプ（同上）
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) == 209
      ) {
        // メイド服
        await k7_event_train_kojo['repeat-21']({ TARGET: target_name });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) == 203
      ) {
        // 妓女のドレス
        await k7_event_train_kojo['repeat-22']({ TARGET: target_name });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) == 254
      ) {
        // バニースーツ
        const time_word = era_flag.time === 0 ? '今日' : '今夜'; // TIME 三目
        await era.printAndWait(
          `${target_name}穿着红色的兔女郎装${time_word}进行侍奉。`,
        );
        await k7_event_train_kojo['repeat-23']({ TARGET: target_name });
        return 1;
      }
    }
    if (EraChara.get(target).talent.get(314) == 9) {
      // 魔族
      if (rand_n(3) == 0) {
        const time_word2 = era_flag.time === 0 ? '今日' : '今宵'; // TIME 三目
        await era.printAndWait(
          `「啊…我的魔王大人、${time_word2}也和往常一样来了啊…」`,
        );
        await k7_event_train_kojo['repeat-24']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) == 0) {
        await k7_event_train_kojo['repeat-25']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k7_event_train_kojo['repeat-26']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      // それ以外
      if (rand_n(3) == 0) {
        const time_word2 = era_flag.time === 0 ? '今日' : '今宵'; // TIME 三目
        await era.printAndWait(
          `「啊…我的魔王大人、${time_word2}也和往常一样来了啊…」`,
        );
        await k7_event_train_kojo['repeat-27']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) == 0) {
        await k7_event_train_kojo['repeat-28']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k7_event_train_kojo['repeat-29']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    }
    return 1;
  }
  return 0;
}

/**
 * EVENTEND NORMAL 档：调教结束时的口上。
 *
 * 检查：FLAG:7 <= 0 跳过、TALENT:167 != 1
 * 跳过、BASE:0 <= 0（角色死亡）跳过。此后按崩坏 → 反抗刻印Lv3+爱无 →
 * 屈服刻印Lv1以下/Lv2/Lv3+爱无 → 淫乱/爱慕（各按体力 BASE:0 ≥/≤ 500
 * 分档）取首个命中。BASE:0 省略角色位按旧引擎 TARGET 简写展开。
 */
async function handle_end() {
  const target = era_flag.target;
  if (era_flag.kojo_switch <= 0) {
    return 0;
  }
  if (EraChara.get(target).base.get(0) <= 0) {
    // キャラ死亡時は口上をスキップ
    return 0;
  }

  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%

  if (EraChara.get(target).talent.get(9) == 1 && era_flag.kojo_switch == 2) {
    // 崩坏
    era.drawLine();
    await k7_event_end_kojo['event-end-1']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) == 3 &&
    EraChara.get(target).talent.get(76) == 0 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    // 反抗刻印Lv3+爱无
    era.drawLine();
    await k7_event_end_kojo['event-end-2']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    EraChara.get(target).talent.get(76) == 0 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    // 屈服刻印Lv1以下+爱无
    era.drawLine();
    await k7_event_end_kojo['event-end-3']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 2 &&
    EraChara.get(target).talent.get(76) == 0 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    // 屈服刻印Lv2+爱无
    era.drawLine();
    await k7_event_end_kojo['event-end-4']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 3 &&
    EraChara.get(target).talent.get(76) == 0 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    // 屈服刻印Lv3+爱无
    era.drawLine();
    await k7_event_end_kojo['event-end-5']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) == 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    // 淫乱(体力500以上)
    era.drawLine();
    await k7_event_end_kojo['event-end-6']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) == 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    // 淫乱(体力500未満)
    era.drawLine();
    await k7_event_end_kojo['event-end-7']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    // 爱慕(体力500以上)
    era.drawLine();
    await k7_event_end_kojo['event-end-8']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    // 爱慕(体力500未満)
    era.drawLine();
    await k7_event_end_kojo['event-end-9']({ TARGET: target_name });
    return 1;
  }
  return 0;
}

/**
 * 指令口上共用的读取面（#862）：各 com_<编号> 方法按需取用。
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
  const master_name = chara_name(MASTER); // %NAME:MASTER%
  const master = MASTER; // ABL:MASTER:12 等省略前缀写法的展开
  return { rand_n, target, target_name, player_name, master_name, master };
}

/**
 * dog_kojo_7：兽奸PLAY专用口上。
 *
 * 本函数的台词模板全部未填写（155 处 PRINTFORMW 均无文本，逐行核对
 * 确认），即金红桃这一角色没有兽奸专属台词——CFLAG:301-357 状态机
 * 照常推进，但每次调用只有空行 + 等待按键，无对话输出。空槽不补写
 * 台词，保持空输出。SELECTCOM 覆盖：0/1/5/6/9/21/27/30/31/34/37/43/56。
 *
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @returns {Promise<number>} 0
 */
async function dog_kojo_7(rand) {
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
        EraChara.get(target).talent.get(85) == 1 &&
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
 * kojo_message_palamcng_7：参数变动触发口上。
 *
 * 六道头部检查：ASSI&&ASSIPLAY / TEQUIP:45 / TFLAG:899 /
 * TALENT:9==1 / TEQUIP:89 / TEQUIP:90 / TEQUIP:55，与 KOJO_MESSAGE_COM_7
 * 头部同源但顺序与项数不同（源实测）。此后按 CFLAG:221-229 各初次达标
 * 逐段触发（润滑/欲情/耻情/恐怖/C绝顶/V绝顶/A绝顶/B绝顶/处女丧失），
 * P/A 为源局部变量（PALAM+UP 当量、UP:11+UP:12 当量），不是 ELSEIF 互斥
 * 链，逐段独立重新赋值。
 *
 * @returns {Promise<number>} 0
 */
async function kojo_message_palamcng_7() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const master = MASTER; // ABL:MASTER:12 等省略前缀写法的展开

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

  let P =
    (EraChara.get(target).param.get(3) || 0) +
    (EraChara.get(target).delta.get(3) || 0); // P = PALAM:3 + UP:3
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(221) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      if (era_flag.selectcom == 50) {
        await k7_palamcng_kojo['palamcng-1']();
      } else {
        await k7_palamcng_kojo['palamcng-2']();
      }
    } else {
      if (era_flag.selectcom == 50) {
        await k7_palamcng_kojo['palamcng-3']();
      } else {
        await k7_palamcng_kojo['palamcng-4']();
      }
    }
    // CFLAG:TARGET:221  = 1（变量语义：CFLAG 族，TARGET:221）
    EraChara.get(target).cflag.set(221, 1);
  }

  P =
    (EraChara.get(target).param.get(5) || 0) +
    (EraChara.get(target).delta.get(5) || 0); // P = PALAM:5 + UP:5
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(222) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      if (era_flag.selectcom == 51) {
        await k7_palamcng_kojo['palamcng-5']({ TARGET: target_name });
      } else {
        await k7_palamcng_kojo['palamcng-6']();
      }
    } else {
      if (era_flag.selectcom == 51) {
        await k7_palamcng_kojo['palamcng-7']({ TARGET: target_name });
      } else {
        await k7_palamcng_kojo['palamcng-8']();
      }
    }
    // CFLAG:222  = 1（变量语义：CFLAG 族，222）
    EraChara.get(target).cflag.set(222, 1);
  }

  P =
    (EraChara.get(target).param.get(8) || 0) +
    (EraChara.get(target).delta.get(8) || 0); // P = PALAM:8 + UP:8
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(223) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await k7_palamcng_kojo['palamcng-9']();
    } else {
      await k7_palamcng_kojo['palamcng-10']();
    }
    // CFLAG:223  = 1（变量语义：CFLAG 族，223）
    EraChara.get(target).cflag.set(223, 1);
  }

  P =
    (EraChara.get(target).param.get(10) || 0) +
    (EraChara.get(target).delta.get(10) || 0); // P = PALAM:10 + UP:10
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(224) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await k7_palamcng_kojo['palamcng-11']({ TARGET: target_name });
    } else {
      await k7_palamcng_kojo['palamcng-12']({ TARGET: target_name });
    }
    // CFLAG:224  = 1（变量语义：CFLAG 族，224）
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    EraChara.get(target).nowex.get(0) > 0 &&
    EraChara.get(target).cflag.get(225) == 0
  ) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await k7_palamcng_kojo['palamcng-13']({ TARGET: target_name });
    } else {
      await k7_palamcng_kojo['palamcng-14']({
        TARGET: target_name,
        PLAYER: player_name,
      });

      if (EraChara.get(master).abl.get(12) > 5) {
        await k7_palamcng_kojo['palamcng-15']({ TARGET: target_name });
      } else {
        await k7_palamcng_kojo['palamcng-16']({ TARGET: target_name });
      }
    }
    // CFLAG:225  = 1（变量语义：CFLAG 族，225）
    EraChara.get(target).cflag.set(225, 1);
  }

  if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) == 0
  ) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await k7_palamcng_kojo['palamcng-17']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else if (EraChara.get(target).talent.get(85) == 1) {
      await k7_palamcng_kojo['palamcng-18']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k7_palamcng_kojo['palamcng-19']({ TARGET: target_name });

      if (EraChara.get(master).abl.get(12) > 5) {
        await k7_palamcng_kojo['palamcng-20']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k7_palamcng_kojo['palamcng-21']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    }
    // CFLAG:TARGET:226  = 1（变量语义：CFLAG 族，TARGET:226）
    EraChara.get(target).cflag.set(226, 1);
  } else if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) == 1
  ) {
    if (EraChara.get(target).talent.get(75) == 1 && era_tflag.get(60) == 1) {
      await k7_palamcng_kojo['palamcng-22']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else if (
      EraChara.get(target).talent.get(76) == 1 &&
      era_tflag.get(60) == 1
    ) {
      await k7_palamcng_kojo['palamcng-23']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else if (
      EraChara.get(target).talent.get(85) == 1 &&
      era_tflag.get(60) == 1
    ) {
      await k7_palamcng_kojo['palamcng-24']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else if (era_tflag.get(60) == 1) {
      await k7_palamcng_kojo['palamcng-25']({
        TARGET: target_name,
        PLAYER: player_name,
      });

      if (EraChara.get(master).abl.get(12) > 5) {
        await k7_palamcng_kojo['palamcng-26']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k7_palamcng_kojo['palamcng-27']({ TARGET: target_name });
      }
    }
  }

  if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) == 0
  ) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await k7_palamcng_kojo['palamcng-28']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else if (EraChara.get(target).talent.get(85) == 1) {
      await k7_palamcng_kojo['palamcng-29']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k7_palamcng_kojo['palamcng-30']({
        TARGET: target_name,
        PLAYER: player_name,
      });

      if (EraChara.get(master).abl.get(12) > 5) {
        await k7_palamcng_kojo['palamcng-31']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k7_palamcng_kojo['palamcng-32']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    }
    // CFLAG:227  = 1（变量语义：CFLAG 族，227）
    EraChara.get(target).cflag.set(227, 1);
  } else if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) == 1
  ) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await k7_palamcng_kojo['palamcng-33']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) == 1) {
      await k7_palamcng_kojo['palamcng-34']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k7_palamcng_kojo['palamcng-35']({
        TARGET: target_name,
        PLAYER: player_name,
      });

      if (EraChara.get(master).abl.get(12) > 5) {
        await k7_palamcng_kojo['palamcng-36']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k7_palamcng_kojo['palamcng-37']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    }
  }

  if (
    EraChara.get(target).nowex.get(3) > 0 &&
    EraChara.get(target).cflag.get(228) == 0
  ) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await k7_palamcng_kojo['palamcng-38']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k7_palamcng_kojo['palamcng-39']({ TARGET: target_name });
    }
    // CFLAG:TARGET:228  = 1（变量语义：CFLAG 族，TARGET:228）
    EraChara.get(target).cflag.set(228, 1);
  }

  const A =
    (EraChara.get(target).delta.get(11) || 0) +
    (EraChara.get(target).delta.get(12) || 0); // A = UP:11 + UP:12
  if (era_tflag.get(3) == 1 && EraChara.get(target).cflag.get(229) == 0) {
    if (era_tflag.get(20) == 1) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (A < 500 || era_tflag.get(150) == 1)
      ) {
        await k7_palamcng_kojo['palamcng-40']();
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (A < 500 || era_tflag.get(150) == 1)
      ) {
        await k7_palamcng_kojo['palamcng-41']();
      } else {
        await k7_palamcng_kojo['palamcng-42']();
      }
    } else {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_palamcng_kojo['palamcng-43']();
        await k7_palamcng_kojo['palamcng-44']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_palamcng_kojo['palamcng-45']();
        await k7_palamcng_kojo['palamcng-46']({ TARGET: target_name });
      } else {
        await k7_palamcng_kojo['palamcng-47']();
        await k7_palamcng_kojo['palamcng-48']({ TARGET: target_name });
      }
    }
    // CFLAG:TARGET:229  = 1（变量语义：CFLAG 族，TARGET:229）
    EraChara.get(target).cflag.set(229, 1);
  }
}

/**
 * kojo_message_markcng_7：刻印变动触发口上。
 *
 * 六道头部检查：TEQUIP:45 / TFLAG:899 / TEQUIP:89 / TEQUIP:90 /
 * TALENT:9==1 / TEQUIP:55（ASSI&&ASSIPLAY 检查注释掉，未生效）。
 * 此后 CFLAG:297-300 各刻印 Lv3 初次达标时各触发一次（苦痛/快乐/屈服/
 * 反抗），均为独立 IF、非互斥链。
 *
 * @returns {Promise<number>} 0
 */
async function kojo_message_markcng_7() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%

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
      await k7_markcng_kojo['markcng-1']({ TARGET: target_name });
    } else {
      await k7_markcng_kojo['markcng-2']({ TARGET: target_name });
    }
    // CFLAG:297  = 1（变量语义：CFLAG 族，297）
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) == 3 && EraChara.get(target).cflag.get(298) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await k7_markcng_kojo['markcng-3']({ TARGET: target_name });
    } else {
      await k7_markcng_kojo['markcng-4']({ TARGET: target_name });
    }
    // CFLAG:298  = 1（变量语义：CFLAG 族，298）
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) == 3 && EraChara.get(target).cflag.get(299) == 0) {
    await k7_markcng_kojo['markcng-5']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    // CFLAG:299  = 1（变量语义：CFLAG 族，299）
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) == 3 && EraChara.get(target).cflag.get(300) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await k7_markcng_kojo['markcng-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k7_markcng_kojo['markcng-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    // CFLAG:300  = 1（变量语义：CFLAG 族，300）
    EraChara.get(target).cflag.set(300, 1);
  }
}

/**
 * self_kojo_k7：事件口上（EVENT_AFTERTRAIN 等处调用）。
 *
 * 无头部检查，直接按 TFLAG:13（自慰事件类别，TFLAG:13==1 崩坏对照支内嵌
 * Q 分支：0 默认/1 助手/2 野狗）、TFLAG:60（朝口交，随衣装 メイド服/
 * 妓女のドレス/バニースーツ 分岔）等触发条件分段处理，段间彼此独立
 * （非统一 ELSEIF 链）。CFLAG:262-296 覆盖百合PLAY/朝口交/调教后性交/
 * 夜袭/妊娠发觉/生产。
 *
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @param {number} [q] 自慰妄想对象（0 主人 / 1 助手 / 2 野狗）
 * @returns {Promise<number>} 0
 */
async function self_kojo_k7(ctx, rand) {
  const Q = ctx.q;
  const s = ctx.s; // TFLAG:13==4 支的 SIF s >= 3 需要（调教后加做次数，显式传参）
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const assi_name = chara_name(era_flag.assi); // %SAVESTR:ASSI%
  const master_name = chara_name(MASTER); // %CALLNAME:MASTER%
  const cstr2 = EraChara.get(target).cstr.get(2); // %CSTR:2%（孩子生父的自定义称呼，K3 先例）

  if (kojo_event.first_kiss_event == 1) {
    if (EraChara.get(target).talent.get(9) == 1) {
      await k7_self_kojo['self-1']({ TARGET: target_name });
    } else if (Q == 1) {
      await k7_self_kojo['self-2']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else if (Q == 2) {
      await k7_self_kojo['self-3']({ TARGET: target_name });
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_self_kojo['self-4']({ TARGET: target_name });
        // CFLAG:261  = 4（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_self_kojo['self-5']({ TARGET: target_name });
        // CFLAG:261  = 3（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_self_kojo['self-6']({ TARGET: target_name });
        // CFLAG:261  = 2（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_self_kojo['self-7']();
        // CFLAG:261  = 1（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 1);
      }
    }
  }

  if (kojo_event.first_kiss_event == 2) {
    if (EraChara.get(target).talent.get(9) == 1) {
      await k7_self_kojo['self-8']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 6（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 6);
    } else if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(262) < 5 || era_flag.kojo_switch == 2)
    ) {
      await k7_self_kojo['self-9']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 5（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 5);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(262) < 4 || era_flag.kojo_switch == 2)
    ) {
      await k7_self_kojo['self-10']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 4（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 4);
    } else if (
      EraChara.get(target).abl.get(33) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 3 || era_flag.kojo_switch == 2)
    ) {
      await k7_self_kojo['self-11']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 3（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 3);
    } else if (
      EraChara.get(target).abl.get(22) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 2 || era_flag.kojo_switch == 2)
    ) {
      await k7_self_kojo['self-12']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 2（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 2);
    } else if (
      EraChara.get(target).cflag.get(262) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await k7_self_kojo['self-13']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 1（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 1);
    }
  }

  if (kojo_event.first_kiss_event == 3) {
    if (EraChara.get(target).talent.get(9) == 1) {
      await k7_self_kojo['self-14']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(76) == 1 &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch == 2)
    ) {
      await k7_self_kojo['self-15']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:263  = 3（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch == 2)
    ) {
      await k7_self_kojo['self-16']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:263  = 3（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch == 2)
    ) {
      await k7_self_kojo['self-17']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:263  = 2（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await k7_self_kojo['self-18']({ TARGET: target_name });
      // CFLAG:263  = 1（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 1);
    }
  }

  if (kojo_event.first_kiss_event == 4) {
    if (
      EraChara.get(target).abl.get(2) >= 4 &&
      (EraChara.get(target).cflag.get(264) < 2 || era_flag.kojo_switch == 2)
    ) {
      await k7_self_kojo['self-19']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (s >= 3) {
        await era.printAndWait(
          `然后${target_name}的蜜壶里面因为被中出了${s}次都起泡沫了。`,
        );
      }
      await k7_self_kojo['self-20']({ TARGET: target_name });
      // CFLAG:264  = 2（变量语义：CFLAG 族，264）
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await k7_self_kojo['self-21']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      await era.printAndWait(
        `然后从${target_name}股间${s}回份的精液流了出来………`,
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
        await k7_self_kojo['self-22']({
          TARGET: target_name,
          MASTER: master_name,
        });
        // CFLAG:265  = 2（变量语义：CFLAG 族，265）
        EraChara.get(target).cflag.set(265, 2);
      } else {
        await k7_self_kojo['self-23']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      // CFLAG:265  = 1（变量语义：CFLAG 族，265）
      EraChara.get(target).cflag.set(265, 1);
    }
  }

  if (kojo_event.first_kiss_event == 6) {
    if (EraChara.get(target).talent.get(9) == 1) {
      await k7_self_kojo['self-24']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).mark.get(3) < 3
    ) {
      await k7_self_kojo['self-25']({
        TARGET: target_name,
        MASTER: master_name,
      });
      await era.printAndWait('');
      await k7_self_kojo['self-26']();
    } else if (EraChara.get(target).mark.get(3) == 3) {
      await k7_self_kojo['self-27']({
        TARGET: target_name,
        MASTER: master_name,
      });
    } else if (EraChara.get(target).talent.get(76)) {
      await k7_self_kojo['self-28']({ TARGET: target_name });
    } else {
      await k7_self_kojo['self-29']({ TARGET: target_name });
    }
    if (EraChara.get(target).talent.get(122) != 1) {
      await sell_maturo_k0(target, {
        rand,
        price: ctx.sale_price || undefined,
      }); // CALL SELL_MATURO_K0
    }
  }

  if (kojo_event.first_kiss_event == 11) {
    if (EraChara.get(target).cflag.get(271) == 0) {
      if (EraChara.get(target).talent.get(9) == 1) {
        await k7_self_kojo['self-30']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) == 1
      ) {
        await k7_self_kojo['self-31']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (
        EraChara.get(target).talent.get(76) &&
        EraChara.get(target).cflag.get(102) == 1
      ) {
        await k7_self_kojo['self-32']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).cflag.get(102) == 2) {
        await k7_self_kojo['self-33']({
          TARGET: target_name,
          MASTER: master_name,
          CSTR2: cstr2,
        });
      } else if (EraChara.get(target).cflag.get(102) == 3) {
        await k7_self_kojo['self-34']({
          TARGET: target_name,
          MASTER: master_name,
          CSTR2: cstr2,
        });
      } else if (
        EraChara.get(target).cflag.get(102) == 5 &&
        EraChara.get(target).talent.get(136) &&
        EraChara.get(target).cflag.get(1) != 9
      ) {
        await k7_self_kojo['self-35']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).cflag.get(102) == 7) {
        await k7_self_kojo['self-36']();
      } else {
        await k7_self_kojo['self-37']();
      }
      // CFLAG:271  = 1（变量语义：CFLAG 族，271）
      EraChara.get(target).cflag.set(271, 1);
    } else {
      if (EraChara.get(target).talent.get(9) == 1) {
        await k7_self_kojo['self-38']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) == 1
      ) {
        await k7_self_kojo['self-39']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (
        EraChara.get(target).talent.get(76) &&
        EraChara.get(target).cflag.get(102) == 1
      ) {
        await k7_self_kojo['self-40']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).cflag.get(102) == 2) {
        await k7_self_kojo['self-41']({
          TARGET: target_name,
          MASTER: master_name,
          CSTR2: cstr2,
        });
      } else if (EraChara.get(target).cflag.get(102) == 3) {
        await k7_self_kojo['self-42']({
          TARGET: target_name,
          MASTER: master_name,
          CSTR2: cstr2,
        });
      } else if (
        EraChara.get(target).cflag.get(102) == 5 &&
        EraChara.get(target).talent.get(136) &&
        EraChara.get(target).cflag.get(1) != 9
      ) {
        await k7_self_kojo['self-43']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).cflag.get(102) == 7) {
        await k7_self_kojo['self-44']();
      } else {
        await k7_self_kojo['self-45']();
      }
      // CFLAG:271  = 1（变量语义：CFLAG 族，271）
      EraChara.get(target).cflag.set(271, 1);
    }
  }

  if (kojo_event.first_kiss_event == 12) {
    if (EraChara.get(target).cflag.get(272) == 0) {
      if (EraChara.get(target).talent.get(9) == 1) {
        await k7_self_kojo['self-46']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) == 1
      ) {
        await k7_self_kojo['self-47']({ TARGET: target_name });
      } else {
        await k7_self_kojo['self-48']();
      }
      // CFLAG:272  = 1（变量语义：CFLAG 族，272）
      EraChara.get(target).cflag.set(272, 1);
    } else {
      if (EraChara.get(target).talent.get(9) == 1) {
        await k7_self_kojo['self-49']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) == 1
      ) {
        await k7_self_kojo['self-50']({ TARGET: target_name });
      } else {
        await k7_self_kojo['self-51']();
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
        await k7_self_kojo['self-52']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(154)) {
        await k7_self_kojo['self-53']({ TARGET: target_name });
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
      await k7_self_kojo['self-54']();
    }
    // CFLAG:274  = 1（变量语义：CFLAG 族，274）
    EraChara.get(target).cflag.set(274, 1);
  }

  if (kojo_event.first_kiss_event == 999) {
    if (EraChara.get(target).talent.get(85)) {
      await k7_self_kojo['self-55']();
    } else {
      await k7_self_kojo['self-56']();
    }
  }

  if (kojo_event.first_kiss_event == 998) {
    if (EraChara.get(target).talent.get(85)) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  // TFLAG:13 = 0（跨域写走 kojo_event.first_kiss_event，utils/self-kojo-event.js）
  kojo_event.first_kiss_event = 0;

  return 0;
}

/**
 * dungeon_ryouzyoku_k7：迷宫败北凌辱口上（列首触发）。
 * @returns {Promise<number>} 0
 */
async function dungeon_ryouzyoku_k7() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%

  if (EraChara.get(target).talent.get(0) == 1) {
    await k7_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1']({
      TARGET: target_name,
    });
  } else {
    await k7_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']({
      TARGET: target_name,
    });
  }

  return 0;
}

/**
 * dungeon_ryouzyoku_after_k7：迷宫凌辱结束后口上。
 * @returns {Promise<number>} 0
 */
async function dungeon_ryouzyoku_after_k7() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%

  if (EraChara.get(target).talent.get(0) == 1) {
    await k7_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']();
    // 同一行输出：无后缀 PRINT 不换行，末行 PRINTFORMW 才
    // 收行。EXP:1 不满档时「作为代替」悬空留给下一句 PRINT，
    // 自成一行——两支都只输出一次，把 else 支写在前面是为了让合成
    // 语句留在后面（普查按组内最后覆盖的那条语句判定，#621）
    const anal_exp_8003 = EraChara.get(target).exp.get(1) > 20;
    if (!anal_exp_8003) {
      await k7_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']();
    } else {
      await k7_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await era.printAndWait('');
      await k7_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await era.printAndWait('');
      await k7_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']({
        TARGET: target_name,
      });
    }
  } else {
    await k7_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']({
      TARGET: target_name,
    });

    if (EraChara.get(target).exp.get(0) > 20) {
      await k7_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k7_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await era.printAndWait('');
      await k7_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await era.printAndWait('');
      await k7_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-10']({
        TARGET: target_name,
      });
    }
  }

  return 0;
}

/**
 * benki_koujo_k7：肉便器口上。角色即 A（benki_koujo_family 分派前置
 * `TARGET = A`，抵达时 era_flag.target 已是该角色，同 K1 的
 * `const a = target` 别名同款先例）。FLAG:62（本项目
 * era_flag.benki_behavior）0-5 六档，各自 淫乱/爱慕/侍奉精神Lv5+/それ以外
 * 四支。
 * @returns {Promise<number>} 0
 */
async function benki_koujo_k7() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%

  if (era_flag.benki_behavior == 0) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await k7_benki_kojo['benki-1']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k7_benki_kojo['benki-2']();
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k7_benki_kojo['benki-3']();
    } else {
      await k7_benki_kojo['benki-4']();
    }
  } else if (era_flag.benki_behavior == 1) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await k7_benki_kojo['benki-5']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k7_benki_kojo['benki-6']({ TARGET: target_name });
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k7_benki_kojo['benki-7']();
    } else {
      await k7_benki_kojo['benki-8']();
    }
  } else if (era_flag.benki_behavior == 2) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await k7_benki_kojo['benki-9']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k7_benki_kojo['benki-10']();
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k7_benki_kojo['benki-11']();
    } else {
      await k7_benki_kojo['benki-12']();
    }
  } else if (era_flag.benki_behavior == 3) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await k7_benki_kojo['benki-13']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k7_benki_kojo['benki-14']();
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k7_benki_kojo['benki-15']();
    } else {
      await k7_benki_kojo['benki-16']();
    }
  } else if (era_flag.benki_behavior == 4) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await k7_benki_kojo['benki-17']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85)) {
      await k7_benki_kojo['benki-18']();
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k7_benki_kojo['benki-19']();
    } else {
      await k7_benki_kojo['benki-20']();
    }
  } else if (era_flag.benki_behavior == 5) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await k7_benki_kojo['benki-21']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k7_benki_kojo['benki-22']();
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k7_benki_kojo['benki-23']();
    } else {
      await k7_benki_kojo['benki-24']();
    }
  }

  return 0;
}

/**
 * dungeon_victory_k7：迷宫战斗胜利口上。
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @returns {Promise<number>} 0
 */
async function dungeon_victory_k7(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = ctx.target;
  const a = target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%

  if (rand_n(3) == 0) {
    await k7_dungeon_victory_kojo['dungeon-victory-1']();
  } else if (rand_n(2) == 0) {
    await k7_dungeon_victory_kojo['dungeon-victory-2']();
  } else {
    await k7_dungeon_victory_kojo['dungeon-victory-3']();
  }

  if (
    (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) < 50 ||
    (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
  ) {
    await k7_dungeon_victory_kojo['dungeon-victory-4']({ TARGET: target_name });
  } else {
    await k7_dungeon_victory_kojo['dungeon-victory-5']();
  }

  return 0;
}

/**
 * dungeon_attack_k7：迷宫战斗攻击口上。CFLAG:1==2（状态）
 * 与其余分两档，各自随机三选一。
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @returns {Promise<number>} 0
 */
async function dungeon_attack_k7(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = ctx.target;

  if (EraChara.get(target).cflag.get(1) == 2) {
    if (rand_n(3) == 0) {
      await k7_dungeon_attack_kojo['dungeon-attack-1']();
    } else if (rand_n(2) == 0) {
      await k7_dungeon_attack_kojo['dungeon-attack-2']();
    } else {
      await k7_dungeon_attack_kojo['dungeon-attack-3']();
    }
  } else {
    if (rand_n(3) == 0) {
      await k7_dungeon_attack_kojo['dungeon-attack-4']();
    } else if (rand_n(2) == 0) {
      await k7_dungeon_attack_kojo['dungeon-attack-5']();
    } else {
      await k7_dungeon_attack_kojo['dungeon-attack-6']();
    }
  }

  return 0;
}

/**
 * colosseum_kojo_7：死斗场专用口上（TEQUIP:55 时由
 * kojo_message_com_7 头部检查岔入）。SELECTCOM 覆盖：55/56/31/5/21/27/51。
 * `ITEM:PBAND` 里的 PBAND 是内建非角色变量
 * （默认 4），开局脚本赋值 4 且未再改写，恒等于 `ITEM:4`（4 号假阳具；同
 * system/train/com-hardcore.js 的 `const PBAND = 4` 先例），故按 `item:4`
 * 直译，非字符串具名寻址。
 * @returns {Promise<number>} 0
 */
async function colosseum_kojo_7() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const assi = era_flag.assi;
  const assi_name = chara_name(assi); // %SAVESTR:ASSI%

  if (era_flag.selectcom == 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await k7_colosseum_kojo['colosseum-1']({ TARGET: target_name });
    } else {
      await k7_colosseum_kojo['colosseum-2']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom == 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k7_colosseum_kojo['colosseum-3']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else {
        await k7_colosseum_kojo['colosseum-4']({ TARGET: target_name });
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k7_colosseum_kojo['colosseum-5']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else {
        await k7_colosseum_kojo['colosseum-6']({ TARGET: target_name });
      }
    }
    return 0;
  }

  if (era_flag.selectcom == 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k7_colosseum_kojo['colosseum-7']();
      // 同一行输出：两条无后缀 PRINT 连续不换行，末行
      // PRINTFORMW 才收行；两条 SIF 的条件提到语句外取值，片段文本留在
      // 输出语句里（#621）
      const assi_has_penis_8255 =
        EraChara.get(assi).talent.get(121) == 1 ||
        EraChara.get(assi).talent.get(122) == 1;
      const assi_dildo_8257 = !assi_has_penis_8255 && era_item.dildo.count == 1;
      await era.printAndWait(
        `${assi_name}因为` +
          (assi_has_penis_8255 ? `肉棒` : '') +
          (assi_dildo_8257 ? `假阴茎` : '') +
          `被${target_name}舔着而露出了心旷神怡的额表情……`,
      );
    } else {
      await k7_colosseum_kojo['colosseum-8']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom == 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k7_colosseum_kojo['colosseum-9']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else {
      await k7_colosseum_kojo['colosseum-10']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom == 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k7_colosseum_kojo['colosseum-11']();
      // 同型（两档助手性器；#621）
      const assi_has_penis_8290 =
        EraChara.get(assi).talent.get(121) == 1 ||
        EraChara.get(assi).talent.get(122) == 1;
      const assi_dildo_8292 = !assi_has_penis_8290 && era_item.dildo.count == 1;
      await era.printAndWait(
        `${assi_name}一边听着${target_name}的悲鸣一边用` +
          (assi_has_penis_8290 ? `肉棒` : '') +
          (assi_dildo_8292 ? `假阴茎` : '') +
          `继续毫不留情的蹂躏着${target_name}的小穴。`,
      );
      await k7_colosseum_kojo['colosseum-12']({ TARGET: target_name });
    } else if (era_tflag.get(400) == 206) {
      await k7_colosseum_kojo['colosseum-13']({ TARGET: target_name });
    } else {
      await k7_colosseum_kojo['colosseum-14']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom == 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k7_colosseum_kojo['colosseum-15']();
      // 同型（两档助手性器；#621）
      const assi_has_penis_8317 =
        EraChara.get(assi).talent.get(121) == 1 ||
        EraChara.get(assi).talent.get(122) == 1;
      const assi_dildo_8319 = !assi_has_penis_8317 && era_item.dildo.count == 1;
      await era.printAndWait(
        `${assi_name}一边听着${target_name}的悲鸣一边用` +
          (assi_has_penis_8317 ? `肉棒` : '') +
          (assi_dildo_8319 ? `假阴茎` : '') +
          `继续毫不留情的蹂躏着${target_name}的小穴。`,
      );
      await k7_colosseum_kojo['colosseum-16']({ TARGET: target_name });
    } else if (era_tflag.get(400) == 206) {
      await k7_colosseum_kojo['colosseum-17']({ TARGET: target_name });
    } else {
      await k7_colosseum_kojo['colosseum-18']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom == 51) {
    await k7_colosseum_kojo['colosseum-19']();
    return 0;
  }

  return 0;
}

/**
 * ntr_koujo_k7：狂王 NTR 口上。CFLAG:650 首次触发标记
 * （首触发标记，与后续分支互不排斥）之后按 P（分派方式编号，1-7 常规
 * + 20 生产专场）取一支，CFLAG:651-657 各自记录首次触发。
 *
 * @param {(n: number) => number} [rand] RAND:N 的随机源（未使用，随调用
 *   约定保留）
 * @param {number} P NTR 分派方式编号
 * @returns {Promise<number>} 0
 */
async function ntr_koujo_k7(rand, P) {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%

  if (EraChara.get(target).cflag.get(650) == 0) {
    // CFLAG:650  = 1（变量语义：CFLAG 族，650）
    EraChara.get(target).cflag.set(650, 1);
  }

  if (P == 1) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k7_ntr_kojo['ntr-1']({ TARGET: target_name });
      // 同一行输出：两条互斥的无后缀 PRINT（狂王的巨根 /
      // 特大号按摩棒）与 PRINTFORMW 收行段同属一行；FLAG:500
      // 的条件提到语句外取值（#621）
      const king_penis_8361 = era_flag.crazylord_gender == 1;
      await era.printAndWait(
        (king_penis_8361 ? `然后、狂王的巨根` : `然后、特大号按摩棒`) +
          `慢慢的插进了${target_name}的秘裂。在镜头里能看见${target_name}的蜜壶被深深的贯穿了。`,
      );
      await k7_ntr_kojo['ntr-2']({ TARGET: target_name });
    } else {
      await k7_ntr_kojo['ntr-3']({ TARGET: target_name });
      // 同型（两条互斥的性器名 + 收行；#621）
      const king_penis_8374 = era_flag.crazylord_gender == 1;
      await era.printAndWait(
        (king_penis_8374 ? `狂王的巨根` : `特大号按摩棒`) +
          `深深的插入了${target_name}的蜜壶、破瓜之血顺着大腿流了下来………`,
      );
    }
    // CFLAG:651  = 1（变量语义：CFLAG 族，651）
    EraChara.get(target).cflag.set(651, 1);
  } else if (P == 2) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k7_ntr_kojo['ntr-4']();

      if (EraChara.get(target).abl.get(3) >= 3) {
        // 同型（无后缀 PRINT 连写，末行 PRINTFORMW 收行）
        const king_penis_8389 = era_flag.crazylord_gender == 1;
        await era.printAndWait(
          `${target_name}被开发了的肛门轻易地吞下了` +
            (king_penis_8389 ? `狂王的巨根` : `特大号按摩棒`) +
            `、${target_name}开始发出了呻吟声。`,
        );
        await k7_ntr_kojo['ntr-5']({ TARGET: target_name });
      } else {
        // 同型（PRINTFORMW 收行）
        const king_penis_8399 = era_flag.crazylord_gender == 1;
        await era.printAndWait(
          `${target_name}的肛门吞下了` +
            (king_penis_8399 ? `狂王的巨根` : `特大号按摩棒`) +
            `、${target_name}因为强烈的苦痛而悲鸣着。`,
        );
        await k7_ntr_kojo['ntr-6']({ TARGET: target_name });
      }
    } else {
      await k7_ntr_kojo['ntr-7']();
      // 同型（PRINTFORMW 收行）
      const king_penis_8410 = era_flag.crazylord_gender == 1;
      await era.printAndWait(
        (king_penis_8410 ? `狂王的巨根` : `特大号按摩棒`) +
          `插进了${target_name}的肛门、${target_name}发出娇喘取悦着狂王………`,
      );
    }
    // CFLAG:652  = 1（变量语义：CFLAG 族，652）
    EraChara.get(target).cflag.set(652, 1);
  } else if (P == 3) {
    if (EraChara.get(target).talent.get(136)) {
      await k7_ntr_kojo['ntr-8']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k7_ntr_kojo['ntr-9']({ TARGET: target_name });
    } else {
      await k7_ntr_kojo['ntr-10']();
    }
    // CFLAG:653  = 1（变量语义：CFLAG 族，653）
    EraChara.get(target).cflag.set(653, 1);
  } else if (P == 4) {
    if (EraChara.get(target).talent.get(75) == 1) {
      await k7_ntr_kojo['ntr-11']();
      // 同一行输出：无后缀 PRINT 连写，末行
      // PRINTFORMW 收行（#621）
      const king_penis_8438 = era_flag.crazylord_gender == 1;
      await era.printAndWait(
        `虽然因为完全变成性爱狂的${target_name}而困惑着，但还是用` +
          (king_penis_8438 ? `他的巨根` : `特大号按摩棒`) +
          `不停地侵犯着${target_name}的蜜壶。然后随着抽送${target_name}发出着野兽一样的呻吟声。`,
      );
      await k7_ntr_kojo['ntr-12']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k7_ntr_kojo['ntr-13']();
      // 同型（PRINTFORMW 收行）
      const king_penis_8449 = era_flag.crazylord_gender == 1;
      await era.printAndWait(
        (king_penis_8449 ? `狂王的巨根` : `特大号按摩棒`) +
          `不停的侵犯着${target_name}的蜜壶、${target_name}发出了甜美的呻吟。`,
      );
      await k7_ntr_kojo['ntr-14']({ TARGET: target_name });
    } else {
      await k7_ntr_kojo['ntr-15']();
      // 同型（PRINTFORMW 收行）
      const king_penis_8459 = era_flag.crazylord_gender == 1;
      await era.printAndWait(
        (king_penis_8459 ? `狂王的巨根` : `特大号按摩棒`) +
          `不停地侵犯着${target_name}的蜜穴、${target_name}呻吟着。`,
      );
      await k7_ntr_kojo['ntr-16']({ TARGET: target_name });
    }
    // CFLAG:654  = 1（变量语义：CFLAG 族，654）
    EraChara.get(target).cflag.set(654, 1);
  } else if (P == 5) {
    if (EraChara.get(target).talent.get(75) == 1) {
      await k7_ntr_kojo['ntr-17']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k7_ntr_kojo['ntr-18']({ TARGET: target_name });
    } else {
      await k7_ntr_kojo['ntr-19']({ TARGET: target_name });
    }
    // CFLAG:655  = 1（变量语义：CFLAG 族，655）
    EraChara.get(target).cflag.set(655, 1);
  } else if (P == 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k7_ntr_kojo['ntr-20']({ TARGET: target_name });
    } else {
      await k7_ntr_kojo['ntr-21']({ TARGET: target_name });
    }
    // CFLAG:656  = 1（变量语义：CFLAG 族，656）
    EraChara.get(target).cflag.set(656, 1);
  } else if (P == 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k7_ntr_kojo['ntr-22']({ TARGET: target_name });
    } else {
      await k7_ntr_kojo['ntr-23']({ TARGET: target_name });
    }
    // CFLAG:657  = 1（变量语义：CFLAG 族，657）
    EraChara.get(target).cflag.set(657, 1);
  } else if (P == 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      if (EraChara.get(target).cflag.get(102) == 1) {
        await k7_ntr_kojo['ntr-24']({ TARGET: target_name });
      } else {
        await k7_ntr_kojo['ntr-25']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      await k7_ntr_kojo['ntr-26']({ TARGET: target_name, PLAYER: player_name });
    }
  }

  return 0;
}

/**
 * exucution_koujo_k7：处刑口上。处分方式编号四档，均无头部检查。
 * @returns {Promise<number>} 0（源无显式 RETURN，隐式落空）
 */
async function exucution_koujo_k7(event_no) {
  if (event_no == 4) {
    await k7_execution_kojo['execution-1']();
  } else if (event_no == 5) {
    await k7_execution_kojo['execution-2']();
  } else if (event_no == 6) {
    await k7_execution_kojo['execution-3']();
  } else if (event_no == 7) {
    await era.printAndWait('');
  }
  return 0;
}

/**
 * museum_koujo_k7：博物馆展示口上。展品编号分档。
 * 档位 2（蝋人形化）无台词（模板未填写），不设分支；3-9 档同为空槽，
 * 仅输出空行。
 * @returns {Promise<number>} 0
 */
async function museum_koujo_k7(event_no) {
  if (event_no == 0) {
    await k7_museum_kojo['museum-1']();
  } else if (event_no == 1) {
    await k7_museum_kojo['museum-2']();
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
  return 0;
}

/**
 * banishment_koujo_k7：流放口上。处分号五档。
 * @returns {Promise<number>} 0
 */
async function banishment_koujo_k7(event_no) {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%

  if (event_no == 0) {
    await k7_banishment_kojo['banishment-1']({ TARGET: target_name });
  } else if (event_no == 1) {
    await era.printAndWait('');
  } else if (event_no == 2) {
    await era.printAndWait('');
  } else if (event_no == 3) {
    await era.printAndWait('');
  } else if (event_no == 4) {
    await era.printAndWait('');
  }
  return 0;
}

/**
 * public_exucution_koujo_k7：公开处刑口上。处分号三档。
 * @returns {Promise<number>} 0
 */
async function public_exucution_koujo_k7(event_no) {
  if (event_no == 0) {
    await k7_public_execution_kojo['public-execution-1']();
  } else if (event_no == 1) {
    await k7_public_execution_kojo['public-execution-2']();
  } else if (event_no == 2) {
    await era.printAndWait('');
  }
  return 0;
}

/**
 * grotesque_koujo_k7：猎奇口上。处分方式七档，全空。
 * @returns {Promise<number>} 0
 */
async function grotesque_koujo_k7(event_no) {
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
  return 0;
}

/**
 * enterenemy_koujo_k7：来袭口上。角色即 A（同 benki_koujo_k7
 * 的 `TARGET = A` 先例）。
 * @returns {Promise<number>} 0
 */
async function enterenemy_koujo_k7(ctx) {
  const target = ctx.target;
  const a = target;

  if (EraChara.get(a).talent.get(76) == 1) {
    await k7_enterenemy_kojo['enterenemy-1']();
  } else if (EraChara.get(a).talent.get(85) == 1) {
    await k7_enterenemy_kojo['enterenemy-2']();
  } else {
    await k7_enterenemy_kojo['enterenemy-3']();
  }
}

/**
 * gohoubi_request_koujo_k7：迎击奖励请求口上。角色即 A，
 * 由 gohoubi_request_koujo_family 分派时以 `cid` 注入（K1
 * gohoubi_request_koujo_k1(cid) 同款先例）。CFLAG:A:504 十档，无头部检查。
 * @param {number} cid 请求奖励的角色 ID（单字母全局变量 A）
 * @returns {Promise<number>} undefined（无 RETURN，调用方 whenMissing 缺省处理）
 */
async function gohoubi_request_koujo_k7(cid) {
  const cid_name = chara_name(cid); // %SAVESTR:A%

  if (EraChara.get(cid).cflag.get(504) == 0) {
    await k7_gohoubi_request_kojo['gohoubi-request-1']();
  } else if (
    EraChara.get(cid).cflag.get(504) == 1 ||
    EraChara.get(cid).cflag.get(504) == 2 ||
    EraChara.get(cid).cflag.get(504) == 3
  ) {
    // 同一行输出：三条无后缀 PRINT 互斥
    //（犬/豚/马），PRINTFORMW 收行；档位条件提到语句外取值（#621）
    const beast_kind_8680 = EraChara.get(cid).cflag.get(504);
    await era.printAndWait(
      `「奖励？　我想尝试和` +
        (beast_kind_8680 == 1 ? `犬` : beast_kind_8680 == 2 ? `豚` : `马`) +
        `性交看看」`,
    );
    await era.printAndWait(`${cid_name}要求了兽奸的奖励`);
  } else if (EraChara.get(cid).cflag.get(504) == 4) {
    await k7_gohoubi_request_kojo['gohoubi-request-2']();
  } else if (EraChara.get(cid).cflag.get(504) == 5) {
    await k7_gohoubi_request_kojo['gohoubi-request-3']();
  } else if (EraChara.get(cid).cflag.get(504) == 6) {
    await k7_gohoubi_request_kojo['gohoubi-request-4']();
    await era.printAndWait(`${cid_name}要求你的精液做报酬`);
  } else if (EraChara.get(cid).cflag.get(504) == 7) {
    await k7_gohoubi_request_kojo['gohoubi-request-5']();
    await era.printAndWait(`${cid_name}要求了乱交的报酬`);
  } else if (EraChara.get(cid).cflag.get(504) == 8) {
    await k7_gohoubi_request_kojo['gohoubi-request-6']();
    await era.printAndWait(`${cid_name}要求了尿液做报酬`);
  } else if (EraChara.get(cid).cflag.get(504) == 9) {
    await k7_gohoubi_request_kojo['gohoubi-request-7']();
    await era.printAndWait(`${cid_name}要求了童贞狩猎作为奖励`);
  }
}

/**
 * gohoubi_after_koujo_k7：迎击奖励结算后口上。
 * **TFLAG:18 改经 choice 参数传递**（kojo-dungeon-after.js 头注结论，
 * TFLAG:18 在调教外是本链专用的奖惩选择序号，ere 侧无该写入通道）。
 * choice 0=放置PLAY/1=勲章授与/2=按 CFLAG:A:504 十档分岔。
 * @param {number} cid 角色 ID（单字母全局 A）
 * @param {number} choice 奖赏选择序号（TFLAG:18）
 * @returns {Promise<number>} undefined（源无 RETURN）
 */
async function gohoubi_after_koujo_k7(cid, choice) {
  if (choice == 0) {
    await k7_gohoubi_after_kojo['gohoubi-after-1']();
  } else if (choice == 1) {
    await k7_gohoubi_after_kojo['gohoubi-after-2']();
  } else if (choice == 2) {
    if (EraChara.get(cid).cflag.get(504) == 0) {
      await k7_gohoubi_after_kojo['gohoubi-after-3']();
    } else if (EraChara.get(cid).cflag.get(504) == 1) {
      if (EraChara.get(cid).talent.get(0) == 1) {
        await k7_gohoubi_after_kojo['gohoubi-after-4']();
      } else {
        await k7_gohoubi_after_kojo['gohoubi-after-5']();
      }
    } else if (EraChara.get(cid).cflag.get(504) == 2) {
      if (EraChara.get(cid).talent.get(0) == 1) {
        await k7_gohoubi_after_kojo['gohoubi-after-6']();
      } else {
        await k7_gohoubi_after_kojo['gohoubi-after-7']();
      }
    } else if (EraChara.get(cid).cflag.get(504) == 3) {
      if (EraChara.get(cid).talent.get(0) == 1) {
        await k7_gohoubi_after_kojo['gohoubi-after-8']();
      } else {
        await k7_gohoubi_after_kojo['gohoubi-after-9']();
      }
    } else if (EraChara.get(cid).cflag.get(504) == 4) {
      await k7_gohoubi_after_kojo['gohoubi-after-10']();
    } else if (EraChara.get(cid).cflag.get(504) == 5) {
      if (EraChara.get(cid).abl.get(2) > EraChara.get(cid).abl.get(3)) {
        await k7_gohoubi_after_kojo['gohoubi-after-11']();
      } else {
        await k7_gohoubi_after_kojo['gohoubi-after-12']();
      }
    } else if (EraChara.get(cid).cflag.get(504) == 6) {
      await k7_gohoubi_after_kojo['gohoubi-after-13']();
    } else if (EraChara.get(cid).cflag.get(504) == 7) {
      if (EraChara.get(cid).talent.get(0) == 1) {
        await k7_gohoubi_after_kojo['gohoubi-after-14']();
      } else {
        await k7_gohoubi_after_kojo['gohoubi-after-15']();
      }
    } else if (EraChara.get(cid).cflag.get(504) == 8) {
      await k7_gohoubi_after_kojo['gohoubi-after-16']();
    } else if (EraChara.get(cid).cflag.get(504) == 9) {
      if (EraChara.get(cid).abl.get(2) > EraChara.get(cid).abl.get(3)) {
        await k7_gohoubi_after_kojo['gohoubi-after-17']();
      } else {
        await k7_gohoubi_after_kojo['gohoubi-after-18']();
      }
    } else {
      // CFLAG:504 超出 0–9 时无台词槽，不输出
    }
  }
}

/**
 * osioki_koujo_k7：迎击惩罚结算后口上。TFLAG:18 同款改经
 * choice 参数传递（见 gohoubi_after_koujo_k7 头注、kojo-dungeon-after.js
 * 头注结论）。choice 0-9 十档。
 * @param {number} cid 角色 ID（单字母全局 A）
 * @param {number} choice 处罚选择序号（TFLAG:18）
 * @returns {Promise<number>} undefined（源无 RETURN）
 */
async function osioki_koujo_k7(cid, choice) {
  if (choice == 0) {
    await k7_osioki_kojo['osioki-1']();
  } else if (choice == 1) {
    if (EraChara.get(cid).abl.get(21) >= 3) {
      await k7_osioki_kojo['osioki-2']();
    } else {
      await k7_osioki_kojo['osioki-3']();
    }
  } else if (choice == 2) {
    if (EraChara.get(cid).abl.get(17) >= 4) {
      await k7_osioki_kojo['osioki-4']();
    } else {
      await k7_osioki_kojo['osioki-5']();
    }
  } else if (choice == 3) {
    if (EraChara.get(cid).abl.get(17) >= 6) {
      await k7_osioki_kojo['osioki-6']();
    } else {
      await k7_osioki_kojo['osioki-7']();
    }
  } else if (choice == 4) {
    if (EraChara.get(cid).abl.get(21) >= 3) {
      await k7_osioki_kojo['osioki-8']();
    } else {
      await k7_osioki_kojo['osioki-9']();
    }
  } else if (choice == 5) {
    if (
      EraChara.get(cid).talent.get(88) == 1 ||
      EraChara.get(cid).talent.get(76) == 1
    ) {
      await k7_osioki_kojo['osioki-10']();
    } else {
      await k7_osioki_kojo['osioki-11']();
    }
  } else if (choice == 6) {
    await k7_osioki_kojo['osioki-12']();
  } else if (choice == 7) {
    await k7_osioki_kojo['osioki-13']();
  } else if (choice == 8) {
    await k7_osioki_kojo['osioki-14']();
  } else if (choice == 9) {
    await k7_osioki_kojo['osioki-15']();
  }
}

/**
 * gobi_koujo_k7：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 7 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做（#570）。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k7(arg0, rand) {
  return gobi_text(7, arg0, rand);
}

/**
 * K7 金红桃的口上子类（#856：与 KojoK4/K2 同款，钩子各自转交本文件的口上本体）。
 *
 * 每个钩子都是一行转交、实参原样透传：迁移前族注册的第二参就是这些本体
 * （`self_kojo_family.register(7, self_kojo_k7)` 之类），所以调用形状与台词本体
 * 一字未动。本类因此成了「K7 在哪些时机说话」的唯一清单——没有覆盖的钩子落到
 * 基类的默认实现（不输出）。兽奸与死斗场两个钩子没有分发入口（由
 * `header_checks()` 的头部检查岔入本文件的真身），这里只作声明。
 *
 * 头部检查现在住在 `header_checks()`：K7 的检查由基类模板方法先跑，顺序与
 * 结果与迁移前一致。
 *
 * == 指令口上为什么拆成方法（#862） ==
 *
 * 原巨型函数的指令分支按 SELECTCOM 拆成 `com_<编号>` 方法：方法里只留原来
 * `if (era_flag.selectcom === N) { ... }` 的内部语句，分派由 `select_com()`
 * 一行转交工厂的 `run_select_com`。同一编号的 TEQUIP 有/无两条链按原顺序
 * 合进同一个方法。
 */
class KojoK7 extends KojoBase {
  /**
   * 头部检查（迁移前巨型函数的前段，顺序与集合照旧）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<boolean>} true = 继续说，false = 本回合不响
   */
  async header_checks(rand) {
    const rand_n = rand ?? default_rand;
    const target = era_flag.target;
    // 助手调教时跳过
    if (era_flag.assi > 0 && era_flag.assiplay) {
      return false;
    }
    // 口塞着用时跳过（SELECTCOM == 45 自己说话不算）
    if (EraChara.get(target).tequip.get(45) && era_flag.selectcom !== 45) {
      return false;
    }
    // 失神时跳过
    if (era_tflag.get(899)) {
      return false;
    }
    // 兽奸PLAY中是专用口上——岔去本文件真身
    if (EraChara.get(target).tequip.get(89)) {
      await dog_kojo_7(rand_n);
      return false;
    }
    // 死斗场中是专用口上——岔去本文件真身
    if (EraChara.get(target).tequip.get(55)) {
      await colosseum_kojo_7(rand_n);
      return false;
    }
    // 崩坏时跳过
    if (EraChara.get(target).talent.get(9) == 1) {
      return false;
    }
    // 触手调教中跳过
    if (EraChara.get(target).tequip.get(90)) {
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
    return kojo_message_palamcng_7(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_7(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k7(...args);
  }

  /** 兽奸专用（由 kojo_message_com_7 的头部检查岔入） */
  async dog_kojo(...args) {
    return dog_kojo_7(...args);
  }

  /** 死斗场专用（同上） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_7(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k7(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k7(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k7(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k7(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k7(...args);
  }

  async ntr_koujo(...args) {
    return ntr_koujo_k7(...args);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k7(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k7(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k7(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k7(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k7(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k7(...args);
  }

  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k7(...args);
  }

  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k7(...args);
  }

  /** 惩罚结算后：本体沿用史拼 osioki_koujo_k7（钩子名按基类） */
  async osioski_koujo(...args) {
    return osioki_koujo_k7(...args);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k7(...args);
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

  // ===== 指令口上：一个 COM 一个方法（#862，由工厂按枚举反查）=====

  /** COM 0：爱抚 */
  async com_0(rand) {
    const { rand_n, target, target_name, player_name, master } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(301) == 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k7_com_kojo['com-0-1']({ TARGET: target_name });
      } else {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-0-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-0-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:301  = 1（变量语义：CFLAG 族，301）
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-0-4']({ TARGET: target_name });
        if (
          rand_n(2) == 0 &&
          (EraChara.get(target).stain.get(0) < 2 ||
            EraChara.get(target).stain.get(0) == 16 ||
            EraChara.get(target).stain.get(0) == 17 ||
            EraChara.get(master).talent.get(64) ||
            era_flag.assiplay) &&
          EraChara.get(target).tequip.get(45) == 0 &&
          EraChara.get(target).cflag.get(16) != -1
        ) {
          await k7_com_kojo['com-0-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-0-6']({ TARGET: target_name });
        }
        // CFLAG:301  = 6（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-0-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (
          rand_n(2) == 0 &&
          (EraChara.get(target).stain.get(0) < 2 ||
            EraChara.get(target).stain.get(0) == 16 ||
            EraChara.get(target).stain.get(0) == 17 ||
            EraChara.get(master).talent.get(64) ||
            era_flag.assiplay) &&
          EraChara.get(target).tequip.get(45) == 0 &&
          EraChara.get(target).cflag.get(16) != -1
        ) {
          await k7_com_kojo['com-0-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-0-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:301  = 5（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-0-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (
          rand_n(2) == 0 &&
          (EraChara.get(target).stain.get(0) < 2 ||
            EraChara.get(target).stain.get(0) == 16 ||
            EraChara.get(target).stain.get(0) == 17 ||
            EraChara.get(master).talent.get(64) ||
            era_flag.assiplay) &&
          EraChara.get(target).tequip.get(45) == 0 &&
          EraChara.get(target).cflag.get(16) != -1
        ) {
          await k7_com_kojo['com-0-11']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-0-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:301  = 4（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-0-13']();
        } else {
          await k7_com_kojo['com-0-14']();
        }
        await k7_com_kojo['com-0-15']({ TARGET: target_name });
        // CFLAG:301  = 3（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-0-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-0-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:301  = 2（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { target, target_name, player_name, master } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(302) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        await k7_com_kojo['com-1-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-1-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-1-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:302  = 1（变量语义：CFLAG 族，302）
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-1-4']({ TARGET: target_name });
        // CFLAG:302  = 5（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-1-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:302  = 4（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-1-6']({ TARGET: target_name });
        // CFLAG:302  = 3（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-1-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-1-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:302  = 2（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { target, target_name, player_name, master } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(303) == 0) {
      if (EraChara.get(target).abl.get(3) >= 3) {
        await k7_com_kojo['com-2-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(master).abl.get(12) > 5) {
        await k7_com_kojo['com-2-2']({ TARGET: target_name });
      } else {
        await k7_com_kojo['com-2-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:303  = 1（变量语义：CFLAG 族，TARGET:303）
      EraChara.get(target).cflag.set(303, 1);
      return 0;
    } else {
      const P =
        (EraChara.get(target).param.get(3) || 0) +
        (EraChara.get(target).delta.get(3) || 0); // P = PALAM:3 + UP:3

      if (
        EraChara.get(target).talent.get(76) == 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-2-4']();
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k7_com_kojo['com-2-5']();
        }
        await k7_com_kojo['com-2-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:303  = 7（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-2-7']({ TARGET: target_name });
        // CFLAG:303  = 6（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-2-8']();
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k7_com_kojo['com-2-9']();
        }
        await k7_com_kojo['com-2-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:303  = 5（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-2-11']({ TARGET: target_name });
        // CFLAG:303  = 4（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 4);
      } else if (
        P >= PALAMLV[2] &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-2-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:303  = 3（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 3);
      } else if (
        EraChara.get(target).cflag.get(223) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-2-13']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-2-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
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
      await k7_com_kojo['com-3-1']();
      if (
        EraChara.get(target).talent.get(76) == 1 ||
        EraChara.get(target).talent.get(85) == 1
      ) {
        await k7_com_kojo['com-3-2']({ TARGET: target_name });
      } else {
        await k7_com_kojo['com-3-3']({ TARGET: target_name });
      }
      // CFLAG:TARGET:304  = 1（变量语义：CFLAG 族，TARGET:304）
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(0) == 1 &&
        (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-3-4']({ TARGET: target_name });
        // CFLAG:304  = 9（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-3-5']({ TARGET: target_name });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-3-6']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-3-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:304  = 8（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 8);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-3-8']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-3-9']({ TARGET: target_name });
        }
        // CFLAG:304  = 7（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(0) == 1 &&
        (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-3-10']({ TARGET: target_name });
        // CFLAG:304  = 6（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-3-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-3-12']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-3-13']({ TARGET: target_name });
        }
        // CFLAG:304  = 5（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-3-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-3-15']({ TARGET: target_name });
        }
        // CFLAG:304  = 4（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(31) >= 1 &&
        (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-3-16']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-3-17']({ TARGET: target_name });
        }
        // CFLAG:304  = 3（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 3);
      } else if (
        EraChara.get(target).cflag.get(304) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-3-18']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-3-19']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:304  = 2（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 2);
      }
      return 0;
    }
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { target, target_name, player_name, master } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(306) == 0) {
      if (
        EraChara.get(target).talent.get(130) == 1 &&
        EraChara.get(target).param.get(5) > PALAMLV[3] &&
        EraChara.get(target).tequip.get(16) == 0 &&
        EraChara.get(target).tequip.get(15) == 0
      ) {
        if (
          EraChara.get(target).talent.get(76) == 1 ||
          EraChara.get(target).talent.get(85) == 1
        ) {
          await k7_com_kojo['com-5-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-5-2']();
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 ||
          EraChara.get(target).talent.get(85) == 1
        ) {
          await k7_com_kojo['com-5-3']();
        } else if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-5-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-5-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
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
          await k7_com_kojo['com-5-6']({ TARGET: target_name });
          // CFLAG:306  = 5（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(306) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-5-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:306  = 4（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 4);
        } else if (
          EraChara.get(target).abl.get(1) >= 3 &&
          (EraChara.get(target).cflag.get(306) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-5-8']({ TARGET: target_name });
          // CFLAG:306  = 3（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 3);
        } else if (
          EraChara.get(target).cflag.get(306) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k7_com_kojo['com-5-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:306  = 2（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(306) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-5-10']({ TARGET: target_name });
          // CFLAG:306  = 5（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(306) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-5-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:306  = 4（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 4);
        } else if (
          EraChara.get(target).abl.get(1) >= 3 &&
          (EraChara.get(target).cflag.get(306) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-5-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:306  = 3（变量语义：CFLAG 族，306）
          EraChara.get(target).cflag.set(306, 3);
        } else if (
          EraChara.get(target).cflag.get(306) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          if (EraChara.get(master).abl.get(12) > 5) {
            await k7_com_kojo['com-5-13']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-5-14']({
              TARGET: target_name,
              PLAYER: player_name,
            });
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
    const { target, target_name, player_name } = bind_ctx(rand);
    if (
      EraChara.get(target).cflag.get(307) == 0 &&
      kojo_event.first_kiss_event
    ) {
      await era.printAndWait('');
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-6-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-6-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k7_com_kojo['com-6-3']({ TARGET: target_name });
      }
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-6-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:307  = 5（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-6-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:307  = 4（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-6-6']({ TARGET: target_name });
        // CFLAG:307  = 3（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-6-7']({ TARGET: target_name });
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
        await k7_com_kojo['com-7-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(0) == 1) {
          await k7_com_kojo['com-7-2']();
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-7-3']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) == 1) {
          await k7_com_kojo['com-7-4']();
        }
      } else {
        await k7_com_kojo['com-7-5']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) == 1) {
          await k7_com_kojo['com-7-6']({ TARGET: target_name });
        }
      }
      // CFLAG:TARGET:308  = 1（变量语义：CFLAG 族，TARGET:308）
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-7-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(0) == 1) {
          await k7_com_kojo['com-7-8']();
        }
        // CFLAG:306  = 5（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-7-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(0) == 1) {
          await k7_com_kojo['com-7-10']();
        }
        // CFLAG:306  = 4（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-7-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(0) == 1) {
          await k7_com_kojo['com-7-12']({ TARGET: target_name });
        }
        // CFLAG:306  = 3（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-7-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(0) == 1) {
          await k7_com_kojo['com-7-14']({ TARGET: target_name });
        }
        // CFLAG:306  = 2（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  /** COM 8：插入手指 */
  async com_8(rand) {
    const { target, target_name, player_name, master } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(309) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-8-1']();
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).talent.get(85) == 1
      ) {
        await k7_com_kojo['com-8-2']();
      } else if (EraChara.get(master).abl.get(12) > 5) {
        await k7_com_kojo['com-8-3']();
      } else {
        await k7_com_kojo['com-8-4']();
      }
      // CFLAG:TARGET:309  = 1（变量语义：CFLAG 族，TARGET:309）
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-8-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:309  = 5（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-8-6']({ TARGET: target_name });
        // CFLAG:309  = 4（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-8-7']({ TARGET: target_name });
        // CFLAG:309  = 3（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-8-8']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-8-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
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
        await k7_com_kojo['com-9-1']();
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-9-2']();
      } else {
        await k7_com_kojo['com-9-3']();
      }
      // CFLAG:TARGET:310  = 1（变量语义：CFLAG 族，TARGET:310）
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-9-4']({ TARGET: target_name });
        // CFLAG:310  = 5（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-9-5']({ TARGET: target_name });
        // CFLAG:310  = 4（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-9-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:310  = 3（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-9-7']({ TARGET: target_name });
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
        await k7_com_kojo['com-10-1']();
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).talent.get(85) == 1
      ) {
        await k7_com_kojo['com-10-2']();
      } else {
        await k7_com_kojo['com-10-3']();
      }
      // CFLAG:TARGET:311  = 1（变量语义：CFLAG 族，TARGET:311）
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-10-4']({ TARGET: target_name });
        // CFLAG:311  = 5（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-10-5']({ TARGET: target_name });
        // CFLAG:311  = 4（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-10-6']({ TARGET: target_name });
        // CFLAG:311  = 3（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-10-7']({ TARGET: target_name });
        // CFLAG:311  = 2（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 2);
      }
      return 0;
    }
  }

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(11)) {
      if (EraChara.get(target).cflag.get(312) == 0) {
        if (EraChara.get(target).talent.get(0) == 1) {
          if (EraChara.get(target).talent.get(76) == 1) {
            await k7_com_kojo['com-11-1']();
          } else if (EraChara.get(target).talent.get(85) == 1) {
            await k7_com_kojo['com-11-2']();
          } else {
            await k7_com_kojo['com-11-3']();
          }
        } else {
          if (EraChara.get(target).talent.get(76) == 1) {
            await k7_com_kojo['com-11-4']();
          } else if (EraChara.get(target).talent.get(85) == 1) {
            await k7_com_kojo['com-11-5']();
          } else {
            await k7_com_kojo['com-11-6']();
          }
        }
        // CFLAG:312  = 1（变量语义：CFLAG 族，312）
        EraChara.get(target).cflag.set(312, 1);
        return 0;
      } else {
        if (EraChara.get(target).talent.get(0) == 1) {
          if (EraChara.get(target).talent.get(76) == 1) {
            await k7_com_kojo['com-11-7']();
          } else if (EraChara.get(target).talent.get(85) == 1) {
            await k7_com_kojo['com-11-8']();
          } else {
            await k7_com_kojo['com-11-9']();
          }
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(312) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-11-10']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-11-11']();
          } else {
            await k7_com_kojo['com-11-12']();
          }
          // CFLAG:312  = 5（变量语义：CFLAG 族，312）
          EraChara.get(target).cflag.set(312, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(312) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-11-13']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-11-14']();
          } else {
            await k7_com_kojo['com-11-15']();
          }
          // CFLAG:312  = 4（变量语义：CFLAG 族，312）
          EraChara.get(target).cflag.set(312, 4);
        } else if (
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-11-16']({ TARGET: target_name });
          // CFLAG:312  = 3（变量语义：CFLAG 族，312）
          EraChara.get(target).cflag.set(312, 3);
        } else if (
          EraChara.get(target).cflag.get(312) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k7_com_kojo['com-11-17']({ TARGET: target_name });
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
        await k7_com_kojo['com-11-18']({ TARGET: target_name });
        // CFLAG:372  = 3（变量语义：CFLAG 族，372）
        EraChara.get(target).cflag.set(372, 3);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-11-19']({ TARGET: target_name });
        // CFLAG:372  = 2（变量语义：CFLAG 族，372）
        EraChara.get(target).cflag.set(372, 2);
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-11-20']({ TARGET: target_name });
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
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-12-1']();
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-12-2']();
      } else {
        await k7_com_kojo['com-12-3']({ TARGET: target_name });
      }
      // CFLAG:313  = 1（变量语义：CFLAG 族，313）
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-12-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:313  = 5（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-12-5']({ TARGET: target_name });
        // CFLAG:313  = 4（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-12-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:313  = 3（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-12-7']({ TARGET: target_name });
        // CFLAG:313  = 2（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 2);
      }
      return 0;
    }
  }

  /** COM 13：肛门虫 */
  async com_13(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(13)) {
      if (EraChara.get(target).cflag.get(314) == 0) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-13-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-13-2']({ TARGET: target_name });
        } else {
          if (EraChara.get(target).abl.get(3) >= 3) {
            await k7_com_kojo['com-13-3']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-13-4']({ TARGET: target_name });
          }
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
          await k7_com_kojo['com-13-5']({ TARGET: target_name });
          // CFLAG:314  = 6（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(314) <= 5 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-13-6']({ TARGET: target_name });
          // CFLAG:314  = 6（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-13-7']({ TARGET: target_name });
          // CFLAG:314  = 5（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(314) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-13-8']({ TARGET: target_name });
          // CFLAG:314  = 4（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-13-9']({ TARGET: target_name });
          // CFLAG:314  = 3（变量语义：CFLAG 族，314）
          EraChara.get(target).cflag.set(314, 3);
        } else if (
          EraChara.get(target).cflag.get(314) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k7_com_kojo['com-13-10']({ TARGET: target_name });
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
        await k7_com_kojo['com-13-11']({ TARGET: target_name });
        // CFLAG:374  = 4（变量语义：CFLAG 族，374）
        EraChara.get(target).cflag.set(374, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-13-12']({ TARGET: target_name });
        // CFLAG:374  = 3（变量语义：CFLAG 族，374）
        EraChara.get(target).cflag.set(374, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-13-13']({ TARGET: target_name });
        // CFLAG:374  = 2（变量语义：CFLAG 族，374）
        EraChara.get(target).cflag.set(374, 2);
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-13-14']({ TARGET: target_name });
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
      if (EraChara.get(target).cflag.get(315) == 0) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-14-1']();
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-14-2']();
        } else {
          await k7_com_kojo['com-14-3']();
        }
        // CFLAG:315  = 1（变量语义：CFLAG 族，315）
        EraChara.get(target).cflag.set(315, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(315) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-14-4']({ TARGET: target_name });
          // CFLAG:315  = 5（变量语义：CFLAG 族，315）
          EraChara.get(target).cflag.set(315, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(315) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-14-5']({ TARGET: target_name });
          // CFLAG:315  = 4（变量语义：CFLAG 族，315）
          EraChara.get(target).cflag.set(315, 4);
        } else if (
          EraChara.get(target).abl.get(0) >= 3 &&
          (EraChara.get(target).cflag.get(315) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-14-6']({ TARGET: target_name });
          // CFLAG:315  = 3（变量语义：CFLAG 族，315）
          EraChara.get(target).cflag.set(315, 3);
        } else if (
          EraChara.get(target).cflag.get(315) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k7_com_kojo['com-14-7']({ TARGET: target_name });
          // CFLAG:315  = 2（变量语义：CFLAG 族，315）
          EraChara.get(target).cflag.set(315, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(14) == 0) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(375) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-14-8']();
        // CFLAG:375  = 3（变量语义：CFLAG 族，375）
        EraChara.get(target).cflag.set(375, 3);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(375) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-14-9']();
        // CFLAG:375  = 2（变量语义：CFLAG 族，375）
        EraChara.get(target).cflag.set(375, 2);
      } else if (
        EraChara.get(target).cflag.get(375) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-14-10']({ TARGET: target_name });
        // CFLAG:375  = 1（变量语义：CFLAG 族，375）
        EraChara.get(target).cflag.set(375, 1);
      }
      return 0;
    }
  }

  /** COM 15：乳头夹 */
  async com_15(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(15)) {
      if (EraChara.get(target).cflag.get(316) == 0) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-15-1']();
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-15-2']();
        } else {
          await k7_com_kojo['com-15-3']();
        }
        // CFLAG:316  = 1（变量语义：CFLAG 族，316）
        EraChara.get(target).cflag.set(316, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(316) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-15-4']({ TARGET: target_name });
          // CFLAG:316  = 4（变量语义：CFLAG 族，316）
          EraChara.get(target).cflag.set(316, 4);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(316) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-15-5']({ TARGET: target_name });
          // CFLAG:316  = 3（变量语义：CFLAG 族，316）
          EraChara.get(target).cflag.set(316, 3);
        } else if (
          EraChara.get(target).cflag.get(316) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k7_com_kojo['com-15-6']({ TARGET: target_name });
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
        await k7_com_kojo['com-15-7']({ TARGET: target_name });
        // CFLAG:376  = 3（变量语义：CFLAG 族，376）
        EraChara.get(target).cflag.set(376, 3);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(376) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-15-8']({ TARGET: target_name });
        // CFLAG:376  = 2（变量语义：CFLAG 族，376）
        EraChara.get(target).cflag.set(376, 2);
      } else if (
        EraChara.get(target).cflag.get(376) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-15-9']({ TARGET: target_name });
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
          await k7_com_kojo['com-16-1']();
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-16-2']();
        } else {
          await k7_com_kojo['com-16-3']();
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
          await k7_com_kojo['com-16-4']({ TARGET: target_name });
          // CFLAG:317  = 4（变量语义：CFLAG 族，317）
          EraChara.get(target).cflag.set(317, 4);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(317) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-16-5']({ TARGET: target_name });
          // CFLAG:317  = 3（变量语义：CFLAG 族，317）
          EraChara.get(target).cflag.set(317, 3);
        } else if (
          EraChara.get(target).cflag.get(317) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k7_com_kojo['com-16-6']({ TARGET: target_name });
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
        await k7_com_kojo['com-16-7']({ TARGET: target_name });
        // CFLAG:377  = 3（变量语义：CFLAG 族，377）
        EraChara.get(target).cflag.set(377, 3);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(377) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-16-8']({ TARGET: target_name });
        // CFLAG:377  = 2（变量语义：CFLAG 族，377）
        EraChara.get(target).cflag.set(377, 2);
      } else if (
        EraChara.get(target).cflag.get(377) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-16-9']({ TARGET: target_name });
        // CFLAG:377  = 1（变量语义：CFLAG 族，377）
        EraChara.get(target).cflag.set(377, 1);
      }
      return 0;
    }
  }

  /** COM 19：肛珠 */
  async com_19(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(19)) {
      if (EraChara.get(target).cflag.get(320) == 0) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-19-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-19-2']({ TARGET: target_name });
        } else {
          if (EraChara.get(target).abl.get(3) >= 3) {
            await k7_com_kojo['com-19-3']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-19-4']({ TARGET: target_name });
          }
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
          await k7_com_kojo['com-19-5']({ TARGET: target_name });
          // CFLAG:320  = 7（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 7);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(320) <= 5 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-19-6']({ TARGET: target_name });
          // CFLAG:320  = 6（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 6);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-19-7']({ TARGET: target_name });
          // CFLAG:320  = 5（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(320) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-19-8']({ TARGET: target_name });
          // CFLAG:320  = 4（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-19-9']({ TARGET: target_name });
          // CFLAG:320  = 3（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 3);
        } else if (
          EraChara.get(target).cflag.get(320) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k7_com_kojo['com-19-10']({ TARGET: target_name });
          // CFLAG:320  = 2（变量语义：CFLAG 族，320）
          EraChara.get(target).cflag.set(320, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(19) == 0) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-19-11']({ TARGET: target_name });
        // CFLAG:379  = 6（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(379) < 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-19-12']({ TARGET: target_name });
        // CFLAG:379  = 5（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-19-13']({ TARGET: target_name });
        // CFLAG:379  = 4（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-19-14']({ TARGET: target_name });
        // CFLAG:379  = 3（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-19-15']({ TARGET: target_name });
        // CFLAG:379  = 2（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 2);
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-19-16']({ TARGET: target_name });
        // CFLAG:379  = 1（变量语义：CFLAG 族，379）
        EraChara.get(target).cflag.set(379, 1);
      }
      return 0;
    }
  }

  /** COM 20：正常位 */
  async com_20(rand) {
    const { rand_n, target, target_name, player_name, master } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(321) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-20-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-20-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-20-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-20-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-20-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          if (EraChara.get(target).cflag.get(10) == 1) {
            await k7_com_kojo['com-20-6']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            if (EraChara.get(master).abl.get(12) > 5) {
              await k7_com_kojo['com-20-7']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              await k7_com_kojo['com-20-8']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          } else {
            if (EraChara.get(master).abl.get(12) > 5) {
              await k7_com_kojo['com-20-9']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              await k7_com_kojo['com-20-10']({ TARGET: target_name });
            }
          }
        }
      }
      // CFLAG:321  = 1（变量语义：CFLAG 族，321）
      EraChara.get(target).cflag.set(321, 1);
      return 0;
    } else {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-20-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-20-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-20-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        return 0;
      }

      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(321) <= 8 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-20-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-20-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-20-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:321  = 9（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 9);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(321) <= 7 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-20-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-20-18']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-20-19']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:321  = 8（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 8);
      } else if (
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(321) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-20-20']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-20-21']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-20-22']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:321  = 7（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(321) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-20-23']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-20-24']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-20-25']();
          }
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-20-26']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-20-27']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-20-28']();
          }
        } else {
          await k7_com_kojo['com-20-29']({ TARGET: target_name });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-20-30']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-20-31']();
          }
        }
        // CFLAG:321  = 6（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-20-32']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-20-33']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-20-34']();
          }
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-20-35']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-20-36']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-20-37']();
          }
        } else {
          await k7_com_kojo['com-20-38']({ TARGET: target_name });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-20-39']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-20-40']();
          }
        }
        // CFLAG:321  = 5（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-20-41']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (rand_n(2) == 0) {
            await k7_com_kojo['com-20-42']();
          } else {
            await k7_com_kojo['com-20-43']();
          }
          await k7_com_kojo['com-20-44']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-20-45']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (rand_n(2) == 0) {
            await k7_com_kojo['com-20-46']();
          } else {
            await k7_com_kojo['com-20-47']();
          }
          await k7_com_kojo['com-20-48']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:321  = 4（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-20-49']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-20-50']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:321  = 3（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-20-51']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-20-52']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:321  = 2（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 2);
      }
      return 0;
    }
  }

  /** COM 21：背后位 */
  async com_21(rand) {
    const { rand_n, target, target_name, player_name, master } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(322) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-21-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-21-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-21-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-21-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-21-5']({ TARGET: target_name });
        } else {
          if (EraChara.get(target).cflag.get(10) == 1) {
            await k7_com_kojo['com-21-6']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            if (EraChara.get(master).abl.get(12) > 5) {
              await k7_com_kojo['com-21-7']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              await k7_com_kojo['com-21-8']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          } else {
            if (EraChara.get(master).abl.get(12) > 5) {
              await k7_com_kojo['com-21-9']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              await k7_com_kojo['com-21-10']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          }
        }
      }
      // CFLAG:322  = 1（变量语义：CFLAG 族，322）
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-21-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-21-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-21-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        return 0;
      }

      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 8 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-21-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-21-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-21-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:322  = 9（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 9);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 7 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-21-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-21-18']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-21-19']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:322  = 8（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 8);
      } else if (
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-21-20']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-21-21']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-21-22']({ TARGET: target_name });
        }
        // CFLAG:322  = 7（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-21-23']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-21-24']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-21-25']();
          }
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-21-26']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-21-27']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-21-28']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k7_com_kojo['com-21-29']({ TARGET: target_name });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-21-30']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-21-31']();
          }
        }
        // CFLAG:322  = 6（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-21-32']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-21-33']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-21-34']();
          }
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-21-35']({ TARGET: target_name });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-21-36']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-21-37']();
          }
        } else {
          await k7_com_kojo['com-21-38']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-21-39']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-21-40']();
          }
        }
        // CFLAG:322  = 5（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-21-41']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-21-42']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:322  = 4（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-21-43']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-21-44']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:322  = 3（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-21-45']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-21-46']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:322  = 2（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  /** COM 22：对面座位 */
  async com_22(rand) {
    const { rand_n, target, target_name, player_name, master } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(323) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-22-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-22-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-22-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-22-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-22-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          if (EraChara.get(target).cflag.get(10) == 1) {
            await k7_com_kojo['com-22-6']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            if (EraChara.get(master).abl.get(12) > 5) {
              await k7_com_kojo['com-22-7']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              await k7_com_kojo['com-22-8']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          } else {
            if (EraChara.get(master).abl.get(12) > 5) {
              await k7_com_kojo['com-22-9']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              await k7_com_kojo['com-22-10']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          }
        }
      }
      // CFLAG:323  = 1（变量语义：CFLAG 族，323）
      EraChara.get(target).cflag.set(323, 1);
      return 0;
    } else {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-22-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-22-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-22-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        return 0;
      }

      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(323) <= 8 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-22-14']({ TARGET: target_name });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-22-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-22-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:323  = 9（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 9);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(323) <= 7 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-22-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-22-18']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-22-19']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:323  = 8（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 8);
      } else if (
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(323) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-22-20']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-22-21']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-22-22']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:323  = 7（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(323) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-22-23']({ TARGET: target_name });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-22-24']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-22-25']();
          }
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-22-26']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-22-27']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-22-28']();
          }
        } else {
          await k7_com_kojo['com-22-29']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            if (rand_n(2) == 0) {
              await k7_com_kojo['com-22-30']();
            } else {
              await k7_com_kojo['com-22-31']();
            }
            await k7_com_kojo['com-22-32']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-22-33']();
          }
        }
        // CFLAG:323  = 6（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-22-34']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-22-35']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-22-36']();
          }
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-22-37']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-22-38']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-22-39']();
          }
        } else {
          await k7_com_kojo['com-22-40']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-22-41']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-22-42']();
          }
        }
        // CFLAG:323  = 5（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-22-43']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-22-44']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:323  = 4（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-22-45']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-22-46']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:323  = 3（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-22-47']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-22-48']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:323  = 2（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 2);
      }
      return 0;
    }
  }

  /** COM 23：背面座位 */
  async com_23(rand) {
    const { rand_n, target, target_name, player_name, master } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(324) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-23-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-23-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-23-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }

        if (EraChara.get(target).tequip.get(57)) {
          await era.print('');

          if (EraChara.get(target).abl.get(17) >= 1) {
            if (EraChara.get(target).talent.get(76) == 1) {
              await k7_com_kojo['com-23-4']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else if (EraChara.get(target).talent.get(85) == 1) {
              await k7_com_kojo['com-23-5']({ TARGET: target_name });
            } else {
              await k7_com_kojo['com-23-6']({ TARGET: target_name });
            }
          } else {
            if (EraChara.get(target).talent.get(76) == 1) {
              await k7_com_kojo['com-23-7']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else if (EraChara.get(target).talent.get(85) == 1) {
              await k7_com_kojo['com-23-8']({ TARGET: target_name });
            } else {
              await k7_com_kojo['com-23-9']({ TARGET: target_name });
            }
          }
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-23-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-23-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          if (EraChara.get(target).cflag.get(10) == 1) {
            await k7_com_kojo['com-23-12']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            if (EraChara.get(master).abl.get(12) > 5) {
              await k7_com_kojo['com-23-13']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              await k7_com_kojo['com-23-14']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          } else {
            if (EraChara.get(master).abl.get(12) > 5) {
              await k7_com_kojo['com-23-15']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              await k7_com_kojo['com-23-16']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          }
          if (EraChara.get(target).tequip.get(57)) {
            await era.print('');

            if (EraChara.get(target).abl.get(17) >= 1) {
              if (EraChara.get(target).talent.get(76) == 1) {
                await k7_com_kojo['com-23-17']({ TARGET: target_name });
              } else if (EraChara.get(target).talent.get(85) == 1) {
                await k7_com_kojo['com-23-18']({ TARGET: target_name });
              } else {
                await k7_com_kojo['com-23-19']({ TARGET: target_name });
              }
            } else {
              if (EraChara.get(target).talent.get(76) == 1) {
                await k7_com_kojo['com-23-20']({ TARGET: target_name });
              } else if (EraChara.get(target).talent.get(85) == 1) {
                await k7_com_kojo['com-23-21']({ TARGET: target_name });
              } else {
                await k7_com_kojo['com-23-22']({ TARGET: target_name });
              }
            }
          }
        }
      }
      // CFLAG:324  = 1（变量语义：CFLAG 族，324）
      EraChara.get(target).cflag.set(324, 1);
      return 0;
    } else {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-23-23']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-23-24']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-23-25']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }

        if (EraChara.get(target).tequip.get(57)) {
          await era.print('');

          if (EraChara.get(target).abl.get(17) >= 1) {
            if (EraChara.get(target).talent.get(76) == 1) {
              await k7_com_kojo['com-23-26']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else if (EraChara.get(target).talent.get(85) == 1) {
              await k7_com_kojo['com-23-27']({ TARGET: target_name });
            } else {
              await k7_com_kojo['com-23-28']({ TARGET: target_name });
            }
          } else {
            if (EraChara.get(target).talent.get(76) == 1) {
              await k7_com_kojo['com-23-29']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else if (EraChara.get(target).talent.get(85) == 1) {
              await k7_com_kojo['com-23-30']({ TARGET: target_name });
            } else {
              await k7_com_kojo['com-23-31']({ TARGET: target_name });
            }
          }
        }
        return 0;
      }

      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(324) <= 8 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-23-32']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-23-33']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-23-34']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:324  = 9（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 9);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(324) <= 7 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-23-35']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-23-36']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-23-37']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:324  = 8（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 8);
      } else if (
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(324) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-23-38']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-23-39']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-23-40']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:324  = 7（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(324) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-23-41']({ TARGET: target_name });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-23-42']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-23-43']();
          }
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-23-44']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-23-45']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-23-46']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k7_com_kojo['com-23-47']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-23-48']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-23-49']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
        // CFLAG:324  = 6（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-23-50']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-23-51']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-23-52']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-23-53']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-23-54']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-23-55']();
          }
        } else {
          await k7_com_kojo['com-23-56']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-23-57']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-23-58']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
        // CFLAG:324  = 5（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-23-59']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-23-60']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:324  = 4（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-23-61']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-23-62']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:324  = 3（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-23-63']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-23-64']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:324  = 2（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 2);
      }

      if (EraChara.get(target).tequip.get(57)) {
        await era.print('');

        if (EraChara.get(target).abl.get(17) >= 1) {
          if (EraChara.get(target).talent.get(76) == 1) {
            await k7_com_kojo['com-23-65']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) == 1) {
            await k7_com_kojo['com-23-66']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-23-67']({ TARGET: target_name });
          }
        } else {
          if (EraChara.get(target).talent.get(76) == 1) {
            await k7_com_kojo['com-23-68']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) == 1) {
            await k7_com_kojo['com-23-69']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-23-70']({ TARGET: target_name });
          }
        }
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
          await k7_com_kojo['com-26-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-26-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k7_com_kojo['com-26-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-26-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k7_com_kojo['com-26-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-26-6']({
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
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-26-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          await era.printAndWait('');
        } else {
          await k7_com_kojo['com-26-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:327  = 7（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-26-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:327  = 6（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-26-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-26-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:327  = 5（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-26-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:327  = 4（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-26-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:327  = 3（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-26-14']({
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
          await k7_com_kojo['com-27-1']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-27-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k7_com_kojo['com-27-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-27-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k7_com_kojo['com-27-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-27-6']({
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
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-27-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-27-8']({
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
        await k7_com_kojo['com-27-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:328  = 6（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-27-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-27-11']({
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
        await k7_com_kojo['com-27-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:328  = 4（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-27-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:328  = 3（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-27-14']({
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
          await k7_com_kojo['com-28-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-28-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k7_com_kojo['com-28-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-28-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k7_com_kojo['com-28-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-28-6']({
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
          await k7_com_kojo['com-28-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-28-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:329  = 7（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-28-9']({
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
          await k7_com_kojo['com-28-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-28-11']({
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
        await k7_com_kojo['com-28-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:329  = 4（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-28-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:329  = 3（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-28-14']({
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
          await k7_com_kojo['com-29-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-29-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k7_com_kojo['com-29-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-29-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k7_com_kojo['com-29-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-29-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:TARGET:330  = 1（变量语义：CFLAG 族，TARGET:330）
      EraChara.get(target).cflag.set(330, 1);

      if (EraChara.get(target).tequip.get(57)) {
        await era.print('');

        if (EraChara.get(target).abl.get(17) >= 1) {
          if (EraChara.get(target).talent.get(76) == 1) {
            await k7_com_kojo['com-29-7']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) == 1) {
            await k7_com_kojo['com-29-8']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-29-9']({ TARGET: target_name });
          }
        } else {
          if (EraChara.get(target).talent.get(76) == 1) {
            await k7_com_kojo['com-29-10']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) == 1) {
            await k7_com_kojo['com-29-11']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-29-12']({ TARGET: target_name });
          }
        }
      }
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-29-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-29-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:330  = 7（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-29-15']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:330  = 6（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-29-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-29-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:330  = 5（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-29-18']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        await era.printAndWait('');
        // CFLAG:330  = 4（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-29-19']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:330  = 3（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 3);
      } else if (
        EraChara.get(target).cflag.get(330) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-29-20']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:330  = 2（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 2);
      }

      if (EraChara.get(target).tequip.get(57)) {
        await era.print('');

        if (EraChara.get(target).abl.get(17) >= 1) {
          if (EraChara.get(target).talent.get(76) == 1) {
            await k7_com_kojo['com-29-21']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) == 1) {
            await k7_com_kojo['com-29-22']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-29-23']({ TARGET: target_name });
          }
        } else {
          if (EraChara.get(target).talent.get(76) == 1) {
            await k7_com_kojo['com-29-24']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) == 1) {
            await k7_com_kojo['com-29-25']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-29-26']({ TARGET: target_name });
          }
        }
      }
      return 0;
    }
  }

  /** COM 30：手淫 */
  async com_30(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(331) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-30-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-30-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k7_com_kojo['com-30-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k7_com_kojo['com-30-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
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
          await k7_com_kojo['com-30-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-30-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:331  = 7（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-30-7']({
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
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-30-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-30-9']({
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
        await k7_com_kojo['com-30-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:331  = 4（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-30-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-30-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:331  = 3（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-30-13']();
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-30-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-30-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:331  = 2（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(332) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-31-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-31-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k7_com_kojo['com-31-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k7_com_kojo['com-31-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:332  = 1（变量语义：CFLAG 族，TARGET:332）
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-31-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-31-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-31-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:332  = 5（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) == 3 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-31-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-31-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-31-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:332  = 4（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-31-11']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-31-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:332  = 3（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-31-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-31-14']({ TARGET: target_name });
        }
        // CFLAG:332  = 2（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  /** COM 32：乳交 */
  async com_32(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(333) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-32-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-32-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k7_com_kojo['com-32-3']({ TARGET: target_name });
      } else {
        await k7_com_kojo['com-32-4']({ TARGET: target_name });
      }
      // CFLAG:TARGET:333  = 1（变量语义：CFLAG 族，TARGET:333）
      EraChara.get(target).cflag.set(333, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-32-5']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-32-6']({ TARGET: target_name });
        }
        // CFLAG:333  = 6（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-32-7']({ TARGET: target_name });
        // CFLAG:333  = 5（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-32-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-32-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:333  = 4（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-32-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:333  = 3（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-32-11']({ TARGET: target_name });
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
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-33-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-33-2']({ TARGET: target_name });
      } else {
        await k7_com_kojo['com-33-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:334  = 1（变量语义：CFLAG 族，TARGET:334）
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(0) == 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-33-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:334  = 6（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-33-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:334  = 5（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(0) == 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-33-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:334  = 4（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-33-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:334  = 3（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-33-8']({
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
    const { rand_n, target, target_name, player_name, master } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(335) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-34-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-34-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-34-3']({ TARGET: target_name });
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-34-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-34-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          if (EraChara.get(master).abl.get(12) > 5) {
            await k7_com_kojo['com-34-6']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-34-7']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
      }
      // CFLAG:TARGET:335  = 1（变量语义：CFLAG 族，TARGET:335）
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-34-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-34-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-34-10']({ TARGET: target_name });
        }
        return 0;
      }

      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(335) <= 8 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-34-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-34-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-34-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:335  = 9（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 9);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(335) <= 7 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-34-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-34-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-34-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:335  = 8（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 8);
      } else if (
        EraChara.get(target).talent.get(75) == 1 &&
        (EraChara.get(target).cflag.get(335) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-34-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-34-18']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-34-19']({ TARGET: target_name });
        }
        // CFLAG:335  = 7（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(335) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-34-20']({ TARGET: target_name });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-34-21']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-34-22']();
          }
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-34-23']({ TARGET: target_name });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-34-24']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-34-25']();
          }
        } else {
          await k7_com_kojo['com-34-26']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-34-27']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-34-28']();
          }
        }
        // CFLAG:335  = 6（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-34-29']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-34-30']({ TARGET: target_name });
          } else {
            await k7_com_kojo['com-34-31']();
          }
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-34-32']({
            TARGET: target_name,
            PLAYER: player_name,
          });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-34-33']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k7_com_kojo['com-34-34']();
          }
        } else {
          await k7_com_kojo['com-34-35']({ TARGET: target_name });

          if (EraChara.get(target).abl.get(2) >= 3) {
            await k7_com_kojo['com-34-36']({ PLAYER: player_name });
          } else {
            await k7_com_kojo['com-34-37']();
          }
        }
        // CFLAG:335  = 5（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-34-38']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-34-39']({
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
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-34-40']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-34-41']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:335  = 3（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-34-42']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-34-43']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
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
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k7_com_kojo['com-35-1']();
      } else {
        await k7_com_kojo['com-35-2']();
      }
      // CFLAG:TARGET:336  = 1（变量语义：CFLAG 族，TARGET:336）
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-35-3']({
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
        await k7_com_kojo['com-35-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:336  = 4（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-35-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:336  = 3（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 3);
      } else if (
        EraChara.get(target).cflag.get(336) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-35-6']({ TARGET: target_name });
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
          await k7_com_kojo['com-36-1']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-36-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k7_com_kojo['com-36-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-36-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k7_com_kojo['com-36-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-36-6']({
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
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-36-7']({ TARGET: target_name });
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-36-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-36-9']({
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
        await k7_com_kojo['com-36-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:337  = 6（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await k7_com_kojo['com-36-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await k7_com_kojo['com-36-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-36-13']({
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
        await k7_com_kojo['com-36-14']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:337  = 4（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-36-15']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:337  = 3（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-36-16']({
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
    if (EraChara.get(target).cflag.get(338) == 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k7_com_kojo['com-37-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k7_com_kojo['com-37-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:338  = 1（变量语义：CFLAG 族，TARGET:338）
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-37-3']({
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
        await k7_com_kojo['com-37-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:338  = 4（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-37-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:338  = 3（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-37-6']({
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
      await k7_com_kojo['com-40-1']();
      // CFLAG:TARGET:341  = 1（变量语义：CFLAG 族，TARGET:341）
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-40-2']({ TARGET: target_name });
        // CFLAG:TARGET:341  = 5（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-40-3']({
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
        await k7_com_kojo['com-40-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:TARGET:341  = 3（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 3);
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 &&
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-40-5']({ TARGET: target_name });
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
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-41-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-41-2']({ TARGET: target_name });
      } else {
        await k7_com_kojo['com-41-3']({ TARGET: target_name });
      }
      // CFLAG:TARGET:342  = 1（变量语义：CFLAG 族，TARGET:342）
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-41-4']({ TARGET: target_name });
        // CFLAG:TARGET:342  = 9（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-41-5']({ TARGET: target_name });
        // CFLAG:TARGET:342  = 8（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 8);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-41-6']({ TARGET: target_name });
        // CFLAG:TARGET:342  = 7（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-41-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:TARGET:342  = 6（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-41-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:TARGET:342  = 5（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(342) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-41-9']({ TARGET: target_name });
        // CFLAG:TARGET:342  = 4（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-41-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:TARGET:342  = 3（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-41-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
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
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-42-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-42-2']({ TARGET: target_name });
      } else {
        await k7_com_kojo['com-42-3']({ TARGET: target_name });
      }
      // CFLAG:TARGET:343  = 1（变量语义：CFLAG 族，TARGET:343）
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-42-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:TARGET:343  = 9（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-42-5']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 8（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 8);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-42-6']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 7（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-42-7']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 6（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-42-8']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 5（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-42-9']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 4（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-42-10']({ TARGET: target_name });
        // CFLAG:TARGET:343  = 3（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 3);
      } else if (
        EraChara.get(target).cflag.get(343) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-42-11']({ TARGET: target_name });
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
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-43-1']();
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-43-2']();
        } else {
          await k7_com_kojo['com-43-3']();
        }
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
          await k7_com_kojo['com-43-4']();
          // CFLAG:TARGET:344  = 9（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 9);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 7 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-43-5']();
          // CFLAG:TARGET:344  = 8（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 8);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(344) <= 6 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-43-6']();
          // CFLAG:TARGET:344  = 7（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 7);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 5 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-43-7']();
          // CFLAG:TARGET:344  = 6（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 6);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-43-8']();
          // CFLAG:TARGET:344  = 5（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(344) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-43-9']();
          // CFLAG:TARGET:344  = 4（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-43-10']();
          // CFLAG:TARGET:344  = 3（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 3);
        } else if (
          EraChara.get(target).cflag.get(344) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k7_com_kojo['com-43-11']();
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
        await k7_com_kojo['com-43-12']();
        // CFLAG:380  = 3（变量语义：CFLAG 族，380）
        EraChara.get(target).cflag.set(380, 3);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(380) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-43-13']();
        // CFLAG:380  = 2（变量语义：CFLAG 族，380）
        EraChara.get(target).cflag.set(380, 2);
      } else if (
        EraChara.get(target).cflag.get(380) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-43-14']();
        // CFLAG:380  = 1（变量语义：CFLAG 族，380）
        EraChara.get(target).cflag.set(380, 1);
      }
      return 0;
    }
  }

  /** COM 44：绳子 */
  async com_44(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(44)) {
      if (EraChara.get(target).cflag.get(345) == 0) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-44-1']();
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-44-2']();
        } else {
          await k7_com_kojo['com-44-3']();
        }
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
          await k7_com_kojo['com-44-4']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 9（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 9);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 7 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-44-5']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 8（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 8);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(345) <= 6 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-44-6']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 7（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 7);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 5 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-44-7']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 6（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 6);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-44-8']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 5（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(345) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-44-9']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 4（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-44-10']({ TARGET: target_name });
          // CFLAG:TARGET:345  = 3（变量语义：CFLAG 族，TARGET:345）
          EraChara.get(target).cflag.set(345, 3);
        } else if (
          EraChara.get(target).cflag.get(345) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k7_com_kojo['com-44-11']({ TARGET: target_name });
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
        await k7_com_kojo['com-44-12']({ TARGET: target_name });
        // CFLAG:385  = 2（变量语义：CFLAG 族，385）
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-44-13']({ TARGET: target_name });
        // CFLAG:385  = 2（变量语义：CFLAG 族，385）
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-44-14']({ TARGET: target_name });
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
      if (EraChara.get(target).cflag.get(346) == 0) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-45-1']();
          // 同一行输出：无后缀 PRINTFORM 不换行，末行 PRINTW
          // 才收行；ELSE 支是同一行的另一支，前缀提到语句外共用（#621）
          const mouth_front_5105 = `${target_name}因为嘴被塞住而稍稍不满的`;
          if (EraChara.get(target).tequip.get(43)) {
            await k7_com_kojo['com-45-2']({ TARGET: target_name });
          } else {
            await era.printAndWait(
              mouth_front_5105 + `用眼睛凝视着${player_name}………`,
            );
          }
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-45-3']();
          // 同型（ELSE 支）
          const mouth_front_5114 = `${target_name}好像期待着什么就那样`;
          if (EraChara.get(target).tequip.get(43)) {
            await k7_com_kojo['com-45-4']({ TARGET: target_name });
          } else {
            await era.printAndWait(
              mouth_front_5114 + `用眼睛凝视着${player_name}………`,
            );
          }
        } else {
          await k7_com_kojo['com-45-5']();
          // 同型（ELSE 支）
          const mouth_front_5123 = `${target_name}的嘴被口枷塞住，`;
          if (EraChara.get(target).tequip.get(43)) {
            await k7_com_kojo['com-45-6']({ TARGET: target_name });
          } else {
            await era.printAndWait(mouth_front_5123 + `瞪着${player_name}………`);
          }
        }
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
          await k7_com_kojo['com-45-7']({ TARGET: target_name });
          // CFLAG:TARGET:346  = 9（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 9);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 7 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-45-8']({ TARGET: target_name });
          // CFLAG:TARGET:346  = 8（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 8);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(346) <= 6 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-45-9']();
          // 同型（ELSE 支）
          const mouth_front_5147 = `${target_name}因为嘴被塞住而稍稍不满的`;
          if (EraChara.get(target).tequip.get(43)) {
            await k7_com_kojo['com-45-10']({ TARGET: target_name });
          } else {
            await era.printAndWait(
              mouth_front_5147 + `用眼睛凝视着${player_name}………`,
            );
          }
          // CFLAG:TARGET:346  = 7（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 7);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 5 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-45-11']({ TARGET: target_name });
          // CFLAG:TARGET:346  = 6（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 6);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-45-12']({ TARGET: target_name });
          // CFLAG:TARGET:346  = 5（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(346) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-45-13']();
          // 同型（ELSE 支）
          const mouth_front_5167 = `${target_name}好像期待着什么就那样`;
          if (EraChara.get(target).tequip.get(43)) {
            await k7_com_kojo['com-45-14']({ TARGET: target_name });
          } else {
            await era.printAndWait(
              mouth_front_5167 + `用眼睛凝视着${player_name}………`,
            );
          }
          // CFLAG:TARGET:346  = 4（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-45-15']({ TARGET: target_name });
          // CFLAG:TARGET:346  = 3（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 3);
        } else if (
          EraChara.get(target).cflag.get(346) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k7_com_kojo['com-45-16']();
          // 同型（ELSE 支）
          const mouth_front_5182 = `${target_name}的嘴被口枷塞住`;
          if (EraChara.get(target).tequip.get(43)) {
            await k7_com_kojo['com-45-17']({ TARGET: target_name });
          } else {
            await era.printAndWait(mouth_front_5182 + `瞪着${player_name}………`);
          }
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
        await k7_com_kojo['com-45-18']();
        // CFLAG:386  = 3（变量语义：CFLAG 族，386）
        EraChara.get(target).cflag.set(386, 3);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-45-19']();
        // CFLAG:386  = 2（变量语义：CFLAG 族，386）
        EraChara.get(target).cflag.set(386, 2);
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-45-20']();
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
        if (EraChara.get(target).talent.get(76) == 1) {
          await k7_com_kojo['com-46-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await k7_com_kojo['com-46-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-46-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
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
          await k7_com_kojo['com-46-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:347  = 7（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 7);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(347) <= 5 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-46-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:347  = 6（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 6);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-46-6']({ TARGET: target_name });
          // CFLAG:347  = 5（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 5);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(347) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-46-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:347  = 4（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await k7_com_kojo['com-46-8']({ TARGET: target_name });
          // CFLAG:347  = 3（变量语义：CFLAG 族，347）
          EraChara.get(target).cflag.set(347, 3);
        } else if (
          EraChara.get(target).cflag.get(347) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await k7_com_kojo['com-46-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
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
      if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-55-1']();
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-55-2']();
      } else {
        await k7_com_kojo['com-55-3']();
      }
      // CFLAG:356  = 1（变量语义：CFLAG 族，356）
      EraChara.get(target).cflag.set(356, 1);
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-55-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:356  = 6（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(356) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-55-5']({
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
        await k7_com_kojo['com-55-6']({ TARGET: target_name });
        // CFLAG:356  = 4（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(356) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-55-7']({ TARGET: target_name });
        // CFLAG:356  = 3（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 3);
      } else if (
        EraChara.get(target).cflag.get(356) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-55-8']({ TARGET: target_name });
        // CFLAG:356  = 2（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 2);
      }
    }
    await era.print('');

    if (EraChara.get(target).tequip.get(11)) {
      await k7_com_kojo['com-55-9']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(13)) {
      await k7_com_kojo['com-55-10']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(19)) {
      await k7_com_kojo['com-55-11']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(14)) {
      await k7_com_kojo['com-55-12']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(15)) {
      await k7_com_kojo['com-55-13']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(16)) {
      await k7_com_kojo['com-55-14']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(17)) {
      await k7_com_kojo['com-55-15']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(43)) {
      await k7_com_kojo['com-55-16']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(44)) {
      await k7_com_kojo['com-55-17']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(46)) {
      await k7_com_kojo['com-55-18']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(49)) {
      await k7_com_kojo['com-55-19']({ TARGET: target_name });
    }

    if (EraChara.get(target).tequip.get(53)) {
      await k7_com_kojo['com-55-20']({ TARGET: target_name });
    }
    return 0;
  }

  /** COM 56：交谈 */
  async com_56(rand) {
    const { rand_n, target, target_name, player_name, master_name } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(357) == 0) {
      if (
        EraChara.get(target).tequip.get(53) == 1 &&
        EraChara.get(target).talent.get(153)
      ) {
        await k7_com_kojo['com-56-1']({
          TARGET: target_name,
          MASTER: master_name,
        });

        if (EraChara.get(target).talent.get(85) && era_tflag.get(60)) {
          await k7_com_kojo['com-56-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85)) {
          await k7_com_kojo['com-56-3']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(76) && era_tflag.get(60)) {
          await k7_com_kojo['com-56-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(76)) {
          await k7_com_kojo['com-56-5']({ TARGET: target_name });
        } else if (era_tflag.get(60)) {
          await k7_com_kojo['com-56-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-56-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).tequip.get(53) == 1) {
        await k7_com_kojo['com-56-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (
          EraChara.get(target).talent.get(89) ||
          EraChara.get(target).abl.get(17) >= 5
        ) {
          // 同一行输出：无后缀 PRINTFORM 连续不换行，末行
          // PRINTFORML 才收行；SIF ABL:31 >= 3 的条件提到语句外取值（#621）
          const recall_dirty = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}把自己的本名和至今为止的性体验` +
              (recall_dirty ? `、甚至连自慰时妄想的内容都` : '') +
              `高兴地讲了出来……`,
          );
          await k7_com_kojo['com-56-9']();
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          await k7_com_kojo['com-56-10']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          await k7_com_kojo['com-56-11']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k7_com_kojo['com-56-12']({ TARGET: target_name });
        }
      } else {
        // 同一行输出：无后缀 PRINTFORM 不换行，各支的
        // PRINTFORML 才收行；第三支也同属这一行。前缀提到
        // 语句外共用——各支自己的语句只列本支，前缀留在里面会多出一段
        // 不属于本支的插值记号（#621）
        const talk_front_5408 = `被${player_name}`;
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k7_com_kojo['com-56-13']({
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
            talk_front_5408 + `搭着话、${target_name}摇着腰说出了下流的话语`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).abl.get(10) >= 5 ||
            EraChara.get(target).talent.get(85)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 也同属一行：两档语调的条件提到语句外取值（#621）
          const excited_5415 =
            EraChara.get(target).tequip.get(11) ||
            EraChara.get(target).tequip.get(13) ||
            EraChara.get(target).tequip.get(14) ||
            EraChara.get(target).tequip.get(15) ||
            EraChara.get(target).tequip.get(16) ||
            EraChara.get(target).tequip.get(17);
          const painful_5417 =
            EraChara.get(target).tequip.get(44) ||
            EraChara.get(target).tequip.get(49);
          await era.print(
            talk_front_5408 +
              `搭着话、${target_name}一边发出` +
              (excited_5415 ? `快乐的` : painful_5417 ? `痛苦的` : '') +
              `的声音、一边拼死的回着话`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await era.print(
            talk_front_5408 + `搭着话、${target_name}融洽的回着话`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          EraChara.get(target).abl.get(10) >= 3
        ) {
          await era.print(
            talk_front_5408 + `搭着话、${target_name}断断续续的回着话`,
          );
        } else {
          await era.print(
            talk_front_5408 + `搭着话、但是${target_name}好像没有认真听…`,
          );
        }
      }
      // CFLAG:357  = 1（变量语义：CFLAG 族，357）
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).tequip.get(53) == 1 &&
        EraChara.get(target).talent.get(153)
      ) {
        await k7_com_kojo['com-56-14']({
          TARGET: target_name,
          MASTER: master_name,
        });

        if (EraChara.get(target).talent.get(85) && era_tflag.get(60)) {
          await k7_com_kojo['com-56-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85)) {
          await k7_com_kojo['com-56-16']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(76) && era_tflag.get(60)) {
          await k7_com_kojo['com-56-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(76)) {
          await k7_com_kojo['com-56-18']({ TARGET: target_name });
        } else if (era_tflag.get(60)) {
          await k7_com_kojo['com-56-19']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-56-20']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).tequip.get(53) == 1) {
        await k7_com_kojo['com-56-21']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k7_com_kojo['com-56-22']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5) &&
          era_tflag.get(60)
        ) {
          await k7_com_kojo['com-56-23']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          rand_n(3) == 0 &&
          (EraChara.get(target).talent.get(89) ||
            EraChara.get(target).abl.get(17) >= 5)
        ) {
          // 同型（SIF ABL:31 >= 3 的条件提到语句外取值；#621）
          const recall_dirty_5470 = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}把自己的本名和至今为止的性体验` +
              (recall_dirty_5470 ? `、甚至连自慰时妄想的内容都` : '') +
              `高兴地讲了出来……`,
          );
          await k7_com_kojo['com-56-24']();
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          await k7_com_kojo['com-56-25']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          await k7_com_kojo['com-56-26']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k7_com_kojo['com-56-27']({ TARGET: target_name });
        }
      } else {
        // 同一行：前缀提到语句外共用，
        // 第三支的片段下面合成一条（#621）
        const talk_front_5485 = `被${player_name}`;
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k7_com_kojo['com-56-28']({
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
            talk_front_5485 + `搭着话、${target_name}摇着腰说出了下流的话语`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).abl.get(10) >= 5 ||
            EraChara.get(target).talent.get(85)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 也同属一行：两档语调的条件提到语句外取值（#621）
          const excited_5492 =
            EraChara.get(target).tequip.get(11) ||
            EraChara.get(target).tequip.get(13) ||
            EraChara.get(target).tequip.get(14) ||
            EraChara.get(target).tequip.get(15) ||
            EraChara.get(target).tequip.get(16) ||
            EraChara.get(target).tequip.get(17);
          const painful_5494 =
            EraChara.get(target).tequip.get(44) ||
            EraChara.get(target).tequip.get(49);
          await era.print(
            talk_front_5485 +
              `搭着话、${target_name}一边发出` +
              (excited_5492 ? `快乐的` : painful_5494 ? `痛苦的` : '') +
              `声音、一边拼死的回着话`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await era.print(
            talk_front_5485 + `搭着话、${target_name}融洽的回着话`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          EraChara.get(target).abl.get(10) >= 3
        ) {
          await era.print(
            talk_front_5485 + `搭着话、${target_name}断断续续的回着话`,
          );
        } else {
          await era.print(
            talk_front_5485 + `搭着话、但是${target_name}好像没有认真听…`,
          );
        }
      }
      return 0;
    }
  }

  /** COM 69：六九式 */
  async com_69(rand) {
    const { target, target_name, player_name, master } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(364) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-69-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-69-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k7_com_kojo['com-69-3']();
      } else {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-69-4']({ TARGET: target_name });
        } else {
          await k7_com_kojo['com-69-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:TARGET:364  = 1（变量语义：CFLAG 族，TARGET:364）
      EraChara.get(target).cflag.set(364, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(364) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-69-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:364  = 5（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(364) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-69-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:364  = 4（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(364) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-69-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:364  = 3（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 3);
      } else if (
        EraChara.get(target).cflag.get(364) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (EraChara.get(master).abl.get(12) > 5) {
          await k7_com_kojo['com-69-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-69-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:364  = 2（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 2);
      }
      return 0;
    }
  }

  /** COM 80：强制口交 */
  async com_80(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(381) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-80-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k7_com_kojo['com-80-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k7_com_kojo['com-80-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:381  = 1（变量语义：CFLAG 族，TARGET:381）
      EraChara.get(target).cflag.set(381, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(381) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-80-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-80-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:381  = 5（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(381) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-80-6']();
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-80-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-80-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:381  = 4（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(381) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-80-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-80-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:381  = 3（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 3);
      } else if (
        EraChara.get(target).cflag.get(381) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-80-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:381  = 2（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 2);
      }
      return 0;
    }
  }

  /** COM 87：穿环 */
  async com_87(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    const p = piercing_state.p; // 跨 CALL TRAIN_MESSAGE_B 存活的全局单字母变量 p（com87() 写入，见 piercing-state.js）

    if (EraChara.get(target).cflag.get(348) == 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) == 1) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k7_com_kojo['com-87-1']({ TARGET: target_name });

          if (p == 1) {
            await k7_com_kojo['com-87-2']({ TARGET: target_name });
          } else if (p == 2) {
            await k7_com_kojo['com-87-3']({ TARGET: target_name });
          } else if (p == 4) {
            await k7_com_kojo['com-87-4']({ TARGET: target_name });
          } else if (p == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k7_com_kojo['com-87-5']({ TARGET: target_name });
            } else {
              await k7_com_kojo['com-87-6']({ TARGET: target_name });
            }
          } else if (p == 16) {
            await k7_com_kojo['com-87-7']({ TARGET: target_name });
          } else if (p == 32) {
            await k7_com_kojo['com-87-8']({ TARGET: target_name });
          } else if (p == 64) {
            await k7_com_kojo['com-87-9']({ TARGET: target_name });
          }
        } else {
          await k7_com_kojo['com-87-10']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k7_com_kojo['com-87-11']({ TARGET: target_name });

          if (p == 1) {
            await k7_com_kojo['com-87-12']({ TARGET: target_name });
          } else if (p == 2) {
            await k7_com_kojo['com-87-13']({ TARGET: target_name });
          } else if (p == 4) {
            await k7_com_kojo['com-87-14']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (p == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k7_com_kojo['com-87-15']({ TARGET: target_name });
            } else {
              await k7_com_kojo['com-87-16']({ TARGET: target_name });
            }
          } else if (p == 16) {
            await k7_com_kojo['com-87-17']({ TARGET: target_name });
          } else if (p == 32) {
            await k7_com_kojo['com-87-18']({ TARGET: target_name });
          } else if (p == 64) {
            await k7_com_kojo['com-87-19']({ TARGET: target_name });
          }
        } else {
          await k7_com_kojo['com-87-20']({ TARGET: target_name });
        }
      } else {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k7_com_kojo['com-87-21']({ TARGET: target_name });

          if (p == 1) {
            await k7_com_kojo['com-87-22']({ TARGET: target_name });
          } else if (p == 2) {
            await k7_com_kojo['com-87-23']({ TARGET: target_name });
          } else if (p == 4) {
            await k7_com_kojo['com-87-24']({ TARGET: target_name });
          } else if (p == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k7_com_kojo['com-87-25']({ TARGET: target_name });
            } else {
              await k7_com_kojo['com-87-26']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          } else if (p == 16) {
            await k7_com_kojo['com-87-27']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (p == 32) {
            await k7_com_kojo['com-87-28']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (p == 64) {
            await k7_com_kojo['com-87-29']({ TARGET: target_name });
          }
        } else {
          await k7_com_kojo['com-87-30']({ TARGET: target_name });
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
          await k7_com_kojo['com-87-31']({ TARGET: target_name });

          if (p == 1) {
            await k7_com_kojo['com-87-32']({ TARGET: target_name });
          } else if (p == 2) {
            await k7_com_kojo['com-87-33']({ TARGET: target_name });
          } else if (p == 4) {
            await k7_com_kojo['com-87-34']({ TARGET: target_name });
          } else if (p == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k7_com_kojo['com-87-35']({ TARGET: target_name });
            } else {
              await k7_com_kojo['com-87-36']({ TARGET: target_name });
            }
          } else if (p == 16) {
            await k7_com_kojo['com-87-37']({ TARGET: target_name });
          } else if (p == 32) {
            await k7_com_kojo['com-87-38']({ TARGET: target_name });
          } else if (p == 64) {
            await k7_com_kojo['com-87-39']({ TARGET: target_name });
          }
        } else {
          await k7_com_kojo['com-87-40']({ TARGET: target_name });
        }
        // CFLAG:348  = 4（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(348) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k7_com_kojo['com-87-41']({ TARGET: target_name });

          if (p == 1) {
            await k7_com_kojo['com-87-42']({ TARGET: target_name });
          } else if (p == 2) {
            await k7_com_kojo['com-87-43']({ TARGET: target_name });
          } else if (p == 4) {
            await k7_com_kojo['com-87-44']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (p == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k7_com_kojo['com-87-45']({ TARGET: target_name });
            } else {
              await k7_com_kojo['com-87-46']({ TARGET: target_name });
            }
          } else if (p == 16) {
            await k7_com_kojo['com-87-47']({ TARGET: target_name });
          } else if (p == 32) {
            await k7_com_kojo['com-87-48']({ TARGET: target_name });
          } else if (p == 64) {
            await k7_com_kojo['com-87-49']({ TARGET: target_name });
          }
        } else {
          await k7_com_kojo['com-87-50']({ TARGET: target_name });
        }
        // CFLAG:348  = 3（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 3);
      } else if (
        EraChara.get(target).cflag.get(348) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k7_com_kojo['com-87-51']({ TARGET: target_name });

          if (p == 1) {
            await k7_com_kojo['com-87-52']({ TARGET: target_name });
          } else if (p == 2) {
            await k7_com_kojo['com-87-53']({ TARGET: target_name });
          } else if (p == 4) {
            await k7_com_kojo['com-87-54']({ TARGET: target_name });
          } else if (p == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k7_com_kojo['com-87-55']({ TARGET: target_name });
            } else {
              await k7_com_kojo['com-87-56']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          } else if (p == 16) {
            await k7_com_kojo['com-87-57']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (p == 32) {
            await k7_com_kojo['com-87-58']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (p == 64) {
            await k7_com_kojo['com-87-59']({ TARGET: target_name });
          }
        } else {
          await k7_com_kojo['com-87-60']({ TARGET: target_name });
        }
        // CFLAG:348  = 2（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 2);
      }
    }
    return 0;
  }

  /** COM 123：乳夹口交 */
  async com_123(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(360) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-123-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-123-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k7_com_kojo['com-123-3']();

        if (era_flag.crazylord_gender == 1) {
          await k7_com_kojo['com-123-4']();
        }
      } else {
        if (era_flag.crazylord_gender == 1) {
          await k7_com_kojo['com-123-5']();
        } else {
          await k7_com_kojo['com-123-6']();
        }
        await k7_com_kojo['com-123-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:360  = 1（变量语义：CFLAG 族，TARGET:360）
      EraChara.get(target).cflag.set(360, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(360) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-123-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:360  = 5（变量语义：CFLAG 族，360）
        EraChara.get(target).cflag.set(360, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(360) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-123-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:360  = 4（变量语义：CFLAG 族，360）
        EraChara.get(target).cflag.set(360, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(360) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-123-10']();

        if (era_flag.crazylord_gender == 1) {
          await k7_com_kojo['com-123-11']();
        } else {
          await k7_com_kojo['com-123-12']();
        }
        // CFLAG:360  = 3（变量语义：CFLAG 族，360）
        EraChara.get(target).cflag.set(360, 3);
      } else if (
        EraChara.get(target).cflag.get(360) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-123-13']();
        // CFLAG:360  = 2（变量语义：CFLAG 族，360）
        EraChara.get(target).cflag.set(360, 2);
      }
      return 0;
    }
  }

  /** COM 124：深喉 */
  async com_124(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(365) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-124-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-124-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k7_com_kojo['com-124-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k7_com_kojo['com-124-4']({ TARGET: target_name });
      }
      // CFLAG:TARGET:365  = 1（变量语义：CFLAG 族，TARGET:365）
      EraChara.get(target).cflag.set(365, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-124-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:365  = 5（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-124-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:365  = 4（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-124-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:365  = 3（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-124-8']({ TARGET: target_name });
        // CFLAG:365  = 2（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 2);
      }
      return 0;
    }
  }

  /** COM 125：口交时自慰 */
  async com_125(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(361) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-125-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-125-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k7_com_kojo['com-125-3']({ TARGET: target_name });
      } else {
        await k7_com_kojo['com-125-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:361  = 1（变量语义：CFLAG 族，TARGET:361）
      EraChara.get(target).cflag.set(361, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(361) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-125-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-125-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:361  = 5（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(361) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-125-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-125-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:361  = 4（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(361) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-125-9']({ TARGET: target_name });
        // CFLAG:361  = 3（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 3);
      } else if (
        EraChara.get(target).cflag.get(361) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-125-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:361  = 2（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 2);
      }
      return 0;
    }
  }

  /** COM 126：手搓口交 */
  async com_126(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(362) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-126-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-126-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k7_com_kojo['com-126-3']({ TARGET: target_name });
      } else {
        await k7_com_kojo['com-126-4']({ TARGET: target_name });
      }
      // CFLAG:TARGET:362  = 1（变量语义：CFLAG 族，TARGET:362）
      EraChara.get(target).cflag.set(362, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(362) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-126-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-126-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:362  = 5（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(362) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await k7_com_kojo['com-126-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k7_com_kojo['com-126-8']({ TARGET: target_name });
        }
        // CFLAG:362  = 4（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(362) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-126-9']({ TARGET: target_name });
        // CFLAG:362  = 3（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 3);
      } else if (
        EraChara.get(target).cflag.get(362) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-126-10']({ TARGET: target_name });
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
      if (EraChara.get(target).talent.get(76) == 1) {
        await k7_com_kojo['com-127-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await k7_com_kojo['com-127-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k7_com_kojo['com-127-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k7_com_kojo['com-127-4']({ TARGET: target_name });
      }
      // CFLAG:TARGET:363  = 1（变量语义：CFLAG 族，TARGET:363）
      EraChara.get(target).cflag.set(363, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-127-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:363  = 5（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-127-6']({ TARGET: target_name });
        // CFLAG:363  = 4（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await k7_com_kojo['com-127-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        // CFLAG:363  = 3（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await k7_com_kojo['com-127-8']({ TARGET: target_name });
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
const kojo_message_com_7 = async (rand) => new KojoK7(7).kojo_message_com(rand);

// 模块装载即登记口上类（#859 起这是本模块唯一的启动副作用：分发按键查工厂，
// 事件接线在 kojo-system.js 一处完成）。
register_kojo(7, KojoK7);

module.exports = {
  KojoK7,
  kojo_message_com_7,
  dog_kojo_7,
  colosseum_kojo_7,
  k7_kojo2,
  self_kojo_k7,
  kojo_message_palamcng_7,
  kojo_message_markcng_7,
  dungeon_ryouzyoku_k7,
  dungeon_ryouzyoku_after_k7,
  benki_koujo_k7,
  dungeon_victory_k7,
  dungeon_attack_k7,
  ntr_koujo_k7,
  exucution_koujo_k7,
  museum_koujo_k7,
  banishment_koujo_k7,
  public_exucution_koujo_k7,
  grotesque_koujo_k7,
  enterenemy_koujo_k7,
  gohoubi_request_koujo_k7,
  gohoubi_after_koujo_k7,
  osioki_koujo_k7,
  gobi_koujo_k7,
};
