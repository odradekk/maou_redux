/* eslint-disable no-irregular-whitespace */
/**
 * @file 银黑桃性格口上 K8：指令口上全量 + 非调教口上。
 *
 * == 头部检查（K8 七道，实测；各文件保持自己的顺序） ==
 *
 * kojo_message_com_8 的检查（本文件顺序）：
 *   1. ASSI > 0 && ASSIPLAY（助手调教）→ 跳过；
 *   2. TEQUIP:45 && SELECTCOM != 45（口塞）→ 跳过；
 *   3. TFLAG:899（失神）→ 跳过；
 *   4. TEQUIP:89（兽奸）→ **岔去本文件真身 dog_kojo_8**；
 *   5. TEQUIP:55（死斗场）→ **岔去本文件真身 colosseum_kojo_8**；
 *   6. TALENT:9 == 1（崩坏）→ 跳过；
 *   7. TEQUIP:90（触手）→ 跳过。
 *
 * == 状态机 ==
 *
 * 调教开始/结束口上按 CFLAG:201（0-9）+ CFLAG:370（魔族化 1/2）+ CFLAG:650
 * （NTR 再捕获）推进（主 EVENTTRAIN 与 k8_kojo2 两段）。指令口上
 * 按 SELECTCOM 平铺、每指令一对 CFLAG:301-400 计数器（语义见 chara-kojo.js
 * 的字段注释，FLAG:7 == 2 时上限旁路、同支每次出声，== 1 时逐阶段各出一次。
 * 简易助手口上（CFLAG:202/203/204）按 NO:ASSI（20/22/23）分派。
 *
 *
 * dog_kojo_8（兽奸）与 colosseum_kojo_8（死斗场）由头部检查直调（真身在
 * 本文件；其余入口各自注册进同名分发族——self_kojo_k8、迷宫四函数
 * （ryouzyoku / ryouzyoku_after / dungeon_victory / dungeon_attack）、
 * benki_koujo_k8、ntr_koujo_k8、结局/处刑六函数（exucution / museum /
 * banishment / public_exucution / grotesque / enterenemy、迎击奖赏三函数
 * （gohoubi_request / gohoubi_after / osioki，后两个的族在
 * ere/kojo/kojo-dungeon-after.js、gobi_koujo_k8。族签名随 K1/K3 先例。
 *
 * == 开发套件访问器 ==
 *
 * 角色表一律走 EraChara.get(cid).<表>.get/set(序号)，不再按域挑门面：
 * CFLAG:201/370/650/202/203/204/301-400 与 CFLAG:16/40/41（初吻对象/
 * 着衣状态/上衣类型）、CFLAG:42（特别服装类型都走 cflag；TALENT/MARK/
 * BASE/TEQUIP/PALAM 等其他角色表同样走各自动态访问器。一维表：FLAG 走
 * era_flag 具名属性（FLAG:7 = kojo_switch、FLAG:37 = clothing_system、
 * FLAG:500 = crazylord_gender、FLAG:62 = benki_behavior；FLAG:108 那个
 * 「口上存在」槽随 了读写；TFLAG 走 era_tflag.get/set。处刑五族的
 * 处分方式/展品编号由分发体作为实参传入，不再经 tflag。
 * TFLAG:18 不在本文件读：GOHOUBI_AFTER_KOUJO_K8 与 OSIOKI_KOUJO_K8 由族
 * 把它当 choice 实参传进来（同 K3）。
 * 例外：调教外事件码 kojo_event.first_kiss_event 是 self-kojo-event 的闭包
 * 承载属性，开发套件没有等价物，保留这条读法。
 *
 * == 实现状态 ==
 *
 * 全部口上均已实现：头部检查、开局/终局口上（CFLAG:201 状态机）、
 * k8_kojo2、指令口上的 com_<编号> 方法（50 个指令，由工厂反查）、dog_kojo_8、
 * colosseum_kojo_8、PALAMCNG/MARKCNG、self_kojo_k8 与全部非调教函数；
 *
 * == 口上子类 ==
 *
 * 文件末尾的 KojoK8 是口上基类（`ere/kojo/kojo-base.js`）的子类：钩子各自转交
 * 本文件的口上本体，注册进工厂后由 `run_kojo` 取实例执行。台词本体没有搬家
 * （迁 .kojo 时整体替换），本票只把「K8 在哪个时机说话」收成一张清单。
 *
 * == 指令口上 ==
 *
 * 指令口上不再是一个按 SELECTCOM 逐段 if 的巨型函数：每个指令一个
 * `com_<编号>` 方法，由工厂的 `run_select_com` 按训练指令枚举
 * （`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND`）反查；头部检查收在
 * `header_checks`，共用读取面由 `bind_ctx(rand)` 提供。模块导出的
 * `kojo_message_com_8` 是薄壳，走基类模板方法（头部检查 → 指令方法）。
 *
 */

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
const k8_event_train_kojo = require('#/kojo/kojo-k8-spade/event-train.kojo');
const k8_event_end_kojo = require('#/kojo/kojo-k8-spade/event-end.kojo');
const k8_palamcng_kojo = require('#/kojo/kojo-k8-spade/palamcng.kojo');
const k8_markcng_kojo = require('#/kojo/kojo-k8-spade/markcng.kojo');
const k8_self_kojo = require('#/kojo/kojo-k8-spade/self.kojo');
const k8_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k8-spade/dungeon-ryouzyoku.kojo');
const k8_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k8-spade/dungeon-ryouzyoku-after.kojo');
const k8_dungeon_victory_kojo = require('#/kojo/kojo-k8-spade/dungeon-victory.kojo');
const k8_dungeon_attack_kojo = require('#/kojo/kojo-k8-spade/dungeon-attack.kojo');
const k8_benki_kojo = require('#/kojo/kojo-k8-spade/benki.kojo');
const k8_colosseum_kojo = require('#/kojo/kojo-k8-spade/colosseum.kojo');
const k8_ntr_kojo = require('#/kojo/kojo-k8-spade/ntr.kojo');
const k8_execution_kojo = require('#/kojo/kojo-k8-spade/execution.kojo');
const k8_museum_kojo = require('#/kojo/kojo-k8-spade/museum.kojo');
const k8_banishment_kojo = require('#/kojo/kojo-k8-spade/banishment.kojo');
const k8_public_execution_kojo = require('#/kojo/kojo-k8-spade/public-execution.kojo');
const k8_enterenemy_kojo = require('#/kojo/kojo-k8-spade/enterenemy.kojo');
const k8_gohoubi_request_kojo = require('#/kojo/kojo-k8-spade/gohoubi-request.kojo');
const k8_gohoubi_after_kojo = require('#/kojo/kojo-k8-spade/gohoubi-after.kojo');
const k8_osioki_kojo = require('#/kojo/kojo-k8-spade/osioki.kojo');
const k8_com_kojo = require('#/kojo/kojo-k8-spade/com.kojo');

/**
 * EVENTTRAIN NORMAL 档：调教开始时的口上。
 *
 * 检查：FLAG:7 <= 0 跳过、TALENT:168 != 1 跳过；此后按
 * CFLAG:201 状态机推进：初调教（0）→ 魔族化（一回のみ）→ NTR 再捕获
 * （CFLAG:650）→ 屈服刻印Lv1/2/3（各一次）→ 淫乱（+魔族化分档）→ 爱慕
 * （+魔族化分档）→ 崩坏 → 崩坏后/助手无/非男性/简易助手（金红桃 20 /
 * 22 / 扶她 23）→ 其余 CALL K8_KOJO2（二回目以降。
 */
async function handle_train() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  // 「TIME == 0 ? 今日 # 今夜」条件文本三元
  const today_or_night = era_flag.time === 0 ? '今日' : '今夜';

  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  // 初調教時 CFLAG:201 == 0
  if (EraChara.get(target).cflag.get(201) === 0) {
    era.drawLine();
    if (EraChara.get(target).talent.get(314) === 9) {
      await k8_event_train_kojo['event-train-1']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(201, 1); // CFLAG:201 = 1
      EraChara.get(target).cflag.set(370, 1); // CFLAG:370 = 1（魔族スイッチ１）
    } else {
      await k8_event_train_kojo['event-train-2']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(201, 1); // CFLAG:201 = 1
    }
    return 1;

    // 魔族化（１回のみ）初回調教後魔族化、陥落前
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).cflag.get(370) === 0 &&
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    await k8_event_train_kojo['event-train-3']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    EraChara.get(target).cflag.set(370, 2); // CFLAG:370 = 2（魔族スイッチ２）
    return 1;

    // NTR再捕獲
  } else if (
    EraChara.get(target).cflag.get(201) >= 1 &&
    EraChara.get(target).cflag.get(650) === 1
  ) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      era.drawLine();
      await k8_event_train_kojo['event-train-4']({ TARGET: target_name });
      EraChara.get(target).cflag.set(650, 0); // （NTRスイッチ解除）
    } else {
      era.drawLine();
      await k8_event_train_kojo['event-train-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(650, 0); // （NTRスイッチ解除）
    }
    return 1;

    // 屈服刻印Lv1
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) === 1
  ) {
    era.drawLine();
    await k8_event_train_kojo['event-train-6']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    EraChara.get(target).cflag.set(201, 2); // CFLAG:201 = 2
    return 1;

    // 屈服刻印Lv2
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) === 2
  ) {
    era.drawLine();
    await k8_event_train_kojo['event-train-7']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    EraChara.get(target).cflag.set(201, 3); // CFLAG:201 = 3
    return 1;

    // 屈服刻印Lv3
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k8_event_train_kojo['event-train-8']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    EraChara.get(target).cflag.set(201, 4); // CFLAG:201 = 4
    return 1;

    // 淫乱
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).talent.get(314) !== 9
  ) {
    era.drawLine();
    await k8_event_train_kojo['event-train-9']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    if (EraChara.get(target).talent.get(0) === 1) {
      await k8_event_train_kojo['event-train-10']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k8_event_train_kojo['event-train-11']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    EraChara.get(target).cflag.set(201, 5); // CFLAG:201 = 5
    return 1;

    // 淫乱+魔族化
  } else if (
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 1
  ) {
    era.drawLine();

    if (EraChara.get(target).cflag.get(370) === 1) {
      // 調教前から魔族
      await k8_event_train_kojo['event-train-12']({ TARGET: target_name });
      if (EraChara.get(target).talent.get(0) === 1) {
        await k8_event_train_kojo['event-train-13']({ TARGET: target_name });
      } else {
        await k8_event_train_kojo['event-train-14']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(201, 6); // CFLAG:201 = 6
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      // 初回調教後に魔族
      await k8_event_train_kojo['event-train-15']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (EraChara.get(target).talent.get(0) === 1) {
        await k8_event_train_kojo['event-train-16']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_event_train_kojo['event-train-17']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(201, 6); // CFLAG:201 = 6
      return 1;
    } else {
      // 陥落後に魔族
      await k8_event_train_kojo['event-train-18']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(201, 6); // CFLAG:201 = 6
      return 1;
    }

    // 爱慕
  } else if (
    EraChara.get(target).cflag.get(201) < 7 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(314) !== 9 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k8_event_train_kojo['event-train-19']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    if (EraChara.get(target).talent.get(0) === 1) {
      await k8_event_train_kojo['event-train-20']({ TARGET: target_name });
    } else {
      await k8_event_train_kojo['event-train-21']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(201, 7); // CFLAG:201 = 7
    return 1;

    // 爱慕+魔族化
  } else if (
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).cflag.get(201) < 8 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();

    if (EraChara.get(target).cflag.get(370) === 1) {
      // 調教前から魔族
      // 同一行输出：SIF 的 PRINT 无后缀，与下一行 PRINTFORMW 同属一行。
      // 条件提到语句外当条件、文本留在输出语句里
      await era.printAndWait(
        (EraChara.get(target).cflag.get(40) === 0 ? `全裸的` : '') +
          `${target_name}单膝跪地，好像是在等待着${player_name}。`,
      );
      await k8_event_train_kojo['event-train-22']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (EraChara.get(target).talent.get(0) === 1) {
        await k8_event_train_kojo['event-train-23']({ TARGET: target_name });
      } else {
        await k8_event_train_kojo['event-train-24']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(201, 8); // CFLAG:201 = 8
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      // 調教後に魔族
      // 与上一段同型
      await era.printAndWait(
        (EraChara.get(target).cflag.get(40) === 0 ? `全裸的` : '') +
          `${target_name}单膝跪地，好像是在等待着${player_name}。`,
      );
      await k8_event_train_kojo['event-train-25']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (EraChara.get(target).talent.get(0) === 1) {
        await k8_event_train_kojo['event-train-26']({ TARGET: target_name });
      } else {
        await k8_event_train_kojo['event-train-27']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(201, 8); // CFLAG:201 = 8
      return 1;
    } else {
      // 陥落後に魔族
      await k8_event_train_kojo['event-train-28']({ TARGET: target_name });
      EraChara.get(target).cflag.set(201, 8); // CFLAG:201 = 8
      return 1;
    }

    // 崩坏
  } else if (
    EraChara.get(target).talent.get(9) === 1 &&
    EraChara.get(target).cflag.get(201) < 9
  ) {
    era.drawLine();
    await k8_event_train_kojo['event-train-29']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 9); // CFLAG:201 = 9
    return 1;

    // 崩坏してたら二回目以降へ飛ぶ
  } else if (EraChara.get(target).talent.get(9) === 1) {
    return k8_kojo2();

    // 助手の有無をチェック（いない場合は二回目以降へ）
  } else if (era_flag.assi < 0) {
    return k8_kojo2();

    // 你が男じゃなかったら二回目以降
  } else if (EraChara.get(0).talent.get(122) === 0) {
    // TALENT:MASTER:122（MASTER 恒角色 0）
    return k8_kojo2();

    // 簡易助手口上：金红桃（NO:ASSI == 20）
  } else if (era_flag.assi === 20) {
    const assi = era_flag.assi;
    const assi_name = chara_name(assi); // %SAVESTR:ASSI%
    era.drawLine();

    if (EraChara.get(target).cflag.get(202) === 0) {
      if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        // 既に爱持ちで爱取得時初口上（陥落イベント）が発生済み
        await k8_event_train_kojo['event-train-30']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(202, 2); // CFLAG:202 = 2
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        // 既に淫乱持ちで淫乱取得時初口上（陥落イベント）が発生済み
        await k8_event_train_kojo['event-train-31']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(202, 2); // CFLAG:202 = 2
      } else {
        // それ以外
        await k8_event_train_kojo['event-train-32']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
        if (EraChara.get(target).cflag.get(16) === -1) {
          // 初吻
          EraChara.get(target).cflag.set(16, 1); // CFLAG:TARGET:16 = 1
          EraChara.get(target).cstr.set(4, assi_name); // CSTR:TARGET:4 = %SAVESTR:ASSI%
          await k8_event_train_kojo['event-train-33']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(202, 1); // CFLAG:202 = 1
      }
      return 1;

      // 二回目以降（爱/淫乱持ち）
    } else if (
      // `CFLAG:202 == 1 && FLAG:7 == 2 && TALENT:85 == 1 || TALENT:76 == 1`
      // 同层混写：旧引擎的 && 与 || 同优先级、左结合，读作
      // `(三项 && ) || 淫乱`——`||` 之后没有 `&&`，两种读法同值。
      // 本文件另两处同形（202/203/204 三阶）。
      (EraChara.get(target).cflag.get(202) === 1 &&
        era_flag.kojo_switch === 2 &&
        EraChara.get(target).talent.get(85) === 1) ||
      EraChara.get(target).talent.get(76) === 1
    ) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k8_event_train_kojo['event-train-34']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(202, 2); // CFLAG:202 = 2
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k8_event_train_kojo['event-train-35']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(202, 2); // CFLAG:202 = 2
      }
      return 1;

      // 二回目以降（三人関係成立後）
    } else if (
      EraChara.get(target).cflag.get(202) === 2 &&
      era_flag.kojo_switch === 2
    ) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k8_event_train_kojo['event-train-36']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k8_event_train_kojo['event-train-37']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
      }
      return 1;

      // それ以外
    } else {
      await k8_event_train_kojo['event-train-38']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      return 1;
    }

    // 簡易助手口上：（NO:ASSI == 22）
  } else if (era_flag.assi === 22) {
    const assi = era_flag.assi;
    const assi_name = chara_name(assi); // %SAVESTR:ASSI%
    era.drawLine();

    if (EraChara.get(target).cflag.get(203) === 0) {
      if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k8_event_train_kojo['event-train-39']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(203, 2); // CFLAG:203 = 2
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k8_event_train_kojo['event-train-40']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(203, 2); // CFLAG:203 = 2
      } else {
        await k8_event_train_kojo['event-train-41']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(203, 1); // CFLAG:203 = 1
      }
      return 1;
    } else if (
      (EraChara.get(target).cflag.get(203) === 1 &&
        era_flag.kojo_switch === 2 &&
        EraChara.get(target).talent.get(85) === 1) ||
      EraChara.get(target).talent.get(76) === 1
    ) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k8_event_train_kojo['event-train-42']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(203, 2); // CFLAG:203 = 2
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait(
          `「呵呵呵、被魔王大人抱真是太棒了、接下来${today_or_night}跟你一起sex也行啊${heart(1)}」`,
        );
        await k8_event_train_kojo['event-train-43']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(203, 2); // CFLAG:203 = 2
      }
      return 1;
    } else if (
      EraChara.get(target).cflag.get(203) === 2 &&
      era_flag.kojo_switch === 2
    ) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k8_event_train_kojo['event-train-44']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k8_event_train_kojo['event-train-45']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
      }
      return 1;
    } else {
      await k8_event_train_kojo['event-train-46']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      return 1;
    }

    // 簡易助手口上：扶她（NO:ASSI == 23，TALENT:ASSI:121 检查）
  } else if (era_flag.assi === 23) {
    const assi = era_flag.assi;
    const assi_name = chara_name(assi); // %SAVESTR:ASSI%
    if (EraChara.get(assi).talent.get(121) === 0) {
      return 0;
    }
    era.drawLine();

    if (EraChara.get(target).cflag.get(204) === 0) {
      if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k8_event_train_kojo['event-train-47']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(204, 2); // CFLAG:204 = 2
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        await k8_event_train_kojo['event-train-48']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(204, 2); // CFLAG:204 = 2
      } else {
        await k8_event_train_kojo['event-train-49']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(204, 1); // CFLAG:204 = 1
      }
      return 1;
    } else if (
      (EraChara.get(target).cflag.get(204) === 1 &&
        era_flag.kojo_switch === 2 &&
        EraChara.get(target).talent.get(85) === 1) ||
      EraChara.get(target).talent.get(76) === 1
    ) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k8_event_train_kojo['event-train-50']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(204, 2); // CFLAG:204 = 2
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k8_event_train_kojo['event-train-51']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        EraChara.get(target).cflag.set(204, 2); // CFLAG:204 = 2
      }
      return 1;
    } else if (
      EraChara.get(target).cflag.get(204) === 2 &&
      era_flag.kojo_switch === 2
    ) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k8_event_train_kojo['event-train-52']({ ASSISTANT: assi_name });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k8_event_train_kojo['event-train-53']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
      }
      return 1;
    } else {
      await k8_event_train_kojo['event-train-54']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      return 1;
    }

    // それ以外（未知助手）→ 二回目以降
  } else {
    return k8_kojo2();
  }
}

/**
 * k8_kojo2：调教开始口上的二回目以降（崩坏後の逗留分岐、
 * 反抗/屈服刻印各档、淫乱・爱慕の二巡目——含着装分岐与魔族分岐。
 *
 * @returns {number} 0 或 1（RETURN 值；未来若有调用方读取，保留数值）
 */
async function k8_kojo2() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const rand_n = default_rand;
  // 「TIME == 0 ? 今日 # 今夜」/「TIME == 0 ? 今日 # 今宵」条件文本三元
  const today_or_night = era_flag.time === 0 ? '今日' : '今夜';
  const today_or_eve = era_flag.time === 0 ? '今日' : '今宵';

  // 崩坏
  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    era.drawLine();
    await k8_event_train_kojo['repeat-1']({ TARGET: target_name });
    return 1;

    // 反抗刻印Lv3
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();
    await k8_event_train_kojo['repeat-2']({ TARGET: target_name });
    return 1;

    // 屈服刻印Lv0
  } else if (
    EraChara.get(target).mark.get(2) === 0 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();
    await k8_event_train_kojo['repeat-3']({ TARGET: target_name });
    return 1;

    // 屈服刻印Lv1
  } else if (
    EraChara.get(target).mark.get(2) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();
    await k8_event_train_kojo['repeat-4']({ TARGET: target_name });
    return 1;

    // 屈服刻印Lv2
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();
    await k8_event_train_kojo['repeat-5']({ TARGET: target_name });
    return 1;

    // 屈服刻印Lv3＋爱/淫乱無し
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();
    await k8_event_train_kojo['repeat-6']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;

    // 淫乱（服分岐 + 魔族分岐）
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();

    // 服分岐優先（着衣設定無しの場合は進む）
    if (era_flag.clothing_system !== 0) {
      if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 1
      ) {
        // 普段着・スカートタイプ（模板未填写：此装束无台词，保持空输出）
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 101
      ) {
        // 普段着・ズボンタイプ（模板未填写：此装束无台词，保持空输出）
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 209
      ) {
        // メイド服
        await k8_event_train_kojo['repeat-7']({ TARGET: target_name });
        await era.printAndWait(`「主人、${today_or_eve}的侍奉要怎么样呢？」`);
        // 同一行输出：无后缀 PRINTFORM + PRINTDATA 随机色 + PRINTW 收行。
        // 随机色夹在中间，不能进 ${} 槽（槽位序只认 %…% 记号），按串接取值
        // PRINTDATA/DATAFORM 白/赤/黒/青/ENDDATA（等概率随机选一）
        await era.printAndWait(
          `${target_name}把裙子卷了起来露出内衣。今日的内衣的颜色是` +
            ['白', '赤', '黑', '青'][rand_n(4)] +
            `的样子。`,
        );
        await k8_event_train_kojo['repeat-8']();
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 203
      ) {
        // 妓女のドレス
        await k8_event_train_kojo['repeat-9']({ TARGET: target_name });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 254
      ) {
        // バニースーツ
        await era.printAndWait(
          `${today_or_night}，${target_name}要穿着蓝色的兔女郎服进行侍奉的样子。`,
        );
        await k8_event_train_kojo['repeat-10']({ TARGET: target_name });
        return 1;
      }
    }

    // 魔族
    if (EraChara.get(target).talent.get(314) === 9) {
      if (rand_n(3) === 0) {
        await k8_event_train_kojo['repeat-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k8_event_train_kojo['repeat-12']();
      } else {
        await k8_event_train_kojo['repeat-13']();
      }
    } else {
      // それ以外
      if (rand_n(3) === 0) {
        await k8_event_train_kojo['repeat-14']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k8_event_train_kojo['repeat-15']();
      } else {
        await k8_event_train_kojo['repeat-16']();
      }
    }
    return 1;

    // 爱慕（服分岐 + 魔族分岐）
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();

    // 服分岐優先
    if (era_flag.clothing_system !== 0) {
      if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 1
      ) {
        // 普段着・スカートタイプ（模板未填写：此装束无台词，保持空输出）
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 101
      ) {
        // 普段着・ズボンタイプ（模板未填写：此装束无台词，保持空输出）
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 209
      ) {
        // メイド服
        await k8_event_train_kojo['repeat-17']({ TARGET: target_name });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 203
      ) {
        // 妓女のドレス
        await k8_event_train_kojo['repeat-18']({ TARGET: target_name });
        await era.printAndWait(
          `「这、这么猥琐的衣服让我穿着什么的…${today_or_night}可以好好期待吗？」`,
        );
        await k8_event_train_kojo['repeat-19']({ TARGET: target_name });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 254
      ) {
        // バニースーツ
        await era.printAndWait(
          `${today_or_night}，${target_name}要穿着蓝色的兔女郎服进行侍奉的样子。`,
        );
        await k8_event_train_kojo['repeat-20']({ TARGET: target_name });
        return 1;
      }
    }

    // 魔族
    if (EraChara.get(target).talent.get(314) === 9) {
      if (rand_n(3) === 0) {
        await k8_event_train_kojo['repeat-21']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k8_event_train_kojo['repeat-22']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_event_train_kojo['repeat-23']({ TARGET: target_name });
      }
    } else {
      // それ以外
      if (rand_n(3) === 0) {
        await k8_event_train_kojo['repeat-24']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k8_event_train_kojo['repeat-25']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_event_train_kojo['repeat-26']({ TARGET: target_name });
      }
    }
    return 1;
  }
  return 0;
}

/**
 * EVENTEND NORMAL 档：调教结束时的口上。
 * 检查：FLAG:7、TALENT:168、BASE:0（死亡跳过）。
 */
