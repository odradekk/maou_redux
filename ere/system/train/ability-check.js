/**
 * @file 能力提升退出时的欲情/坦率检查共用子程序。
 *
 * juel-check.js 的退出段与 ability_up_core 的 [999] 分支
 * （page/page-ability-up.js）都会调用，因此不能各自复制或打桩。
 *
 * == TFLAG:25 的调教外通道（#179 TFLAG:18/45 同款处置） ==
 *
 * ability_up_core 跑在商店，不在 beginTrain/endTrain 之间；ere 的 tflag
 * 桶随 endTrain 删除，调教外写 TFLAG:25 会报「key error in
 * getter/setter」（era-fixture 的 TRAIN_ONLY_TABLES 镜像同一条）。TFLAG:25
 * 没有任何读取点（唯一写入点即此处，另一处只在 event-train-normal.js
 * 里按回合清零），跳过写入不丢可观察行为，因此不需要 cloth.js 那样的
 * 掩码返回值通道，按同一约定加 in_train 开关直接跳过写入即可。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const { in_train_window, juel_settled } = require('#/utils/train-settle');

/**
 * 欲情检查：欲望（ABL:11）≥3 时清除压抑/抵抗，否定点数减半。
 * @param {number} target 当前调教对象
 * @param {object} [opts]
 * @param {boolean} [opts.in_train] 调教内调用（缺省 true：置位时写
 *   TFLAG:25）。调教外（ability_up_core）传 false——文件头「TFLAG:25 的
 *   调教外通道」节。
 */
function yokubo_up_check(target, { in_train = true } = {}) {
  if (
    Math.floor(EraChara.get(target).abl.get(11)) >= 3 &&
    (EraChara.get(target).talent.get(32) || EraChara.get(target).talent.get(34))
  ) {
    era.print(`${EraChara.get(target).name ?? ''}的`);
    if (EraChara.get(target).talent.get(32)) {
      era.print('【压抑】');
      EraChara.get(target).talent.set(32, 0);
    }
    if (EraChara.get(target).talent.get(34)) {
      era.print('【抵抗】');
      EraChara.get(target).talent.set(34, 0);
    }
    era.print('失去了');
    era.print('否定点数减半');
    // 否定点数读「结算后的值」（juel + gotjuel）：本函数在引擎 endTrain
    // 之前跑，本次调教刚获得/抵消的否定都还记在 gotjuel 里（#875）。调教内
    // 减半后的值要落回 gotjuel（juel 由引擎加算）；窗口外（商店、userablup
    // 这类没有调教会话的调用）没有 gotjuel 表，直接写 juel。in_train 只决定
    // TFLAG:25 写不写，表的选择以引擎的调教名单为准。
    const halved = Math.floor(juel_settled(target, 100) / 2);
    if (in_train && in_train_window(target)) {
      EraChara.get(target).gotjewel.set(
        100,
        halved - EraChara.get(target).jewel.get(100),
      );
    } else {
      EraChara.get(target).jewel.set(100, halved);
    }
    if (in_train) {
      era_tflag.set(25, 1);
    }
  }
}

/**
 * 坦率检查：顺从（ABL:10）≥4，且反抗心、傲娇（TALENT:11/18）同时成立时，
 * 反抗心 → 坦率。
 * @param {number} target 当前调教对象
 */
function jujun_up_check(target) {
  if (
    Math.floor(EraChara.get(target).abl.get(10)) >= 4 &&
    EraChara.get(target).talent.get(11) && // 反抗心
    EraChara.get(target).talent.get(18) // 傲娇
  ) {
    era.print(`${EraChara.get(target).name ?? ''}的【反抗心】失去了，`);
    era.print('【坦率】获得。');
    EraChara.get(target).talent.set(11, 0);
    EraChara.get(target).talent.set(13, 1);
  }
}

module.exports = { yokubo_up_check, jujun_up_check };
