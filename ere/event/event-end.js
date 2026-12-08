/**
 * @file 调教结束事件 EVENTEND 的处理器（issue #44，#LATER 档真身）。
 *
 * STATE.AFTERTRAIN 的主体（train-end.js 的 run_aftertrain 发起链、收尾
 * era.endTrain）。死亡分支把机械清理交给 train-end.js 的 defer_train_death
 * 并延迟除名（协议与时序见该文件头）。死亡分支内的
 * BEGIN TURNEND 以返回值交出并当场结束本函数（#6 语义：BEGIN 结束当前
 * 函数、链继续），其后的善恶值/时常发情/气力回复/珠结算/指针还原一并跳过。
 *
 * 真身一览：self_check / aftertrain_cloth / re_clothed /
 * karma（各自工单）；charadead_check 自 #548（S7）起为真身
 * （ere/event/event-aftertrain.js）。
 * event_maou_tenshin 自 #400（N16）起为真身（ere/event/event-nextday.js）。
 * 一次性珠结算（run_juel_check）已随 #47 实现
 * （system/train/juel-check.js，含与 era.endTrain 的职责划分定案）。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const { on, TIER } = require('#/system/event/registry');
const { begin, is_state, STATE } = require('#/system/flow/game-state');
const { event_maou_tenshin } = require('#/event/event-nextday');
const { run_juel_check } = require('#/system/train/juel-check');
const { sell_video } = require('#/system/stronghold/sell-video');
const era_flag = require('#/era-utils/era-flag');
// aftertrain_cloth / re_clothed 自 #215（J5）起为真身（train 域的
// ere/system/train/cloth.js——EVENTEND 在 endTrain 之前发（run_aftertrain
// 的既有次序），TFLAG:45 的读写落在火车表内，原生成立）
const { aftertrain_cloth, re_clothed } = require('#/system/train/cloth');
const { sell_fightmoney, sell_milk } = require('#/system/stronghold/sale');
// charadead_check 自 #548（S7）起为真身（ere/event/event-aftertrain.js）
const { charadead_check, self_check } = require('#/event/event-aftertrain');
// 死亡删除分支的机械清理与延迟除名（收尾协调器）
const { defer_train_death } = require('#/system/train/train-end');
const { karma } = require('#/system/chara/chara-stats');
const { EVENT } = require('#/data/event-name-const');
const { palam_settled } = require('#/data/palam-level-const');

async function handle_end_later(settlement) {
  era.print('调教结束了。');
  await era.waitAnyKey();

  // 角色復位（读 train 循环暂存的 T:10/11/12）。
  // MASTER = T:10 —— ere 侧 MASTER 不是变量而是常量约定（恒角色 0，
  // CONTEXT.md），暂存值亦恒 0，此行为空操作、不落槽位
  era_flag.target = era_flag.target_backup; // TARGET = T:11
  if (era_flag.assi) {
    era_flag.assi = era_flag.assi_backup; // SIF ASSI → ASSI = T:12
  }

  // 失神時の口上非表示の回復（TFLAG:860 → FLAG:7）
  const faint_flag = era_tflag.get(860) || 0;
  if (faint_flag === 1) {
    era_flag.kojo_switch = 1;
    era_tflag.set(860, 0);
  } else if (faint_flag === 2) {
    era_flag.kojo_switch = 2;
    era_tflag.set(860, 0);
  }

  // 今回の調教対象と助手を記録（FLAG:1 = 前回调教目标、
  // FLAG:2 = 前回助手——TARGET:1/ASSI:1 是 train 循环的记录值）
  era_flag.last_train_target = era_flag.target_record;
  era_flag.last_assistant = era_flag.assi_record;

  // 調教後に死んでいる可能性をチェック（#548 起真身：
  // ere/event/event-aftertrain.js。RESULT 0 = 存活 / 1 = 已死；魔王自己
  // 死亡且无候补时在真身内回标题，转场目标原样上抛，#852）
  const charadead_result = await charadead_check();
  if (is_state(charadead_result)) {
    return charadead_result;
  }

  // 生きていれば調教後行為のチェック（IF RESULT == 0）
  if (charadead_result === 0) {
    await self_check();
    era.drawLine();
  }

  // 三笔卖出结算（母乳与死斗场 #335、录像 #336 起全为真身）
  await sell_milk();
  await sell_video(era_flag.target, era_flag.assi);
  await sell_fightmoney();

  // 生きていて着衣モードなら調教後の衣類の処理（FLAG:37 =
  // 着衣系统，开局置 1；#215 真身——调教内调用，TFLAG:45
  // 直读直清）
  if (
    (era_flag.clothing_system || 0) !== 0 &&
    (EraChara.get(era_flag.target).base.get(0) || 0) > 0
  ) {
    await aftertrain_cloth(era_flag.target);
    // 衣類の再着衣
    await re_clothed(era_flag.target);
  }

  // 調教後に死ぬか臨死状態なら珠を獲得せずに、ターゲットを
  // 空にしてターン終了
  const target = era_flag.target;
  const target_stamina = EraChara.get(target).base.get(0) || 0;
  const target_willpower = EraChara.get(target).base.get(1) || 0;
  if (target_stamina < 1 && target !== 0) {
    // 死亡的机械步骤（除名登记/指针清空/队伍移除/待结算珠清零）收进
    // 收尾协调器；实际除名在引擎收尾后冲账（时序约束见其文件头）。待除名
    // 目标经 run_aftertrain 交来的 settlement 参数回传（#881）
    defer_train_death(settlement, target);
    return begin(STATE.TURNEND); // —— 结束本函数，其后结算整段跳过
  } else if ((target_stamina < 1 || target_willpower < 1) && target === 0) {
    // 魔王换人的处理（调教目标 == 魔王且倒下：濒死/气力尽）——
    // 本体在 ere/event/event-nextday.js，#400（N16）接入
    await event_maou_tenshin();
  }

  // 善恶值増減（EX:1 私处绝顶 / EX:2 肛门绝顶，零指令下恒 0）
  if (EraChara.get(era_flag.target).ex.get(1)) {
    era.print('(私处绝顶使善恶值:-1)'); // PRINTW
    await era.waitAnyKey(); // PRINTW 的读键
    karma(era_flag.target, -1); // CALL KARMA, TARGET, -1
  }
  if (EraChara.get(era_flag.target).ex.get(2)) {
    era.print('(肛门绝顶使善恶值:-2)');
    await era.waitAnyKey();
    karma(era_flag.target, -2);
  }

  // 时常发情（非「时常发情」体质时，润滑/欲情各按万分比蓄积
  // 进 CFLAG:81/82；不足 10000 则清零）
  if (
    (era_flag.always_aroused_disabled || 0) === 0 &&
    !EraChara.get(era_flag.target).talent.get(271)
  ) {
    // 润滑（PALAM:3）
    const lubrication = palam_settled(era_flag.target, 3);
    if (lubrication >= 10000) {
      EraChara.get(era_flag.target).cflag.add(
        81,
        Math.floor(lubrication / 10000),
      );
    } else {
      EraChara.get(era_flag.target).cflag.set(81, 0);
    }
    // 欲情（PALAM:5）
    const desire = palam_settled(era_flag.target, 5);
    if (desire >= 10000) {
      EraChara.get(era_flag.target).cflag.add(82, Math.floor(desire / 10000));
    } else {
      EraChara.get(era_flag.target).cflag.set(82, 0);
    }
  }

  // 调教奴隶的气力回复（FLAG:400 开、TALENT:85 爱慕加成）
  let recover = 0;
  if (
    (era_flag.hero_campaign_active || 0) !== 0 &&
    EraChara.get(era_flag.target).talent.get(85)
  ) {
    era.print('*因奴隶的爱而恢复了气力*');
    recover = 700;
  } else if ((era_flag.hero_campaign_active || 0) !== 0) {
    era.print('*因调教奴隶而恢复了气力*');
    recover = 500;
  }
  // BASE:0:1 = 魔王（角色 0）的气力，回复后钳到上限
  EraChara.get(0).base.add(1, recover);
  const max_willpower = EraChara.get(0).maxbase.get(1) || 0;
  if ((EraChara.get(0).base.get(1) || 0) > max_willpower) {
    EraChara.get(0).base.set(1, max_willpower);
  }

  // 何点数を得られたか（一次性珠结算，#47 实现——普通 CALL
  // 非引擎回调；结算本体与 era.endTrain 的职责划分见 juel-check.js
  // 文件头：run_juel_check 只写 gotjuel，链后的 endTrain 才把本次调教的
  // 珠收益（含负的抵消与消费）加进 juel —— #875）
  await run_juel_check();

  // 切换回原来的目标与助手（train 循环记录的 TARGET:1/ASSI:1）
  era_flag.assi = era_flag.assi_record;
  era_flag.target = era_flag.target_record;

  // 能力値の上昇はメイン画面で行わせる → 回合结算
  return begin(STATE.TURNEND);
}

/**
 * 本模块的事件处理器：由 system/flow/startup.js 的装配表按顺序调用 register()
 * 注册（模块装载本身不注册，装配顺序见该文件）。
 */
function register() {
  on(EVENT.END, handle_end_later, TIER.LATER);
}

module.exports = { register };