async function handle_end() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%

  if (era_flag.kojo_switch <= 0) {
    return 0;
  }
  if (EraChara.get(target).base.get(0) <= 0) {
    return 0;
  }

  // 崩坏
  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    era.drawLine();
    await k8_event_end_kojo['event-end-1']({ TARGET: target_name });
    return 1;

    // 反抗刻印Lv3+爱無
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    EraChara.get(target).talent.get(76) === 0 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k8_event_end_kojo['event-end-2']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;

    // 屈服刻印Lv1以下+爱無
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    EraChara.get(target).talent.get(76) === 0 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k8_event_end_kojo['event-end-3']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;

    // 屈服刻印Lv2+爱無
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(76) === 0 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k8_event_end_kojo['event-end-4']({ TARGET: target_name });
    return 1;

    // 屈服刻印Lv3+爱無
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(76) === 0 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k8_event_end_kojo['event-end-5']({ TARGET: target_name });
    return 1;

    // 淫乱(体力500以上)
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();
    await k8_event_end_kojo['event-end-6']({ TARGET: target_name });
    return 1;

    // 淫乱(体力500未満)
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    era.drawLine();
    await k8_event_end_kojo['event-end-7']({ TARGET: target_name });
    return 1;

    // 爱慕(体力500以上)
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();
    await k8_event_end_kojo['event-end-8']({ TARGET: target_name });
    return 1;

    // 爱慕(体力500未満)
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    era.drawLine();
    await k8_event_end_kojo['event-end-9']({ TARGET: target_name });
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
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const rand_n = rand ?? default_rand;
  return {
    target,
    target_name,
    player_name,
    rand_n,
  };
}

/**
 * dog_kojo_8：兽奸 PLAY 的专用口上（头部检查 TEQUIP:89 岔入）。
 * 与主 COM_8 同构：SELECTCOM 0/1/5/6/9/21/27/30/31/34/37/43/56 各支 +
 * 牝犬（TALENT:136）分档。**全部 PRINTFORMW/PRINTFORML 均为空参数**
 * （兽奸对白整段未填写，仅保留状态机骨架，逐行核对确认，
 * 不补写台词）；CFLAG 计数器与主 COM_8 对应指令共用同一存储（301=爱抚、
 * 302=舔阴、306=胸爱抚、307=接吻、310=舔肛、322=背后位、328=背后位肛交、
 * 331=手淫、332=口交_奴、335=骑乘位、338=肛门侍奉、344=眼罩、357=交谈，
 * 兽奸眼罩终了时另写 444。
 *
 * @param {(n: number) => number} [rand] RAND:N 随机源
 * @returns {Promise<number>} 0
 */
async function dog_kojo_8(rand) {
  const target = era_flag.target;
  const rand_n = rand ?? default_rand;

  if (era_flag.selectcom === 0) {
    // 兽奸爱撫 CFLAG:301
    if (EraChara.get(target).cflag.get(301) === 0) {
      // 初めて（台词未填写，输出空行）
      if (EraChara.get(target).mark.get(2) >= 2) {
        await era.printAndWait(''); // 屈服刻印Lv2以上
      } else {
        await era.printAndWait(''); // それ以外
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else if (
      EraChara.get(target).talent.get(136) === 1 &&
      (EraChara.get(target).cflag.get(301) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 牝犬
      await era.printAndWait('');
      EraChara.get(target).cflag.set(301, 7);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await era.printAndWait('');
      EraChara.get(target).cflag.set(301, 6);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await era.printAndWait('');
      EraChara.get(target).cflag.set(301, 5);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await era.printAndWait('');
      EraChara.get(target).cflag.set(301, 4);
    } else if (
      EraChara.get(target).mark.get(2) === 2 &&
      (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv2
      await era.printAndWait('');
      EraChara.get(target).cflag.set(301, 3);
    } else if (
      EraChara.get(target).mark.get(2) <= 1 &&
      (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
    ) {
      // それ以外
      await era.printAndWait('');
      EraChara.get(target).cflag.set(301, 2);
    }
    return 0;
  }

  if (era_flag.selectcom === 1) {
    // 兽奸舔阴 CFLAG:302
    if (EraChara.get(target).cflag.get(302) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(0) === 1) {
        await era.printAndWait(''); // 处女
      } else {
        await era.printAndWait(''); // それ以外
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else if (
      EraChara.get(target).talent.get(136) === 1 &&
      (EraChara.get(target).cflag.get(302) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 牝犬
      await era.printAndWait('');
      EraChara.get(target).cflag.set(302, 6);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await era.printAndWait('');
      EraChara.get(target).cflag.set(302, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await era.printAndWait('');
      EraChara.get(target).cflag.set(302, 4);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await era.printAndWait('');
      EraChara.get(target).cflag.set(302, 3);
    } else if (
      EraChara.get(target).cflag.get(302) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（屈服刻印Lv3未満）
      await era.printAndWait('');
      EraChara.get(target).cflag.set(302, 2);
    }
    return 0;
  }

  if (era_flag.selectcom === 5) {
    // 兽奸胸爱撫 CFLAG:306
    if (EraChara.get(target).cflag.get(306) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(''); // 爱慕
      } else {
        await era.printAndWait(''); // それ以外（爱無し）
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else if (
      EraChara.get(target).talent.get(136) === 1 &&
      (EraChara.get(target).cflag.get(306) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 牝犬
      await era.printAndWait('');
      EraChara.get(target).cflag.set(306, 6);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await era.printAndWait('');
      EraChara.get(target).cflag.set(306, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await era.printAndWait('');
      EraChara.get(target).cflag.set(306, 4);
    } else if (
      EraChara.get(target).abl.get(1) >= 3 &&
      (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // B感觉Lv3以上
      await era.printAndWait('');
      EraChara.get(target).cflag.set(306, 3);
    } else if (
      EraChara.get(target).cflag.get(306) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、B感觉Lv3未満）
      await era.printAndWait('');
      EraChara.get(target).cflag.set(306, 2);
    }
    return 0;
  }

  if (era_flag.selectcom === 6) {
    // 兽奸キス CFLAG:307
    if (EraChara.get(target).cflag.get(307) === 0 && era_tflag.get(13)) {
      // 初吻
      if (EraChara.get(target).talent.get(136) === 1) {
        await era.printAndWait(''); // 牝犬
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait(''); // 淫乱
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(''); // 爱慕
      } else {
        await era.printAndWait(''); // それ以外
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      // （調教で和）初めて
      if (EraChara.get(target).talent.get(136) === 1) {
        await era.printAndWait(''); // 牝犬
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait(''); // 淫乱
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(''); // 爱慕
      } else {
        await era.printAndWait(''); // それ以外
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (
      EraChara.get(target).talent.get(136) === 1 &&
      (EraChara.get(target).cflag.get(307) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 二回目以降·牝犬
      await era.printAndWait('');
      EraChara.get(target).cflag.set(307, 6);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await era.printAndWait('');
      EraChara.get(target).cflag.set(307, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await era.printAndWait('');
      EraChara.get(target).cflag.set(307, 4);
    } else if (
      EraChara.get(target).abl.get(10) >= 2 &&
      (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 顺从Lv2以上
      await era.printAndWait('');
      EraChara.get(target).cflag.set(307, 3);
    } else if (
      EraChara.get(target).cflag.get(307) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await era.printAndWait('');
      EraChara.get(target).cflag.set(307, 2);
    }
    return 0;
  }

  if (era_flag.selectcom === 9) {
    // 兽奸舔肛 CFLAG:310
    if (EraChara.get(target).cflag.get(310) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(136) === 1) {
        await era.printAndWait(''); // 牝犬
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait(''); // 淫乱
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(''); // 爱慕
      } else {
        await era.printAndWait(''); // それ以外（爱無し）
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else if (
      EraChara.get(target).talent.get(136) === 1 &&
      (EraChara.get(target).cflag.get(310) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 牝犬
      await era.printAndWait('');
      EraChara.get(target).cflag.set(310, 6);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await era.printAndWait('');
      EraChara.get(target).cflag.set(310, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await era.printAndWait('');
      EraChara.get(target).cflag.set(310, 4);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await era.printAndWait('');
      EraChara.get(target).cflag.set(310, 3);
    } else if (
      EraChara.get(target).cflag.get(310) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（屈服刻印Lv3未満）
      await era.printAndWait('');
      EraChara.get(target).cflag.set(310, 2);
    }
    return 0;
  }

  if (era_flag.selectcom === 21) {
    // 兽奸背后位 CFLAG:322
    if (EraChara.get(target).cflag.get(322) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(0) === 1) {
        // 处女
        if (EraChara.get(target).talent.get(136) === 1) {
          await era.printAndWait(''); // 牝犬
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait(''); // 淫乱
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait(''); // 爱慕
        } else {
          await era.printAndWait(''); // それ以外
        }
      } else {
        // 非处女
        if (EraChara.get(target).talent.get(136) === 1) {
          await era.printAndWait(''); // 牝犬
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait(''); // 淫乱
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait(''); // 爱慕
        } else {
          await era.printAndWait(''); // それ以外
        }
      }
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else if (
      EraChara.get(target).talent.get(136) === 1 &&
      (EraChara.get(target).cflag.get(322) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 牝犬（RAND:3 三选一，三档台词均未填写，输出空行）
      if (rand_n(3) === 0) {
        await era.printAndWait('');
      } else if (rand_n(2) === 0) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(322, 7);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      if (rand_n(3) === 0) {
        await era.printAndWait('');
      } else if (rand_n(2) === 0) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(322, 6);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      if (rand_n(3) === 0) {
        await era.printAndWait('');
      } else if (rand_n(2) === 0) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(322, 5);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).abl.get(2) >= 3 &&
      (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3＋V感觉Lv3以上
      await era.printAndWait('');
      EraChara.get(target).cflag.set(322, 4);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await era.printAndWait('');
      EraChara.get(target).cflag.set(322, 3);
    } else if (
      EraChara.get(target).cflag.get(322) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await era.printAndWait('');
      EraChara.get(target).cflag.set(322, 2);
    }
    return 0;
  }

  if (era_flag.selectcom === 27) {
    // 兽奸背后位アナル CFLAG:328
    if (EraChara.get(target).cflag.get(328) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(136) === 1) {
        await era.printAndWait(''); // 牝犬
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait(''); // 淫乱
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(''); // 爱慕
      } else {
        await era.printAndWait(''); // それ以外（爱無し）
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else if (
      EraChara.get(target).talent.get(136) === 1 &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 牝犬＋A感觉Lv3以上（RAND:2 二选一，两档台词均未填写，输出空行）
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
      // 淫乱＋A感觉Lv3以上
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
      // 爱＋A感觉Lv3以上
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
      // 爱慕
      await era.printAndWait('');
      EraChara.get(target).cflag.set(328, 4);
    } else if (
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // A感觉Lv3以上
      await era.printAndWait('');
      EraChara.get(target).cflag.set(328, 3);
    } else if (
      EraChara.get(target).cflag.get(328) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、A感觉Lv3未満）
      await era.printAndWait('');
      EraChara.get(target).cflag.set(328, 2);
    }
    return 0;
  }

  if (era_flag.selectcom === 30) {
    // 兽奸手淫 CFLAG:331
    if (EraChara.get(target).cflag.get(331) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait(''); // 淫乱
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(''); // 爱慕
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait(''); // 侍奉精神Lv3以上
      } else {
        await era.printAndWait(''); // それ以外（侍奉精神Lv3未満）
      }
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else if (
      EraChara.get(target).talent.get(136) === 1 &&
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(331) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 牝犬＋侍奉精神Lv3以上（RAND:2 二选一）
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
      // 淫乱＋侍奉精神Lv3以上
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
      // 爱＋侍奉精神Lv5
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
      // 爱＋侍奉精神Lv3以上
      await era.printAndWait('');
      EraChara.get(target).cflag.set(331, 4);
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上
      await era.printAndWait('');
      EraChara.get(target).cflag.set(331, 3);
    } else if (
      EraChara.get(target).cflag.get(331) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（侍奉精神Lv3未満）
      await era.printAndWait('');
      EraChara.get(target).cflag.set(331, 2);
    }
    return 0;
  }

  if (era_flag.selectcom === 31) {
    // 兽奸口交 CFLAG:332
    if (EraChara.get(target).cflag.get(332) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait(''); // 淫乱
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(''); // 爱慕
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait(''); // 侍奉精神Lv3以上
      } else {
        await era.printAndWait(''); // それ以外（侍奉精神Lv3未満）
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else if (
      EraChara.get(target).talent.get(136) === 1 &&
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 牝犬＋侍奉精神Lv5
      await era.printAndWait('');
      EraChara.get(target).cflag.set(332, 7);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋侍奉精神Lv5
      await era.printAndWait('');
      EraChara.get(target).cflag.set(332, 6);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await era.printAndWait('');
      EraChara.get(target).cflag.set(332, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋侍奉精神Lv5
      await era.print('');
      await era.printAndWait('');
      EraChara.get(target).cflag.set(332, 4);
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上
      await era.print('');
      await era.printAndWait('');
      EraChara.get(target).cflag.set(332, 3);
    } else if (
      EraChara.get(target).cflag.get(332) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（侍奉精神Lv3未満）
      await era.printAndWait('');
      EraChara.get(target).cflag.set(332, 2);
    }
    return 0;
  }

  if (era_flag.selectcom === 34) {
    // 兽奸骑乘位 CFLAG:335
    if (EraChara.get(target).cflag.get(335) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(0) === 1) {
        // 处女
        if (EraChara.get(target).talent.get(136) === 1) {
          await era.printAndWait(''); // 牝犬
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait(''); // 淫乱
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait(''); // 爱慕
        } else {
          await era.printAndWait(''); // それ以外（爱無し）
        }
      } else {
        // 非处女
        if (EraChara.get(target).talent.get(136) === 1) {
          await era.printAndWait(''); // 牝犬
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait(''); // 淫乱
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait(''); // 爱慕
        } else {
          await era.printAndWait(''); // それ以外
        }
      }
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else if (
      EraChara.get(target).talent.get(136) === 1 &&
      (EraChara.get(target).cflag.get(335) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 牝犬（RAND:3 三选一）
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
      // 淫乱（RAND:4 四选一）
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
      // 爱慕（RAND:4 四选一，首档 PRINTFORML，其余 PRINTFORMW）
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
      // 屈服刻印Lv3＋V感觉Lv3以上（RAND:4 四选一）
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
      // 屈服刻印Lv3
      await era.print('');
      await era.printAndWait('');
      EraChara.get(target).cflag.set(335, 3);
    } else if (
      EraChara.get(target).cflag.get(335) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、顺从Lv5未満——注释写"顺从"，实际条件只看 CFLAG 取值）
      await era.printAndWait('');
      EraChara.get(target).cflag.set(335, 2);
    }
    return 0;
  }

  if (era_flag.selectcom === 37) {
    // 兽奸肛门侍奉 CFLAG:338
    if (EraChara.get(target).cflag.get(338) === 0) {
      // 初めて
      if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait(''); // 侍奉精神Lv3以上
      } else {
        await era.printAndWait(''); // それ以外（侍奉精神Lv3未満）
      }
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else if (
      EraChara.get(target).talent.get(136) === 1 &&
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(338) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 牝犬＋侍奉精神Lv5
      await era.printAndWait('');
      EraChara.get(target).cflag.set(338, 6);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋侍奉精神Lv5
      await era.printAndWait('');
      EraChara.get(target).cflag.set(338, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋侍奉精神Lv5（仅一句 PRINTFORML，无 PRINTFORMW 收尾）
      await era.print('');
      EraChara.get(target).cflag.set(338, 4);
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上
      await era.printAndWait('');
      EraChara.get(target).cflag.set(338, 3);
    } else if (
      EraChara.get(target).cflag.get(338) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（侍奉精神Lv3未満）
      await era.printAndWait('');
      EraChara.get(target).cflag.set(338, 2);
    }
    return 0;
  }

  if (era_flag.selectcom === 43 && EraChara.get(target).tequip.get(43)) {
    // 兽奸眼罩 開始時 CFLAG:344
    if (EraChara.get(target).cflag.get(344) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(136) === 1) {
        await era.printAndWait(''); // 牝犬
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait(''); // 淫乱
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(''); // 爱慕
      } else {
        await era.printAndWait(''); // それ以外
      }
      EraChara.get(target).cflag.set(344, 1);
      return 0;
    } else if (
      EraChara.get(target).talent.get(136) === 1 &&
      (EraChara.get(target).cflag.get(344) <= 9 || era_flag.kojo_switch === 2)
    ) {
      // 牝犬
      await era.printAndWait('');
      EraChara.get(target).cflag.set(344, 10);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(21) >= 5 &&
      (EraChara.get(target).cflag.get(344) <= 8 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋受虐狂っ気Lv5以上
      await era.printAndWait('');
      EraChara.get(target).cflag.set(344, 9);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(21) >= 3 &&
      (EraChara.get(target).cflag.get(344) <= 7 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋受虐狂っ気Lv3以上
      await era.printAndWait('');
      EraChara.get(target).cflag.set(344, 8);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(344) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await era.printAndWait('');
      EraChara.get(target).cflag.set(344, 7);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(21) >= 5 &&
      (EraChara.get(target).cflag.get(344) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋受虐狂っ気Lv5以上
      await era.printAndWait('');
      EraChara.get(target).cflag.set(344, 6);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(21) >= 3 &&
      (EraChara.get(target).cflag.get(344) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋受虐狂っ気Lv3以上
      await era.printAndWait('');
      EraChara.get(target).cflag.set(344, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(344) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await era.printAndWait('');
      EraChara.get(target).cflag.set(344, 4);
    } else if (
      EraChara.get(target).abl.get(21) >= 3 &&
      (EraChara.get(target).cflag.get(344) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 受虐狂っ気Lv3以上
      await era.printAndWait('');
      EraChara.get(target).cflag.set(344, 3);
    } else if (
      EraChara.get(target).cflag.get(344) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await era.printAndWait('');
      EraChara.get(target).cflag.set(344, 2);
    }
    return 0;
  } else if (
    era_flag.selectcom === 43 &&
    EraChara.get(target).tequip.get(43) === 0
  ) {
    // 兽奸眼罩 終了時 CFLAG:444
    if (
      EraChara.get(target).talent.get(136) === 1 &&
      (EraChara.get(target).cflag.get(444) < 3 || era_flag.kojo_switch === 2)
    ) {
      // 牝犬
      await era.printAndWait('');
      EraChara.get(target).cflag.set(444, 4);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(444) < 3 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await era.printAndWait('');
      EraChara.get(target).cflag.set(444, 3);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(444) < 2 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await era.printAndWait('');
      EraChara.get(target).cflag.set(444, 2);
    } else if (
      EraChara.get(target).cflag.get(444) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await era.printAndWait('');
      EraChara.get(target).cflag.set(444, 1);
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    // 兽奸会話 CFLAG:357（源注释：狗不能对话，仅有自我介绍）
    if (EraChara.get(target).cflag.get(357) === 0) {
      // 初めて
      if (EraChara.get(target).tequip.get(53)) {
        // ビデオ自己紹介
        if (EraChara.get(target).talent.get(136) === 1) {
          await era.printAndWait(''); // 牝犬
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait(''); // 淫乱
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait(''); // 爱慕
        } else {
          await era.printAndWait(''); // それ以外
        }
      }
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else if (EraChara.get(target).tequip.get(53)) {
      // 二回目以降·ビデオ自己紹介（无摄像分支时直接跳过，不打印任何文本）
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(357) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(''); // 牝犬
        EraChara.get(target).cflag.set(357, 5);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(357) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(''); // 淫乱
        EraChara.get(target).cflag.set(357, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(357) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(''); // 爱慕
        EraChara.get(target).cflag.set(357, 3);
      } else if (
        EraChara.get(target).cflag.get(357) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait(''); // それ以外
        EraChara.get(target).cflag.set(357, 2);
      }
    }
    return 0;
  }

  return 0;
}

/**
 * kojo_message_palamcng_8：参数变动口上（FLAG:7 > 0 才达）。
 * 检查：助手调教、口塞、失神、崩坏、兽奸、触手、死斗场。P/A
 * 局部在每支内计算。首次润滑/欲情/耻情/恐怖 Lv2（CFLAG:221-224）、首次
 * 阴蒂/私处/肛门/乳房绝顶（CFLAG:225-228，NOWEX:0-3）、处女丧失（CFLAG:229）。
 */
async function kojo_message_palamcng_8(rand) {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  let p = 0;
  let a_up = 0;
  const rand_n = rand ?? default_rand;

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

  // 初めて润滑がLV2超えた CFLAG:221
  p = EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3);
  if (p > PALAMLV[2] && EraChara.get(target).cflag.get(221) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      // 爱慕
      if (era_flag.selectcom === 50) {
        // 润滑液を使った場合
        await k8_palamcng_kojo['palamcng-1']();
      } else {
        // それ以外
        await k8_palamcng_kojo['palamcng-2']();
      }
    } else {
      // それ以外
      if (era_flag.selectcom === 50) {
        // 润滑液を使った場合
        await k8_palamcng_kojo['palamcng-3']();
      } else {
        // それ以外
        await k8_palamcng_kojo['palamcng-4']();
      }
    }
    EraChara.get(target).cflag.set(221, 1); // CFLAG:TARGET:221 = 1
  }

  // 初めて欲情がLV2超えた CFLAG:222
  p = EraChara.get(target).param.get(5) + EraChara.get(target).delta.get(5);
  if (p > PALAMLV[2] && EraChara.get(target).cflag.get(222) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      // 爱慕
      if (era_flag.selectcom === 51) {
        // 媚药を使った場合
        await k8_palamcng_kojo['palamcng-5']();
      } else {
        // それ以外
        await k8_palamcng_kojo['palamcng-6']();
      }
    } else {
      // それ以外
      if (era_flag.selectcom === 51) {
        // 媚药を使った場合
        await k8_palamcng_kojo['palamcng-7']();
      } else {
        // それ以外
        await k8_palamcng_kojo['palamcng-8']();
      }
    }
    EraChara.get(target).cflag.set(222, 1); // CFLAG:222 = 1
  }

  // 初めて耻情がLV2超えた CFLAG:223
  p = EraChara.get(target).param.get(8) + EraChara.get(target).delta.get(8); // PALAM:8 走 param 动态访问器
  if (p > PALAMLV[2] && EraChara.get(target).cflag.get(223) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      // 爱慕
      await k8_palamcng_kojo['palamcng-9']();
    } else {
      // それ以外
      await k8_palamcng_kojo['palamcng-10']();
    }
    EraChara.get(target).cflag.set(223, 1); // CFLAG:223 = 1
  }

  // 初めて恐怖がLV2超えた CFLAG:224
  p = EraChara.get(target).param.get(10) + EraChara.get(target).delta.get(10); // PALAM:10 走 param 动态访问器
  if (p > PALAMLV[2] && EraChara.get(target).cflag.get(224) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      // 爱慕
      await k8_palamcng_kojo['palamcng-11']();
    } else {
      // それ以外
      await k8_palamcng_kojo['palamcng-12']();
    }
    EraChara.get(target).cflag.set(224, 1); // CFLAG:224 = 1
  }

  // 初めて阴蒂绝顶 CFLAG:225
  if (
    EraChara.get(target).nowex.get(0) > 0 &&
    EraChara.get(target).cflag.get(225) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      // 爱慕
      await k8_palamcng_kojo['palamcng-13']({ TARGET: target_name });
    } else {
      // それ以外
      await k8_palamcng_kojo['palamcng-14']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(225, 1); // CFLAG:225 = 1
  }

  // 初めて私处绝顶 CFLAG:226
  if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      // 淫乱
      await k8_palamcng_kojo['palamcng-15']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      // 爱慕
      await k8_palamcng_kojo['palamcng-16']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      // それ以外
      await k8_palamcng_kojo['palamcng-17']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(226, 1); // CFLAG:TARGET:226 = 1
  } else if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) === 1
  ) {
    // 私处绝顶二度目以降
    if (EraChara.get(target).talent.get(76) === 1 && era_tflag.get(60) === 1) {
      // 淫乱+挿しっぱ无
      await k8_palamcng_kojo['palamcng-18']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      era_tflag.get(60) === 1
    ) {
      // 爱慕+挿しっぱ无
      await k8_palamcng_kojo['palamcng-19']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else if (era_tflag.get(60) === 1) {
      // 刺しっぱ无
      await k8_palamcng_kojo['palamcng-20']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
  }

  // 初めて肛门绝顶 CFLAG:227
  if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      // 淫乱
      await k8_palamcng_kojo['palamcng-21']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      // 爱慕
      await k8_palamcng_kojo['palamcng-22']({ TARGET: target_name });
    } else {
      // それ以外
      await k8_palamcng_kojo['palamcng-23']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(227, 1); // CFLAG:227 = 1
  } else if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) === 1
  ) {
    // 肛门绝顶二度目以降
    if (EraChara.get(target).talent.get(76) === 1) {
      // 淫乱
      await k8_palamcng_kojo['palamcng-24']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      // 爱慕
      await k8_palamcng_kojo['palamcng-25']({ TARGET: target_name });
    } else {
      // それ以外
      await k8_palamcng_kojo['palamcng-26']({ TARGET: target_name });
    }
  }

  // 初めて乳房绝顶 CFLAG:228
  if (
    EraChara.get(target).nowex.get(3) > 0 &&
    EraChara.get(target).cflag.get(228) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      // 爱慕
      await k8_palamcng_kojo['palamcng-27']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      // それ以外
      await k8_palamcng_kojo['palamcng-28']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    EraChara.get(target).cflag.set(228, 1); // CFLAG:TARGET:228 = 1
  } else if (
    EraChara.get(target).nowex.get(3) > 0 &&
    EraChara.get(target).cflag.get(228) === 1
  ) {
    // 乳房绝顶二度目以降
    if (EraChara.get(target).talent.get(78) === 1) {
      // 弄乳狂
      await k8_palamcng_kojo['palamcng-29']();
      if (rand_n(3) === 0) {
        await k8_palamcng_kojo['palamcng-30']();
      } else if (rand_n(2) === 0) {
        await k8_palamcng_kojo['palamcng-31']();
      } else {
        await k8_palamcng_kojo['palamcng-32']();
      }
      await k8_palamcng_kojo['palamcng-33']({ TARGET: target_name });
    }
  }

  // 处女喪失(处女のみ) CFLAG:229
  a_up =
    EraChara.get(target).delta.get(11) + EraChara.get(target).delta.get(12); // A = UP:11 + UP:12
  if (era_tflag.get(3) === 1 && EraChara.get(target).cflag.get(229) === 0) {
    if (era_tflag.get(20) === 1) {
      // 主人による处女喪失
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (a_up < 500 || era_tflag.get(150) === 1)
      ) {
        // 淫乱かつ反抗刻印取得せず
        await k8_palamcng_kojo['palamcng-34']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (a_up < 500 || era_tflag.get(150) === 1)
      ) {
        // 爱かつ反抗刻印取得せず
        await k8_palamcng_kojo['palamcng-35']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        // それ以外
        await k8_palamcng_kojo['palamcng-36']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      // 主人以外による处女喪失
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_palamcng_kojo['palamcng-37']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k8_palamcng_kojo['palamcng-38']({ TARGET: target_name });
      } else {
        // それ以外
        await k8_palamcng_kojo['palamcng-39']({ TARGET: target_name });
      }
    }
    EraChara.get(target).cflag.set(229, 1); // CFLAG:TARGET:229 = 1
  }

  return 0;
}

/**
 * kojo_message_markcng_8：刻印取得口上。
 * 检查：口塞、失神、兽奸、触手、崩坏、死斗场（助手
 * 调教检查未启用。苦痛/快乐/屈服/反抗刻印 Lv3
 * 取得（CFLAG:297-300，TFLAG:22/23/24/21 == 3）。
 */
async function kojo_message_markcng_8() {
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

  if (EraChara.get(target).talent.get(9) === 1) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(55)) {
    return 0;
  }

  // 苦痛刻印Lv3取得 CFLAG:297
  if (era_tflag.get(22) === 3 && EraChara.get(target).cflag.get(297) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      // 爱慕
      await k8_markcng_kojo['markcng-1']({ TARGET: target_name });
    } else {
      // それ以外
      await k8_markcng_kojo['markcng-2']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(297, 1); // CFLAG:297 = 1
  }

  // 快乐刻印Lv3取得 CFLAG:298
  if (era_tflag.get(23) === 3 && EraChara.get(target).cflag.get(298) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      // 爱慕
      await k8_markcng_kojo['markcng-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      // それ以外
      await k8_markcng_kojo['markcng-4']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(298, 1); // CFLAG:298 = 1
  }

  // 屈服刻印Lv3取得 CFLAG:299
  if (era_tflag.get(24) === 3 && EraChara.get(target).cflag.get(299) === 0) {
    await k8_markcng_kojo['markcng-5']({ TARGET: target_name });
    EraChara.get(target).cflag.set(299, 1); // CFLAG:299 = 1
  }

  // 反抗刻印Lv3取得 CFLAG:300
  if (era_tflag.get(21) === 3 && EraChara.get(target).cflag.get(300) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      // 爱慕
      await k8_markcng_kojo['markcng-6']();
    } else {
      // それ以外
      await k8_markcng_kojo['markcng-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    EraChara.get(target).cflag.set(300, 1); // CFLAG:300 = 1
  }

  return 0;
}

/**
 * self_kojo_k8：事件口上（TFLAG:13 分派）。
 * 1 调教后自慰 / 2 百合PLAY / 3 朝口交 / 4 调教后性交 / 5 夜袭 / 6 卖却 /
 * 11 妊娠发觉 / 12 生产 / 13 育儿室 / 14 亲离 / 999 死亡 / 998 寿命；
 * 末行 TFLAG:13 = 0。死亡/寿命两支台词均为空（模板未填写，
 * 非转译遗漏。妊娠发觉/生产两支的「已发觉/已生产」分支与
 * 「首次发觉/生产」分支内容重复（同 SELECTCOM 87 先例）。
 * 卖却分支尾调 SELL_MATURO_K0 已 接通。
 *
 * @param {(n: number) => number} [rand] RAND:N 随机源（本函数未直接消费，随族签名保留）
 * @param {number} [q] 自慰妄想对象（Q：0 主人 / 1 助手 / 2 野狗，
 *单字母全局改显式传参
 * @returns {Promise<number>} 0
 */
async function self_kojo_k8(ctx, rand) {
  // 跨模块全局 S（调教后加做次数）：TFLAG:13 == 4
  // 一支要读，走 event-aftertrain 的既有访问器，不进族签名（K7 已有先例）
  const s = ctx.s;
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const assi_name = chara_name(era_flag.assi); // %SAVESTR:ASSI%
  const master_name = chara_name(0); // %CALLNAME:MASTER%（MASTER 恒角色 0）
  // CSTR:2：妊娠父系名字（妊娠事件侧未实现，读不到）
  const cstr2 = EraChara.get(target).cstr.get(2);

  // 调教后自慰 CFLAG:261
  if (kojo_event.first_kiss_event === 1) {
    if (EraChara.get(target).talent.get(9) === 1) {
      // 崩坏してしまった場合
      await k8_self_kojo['self-1']({ TARGET: target_name });
    } else if (ctx.q === 1) {
      // 爱がなくかつ助手とのレズセックス後なら百合气质×20%で助手
      await k8_self_kojo['self-2']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else if (ctx.q === 2) {
      // 上に該当せずかつ爱がなくアイテムに野良犬があれば、兽奸中毒×20%で野良犬
      await k8_self_kojo['self-3']({ TARGET: target_name });
    } else {
      // その他
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 4 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_self_kojo['self-4']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k8_self_kojo['self-5']({ TARGET: target_name });
        } else {
          await k8_self_kojo['self-6']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(261, 4); // CFLAG:261 = 4
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_self_kojo['self-7']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k8_self_kojo['self-8']({ TARGET: target_name });
        } else {
          await k8_self_kojo['self-9']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(261, 3); // CFLAG:261 = 3
      } else if (
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch === 2)
      ) {
        // 自慰中毒Lv3以上
        await k8_self_kojo['self-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(261, 2); // CFLAG:261 = 2
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_self_kojo['self-11']();
        EraChara.get(target).cflag.set(261, 1); // CFLAG:261 = 1
      }
    }
  }

  // レズプレイ CFLAG:262
  if (kojo_event.first_kiss_event === 2) {
    if (EraChara.get(target).talent.get(9) === 1) {
      // 崩坏してしまった場合
      await k8_self_kojo['self-12']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      EraChara.get(target).cflag.set(262, 6); // CFLAG:262 = 6
    } else if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(262) < 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_self_kojo['self-13']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      EraChara.get(target).cflag.set(262, 5); // CFLAG:262 = 5
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(262) < 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_self_kojo['self-14']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      EraChara.get(target).cflag.set(262, 4); // CFLAG:262 = 4
    } else if (
      EraChara.get(target).abl.get(33) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 3 || era_flag.kojo_switch === 2)
    ) {
      // 百合中毒Lv3以上
      await k8_self_kojo['self-15']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      EraChara.get(target).cflag.set(262, 3); // CFLAG:262 = 3
    } else if (
      EraChara.get(target).abl.get(22) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 2 || era_flag.kojo_switch === 2)
    ) {
      // 百合气质Lv3以上
      await k8_self_kojo['self-16']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      EraChara.get(target).cflag.set(262, 2); // CFLAG:262 = 2
    } else if (
      EraChara.get(target).cflag.get(262) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_self_kojo['self-17']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      EraChara.get(target).cflag.set(262, 1); // CFLAG:262 = 1
    }
  }

  // 朝フェラ CFLAG:263
  if (kojo_event.first_kiss_event === 3) {
    if (EraChara.get(target).talent.get(9) === 1) {
      // 崩坏してしまった場合
      await k8_self_kojo['self-18']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_self_kojo['self-19']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(263, 3); // CFLAG:263 = 3
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_self_kojo['self-20']({ TARGET: target_name });
      EraChara.get(target).cflag.set(263, 3); // CFLAG:263 = 3
    } else if (
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv5以上
      await k8_self_kojo['self-21']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(263, 2); // CFLAG:263 = 2
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_self_kojo['self-22']({ TARGET: target_name });
      EraChara.get(target).cflag.set(263, 1); // CFLAG:263 = 1
    }
  }

  // 調教後セックス CFLAG:264
  if (kojo_event.first_kiss_event === 4) {
    if (
      EraChara.get(target).abl.get(2) >= 4 &&
      (EraChara.get(target).cflag.get(264) < 2 || era_flag.kojo_switch === 2)
    ) {
      // V感覚Lv4以上
      await k8_self_kojo['self-23']({
        TARGET: target_name,
        MASTER: master_name,
      });
      if ((s || 0) >= 3) {
        await era.printAndWait(
          `${target_name}的蜜壶已经被中出了${s}回，泛起泡沫了。`,
        );
      }
      await k8_self_kojo['self-24']({ TARGET: target_name });
      EraChara.get(target).cflag.set(264, 2); // CFLAG:264 = 2
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_self_kojo['self-25']({
        TARGET: target_name,
        MASTER: master_name,
      });
      await era.printAndWait(
        `${s || 0}回分的精液从${target_name}的股间流了下来………`,
      );
      EraChara.get(target).cflag.set(264, 1); // CFLAG:264 = 1
    }
  }

  // 夜這い CFLAG:265
  if (kojo_event.first_kiss_event === 5) {
    if (EraChara.get(target).cflag.get(265) < 1 || era_flag.kojo_switch === 2) {
      if (
        EraChara.get(target).talent.get(9) === 1 &&
        (EraChara.get(target).cflag.get(265) < 2 || era_flag.kojo_switch === 2)
      ) {
        // 崩坏してしまった場合
        await k8_self_kojo['self-26']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(265, 2); // CFLAG:265 = 2
      } else {
        await k8_self_kojo['self-27']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(265, 1); // CFLAG:265 = 1
      }
    }
  }

  // 売却
  if (kojo_event.first_kiss_event === 6) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k8_self_kojo['self-28']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).mark.get(3) < 3
    ) {
      // 爱慕+反抗刻印Lv3未満
      await k8_self_kojo['self-29']({
        TARGET: target_name,
        MASTER: master_name,
      });
    } else if (EraChara.get(target).mark.get(3) === 3) {
      // 反抗刻印Lv3
      await k8_self_kojo['self-30']({
        TARGET: target_name,
        MASTER: master_name,
      });
    } else if (EraChara.get(target).talent.get(76)) {
      // 淫乱
      await k8_self_kojo['self-31']({
        TARGET: target_name,
        MASTER: master_name,
      });
    } else {
      // それ以外
      await k8_self_kojo['self-32']({ TARGET: target_name });
    }
    if (EraChara.get(target).talent.get(122) !== 1) {
      await sell_maturo_k0(target, {
        rand,
        price: ctx.sale_price || undefined,
      });
    }
  }

  // 妊娠発覚 CFLAG:271
  // CFLAG:102→誰によって妊娠させられたか（マスター=1,助手=2,奴隷=3,客=4,犬=5,モンスター・触手=6,狂王=7）
  if (kojo_event.first_kiss_event === 11) {
    if (EraChara.get(target).cflag.get(271) === 0) {
      // 崩坏してしまった場合
      if (EraChara.get(target).talent.get(9) === 1) {
        await k8_self_kojo['self-33']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        // 父親が主人で母親が爱持ち
        await k8_self_kojo['self-34']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        // 父親が助手（CSTR:2：妊娠事件侧未实现，读不到）
        await k8_self_kojo['self-35']({
          TARGET: target_name,
          MASTER: master_name,
          CSTR2: cstr2,
        });
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        // 父親が奴隷
        await k8_self_kojo['self-36']({
          TARGET: target_name,
          MASTER: master_name,
          CSTR2: cstr2,
        });
      } else if (
        EraChara.get(target).cflag.get(102) === 5 &&
        EraChara.get(target).talent.get(136) &&
        EraChara.get(target).cflag.get(1) !== 9
      ) {
        // 父親が野良犬で牝犬持ち、NTR時以外（CFLAG:1 == 9 → 被狂王掳走）
        await k8_self_kojo['self-37']({ TARGET: target_name });
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        // 父親が狂王
        await k8_self_kojo['self-38']();
      } else {
        // その他
        await k8_self_kojo['self-39']();
      }
      EraChara.get(target).cflag.set(271, 1); // CFLAG:271 = 1
    } else {
      // （与上支内容重复——第二次通知未改文案）
      if (EraChara.get(target).talent.get(9) === 1) {
        await k8_self_kojo['self-40']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        // 父親が主人で母親が爱持ち
        await k8_self_kojo['self-41']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        // 父親が助手
        await k8_self_kojo['self-42']({
          TARGET: target_name,
          MASTER: master_name,
          CSTR2: cstr2,
        });
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        // 父親が奴隷
        await k8_self_kojo['self-43']({
          TARGET: target_name,
          MASTER: master_name,
          CSTR2: cstr2,
        });
      } else if (
        EraChara.get(target).cflag.get(102) === 5 &&
        EraChara.get(target).talent.get(136) &&
        EraChara.get(target).cflag.get(1) !== 9
      ) {
        // 父親が野良犬で牝犬持ち、NTR時以外
        await k8_self_kojo['self-44']({ TARGET: target_name });
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        // 父親が狂王
        await k8_self_kojo['self-45']();
      } else {
        // その他
        await k8_self_kojo['self-46']();
      }
      EraChara.get(target).cflag.set(271, 1); // CFLAG:271 = 1
    }
  }

  // 出産 CFLAG:272（CFLAG:102 语义同上）
  if (kojo_event.first_kiss_event === 12) {
    if (EraChara.get(target).cflag.get(272) === 0) {
      // 崩坏している場合
      if (EraChara.get(target).talent.get(9) === 1) {
        await k8_self_kojo['self-47']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        // 父親が主人で母親が爱持ち
        await k8_self_kojo['self-48']({ TARGET: target_name });
      } else {
        // その他
        await k8_self_kojo['self-49']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(272, 1); // CFLAG:272 = 1
    } else {
      // （与上支内容基本重复）
      if (EraChara.get(target).talent.get(9) === 1) {
        await k8_self_kojo['self-50']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        // 父親が主人で母親が爱持ち
        await k8_self_kojo['self-51']({ TARGET: target_name });
      } else {
        // その他
        await k8_self_kojo['self-52']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(272, 1); // CFLAG:272 = 1
    }
  }

  // 育児室 CFLAG:273
  if (kojo_event.first_kiss_event === 13) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      // 陥落済
      if (EraChara.get(target).talent.get(153)) {
        // 妊娠中
        await k8_self_kojo['self-53']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(154)) {
        // 育儿中
        await k8_self_kojo['self-54']({ TARGET: target_name });
      }
    }
    EraChara.get(target).cflag.set(273, 1); // CFLAG:273 = 1
  }

  // 親離れ時 CFLAG:274
  if (kojo_event.first_kiss_event === 14) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      // 陥落済
      await k8_self_kojo['self-55']();
    }
    EraChara.get(target).cflag.set(274, 1); // CFLAG:274 = 1
  }

  // 死亡（两支台词均为空——模板未填写）
  if (kojo_event.first_kiss_event === 999) {
    if (EraChara.get(target).talent.get(85)) {
      // 爱慕
      await era.printAndWait(``);
    } else {
      // それ以外
      await era.printAndWait(``);
    }
  }

  // 寿命による消滅（两支台词均为空，同上）
  if (kojo_event.first_kiss_event === 998) {
    if (EraChara.get(target).talent.get(85)) {
      // 爱慕
      await era.printAndWait(``);
    } else {
      // それ以外
      await era.printAndWait(``);
    }
  }

  // フラグ初期化
  kojo_event.first_kiss_event = 0; // TFLAG:13 = 0

  return 0;
}

/**
 * dungeon_ryouzyoku_k8：迷宫凌辱前的一言。
 * 处女（TALENT:0）与非处女只差中间一行心声，其余两行相同。
 */
async function dungeon_ryouzyoku_k8() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%

  if (EraChara.get(target).talent.get(0) === 1) {
    // 处女
    await k8_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1']({
      TARGET: target_name,
    });
  } else {
    // 非处女
    await k8_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']({
      TARGET: target_name,
    });
  }

  return 0;
}

/**
 * dungeon_ryouzyoku_after_k8：迷宫凌辱后的一言。
 * 处女支只按 EXP:1 / EXP:22 / EXP:20 三档追加；非处女支多一档 EXP:0（膣），
 * 且 EXP:20 档多出一行孤立的开引号（缺陷，已删除）。
 */
async function dungeon_ryouzyoku_after_k8() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%

  if (EraChara.get(target).talent.get(0) === 1) {
    // 处女
    await k8_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']();

    // アナルを弄られすぎた感想
    if (EraChara.get(target).exp.get(1) > 20) {
      await k8_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']({
        TARGET: target_name,
      });
    }

    // フェラしすぎた感想
    if (EraChara.get(target).exp.get(22) > 20) {
      await k8_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']({
        TARGET: target_name,
      });
    }

    // 精液の味
    if (EraChara.get(target).exp.get(20) > 20) {
      await k8_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']({
        TARGET: target_name,
      });
    }
  } else {
    // 非处女
    await k8_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']();

    // 膣を苛められすぎた感想
    if (EraChara.get(target).exp.get(0) > 20) {
      await k8_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']({
        TARGET: target_name,
      });
    }

    // アナルを弄られすぎた感想
    if (EraChara.get(target).exp.get(1) > 20) {
      await k8_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']({
        TARGET: target_name,
      });
    }

    // フェラしすぎた感想
    if (EraChara.get(target).exp.get(22) > 20) {
      await k8_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']({
        TARGET: target_name,
      });
    }

    // 精液の味
    if (EraChara.get(target).exp.get(20) > 20) {
      await k8_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']({
        TARGET: target_name,
      });
    }
  }

  return 0;
}

/**
 * dungeon_victory_k8：战斗胜利口上。
 * 决め台詞三选一（RAND:3 / RAND:2 / 其余），再按 BASE:A:0 或 BASE:A:1
 * 对 MAXBASE 不足半成判「险胜」。A 即 TARGET（dungeon_victory_family 前置）。
 *
 * @param {(n: number) => number} [rand] RAND:N 随机源
 */
async function dungeon_victory_k8(ctx, rand) {
  const target = ctx.target;
  const a = ctx.target; // A：dungeon_victory_family 分派前置 TARGET = A
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const rand_n = rand ?? default_rand;

  // 決め台詞
  if (rand_n(3) === 0) {
    await k8_dungeon_victory_kojo['dungeon-victory-1']();
  } else if (rand_n(2) === 0) {
    await k8_dungeon_victory_kojo['dungeon-victory-2']();
  } else {
    await k8_dungeon_victory_kojo['dungeon-victory-3']();
  }

  if (
    (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) < 50 ||
    (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
  ) {
    // ピンチかも
    await k8_dungeon_victory_kojo['dungeon-victory-4']({ TARGET: target_name });
  } else {
    // 余裕余裕
    await k8_dungeon_victory_kojo['dungeon-victory-5']({ TARGET: target_name });
  }

  return 0;
}

/**
 * dungeon_attack_k8：战斗攻击口上。
 * CFLAG:1 == 2（侵攻中）与其余（迎击中）各三选一。
 *
 * @param {(n: number) => number} [rand] RAND:N 随机源
 */
async function dungeon_attack_k8(ctx, rand) {
  const target = ctx.target;
  const rand_n = rand ?? default_rand;

  // 侵攻中
  if (EraChara.get(target).cflag.get(1) === 2) {
    if (rand_n(3) === 0) {
      await k8_dungeon_attack_kojo['dungeon-attack-1']();
    } else if (rand_n(2) === 0) {
      await k8_dungeon_attack_kojo['dungeon-attack-2']();
    } else {
      await k8_dungeon_attack_kojo['dungeon-attack-3']();
    }
  } else {
    // 迎撃中
    if (rand_n(3) === 0) {
      await k8_dungeon_attack_kojo['dungeon-attack-4']();
    } else if (rand_n(2) === 0) {
      await k8_dungeon_attack_kojo['dungeon-attack-5']();
    } else {
      await k8_dungeon_attack_kojo['dungeon-attack-6']();
    }
  }

  return 0;
}

/**
 * benki_koujo_k8：肉便器口上（角色即 A）。
 *
 * FLAG:62（肉便器行动）分六档：0 最下层居民凌辱 /
 * 1 レズ便器 / 2 獣姦 / 3 A+V プレイ / 4 V プレイ / 5 A プレイ。
 * 每档内按 TALENT:76 淫乱 → TALENT:85 爱慕 → ABL:16 侍奉精神 Lv5 以上 →
 * それ以外 四选一，条件序不变。
 *
 * @param {(n: number) => number} [rand] RAND:N 随机源（本函数未消费，随族签名保留）
 */
async function benki_koujo_k8(rand) {
  void rand;
  const a = era_flag.target;
  const target_name = chara_name(a); // %SAVESTR:TARGET%

  if (era_flag.benki_behavior === 0) {
    // 最下层居民凌辱
    if (EraChara.get(a).talent.get(76) === 1) {
      // 淫乱
      await k8_benki_kojo['benki-1']();
    } else if (EraChara.get(a).talent.get(85)) {
      // 爱慕
      await k8_benki_kojo['benki-2']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      // 侍奉精神Lv5以上
      await k8_benki_kojo['benki-3']();
    } else {
      // それ以外
      await k8_benki_kojo['benki-4']();
    }
  } else if (era_flag.benki_behavior === 1) {
    // レズ便器
    if (EraChara.get(a).talent.get(76) === 1) {
      // 淫乱
      await k8_benki_kojo['benki-5']();
    } else if (EraChara.get(a).talent.get(85)) {
      // 爱慕
      await k8_benki_kojo['benki-6']({ TARGET: target_name });
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      // 侍奉精神Lv5以上
      await k8_benki_kojo['benki-7']();
    } else {
      // それ以外
      await k8_benki_kojo['benki-8']();
    }
  } else if (era_flag.benki_behavior === 2) {
    // 獣姦
    if (EraChara.get(a).talent.get(76) === 1) {
      // 淫乱
      await k8_benki_kojo['benki-9']();
    } else if (EraChara.get(a).talent.get(85)) {
      // 爱慕
      await k8_benki_kojo['benki-10']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      // 侍奉精神Lv5以上
      await k8_benki_kojo['benki-11']();
    } else {
      // それ以外
      await k8_benki_kojo['benki-12']();
    }
  } else if (era_flag.benki_behavior === 3) {
    // A+Vプレイ
    if (EraChara.get(a).talent.get(76) === 1) {
      // 淫乱
      await k8_benki_kojo['benki-13']();
    } else if (EraChara.get(a).talent.get(85)) {
      // 爱慕
      await k8_benki_kojo['benki-14']({ TARGET: target_name });
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      // 侍奉精神Lv5以上
      await k8_benki_kojo['benki-15']();
    } else {
      // それ以外
      await k8_benki_kojo['benki-16']();
    }
  } else if (era_flag.benki_behavior === 4) {
    // Vプレイ
    if (EraChara.get(a).talent.get(76) === 1) {
      // 淫乱
      await k8_benki_kojo['benki-17']();
    } else if (EraChara.get(a).talent.get(85)) {
      // 爱慕
      await k8_benki_kojo['benki-18']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      // 侍奉精神Lv5以上
      await k8_benki_kojo['benki-19']();
    } else {
      // それ以外
      await k8_benki_kojo['benki-20']();
    }
  } else if (era_flag.benki_behavior === 5) {
    // Aプレイ
    if (EraChara.get(a).talent.get(76) === 1) {
      // 淫乱
      await k8_benki_kojo['benki-21']();
    } else if (EraChara.get(a).talent.get(85)) {
      // 爱慕
      await k8_benki_kojo['benki-22']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      // 侍奉精神Lv5以上
      await k8_benki_kojo['benki-23']();
    } else {
      // それ以外
      await k8_benki_kojo['benki-24']();
    }
  }

  return 0;
}

/**
 * colosseum_kojo_8：死斗场专用口上（头部检查 TEQUIP:55 岔入）。
 * SELECTCOM 55（放置PLAY）/56（交谈）/31（口交）/5（胸爱撫）/21（背后位）/
 * 27（背后位アナル）/51（媚药史莱姆）各支，含助手调教（ASSI/ASSIPLAY）与
 * 巨魔（TFLAG:400 == 206）分档。
 *
 * @returns {Promise<number>} 0
 */
async function colosseum_kojo_8() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const assi = era_flag.assi;
  const assi_name = chara_name(assi); // %SAVESTR:ASSI%

  if (era_flag.selectcom === 55) {
    // 放置PLAY
    if (EraChara.get(target).base.get(1) <= 0) {
      await k8_colosseum_kojo['colosseum-1']({ TARGET: target_name }); // 气力０以下
    } else {
      await k8_colosseum_kojo['colosseum-2']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    // 交谈
    if (EraChara.get(target).base.get(1) <= 0) {
      // 气力０以下
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k8_colosseum_kojo['colosseum-3']({ TARGET: target_name });
      } else {
        await k8_colosseum_kojo['colosseum-4']({ TARGET: target_name });
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k8_colosseum_kojo['colosseum-5']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else {
        await k8_colosseum_kojo['colosseum-6']({ TARGET: target_name });
      }
    }
    return 0;
  }

  if (era_flag.selectcom === 31) {
    // 口交
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k8_colosseum_kojo['colosseum-7']();
      // 同一行输出：无后缀 PRINTFORM + 两条 SIF 的 PRINT
      // + 收行的 PRINTFORMW。SIF 条件提到语句外当条件、文本留在输出语句里
      const assi_has_penis =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_has_strap =
        EraChara.get(assi).talent.get(121) !== 1 &&
        EraChara.get(assi).talent.get(122) !== 1 &&
        era_item.dildo.count === 1; // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写
      await era.printAndWait(
        `${assi_name}因为` +
          (assi_has_penis ? `阴茎` : '') +
          (assi_has_strap ? `假阴茎` : '') +
          `被${target_name}舔着而露出了心旷神怡的表情……`,
      );
    } else {
      await k8_colosseum_kojo['colosseum-8']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 5) {
    // 胸爱撫
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k8_colosseum_kojo['colosseum-9']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else {
      await k8_colosseum_kojo['colosseum-10']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 21) {
    // 背后位
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k8_colosseum_kojo['colosseum-11']();
      // 与上一段同型
      const assi_has_penis =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_has_strap =
        EraChara.get(assi).talent.get(121) !== 1 &&
        EraChara.get(assi).talent.get(122) !== 1 &&
        era_item.dildo.count === 1; // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写
      await era.printAndWait(
        `${assi_name}一边听着${target_name}的悲鸣用` +
          (assi_has_penis ? `阴茎` : '') +
          (assi_has_strap ? `假阴茎` : '') +
          `毫不留情的蹂躏着${target_name}的腔内。`,
      );
      await k8_colosseum_kojo['colosseum-12']({ TARGET: target_name });
    } else if (era_tflag.get(400) === 206) {
      // 巨魔（TFLAG:400 死斗场敌种 == 206，era_tflag 动态访问器）
      await k8_colosseum_kojo['colosseum-13']({ TARGET: target_name });
    } else {
      await k8_colosseum_kojo['colosseum-14']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 27) {
    // 背后位アナル
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k8_colosseum_kojo['colosseum-15']();
      // 与上一段同型
      const assi_has_penis =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_has_strap =
        EraChara.get(assi).talent.get(121) !== 1 &&
        EraChara.get(assi).talent.get(122) !== 1 &&
        era_item.dildo.count === 1; // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写
      await era.printAndWait(
        `${assi_name}一边听着${target_name}的悲鸣。一边用` +
          (assi_has_penis ? `阴茎` : '') +
          (assi_has_strap ? `假阴茎` : '') +
          `一般毫不留情的继续蹂躏着${target_name}的肛门。`,
      );
      await k8_colosseum_kojo['colosseum-16']({ TARGET: target_name });
    } else if (era_tflag.get(400) === 206) {
      // 巨魔
      await k8_colosseum_kojo['colosseum-17']({ TARGET: target_name });
    } else {
      await k8_colosseum_kojo['colosseum-18']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 51) {
    // 媚药史莱姆
    await k8_colosseum_kojo['colosseum-19']();
    return 0;
  }

  return 0;
}

/**
 * ntr_koujo_k8：NTR 口上。
 *
 * P（NTR 演出编号）按 由调用方显式传入：1 处女丧失 / 2 处女
 * 肛门 PLAY / 3 獣姦秀 / 4 V PLAY / 5 VA 乱交 / 6 公众便女 / 7 狂王性欲
 * 处理 / 20 NTR 公开生产。各支末尾记一位 CFLAG:651-657（P == 20 无记位）。
 *
 * 多处 `PRINT 狂王的巨根` / `PRINT 特大号的按摩棒` 由 FLAG:500（狂王性别）
 * 二选一：0·2 扶她走巨根，其余走按摩棒。这些是 bare PRINT，
 * 不换行不等待，与接续的 PRINTFORMW 拼成一整句；的
 * 做法合并成一条输出（二选一提成取值三元并进输出语句，用拼接基准）——
 * 本文件口塞段同样处理。
 *
 * @param {(n: number) => number} [rand] RAND:N 随机源（本函数未消费，随族签名保留）
 * @param {number} [p_arg] P（NTR 演出编号：单字母全局改显式传参）
 */
async function ntr_koujo_k8(rand, p_arg = 0) {
  void rand;
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const p = p_arg;
  // FLAG:500 狂王性别：0·2 扶她（巨根）/ 其余（按摩棒）。六处二选一都夹在
  // 「无后缀 PRINTFORM … PRINT 收行」的同一条输出里，写成取值三元并进输出语句，
  // 用拼接基准列出整段（此前逐处展开成 IF/ELSE 会让同一行被拆成三条输出）
  const futa = () =>
    era_flag.crazylord_gender === 0 || era_flag.crazylord_gender === 2;
  const inran_or_aibo =
    EraChara.get(target).talent.get(76) || EraChara.get(target).talent.get(85);

  // NTRフラグ
  if (EraChara.get(target).cflag.get(650) === 0) {
    EraChara.get(target).cflag.set(650, 1); // CFLAG:650 = 1
  }

  if (p === 1) {
    // 处女喪失
    if (inran_or_aibo) {
      // 陥落済
      await k8_ntr_kojo['ntr-1']({ TARGET: target_name });
      // 同一行输出：IF/ELSE 的 PRINT（互斥两支）+ 收行的 PRINTFORMW
      await era.printAndWait(
        (futa() ? `然后、狂王的巨根` : `然后、特大号的按摩棒`) +
          `慢慢的插进了${target_name}的秘裂。在镜头下${target_name}还不知道男人的蜜壶被插进了深处。`,
      );
      await k8_ntr_kojo['ntr-2']({ TARGET: target_name });
    } else {
      // 与上一段同型
      await era.printAndWait(
        `还是处女的${target_name}的秘裂被` +
          (futa() ? `狂王的巨根` : `特大号的按摩棒`) +
          `深深的插了进去。破瓜之血从秘裂里流了出来。`,
      );
      await k8_ntr_kojo['ntr-3']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(651, 1); // CFLAG:651 = 1
  } else if (p === 2) {
    // 处女アナルプレイ
    if (inran_or_aibo) {
      await k8_ntr_kojo['ntr-4']({ TARGET: target_name });
      // 与上一段同型
      await era.printAndWait(
        (futa() ? `狂王的巨根` : `特大号的按摩棒`) +
          `在${target_name}的肛门里转动着、${target_name}露出了喘息的声音………`,
      );
    } else {
      await k8_ntr_kojo['ntr-5']();
      await era.printAndWait(
        (futa() ? `狂王的巨根` : `特大号的按摩棒`) +
          `在${target_name}的肛门里转动着、${target_name}露出了喘息的声音………`,
      );
    }
    EraChara.get(target).cflag.set(652, 1); // CFLAG:652 = 1
  } else if (p === 3) {
    // 獣姦ショー
    if (EraChara.get(target).talent.get(136)) {
      await k8_ntr_kojo['ntr-6']({ TARGET: target_name });
    } else if (inran_or_aibo) {
      await k8_ntr_kojo['ntr-7']({ TARGET: target_name });
    } else {
      await k8_ntr_kojo['ntr-8']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(653, 1); // CFLAG:653 = 1
  } else if (p === 4) {
    // Vプレイ
    if (inran_or_aibo) {
      await k8_ntr_kojo['ntr-9']();
      // 与上一段同型
      await era.printAndWait(
        (futa() ? `狂王的巨根` : `特大号的按摩棒`) +
          `不停的侵犯着${target_name}的蜜壶、${target_name}发出了野兽一样的喘息。`,
      );
      await k8_ntr_kojo['ntr-10']({ TARGET: target_name });
    } else {
      await k8_ntr_kojo['ntr-11']();
      await era.printAndWait(
        (futa() ? `狂王的巨根` : `特大号的按摩棒`) +
          `不停的侵犯着${target_name}的蜜壶、${target_name}发出了逞强的声音。`,
      );
      await k8_ntr_kojo['ntr-12']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(654, 1); // CFLAG:654 = 1
  } else if (p === 5) {
    // VA乱交プレイ
    if (inran_or_aibo) {
      await k8_ntr_kojo['ntr-13']({ TARGET: target_name, PLAYER: player_name });
    } else {
      await k8_ntr_kojo['ntr-14']();
      // 一整行：无后缀 PRINTFORM + IF/ELSE 的 PRINT
      // （互斥两支，各支自带收尾，块后没有共同的收行语句）（补查）。
      // 这一处只判 FLAG:500 == 0（与上文各处的 0 或 2 不同）
      await era.print(
        `${target_name}的蜜裂和肛门被` +
          (era_flag.crazylord_gender === 0
            ? `阴茎搅动着、精液不停的溢了出来………`
            : `假阳具搅动着、爱液不停的溢了出来………`),
      );
    }
    EraChara.get(target).cflag.set(655, 1); // CFLAG:655 = 1
  } else if (p === 6) {
    // 公衆便女
    if (inran_or_aibo) {
      await k8_ntr_kojo['ntr-15']({ TARGET: target_name });
    } else {
      await k8_ntr_kojo['ntr-16']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(656, 1); // CFLAG:656 = 1
  } else if (p === 7) {
    // 狂王性欲処理
    if (inran_or_aibo) {
      await k8_ntr_kojo['ntr-17']({ TARGET: target_name });
    } else {
      await k8_ntr_kojo['ntr-18']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(657, 1); // CFLAG:657 = 1
  } else if (p === 20) {
    // NTR公開出産（本支不记位）
    if (inran_or_aibo) {
      // CFLAG:102 妊娠相手：1 = 主人
      if (EraChara.get(target).cflag.get(102) === 1) {
        await k8_ntr_kojo['ntr-19']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_ntr_kojo['ntr-20']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      await k8_ntr_kojo['ntr-21']({ TARGET: target_name });
    }
  }

  return 0;
}

/**
 * exucution_koujo_k8：处刑口上。
 * 处分方式编号分四档：4 肉便器刑 / 5 战斗员化 / 6 晒し台刑 / 7 消除记忆解放。
 * 第 7 档台词未填写，输出空行。
 *
 * @param {number} event_no 处分方式编号（分发体显式传入）
 */
async function exucution_koujo_k8(event_no) {
  if (event_no === 4) {
    // 肉便器刑
    await k8_execution_kojo['execution-1']();
  } else if (event_no === 5) {
    // 戦闘員化
    await k8_execution_kojo['execution-2']();
  } else if (event_no === 6) {
    // 晒し台刑
    await k8_execution_kojo['execution-3']();
  } else if (event_no === 7) {
    // 記憶を消して解放する（台词未填写）
    await era.printAndWait('');
  }

  return 0;
}

/**
 * museum_koujo_k8：博物馆（标本化）口上。
 * 展品编号分十档，只有 0 石化与 1 剥制化有台词，其余八档（21 蜡人形 /
 * 3 人形 / 4 球体关节 / 5 金属 / 6 冰像 / 7 宝石 / 8 家具 / 9 绘画封印
 * 模板未填台词，各出空行。蜡人形档的条件写作 21：博物馆事件的
 * 展品编号只会落 0–9（蜡像为 2）或隐藏值 100，该分支实际不触发，
 * 保留占位。
 *
 * @param {number} event_no 展品编号（分发体显式传入）
 */
async function museum_koujo_k8(event_no) {
  if (event_no === 0) {
    // 石化
    await k8_museum_kojo['museum-1']();
  } else if (event_no === 1) {
    // 剥製化
    await k8_museum_kojo['museum-2']();
  } else if (event_no === 21) {
    // 蝋人形化（模板未填台词；档值 21 实际不触发，见函数头）
    await era.printAndWait('');
  } else if (event_no === 3) {
    // 人形化(マネキン)
    await era.printAndWait('');
  } else if (event_no === 4) {
    // 人形化(球体間接)
    await era.printAndWait('');
  } else if (event_no === 5) {
    // 金属化
    await era.printAndWait('');
  } else if (event_no === 6) {
    // 氷像化
    await era.printAndWait('');
  } else if (event_no === 7) {
    // 宝石化
    await era.printAndWait('');
  } else if (event_no === 8) {
    // 家具化
    await era.printAndWait('');
  } else if (event_no === 9) {
    // 絵画封印
    await era.printAndWait('');
  }

  return 0;
}

/**
 * banishment_koujo_k8：流放口上（处刑内容不在口上侧）。
 * 处分号分五档，只有 0 追放有台词，其余四档未填写。
 *
 * @param {number} event_no 处分号（分发体显式传入）
 */
async function banishment_koujo_k8(event_no) {
  if (event_no === 0) {
    // 追放
    await k8_banishment_kojo['banishment-1']();
  } else if (event_no === 1) {
    // 男体化（台词未填写）
    await era.printAndWait('');
  } else if (event_no === 2) {
    // 記憶消去
    await era.printAndWait('');
  } else if (event_no === 3) {
    // 小動物化
    await era.printAndWait('');
  } else if (event_no === 4) {
    // 元の生活に戻す
    await era.printAndWait('');
  }

  return 0;
}

/**
 * public_exucution_koujo_k8：公开处刑口上
 * （处刑内容不在口上侧）。处分号分三档：0 凌辱处刑 /
 * 1 绞首刑 / 2 魂粉碎（台词未填写）。
 *
 * @param {number} event_no 处分号（分发体显式传入）
 */
async function public_exucution_koujo_k8(event_no) {
  if (event_no === 0) {
    // 陵辱処刑
    await k8_public_execution_kojo['public-execution-1']();
  } else if (event_no === 1) {
    // 絞首刑
    await k8_public_execution_kojo['public-execution-2']();
  } else if (event_no === 2) {
    // 魂粉砕（模板未填台词，输出空行）
    await era.printAndWait('');
  }

  return 0;
}

/**
 * grotesque_koujo_k8：猎奇处刑口上（内容不在口上侧）。
 * 处分方式分七档（0 四肢切断 / 1 内脏凌辱 / 2 断头台 / 3 火刑 / 4 食肉 /
 * 5 死灵化 / 6 丧尸化，七档台词全部未填写，只出空行。
 *
 * @param {number} event_no 处分方式编号（分发体显式传入）
 */
async function grotesque_koujo_k8(event_no) {
  if (event_no === 0) {
    // 四肢切断刑
    await era.printAndWait('');
  } else if (event_no === 1) {
    // 内臓陵辱刑
    await era.printAndWait('');
  } else if (event_no === 2) {
    // ギロチン刑
    await era.printAndWait('');
  } else if (event_no === 3) {
    // 火あぶりの刑
    await era.printAndWait('');
  } else if (event_no === 4) {
    // 食肉刑
    await era.printAndWait('');
  } else if (event_no === 5) {
    // 死霊化
    await era.printAndWait('');
  } else if (event_no === 6) {
    // ゾンビ化
    await era.printAndWait('');
  }

  return 0;
}

/**
 * enterenemy_koujo_k8：迷宫攻略开始时的口上（角色即 A）。
 * TALENT:76 淫乱 → TALENT:85 爱慕 → それ以外 三选一。
 *
 * @param {(n: number) => number} [rand] RAND:N 随机源（本函数未消费，随族签名保留）
 */
async function enterenemy_koujo_k8(ctx, rand) {
  void rand;
  const a = ctx.target;

  if (EraChara.get(a).talent.get(76) === 1) {
    // 淫乱
    await k8_enterenemy_kojo['enterenemy-1']();
  } else if (EraChara.get(a).talent.get(85) === 1) {
    // 爱慕
    await k8_enterenemy_kojo['enterenemy-2']();
  } else {
    await k8_enterenemy_kojo['enterenemy-3']();
  }

  return 0;
}

/**
 * gohoubi_request_koujo_k8：迎击时的奖赏要求（角色即 A）。
 * CFLAG:504（要求奖赏）分十档：0 钱 / 1-3 兽奸（犬·猪·马）/ 4 吻 /
 * 5 性交 / 6 精液 / 7 乱交 / 8 小便 / 9 童贞狩。
 *
 * @param {(n: number) => number} [rand] RAND:N 随机源（本函数未消费，随族签名保留）
 */
async function gohoubi_request_koujo_k8(cid) {
  const a = cid;
  const a_name = chara_name(a); // %SAVESTR:A%
  const gohoubi = EraChara.get(a).cflag.get(504);

  if (gohoubi === 0) {
    // お金
    await k8_gohoubi_request_kojo['gohoubi-request-1']({ TARGET_A: a_name });
  } else if (gohoubi === 1 || gohoubi === 2 || gohoubi === 3) {
    // 獣姦要求
    // 同一行输出：无后缀 PRINTFORM + IF/ELSEIF 的
    // PRINT（互斥三支）+ 收行的 PRINTFORMW。条件提到语句外、文本留在语句里
    await era.printAndWait(
      `「我呢，想要和` +
        (gohoubi === 1
          ? `犬`
          : gohoubi === 2
            ? `猪`
            : gohoubi === 3
              ? `马`
              : '') +
        `交尾的那种${heart(1)}」`,
    );
    await k8_gohoubi_request_kojo['gohoubi-request-2']({ TARGET_A: a_name });
  } else if (gohoubi === 4) {
    // キス
    await k8_gohoubi_request_kojo['gohoubi-request-3']();
  } else if (gohoubi === 5) {
    // セックス
    await k8_gohoubi_request_kojo['gohoubi-request-4']({ TARGET_A: a_name });
  } else if (gohoubi === 6) {
    // ザーメン
    await k8_gohoubi_request_kojo['gohoubi-request-5']({ TARGET_A: a_name });
  } else if (gohoubi === 7) {
    // 乱交
    await k8_gohoubi_request_kojo['gohoubi-request-6']({ TARGET_A: a_name });
  } else if (gohoubi === 8) {
    // 小水
    await k8_gohoubi_request_kojo['gohoubi-request-7']({ TARGET_A: a_name });
  } else if (gohoubi === 9) {
    // 童贞狩り
    await k8_gohoubi_request_kojo['gohoubi-request-8']({ TARGET_A: a_name });
  }

  return 0;
}

/**
 * gohoubi_after_koujo_k8：迎击成功后的奖赏口上（角色即 A）。
 *
 * choice（TFLAG:18）三档：0 放置 PLAY / 1 勋章授与 / 2 兑现要求。
 * 第 2 档再按 CFLAG:504 分十支。
 *
 * 五处分岔两支同文（各支加注）：
 * 犬·猪·马兽奸的 TALENT:0 处女判、性交的 ABL:2 > ABL:3 膣/肛门判、
 * 乱交的处女判——分岔条件在，两支文字完全一致。
 * CFLAG:504 链末尾有一个空 ELSE（无输出），省略。
 *
 * @param {(n: number) => number} [rand] RAND:N 随机源（本函数未消费，随族签名保留）
 * @param {number} [cid] 角色 ID（族签名给的 A；本实现取 era_flag.target，同 K3）
 * @param {number} [choice] 奖赏选择序号（TFLAG:18）
 */
async function gohoubi_after_koujo_k8(cid, choice) {
  const a = cid;
  const a_name = chara_name(a); // %SAVESTR:A%
  const gohoubi = EraChara.get(a).cflag.get(504);

  if (choice === 0) {
    // 放置PLAY
    await k8_gohoubi_after_kojo['gohoubi-after-1']();
  } else if (choice === 1) {
    // 勲章授与
    await k8_gohoubi_after_kojo['gohoubi-after-2']();
  } else if (choice === 2) {
    if (gohoubi === 0) {
      // お金を渡す
      await k8_gohoubi_after_kojo['gohoubi-after-3']();
    } else if (gohoubi === 1) {
      // 犬と獣姦（两支同文）
      if (EraChara.get(a).talent.get(0) === 1) {
        // 处女
        await k8_gohoubi_after_kojo['gohoubi-after-4']();
      } else {
        await k8_gohoubi_after_kojo['gohoubi-after-5']();
      }
    } else if (gohoubi === 2) {
      // 豚と獣姦（两支同文）
      if (EraChara.get(a).talent.get(0) === 1) {
        // 处女
        await k8_gohoubi_after_kojo['gohoubi-after-6']();
      } else {
        await k8_gohoubi_after_kojo['gohoubi-after-7']();
      }
    } else if (gohoubi === 3) {
      // 馬と獣姦（两支同文）
      if (EraChara.get(a).talent.get(0) === 1) {
        // 处女
        await k8_gohoubi_after_kojo['gohoubi-after-8']();
      } else {
        await k8_gohoubi_after_kojo['gohoubi-after-9']();
      }
    } else if (gohoubi === 4) {
      // キス
      await k8_gohoubi_after_kojo['gohoubi-after-10']({ TARGET_A: a_name });
    } else if (gohoubi === 5) {
      // セックス（两支同文）
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        // 膣とペニス
        await k8_gohoubi_after_kojo['gohoubi-after-11']();
      } else {
        // アナルとペニス
        await k8_gohoubi_after_kojo['gohoubi-after-12']();
      }
    } else if (gohoubi === 6) {
      // ザーメン
      await k8_gohoubi_after_kojo['gohoubi-after-13']();
    } else if (gohoubi === 7) {
      // 乱交（两支同文）
      if (EraChara.get(a).talent.get(0) === 1) {
        // 处女
        await k8_gohoubi_after_kojo['gohoubi-after-14']();
      } else {
        await k8_gohoubi_after_kojo['gohoubi-after-15']();
      }
    } else if (gohoubi === 8) {
      // おしっこ
      await k8_gohoubi_after_kojo['gohoubi-after-16']();
    } else if (gohoubi === 9) {
      // 童贞狩り
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        // 膣
        await k8_gohoubi_after_kojo['gohoubi-after-17']();
      } else {
        // アナル
        await k8_gohoubi_after_kojo['gohoubi-after-18']();
      }
    }
    // 此处有一个空 ELSE（无输出），省略
  }

  return 0;
}

/**
 * osioki_koujo_k8：迎击失败后的惩罚口上（角色即 A）。
 *
 * choice（TFLAG:18）十档：0 放置 PLAY / 1 弱电椅刑 / 2 路上自慰刑 /
 * 3 路上脱粪刑 / 4 鞭打刑 / 5 人间小便器刑 / 6 厕所打扫刑 / 7 断食刑 /
 * 8 媚药放置刑 / 9 未定。1-5 档各嵌一层素质/能力分岔（受虐狂っ気 ABL:21、
 * 露出癖 ABL:17、受虐狂 TALENT:88 或淫乱 TALENT:76，6-9 档单行。
 *
 * @param {(n: number) => number} [rand] RAND:N 随机源（本函数未消费，随族签名保留）
 * @param {number} [cid] 角色 ID（族签名给的 A；本实现取 era_flag.target，同 K3）
 * @param {number} [choice] 惩罚选择序号（TFLAG:18）
 */
async function osioki_koujo_k8(cid, choice) {
  const a = cid;

  if (choice === 0) {
    // 放置PLAY
    await k8_osioki_kojo['osioki-1']();
  } else if (choice === 1) {
    // 弱電気椅子刑
    if (EraChara.get(a).abl.get(21) >= 3) {
      // 受虐狂っ気Lv3以上
      await k8_osioki_kojo['osioki-2']();
    } else {
      await k8_osioki_kojo['osioki-3']();
    }
  } else if (choice === 2) {
    // 路上自慰刑
    if (EraChara.get(a).abl.get(17) >= 4) {
      // 露出癖Lv4以上
      await k8_osioki_kojo['osioki-4']();
    } else {
      await k8_osioki_kojo['osioki-5']();
    }
  } else if (choice === 3) {
    // 路上脱糞刑
    if (EraChara.get(a).abl.get(17) >= 6) {
      // 露出癖Lv6以上
      await k8_osioki_kojo['osioki-6']();
    } else {
      await k8_osioki_kojo['osioki-7']();
    }
  } else if (choice === 4) {
    // 鞭打ち刑
    if (EraChara.get(a).abl.get(21) >= 3) {
      // 受虐狂っ気Lv3以上
      await k8_osioki_kojo['osioki-8']();
    } else {
      await k8_osioki_kojo['osioki-9']();
    }
  } else if (choice === 5) {
    // 人間小便器刑
    if (
      EraChara.get(a).talent.get(88) === 1 ||
      EraChara.get(a).talent.get(76) === 1
    ) {
      // 受虐狂or淫乱
      await k8_osioki_kojo['osioki-10']();
    } else {
      await k8_osioki_kojo['osioki-11']();
    }
  } else if (choice === 6) {
    // トイレ掃除刑
    await k8_osioki_kojo['osioki-12']();
  } else if (choice === 7) {
    // ご飯抜き刑
    await k8_osioki_kojo['osioki-13']();
  } else if (choice === 8) {
    // 媚药放置刑
    await k8_osioki_kojo['osioki-14']();
  } else if (choice === 9) {
    // 未定
    await k8_osioki_kojo['osioki-15']();
  }

  return 0;
}

/**
 * gobi_koujo_k8：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 8 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg_0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k8(arg_0, rand) {
  return gobi_text(8, arg_0, rand);
}

/**
 * K8 银黑桃的口上子类（KojoK4/K2 同款，钩子各自转交本文件的口上本体）。
 *
 * 每个钩子都是一行转交：迁移前族注册的第二参就是这些本体
 * （`benki_koujo_family.register(8, benki_koujo_k8)` 之类），实参原样透传，所以
 * 调用形状与台词本体一字未动。奖赏请求 / 奖赏结算后 / 惩罚结算后三处的族实参与
 * 本体形参位不同，转交时照搬迁移前注册适配器的实参表（本体首个 rand 位由调用方
 * 留空。
 *
 * 本类因此成了「K8 在哪些时机说话」的唯一清单——没有覆盖的钩子落到基类的默认
 * 实现（不输出）。兽奸与死斗场两个钩子没有分发入口（由 kojo_message_com_8 的
 * 头部检查岔入本文件的真身，这里只作声明。
 *
 * == 头部检查 ==
 *
 * 迁移前巨型函数前段的检查现在住在 `header_checks`（顺序与集合照旧），由基类
 * 模板方法先查后分支；存量用例直调模块导出的 `kojo_message_com_8` 薄壳，
 * 走同一条路径。
 */
class KojoK8 extends KojoBase {
  /**
   * 头部检查（迁移前巨型函数的前段，顺序与集合照旧）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<boolean>} true = 继续说，false = 本回合不响
   */
  async header_checks(rand) {
    const { target } = bind_ctx(rand);

    // 助手が調教した時に口上をスキップする
    if (era_flag.assi > 0 && era_flag.assiplay) {
      return false;
    }
    // 口塞着用時は口上をスキップする
    if (EraChara.get(target).tequip.get(45) && era_flag.selectcom !== 45) {
      return false;
    }
    // 失神時は口上をスキップする
    if (era_tflag.get(899)) {
      return false;
    }
    // 兽奸PLAY中は専用口上
    if (EraChara.get(target).tequip.get(89)) {
      await dog_kojo_8(rand);
      return false;
    }
    // 死斗场中は専用口上
    if (EraChara.get(target).tequip.get(55)) {
      await colosseum_kojo_8();
      return false;
    }
    // 崩坏した場合は口上をスキップする
    if (EraChara.get(target).talent.get(9) === 1) {
      return false;
    }
    // 触手調教中は口上をスキップする
    if (EraChara.get(target).tequip.get(90)) {
      return false;
    }
    return true;
  }

  /**
   * 指令分支体：按 SELECTCOM 从工厂反查 com_<编号> 方法。
   * 没有对应方法的指令静默返回 0，与拆分前没有命中分支一致。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<number>} 指令口上返回值
   */
  async select_com(rand) {
    return run_select_com(this, rand);
  }

  async kojo_message_palamcng(...args) {
    return kojo_message_palamcng_8(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_8(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k8(...args);
  }

  /** 兽奸专用（由 kojo_message_com_8 的头部检查岔入） */
  async dog_kojo(...args) {
    return dog_kojo_8(...args);
  }

  /** 死斗场专用（同上） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_8(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k8(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k8(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k8(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k8(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k8(...args);
  }

  async ntr_koujo(...args) {
    return ntr_koujo_k8(...args);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k8(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k8(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k8(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k8(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k8(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k8(...args);
  }

  /** 族实参只有角色号；本体的随机源位由调用方留空（迁移前的注册适配器同形） */
  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k8(...args);
  }

  /** 族实参是 (cid, choice)，本体还要随机源在前 */
  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k8(...args);
  }

  /** 同上；本体沿用史拼 osioki_koujo_k8（钩子名按基类） */
  async osioski_koujo(...args) {
    return osioki_koujo_k8(...args);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k8(...args);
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
    const { target, target_name, player_name } = bind_ctx(rand);
    // 爱撫 CFLAG:301
    if (EraChara.get(target).cflag.get(301) === 0) {
      // 初めて
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k8_com_kojo['com-0-1']();
      } else {
        await k8_com_kojo['com-0-2']();
      }
      EraChara.get(target).cflag.set(301, 1); // CFLAG:301 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-0-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(301, 6); // CFLAG:301 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-0-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(301, 5); // CFLAG:301 = 5
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k8_com_kojo['com-0-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(301, 4); // CFLAG:301 = 4
    } else if (
      EraChara.get(target).mark.get(2) === 2 &&
      (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv2
      await k8_com_kojo['com-0-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(301, 3); // CFLAG:301 = 3
    } else if (
      EraChara.get(target).mark.get(2) <= 1 &&
      (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
    ) {
      // それ以外
      await k8_com_kojo['com-0-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(301, 2); // CFLAG:301 = 2
    }
    return 0;
  }

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 舔阴 CFLAG:302
    if (EraChara.get(target).cflag.get(302) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(0) === 1) {
        await k8_com_kojo['com-1-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-1-2']();
      }
      EraChara.get(target).cflag.set(302, 1); // CFLAG:302 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-1-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(302, 5); // CFLAG:302 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-1-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(302, 4); // CFLAG:302 = 4
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k8_com_kojo['com-1-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(302, 3); // CFLAG:302 = 3
    } else if (
      EraChara.get(target).cflag.get(302) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（屈服刻印Lv3未満）
      await k8_com_kojo['com-1-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(302, 2); // CFLAG:302 = 2
    }
    return 0;
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 阿纳尔爱撫 CFLAG:303
    if (EraChara.get(target).cflag.get(303) === 0) {
      // 初めて
      if (EraChara.get(target).abl.get(3) >= 3) {
        await k8_com_kojo['com-2-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-2-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(303, 1); // CFLAG:TARGET:303 = 1
      return 0;
    }
    // 二回目以降
    {
      const P =
        EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3); // P = PALAM:3 + UP:3
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱+润滑Lv2以上
        await k8_com_kojo['com-2-3']();
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-2-4']();
        }
        await k8_com_kojo['com-2-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(303, 7); // CFLAG:303 = 7
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱+润滑Lv2未満
        await k8_com_kojo['com-2-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 6); // CFLAG:303 = 6
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕+润滑Lv2以上
        await k8_com_kojo['com-2-7']();
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-2-8']();
        }
        await k8_com_kojo['com-2-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(303, 5); // CFLAG:303 = 5
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕+润滑Lv2未満
        await k8_com_kojo['com-2-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 4); // CFLAG:303 = 4
      } else if (
        P >= PALAMLV[2] &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 润滑Lv2以上＋A感覚Lv3以上
        await k8_com_kojo['com-2-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(303, 3); // CFLAG:303 = 3
      } else if (
        EraChara.get(target).cflag.get(303) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外（爱無し、润滑Lv2未満、A感覚Lv3未満）
        await k8_com_kojo['com-2-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(303, 2); // CFLAG:303 = 2
      }
    }
    return 0;
  }

  /** COM 3：自慰 */
  async com_3(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 自慰 CFLAG:304
    if (EraChara.get(target).cflag.get(304) === 0) {
      // 初めて
      await k8_com_kojo['com-3-1']({ TARGET: target_name });
      EraChara.get(target).cflag.set(304, 1); // CFLAG:TARGET:304 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).talent.get(0) === 1 &&
      (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋处女
      await k8_com_kojo['com-3-2']({ TARGET: target_name });
      EraChara.get(target).cflag.set(304, 9); // CFLAG:304 = 9
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(31) >= 3 &&
      (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋自慰中毒Lv3以上（RAND:3 三选一）
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-3-3']({ TARGET: target_name });
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-3-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-3-5']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(304, 8); // CFLAG:304 = 8
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(31) < 3 &&
      (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋自慰中毒Lv3未満（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-3-6']({ TARGET: target_name });
      } else {
        await k8_com_kojo['com-3-7']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(304, 7); // CFLAG:304 = 7
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).talent.get(0) === 1 &&
      (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋处女
      await k8_com_kojo['com-3-8']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(304, 6); // CFLAG:304 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(31) >= 3 &&
      (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋自慰中毒Lv3以上（RAND:3 三选一）
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-3-9']({ TARGET: target_name });
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-3-10']({ TARGET: target_name });
      } else {
        await k8_com_kojo['com-3-11']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(304, 5); // CFLAG:304 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(31) < 3 &&
      (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋自慰中毒Lv3未満（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-3-12']({ TARGET: target_name });
      } else {
        await k8_com_kojo['com-3-13']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(304, 4); // CFLAG:304 = 4
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).abl.get(31) >= 1 &&
      (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3+自慰中毒Lv1以上（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-3-14']({ TARGET: target_name });
      } else {
        await k8_com_kojo['com-3-15']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(304, 3); // CFLAG:304 = 3
    } else if (
      EraChara.get(target).cflag.get(304) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、自慰中毒Lv1未満，RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-3-16']({ TARGET: target_name });
      } else {
        await k8_com_kojo['com-3-17']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(304, 2); // CFLAG:304 = 2
    }
    return 0;
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 胸爱撫 CFLAG:306
    const milk_body =
      EraChara.get(target).talent.get(130) === 1 &&
      EraChara.get(target).param.get(5) > PALAMLV[3] &&
      EraChara.get(target).tequip.get(16) === 0 &&
      EraChara.get(target).tequip.get(15) === 0; // 母乳体质有效条件
    if (EraChara.get(target).cflag.get(306) === 0) {
      // 初めて
      if (milk_body) {
        if (EraChara.get(target).talent.get(78) === 1) {
          await k8_com_kojo['com-5-1']();
        } else {
          await k8_com_kojo['com-5-2']();
        }
      } else if (EraChara.get(target).talent.get(78) === 1) {
        // 弄乳狂
        await k8_com_kojo['com-5-3']({ TARGET: target_name });
      } else {
        await k8_com_kojo['com-5-4']();
      }
      EraChara.get(target).cflag.set(306, 1); // CFLAG:TARGET:306 = 1
      return 0;
    }
    // 二回目以降
    if (milk_body) {
      if (
        EraChara.get(target).talent.get(78) === 1 &&
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 7 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱+弄乳狂
        await k8_com_kojo['com-5-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 4); // CFLAG:306 = 4
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-5-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 7); // CFLAG:306 = 7
      } else if (
        EraChara.get(target).talent.get(78) === 1 &&
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕+弄乳狂
        await k8_com_kojo['com-5-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 6); // CFLAG:306 = 6
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-5-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 5); // CFLAG:306 = 5
      } else if (
        EraChara.get(target).talent.get(78) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 弄乳狂
        await k8_com_kojo['com-5-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 4); // CFLAG:306 = 4
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // B感覚Lv3以上
        await k8_com_kojo['com-5-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 3); // CFLAG:306 = 3
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外（爱無し、B感覚Lv3未満）
        await k8_com_kojo['com-5-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 2); // CFLAG:306 = 2
      }
    } else {
      if (
        EraChara.get(target).talent.get(78) === 1 &&
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 7 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱+弄乳狂
        await k8_com_kojo['com-5-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 4); // CFLAG:306 = 4
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-5-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 7); // CFLAG:306 = 7
      } else if (
        EraChara.get(target).talent.get(78) === 1 &&
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕+弄乳狂
        await k8_com_kojo['com-5-14']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 6); // CFLAG:306 = 6
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-5-15']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 5); // CFLAG:306 = 5
      } else if (
        EraChara.get(target).talent.get(78) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 弄乳狂
        await k8_com_kojo['com-5-16']({ TARGET: target_name });
        EraChara.get(target).cflag.set(306, 4); // CFLAG:306 = 4
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // B感覚Lv3以上
        await k8_com_kojo['com-5-17']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 3); // CFLAG:306 = 3
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外（爱無し、B感覚Lv3未満）
        await k8_com_kojo['com-5-18']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 2); // CFLAG:306 = 2
      }
    }
    return 0;
  }

  /** COM 6：接吻 */
  async com_6(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 接吻 CFLAG:307
    if (EraChara.get(target).cflag.get(307) === 0 && era_tflag.get(13)) {
      // 初吻（主人调教）
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        era_flag.assi === 0 &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        // 淫乱かつ主人
        await k8_com_kojo['com-6-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        era_flag.assi === 0 &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        // 爱かつ主人
        await k8_com_kojo['com-6-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        // それ以外
        await k8_com_kojo['com-6-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(307, 1); // CFLAG:307 = 1
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      // （調教で）初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_com_kojo['com-6-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k8_com_kojo['com-6-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        // それ以外
        await k8_com_kojo['com-6-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(307, 1); // CFLAG:307 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-6-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(307, 5); // CFLAG:307 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-6-8']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(307, 4); // CFLAG:307 = 4
    } else if (
      EraChara.get(target).abl.get(10) >= 2 &&
      (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 顺从Lv2以上
      await k8_com_kojo['com-6-9']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(307, 3); // CFLAG:307 = 3
    } else if (
      EraChara.get(target).cflag.get(307) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-6-10']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(307, 2); // CFLAG:307 = 2
    }
    return 0;
  }

  /** COM 7：自己扒开 */
  async com_7(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 自己扒开 CFLAG:308
    if (EraChara.get(target).cflag.get(308) === 0) {
      // 初めて
      const virgin_hidden =
        EraChara.get(target).talent.get(0) === 1 &&
        EraChara.get(target).exp.get(0) === 0; // TALENT:0==1 && EXP:0==0（处女且未破处）
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_com_kojo['com-7-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (virgin_hidden) {
          await k8_com_kojo['com-7-2']();
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k8_com_kojo['com-7-3']({ TARGET: target_name });
        if (virgin_hidden) {
          await k8_com_kojo['com-7-4']();
        }
      } else {
        // それ以外（爱無し）
        await k8_com_kojo['com-7-5']({ TARGET: target_name });
        if (virgin_hidden) {
          await k8_com_kojo['com-7-6']();
        }
      }
      EraChara.get(target).cflag.set(308, 1); // CFLAG:TARGET:308 = 1
      return 0;
    }
    // 二回目以降
    const virgin_hidden =
      EraChara.get(target).talent.get(0) === 1 &&
      EraChara.get(target).exp.get(0) === 0; // TALENT:0==1 && EXP:0==0
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-7-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (virgin_hidden) {
        await k8_com_kojo['com-7-8']();
      }
      EraChara.get(target).cflag.set(308, 5); // CFLAG:308 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-7-9']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (virgin_hidden) {
        await k8_com_kojo['com-7-10']();
      }
      EraChara.get(target).cflag.set(308, 4); // CFLAG:308 = 4
    } else if (
      EraChara.get(target).abl.get(17) >= 3 &&
      (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 露出癖Lv3以上
      await k8_com_kojo['com-7-11']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (virgin_hidden) {
        await k8_com_kojo['com-7-12']();
      }
      EraChara.get(target).cflag.set(308, 3); // CFLAG:308 = 3
    } else if (
      EraChara.get(target).cflag.get(308) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、露出癖Lv3未満）
      await k8_com_kojo['com-7-13']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (virgin_hidden) {
        await k8_com_kojo['com-7-14']();
      }
      EraChara.get(target).cflag.set(308, 2); // CFLAG:308 = 2
    }
    return 0;
  }

  /** COM 8：插入手指 */
  async com_8(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 插入手指 CFLAG:309
    if (EraChara.get(target).cflag.get(309) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        await k8_com_kojo['com-8-1']();
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k8_com_kojo['com-8-2']();
      } else {
        await k8_com_kojo['com-8-3']();
      }
      EraChara.get(target).cflag.set(309, 1); // CFLAG:TARGET:309 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-8-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(309, 5); // CFLAG:309 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋屈服刻印Lv3
      await k8_com_kojo['com-8-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(309, 4); // CFLAG:309 = 4
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k8_com_kojo['com-8-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(309, 3); // CFLAG:309 = 3
    } else if (
      EraChara.get(target).cflag.get(309) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-8-7']();
      EraChara.get(target).cflag.set(309, 2); // CFLAG:309 = 2
    }
    return 0;
  }

  /** COM 9：舔肛 */
  async com_9(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 舔肛 CFLAG:310
    if (EraChara.get(target).cflag.get(310) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        await k8_com_kojo['com-9-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k8_com_kojo['com-9-2']();
      } else {
        await k8_com_kojo['com-9-3']();
      }
      EraChara.get(target).cflag.set(310, 1); // CFLAG:TARGET:310 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-9-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(310, 5); // CFLAG:310 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-9-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(310, 4); // CFLAG:310 = 4
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k8_com_kojo['com-9-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(310, 3); // CFLAG:310 = 3
    } else if (
      EraChara.get(target).cflag.get(310) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（屈服刻印Lv3未満）
      await k8_com_kojo['com-9-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(310, 2); // CFLAG:310 = 2
    }
    return 0;
  }

  /** COM 10：振动宝石 */
  async com_10(rand) {
    const { target, target_name } = bind_ctx(rand);
    // 振动宝石 CFLAG:311
    if (EraChara.get(target).cflag.get(311) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        await k8_com_kojo['com-10-1']();
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k8_com_kojo['com-10-2']();
      } else {
        await k8_com_kojo['com-10-3']();
      }
      EraChara.get(target).cflag.set(311, 1); // CFLAG:TARGET:311 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-10-4']({ TARGET: target_name });
      EraChara.get(target).cflag.set(311, 5); // CFLAG:311 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋屈服刻印Lv3
      await k8_com_kojo['com-10-5']({ TARGET: target_name });
      EraChara.get(target).cflag.set(311, 4); // CFLAG:311 = 4
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k8_com_kojo['com-10-6']({ TARGET: target_name });
      EraChara.get(target).cflag.set(311, 3); // CFLAG:311 = 3
    } else if (
      EraChara.get(target).cflag.get(311) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-10-7']({ TARGET: target_name });
      EraChara.get(target).cflag.set(311, 2); // CFLAG:311 = 2
    }
    return 0;
  }

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(11)) {
      // 壶虫 CFLAG:312（開始時）
      if (EraChara.get(target).cflag.get(312) === 0) {
        // 初めて
        if (EraChara.get(target).talent.get(0) === 1) {
          // 处女
          if (EraChara.get(target).talent.get(76) === 1) {
            await k8_com_kojo['com-11-1']();
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k8_com_kojo['com-11-2']();
          } else {
            await k8_com_kojo['com-11-3']();
          }
        } else {
          // 非处女
          if (EraChara.get(target).talent.get(76) === 1) {
            await k8_com_kojo['com-11-4']();
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k8_com_kojo['com-11-5']();
          } else {
            await k8_com_kojo['com-11-6']();
          }
        }
        EraChara.get(target).cflag.set(312, 1); // CFLAG:312 = 1
        return 0;
      }
      // 二回目以降
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(312) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-11-7']();
        }
        await k8_com_kojo['com-11-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(312, 5); // CFLAG:312 = 5
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(312) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-11-9']();
        }
        await k8_com_kojo['com-11-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(312, 4); // CFLAG:312 = 4
      } else if (
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(312) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // V感覚Lv3以上
        await k8_com_kojo['com-11-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(312, 3); // CFLAG:312 = 3
      } else if (
        EraChara.get(target).cflag.get(312) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_com_kojo['com-11-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(312, 2); // CFLAG:312 = 2
      }
      return 0;
    } else if (EraChara.get(target).tequip.get(11) === 0) {
      // 壶虫 脱着時 CFLAG:372
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(372) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-11-13']();
        EraChara.get(target).cflag.set(372, 3); // CFLAG:372 = 3
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-11-14']();
        EraChara.get(target).cflag.set(372, 2); // CFLAG:372 = 2
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k8_com_kojo['com-11-15']();
        EraChara.get(target).cflag.set(372, 1); // CFLAG:372 = 1
      }
      return 0;
    }
    return 0;
  }

  /** COM 12：振动杖 */
  async com_12(rand) {
    const { target, target_name } = bind_ctx(rand);
    // 振动杖 CFLAG:313
    if (EraChara.get(target).cflag.get(313) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        await k8_com_kojo['com-12-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k8_com_kojo['com-12-2']();
      } else {
        await k8_com_kojo['com-12-3']();
      }
      EraChara.get(target).cflag.set(313, 1); // CFLAG:313 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-12-4']({ TARGET: target_name });
      EraChara.get(target).cflag.set(313, 5); // CFLAG:313 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-12-5']({ TARGET: target_name });
      EraChara.get(target).cflag.set(313, 4); // CFLAG:313 = 4
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k8_com_kojo['com-12-6']({ TARGET: target_name });
      EraChara.get(target).cflag.set(313, 3); // CFLAG:313 = 3
    } else if (
      EraChara.get(target).cflag.get(313) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-12-7']({ TARGET: target_name });
      EraChara.get(target).cflag.set(313, 2); // CFLAG:313 = 2
    }
    return 0;
  }

  /** COM 13：肛门虫 */
  async com_13(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(13)) {
      // 肛门虫 CFLAG:314（開始時）
      if (EraChara.get(target).cflag.get(314) === 0) {
        // 初めて
        if (EraChara.get(target).talent.get(76) === 1) {
          await k8_com_kojo['com-13-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k8_com_kojo['com-13-2']({ TARGET: target_name });
        } else if (EraChara.get(target).abl.get(3) >= 3) {
          // それ以外·A感覚Lv3以上
          await k8_com_kojo['com-13-3']({ TARGET: target_name });
        } else {
          await k8_com_kojo['com-13-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(314, 1); // CFLAG:TARGET:314 = 1
        return 0;
      }
      // 二回目以降
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(314) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱＋A感覚Lv3以上
        await k8_com_kojo['com-13-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(314, 6); // CFLAG:314 = 6
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(314) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-13-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(314, 6); // CFLAG:314 = 6
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(314) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱＋A感覚Lv3以上
        await k8_com_kojo['com-13-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(314, 5); // CFLAG:314 = 5
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(314) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-13-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(314, 4); // CFLAG:314 = 4
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(314) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // A感覚Lv3以上
        await k8_com_kojo['com-13-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(314, 3); // CFLAG:314 = 3
      } else if (
        EraChara.get(target).cflag.get(314) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_com_kojo['com-13-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(314, 2); // CFLAG:314 = 2
      }
      return 0;
    } else if (EraChara.get(target).tequip.get(13) === 0) {
      // 肛门虫 脱着時 CFLAG:374
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-13-11']();
        EraChara.get(target).cflag.set(374, 4); // CFLAG:374 = 4
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-13-12']();
        EraChara.get(target).cflag.set(374, 3); // CFLAG:374 = 3
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-13-13']();
        EraChara.get(target).cflag.set(374, 2); // CFLAG:374 = 2
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k8_com_kojo['com-13-14']();
        EraChara.get(target).cflag.set(374, 1); // CFLAG:374 = 1
      }
      return 0;
    }
    return 0;
  }

  /** COM 14：阴蒂夹 */
  async com_14(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(14)) {
      // 阴蒂夹 CFLAG:315（開始時）
      if (EraChara.get(target).cflag.get(315) === 0) {
        // 初めて
        if (EraChara.get(target).talent.get(76) === 1) {
          await k8_com_kojo['com-14-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k8_com_kojo['com-14-2']();
        } else {
          await k8_com_kojo['com-14-3']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(315, 1); // CFLAG:315 = 1
        return 0;
      }
      // 二回目以降
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(315) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-14-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(315, 4); // CFLAG:315 = 4
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(315) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-14-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(315, 3); // CFLAG:315 = 3
      } else if (
        EraChara.get(target).cflag.get(315) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_com_kojo['com-14-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(315, 2); // CFLAG:315 = 2
      }
      return 0;
    } else if (EraChara.get(target).tequip.get(14) === 0) {
      // 阴蒂夹 脱着時 CFLAG:375
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(375) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-14-7']();
        EraChara.get(target).cflag.set(375, 3); // CFLAG:375 = 3
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(375) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-14-8']();
        EraChara.get(target).cflag.set(375, 2); // CFLAG:375 = 2
      } else if (
        EraChara.get(target).cflag.get(375) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k8_com_kojo['com-14-9']();
        EraChara.get(target).cflag.set(375, 1); // CFLAG:375 = 1
      }
      return 0;
    }
    return 0;
  }

  /** COM 15：乳头夹 */
  async com_15(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(15)) {
      // 乳头夹 CFLAG:316（開始時）
      if (EraChara.get(target).cflag.get(316) === 0) {
        // 初めて
        if (EraChara.get(target).talent.get(76) === 1) {
          await k8_com_kojo['com-15-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k8_com_kojo['com-15-2']();
        } else {
          await k8_com_kojo['com-15-3']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(316, 1); // CFLAG:316 = 1
        return 0;
      }
      // 二回目以降
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(78) === 1 &&
        (EraChara.get(target).cflag.get(316) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱+弄乳狂
        await k8_com_kojo['com-15-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(316, 7); // CFLAG:316 = 7
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(316) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-15-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(316, 6); // CFLAG:316 = 6
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(78) === 1 &&
        (EraChara.get(target).cflag.get(316) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕+弄乳狂
        await k8_com_kojo['com-15-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(316, 5); // CFLAG:316 = 5
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(316) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-15-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(316, 4); // CFLAG:316 = 4
      } else if (
        EraChara.get(target).talent.get(78) === 1 &&
        (EraChara.get(target).cflag.get(317) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 弄乳狂
        await k8_com_kojo['com-15-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(316, 3); // CFLAG:316 = 3
      } else if (
        EraChara.get(target).cflag.get(316) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_com_kojo['com-15-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(316, 2); // CFLAG:316 = 2
      }
      return 0;
    } else if (EraChara.get(target).tequip.get(15) === 0) {
      // 乳头夹 脱着時 CFLAG:376
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(376) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-15-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(376, 3); // CFLAG:376 = 3
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(376) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-15-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(376, 2); // CFLAG:376 = 2
      } else if (
        EraChara.get(target).cflag.get(376) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k8_com_kojo['com-15-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(376, 1); // CFLAG:376 = 1
      }
      return 0;
    }
    return 0;
  }

  /** COM 16：榨乳器 */
  async com_16(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(16)) {
      // 榨乳器（母乳体质のみ） CFLAG:317（開始時）
      if (EraChara.get(target).cflag.get(317) === 0) {
        // 初めて
        if (EraChara.get(target).talent.get(76) === 1) {
          await k8_com_kojo['com-16-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k8_com_kojo['com-16-2']({ TARGET: target_name });
        } else {
          await k8_com_kojo['com-16-3']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(317, 1); // CFLAG:317 = 1
        return 0;
      }
      // 二回目以降
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(78) === 1 &&
        (EraChara.get(target).cflag.get(317) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱+弄乳狂
        await k8_com_kojo['com-16-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(317, 7); // CFLAG:317 = 7
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(317) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-16-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(317, 6); // CFLAG:317 = 6
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(78) === 1 &&
        (EraChara.get(target).cflag.get(317) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕+弄乳狂
        await k8_com_kojo['com-16-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(317, 5); // CFLAG:317 = 5
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(317) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-16-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(317, 4); // CFLAG:317 = 4
      } else if (
        EraChara.get(target).talent.get(78) === 1 &&
        (EraChara.get(target).cflag.get(317) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 弄乳狂
        await k8_com_kojo['com-16-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(317, 3); // CFLAG:317 = 3
      } else if (
        EraChara.get(target).cflag.get(317) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_com_kojo['com-16-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(317, 2); // CFLAG:317 = 2
      }
      return 0;
    } else if (EraChara.get(target).tequip.get(16) === 0) {
      // 榨乳器 脱着時 CFLAG:377
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(377) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-16-10']();
        EraChara.get(target).cflag.set(377, 3); // CFLAG:377 = 3
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(377) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-16-11']();
        EraChara.get(target).cflag.set(377, 2); // CFLAG:377 = 2
      } else if (
        EraChara.get(target).cflag.get(377) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k8_com_kojo['com-16-12']();
        EraChara.get(target).cflag.set(377, 1); // CFLAG:377 = 1
      }
      return 0;
    }
    return 0;
  }

  /** COM 19：肛珠 */
  async com_19(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(19)) {
      // 肛珠 CFLAG:320（開始時）
      if (EraChara.get(target).cflag.get(320) === 0) {
        // 初めて
        if (EraChara.get(target).talent.get(76) === 1) {
          await k8_com_kojo['com-19-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k8_com_kojo['com-19-2']({ TARGET: target_name });
        } else if (EraChara.get(target).abl.get(3) >= 3) {
          // それ以外·肛门感觉Lv3以上
          await k8_com_kojo['com-19-3']({ TARGET: target_name });
        } else {
          await k8_com_kojo['com-19-4']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(320, 1); // CFLAG:TARGET:320 = 1
        return 0;
      }
      // 二回目以降
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(320) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱＋A感覚Lv3以上
        await k8_com_kojo['com-19-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(320, 7); // CFLAG:320 = 7
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(320) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-19-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(320, 6); // CFLAG:320 = 6
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(320) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱＋A感覚Lv3以上
        await k8_com_kojo['com-19-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(320, 5); // CFLAG:320 = 5
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(320) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-19-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(320, 4); // CFLAG:320 = 4
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(320) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // A感覚Lv3以上
        await k8_com_kojo['com-19-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(320, 3); // CFLAG:320 = 3
      } else if (
        EraChara.get(target).cflag.get(320) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_com_kojo['com-19-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(320, 2); // CFLAG:320 = 2
      }
      return 0;
    } else if (EraChara.get(target).tequip.get(19) === 0) {
      // 肛珠 脱着時 CFLAG:379
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-19-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(379, 4); // CFLAG:379 = 4
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-19-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(379, 3); // CFLAG:379 = 3
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k8_com_kojo['com-19-13']({ TARGET: target_name });
        EraChara.get(target).cflag.set(379, 2); // CFLAG:379 = 2
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k8_com_kojo['com-19-14']({ TARGET: target_name });
        EraChara.get(target).cflag.set(379, 1); // CFLAG:379 = 1
      }
      return 0;
    }
    return 0;
  }

  /** COM 20：正常位 */
  async com_20(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 正常位 CFLAG:321
    if (EraChara.get(target).cflag.get(321) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(0) === 1) {
        // 处女
        if (EraChara.get(target).talent.get(314) === 9) {
          // 魔族
          if (EraChara.get(target).talent.get(76) === 1) {
            await k8_com_kojo['com-20-1']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k8_com_kojo['com-20-2']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k8_com_kojo['com-20-3']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // 人間
          await k8_com_kojo['com-20-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k8_com_kojo['com-20-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-20-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 非处女
        await k8_com_kojo['com-20-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k8_com_kojo['com-20-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-20-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(321, 1); // CFLAG:321 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(321) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱（RAND:3 三选一，各分支内嵌 ABL:2 分档）
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-20-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-20-11']();
        }
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-20-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-20-13']();
        } else {
          await k8_com_kojo['com-20-14']();
        }
      } else {
        await k8_com_kojo['com-20-15']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-20-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-20-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(321, 6); // CFLAG:321 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕（RAND:3 三选一，各分支内嵌 ABL:2 分档）
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-20-18']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-20-19']();
        }
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-20-20']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-20-21']();
        } else {
          await k8_com_kojo['com-20-22']();
        }
      } else {
        await k8_com_kojo['com-20-23']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-20-24']();
        }
      }
      EraChara.get(target).cflag.set(321, 5); // CFLAG:321 = 5
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).abl.get(2) >= 3 &&
      (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3＋V感覚Lv3以上（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-20-25']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-20-26']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(321, 4); // CFLAG:321 = 4
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k8_com_kojo['com-20-27']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(321, 3); // CFLAG:321 = 3
    } else if (
      EraChara.get(target).cflag.get(321) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-20-28']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(321, 2); // CFLAG:321 = 2
    }
    return 0;
  }

  /** COM 21：背后位 */
  async com_21(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 背后位 CFLAG:322
    if (EraChara.get(target).cflag.get(322) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(0) === 1) {
        // 处女
        if (EraChara.get(target).talent.get(314) === 9) {
          // 魔族
          if (EraChara.get(target).talent.get(76) === 1) {
            await k8_com_kojo['com-21-1']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k8_com_kojo['com-21-2']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k8_com_kojo['com-21-3']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // 人間
          await k8_com_kojo['com-21-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k8_com_kojo['com-21-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-21-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 非处女
        await k8_com_kojo['com-21-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k8_com_kojo['com-21-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-21-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(322, 1); // CFLAG:322 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱（RAND:3 三选一，各分支内嵌 ABL:2 分档）
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-21-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-21-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-21-12']();
        }
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-21-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-21-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-21-15']();
        }
      } else {
        await k8_com_kojo['com-21-16']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-21-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-21-18']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(322, 6); // CFLAG:322 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕（RAND:3 三选一，各分支内嵌 ABL:2 分档）
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-21-19']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-21-20']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-21-21']({ TARGET: target_name });
        }
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-21-22']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-21-23']({ TARGET: target_name });
        } else {
          await k8_com_kojo['com-21-24']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        await k8_com_kojo['com-21-25']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-21-26']({ TARGET: target_name });
        } else {
          await k8_com_kojo['com-21-27']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(322, 5); // CFLAG:322 = 5
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).abl.get(2) >= 3 &&
      (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3＋V感覚Lv3以上（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-21-28']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-21-29']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(322, 4); // CFLAG:322 = 4
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k8_com_kojo['com-21-30']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(322, 3); // CFLAG:322 = 3
    } else if (
      EraChara.get(target).cflag.get(322) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-21-31']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(322, 2); // CFLAG:322 = 2
    }
    return 0;
  }

  /** COM 22：对面座位 */
  async com_22(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 对面座位 CFLAG:323（初めて分支无种族细分，仅处女/非处女两档）
    if (EraChara.get(target).cflag.get(323) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(0) === 1) {
        // 处女（模板未填写：无台词，输出空行）
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 非处女
        await k8_com_kojo['com-22-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k8_com_kojo['com-22-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-22-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(323, 1); // CFLAG:323 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(323) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱（RAND:3 三选一，各分支内嵌 ABL:2 分档）
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-22-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-22-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-22-6']();
        }
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-22-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-22-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-22-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        await k8_com_kojo['com-22-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-22-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-22-12']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(323, 6); // CFLAG:323 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕（RAND:3 三选一，各分支内嵌 ABL:2 分档）
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-22-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-22-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-22-15']();
        }
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-22-16']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-22-17']({ TARGET: target_name });
        } else {
          await k8_com_kojo['com-22-18']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        await k8_com_kojo['com-22-19']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-22-20']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-22-21']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(323, 5); // CFLAG:323 = 5
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).abl.get(2) >= 3 &&
      (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3＋V感覚Lv3以上（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-22-22']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-22-23']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(323, 4); // CFLAG:323 = 4
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k8_com_kojo['com-22-24']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(323, 3); // CFLAG:323 = 3
    } else if (
      EraChara.get(target).cflag.get(323) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-22-25']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(323, 2); // CFLAG:323 = 2
    }
    return 0;
  }

  /** COM 23：背面座位 */
  async com_23(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 背面座位 CFLAG:324（初めて分支无种族细分，同 22；二回目含 TEQUIP:57 镜子加成）
    if (EraChara.get(target).cflag.get(324) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(0) === 1) {
        // 处女（模板未填写：无台词，输出空行）
        await k8_com_kojo['com-23-1']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 非处女
        await k8_com_kojo['com-23-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k8_com_kojo['com-23-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-23-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(324, 1); // CFLAG:324 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(324) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱（RAND:3 三选一，各分支内嵌 ABL:2 分档；末尾接 TEQUIP:57 镜子加成）
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-23-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-23-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-23-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-23-8']({ TARGET: target_name });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-23-9']({ TARGET: target_name });
        } else {
          await k8_com_kojo['com-23-10']({ PLAYER: player_name });
        }
      } else {
        await k8_com_kojo['com-23-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-23-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-23-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      if (EraChara.get(target).tequip.get(57)) {
        if (EraChara.get(target).abl.get(17) >= 1) {
          await k8_com_kojo['com-23-14']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(324, 6); // CFLAG:324 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕（RAND:3 三选一，各分支内嵌 ABL:2 分档；末尾接 TEQUIP:57 镜子加成）
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-23-15']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-23-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-23-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-23-18']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-23-19']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-23-20']({ TARGET: target_name });
        }
      } else {
        await k8_com_kojo['com-23-21']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k8_com_kojo['com-23-22']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-23-23']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      if (EraChara.get(target).tequip.get(57)) {
        if (EraChara.get(target).abl.get(17) >= 1) {
          await k8_com_kojo['com-23-24']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(324, 5); // CFLAG:324 = 5
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).abl.get(2) >= 3 &&
      (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3＋V感覚Lv3以上（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-23-25']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-23-26']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(324, 4); // CFLAG:324 = 4
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k8_com_kojo['com-23-27']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(324, 3); // CFLAG:324 = 3
    } else if (
      EraChara.get(target).cflag.get(324) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-23-28']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(324, 2); // CFLAG:324 = 2
    }
    return 0;
  }

  /** COM 26：正常位肛交 */
  async com_26(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 正常位肛交 CFLAG:327（无处女判定，按 A感覚/ABL:3 分档；二回目细分 7 档）
    if (EraChara.get(target).cflag.get(327) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-26-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-26-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-26-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-26-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        // それ以外（爱無し）
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-26-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-26-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(327, 1); // CFLAG:TARGET:327 = 1
      return 0;
    }
    // 二回目以降（七档：淫乱+A感觉Lv3以上 7 / 淫乱 6 / 爱+A感觉Lv3以上 5 / 爱慕 4 / A感觉Lv3以上 3 / それ以外 2）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(327) <= 6 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-26-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-26-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(327, 7); // CFLAG:327 = 7
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-26-9']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(327, 6); // CFLAG:327 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋A感覚Lv3以上（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-26-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-26-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(327, 5); // CFLAG:327 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-26-12']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(327, 4); // CFLAG:327 = 4
    } else if (
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // A感覚Lv3以上
      await k8_com_kojo['com-26-13']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(327, 3); // CFLAG:327 = 3
    } else if (
      EraChara.get(target).cflag.get(327) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、A感覚Lv3未満）
      await k8_com_kojo['com-26-14']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(327, 2); // CFLAG:327 = 2
    }
    return 0;
  }

  /** COM 27：背后位肛交 */
  async com_27(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 背后位アナル CFLAG:328（结构同 26：无处女判定，按 A感覚/ABL:3 分档，二回目细分 7 档）
    if (EraChara.get(target).cflag.get(328) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-27-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-27-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-27-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-27-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        // それ以外（爱無し）
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-27-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-27-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(328, 1); // CFLAG:TARGET:328 = 1
      return 0;
    }
    // 二回目以降（七档，结构同 26）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-27-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-27-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(328, 7); // CFLAG:328 = 7
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-27-9']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(328, 6); // CFLAG:328 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋A感覚Lv3以上（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-27-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-27-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(328, 5); // CFLAG:328 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-27-12']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(328, 4); // CFLAG:328 = 4
    } else if (
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // A感覚Lv3以上
      await k8_com_kojo['com-27-13']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(328, 3); // CFLAG:328 = 3
    } else if (
      EraChara.get(target).cflag.get(328) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、A感覚Lv3未満）
      await k8_com_kojo['com-27-14']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(328, 2); // CFLAG:328 = 2
    }
    return 0;
  }

  /** COM 28：对面座位肛交 */
  async com_28(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 对面座位アナル CFLAG:329（结构同 26/27：无处女判定，按 A感覚/ABL:3 分档，二回目细分 7 档）
    if (EraChara.get(target).cflag.get(329) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-28-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-28-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-28-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-28-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        // それ以外（爱無し）
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-28-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-28-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(329, 1); // CFLAG:TARGET:329 = 1
      return 0;
    }
    // 二回目以降（七档，结构同 26/27）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(329) <= 6 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-28-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-28-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(329, 7); // CFLAG:329 = 7
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-28-9']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(329, 6); // CFLAG:329 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋A感覚Lv3以上（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-28-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-28-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(329, 5); // CFLAG:329 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-28-12']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(329, 4); // CFLAG:329 = 4
    } else if (
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // A感覚Lv3以上
      await k8_com_kojo['com-28-13']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(329, 3); // CFLAG:329 = 3
    } else if (
      EraChara.get(target).cflag.get(329) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、A感覚Lv3未満）
      await k8_com_kojo['com-28-14']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(329, 2); // CFLAG:329 = 2
    }
    return 0;
  }

  /** COM 29：背面座位肛交 */
  async com_29(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 背面座位肛交 CFLAG:330（结构同 26-28：无处女判定，按 A感覚/ABL:3 分档，二回目细分 7 档；
    // 首尾各接一段 TEQUIP:57 镜子 + ABL:17 羞耻PLAY 加成
    if (EraChara.get(target).cflag.get(330) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-29-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-29-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-29-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-29-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        // それ以外（爱無し）
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-29-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-29-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(330, 1); // CFLAG:TARGET:330 = 1
      // 羞耻PLAY（TEQUIP:57 镜子 + ABL:17 分档）
      if (
        EraChara.get(target).tequip.get(57) &&
        EraChara.get(target).abl.get(17) >= 1 &&
        EraChara.get(target).talent.get(85)
      ) {
        await k8_com_kojo['com-29-7']({ TARGET: target_name });
      } else if (
        EraChara.get(target).tequip.get(57) &&
        EraChara.get(target).abl.get(17) >= 1 &&
        EraChara.get(target).talent.get(76)
      ) {
        await k8_com_kojo['com-29-8']({ TARGET: target_name });
      } else if (
        EraChara.get(target).tequip.get(57) &&
        EraChara.get(target).abl.get(17) >= 1
      ) {
        await k8_com_kojo['com-29-9']({ TARGET: target_name });
      } else if (EraChara.get(target).tequip.get(57)) {
        await k8_com_kojo['com-29-10']({ TARGET: target_name });
      }
      return 0;
    }
    // 二回目以降（七档，结构同 26-28；末尾同样接羞耻PLAY 加成）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(330) <= 6 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-29-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-29-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(330, 7); // CFLAG:330 = 7
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-29-13']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(330, 6); // CFLAG:330 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋A感覚Lv3以上（RAND:2 二选一，第二分支内再嵌一次 RAND:2）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-29-14']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-29-15']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (rand_n(2) === 0) {
          await k8_com_kojo['com-29-16']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(330, 5); // CFLAG:330 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-29-17']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(330, 4); // CFLAG:330 = 4
    } else if (
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // A感覚Lv3以上
      await k8_com_kojo['com-29-18']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(330, 3); // CFLAG:330 = 3
    } else if (
      EraChara.get(target).cflag.get(330) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、A感覚Lv3未満）
      await k8_com_kojo['com-29-19']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(330, 2); // CFLAG:330 = 2
    }
    // 羞耻PLAY（TEQUIP:57 镜子 + ABL:17 分档，与初めて分支相同）
    if (
      EraChara.get(target).tequip.get(57) &&
      EraChara.get(target).abl.get(17) >= 1 &&
      EraChara.get(target).talent.get(85)
    ) {
      await k8_com_kojo['com-29-20']({ TARGET: target_name });
    } else if (
      EraChara.get(target).tequip.get(57) &&
      EraChara.get(target).abl.get(17) >= 1 &&
      EraChara.get(target).talent.get(76)
    ) {
      await k8_com_kojo['com-29-21']({ TARGET: target_name });
    } else if (
      EraChara.get(target).tequip.get(57) &&
      EraChara.get(target).abl.get(17) >= 1
    ) {
      await k8_com_kojo['com-29-22']({ TARGET: target_name });
    } else if (EraChara.get(target).tequip.get(57)) {
      await k8_com_kojo['com-29-23']({ TARGET: target_name });
    }
    return 0;
  }

  /** COM 30：手淫 */
  async com_30(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 手淫 CFLAG:331（无 A感覚 分档，按 TALENT/侍奉精神 ABL:16 分档）
    if (EraChara.get(target).cflag.get(331) === 0) {
      // 初めて（单层：无 ABL:3 细分）
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_com_kojo['com-30-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k8_com_kojo['com-30-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        // 侍奉精神Lv3以上
        await k8_com_kojo['com-30-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        // それ以外（侍奉精神Lv3未満）
        await k8_com_kojo['com-30-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(331, 1); // CFLAG:TARGET:331 = 1
      return 0;
    }
    // 二回目以降（七档）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(331) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋侍奉精神Lv3以上（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-30-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-30-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(331, 7); // CFLAG:331 = 7
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-30-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(331, 6); // CFLAG:331 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋侍奉精神Lv5（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-30-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-30-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(331, 5); // CFLAG:331 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋侍奉精神Lv3以上
      await k8_com_kojo['com-30-10']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(331, 4); // CFLAG:331 = 4
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上
      await k8_com_kojo['com-30-11']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(331, 3); // CFLAG:331 = 3
    } else if (
      EraChara.get(target).cflag.get(331) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（侍奉精神Lv3未満）
      await k8_com_kojo['com-30-12']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(331, 2); // CFLAG:331 = 2
    }
    return 0;
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 口交 CFLAG:332（无 A感覚 分档，四档；二回目以降淫乱/爱慕分支各接 RAND:3→RAND:2 双层三选一）
    if (EraChara.get(target).cflag.get(332) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_com_kojo['com-31-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k8_com_kojo['com-31-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        // 侍奉精神Lv3以上
        await k8_com_kojo['com-31-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        // それ以外（侍奉精神Lv3未満）
        await k8_com_kojo['com-31-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(332, 1); // CFLAG:TARGET:332 = 1
      return 0;
    }
    // 二回目以降（四档）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱（RAND:3→RAND:2 双层三选一）
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-31-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-31-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-31-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(332, 5); // CFLAG:332 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕（RAND:3→RAND:2 双层三选一）
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-31-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-31-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-31-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(332, 4); // CFLAG:332 = 4
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上
      await k8_com_kojo['com-31-11']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(332, 3); // CFLAG:332 = 3
    } else if (
      EraChara.get(target).cflag.get(332) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（侍奉精神Lv3未満）
      await k8_com_kojo['com-31-12']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(332, 2); // CFLAG:332 = 2
    }
    return 0;
  }

  /** COM 32：乳交 */
  async com_32(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 乳交 CFLAG:333（八档：TALENT:78 弄乳狂与 TALENT:76/85 组合出更高档；初めて 单层五分）
    if (EraChara.get(target).cflag.get(333) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(78) === 1) {
        // 弄乳狂
        await k8_com_kojo['com-32-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_com_kojo['com-32-2']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k8_com_kojo['com-32-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        // 侍奉精神Lv3以上
        await k8_com_kojo['com-32-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        // それ以外（侍奉精神Lv3未満）
        await k8_com_kojo['com-32-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(333, 1); // CFLAG:TARGET:333 = 1
      return 0;
    }
    // 二回目以降（八档）
    if (
      EraChara.get(target).talent.get(78) === 1 &&
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(333) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 弄乳狂+淫乱（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-32-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-32-7']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(333, 8); // CFLAG:333 = 8
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(333) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-32-8']({ TARGET: target_name });
      EraChara.get(target).cflag.set(333, 7); // CFLAG:333 = 7
    } else if (
      EraChara.get(target).talent.get(78) === 1 &&
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(333) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 弄乳狂+爱（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-32-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-32-10']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(333, 6); // CFLAG:333 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(333) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-32-11']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(333, 5); // CFLAG:333 = 5
    } else if (
      EraChara.get(target).talent.get(78) === 1 &&
      (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 弄乳狂（RAND:2 二选一）
      if (rand_n(2) === 0) {
        await k8_com_kojo['com-32-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-32-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(333, 4); // CFLAG:333 = 4
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上
      await k8_com_kojo['com-32-14']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(333, 3); // CFLAG:333 = 3
    } else if (
      EraChara.get(target).cflag.get(333) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（侍奉精神Lv3未満）
      await k8_com_kojo['com-32-15']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(333, 2); // CFLAG:333 = 2
    }
    return 0;
  }

  /** COM 33：股间性交 */
  async com_33(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 股间性交 CFLAG:334（无 RAND；二回目以降五档，顶两档额外要求 TALENT:0 处女）
    if (EraChara.get(target).cflag.get(334) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_com_kojo['com-33-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱有り
        await k8_com_kojo['com-33-2']();
      } else {
        // それ以外（爱無し）
        await k8_com_kojo['com-33-3']();
      }
      EraChara.get(target).cflag.set(334, 1); // CFLAG:TARGET:334 = 1
      return 0;
    }
    // 二回目以降（五档）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).talent.get(0) === 1 &&
      (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱+处女
      await k8_com_kojo['com-33-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(334, 6); // CFLAG:334 = 6
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-33-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(334, 5); // CFLAG:334 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).talent.get(0) === 1 &&
      (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱有り+处女
      await k8_com_kojo['com-33-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(334, 4); // CFLAG:334 = 4
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 爱有り
      await k8_com_kojo['com-33-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(334, 3); // CFLAG:334 = 3
    } else if (
      EraChara.get(target).cflag.get(334) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し）
      await k8_com_kojo['com-33-8']({ TARGET: target_name });
      EraChara.get(target).cflag.set(334, 2); // CFLAG:334 = 2
    }
    return 0;
  }

  /** COM 34：骑乘位 */
  async com_34(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 骑乘位 CFLAG:335（初めて 三层嵌套 处女×种族×性格 → 9 落点，同 20/21；
    // 二回目以降七档：淫乱+V感覚Lv3以上(8)/淫乱(7)/爱+V感覚Lv3以上(6)/爱慕(5)/屈服刻印Lv3+V感覚Lv3以上(4)/屈服刻印Lv3(3)/それ以外(2)
    if (EraChara.get(target).cflag.get(335) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(0) === 1) {
        // 处女
        if (EraChara.get(target).talent.get(314) === 9) {
          // 魔族
          if (EraChara.get(target).talent.get(76) === 1) {
            await k8_com_kojo['com-34-1']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k8_com_kojo['com-34-2']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k8_com_kojo['com-34-3']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          // 非魔族（种族分支同 3639，仅文本略去"我的魔族小穴"等种族用词）
          if (EraChara.get(target).talent.get(76) === 1) {
            await k8_com_kojo['com-34-4']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k8_com_kojo['com-34-5']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k8_com_kojo['com-34-6']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
      } else {
        // 非处女
        if (EraChara.get(target).talent.get(76) === 1) {
          await k8_com_kojo['com-34-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k8_com_kojo['com-34-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-34-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(335, 1); // CFLAG:TARGET:335 = 1
      return 0;
    }
    // 二回目以降（七档）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(2) >= 3 &&
      (EraChara.get(target).cflag.get(335) <= 7 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱+V感覚Lv3以上（RAND:4→RAND:3→RAND:2 三层四选一）
      if (rand_n(4) === 0) {
        await k8_com_kojo['com-34-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(3) === 0) {
        await k8_com_kojo['com-34-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-34-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-34-13']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(335, 8); // CFLAG:335 = 8
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(335) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-34-14']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(335, 7); // CFLAG:335 = 7
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(2) >= 3 &&
      (EraChara.get(target).cflag.get(335) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 爱+V感覚Lv3以上（RAND:4→RAND:3→RAND:2 三层四选一）
      if (rand_n(4) === 0) {
        await k8_com_kojo['com-34-15']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(3) === 0) {
        await k8_com_kojo['com-34-16']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-34-17']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-34-18']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(335, 6); // CFLAG:335 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-34-19']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(335, 5); // CFLAG:335 = 5
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).abl.get(2) >= 3 &&
      (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3＋V感覚Lv3以上（RAND:3→RAND:2 二层三选一）
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-34-20']({ TARGET: target_name });
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-34-21']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k8_com_kojo['com-34-22']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(335, 4); // CFLAG:335 = 4
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k8_com_kojo['com-34-23']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(335, 3); // CFLAG:335 = 3
    } else if (
      EraChara.get(target).cflag.get(335) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-34-24']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(335, 2); // CFLAG:335 = 2
    }
    return 0;
  }

  /** COM 35：全身擦洗 */
  async com_35(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 全身擦洗 CFLAG:336（无 A感覚 分档，四档；侍奉精神Lv3以上（三档）内嵌一条 SIF 独立于 CFLAG 推进）
    if (EraChara.get(target).cflag.get(336) === 0) {
      // 初めて
      if (EraChara.get(target).abl.get(16) >= 3) {
        // 侍奉精神Lv3以上
        await k8_com_kojo['com-35-1']();
      } else {
        // それ以外
        await k8_com_kojo['com-35-2']();
      }
      EraChara.get(target).cflag.set(336, 1); // CFLAG:TARGET:336 = 1
      return 0;
    }
    // 二回目以降（四档）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋侍奉精神Lv5
      await k8_com_kojo['com-35-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(336, 5); // CFLAG:336 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(336) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋侍奉精神Lv5
      await k8_com_kojo['com-35-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(336, 4); // CFLAG:336 = 4
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上（SIF 独立分支，仅台词条件出现，CFLAG 推进不受影响）
      await k8_com_kojo['com-35-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-35-6']();
      }
      EraChara.get(target).cflag.set(336, 3); // CFLAG:336 = 3
    } else if (
      EraChara.get(target).cflag.get(336) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-35-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(336, 2); // CFLAG:336 = 2
    }
    return 0;
  }

  /** COM 36：骑乘位肛交 */
  async com_36(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 骑乘位肛交 CFLAG:337（无处女判定，按 A感觉/ABL:3 分档；二回目细分 7 档，结构同 SELECTCOM 26-29）
    if (EraChara.get(target).cflag.get(337) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-36-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-36-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-36-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-36-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        // それ以外（爱無し）
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k8_com_kojo['com-36-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k8_com_kojo['com-36-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(337, 1); // CFLAG:TARGET:337 = 1
      return 0;
    }
    // 二回目以降（七档：淫乱+A感觉Lv3以上 7 / 淫乱 6 / 爱+A感觉Lv3以上 5 / 爱慕 4 / A感觉Lv3以上 3 / それ以外 2）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(337) <= 6 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-36-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-36-8']({ TARGET: target_name });
      } else {
        await k8_com_kojo['com-36-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(337, 7); // CFLAG:337 = 7
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(337) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-36-10']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(337, 6); // CFLAG:337 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(3) === 0) {
        await k8_com_kojo['com-36-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k8_com_kojo['com-36-12']({ TARGET: target_name });
      } else {
        await k8_com_kojo['com-36-13']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(337, 5); // CFLAG:337 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-36-14']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(337, 4); // CFLAG:337 = 4
    } else if (
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // A感觉Lv3以上
      await k8_com_kojo['com-36-15']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(337, 3); // CFLAG:337 = 3
    } else if (
      EraChara.get(target).cflag.get(337) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、A感觉Lv3未满）
      await k8_com_kojo['com-36-16']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(337, 2); // CFLAG:337 = 2
    }
    return 0;
  }

  /** COM 37：肛门侍奉 */
  async com_37(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 肛门侍奉 CFLAG:338（无 A感觉/淫乱-爱慕 初めて分档，结构同 SELECTCOM 35 的二回目四档）
    if (EraChara.get(target).cflag.get(338) === 0) {
      // 初めて
      if (EraChara.get(target).abl.get(16) >= 3) {
        // 侍奉精神Lv3以上
        await k8_com_kojo['com-37-1']();
      } else {
        // それ以外（侍奉精神Lv3未满）
        await k8_com_kojo['com-37-2']();
      }
      EraChara.get(target).cflag.set(338, 1); // CFLAG:TARGET:338 = 1
      return 0;
    }
    // 二回目以降（四档：淫乱＋侍奉精神Lv5(5)/爱＋侍奉精神Lv5(4)/侍奉精神Lv3以上(3)/それ以外(2)）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋侍奉精神Lv5
      await k8_com_kojo['com-37-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(338, 5); // CFLAG:338 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋侍奉精神Lv5
      await k8_com_kojo['com-37-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(338, 4); // CFLAG:338 = 4
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上
      await k8_com_kojo['com-37-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(338, 3); // CFLAG:338 = 3
    } else if (
      EraChara.get(target).cflag.get(338) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（侍奉精神Lv3未满）
      await k8_com_kojo['com-37-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(338, 2); // CFLAG:338 = 2
    }
    return 0;
  }

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { target, target_name } = bind_ctx(rand);
    // 打屁股 CFLAG:341（初めて 单档；二回目以降四档，受虐狂っ気/ABL:21）
    if (EraChara.get(target).cflag.get(341) === 0) {
      // 初めて
      await k8_com_kojo['com-40-1']();
      EraChara.get(target).cflag.set(341, 1); // CFLAG:TARGET:341 = 1
      return 0;
    }
    // 二回目以降（四档：淫乱＋受虐狂っ気Lv3(5)/爱＋受虐狂っ気Lv3(4)/苦痛刻印Lv3+屈服刻印Lv3(3)/それ以外(2)）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(21) >= 3 &&
      (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋受虐狂っ気Lv3
      await k8_com_kojo['com-40-2']({ TARGET: target_name });
      EraChara.get(target).cflag.set(341, 5); // CFLAG:TARGET:341 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(21) >= 3 &&
      (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋受虐狂っ気Lv3
      await k8_com_kojo['com-40-3']({ TARGET: target_name });
      EraChara.get(target).cflag.set(341, 4); // CFLAG:TARGET:341 = 4
    } else if (
      EraChara.get(target).mark.get(0) === 3 &&
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 苦痛刻印Lv3+屈服刻印Lv3
      await k8_com_kojo['com-40-4']({ TARGET: target_name });
      EraChara.get(target).cflag.set(341, 3); // CFLAG:TARGET:341 = 3
    } else if (
      EraChara.get(target).cflag.get(341) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-40-5']({ TARGET: target_name });
      EraChara.get(target).cflag.set(341, 2); // CFLAG:TARGET:341 = 2
    }
    return 0;
  }

  /** COM 41：鞭 */
  async com_41(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 鞭 CFLAG:342（初めて 单档；二回目以降八档，受虐狂っ気/ABL:21 三级门槛叠 淫乱/爱/单独）
    if (EraChara.get(target).cflag.get(342) === 0) {
      // 初めて
      await k8_com_kojo['com-41-1']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(342, 1); // CFLAG:TARGET:342 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(21) >= 5 &&
      (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋受虐狂っ気Lv5以上
      await k8_com_kojo['com-41-2']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(342, 9); // CFLAG:TARGET:342 = 9
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(21) >= 3 &&
      (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋受虐狂っ気Lv3以上
      await k8_com_kojo['com-41-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(342, 8); // CFLAG:TARGET:342 = 8
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-41-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(342, 7); // CFLAG:TARGET:342 = 7
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(21) >= 5 &&
      (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋受虐狂っ気Lv5以上
      await k8_com_kojo['com-41-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(342, 6); // CFLAG:TARGET:342 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(21) >= 3 &&
      (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋受虐狂っ気Lv3以上
      await k8_com_kojo['com-41-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(342, 5); // CFLAG:TARGET:342 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(342) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-41-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(342, 4); // CFLAG:TARGET:342 = 4
    } else if (
      EraChara.get(target).abl.get(21) >= 3 &&
      (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 受虐狂っ気Lv3以上
      await k8_com_kojo['com-41-8']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(342, 3); // CFLAG:TARGET:342 = 3
    } else if (
      EraChara.get(target).cflag.get(342) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-41-9']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(342, 2); // CFLAG:TARGET:342 = 2
    }
    return 0;
  }

  /** COM 42：针 */
  async com_42(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 针 CFLAG:343（初めて 单档；二回目以降八档，结构同 SELECTCOM 41 鞭）
    if (EraChara.get(target).cflag.get(343) === 0) {
      // 初めて
      await k8_com_kojo['com-42-1']();
      EraChara.get(target).cflag.set(343, 1); // CFLAG:TARGET:343 = 1
      return 0;
    }
    // 二回目以降
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(21) >= 5 &&
      (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋受虐狂っ気Lv5以上
      await k8_com_kojo['com-42-2']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(343, 9); // CFLAG:TARGET:343 = 9
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(21) >= 3 &&
      (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋受虐狂っ気Lv3以上
      await k8_com_kojo['com-42-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(343, 8); // CFLAG:TARGET:343 = 8
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-42-4']({ TARGET: target_name });
      EraChara.get(target).cflag.set(343, 7); // CFLAG:TARGET:343 = 7
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(21) >= 5 &&
      (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋受虐狂っ気Lv5以上
      await k8_com_kojo['com-42-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(343, 6); // CFLAG:TARGET:343 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(21) >= 3 &&
      (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋受虐狂っ気Lv3以上
      await k8_com_kojo['com-42-6']({ TARGET: target_name });
      EraChara.get(target).cflag.set(343, 5); // CFLAG:TARGET:343 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-42-7']({ TARGET: target_name });
      EraChara.get(target).cflag.set(343, 4); // CFLAG:TARGET:343 = 4
    } else if (
      EraChara.get(target).abl.get(21) >= 3 &&
      (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 受虐狂っ気Lv3以上
      await k8_com_kojo['com-42-8']({ TARGET: target_name });
      EraChara.get(target).cflag.set(343, 3); // CFLAG:TARGET:343 = 3
    } else if (
      EraChara.get(target).cflag.get(343) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-42-9']({ TARGET: target_name });
      EraChara.get(target).cflag.set(343, 2); // CFLAG:TARGET:343 = 2
    }
    return 0;
  }

  /** COM 43：眼罩 */
  async com_43(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(43)) {
      // 眼罩 CFLAG:344（開始時，TEQUIP:43 已装）
      if (EraChara.get(target).cflag.get(344) === 0) {
        // 初めて
        await k8_com_kojo['com-43-1']({ TARGET: target_name });
        EraChara.get(target).cflag.set(344, 1); // CFLAG:TARGET:344 = 1
        return 0;
      }
      // 二回目以降（八档：淫乱/爱两支各叠受虐狂っ気Lv5以上/Lv3以上/单独三级，加受虐狂っ気Lv3以上与それ以外）
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 8 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱＋受虐狂っ気Lv5以上
        await k8_com_kojo['com-43-2']();
        EraChara.get(target).cflag.set(344, 9); // CFLAG:TARGET:344 = 9
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 7 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱＋受虐狂っ気Lv3以上
        await k8_com_kojo['com-43-3']();
        EraChara.get(target).cflag.set(344, 8); // CFLAG:TARGET:344 = 8
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(344) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-43-4']();
        EraChara.get(target).cflag.set(344, 7); // CFLAG:TARGET:344 = 7
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 爱＋受虐狂っ気Lv5以上
        await k8_com_kojo['com-43-5']();
        EraChara.get(target).cflag.set(344, 6); // CFLAG:TARGET:344 = 6
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱＋受虐狂っ気Lv3以上
        await k8_com_kojo['com-43-6']();
        EraChara.get(target).cflag.set(344, 5); // CFLAG:TARGET:344 = 5
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(344) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-43-7']();
        EraChara.get(target).cflag.set(344, 4); // CFLAG:TARGET:344 = 4
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 受虐狂っ気Lv3以上
        await k8_com_kojo['com-43-8']();
        EraChara.get(target).cflag.set(344, 3); // CFLAG:TARGET:344 = 3
      } else if (
        EraChara.get(target).cflag.get(344) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_com_kojo['com-43-9']();
        EraChara.get(target).cflag.set(344, 2); // CFLAG:TARGET:344 = 2
      }
      return 0;
    } else if (EraChara.get(target).tequip.get(43) === 0) {
      // 眼罩 CFLAG:380（終了時，TEQUIP:43 已摘下；三档台词相同，仅推进门槛/CFLAG 不同）
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(380) < 3 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-43-10']();
        EraChara.get(target).cflag.set(380, 3); // CFLAG:380 = 3
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(380) < 2 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-43-11']();
        EraChara.get(target).cflag.set(380, 2); // CFLAG:380 = 2
      } else if (
        EraChara.get(target).cflag.get(380) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_com_kojo['com-43-12']();
        EraChara.get(target).cflag.set(380, 1); // CFLAG:380 = 1
      }
      return 0;
    }
    return 0;
  }

  /** COM 44：绳子 */
  async com_44(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(44)) {
      // 绳子 CFLAG:345（開始時，TEQUIP:44 已装；结构同 SELECTCOM 43 眼罩八档）
      if (EraChara.get(target).cflag.get(345) === 0) {
        // 初めて
        await k8_com_kojo['com-44-1']();
        EraChara.get(target).cflag.set(345, 1); // CFLAG:TARGET:345 = 1
        return 0;
      }
      // 二回目以降
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(345) <= 8 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱＋受虐狂っ気Lv5以上
        await k8_com_kojo['com-44-2']({ TARGET: target_name });
        EraChara.get(target).cflag.set(345, 9); // CFLAG:TARGET:345 = 9
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(345) <= 7 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱＋受虐狂っ気Lv3以上
        await k8_com_kojo['com-44-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(345, 8); // CFLAG:TARGET:345 = 8
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(345) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-44-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(345, 7); // CFLAG:TARGET:345 = 7
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(345) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 爱＋受虐狂っ気Lv5以上
        await k8_com_kojo['com-44-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(345, 6); // CFLAG:TARGET:345 = 6
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(345) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱＋受虐狂っ気Lv3以上
        await k8_com_kojo['com-44-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(345, 5); // CFLAG:TARGET:345 = 5
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(345) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-44-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(345, 4); // CFLAG:TARGET:345 = 4
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(345) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 受虐狂っ気Lv3以上
        await k8_com_kojo['com-44-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(345, 3); // CFLAG:TARGET:345 = 3
      } else if (
        EraChara.get(target).cflag.get(345) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_com_kojo['com-44-9']();
        EraChara.get(target).cflag.set(345, 2); // CFLAG:TARGET:345 = 2
      }
      return 0;
    } else if (EraChara.get(target).tequip.get(44) === 0) {
      // 绳子 CFLAG:385（終了時，TEQUIP:44 已解开；淫乱/爱慕同档 <2，それ以外 <1）
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-44-10']();
        EraChara.get(target).cflag.set(385, 2); // CFLAG:385 = 2
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-44-11']();
        EraChara.get(target).cflag.set(385, 2); // CFLAG:385 = 2
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_com_kojo['com-44-12']();
        EraChara.get(target).cflag.set(385, 1); // CFLAG:385 = 1
      }
      return 0;
    }
    return 0;
  }

  /** COM 45：口塞 */
  async com_45(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(45)) {
      // 口塞 CFLAG:346（開始時，TEQUIP:45 已装；结构同 SC43/44 八档，
      // 上六档各嵌一层 IF TEQUIP:43（眼罩）分岔追加句尾——PRINTFORM 不换行不等待，
      // 接续的 PRINTW 才等待，两者拼成一整句
      if (EraChara.get(target).cflag.get(346) === 0) {
        // 初めて
        await k8_com_kojo['com-45-1']();
        EraChara.get(target).cflag.set(346, 1); // CFLAG:TARGET:346 = 1
        return 0;
      }
      // 二回目以降
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(346) <= 8 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱＋受虐狂っ気Lv5以上
        await k8_com_kojo['com-45-2']();
        // 同一行输出：无后缀 PRINTFORM 与 IF 首支的 PRINTW 同属一行。
        // 另一支与首支互斥、自带收行，只能自己成句。前缀「X自己戴上了口枷」
        // 因此在两处各写一次，是有意的：首支那句要自带完整行（拼接基准的槽位序要含
        // %SAVESTR:TARGET%，而另一支的记号集是空集，改成 ${} 槽位会判成多一个记号
        const mouth_gag_word = `${target_name}自己戴上了口枷`;
        if (EraChara.get(target).tequip.get(43)) {
          await era.printAndWait(
            `${target_name}自己戴上了口枷` + `嘴的缝隙里，漏出了灼热的吐息………`,
          );
        } else {
          await era.printAndWait(mouth_gag_word + `眼神快融化了………`);
        }
        EraChara.get(target).cflag.set(346, 9); // CFLAG:TARGET:346 = 9
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(346) <= 7 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱＋受虐狂っ気Lv3以上
        await k8_com_kojo['com-45-3']();
        // 与上一段同型
        const mouth_gag_word = `${target_name}被按上了口塞`;
        if (EraChara.get(target).tequip.get(43)) {
          await era.printAndWait(
            `${target_name}被按上了口塞` + `嘴的缝隙里，漏出了灼热的吐息………`,
          );
        } else {
          await era.printAndWait(mouth_gag_word + `眼神快融化了………`);
        }
        EraChara.get(target).cflag.set(346, 8); // CFLAG:TARGET:346 = 8
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(346) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-45-4']();
        // 与上一段同型（本档另一支含 %SAVESTR:PLAYER%）
        const mouth_gag_word = `${target_name}被戴上了口塞`;
        if (EraChara.get(target).tequip.get(43)) {
          await era.printAndWait(
            `${target_name}被戴上了口塞` + `嘴的缝隙里，漏出了灼热的吐息………`,
          );
        } else {
          await era.printAndWait(
            mouth_gag_word + `皱着眉看着${player_name}………`,
          );
        }
        EraChara.get(target).cflag.set(346, 7); // CFLAG:TARGET:346 = 7
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(346) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 爱＋受虐狂っ気Lv5以上
        await k8_com_kojo['com-45-5']();
        // 与上一段同型
        const mouth_gag_word = `${target_name}被按上了口塞`;
        if (EraChara.get(target).tequip.get(43)) {
          await era.printAndWait(
            `${target_name}被按上了口塞` + `嘴的缝隙里，漏出了灼热的吐息………`,
          );
        } else {
          await era.printAndWait(mouth_gag_word + `眼神快融化了………`);
        }
        EraChara.get(target).cflag.set(346, 6); // CFLAG:TARGET:346 = 6
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(346) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱＋受虐狂っ気Lv3以上
        await k8_com_kojo['com-45-6']();
        // 与上一段同型
        const mouth_gag_word = `${target_name}被按上了口塞`;
        if (EraChara.get(target).tequip.get(43)) {
          await era.printAndWait(
            `${target_name}被按上了口塞` + `嘴的缝隙里，漏出了灼热的吐息………`,
          );
        } else {
          await era.printAndWait(mouth_gag_word + `眼神快融化了………`);
        }
        EraChara.get(target).cflag.set(346, 5); // CFLAG:TARGET:346 = 5
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(346) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-45-7']();
        // 与上一段同型（本档另一支含 %SAVESTR:PLAYER%）
        const mouth_gag_word = `${target_name}被按上了口塞`;
        if (EraChara.get(target).tequip.get(43)) {
          await era.printAndWait(
            `${target_name}被按上了口塞` + `嘴的缝隙里，漏出了灼热的吐息………`,
          );
        } else {
          await era.printAndWait(
            mouth_gag_word + `皱着眉看着${player_name}………`,
          );
        }
        EraChara.get(target).cflag.set(346, 4); // CFLAG:TARGET:346 = 4
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(346) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 受虐狂っ気Lv3以上
        await k8_com_kojo['com-45-8']();
        // 与上一段同型
        const mouth_gag_word = `${target_name}被按上了口塞`;
        if (EraChara.get(target).tequip.get(43)) {
          await era.printAndWait(
            `${target_name}被按上了口塞` + `嘴的缝隙里，漏出了灼热的吐息………`,
          );
        } else {
          await era.printAndWait(mouth_gag_word + `眼神快融化了………`);
        }
        EraChara.get(target).cflag.set(346, 3); // CFLAG:TARGET:346 = 3
      } else if (
        EraChara.get(target).cflag.get(346) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_com_kojo['com-45-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(346, 2); // CFLAG:TARGET:346 = 2
      }
      return 0;
    } else if (EraChara.get(target).tequip.get(45) === 0) {
      // 口塞 CFLAG:386（終了時，TEQUIP:45 已取下；三档台词相同，仅推进门槛/CFLAG 不同）
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(386) < 3 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-45-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(386, 3); // CFLAG:386 = 3
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-45-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(386, 2); // CFLAG:386 = 2
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_com_kojo['com-45-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(386, 1); // CFLAG:386 = 1
      }
      return 0;
    }
    return 0;
  }

  /** COM 46：灌肠+肛塞 */
  async com_46(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(46)) {
      // 灌肠肛塞 CFLAG:347（開始時，TEQUIP:46 已装；无終了時分支，仅此一档）
      if (EraChara.get(target).cflag.get(347) === 0) {
        // 初めて
        await k8_com_kojo['com-46-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(347, 1); // CFLAG:TARGET:347 = 1
        return 0;
      }
      // 二回目以降（六档：淫乱＋A感觉Lv3以上＋受虐狂っ気Lv3以上(7)/淫乱(6)/爱＋A感觉Lv3以上＋受虐狂っ気Lv3以上(5)/爱慕(4)/A感觉Lv3以上＋受虐狂っ気Lv3以上(3)/それ以外(2)）
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(347) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱＋A感觉Lv3以上＋受虐狂っ気Lv3以上
        await k8_com_kojo['com-46-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(347, 7); // CFLAG:347 = 7
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(347) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k8_com_kojo['com-46-3']({ TARGET: target_name });
        EraChara.get(target).cflag.set(347, 6); // CFLAG:347 = 6
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(347) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱＋A感觉Lv3以上＋受虐狂っ気Lv3以上
        await k8_com_kojo['com-46-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(347, 5); // CFLAG:347 = 5
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(347) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k8_com_kojo['com-46-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(347, 4); // CFLAG:347 = 4
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(347) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // A感觉Lv3以上＋受虐狂っ気Lv3以上
        await k8_com_kojo['com-46-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(347, 3); // CFLAG:347 = 3
      } else if (
        EraChara.get(target).cflag.get(347) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k8_com_kojo['com-46-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(347, 2); // CFLAG:347 = 2
      }
      return 0;
    }
    return 0;
  }

  /** COM 55：放置ＰＬＡＹ */
  async com_55(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 放置PLAY CFLAG:356
    if (EraChara.get(target).cflag.get(356) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k8_com_kojo['com-55-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_com_kojo['com-55-2']({ TARGET: target_name });
      } else {
        // それ以外
        await k8_com_kojo['com-55-3']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(356, 1); // CFLAG:356 = 1
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).param.get(5) >= PALAMLV[3] &&
      (EraChara.get(target).cflag.get(356) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 二回目以降·淫乱＋欲情Lv3以上
      await k8_com_kojo['com-55-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(356, 6); // CFLAG:356 = 6
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(356) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k8_com_kojo['com-55-5']({ TARGET: target_name });
      EraChara.get(target).cflag.set(356, 5); // CFLAG:356 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).param.get(5) >= PALAMLV[3] &&
      (EraChara.get(target).cflag.get(356) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋欲情Lv3以上
      await k8_com_kojo['com-55-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(356, 4); // CFLAG:356 = 4
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(356) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-55-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(356, 3); // CFLAG:356 = 3
    } else if (
      EraChara.get(target).cflag.get(356) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-55-8']({ TARGET: target_name });
      EraChara.get(target).cflag.set(356, 2); // CFLAG:356 = 2
    }
    await era.print(''); // PRINTL（空行）
    // 无论初めて/二回目，附加当前装备状态的补充描写（SIF 逐项独立判定，与档位无关）
    if (EraChara.get(target).tequip.get(11)) {
      await k8_com_kojo['com-55-9']({ TARGET: target_name });
    }
    if (EraChara.get(target).tequip.get(13)) {
      await k8_com_kojo['com-55-10']({ TARGET: target_name });
    }
    if (EraChara.get(target).tequip.get(19)) {
      await k8_com_kojo['com-55-11']({ TARGET: target_name });
    }
    if (EraChara.get(target).tequip.get(14)) {
      await k8_com_kojo['com-55-12']({ TARGET: target_name });
    }
    if (EraChara.get(target).tequip.get(15)) {
      await k8_com_kojo['com-55-13']({ TARGET: target_name });
    }
    if (EraChara.get(target).tequip.get(16)) {
      await k8_com_kojo['com-55-14']({ TARGET: target_name }); // PRINTFORML（不等待）
    }
    if (EraChara.get(target).tequip.get(17)) {
      await k8_com_kojo['com-55-15']({ TARGET: target_name });
    }
    if (EraChara.get(target).tequip.get(43)) {
      await k8_com_kojo['com-55-16']({ TARGET: target_name });
    }
    if (EraChara.get(target).tequip.get(44)) {
      await k8_com_kojo['com-55-17']({ TARGET: target_name });
    }
    if (EraChara.get(target).tequip.get(46)) {
      await k8_com_kojo['com-55-18']({ TARGET: target_name });
    }
    if (EraChara.get(target).tequip.get(49)) {
      await k8_com_kojo['com-55-19']({ TARGET: target_name });
    }
    if (EraChara.get(target).tequip.get(53)) {
      await k8_com_kojo['com-55-20']({ TARGET: target_name });
    }
    return 0;
  }

  /** COM 56：交谈 */
  async com_56(rand) {
    const { target, target_name, player_name, rand_n } = bind_ctx(rand);
    // 交谈 CFLAG:357
    const master_name = chara_name(0); // %NAME:MASTER%
    // 无后缀 PRINTFORM %SAVESTR:PLAYER%——它与后面 IF 链首支的收行同属
    // 一行。各支自带收行，前缀在分支外取值；首支那两句把整行写在一起
    // （拼接基准的槽位序要含 %SAVESTR:PLAYER%）
    const talk_prefix = `${player_name}`;
    // 快感装备（11/13/14/15/16/17 任一）→「快乐的」、痛苦装备
    // （44/49）→「痛苦的」（两处 IF/ELSEIF 的条件提到语句外，文本留在输出语句里）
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
    if (EraChara.get(target).cflag.get(357) === 0) {
      // 初めて
      if (EraChara.get(target).tequip.get(53) === 1) {
        // ビデオ自己紹介
        await k8_com_kojo['com-56-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (
          EraChara.get(target).talent.get(89) ||
          EraChara.get(target).abl.get(17) >= 5
        ) {
          // 同一行输出：无后缀 PRINTFORM + SIF 的 PRINTFORM + 收行
          // 的 PRINTFORML。SIF 条件提到语句外当条件、文本留在输出语句里
          const masturbation = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}把自己的本名和至今为止的性经验` +
              (masturbation ? `甚至自慰时妄想的内容都` : '') +
              `微笑的娓娓道来……`,
          );
          await k8_com_kojo['com-56-2']();
          era_tflag.set(32, era_tflag.get(32) | 2); // TFLAG:32 |= 2
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          await k8_com_kojo['com-56-3']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2); // TFLAG:32 |= 2
        } else if (
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          await k8_com_kojo['com-56-4']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2); // TFLAG:32 |= 2
        } else {
          await k8_com_kojo['com-56-5']({ TARGET: target_name });
        }
      } else {
        // 无摄像
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k8_com_kojo['com-56-6']({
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
            talk_prefix +
              `刚和她交谈了几句、${target_name}就一边晃着腰，一边不停的说着猥琐的语言`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).abl.get(10) >= 5 ||
            EraChara.get(target).talent.get(85)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 同一行输出：无后缀 PRINTFORM + IF/ELSEIF 的
          // PRINT（互斥两支）+ 收行的 PRINTFORML
          await era.print(
            talk_prefix +
              `刚和她交谈了几句、${target_name}就一边发出着` +
              (equip_pleasure ? `快乐的` : equip_pain ? `痛苦的` : '') +
              `声音，一边拼命忍耐着的回着话`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await era.print(
            talk_prefix +
              `刚和她交谈了几句、${target_name}就毫无隔阂的回起话来`,
          );
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          EraChara.get(target).abl.get(10) >= 3
        ) {
          await era.print(
            talk_prefix + `刚和她交谈了几句、${target_name}一点点的回起话来`,
          );
        } else {
          await era.print(
            talk_prefix +
              `刚和她说了几句话、${target_name}就好像认真的听了起来…`,
          );
        }
      }
      EraChara.get(target).cflag.set(357, 1); // CFLAG:357 = 1
      return 0;
    }
    // 二回目以降（不更新 CFLAG:357，此后每次都走这里）
    if (EraChara.get(target).tequip.get(53) === 1) {
      // ビデオ自己紹介
      await k8_com_kojo['com-56-7']({
        TARGET: target_name,
        MASTER: master_name,
      });
      if (
        EraChara.get(target).param.get(5) >= PALAMLV[4] &&
        (EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5) &&
        era_tflag.get(60)
      ) {
        await k8_com_kojo['com-56-8']({ TARGET: target_name });
        era_tflag.set(32, era_tflag.get(32) | 2); // TFLAG:32 |= 2
      } else if (
        EraChara.get(target).param.get(5) >= PALAMLV[4] &&
        (EraChara.get(target).talent.get(76) ||
          EraChara.get(target).abl.get(11) >= 5) &&
        era_tflag.get(60)
      ) {
        await k8_com_kojo['com-56-9']({ TARGET: target_name });
        era_tflag.set(32, era_tflag.get(32) | 2); // TFLAG:32 |= 2
      } else if (
        rand_n(3) === 0 &&
        (EraChara.get(target).talent.get(89) ||
          EraChara.get(target).abl.get(17) >= 5)
      ) {
        const masturbation = EraChara.get(target).abl.get(31) >= 3;
        await era.print(
          `${target_name}把自己的本名和至今为止的性经验` +
            (masturbation ? `、甚至自慰时妄想的内容都` : '') +
            `一边微笑一边喋喋不休的讲着……`,
        );
        await k8_com_kojo['com-56-10']();
        era_tflag.set(32, era_tflag.get(32) | 2); // TFLAG:32 |= 2
      } else if (
        EraChara.get(target).param.get(5) >= PALAMLV[4] &&
        (EraChara.get(target).talent.get(76) ||
          EraChara.get(target).abl.get(11) >= 5)
      ) {
        await k8_com_kojo['com-56-11']({ TARGET: target_name });
        era_tflag.set(32, era_tflag.get(32) | 2); // TFLAG:32 |= 2
      } else if (
        EraChara.get(target).talent.get(85) ||
        EraChara.get(target).abl.get(10) >= 3 ||
        EraChara.get(target).abl.get(11) >= 4 ||
        EraChara.get(target).abl.get(17) >= 2
      ) {
        await k8_com_kojo['com-56-12']({ TARGET: target_name });
        era_tflag.set(32, era_tflag.get(32) | 2); // TFLAG:32 |= 2
      } else {
        await k8_com_kojo['com-56-13']({ TARGET: target_name });
      }
    } else {
      // 无摄像（上一段同型）
      if (
        EraChara.get(target).param.get(5) >= PALAMLV[4] &&
        (EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5) &&
        era_tflag.get(60)
      ) {
        await k8_com_kojo['com-56-14']({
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
          talk_prefix +
            `刚和她交谈了几句、${target_name}就一边晃着腰，一边不停的说着猥琐的语言`,
        );
      } else if (
        (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).abl.get(10) >= 5 ||
          EraChara.get(target).talent.get(85)) &&
        EraChara.get(target).param.get(5) >= PALAMLV[4]
      ) {
        // 与上一段同型
        await era.print(
          talk_prefix +
            `刚和她交谈了几句、${target_name}就一边发出着` +
            (equip_pleasure ? `快乐的` : equip_pain ? `痛苦的` : '') +
            `声音、一边拼命忍耐着的回着话`,
        );
      } else if (
        EraChara.get(target).param.get(4) >= PALAMLV[4] ||
        EraChara.get(target).talent.get(85) ||
        EraChara.get(target).abl.get(10) >= 5
      ) {
        await era.print(
          talk_prefix + `刚和她交谈了几句、${target_name}就毫无隔阂的回起话来`,
        );
      } else if (
        EraChara.get(target).param.get(4) >= PALAMLV[2] ||
        EraChara.get(target).abl.get(10) >= 3
      ) {
        await era.print(
          talk_prefix + `刚和她交谈了几句、${target_name}一点点的回起话来`,
        );
      } else {
        await era.print(
          talk_prefix + `刚和她说了几句话、${target_name}就好像认真的听了起来…`,
        );
      }
    }
    return 0;
  }

  /** COM 69：六九式 */
  async com_69(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 六九式 CFLAG:364
    if (EraChara.get(target).cflag.get(364) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_com_kojo['com-69-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k8_com_kojo['com-69-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        // 侍奉精神Lv3以上
        await k8_com_kojo['com-69-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        // それ以外（侍奉精神Lv3未満）
        await k8_com_kojo['com-69-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(364, 1); // CFLAG:TARGET:364 = 1
      return 0;
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(364) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 二回目以降·淫乱
      await k8_com_kojo['com-69-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(364, 5); // CFLAG:364 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(364) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-69-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(364, 4); // CFLAG:364 = 4
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(364) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上
      await k8_com_kojo['com-69-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(364, 3); // CFLAG:364 = 3
    } else if (
      EraChara.get(target).cflag.get(364) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（侍奉精神Lv3未満）
      await k8_com_kojo['com-69-8']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(364, 2); // CFLAG:364 = 2
    }
    return 0;
  }

  /** COM 80：强制口交 */
  async com_80(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 强制口交 CFLAG:381（初めて 3 档，二回目 4 档，档位结构不对称）
    if (EraChara.get(target).cflag.get(381) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_com_kojo['com-80-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        // 侍奉精神Lv3以上
        await k8_com_kojo['com-80-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        // それ以外
        await k8_com_kojo['com-80-3']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(381, 1); // CFLAG:TARGET:381 = 1
      return 0;
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(381) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 二回目以降·淫乱
      await k8_com_kojo['com-80-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(381, 5); // CFLAG:381 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(381) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱＋侍奉精神Lv5
      await k8_com_kojo['com-80-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(381, 4); // CFLAG:381 = 4
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(381) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上
      await k8_com_kojo['com-80-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(381, 3); // CFLAG:381 = 3
    } else if (
      EraChara.get(target).cflag.get(381) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k8_com_kojo['com-80-7']({ TARGET: target_name });
      EraChara.get(target).cflag.set(381, 2); // CFLAG:381 = 2
    }
    return 0;
  }

  /** COM 123：乳夹口交 */
  async com_123(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 乳夹口交 CFLAG:360
    const big_breast = () =>
      EraChara.get(target).talent.get(110) === 1 ||
      EraChara.get(target).talent.get(114) === 1 ||
      EraChara.get(target).talent.get(119) === 1; // TALENT:110/114/119（巨乳系）
    if (EraChara.get(target).cflag.get(360) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(78) === 1) {
        // 弄乳狂
        await k8_com_kojo['com-123-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (big_breast()) {
          await k8_com_kojo['com-123-2']();
        }
      } else {
        // それ以外
        await k8_com_kojo['com-123-3']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(360, 1); // CFLAG:TARGET:360 = 1
      return 0;
    } else if (
      EraChara.get(target).talent.get(78) === 1 &&
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(360) <= 7 || era_flag.kojo_switch === 2)
    ) {
      // 二回目以降·弄乳狂+淫乱
      if (big_breast()) {
        await k8_com_kojo['com-123-4']();
      }
      await k8_com_kojo['com-123-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(360, 8); // CFLAG:360 = 8
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(360) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      if (big_breast()) {
        await k8_com_kojo['com-123-6']();
      }
      await k8_com_kojo['com-123-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(360, 7); // CFLAG:360 = 7
    } else if (
      EraChara.get(target).talent.get(78) === 1 &&
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(360) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 弄乳狂+爱
      if (big_breast()) {
        await k8_com_kojo['com-123-8']();
      }
      await k8_com_kojo['com-123-9']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(360, 6); // CFLAG:360 = 6
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(360) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      if (big_breast()) {
        await k8_com_kojo['com-123-10']();
      }
      await k8_com_kojo['com-123-11']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(360, 5); // CFLAG:360 = 5
    } else if (
      EraChara.get(target).talent.get(78) === 1 &&
      (EraChara.get(target).cflag.get(360) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 弄乳狂
      await k8_com_kojo['com-123-12']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (big_breast()) {
        await k8_com_kojo['com-123-13']();
      }
      EraChara.get(target).cflag.set(360, 4); // CFLAG:360 = 4
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(360) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上
      await k8_com_kojo['com-123-14']({ TARGET: target_name });
      EraChara.get(target).cflag.set(360, 3); // CFLAG:360 = 3
    } else if (
      EraChara.get(target).cflag.get(360) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（侍奉精神Lv3未満）
      await k8_com_kojo['com-123-15']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(360, 2); // CFLAG:360 = 2
    }
    return 0;
  }

  /** COM 125：口交时自慰 */
  async com_125(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 口交时自慰 CFLAG:361
    if (EraChara.get(target).cflag.get(361) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_com_kojo['com-125-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k8_com_kojo['com-125-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        // 侍奉精神Lv3以上
        await k8_com_kojo['com-125-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        // それ以外（侍奉精神Lv3未満）
        await k8_com_kojo['com-125-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(361, 1); // CFLAG:TARGET:361 = 1
      return 0;
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(361) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 二回目以降·淫乱
      await k8_com_kojo['com-125-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(361, 5); // CFLAG:361 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(361) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-125-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(361, 4); // CFLAG:361 = 4
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(361) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上
      await k8_com_kojo['com-125-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(361, 3); // CFLAG:361 = 3
    } else if (
      EraChara.get(target).cflag.get(361) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（侍奉精神Lv3未満）
      await k8_com_kojo['com-125-8']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(361, 2); // CFLAG:361 = 2
    }
    return 0;
  }

  /** COM 126：手搓口交 */
  async com_126(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 手搓口交 CFLAG:362
    if (EraChara.get(target).cflag.get(362) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_com_kojo['com-126-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k8_com_kojo['com-126-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        // 侍奉精神Lv3以上
        await k8_com_kojo['com-126-3']({ TARGET: target_name });
      } else {
        // それ以外（侍奉精神Lv3未満）
        await k8_com_kojo['com-126-4']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(362, 1); // CFLAG:TARGET:362 = 1
      return 0;
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(362) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 二回目以降·淫乱
      await k8_com_kojo['com-126-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(362, 5); // CFLAG:362 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(362) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-126-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(362, 4); // CFLAG:362 = 4
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(362) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上
      await k8_com_kojo['com-126-7']({ TARGET: target_name });
      EraChara.get(target).cflag.set(362, 3); // CFLAG:362 = 3
    } else if (
      EraChara.get(target).cflag.get(362) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（侍奉精神Lv3未満）
      await k8_com_kojo['com-126-8']({ TARGET: target_name });
      EraChara.get(target).cflag.set(362, 2); // CFLAG:362 = 2
    }
    return 0;
  }

  /** COM 127：真空口交 */
  async com_127(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 真空口交 CFLAG:363
    if (EraChara.get(target).cflag.get(363) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_com_kojo['com-127-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k8_com_kojo['com-127-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k8_com_kojo['com-127-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        // それ以外（侍奉精神Lv3未満）
        await k8_com_kojo['com-127-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(363, 1); // CFLAG:TARGET:363 = 1
      return 0;
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 二回目以降·淫乱
      await k8_com_kojo['com-127-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(363, 5); // CFLAG:363 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-127-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(363, 4); // CFLAG:363 = 4
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k8_com_kojo['com-127-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(363, 3); // CFLAG:363 = 3
    } else if (
      EraChara.get(target).cflag.get(363) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（侍奉精神Lv3未満）
      await k8_com_kojo['com-127-8']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(363, 2); // CFLAG:363 = 2
    }
    return 0;
  }

  /** COM 124：深喉 */
  async com_124(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 深喉 CFLAG:365（二回目以降四档）
    if (EraChara.get(target).cflag.get(365) === 0) {
      // 初めて
      if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k8_com_kojo['com-124-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k8_com_kojo['com-124-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        // 侍奉精神Lv3以上
        await k8_com_kojo['com-124-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        // それ以外（侍奉精神Lv3未満）
        await k8_com_kojo['com-124-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(365, 1); // CFLAG:TARGET:365 = 1
      return 0;
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(365) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 二回目以降·淫乱
      await k8_com_kojo['com-124-5']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(365, 5); // CFLAG:365 = 5
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(365) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k8_com_kojo['com-124-6']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(365, 4); // CFLAG:365 = 4
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(365) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 侍奉精神Lv3以上
      await k8_com_kojo['com-124-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(365, 3); // CFLAG:365 = 3
    } else if (
      EraChara.get(target).cflag.get(365) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（侍奉精神Lv3未満）
      await k8_com_kojo['com-124-8']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(365, 2); // CFLAG:365 = 2
    }
    return 0;
  }

  /** COM 87：穿环 */
  async com_87(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    // 穿环 CFLAG:348
    const P = piercing_state.p; // COM87 跨模块存活态（piercing-state.js 写入，此处只读）
    if (EraChara.get(target).cflag.get(348) === 0) {
      // 初めて
      if (era_flag.assi > 0 && era_flag.assiplay) {
        // 助手（此档不打印，PRINTFORM 无参数）
        await era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        if (EraChara.get(target).cflag.get(7) & P) {
          await k8_com_kojo['com-87-1']({ TARGET: target_name });
          if (P === 1) {
            await k8_com_kojo['com-87-2']({ TARGET: target_name });
          } else if (P === 2) {
            await k8_com_kojo['com-87-3']({ TARGET: target_name });
          } else if (P === 4) {
            await k8_com_kojo['com-87-4']({ TARGET: target_name });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k8_com_kojo['com-87-5']({ TARGET: target_name });
            } else {
              await k8_com_kojo['com-87-6']({ TARGET: target_name });
            }
          } else if (P === 16) {
            await k8_com_kojo['com-87-7']({ TARGET: target_name });
          } else if (P === 32) {
            await k8_com_kojo['com-87-8']({ TARGET: target_name });
          } else if (P === 64) {
            await k8_com_kojo['com-87-9']({ TARGET: target_name });
          }
        } else {
          await k8_com_kojo['com-87-10']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        if (EraChara.get(target).cflag.get(7) & P) {
          await k8_com_kojo['com-87-11']({ TARGET: target_name });
          if (P === 1) {
            await k8_com_kojo['com-87-12']({ TARGET: target_name });
          } else if (P === 2) {
            await k8_com_kojo['com-87-13']({ TARGET: target_name });
          } else if (P === 4) {
            await k8_com_kojo['com-87-14']({ TARGET: target_name });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k8_com_kojo['com-87-15']({ TARGET: target_name });
            } else {
              await k8_com_kojo['com-87-16']({ TARGET: target_name });
            }
          } else if (P === 16) {
            // 两条无后缀 PRINTFORM 同属一行
            await k8_com_kojo['com-87-17']({ TARGET: target_name });
          } else if (P === 32) {
            await k8_com_kojo['com-87-18']({ TARGET: target_name });
          } else if (P === 64) {
            await k8_com_kojo['com-87-19']({ TARGET: target_name });
          }
        } else {
          await k8_com_kojo['com-87-20']({ TARGET: target_name });
        }
      } else {
        // それ以外
        if (EraChara.get(target).cflag.get(7) & P) {
          await k8_com_kojo['com-87-21']({ TARGET: target_name });
          if (P === 1) {
            await k8_com_kojo['com-87-22']({ TARGET: target_name });
          } else if (P === 2) {
            await k8_com_kojo['com-87-23']({ TARGET: target_name });
          } else if (P === 4) {
            await k8_com_kojo['com-87-24']({ TARGET: target_name });
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k8_com_kojo['com-87-25']({ TARGET: target_name });
            } else {
              await k8_com_kojo['com-87-26']({ TARGET: target_name });
            }
          } else if (P === 16) {
            await k8_com_kojo['com-87-27']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (P === 32) {
            await k8_com_kojo['com-87-28']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (P === 64) {
            await k8_com_kojo['com-87-29']({ TARGET: target_name });
          }
        } else {
          await k8_com_kojo['com-87-30']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(348, 1); // CFLAG:TARGET:348 = 1
      return 0;
    } else if (era_flag.assi > 0 && era_flag.assiplay) {
      // 二回目以降·助手（此档不打印，PRINTFORM 无参数；不更新 CFLAG:348）
      await era.print('');
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(348) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      if (EraChara.get(target).cflag.get(7) & P) {
        await k8_com_kojo['com-87-31']({ TARGET: target_name });
        if (P === 1) {
          await k8_com_kojo['com-87-32']({ TARGET: target_name });
        } else if (P === 2) {
          await k8_com_kojo['com-87-33']({ TARGET: target_name });
        } else if (P === 4) {
          await k8_com_kojo['com-87-34']({ TARGET: target_name });
        } else if (P === 8) {
          if (
            EraChara.get(target).talent.get(121) ||
            EraChara.get(target).talent.get(122)
          ) {
            await k8_com_kojo['com-87-35']({ TARGET: target_name });
          } else {
            await k8_com_kojo['com-87-36']({ TARGET: target_name });
          }
        } else if (P === 16) {
          await k8_com_kojo['com-87-37']({ TARGET: target_name });
        } else if (P === 32) {
          await k8_com_kojo['com-87-38']({ TARGET: target_name });
        } else if (P === 64) {
          await k8_com_kojo['com-87-39']({ TARGET: target_name });
        }
      } else {
        await k8_com_kojo['com-87-40']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(348, 4); // CFLAG:348 = 4
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(348) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      if (EraChara.get(target).cflag.get(7) & P) {
        await k8_com_kojo['com-87-41']({ TARGET: target_name });
        if (P === 1) {
          await k8_com_kojo['com-87-42']({ TARGET: target_name });
        } else if (P === 2) {
          await k8_com_kojo['com-87-43']({ TARGET: target_name });
        } else if (P === 4) {
          await k8_com_kojo['com-87-44']({ TARGET: target_name });
        } else if (P === 8) {
          if (
            EraChara.get(target).talent.get(121) ||
            EraChara.get(target).talent.get(122)
          ) {
            await k8_com_kojo['com-87-45']({ TARGET: target_name });
          } else {
            await k8_com_kojo['com-87-46']({ TARGET: target_name });
          }
        } else if (P === 16) {
          // 两条无后缀 PRINTFORM 同属一行
          await k8_com_kojo['com-87-47']({ TARGET: target_name });
        } else if (P === 32) {
          await k8_com_kojo['com-87-48']({ TARGET: target_name });
        } else if (P === 64) {
          await k8_com_kojo['com-87-49']({ TARGET: target_name });
        }
      } else {
        await k8_com_kojo['com-87-50']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(348, 3); // CFLAG:348 = 3
    } else if (
      EraChara.get(target).cflag.get(348) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      if (EraChara.get(target).cflag.get(7) & P) {
        await k8_com_kojo['com-87-51']({ TARGET: target_name });
        if (P === 1) {
          await k8_com_kojo['com-87-52']({ TARGET: target_name });
        } else if (P === 2) {
          await k8_com_kojo['com-87-53']({ TARGET: target_name });
        } else if (P === 4) {
          await k8_com_kojo['com-87-54']({ TARGET: target_name });
        } else if (P === 8) {
          if (
            EraChara.get(target).talent.get(121) ||
            EraChara.get(target).talent.get(122)
          ) {
            await k8_com_kojo['com-87-55']({ TARGET: target_name });
          } else {
            await k8_com_kojo['com-87-56']({ TARGET: target_name });
          }
        } else if (P === 16) {
          await k8_com_kojo['com-87-57']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (P === 32) {
          await k8_com_kojo['com-87-58']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (P === 64) {
          await k8_com_kojo['com-87-59']({ TARGET: target_name });
        }
      } else {
        await k8_com_kojo['com-87-60']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(348, 2); // CFLAG:348 = 2
    }
    return 0;
  }
}

/**
 * 兼容导出：口上测试直调本函数驱动头部检查与指令分支。
 * 与工厂入口同一条路径：基类模板方法 → header_checks → select_com。
 * 适配器不是口上本体——指令口上的接线由工厂的 run_select_com 完成。
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @returns {Promise<number>} 0（调用方不读）
 */
const kojo_message_com_8 = async (rand) => new KojoK8(8).kojo_message_com(rand);

// 模块装载即登记口上类（这是本模块唯一的启动副作用：分发按键查工厂
// 事件接线在 kojo-system.js 一处完成。
register_kojo(8, KojoK8);

module.exports = {
  KojoK8,
  kojo_message_com_8,
  dog_kojo_8,
  kojo_message_palamcng_8,
  kojo_message_markcng_8,
  self_kojo_k8,
  dungeon_ryouzyoku_k8,
  dungeon_ryouzyoku_after_k8,
  dungeon_victory_k8,
  dungeon_attack_k8,
  benki_koujo_k8,
  colosseum_kojo_8,
  ntr_koujo_k8,
  exucution_koujo_k8,
  museum_koujo_k8,
  banishment_koujo_k8,
  public_exucution_koujo_k8,
  grotesque_koujo_k8,
  enterenemy_koujo_k8,
  gohoubi_request_koujo_k8,
  gohoubi_after_koujo_k8,
  osioki_koujo_k8,
  gobi_koujo_k8,
};
