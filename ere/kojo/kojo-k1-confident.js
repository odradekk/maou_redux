/**
 * @file 自信家性格口上 K1：指令口上全部分支与非调教函数（issue #232，J22）。
 *
 * == 状态机（CFLAG:301～400，个位数推进） ==
 *
 * 与 K5 同构：初回 → 1；二回目以降按素质/刻印取首个命中，FLAG:7 == 2（默认）
 * 时上限被旁路、同支每次出声；FLAG:7 == 1 时逐阶段各出一次声。
 *
 * SELL_MATURO_K0 成熟出售真身已随 #338 接通。
 *
 * == 口上子类（#855） ==
 *
 * 文件末尾的 KojoK1 是口上基类（`ere/kojo/kojo-base.js`）的子类：22 个钩子各自
 * 转交本文件的口上本体，注册进工厂后由 `run_kojo` 取实例执行。台词本体没有搬家
 * （#891/#892 迁 .kojo 时整体替换），本票只把「K1 在哪个时机说话」收成一张清单。
 *
 * == 指令口上（#861） ==
 *
 * 指令口上不再是一个按 SELECTCOM 逐段 if 的巨型函数：每个指令一个
 * `com_<编号>` 方法，由工厂的 `run_select_com` 按训练指令枚举
 * （`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND`）反查；头部检查收在
 * `header_checks()`，共用读取面由 `bind_ctx(rand)` 提供。模块导出的
 * `kojo_message_com_N` 是薄壳，走基类模板方法（头部检查 → 指令方法）。
 */

/* eslint-disable no-irregular-whitespace -- 台词含全角空格（U+3000），按原样保留 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const era_item = require('#/era-utils/era-item');
const { sell_maturo_k0 } = require('#/system/stronghold/sell-maturo-k0');
const era_flag = require('#/era-utils/era-flag');
const { KojoBase } = require('#/kojo/kojo-base');
const { register_kojo, run_select_com } = require('#/kojo/kojo-factory');
const { heart, self_call, self_call_first } = require('#/kojo/kojo-text');
const { gobi_text } = require('#/data/gobi-koujo-const');
const kojo_event = require('#/utils/self-kojo-event');
const { piercing_state } = require('#/system/train/piercing-state');
const { get_look_info } = require('#/system/chara/look-info');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { PALAMLV } = require('#/data/palam-level-const');
const k1_banishment_kojo = require('#/kojo/kojo-k1-confident/banishment.kojo');
const k1_benki_kojo = require('#/kojo/kojo-k1-confident/benki.kojo');
const k1_colosseum_kojo = require('#/kojo/kojo-k1-confident/colosseum.kojo');
const k1_com_kojo = require('#/kojo/kojo-k1-confident/com.kojo');
const k1_dog_kojo = require('#/kojo/kojo-k1-confident/dog.kojo');
const k1_dungeon_attack_kojo = require('#/kojo/kojo-k1-confident/dungeon-attack.kojo');
const k1_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k1-confident/dungeon-ryouzyoku-after.kojo');
const k1_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k1-confident/dungeon-ryouzyoku.kojo');
const k1_dungeon_victory_kojo = require('#/kojo/kojo-k1-confident/dungeon-victory.kojo');
const k1_enterenemy_kojo = require('#/kojo/kojo-k1-confident/enterenemy.kojo');
const k1_event_end_kojo = require('#/kojo/kojo-k1-confident/event-end.kojo');
const k1_event_train_kojo = require('#/kojo/kojo-k1-confident/event-train.kojo');
const k1_exucution_kojo = require('#/kojo/kojo-k1-confident/exucution.kojo');
const k1_gohoubi_after_kojo = require('#/kojo/kojo-k1-confident/gohoubi-after.kojo');
const k1_gohoubi_request_kojo = require('#/kojo/kojo-k1-confident/gohoubi-request.kojo');
const k1_markcng_kojo = require('#/kojo/kojo-k1-confident/markcng.kojo');
const k1_museum_kojo = require('#/kojo/kojo-k1-confident/museum.kojo');
const k1_ntr_kojo = require('#/kojo/kojo-k1-confident/ntr.kojo');
const k1_osioski_kojo = require('#/kojo/kojo-k1-confident/osioski.kojo');
const k1_palamcng_kojo = require('#/kojo/kojo-k1-confident/palamcng.kojo');
const k1_public_exucution_kojo = require('#/kojo/kojo-k1-confident/public-exucution.kojo');
const k1_self_kojo_kojo = require('#/kojo/kojo-k1-confident/self-kojo.kojo');

/**
 * 口上字典的四个文本替换键（#892）：取值与迁移前模板串里的插值逐字同源。
 * %TARGET% = chara_name(target)、%SELF% = self_call(target)、
 * %SELF_FIRST% = self_call_first(target)、%MASTER% = chara_name(0)。
 * 其余文本键（%PLAYER% / %ASSI% 等）由各方法按用到的插值加到自己的字典上。
 * @param {number} target 目标角色号
 * @returns {{TARGET: string, SELF: string, SELF_FIRST: string, MASTER: string}}
 */
function kojo_dict(target) {
  return {
    TARGET: chara_name(target),
    SELF: self_call(target),
    SELF_FIRST: self_call_first(target),
    MASTER: chara_name(0),
  };
}

const MASTER = 0;

// EVENTTRAIN NORMAL 档
async function handle_train(rand) {
  const target = era_flag.target;
  const assi = era_flag.assi;

  const dict = {
    ...kojo_dict(target),
    ASSI: chara_name(era_flag.assi),
  };

  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  if (EraChara.get(target).cflag.get(201) === 0) {
    era.drawLine();

    if (EraChara.get(target).talent.get(314) === 1) {
      await k1_event_train_kojo['event-train-1'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 2) {
      await k1_event_train_kojo['event-train-2'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 3) {
      await k1_event_train_kojo['event-train-3'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 4) {
      await k1_event_train_kojo['event-train-4'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 5) {
      await k1_event_train_kojo['event-train-5'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 6) {
      await k1_event_train_kojo['event-train-6'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 9) {
      await k1_event_train_kojo['event-train-7'](dict);
      EraChara.get(target).cflag.set(201, 1);

      EraChara.get(target).cflag.set(370, 1);
    } else if (EraChara.get(target).talent.get(314) === 10) {
      await k1_event_train_kojo['event-train-8'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 11) {
      await k1_event_train_kojo['event-train-9'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else {
      await k1_event_train_kojo['event-train-10'](dict);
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
    await k1_event_train_kojo['event-train-11'](dict);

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
      era.drawLine();
      await k1_event_train_kojo['event-train-12'](dict);
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-13'](dict);
      era.setColor('');
      await k1_event_train_kojo['event-train-14'](dict);

      EraChara.get(target).cflag.set(650, 0);
    } else {
      era.drawLine();
      await k1_event_train_kojo['event-train-15'](dict);

      EraChara.get(target).cflag.set(650, 0);
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) === 1 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k1_event_train_kojo['event-train-16'](dict);
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k1_event_train_kojo['event-train-17'](dict);
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k1_event_train_kojo['event-train-18'](dict);
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).talent.get(314) !== 9
  ) {
    era.drawLine();
    era.setColor('#ffccff');
    await k1_event_train_kojo['event-train-19']();
    era.setColor('');
    await k1_event_train_kojo['event-train-20'](dict);
    era.setColor('#ffccff');
    await k1_event_train_kojo['event-train-21'](dict);
    era.setColor('');
    await k1_event_train_kojo['event-train-22'](dict);
    era.setColor('#ffccff');
    await k1_event_train_kojo['event-train-23'](dict);
    era.setColor('');
    await k1_event_train_kojo['event-train-24'](dict);
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 1
  ) {
    era.drawLine();

    if (EraChara.get(target).cflag.get(370) === 1) {
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-25']();
      era.setColor('');
      await k1_event_train_kojo['event-train-26'](dict);
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-27']();
      if (EraChara.get(target).talent.get(0) === 1) {
        era.setColor('#ffccff');
      }
      await k1_event_train_kojo['event-train-28']();
      era.setColor('');
      if (EraChara.get(target).talent.get(0) === 1) {
        await k1_event_train_kojo['event-train-29'](dict);
      }
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-30']();
      era.setColor('');
      await k1_event_train_kojo['event-train-31'](dict);
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-32']();
      era.setColor('');
      await k1_event_train_kojo['event-train-33'](dict);
      era.setColor('');
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-34']();
      era.setColor('');
      await k1_event_train_kojo['event-train-35'](dict);
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-36']();
      era.setColor('');
      if (EraChara.get(target).talent.get(0) === 1) {
        era.setColor('#ffccff');
      }
      await k1_event_train_kojo['event-train-37']();
      era.setColor('');
      if (EraChara.get(target).talent.get(0) === 1) {
        await k1_event_train_kojo['event-train-38'](dict);
      }
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-39'](dict);
      era.setColor('');
      await k1_event_train_kojo['event-train-40'](dict);
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-41']();
      era.setColor('');
      await k1_event_train_kojo['event-train-42'](dict);
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else {
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-43']();
      era.setColor('');
      await k1_event_train_kojo['event-train-44'](dict);
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-45']();
      era.setColor('');
      await k1_event_train_kojo['event-train-46'](dict);
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    }
  } else if (
    EraChara.get(target).cflag.get(201) < 7 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(314) !== 9
  ) {
    era.drawLine();
    era.setColor('#ffccff');
    await k1_event_train_kojo['event-train-47']();
    era.setColor('');
    await k1_event_train_kojo['event-train-48'](dict);
    era.setColor('#ffccff');
    await k1_event_train_kojo['event-train-49'](dict);
    era.setColor('');
    await k1_event_train_kojo['event-train-50'](dict);
    era.setColor('#ffccff');
    await k1_event_train_kojo['event-train-51'](dict);
    era.setColor('');
    await k1_event_train_kojo['event-train-52'](dict);
    EraChara.get(target).cflag.set(201, 7);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).cflag.get(201) < 8 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();

    if (EraChara.get(target).cflag.get(370) === 1) {
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-53']();
      era.setColor('');
      await k1_event_train_kojo['event-train-54'](dict);
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-55'](dict);
      era.setColor('');
      await k1_event_train_kojo['event-train-56'](dict);
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-57']();
      era.setColor('');
      await k1_event_train_kojo['event-train-58'](dict);
      EraChara.get(target).cflag.set(201, 8);
      era.setColor('');
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-59']();
      era.setColor('');
      await k1_event_train_kojo['event-train-60'](dict);
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-61'](dict);
      era.setColor('');
      await k1_event_train_kojo['event-train-62'](dict);
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-63'](dict);
      era.setColor('');
      await k1_event_train_kojo['event-train-64'](dict);
      EraChara.get(target).cflag.set(201, 8);
      era.setColor('');
      return 1;
    } else {
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-65'](dict);
      era.setColor('');
      await k1_event_train_kojo['event-train-66'](dict);
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-67'](dict);
      era.setColor('');
      await k1_event_train_kojo['event-train-68'](dict);
      era.setColor('#ffccff');
      await k1_event_train_kojo['event-train-69']();
      era.setColor('');
      EraChara.get(target).cflag.set(201, 8);
      era.setColor('');
      return 1;
    }
  } else if (
    EraChara.get(target).talent.get(9) === 1 &&
    EraChara.get(target).cflag.get(201) < 9
  ) {
    era.drawLine();
    await k1_event_train_kojo['event-train-70'](dict);
    EraChara.get(target).cflag.set(201, 9);
    return 1;
  } else if (era_flag.assi < 0) {
    await k1_kojo2(rand); // CALL K1_KOJO2
  } else if (assi === 17) {
    // NO:ASSI == 17 即助手的角色 ID 为 17。引擎的 no:<n> 按已加入序号取
    // 角色，不是角色 ID
    era.drawLine();
    if (EraChara.get(assi).talent.get(165)) {
      if (EraChara.get(target).cflag.get(202) === 0) {
        if (EraChara.get(target).talent.get(9) === 1) {
          await k1_event_train_kojo['event-train-71']();
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).cflag.get(201) >= 5
        ) {
          era.setColor('#ffccff');
          await k1_event_train_kojo['event-train-72']();
          era.setColor('');
          await k1_event_train_kojo['event-train-73'](dict);
          era.setColor('#ffccff');
          await k1_event_train_kojo['event-train-74'](dict);
          era.setColor('');
          await k1_event_train_kojo['event-train-75'](dict);
          if (EraChara.get(assi).talent.get(76) === 1) {
            await k1_event_train_kojo['event-train-76'](dict);
          }
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).cflag.get(201) >= 7
        ) {
          await k1_event_train_kojo['event-train-77'](dict);
          era.setColor('#ffccff');
          await k1_event_train_kojo['event-train-78']();
          era.setColor('');
          await k1_event_train_kojo['event-train-79'](dict);
          era.setColor('#ffccff');
          await k1_event_train_kojo['event-train-80']();
          era.setColor('');
          await k1_event_train_kojo['event-train-81'](dict);

          if (EraChara.get(assi).talent.get(85) === 1) {
            await k1_event_train_kojo['event-train-82'](dict);
            era.setColor('#ffccff');
            await k1_event_train_kojo['event-train-83']();
            era.setColor('');
            await k1_event_train_kojo['event-train-84']();
          } else {
            era.setColor('#ffccff');
            await k1_event_train_kojo['event-train-85'](dict);
            era.setColor('');
            await k1_event_train_kojo['event-train-86'](dict);
          }
        } else {
          await k1_event_train_kojo['event-train-87'](dict);
          era.setColor('#ffccff');
          await k1_event_train_kojo['event-train-88']();
          era.setColor('');
          await k1_event_train_kojo['event-train-89'](dict);
          era.setColor('#ffccff');
          await k1_event_train_kojo['event-train-90']();
          era.setColor('');
          await k1_event_train_kojo['event-train-91'](dict);
        }
        EraChara.get(target).cflag.set(202, 1);
        return 1;
      } else if (
        EraChara.get(target).cflag.get(202) === 1 &&
        era_flag.kojo_switch === 2
      ) {
        if (EraChara.get(target).talent.get(9) === 1) {
          await k1_event_train_kojo['event-train-92']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_event_train_kojo['event-train-93'](dict);
          era.setColor('#ffccff');
          await k1_event_train_kojo['event-train-94']();
          era.setColor('');
          await k1_event_train_kojo['event-train-95'](dict);
          era.setColor('#ffccff');
          await k1_event_train_kojo['event-train-96']();
          era.setColor('');
          await k1_event_train_kojo['event-train-97'](dict);

          if (EraChara.get(target).abl.get(17) >= 3) {
            await k1_event_train_kojo['event-train-98'](dict);
            era.setColor('#ffccff');
            await k1_event_train_kojo['event-train-99'](dict);
            era.setColor('');
            await k1_event_train_kojo['event-train-100']();
          } else if (EraChara.get(target).abl.get(17) >= 1) {
            await k1_event_train_kojo['event-train-101'](dict);
            era.setColor('#ffccff');
            await k1_event_train_kojo['event-train-102']();
            era.setColor('');
            await k1_event_train_kojo['event-train-103']();
          } else {
            await k1_event_train_kojo['event-train-104'](dict);
            era.setColor('#ffccff');
            await k1_event_train_kojo['event-train-105']();
            era.setColor('');
            await k1_event_train_kojo['event-train-106']();
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_event_train_kojo['event-train-107'](dict);
          era.setColor('#ffccff');
          await k1_event_train_kojo['event-train-108'](dict);
          era.setColor('');
          await k1_event_train_kojo['event-train-109'](dict);
          if (EraChara.get(assi).talent.get(76) === 1) {
            await k1_event_train_kojo['event-train-110']();
          }
          era.setColor('#ffccff');
          await k1_event_train_kojo['event-train-111'](dict);
          era.setColor('');
          await k1_event_train_kojo['event-train-112'](dict);
        } else {
          await k1_event_train_kojo['event-train-113'](dict);
          era.setColor('#ffccff');
          await k1_event_train_kojo['event-train-114']();
          era.setColor('');
          await k1_event_train_kojo['event-train-115'](dict);
          era.setColor('#ffccff');
          await k1_event_train_kojo['event-train-116']();
          era.setColor('');

          if (EraChara.get(target).abl.get(33) >= 3) {
            await k1_event_train_kojo['event-train-117'](dict);
          } else if (EraChara.get(target).abl.get(22) >= 1) {
            await k1_event_train_kojo['event-train-118'](dict);
          } else {
            await k1_event_train_kojo['event-train-119'](dict);
          }
        }
        return 1;
      }
    } else {
      await k1_kojo2(rand); // CALL K1_KOJO2
    }
  } else {
    await k1_kojo2(rand); // CALL K1_KOJO2
  }
}

// k1_kojo2
async function k1_kojo2(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target);

  const dict = {
    ...kojo_dict(target),
  };

  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    era.drawLine();
    await k1_event_train_kojo['repeat-1'](dict);
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();
    await k1_event_train_kojo['repeat-2'](dict);
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 0 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    if (EraChara.get(target).talent.get(11)) {
      await k1_event_train_kojo['repeat-3'](dict);
    } else if (EraChara.get(target).talent.get(13)) {
      await k1_event_train_kojo['repeat-4'](dict);
    } else {
      await k1_event_train_kojo['repeat-5'](dict);
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 1 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    if (EraChara.get(target).talent.get(11)) {
      await k1_event_train_kojo['repeat-6'](dict);
    } else if (EraChara.get(target).talent.get(13)) {
      await k1_event_train_kojo['repeat-7'](dict);
    } else {
      await k1_event_train_kojo['repeat-8'](dict);
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k1_event_train_kojo['repeat-9'](dict);
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k1_event_train_kojo['repeat-10']();
    if (EraChara.get(target).talent.get(77) === 1) {
      await k1_event_train_kojo['repeat-11'](dict);
    }
    switch (EraChara.get(target).talent.get(300)) {
      case 1: {
        await era.printAndWait(
          `${target_name}红着脸轻轻的拉着自己的金色的发梢………`,
        );
        break;
      }
      case 2: {
        await era.printAndWait(
          `${target_name}红着脸轻轻的拉着自己的栗色的发梢………`,
        );
        break;
      }
      case 3: {
        await era.printAndWait(
          `${target_name}红着脸轻轻的拉着自己的黑色的发梢………`,
        );
        break;
      }
      case 4: {
        await era.printAndWait(
          `${target_name}红着脸轻轻的拉着自己的赤色的发梢………`,
        );
        break;
      }
      case 5: {
        await era.printAndWait(
          `${target_name}红着脸轻轻的拉着自己的银色的发梢………`,
        );
        break;
      }
      case 6: {
        await era.printAndWait(
          `${target_name}红着脸轻轻的拉着自己的青色的发梢………`,
        );
        break;
      }
      case 7: {
        await era.printAndWait(
          `${target_name}红着脸轻轻的拉着自己的绿色的发梢………`,
        );
        break;
      }
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(314) === 9) {
      if (rand_n(3) === 0) {
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-12']();
        era.setColor('');
        await k1_event_train_kojo['repeat-13'](dict);
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-14']();
        if (EraChara.get(target).talent.get(77) === 1) {
          era.setColor('#ffccff');
        }
        await k1_event_train_kojo['repeat-15'](dict);
        era.setColor('');
        era.setColor('');
      } else if (rand_n(2) === 0) {
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-16']();
        era.setColor('');
        await k1_event_train_kojo['repeat-17'](dict);
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-18']();
        era.setColor('');
      } else {
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-19']();
        era.setColor('');
        await k1_event_train_kojo['repeat-20'](dict);
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-21']();
        era.setColor('');
      }
    } else {
      if (rand_n(3) === 0) {
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-22']();
        era.setColor('');
        await k1_event_train_kojo['repeat-23'](dict);
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-24']();
        if (EraChara.get(target).talent.get(77) === 1) {
          era.setColor('#ffccff');
        }
        await k1_event_train_kojo['repeat-25'](dict);
        era.setColor('');
        era.setColor('');
      } else if (rand_n(2) === 0) {
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-26']();
        era.setColor('');
        await k1_event_train_kojo['repeat-27'](dict);
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-28'](dict);
        era.setColor('');
      } else {
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-29'](dict);
        era.setColor('');
        await k1_event_train_kojo['repeat-30'](dict);
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-31']();
        era.setColor('');
      }
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(314) === 9) {
      if (rand_n(3) === 0) {
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-32']();
        era.setColor('');
        await k1_event_train_kojo['repeat-33'](dict);
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-34']();
        era.setColor('');
      } else if (rand_n(2) === 0) {
        await k1_event_train_kojo['repeat-35'](dict);
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-36']();
        if (EraChara.get(target).talent.get(77) === 1) {
          await k1_event_train_kojo['repeat-37']();
        }
        await k1_event_train_kojo['repeat-38']();
        era.setColor('');
      } else {
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-39']();
        era.setColor('');
        await k1_event_train_kojo['repeat-40'](dict);
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-41']();
        era.setColor('');
      }
    } else {
      if (rand_n(3) === 0) {
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-42']();
        era.setColor('');
        await k1_event_train_kojo['repeat-43'](dict);
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-44']();
        era.setColor('');
      } else if (rand_n(2) === 0) {
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-45']();
        era.setColor('');
        await k1_event_train_kojo['repeat-46'](dict);
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-47']();
        era.setColor('');
      } else {
        await k1_event_train_kojo['repeat-48'](dict);
        era.setColor('#ffccff');
        await k1_event_train_kojo['repeat-49']();
        if (EraChara.get(target).talent.get(77) === 1) {
          await k1_event_train_kojo['repeat-50'](dict);
        }
        await k1_event_train_kojo['repeat-51'](dict);
        era.setColor('');
      }
      era.setColor('');
    }
    return 1;
  }
  return 0;
}

// EVENTEND NORMAL 档
async function handle_end() {
  const target = era_flag.target;

  const dict = {
    ...kojo_dict(target),
  };

  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  if (EraChara.get(target).base.get(0) <= 0) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) === 1) {
    era.drawLine();
    await k1_event_end_kojo['event-end-1'](dict);
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k1_event_end_kojo['event-end-2']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k1_event_end_kojo['event-end-3']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k1_event_end_kojo['event-end-4']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k1_event_end_kojo['event-end-5']();
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(314) === 9) {
      era.setColor('#ffccff');
      await k1_event_end_kojo['event-end-6']();
      era.setColor('');
    } else {
      era.setColor('#ffccff');
      await k1_event_end_kojo['event-end-7']();
      era.setColor('');
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(314) === 9) {
      era.setColor('#ffccff');
      await k1_event_end_kojo['event-end-8']();
      era.setColor('');
    } else {
      era.setColor('#ffccff');
      await k1_event_end_kojo['event-end-9']();
      era.setColor('');
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(314) === 9) {
      era.setColor('#ffccff');
      await k1_event_end_kojo['event-end-10']();
      era.setColor('');
    } else {
      era.setColor('#ffccff');
      await k1_event_end_kojo['event-end-11']();
      era.setColor('');
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(314) === 9) {
      era.setColor('#ffccff');
      await k1_event_end_kojo['event-end-12']();
      era.setColor('');
    } else {
      era.setColor('#ffccff');
      await k1_event_end_kojo['event-end-13']();
      era.setColor('');
    }
    return 1;
  }
  return 0;
}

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
  const assi = era_flag.assi;
  const player = era_flag.player;
  const target_name = chara_name(target);
  const player_name = chara_name(player);
  const assi_name = chara_name(assi);
  const master_name = chara_name(MASTER);
  const sc = () => self_call(target);
  const scf = () => self_call_first(target);
  return {
    rand_n,
    target,
    assi,
    player,
    target_name,
    player_name,
    assi_name,
    master_name,
    sc,
    scf,
  };
}

// dog_kojo_1
async function dog_kojo_1(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target);

  const sc = () => self_call(target);

  const dict = {
    ...kojo_dict(target),
    RACE: get_look_info(target, '种族'),
  };

  if (era_flag.selectcom === 0) {
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k1_dog_kojo['dog-1']();
      } else {
        await k1_dog_kojo['dog-2']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-3']();
        EraChara.get(target).cflag.set(301, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-4']();
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-5']();
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-6']();
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-7']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-8']();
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
          await k1_dog_kojo['dog-9'](dict);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_dog_kojo['dog-10'](dict);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_dog_kojo['dog-11']();
        } else {
          await k1_dog_kojo['dog-12']();
        }
      } else {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k1_dog_kojo['dog-13']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_dog_kojo['dog-14']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_dog_kojo['dog-15']();
        } else {
          await k1_dog_kojo['dog-16']();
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
          await k1_dog_kojo['dog-17']();
        } else if (rand_n(2) === 0) {
          await k1_dog_kojo['dog-18'](dict);
        } else {
          await k1_dog_kojo['dog-19']();
        }
        EraChara.get(target).cflag.set(322, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_dog_kojo['dog-20']();
        } else if (rand_n(2) === 0) {
          await k1_dog_kojo['dog-21']();
        } else {
          await k1_dog_kojo['dog-22']();
        }
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_dog_kojo['dog-23']();
        } else if (rand_n(2) === 0) {
          await k1_dog_kojo['dog-24']();
        } else {
          await k1_dog_kojo['dog-25']();
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-26']();
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-27']();
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_dog_kojo['dog-28']();

        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 27) {
    if (EraChara.get(target).cflag.get(328) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k1_dog_kojo['dog-29']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_dog_kojo['dog-30']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_dog_kojo['dog-31']();
      } else {
        await k1_dog_kojo['dog-32']();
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
          await k1_dog_kojo['dog-33']();
        } else {
          await k1_dog_kojo['dog-34']();
        }
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_dog_kojo['dog-35']();
        } else {
          await k1_dog_kojo['dog-36']();
        }
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_dog_kojo['dog-37']();
        } else {
          await k1_dog_kojo['dog-38']();
        }
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-39']();
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-40'](dict);
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_dog_kojo['dog-41']();
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 30) {
    if (EraChara.get(target).cflag.get(331) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k1_dog_kojo['dog-42']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_dog_kojo['dog-43']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k1_dog_kojo['dog-44']();
      } else {
        await k1_dog_kojo['dog-45']();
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
          await k1_dog_kojo['dog-46']();
        } else {
          await k1_dog_kojo['dog-47']();
        }
        EraChara.get(target).cflag.set(331, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_dog_kojo['dog-48']();
        } else {
          await k1_dog_kojo['dog-49']();
        }
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_dog_kojo['dog-50']();
        } else {
          await k1_dog_kojo['dog-51']();
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-52']();
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-53']();
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_dog_kojo['dog-54']();
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 31) {
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k1_dog_kojo['dog-55']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_dog_kojo['dog-56']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k1_dog_kojo['dog-57']();
      } else {
        await k1_dog_kojo['dog-58']();
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-59']();
        EraChara.get(target).cflag.set(332, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-60']();
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-61']();
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-62']();
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-63']();
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_dog_kojo['dog-64']();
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
        await k1_dog_kojo['dog-65']();
      } else {
        await k1_dog_kojo['dog-66']();
      }
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-67']();
        EraChara.get(target).cflag.set(338, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-68']();
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        k1_dog_kojo['dog-69']();
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_dog_kojo['dog-70']();
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_dog_kojo['dog-71']();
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
        k1_dog_kojo['dog-72'](dict);
        if (EraChara.get(target).talent.get(136) === 1) {
          k1_dog_kojo['dog-73'](dict);
          await k1_dog_kojo['dog-74'](dict);
          // 同一行输出：无后缀 PRINTFORM + IF/ELSE 的
          // PRINT（互斥两支）+ 收行的 PRINTFORMW（#622）
          await era.printAndWait(
            `「现在是优秀的` +
              (EraChara.get(target).cflag.get(601) === 900
                ? `狗的妻子`
                : `母狗`) +
              `！快乐的作为家畜生活着${heart(1)}」`,
          );
          await k1_dog_kojo['dog-75'](dict);
          // 同一行输出：无后缀
          // PRINTFORM + IF/ELSEIF 的 PRINT（互斥六支）+ 收行的 PRINTFORMW（#622）。
          // 条件提到语句外当条件、文本留在输出语句里
          const former_life =
            EraChara.get(target).talent.get('成为勇者前的生活');
          await era.printAndWait(
            `「在最后` +
              (former_life === 1
                ? `同班同学的大家`
                : former_life === 2
                  ? `修道院的大家`
                  : former_life === 15 || former_life === 18
                    ? `在${sc()}的店里消费过的客人`
                    : former_life === 19
                      ? `部下的大家`
                      : former_life === 21
                        ? `最重要的你`
                        : `爸爸、妈妈`) +
              `、我成为了这样的变态母狗……对不起啊${heart(1)}」`,
          );
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // 同一行输出：无后缀 PRINTFORM + SIF 的 PRINTFORM
          // + 收行的 PRINTFORML（#622）。SIF 条件提到语句外当条件、文本留在语句里
          const masturbation = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}说出了自己的本名和至今为止关于性的体验` +
              (masturbation ? `、更说出了在自慰的时候意淫的内容、` : '') +
              `高兴地开始津津有味的说了起来……`,
          );
          k1_dog_kojo['dog-76']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 与上一段同型（#622）
          const masturbation = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}说出了自己的本名和至今为止关于性的体验` +
              (masturbation ? `、更说出了在自慰的时候意淫的内容、` : '') +
              `开始高兴地讲着……`,
          );
          k1_dog_kojo['dog-77']();
        } else {
          await k1_dog_kojo['dog-78'](dict);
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
          k1_dog_kojo['dog-79'](dict);
          await k1_dog_kojo['dog-80'](dict);
          // 与上一段同型（#622）
          await era.printAndWait(
            `「现在是优秀的` +
              (EraChara.get(target).cflag.get(601) === 900
                ? `狗的妻子`
                : `母狗`) +
              `、快乐的作为家畜生活着${heart(1)}」`,
          );
          await k1_dog_kojo['dog-81'](dict);
          // 与
          // 同型（#622）
          const former_life =
            EraChara.get(target).talent.get('成为勇者前的生活');
          await era.printAndWait(
            `「在最后` +
              (former_life === 1
                ? `同班同学的大家`
                : former_life === 2
                  ? `修道院的大家`
                  : former_life === 15 || former_life === 18
                    ? `在${sc()}的店里消费过的客人`
                    : former_life === 19
                      ? `部下的大家`
                      : former_life === 21
                        ? `最重要的你`
                        : `爸爸、妈妈`) +
              `、我成为了这样的变态母狗……对不起啊${heart(1)}」`,
          );
          EraChara.get(target).cflag.set(357, 5);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          // 与上一段同型（#622）
          const masturbation = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}说出了自己的本名和至今为止关于性的体验` +
              (masturbation ? `、更说出了在自慰的时候意淫的内容、` : '') +
              `高兴地开始津津有味的说了起来……`,
          );
          k1_dog_kojo['dog-82']();
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          // 与上一段同型（#622）
          const masturbation = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}说出了自己的本名和至今为止关于性的体验` +
              (masturbation ? `、更说出了在自慰的时候意淫的内容、` : '') +
              `高兴地开始津津有味的说了起来……`,
          );
          k1_dog_kojo['dog-83']();
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k1_dog_kojo['dog-84'](dict);
          EraChara.get(target).cflag.set(357, 2);
        }
      }
      return 0;
    }
  }

  return 0;
}

// kojo_message_palamcng_1
async function kojo_message_palamcng_1() {
  const target = era_flag.target;

  let P = 0;

  const dict = {
    ...kojo_dict(target),
    PLAYER: chara_name(era_flag.player),
  };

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

  P =
    (EraChara.get(target).param.get(3) || 0) +
    (EraChara.get(target).delta.get(3) || 0);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(221) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 50) {
        await k1_palamcng_kojo['palamcng-1']();
      } else {
        await k1_palamcng_kojo['palamcng-2'](dict);
      }
    } else {
      if (era_flag.selectcom === 50) {
        await k1_palamcng_kojo['palamcng-3']();
      } else {
        await k1_palamcng_kojo['palamcng-4']();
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
        await k1_palamcng_kojo['palamcng-5']();
      } else {
        await k1_palamcng_kojo['palamcng-6'](dict);
      }
    } else {
      if (era_flag.selectcom === 51) {
        await k1_palamcng_kojo['palamcng-7']();
      } else {
        await k1_palamcng_kojo['palamcng-8']();
      }
    }
    EraChara.get(target).cflag.set(222, 1);
  }

  P =
    (EraChara.get(target).param.get(8) || 0) +
    (EraChara.get(target).delta.get(8) || 0);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(223) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k1_palamcng_kojo['palamcng-9']();
    } else {
      await k1_palamcng_kojo['palamcng-10']();
    }
    EraChara.get(target).cflag.set(223, 1);
  }

  P =
    (EraChara.get(target).param.get(10) || 0) +
    (EraChara.get(target).delta.get(10) || 0);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(224) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k1_palamcng_kojo['palamcng-11']();
    } else {
      await k1_palamcng_kojo['palamcng-12']();
    }
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    (EraChara.get(target).nowex.get(0) || 0) > 0 &&
    EraChara.get(target).cflag.get(225) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k1_palamcng_kojo['palamcng-13'](dict);
    } else {
      await k1_palamcng_kojo['palamcng-14'](dict);
    }
    EraChara.get(target).cflag.set(225, 1);
  }

  if (
    (EraChara.get(target).nowex.get(1) || 0) > 0 &&
    EraChara.get(target).cflag.get(226) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k1_palamcng_kojo['palamcng-15'](dict);
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k1_palamcng_kojo['palamcng-16'](dict);
    } else {
      await k1_palamcng_kojo['palamcng-17'](dict);
    }
    EraChara.get(target).cflag.set(226, 1);
  }

  if (
    (EraChara.get(target).nowex.get(2) || 0) > 0 &&
    EraChara.get(target).cflag.get(227) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k1_palamcng_kojo['palamcng-18'](dict);
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k1_palamcng_kojo['palamcng-19'](dict);
    } else {
      await k1_palamcng_kojo['palamcng-20'](dict);
    }
    EraChara.get(target).cflag.set(227, 1);
  }

  if (
    (EraChara.get(target).nowex.get(3) || 0) > 0 &&
    EraChara.get(target).cflag.get(228) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k1_palamcng_kojo['palamcng-21'](dict);
    } else {
      await k1_palamcng_kojo['palamcng-22'](dict);
    }
    EraChara.get(target).cflag.set(228, 1);
  }

  const A =
    (EraChara.get(target).delta.get(11) || 0) +
    (EraChara.get(target).delta.get(12) || 0);
  if (era_tflag.get(3) === 1 && EraChara.get(target).cflag.get(229) === 0) {
    if (era_tflag.get(20) === 1) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (A < 500 || era_tflag.get(150) === 1)
      ) {
        await k1_palamcng_kojo['palamcng-23']();
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (A < 500 || era_tflag.get(150) === 1)
      ) {
        await k1_palamcng_kojo['palamcng-24'](dict);
      } else {
        await k1_palamcng_kojo['palamcng-25'](dict);
      }
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k1_palamcng_kojo['palamcng-26'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_palamcng_kojo['palamcng-27'](dict);
      } else {
        await k1_palamcng_kojo['palamcng-28'](dict);
      }
    }
    EraChara.get(target).cflag.set(229, 1);
  }
}

// kojo_message_markcng_1
async function kojo_message_markcng_1() {
  const target = era_flag.target;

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

  if (era_tflag.get(22) === 3 && EraChara.get(target).cflag.get(297) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k1_markcng_kojo['markcng-1']();
    } else {
      await k1_markcng_kojo['markcng-2']();
    }
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) === 3 && EraChara.get(target).cflag.get(298) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k1_markcng_kojo['markcng-3']();
    } else {
      await k1_markcng_kojo['markcng-4']();
    }
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) === 3 && EraChara.get(target).cflag.get(299) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k1_markcng_kojo['markcng-5']();
    } else {
      await k1_markcng_kojo['markcng-6']();
    }
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) === 3 && EraChara.get(target).cflag.get(300) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k1_markcng_kojo['markcng-7']();
    } else {
      await k1_markcng_kojo['markcng-8']();
    }
    EraChara.get(target).cflag.set(300, 1);
  }
}

// self_kojo_k1
async function self_kojo_k1(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const assi = era_flag.assi;
  const master = MASTER;

  // \@ 三元（TALENT:76 淫乱）：玩家可见的是展开后的一侧，不是 \@ 字面
  const master_or_you =
    EraChara.get(target).talent.get(76) === 1 ? '主人大人' : '你';
  const master_suffix = EraChara.get(target).talent.get(76) === 1 ? '大人' : '';
  const master_or_woman =
    EraChara.get(target).talent.get(76) === 1 ? '主人大人' : '女';

  const dict = {
    ...kojo_dict(target),
    ASSI: chara_name(era_flag.assi),
    MASTER_OR_YOU: master_or_you,
    MASTER_SUFFIX: master_suffix,
    MASTER_OR_WOMAN: master_or_woman,
  };
  if (kojo_event.first_kiss_event === 1) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k1_self_kojo_kojo['self-kojo-1'](dict);
    } else if (ctx.q === 1) {
      k1_self_kojo_kojo['self-kojo-2']();
      await k1_self_kojo_kojo['self-kojo-3'](dict);
    } else if (ctx.q === 2) {
      k1_self_kojo_kojo['self-kojo-4']();
      await k1_self_kojo_kojo['self-kojo-5'](dict);
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_self_kojo_kojo['self-kojo-6'](dict);
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_self_kojo_kojo['self-kojo-7']();
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_self_kojo_kojo['self-kojo-8']();
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_self_kojo_kojo['self-kojo-9']();
        EraChara.get(target).cflag.set(261, 1);
      }
    }
  }

  if (kojo_event.first_kiss_event === 2) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k1_self_kojo_kojo['self-kojo-10'](dict);
    } else if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(262) < 5 || era_flag.kojo_switch === 2)
    ) {
      await k1_self_kojo_kojo['self-kojo-11']();
      EraChara.get(target).cflag.set(262, 5);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(262) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k1_self_kojo_kojo['self-kojo-12']();
      EraChara.get(target).cflag.set(262, 4);
    } else if (
      EraChara.get(target).abl.get(33) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k1_self_kojo_kojo['self-kojo-13']();
      EraChara.get(target).cflag.set(262, 3);
    } else if (
      EraChara.get(target).abl.get(22) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k1_self_kojo_kojo['self-kojo-14']();
      EraChara.get(target).cflag.set(262, 2);
    } else if (
      EraChara.get(target).cflag.get(262) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k1_self_kojo_kojo['self-kojo-15']();
      EraChara.get(target).cflag.set(262, 1);
    }
  }

  if (kojo_event.first_kiss_event === 3) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k1_self_kojo_kojo['self-kojo-16'](dict);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(263) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k1_self_kojo_kojo['self-kojo-17'](dict);
      EraChara.get(target).cflag.set(263, 4);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k1_self_kojo_kojo['self-kojo-18'](dict);
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k1_self_kojo_kojo['self-kojo-19']();
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k1_self_kojo_kojo['self-kojo-20']();
      EraChara.get(target).cflag.set(263, 1);
    }
  }

  if (kojo_event.first_kiss_event === 4) {
    if (
      EraChara.get(target).talent.get(9) === 1 &&
      (EraChara.get(target).cflag.get(264) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k1_self_kojo_kojo['self-kojo-21'](dict);
      EraChara.get(target).cflag.set(264, 3);
    } else if (
      EraChara.get(target).abl.get(2) >= 4 &&
      (EraChara.get(target).cflag.get(264) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k1_self_kojo_kojo['self-kojo-22']();
      if (EraChara.get(target).talent.get(76) === 1) {
        await k1_self_kojo_kojo['self-kojo-23']();
      }
      if (EraChara.get(target).talent.get(85) === 1) {
        await k1_self_kojo_kojo['self-kojo-24']();
      }
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k1_self_kojo_kojo['self-kojo-25']();
      EraChara.get(target).cflag.set(264, 1);
    }
  }

  if (kojo_event.first_kiss_event === 5) {
    if (
      EraChara.get(target).talent.get(9) === 1 &&
      (EraChara.get(target).cflag.get(265) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k1_self_kojo_kojo['self-kojo-26'](dict);
      EraChara.get(target).cflag.set(265, 2);
    } else if (
      EraChara.get(target).cflag.get(265) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k1_self_kojo_kojo['self-kojo-27'](dict);
      EraChara.get(target).cflag.set(265, 1);
    }
  }

  if (kojo_event.first_kiss_event === 6) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k1_self_kojo_kojo['self-kojo-28'](dict);
    } else if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).mark.get(3) < 3
    ) {
      await k1_self_kojo_kojo['self-kojo-29'](dict);
      await era.print('');
      await k1_self_kojo_kojo['self-kojo-30']();
    } else if (EraChara.get(target).mark.get(3) === 3) {
      await k1_self_kojo_kojo['self-kojo-31'](dict);
    } else if (
      EraChara.get(target).talent.get(136) === 1 &&
      EraChara.get(target).cflag.get(601) === 900 &&
      EraChara.get(master).talent.get(122) === 0 &&
      EraChara.get(master).cflag.get(601) === 900 &&
      EraChara.get(master).cflag.get(602) > 40
    ) {
      await k1_self_kojo_kojo['self-kojo-32'](dict);

      if (
        EraChara.get(target).talent.get(153) === 1 &&
        EraChara.get(target).cflag.get(102) === 5
      ) {
        await k1_self_kojo_kojo['self-kojo-33'](dict);
      }

      if (
        EraChara.get(target).cflag.get(602) <
        EraChara.get(master).cflag.get(602)
      ) {
        k1_self_kojo_kojo['self-kojo-34'](dict);
        await k1_self_kojo_kojo['self-kojo-35']();
        if (EraChara.get(target).talent.get(84) === 1) {
          await k1_self_kojo_kojo['self-kojo-36']();
        }
        await k1_self_kojo_kojo['self-kojo-37']();
        await era.print('');
        await k1_self_kojo_kojo['self-kojo-38']();
      } else if (
        EraChara.get(target).cflag.get(602) >
        EraChara.get(master).cflag.get(602)
      ) {
        await k1_self_kojo_kojo['self-kojo-39'](dict);
        if (
          era_flag.assi > 0 &&
          EraChara.get(assi).talent.get(153) === 1 &&
          EraChara.get(assi).cflag.get(102) === 5
        ) {
          await k1_self_kojo_kojo['self-kojo-40'](dict);
        }
        await k1_self_kojo_kojo['self-kojo-41']();
      } else {
        k1_self_kojo_kojo['self-kojo-42']();
        await k1_self_kojo_kojo['self-kojo-43'](dict);
      }
    } else if (EraChara.get(target).talent.get(76)) {
      await k1_self_kojo_kojo['self-kojo-44']();
    } else {
      await k1_self_kojo_kojo['self-kojo-45']();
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
        await k1_self_kojo_kojo['self-kojo-46'](dict);
      } else if (EraChara.get(target).cflag.get(102) === 6) {
        if (
          EraChara.get(target).cflag.get(601) === 110 &&
          EraChara.get(target).talent.get(314) === 1 &&
          EraChara.get(target).cflag.get(602) > 40
        ) {
          await k1_self_kojo_kojo['self-kojo-47'](dict);
        } else if (EraChara.get(target).cflag.get(602) > 40) {
          await k1_self_kojo_kojo['self-kojo-48'](dict);
        } else {
          await k1_self_kojo_kojo['self-kojo-49']();
        }
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k1_self_kojo_kojo['self-kojo-50']();
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await era.printAndWait('');
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await era.printAndWait('');
      } else if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).cflag.get(102) === 5 &&
        EraChara.get(target).cflag.get(601) === 90
      ) {
        if (rand_n(2) === 0) {
          await k1_self_kojo_kojo['self-kojo-51']();
        } else {
          // 无后缀 PRINTFORM 前缀，与下面 IF 链首支的收行同属一行（#622）。
          // 各支自带收行，前缀在分支外取值；首支那句把整行写在一起
          const dog_name_prefix = `「竟然会…和狗生下孩子什么的…唔噗噗…名字叫什么好呢…`;
          if (rand_n(9) === 0) {
            await k1_self_kojo_kojo['self-kojo-52']();
          } else if (rand_n(8) === 0) {
            await era.printAndWait(dog_name_prefix + `哈娜？」`);
          } else if (rand_n(7) === 0) {
            await era.printAndWait(dog_name_prefix + `小白？」`);
          } else if (rand_n(6) === 0) {
            await era.printAndWait(dog_name_prefix + `贝鲁卡？」`);
          } else if (rand_n(5) === 0) {
            await era.printAndWait(dog_name_prefix + `普朗卡？」`);
          } else if (rand_n(4) === 0) {
            await era.printAndWait(dog_name_prefix + `戴比尔？」`);
          } else if (rand_n(3) === 0) {
            await era.printAndWait(dog_name_prefix + `小狼？」`);
          } else if (rand_n(2) === 0) {
            await era.printAndWait(dog_name_prefix + `博斯？」`);
          } else {
            await era.printAndWait(dog_name_prefix + `米凯？」`);
          }
        }
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k1_self_kojo_kojo['self-kojo-53']();
        } else {
          await k1_self_kojo_kojo['self-kojo-54']();
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k1_self_kojo_kojo['self-kojo-55']();
      } else {
        await k1_self_kojo_kojo['self-kojo-56']();
      }
      EraChara.get(target).cflag.set(271, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k1_self_kojo_kojo['self-kojo-57'](dict);
      } else if (EraChara.get(target).cflag.get(102) === 6) {
        if (
          EraChara.get(target).cflag.get(601) === 110 &&
          EraChara.get(target).talent.get(314) === 1 &&
          EraChara.get(target).cflag.get(602) > 40
        ) {
          await k1_self_kojo_kojo['self-kojo-58'](dict);
        } else if (EraChara.get(target).cflag.get(602) > 40) {
          await k1_self_kojo_kojo['self-kojo-59'](dict);
        } else {
          await k1_self_kojo_kojo['self-kojo-60']();
        }
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k1_self_kojo_kojo['self-kojo-61']();
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await era.printAndWait('');
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await era.printAndWait('');
      } else if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).cflag.get(102) === 5 &&
        EraChara.get(target).cflag.get(601) === 90
      ) {
        if (rand_n(2) === 0) {
          await k1_self_kojo_kojo['self-kojo-62']();
        } else {
          // 无后缀 PRINTFORM 前缀，与上一段同型（#622）
          const dog_name_prefix = `「竟然会…和狗生下孩子什么的…唔噗噗…名字叫什么好呢…`;
          if (rand_n(9) === 0) {
            await k1_self_kojo_kojo['self-kojo-63']();
          } else if (rand_n(8) === 0) {
            await era.printAndWait(dog_name_prefix + `哈娜？」`);
          } else if (rand_n(7) === 0) {
            await era.printAndWait(dog_name_prefix + `小白？」`);
          } else if (rand_n(6) === 0) {
            await era.printAndWait(dog_name_prefix + `贝鲁卡？」`);
          } else if (rand_n(5) === 0) {
            await era.printAndWait(dog_name_prefix + `普朗卡？」`);
          } else if (rand_n(4) === 0) {
            await era.printAndWait(dog_name_prefix + `戴比尔？」`);
          } else if (rand_n(3) === 0) {
            await era.printAndWait(dog_name_prefix + `小狼？」`);
          } else if (rand_n(2) === 0) {
            await era.printAndWait(dog_name_prefix + `博斯？」`);
          } else {
            await era.printAndWait(dog_name_prefix + `米凯？」`);
          }
        }
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k1_self_kojo_kojo['self-kojo-64']();
        } else {
          await k1_self_kojo_kojo['self-kojo-65']();
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k1_self_kojo_kojo['self-kojo-66']();
      } else {
        await k1_self_kojo_kojo['self-kojo-67']();
      }
      EraChara.get(target).cflag.set(271, 1);
    }
  }

  if (kojo_event.first_kiss_event === 12) {
    if (EraChara.get(target).cflag.get(272) === 0) {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k1_self_kojo_kojo['self-kojo-68']();
      } else if (EraChara.get(target).cflag.get(102) === 6) {
        if (
          EraChara.get(target).cflag.get(601) === 110 &&
          EraChara.get(target).talent.get(314) === 1 &&
          EraChara.get(target).cflag.get(602) > 40
        ) {
          await k1_self_kojo_kojo['self-kojo-69']();
        } else if (EraChara.get(target).cflag.get(602) > 40) {
          await k1_self_kojo_kojo['self-kojo-70']();
        } else {
          await k1_self_kojo_kojo['self-kojo-71']();
        }
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k1_self_kojo_kojo['self-kojo-72']();
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await era.printAndWait('');
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await era.printAndWait('');
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k1_self_kojo_kojo['self-kojo-73']();
        } else {
          await k1_self_kojo_kojo['self-kojo-74']();
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k1_self_kojo_kojo['self-kojo-75']();
      } else {
        await k1_self_kojo_kojo['self-kojo-76']();
      }
      EraChara.get(target).cflag.set(272, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k1_self_kojo_kojo['self-kojo-77']();
      } else if (EraChara.get(target).cflag.get(102) === 6) {
        if (
          EraChara.get(target).cflag.get(601) === 110 &&
          EraChara.get(target).talent.get(314) === 1 &&
          EraChara.get(target).cflag.get(602) > 40
        ) {
          await k1_self_kojo_kojo['self-kojo-78']();
        } else if (EraChara.get(target).cflag.get(602) > 40) {
          await k1_self_kojo_kojo['self-kojo-79']();
        } else {
          await k1_self_kojo_kojo['self-kojo-80']();
        }
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k1_self_kojo_kojo['self-kojo-81']();
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await era.printAndWait('');
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await era.printAndWait('');
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k1_self_kojo_kojo['self-kojo-82']();
        } else {
          await k1_self_kojo_kojo['self-kojo-83']();
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k1_self_kojo_kojo['self-kojo-84']();
      } else {
        await k1_self_kojo_kojo['self-kojo-85']();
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
        await k1_self_kojo_kojo['self-kojo-86'](dict);
      } else if (EraChara.get(target).talent.get(154)) {
        await k1_self_kojo_kojo['self-kojo-87'](dict);
      }
    }
    EraChara.get(target).cflag.set(273, 1);
  }

  if (kojo_event.first_kiss_event === 14) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      await k1_self_kojo_kojo['self-kojo-88'](dict);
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

// dungeon_ryouzyoku_k1
async function dungeon_ryouzyoku_k1() {
  const target = era_flag.target;

  const dict = {
    ...kojo_dict(target),
  };

  if (EraChara.get(target).talent.get(0) === 1) {
    await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1'](dict);

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await era.printAndWait('');
      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']();

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-3']();
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-4']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-5']();
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-6']();
    } else {
      await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-7']();
    }
  } else {
    await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-8']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-9']();
      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-10']();

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-11']();
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-12']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-13'](dict);
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-14'](dict);
    } else {
      await k1_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-15']();
    }
  }

  return 0;
}

// dungeon_ryouzyoku_after_k1
async function dungeon_ryouzyoku_after_k1() {
  const target = era_flag.target;

  if (EraChara.get(target).talent.get(0) === 1) {
    await k1_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k1_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']();
      return 0;
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k1_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k1_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k1_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']();
    }
  } else {
    await k1_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k1_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']();
      return 0;
    }

    if (EraChara.get(target).exp.get(0) > 20) {
      await k1_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']();
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k1_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k1_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-10']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k1_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-11']();
    }
  }
}

// benki_koujo_k1
async function benki_koujo_k1() {
  const target = era_flag.target;
  const a = target;

  const dict = {
    ...kojo_dict(target),
    SELF_A: self_call(a),
  };

  if (era_flag.benki_behavior === 0) {
    if (era_flag.benki_common_sense === 1) {
      await k1_benki_kojo['benki-1'](dict);
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await k1_benki_kojo['benki-2']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k1_benki_kojo['benki-3']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k1_benki_kojo['benki-4']();
    } else {
      await k1_benki_kojo['benki-5']();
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
    if (era_flag.benki_common_sense === 1) {
      await k1_benki_kojo['benki-6']();
    } else if (EraChara.get(a).talent.get(136)) {
      await k1_benki_kojo['benki-7']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k1_benki_kojo['benki-8']();
    } else {
      await k1_benki_kojo['benki-9']();
    }
  } else if (era_flag.benki_behavior === 3) {
    if (era_flag.benki_common_sense === 1) {
      await k1_benki_kojo['benki-10'](dict);
    } else if (EraChara.get(a).talent.get(76) === 1) {
      await k1_benki_kojo['benki-11']();
    } else {
      await k1_benki_kojo['benki-12']();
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
  } else if (era_flag.benki_behavior === 7) {
    if (era_flag.benki_common_sense === 1) {
      await k1_benki_kojo['benki-13'](dict);
    } else if (EraChara.get(a).talent.get(136)) {
      await k1_benki_kojo['benki-14'](dict);
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k1_benki_kojo['benki-15']();
    } else {
      await k1_benki_kojo['benki-16']();
    }
  }

  return 0;
}

// dungeon_victory_k1
async function dungeon_victory_k1(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = ctx.target;
  const a = target;

  const dict = {
    ...kojo_dict(target),
  };

  await k1_dungeon_victory_kojo['dungeon-victory-1'](dict);

  if (
    EraChara.get(target).talent.get(21) === 1 ||
    EraChara.get(target).talent.get(22) === 1
  ) {
    await k1_dungeon_victory_kojo['dungeon-victory-2']();

    return 0;
  } else if (
    EraChara.get(target).talent.get(11) === 1 ||
    EraChara.get(target).talent.get(12) === 1 ||
    EraChara.get(target).talent.get(15) === 1 ||
    EraChara.get(target).talent.get(30) === 1 ||
    EraChara.get(target).talent.get(34) === 1
  ) {
    if (rand_n(3) === 0) {
      await k1_dungeon_victory_kojo['dungeon-victory-3']();
    } else if (rand_n(2) === 0) {
      await k1_dungeon_victory_kojo['dungeon-victory-4']();
    } else {
      await k1_dungeon_victory_kojo['dungeon-victory-5']();
    }
  } else if (
    EraChara.get(target).talent.get(10) === 1 ||
    EraChara.get(target).talent.get(26) === 1
  ) {
    await k1_dungeon_victory_kojo['dungeon-victory-6']();

    return 0;
  } else {
    if (rand_n(3) === 0) {
      await k1_dungeon_victory_kojo['dungeon-victory-7'](dict);
    } else if (rand_n(2) === 0) {
      await k1_dungeon_victory_kojo['dungeon-victory-8']();
    } else {
      await k1_dungeon_victory_kojo['dungeon-victory-9'](dict);
    }
  }

  if (
    (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) < 50 ||
    (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
  ) {
    await k1_dungeon_victory_kojo['dungeon-victory-10']();
  } else {
    await k1_dungeon_victory_kojo['dungeon-victory-11']();
  }

  return 0;
}

// dungeon_attack_k1
async function dungeon_attack_k1(ctx, rand) {
  const rand_n = rand ?? default_rand;
  const target = ctx.target;

  const dict = {
    ...kojo_dict(target),
  };

  if (EraChara.get(target).cflag.get(1) === 2) {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k1_dungeon_attack_kojo['dungeon-attack-1']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k1_dungeon_attack_kojo['dungeon-attack-2']();
      } else if (rand_n(2) === 0) {
        await k1_dungeon_attack_kojo['dungeon-attack-3'](dict);
      } else {
        await k1_dungeon_attack_kojo['dungeon-attack-4']();
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k1_dungeon_attack_kojo['dungeon-attack-5']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k1_dungeon_attack_kojo['dungeon-attack-6']();
      } else if (rand_n(2) === 0) {
        await k1_dungeon_attack_kojo['dungeon-attack-7']();
      } else {
        await k1_dungeon_attack_kojo['dungeon-attack-8']();
      }
    }
  } else {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k1_dungeon_attack_kojo['dungeon-attack-9']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k1_dungeon_attack_kojo['dungeon-attack-10']();
      } else if (rand_n(2) === 0) {
        await k1_dungeon_attack_kojo['dungeon-attack-11']();
      } else {
        await k1_dungeon_attack_kojo['dungeon-attack-12']();
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k1_dungeon_attack_kojo['dungeon-attack-13']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k1_dungeon_attack_kojo['dungeon-attack-14']();
      } else if (rand_n(2) === 0) {
        await k1_dungeon_attack_kojo['dungeon-attack-15']();
      } else {
        await k1_dungeon_attack_kojo['dungeon-attack-16'](dict);
      }
    }
  }

  return 0;
}

// colosseum_kojo_1
async function colosseum_kojo_1() {
  const target = era_flag.target;
  const assi = era_flag.assi;
  const target_name = chara_name(target);
  const assi_name = chara_name(assi);

  const dict = {
    ...kojo_dict(target),
    ASSI: chara_name(era_flag.assi),
  };

  if (era_flag.selectcom === 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await k1_colosseum_kojo['colosseum-1'](dict);
    } else {
      await k1_colosseum_kojo['colosseum-2'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_colosseum_kojo['colosseum-3'](dict);
      } else {
        await k1_colosseum_kojo['colosseum-4'](dict);
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_colosseum_kojo['colosseum-5'](dict);
      } else {
        await k1_colosseum_kojo['colosseum-6'](dict);
      }
    }
    return 0;
  }

  if (era_flag.selectcom === 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k1_colosseum_kojo['colosseum-7']();
      // 同一行输出：无后缀 PRINTFORM + 两条 SIF 的 PRINT
      // + 收行的 PRINTFORMW（#622）。SIF 条件提到语句外当条件、文本留在输出语句里
      const assi_has_penis =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_has_strap =
        EraChara.get(assi).talent.get(121) !== 1 &&
        EraChara.get(assi).talent.get(122) !== 1 &&
        (era_item.dildo.count || 0) === 1; // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写（#552）
      await era.printAndWait(
        `${assi_name}因为` +
          (assi_has_penis ? `真正的小鸡鸡` : '') +
          (assi_has_strap ? `假阳具` : '') +
          `被${target_name}含了进去而露出了心旷神怡的表情……`,
      );
    } else {
      await k1_colosseum_kojo['colosseum-8'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k1_colosseum_kojo['colosseum-9'](dict);
    } else {
      await k1_colosseum_kojo['colosseum-10'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k1_colosseum_kojo['colosseum-11']();
      // 与上一段同型（#622）
      const assi_has_penis =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_has_strap =
        EraChara.get(assi).talent.get(121) !== 1 &&
        EraChara.get(assi).talent.get(122) !== 1 &&
        (era_item.dildo.count || 0) === 1; // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写（#552）
      await era.printAndWait(
        `${assi_name}一边听着悲鸣一边用` +
          (assi_has_penis ? `真正的小鸡鸡` : '') +
          (assi_has_strap ? `假阳具` : '') +
          `毫不留情的继续蹂躏${target_name}的阴道……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k1_colosseum_kojo['colosseum-12'](dict);
    } else {
      await k1_colosseum_kojo['colosseum-13'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k1_colosseum_kojo['colosseum-14']();
      // 与上一段同型（#622）
      const assi_has_penis =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_has_strap =
        EraChara.get(assi).talent.get(121) !== 1 &&
        EraChara.get(assi).talent.get(122) !== 1 &&
        (era_item.dildo.count || 0) === 1; // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写（#552）
      await era.printAndWait(
        `${assi_name}一边听着悲鸣一边用` +
          (assi_has_penis ? `真正的小鸡鸡` : '') +
          (assi_has_strap ? `假阳具` : '') +
          `毫不留情的继续蹂躏${target_name}的肛门……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k1_colosseum_kojo['colosseum-15'](dict);
    } else {
      await k1_colosseum_kojo['colosseum-16'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 51) {
    await k1_colosseum_kojo['colosseum-17']();
    return 0;
  }

  return 0;
}

// ntr_koujo_k1
async function ntr_koujo_k1(rand, P) {
  void rand;
  const target = era_flag.target;

  const dict = {
    ...kojo_dict(target),
  };
  P = P ?? 0;

  if (EraChara.get(target).cflag.get(650) === 0) {
    EraChara.get(target).cflag.set(650, 1);
  }

  if (P === 1) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k1_ntr_kojo['ntr-1'](dict);
    } else {
      await k1_ntr_kojo['ntr-2']();
    }
    EraChara.get(target).cflag.set(651, 1);
  } else if (P === 2) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k1_ntr_kojo['ntr-3'](dict);
    } else {
      await k1_ntr_kojo['ntr-4'](dict);
    }
    EraChara.get(target).cflag.set(652, 1);
  } else if (P === 3) {
    if (EraChara.get(target).talent.get(136)) {
      await k1_ntr_kojo['ntr-5'](dict);
    } else if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k1_ntr_kojo['ntr-6'](dict);
    } else {
      await k1_ntr_kojo['ntr-7']();
    }
    EraChara.get(target).cflag.set(653, 1);
  } else if (P === 4) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k1_ntr_kojo['ntr-8'](dict);
    } else {
      await k1_ntr_kojo['ntr-9']();
    }
    EraChara.get(target).cflag.set(654, 1);
  } else if (P === 5) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k1_ntr_kojo['ntr-10'](dict);
    } else {
      await k1_ntr_kojo['ntr-11']();
    }
    EraChara.get(target).cflag.set(655, 1);
  } else if (P === 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k1_ntr_kojo['ntr-12']();
    } else {
      await k1_ntr_kojo['ntr-13'](dict);
    }
    EraChara.get(target).cflag.set(656, 1);
  } else if (P === 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k1_ntr_kojo['ntr-14'](dict);
    } else {
      await k1_ntr_kojo['ntr-15'](dict);
    }
    EraChara.get(target).cflag.set(657, 1);
  } else if (P === 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      if (EraChara.get(target).cflag.get(102) === 1) {
        await k1_ntr_kojo['ntr-16'](dict);
      } else {
        await k1_ntr_kojo['ntr-17'](dict);
      }
    } else {
      await k1_ntr_kojo['ntr-18']();
    }
  }

  return 0;
}

// exucution_koujo_k1
async function exucution_koujo_k1(event_no) {
  const target = era_flag.target;

  const dict = {
    ...kojo_dict(target),
  };

  if (event_no === 4) {
    await k1_exucution_kojo['exucution-1']();
  } else if (event_no === 5) {
    await k1_exucution_kojo['exucution-2'](dict);
  } else if (event_no === 6) {
    await k1_exucution_kojo['exucution-3']();
  } else if (event_no === 7) {
    await era.printAndWait('');
  }
}

// museum_koujo_k1
async function museum_koujo_k1(event_no) {
  if (event_no === 0) {
    await k1_museum_kojo['museum-1']();
  } else if (event_no === 1) {
    await k1_museum_kojo['museum-2']();
  } else if (event_no === 2) {
    await era.printAndWait('');
  } else if (event_no === 3) {
    await k1_museum_kojo['museum-3']();
  } else if (event_no === 4) {
    await k1_museum_kojo['museum-4']();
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

// banishment_koujo_k1
async function banishment_koujo_k1(event_no) {
  const target = era_flag.target;

  const dict = {
    ...kojo_dict(target),
  };

  if (event_no === 0) {
    await k1_banishment_kojo['banishment-1'](dict);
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

// public_exucution_koujo_k1
async function public_exucution_koujo_k1(event_no) {
  if (event_no === 0) {
    await k1_public_exucution_kojo['public-exucution-1']();
  } else if (event_no === 1) {
    await k1_public_exucution_kojo['public-exucution-2']();
  } else if (event_no === 2) {
    await era.printAndWait('');
  }
}

// grotesque_koujo_k1
async function grotesque_koujo_k1(event_no) {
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

// enterenemy_koujo_k1
async function enterenemy_koujo_k1(ctx) {
  const target = ctx.target;
  const a = target;

  const dict = {
    SELF_A: self_call(a),
  };

  if (
    EraChara.get(a).talent.get(21) === 1 ||
    EraChara.get(a).talent.get(22) === 1
  ) {
    await k1_enterenemy_kojo['enterenemy-1'](dict);
  } else if (
    EraChara.get(a).talent.get(11) === 1 ||
    EraChara.get(a).talent.get(12) === 1 ||
    EraChara.get(a).talent.get(15) === 1 ||
    EraChara.get(a).talent.get(30) === 1 ||
    EraChara.get(a).talent.get(34) === 1
  ) {
    await k1_enterenemy_kojo['enterenemy-2']();
  } else if (
    EraChara.get(a).talent.get(10) === 1 ||
    EraChara.get(a).talent.get(26) === 1
  ) {
    await k1_enterenemy_kojo['enterenemy-3'](dict);
  } else {
    await k1_enterenemy_kojo['enterenemy-4']();
  }
}

// gohoubi_request_koujo_k1
async function gohoubi_request_koujo_k1(cid) {
  const a = cid;

  if (EraChara.get(a).cflag.get(504) === 0) {
    await k1_gohoubi_request_kojo['gohoubi-request-1']();
  } else if (
    EraChara.get(a).cflag.get(504) === 1 ||
    EraChara.get(a).cflag.get(504) === 2 ||
    EraChara.get(a).cflag.get(504) === 3
  ) {
    // 同一行输出：无后缀 PRINTFORM + IF/ELSEIF 的
    // PRINT（互斥三支）+ 收行的 PRINTFORMW（#622）。条件提到语句外、文本留在语句里
    const reward = EraChara.get(a).cflag.get(504);
    await era.printAndWait(
      `「胜利之后、想要和` +
        (reward === 1 ? `狗` : reward === 2 ? `猪` : reward === 3 ? `马` : '') +
        `交尾」`,
    );
  } else if (EraChara.get(a).cflag.get(504) === 4) {
    await k1_gohoubi_request_kojo['gohoubi-request-2']();
  } else if (EraChara.get(a).cflag.get(504) === 5) {
    await k1_gohoubi_request_kojo['gohoubi-request-3']();
  } else if (EraChara.get(a).cflag.get(504) === 6) {
    await k1_gohoubi_request_kojo['gohoubi-request-4']();
  } else if (EraChara.get(a).cflag.get(504) === 7) {
    await k1_gohoubi_request_kojo['gohoubi-request-5']();
  } else if (EraChara.get(a).cflag.get(504) === 8) {
    await k1_gohoubi_request_kojo['gohoubi-request-6']();
  } else if (EraChara.get(a).cflag.get(504) === 9) {
    await k1_gohoubi_request_kojo['gohoubi-request-7']();
  }
}

// gohoubi_after_koujo_k1
async function gohoubi_after_koujo_k1(cid, choice) {
  const a = cid;

  if (choice === 0) {
    await k1_gohoubi_after_kojo['gohoubi-after-1']();
  } else if (choice === 1) {
    await k1_gohoubi_after_kojo['gohoubi-after-2']();
  } else if (choice === 2) {
    if (EraChara.get(a).cflag.get(504) === 0) {
      await k1_gohoubi_after_kojo['gohoubi-after-3']();
    } else if (EraChara.get(a).cflag.get(504) === 1) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k1_gohoubi_after_kojo['gohoubi-after-4']();
      } else {
        await k1_gohoubi_after_kojo['gohoubi-after-5']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 2) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k1_gohoubi_after_kojo['gohoubi-after-6']();
      } else {
        await k1_gohoubi_after_kojo['gohoubi-after-7']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 3) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k1_gohoubi_after_kojo['gohoubi-after-8']();
      } else {
        await k1_gohoubi_after_kojo['gohoubi-after-9']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 4) {
      await k1_gohoubi_after_kojo['gohoubi-after-10']();
    } else if (EraChara.get(a).cflag.get(504) === 5) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k1_gohoubi_after_kojo['gohoubi-after-11']();
      } else {
        await k1_gohoubi_after_kojo['gohoubi-after-12']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 6) {
      await k1_gohoubi_after_kojo['gohoubi-after-13']();
    } else if (EraChara.get(a).cflag.get(504) === 7) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await k1_gohoubi_after_kojo['gohoubi-after-14']();
      } else {
        await k1_gohoubi_after_kojo['gohoubi-after-15']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 8) {
      await k1_gohoubi_after_kojo['gohoubi-after-16']();
    } else if (EraChara.get(a).cflag.get(504) === 9) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k1_gohoubi_after_kojo['gohoubi-after-17']();
      } else {
        await k1_gohoubi_after_kojo['gohoubi-after-18']();
      }
    }
  }
}

// osioski_koujo_k1
async function osioski_koujo_k1(cid, choice) {
  const a = cid;

  const dict = {
    SELF_A: self_call(a),
  };

  if (choice === 0) {
    await k1_osioski_kojo['osioski-1']();
  } else if (choice === 1) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k1_osioski_kojo['osioski-2']();
    } else {
      await k1_osioski_kojo['osioski-3']();
    }
  } else if (choice === 2) {
    if (EraChara.get(a).abl.get(17) >= 4) {
      await k1_osioski_kojo['osioski-4'](dict);
    } else {
      await k1_osioski_kojo['osioski-5'](dict);
    }
  } else if (choice === 3) {
    if (EraChara.get(a).abl.get(17) >= 6) {
      await k1_osioski_kojo['osioski-6']();
    } else {
      await k1_osioski_kojo['osioski-7']();
    }
  } else if (choice === 4) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await k1_osioski_kojo['osioski-8']();
    } else {
      await k1_osioski_kojo['osioski-9']();
    }
  } else if (choice === 5) {
    if (
      EraChara.get(a).talent.get(88) === 1 ||
      EraChara.get(a).talent.get(76) === 1
    ) {
      await k1_osioski_kojo['osioski-10'](dict);
    } else {
      await k1_osioski_kojo['osioski-11']();
    }
  } else await k1_osioski_kojo['osioski-12']({ ...dict, choice: choice });
}

/**
 * gobi_koujo_k1：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 1 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做（#570）。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k1(arg0, rand) {
  return gobi_text(1, arg0, rand);
}

/**
 * K1 自信家的口上子类（#855：与 KojoK4 同款，钩子各自转交本文件的口上本体）。
 *
 * 每个钩子都是**一行转交、实参原样透传**：迁移前族注册的第二参就是这些本体
 * （`self_kojo_family.register(1, self_kojo_k1)` 之类），所以调用形状与台词本体
 * 一字未动。本类因此成了「K1 在哪些时机说话」的唯一清单——没覆盖的钩子落到
 * 基类的默认实现（不输出）。
 *
 * == 头部检查去哪了（#861） ==
 *
 * K1 的七道检查（顺序与 K3/K5 不同：死斗场 → 口塞 → 失神 → 崩坏 → 兽奸 → 触手，见文件头）现在住在 `header_checks()`，由基类模板方法先查后分支。模块导出的 `kojo_message_com_1` 是薄壳，走基类的同一条路径，存量用例直调它来驱动检查本身，断言不变。
 */
class KojoK1 extends KojoBase {
  /**
   * 头部检查（迁移前巨型函数的前段，顺序与集合照旧）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<boolean>} true = 继续说，false = 本回合不响
   */
  async header_checks(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(55)) {
      await colosseum_kojo_1(rand); // CALL COLOSSEUM_KOJO_1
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
      await dog_kojo_1(rand); // CALL DOG_KOJO_1
      return false;
    }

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
    return kojo_message_palamcng_1(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_1(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k1(...args);
  }

  /** 兽奸专用（由 kojo_message_com_1 的头部检查岔入） */
  async dog_kojo(...args) {
    return dog_kojo_1(...args);
  }

  /** 死斗场专用（同上） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_1(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k1(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k1(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k1(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k1(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k1(...args);
  }

  async ntr_koujo(...args) {
    return ntr_koujo_k1(...args);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k1(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k1(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k1(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k1(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k1(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k1(...args);
  }

  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k1(...args);
  }

  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k1(...args);
  }

  async osioski_koujo(...args) {
    return osioski_koujo_k1(...args);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k1(...args);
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
    const { target, target_name, assi_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait(`${target_name}转过脸就这样看着${assi_name}………`);
      } else if (EraChara.get(target).mark.get(2) >= 2) {
        await k1_com_kojo['com-0-1']();
      } else {
        await k1_com_kojo['com-0-2']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait(
          `${target_name}在${assi_name}的爱抚下喘着粗气………`,
        );
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-0-3'](dict);
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-0-4']();
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-0-5']();
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-0-6']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-0-7']();
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { target, target_name, assi_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_com_kojo['com-1-1'](dict);
      } else if (EraChara.get(target).talent.get(0) === 1) {
        await k1_com_kojo['com-1-2']();
      } else {
        await k1_com_kojo['com-1-3']();
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait(`${target_name}被${assi_name}那样的对待………`);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-1-4'](dict);
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-1-5'](dict);
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-1-6']();
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-1-7']();
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(303) === 0) {
      await k1_com_kojo['com-2-1']();
      EraChara.get(target).cflag.set(303, 1);
      return 0;
    } else {
      const P =
        (EraChara.get(target).param.get(3) || 0) +
        (EraChara.get(target).delta.get(3) || 0);

      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-2-2'](dict);
        EraChara.get(target).cflag.set(303, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-2-3'](dict);
        EraChara.get(target).cflag.set(303, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-2-4'](dict);
        EraChara.get(target).cflag.set(303, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-2-5'](dict);
        EraChara.get(target).cflag.set(303, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-2-6']();
        EraChara.get(target).cflag.set(303, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-2-7']();
        EraChara.get(target).cflag.set(303, 4);
      } else if (
        P >= PALAMLV[2] &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-2-8']();
        EraChara.get(target).cflag.set(303, 3);
      } else if (
        EraChara.get(target).cflag.get(303) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-2-9']();
        EraChara.get(target).cflag.set(303, 2);
      }
      return 0;
    }
  }

  /** COM 3：自慰 */
  async com_3(rand) {
    const { rand_n, target, target_name, assi_name, master_name } =
      bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(304) === 0) {
      await k1_com_kojo['com-3-1'](dict);
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait(
          `${target_name}害羞地红着脸同时在${assi_name}和${master_name}的面前自慰着………`,
        );
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-3-2'](dict);
        EraChara.get(target).cflag.set(304, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-3-3'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-3-4']();
        } else {
          await k1_com_kojo['com-3-5'](dict);
        }
        EraChara.get(target).cflag.set(304, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-3-6'](dict);
        } else {
          await k1_com_kojo['com-3-7'](dict);
        }
        EraChara.get(target).cflag.set(304, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-3-8'](dict);
        EraChara.get(target).cflag.set(304, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-3-9'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-3-10']();
        } else {
          await k1_com_kojo['com-3-11'](dict);
        }
        EraChara.get(target).cflag.set(304, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-3-12'](dict);
        } else {
          await k1_com_kojo['com-3-13']();
        }
        EraChara.get(target).cflag.set(304, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(31) >= 1 &&
        (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-3-14']();
        } else {
          await k1_com_kojo['com-3-15']();
        }
        EraChara.get(target).cflag.set(304, 3);
      } else if (
        EraChara.get(target).cflag.get(304) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-3-16']();
        } else {
          await k1_com_kojo['com-3-17']();
        }
        EraChara.get(target).cflag.set(304, 2);
      }
      return 0;
    }
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { target, target_name, assi_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(306) === 0) {
      if (
        EraChara.get(target).talent.get(130) === 1 &&
        EraChara.get(target).param.get(5) > PALAMLV[3] &&
        EraChara.get(target).tequip.get(16) === 0 &&
        EraChara.get(target).tequip.get(15) === 0
      ) {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.printAndWait(
            `${target_name}在被${assi_name}吸着乳汁的时候发出了悲鸣。`,
          );
          await k1_com_kojo['com-5-1']();
        } else if (
          EraChara.get(target).talent.get(85) === 1 ||
          EraChara.get(target).talent.get(76) === 1
        ) {
          await k1_com_kojo['com-5-2']();
        } else {
          await k1_com_kojo['com-5-3']();
        }
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.printAndWait(`${target_name}被${assi_name}不停地玩弄着………`);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-5-4']();
        } else {
          await k1_com_kojo['com-5-5']();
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
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.printAndWait(
            `${target_name}在被${assi_name}吸着乳汁的时候发出了悲鸣。`,
          );
          await k1_com_kojo['com-5-6']();
          await era.printAndWait(
            `${assi_name}一副陶醉的样子把口中的乳汁全喝了下去………`,
          );
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(306) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-5-7']();
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k1_com_kojo['com-5-8'](dict);
          }
          await k1_com_kojo['com-5-9']();
          EraChara.get(target).cflag.set(306, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(306) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-5-10']();
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k1_com_kojo['com-5-11'](dict);
          }
          await k1_com_kojo['com-5-12'](dict);
          EraChara.get(target).cflag.set(306, 4);
        } else if (
          EraChara.get(target).abl.get(1) >= 3 &&
          (EraChara.get(target).cflag.get(306) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-5-13']();
          EraChara.get(target).cflag.set(306, 3);
        } else if (
          EraChara.get(target).cflag.get(306) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k1_com_kojo['com-5-14']();
          EraChara.get(target).cflag.set(306, 2);
        }
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.printAndWait(
            `${target_name}被${assi_name}揉着乳房、发出了羞耻的声音………`,
          );
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(306) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-5-15']();
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k1_com_kojo['com-5-16'](dict);
          }
          await k1_com_kojo['com-5-17']();
          EraChara.get(target).cflag.set(306, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(306) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-5-18'](dict);
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k1_com_kojo['com-5-19']();
          }
          await k1_com_kojo['com-5-20'](dict);
          EraChara.get(target).cflag.set(306, 4);
        } else if (
          EraChara.get(target).abl.get(1) >= 3 &&
          (EraChara.get(target).cflag.get(306) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-5-21']();
          EraChara.get(target).cflag.set(306, 3);
        } else if (
          EraChara.get(target).cflag.get(306) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k1_com_kojo['com-5-22']();
          EraChara.get(target).cflag.set(306, 2);
        }
      }
      return 0;
    }
  }

  /** COM 6：接吻 */
  async com_6(rand) {
    const { target, target_name, player_name, master_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (
      EraChara.get(target).cflag.get(307) === 0 &&
      kojo_event.first_kiss_event
    ) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait(
          `${target_name}因为被${player_name}夺走了初吻而流下了眼泪………`,
        );
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        era_flag.assiplay === 0 &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        await k1_com_kojo['com-6-1']();
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        era_flag.assiplay === 0 &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        await k1_com_kojo['com-6-2'](dict);
      } else {
        await k1_com_kojo['com-6-3'](dict);
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_com_kojo['com-6-4'](dict);
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-6-5']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-6-6']();
      } else {
        await k1_com_kojo['com-6-7']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait(
          `等${target_name}意识到自己陶醉的样子被${master_name}看到了的时候正在和${player_name}接吻。`,
        );
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-6-8'](dict);
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-6-9'](dict);
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-6-10']();
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-6-11']();
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  /** COM 7：自己扒开 */
  async com_7(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(308) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_com_kojo['com-7-1'](dict);
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-7-2']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-7-3']();
      } else {
        await k1_com_kojo['com-7-4']();
      }
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_com_kojo['com-7-5'](dict);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-7-6']();
        if (EraChara.get(target).talent.get(0) === 1) {
          await k1_com_kojo['com-7-7']();
        }
        if (EraChara.get(target).talent.get(0) === 1) {
          await k1_com_kojo['com-7-8'](dict);
        }
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-7-9'](dict);
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-7-10']();
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-7-11']();
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  /** COM 8：插入手指 */
  async com_8(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(309) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-8-1']();
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k1_com_kojo['com-8-2']();
      } else {
        await k1_com_kojo['com-8-3']();
      }
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-8-4']();
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-8-5'](dict);
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-8-6'](dict);
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-8-7']();
        EraChara.get(target).cflag.set(309, 2);
      }
      return 0;
    }
  }

  /** COM 9：舔肛 */
  async com_9(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(310) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-9-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-9-2']();
      } else {
        await k1_com_kojo['com-9-3']();
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-9-4'](dict);
        EraChara.get(target).cflag.set(310, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-9-5'](dict);
        EraChara.get(target).cflag.set(310, 6);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-9-6']();
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-9-7']();
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-9-8']();
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-9-9']();
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  /** COM 10：振动宝石 */
  async com_10(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(311) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-10-1']();
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k1_com_kojo['com-10-2']();
      } else {
        await k1_com_kojo['com-10-3'](dict);
      }
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-10-4'](dict);
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-10-5'](dict);
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-10-6'](dict);
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-10-7']();
        EraChara.get(target).cflag.set(311, 2);
      }
      return 0;
    }
  }

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(11)) {
      if (EraChara.get(target).cflag.get(312) === 0) {
        if (EraChara.get(target).talent.get(0) === 1) {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await k1_com_kojo['com-11-1'](dict);
          } else if (EraChara.get(target).talent.get(76) === 1) {
            await k1_com_kojo['com-11-2'](dict);
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k1_com_kojo['com-11-3'](dict);
          } else {
            await k1_com_kojo['com-11-4'](dict);
          }
        } else {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await k1_com_kojo['com-11-5'](dict);
          } else if (EraChara.get(target).talent.get(76) === 1) {
            await k1_com_kojo['com-11-6']();
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k1_com_kojo['com-11-7'](dict);
          } else {
            await k1_com_kojo['com-11-8']();
          }
        }
        EraChara.get(target).cflag.set(312, 1);
        return 0;
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.printAndWait(
            `${player_name}露出了嗜虐的笑容同时一直把蠕虫插到${target_name}小穴的最里面为止………`,
          );
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-11-9'](dict);
          EraChara.get(target).cflag.set(312, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-11-10'](dict);
          EraChara.get(target).cflag.set(312, 4);
        } else if (
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-11-11']();
          EraChara.get(target).cflag.set(312, 3);
        } else if (
          EraChara.get(target).cflag.get(312) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k1_com_kojo['com-11-12']();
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
        await k1_com_kojo['com-11-13']();
        EraChara.get(target).cflag.set(372, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-11-14']();
        EraChara.get(target).cflag.set(372, 2);
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-11-15']();
        EraChara.get(target).cflag.set(372, 1);
      }
      return 0;
    }
  }

  /** COM 12：振动杖 */
  async com_12(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(313) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-12-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-12-2']();
      } else {
        await k1_com_kojo['com-12-3']();
      }
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-12-4']();
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-12-5']();
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-12-6']();
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-12-7']();
        EraChara.get(target).cflag.set(313, 2);
      }
      return 0;
    }
  }

  /** COM 13：肛门虫 */
  async com_13(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(13)) {
      if (EraChara.get(target).cflag.get(314) === 0) {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-13-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-13-2']();
        } else {
          await k1_com_kojo['com-13-3']();
        }
        EraChara.get(target).cflag.set(314, 1);
        return 0;
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-13-4'](dict);
          EraChara.get(target).cflag.set(314, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-13-5'](dict);
          EraChara.get(target).cflag.set(314, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-13-6'](dict);
          EraChara.get(target).cflag.set(314, 7);
        } else if (
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-13-7'](dict);
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-13-8'](dict);
          EraChara.get(target).cflag.set(314, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-13-9'](dict);
          EraChara.get(target).cflag.set(314, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-13-10']();
          EraChara.get(target).cflag.set(314, 3);
        } else if (
          EraChara.get(target).cflag.get(314) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k1_com_kojo['com-13-11']();
          EraChara.get(target).cflag.set(314, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(13) === 0) {
      if (
        EraChara.get(target).talent.get(77) === 1 &&
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(374) < 6 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-13-12']();
        EraChara.get(target).cflag.set(374, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(374) < 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-13-13']();
        EraChara.get(target).cflag.set(374, 5);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-13-14']();
        EraChara.get(target).cflag.set(374, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-13-15']();
        EraChara.get(target).cflag.set(374, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-13-16']();
        EraChara.get(target).cflag.set(374, 2);
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-13-17']();
        EraChara.get(target).cflag.set(374, 1);
      }
      return 0;
    }
  }

  /** COM 14：阴蒂夹 */
  async com_14(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(14)) {
      if (EraChara.get(target).cflag.get(315) === 0) {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-14-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-14-2'](dict);
        } else {
          await k1_com_kojo['com-14-3']();
        }
        EraChara.get(target).cflag.set(315, 1);
        return 0;
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-14-4']();
          EraChara.get(target).cflag.set(315, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-14-5']();
          EraChara.get(target).cflag.set(315, 3);
        } else if (
          EraChara.get(target).cflag.get(315) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k1_com_kojo['com-14-6']();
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
        await k1_com_kojo['com-14-7']();
        EraChara.get(target).cflag.set(375, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(375) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-14-8']();
        EraChara.get(target).cflag.set(375, 2);
      } else if (
        EraChara.get(target).cflag.get(375) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-14-9']();
        EraChara.get(target).cflag.set(375, 1);
      }
      return 0;
    }
  }

  /** COM 15：乳头夹 */
  async com_15(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(15)) {
      if (EraChara.get(target).cflag.get(316) === 0) {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-15-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-15-2']();
        } else {
          await k1_com_kojo['com-15-3'](dict);
        }
        EraChara.get(target).cflag.set(316, 1);
        return 0;
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-15-4']();
          EraChara.get(target).cflag.set(316, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-15-5']();
          EraChara.get(target).cflag.set(316, 3);
        } else if (
          EraChara.get(target).cflag.get(316) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k1_com_kojo['com-15-6']();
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
        await k1_com_kojo['com-15-7']();
        EraChara.get(target).cflag.set(376, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(376) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-15-8']();
        EraChara.get(target).cflag.set(376, 2);
      } else if (
        EraChara.get(target).cflag.get(376) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-15-9']();
        EraChara.get(target).cflag.set(376, 1);
      }
      return 0;
    }
  }

  /** COM 16：榨乳器 */
  async com_16(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(16)) {
      if (EraChara.get(target).cflag.get(317) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-16-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-16-2']();
        } else {
          await k1_com_kojo['com-16-3']();
        }
        EraChara.get(target).cflag.set(317, 1);
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-16-4']();
          EraChara.get(target).cflag.set(317, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-16-5']();
          EraChara.get(target).cflag.set(317, 3);
        } else if (
          EraChara.get(target).cflag.get(317) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k1_com_kojo['com-16-6']();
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
        await k1_com_kojo['com-16-7']();
        EraChara.get(target).cflag.set(377, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(377) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-16-8']();
        EraChara.get(target).cflag.set(377, 2);
      } else if (
        EraChara.get(target).cflag.get(377) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-16-9']();
        EraChara.get(target).cflag.set(377, 1);
      }
      return 0;
    }
  }

  /** COM 19：肛珠 */
  async com_19(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(19)) {
      if (EraChara.get(target).cflag.get(320) === 0) {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-19-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-19-2']();
        } else {
          await k1_com_kojo['com-19-3'](dict);
        }
        EraChara.get(target).cflag.set(320, 1);
        return 0;
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-19-4'](dict);
          EraChara.get(target).cflag.set(320, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-19-5']();
          EraChara.get(target).cflag.set(320, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-19-6']();
          EraChara.get(target).cflag.set(320, 7);
        } else if (
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-19-7'](dict);
          EraChara.get(target).cflag.set(320, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-19-8'](dict);
          EraChara.get(target).cflag.set(320, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-19-9']();
          EraChara.get(target).cflag.set(320, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-19-10']();
          EraChara.get(target).cflag.set(320, 3);
        } else if (
          EraChara.get(target).cflag.get(320) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k1_com_kojo['com-19-11']();
          EraChara.get(target).cflag.set(320, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(19) === 0) {
      if (
        EraChara.get(target).talent.get(77) === 1 &&
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 6 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-19-12'](dict);
        EraChara.get(target).cflag.set(379, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-19-13']();
        EraChara.get(target).cflag.set(379, 5);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(379) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-19-14'](dict);
        EraChara.get(target).cflag.set(379, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-19-15']();
        EraChara.get(target).cflag.set(379, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-19-16']();
        EraChara.get(target).cflag.set(379, 2);
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-19-17']();
        EraChara.get(target).cflag.set(379, 1);
      }
      return 0;
    }
  }

  /** COM 20：正常位 */
  async com_20(rand) {
    const { rand_n, target, target_name, player_name, assi_name, master_name } =
      bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(321) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await k1_com_kojo['com-20-1'](dict);
            if (
              EraChara.get(target).talent.get(110) === 1 ||
              EraChara.get(target).talent.get(114) === 1 ||
              EraChara.get(target).talent.get(119) === 1
            ) {
              await era.printAndWait(
                `${assi_name}毫不客气地揉着${target_name}的大咪咪………`,
              );
            }
            if (
              EraChara.get(target).talent.get(110) === 1 ||
              EraChara.get(target).talent.get(114) === 1 ||
              EraChara.get(target).talent.get(119) === 1
            ) {
              await k1_com_kojo['com-20-2']();
            }
            await era.printAndWait(
              `${assi_name}露出嗜虐的笑容没有顾虑的挺着腰、把小鸡鸡一口气插进了最里面………`,
            );
            await k1_com_kojo['com-20-3']();
          } else if (EraChara.get(target).talent.get(314) === 9) {
            await k1_com_kojo['com-20-4'](dict);
          } else {
            await k1_com_kojo['com-20-5'](dict);
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await k1_com_kojo['com-20-6'](dict);
            if (
              EraChara.get(target).talent.get(110) === 1 ||
              EraChara.get(target).talent.get(114) === 1 ||
              EraChara.get(target).talent.get(119) === 1
            ) {
              await era.printAndWait(
                `${assi_name}毫不客气地揉着${target_name}的大咪咪………`,
              );
            }
            if (
              EraChara.get(target).talent.get(110) === 1 ||
              EraChara.get(target).talent.get(114) === 1 ||
              EraChara.get(target).talent.get(119) === 1
            ) {
              await k1_com_kojo['com-20-7']();
            }
            await era.printAndWait(
              `${assi_name}就那样被${target_name}的说法勾起了嗜虐之心、小鸡鸡强行插进了最里面………`,
            );
            await k1_com_kojo['com-20-8']();
          } else if (EraChara.get(target).talent.get(314) === 9) {
            await k1_com_kojo['com-20-9'](dict);
          } else {
            await k1_com_kojo['com-20-10'](dict);
          }
        } else {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await era.printAndWait(
              `${master_name}命令${assi_name}就这样压住${target_name}、把小鸡鸡插进了秘裂中………`,
            );
            await k1_com_kojo['com-20-11']();
            await era.printAndWait(
              `${assi_name}听了${target_name}的话用鼻子发出了耻笑、毫不留情的蹂躏了贞操………`,
            );
            await k1_com_kojo['com-20-12'](dict);
          } else {
            await k1_com_kojo['com-20-13'](dict);

            if (EraChara.get(target).talent.get(317) === 4) {
              await k1_com_kojo['com-20-14'](dict);
            }
          }
        }
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k1_com_kojo['com-20-15']();
            if (
              EraChara.get(target).talent.get(110) === 1 ||
              EraChara.get(target).talent.get(114) === 1 ||
              EraChara.get(target).talent.get(119) === 1
            ) {
              await era.printAndWait(
                `${assi_name}毫不客气的揉着${target_name}的大咪咪………`,
              );
              await k1_com_kojo['com-20-16']();
            }
            await era.printAndWait(
              `直到${target_name}的小穴最里面都被蹂躏着、${assi_name}在${target_name}的耳边低声说道……`,
            );
            await k1_com_kojo['com-20-17'](dict);
            await era.printAndWait(
              `${target_name}一边露出又哭又笑的表情一边被${assi_name}侵犯着………`,
            );
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await era.printAndWait(
              `${assi_name}命令${target_name}就这样大张开腿………`,
            );
            await k1_com_kojo['com-20-18']();
            if (
              EraChara.get(target).talent.get(110) === 1 ||
              EraChara.get(target).talent.get(114) === 1 ||
              EraChara.get(target).talent.get(119) === 1
            ) {
              await era.printAndWait(
                `${assi_name}毫不客气的揉着${target_name}的大咪咪………`,
              );
              await k1_com_kojo['com-20-19']();
            }
            await era.printAndWait(`${assi_name}抿嘴一笑故意用腰使劲一捅………`);
            await k1_com_kojo['com-20-20']();
          } else {
            await k1_com_kojo['com-20-21']();
            await era.printAndWait(
              `${target_name}咬着牙、忍受着${assi_name}的凌辱。`,
            );
            await era.printAndWait(
              `${assi_name}露出嗜虐的微笑戏弄惩罚着${target_name}………`,
            );
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-20-22'](dict);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-20-23'](dict);
        } else {
          await k1_com_kojo['com-20-24'](dict);
        }
      }
      EraChara.get(target).cflag.set(321, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-20-25']();
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await era.printAndWait(
              `${assi_name}毫不客气的揉着${target_name}的大咪咪………`,
            );
            await k1_com_kojo['com-20-26']();
          }
          await era.printAndWait(
            `直到${target_name}的小穴最里面都被蹂躏着、${assi_name}在${target_name}的耳边低声说道………`,
          );
          await k1_com_kojo['com-20-27'](dict);
          await era.printAndWait(
            `${target_name}一边露出又哭又笑的表情一边被${assi_name}侵犯着………`,
          );
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-20-28']();
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await era.printAndWait(
              `${assi_name}毫不客气的揉着${target_name}的大咪咪………`,
            );
            await k1_com_kojo['com-20-29']();
          }
          await era.printAndWait(`${assi_name}抿嘴一笑故意用腰使劲一捅………`);
          await k1_com_kojo['com-20-30']();
        } else {
          await k1_com_kojo['com-20-31']();
          await era.printAndWait(
            `${target_name}咬着牙、忍受着${assi_name}的凌辱。`,
          );
          await era.printAndWait(
            `${assi_name}露出嗜虐的微笑戏弄惩罚着${target_name}………`,
          );
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-20-32'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-20-33'](dict);
        } else {
          await k1_com_kojo['com-20-34'](dict);
          await era.printAndWait(
            `${target_name}被${player_name}给予的快乐开始提高甜蜜的声音………`,
          );
        }
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-20-35'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-20-36']();
          await era.printAndWait(
            `${target_name}的两腿夹住了${player_name}的腰。`,
          );
          await k1_com_kojo['com-20-37']();
        } else {
          await k1_com_kojo['com-20-38'](dict);
          await era.printAndWait(
            `${target_name}在${player_name}的耳边发出甜蜜的声音………`,
          );
        }
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-20-39']();
        await era.printAndWait(
          `${target_name}每次被${player_name}插到小穴最里面都会开始发出甜蜜的声音………`,
        );
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-20-40'](dict);
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-20-41'](dict);
        EraChara.get(target).cflag.set(321, 2);
      }
      return 0;
    }
  }

  /** COM 21：背后位 */
  async com_21(rand) {
    const { rand_n, target, target_name, assi_name, master_name } =
      bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await era.printAndWait(
              `${target_name}被命令就这样四肢扒地、像${assi_name}自己的屁股一样高高的抬起献给了你。`,
            );
            await k1_com_kojo['com-21-1']();
            await era.printAndWait(
              `「啊…快点…${assi_name}的小鸡鸡${heart(1)} 已经无法忍受了${heart(1)}」`,
            );
            await era.printAndWait(
              `${target_name}一边对这种说法苦笑、一边被${assi_name}不知污秽的蹂躏着秘裂………`,
            );
          } else if (EraChara.get(target).talent.get(314) === 9) {
            await k1_com_kojo['com-21-2'](dict);
          } else {
            await k1_com_kojo['com-21-3'](dict);
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await era.printAndWait(
              `${target_name}被命令就这样四肢扒地、像${assi_name}自己的屁股一样高高的抬起献给了你。`,
            );
            await k1_com_kojo['com-21-4'](dict);
            await era.printAndWait(
              `${assi_name}就这样毫不客气耻笑一样的蹂躏${target_name}的贞操………`,
            );
            await k1_com_kojo['com-21-5'](dict);
          } else if (EraChara.get(target).talent.get(314) === 9) {
            await k1_com_kojo['com-21-6'](dict);
          } else {
            await k1_com_kojo['com-21-7'](dict);
          }
        } else {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await era.printAndWait(
              `${master_name}命令${assi_name}就这样从后面进入了${target_name}………`,
            );
            await k1_com_kojo['com-21-8']();
            await era.printAndWait(
              `${assi_name}对${target_name}指责的呼喊用鼻子嘲笑、毫不留情的蹂躏了贞操………`,
            );
            await k1_com_kojo['com-21-9'](dict);
          } else {
            await k1_com_kojo['com-21-10'](dict);

            if (EraChara.get(target).talent.get(317) === 4) {
              await k1_com_kojo['com-21-11'](dict);
            }
          }
        }
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await era.printAndWait(
              `${target_name}被${assi_name}从背后贯穿、发出了娇声。`,
            );
            await k1_com_kojo['com-21-12']();
            await era.printAndWait(
              `${assi_name}一边露出愕然的表情一边从后面侵犯${target_name}………`,
            );
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k1_com_kojo['com-21-13']();
            await era.printAndWait(
              `${assi_name}抓住${target_name}的腰、从后面顶着………`,
            );
            await k1_com_kojo['com-21-14']();
          } else {
            await k1_com_kojo['com-21-15']();
            await era.printAndWait(
              `${assi_name}紧紧抓住${target_name}的腰毫不留情的蹂躏着………`,
            );
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-21-16'](dict);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-21-17'](dict);
        } else {
          await k1_com_kojo['com-21-18'](dict);
        }
      }
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait(
            `${target_name}被${assi_name}从背后贯穿、发出了娇声。`,
          );
          await k1_com_kojo['com-21-19'](dict);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-21-20']();
          await era.printAndWait(
            `${assi_name}抓住${target_name}的腰、从后面顶着………`,
          );
          await k1_com_kojo['com-21-21'](dict);
          await era.printAndWait(
            `被${assi_name}细细的调戏着、${target_name}的口中已经发出了甜蜜的声音………`,
          );
        } else {
          await k1_com_kojo['com-21-22']();
          await era.printAndWait(
            `${assi_name}紧紧抓住${target_name}的腰毫不留情的蹂躏着。`,
          );
          await k1_com_kojo['com-21-23'](dict);
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-21-24'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-21-25'](dict);
        } else {
          await k1_com_kojo['com-21-26'](dict);
        }
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-21-27'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-21-28'](dict);
        } else {
          await k1_com_kojo['com-21-29'](dict);
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-21-30']();
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-21-31']();
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-21-32'](dict);
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  /** COM 22：对面座位 */
  async com_22(rand) {
    const { rand_n, target, target_name, assi_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(323) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-22-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-22-2'](dict);
        } else {
          await k1_com_kojo['com-22-3']();
        }
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await era.printAndWait(
              `${target_name}一边和${assi_name}相互接吻一边用小穴的最里面接受着小鸡鸡。`,
            );
            await k1_com_kojo['com-22-4'](dict);
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await era.printAndWait(
              `${target_name}一边和${assi_name}接吻一边被侵犯着。`,
            );
            await k1_com_kojo['com-22-5'](dict);
          } else {
            await era.printAndWait(
              `${target_name}被${assi_name}那样侵犯、发出了模糊不清的的悲鸣………`,
            );
            await k1_com_kojo['com-22-6']();
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-22-7']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-22-8']();
        } else {
          await k1_com_kojo['com-22-9']();
        }
      }
      EraChara.get(target).cflag.set(323, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait(
            `${target_name}一边和${assi_name}相互接吻一边用小穴的最里面接受着小鸡鸡。`,
          );
          await k1_com_kojo['com-22-10'](dict);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait(
            `${target_name}一边和${assi_name}接吻一边被侵犯着。`,
          );
          await k1_com_kojo['com-22-11'](dict);
        } else {
          await era.printAndWait(
            `${target_name}被${assi_name}那样侵犯、发出了模糊不清的的悲鸣…………`,
          );
          await k1_com_kojo['com-22-12']();
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-22-13'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-22-14']();
        } else {
          await k1_com_kojo['com-22-15'](dict);
        }
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-22-16'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-22-17'](dict);
        } else {
          await k1_com_kojo['com-22-18'](dict);
        }
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-22-19']();
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-22-20']();
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-22-21']();
        EraChara.get(target).cflag.set(323, 2);
      }
      return 0;
    }
  }

  /** COM 23：背面座位 */
  async com_23(rand) {
    const { rand_n, target, target_name, assi_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(324) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-23-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-23-2'](dict);
        } else {
          await k1_com_kojo['com-23-3'](dict);
        }
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await era.printAndWait(
              `${target_name}被${assi_name}从后面高高的顶起而发出了声音。`,
            );
            await k1_com_kojo['com-23-4']();
            await era.printAndWait(
              `「主人啊…${assi_name}小姐会填满很多地方…看啊…请看啊${heart(1)}」`,
            );
            await k1_com_kojo['com-23-5'](dict);
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await era.printAndWait(
              `「啊…不行了…不要看…不要看啊主人…啊啊啊${heart(1)} 不、不要再欺负我了…${assi_name}………」`,
            );
            await era.printAndWait(
              `${target_name}被${assi_name}从后面这样抱着继续侵犯。`,
            );
            await era.printAndWait(
              `『给我好好的把腿张开吧』${assi_name}从后面轻轻的说出了命令而${target_name}服从了。`,
            );
            await k1_com_kojo['com-23-6']();
          } else {
            await era.printAndWait(
              `${target_name}被${assi_name}从后面顶到发出了痛苦的声音。`,
            );
            await k1_com_kojo['com-23-7']();
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-23-8'](dict);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-23-9'](dict);
        } else {
          await k1_com_kojo['com-23-10']();
        }
      }
      EraChara.get(target).cflag.set(324, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait(
            `${target_name}被${assi_name}从后面高高的顶起而发出了声音。`,
          );
          await k1_com_kojo['com-23-11']();
          await era.printAndWait(
            `「主人啊…${assi_name}小姐会填满很多地方…看啊…请看啊${heart(1)}」`,
          );
          await k1_com_kojo['com-23-12'](dict);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait(
            `「啊…不行了…不要看…不要看啊主人…啊啊啊${heart(1)} 不、不要再欺负我了…${assi_name}………」`,
          );
          await era.printAndWait(
            `${target_name}被${assi_name}从后面这样抱着继续侵犯。`,
          );
          await era.printAndWait(
            `『给我好好的把腿张开吧』${assi_name}从后面轻轻的说出了命令而${target_name}服从了。`,
          );
          await k1_com_kojo['com-23-13']();
        } else {
          await era.printAndWait(
            `${target_name}被${assi_name}从后面插进来、发出了好像很痛苦的声音。`,
          );
          await k1_com_kojo['com-23-14']();
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-23-15']();
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-23-16']();
        } else {
          await k1_com_kojo['com-23-17']();
        }
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-23-18']();
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-23-19']();
        } else {
          await k1_com_kojo['com-23-20'](dict);
        }
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-23-21']();
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-23-22']();
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-23-23']();
        EraChara.get(target).cflag.set(324, 2);
      }
      return 0;
    }
  }

  /** COM 26：正常位肛交 */
  async com_26(rand) {
    const { rand_n, target, target_name, assi_name, master_name } =
      bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(327) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-26-1']();
          await era.printAndWait(
            `${target_name}被${assi_name}侵犯着肛门、同时身体向后弯曲并发出娇吟。`,
          );
          await k1_com_kojo['com-26-2']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-26-3']();
          await era.printAndWait(
            `${target_name}被${assi_name}侵犯着肛门、同时身体向后弯曲并发出娇吟。`,
          );
          await k1_com_kojo['com-26-4']();
        } else {
          await k1_com_kojo['com-26-5']();
          await era.printAndWait(
            `${target_name}被${assi_name}侵犯着肛门同时发出悲鸣………`,
          );
        }
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-26-6']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-26-7']();
      } else {
        await k1_com_kojo['com-26-8']();
      }
      EraChara.get(target).cflag.set(327, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1
        ) {
          await k1_com_kojo['com-26-9'](dict);
          await era.printAndWait(
            `${target_name}沉溺于肛门被插得快乐、已经听不到${master_name}和${assi_name}的声音了吧………`,
          );
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-26-10']();
          await era.printAndWait(
            `${target_name}被${assi_name}侵犯着肛门、喉咙里传来阵阵娇吟。`,
          );
          await k1_com_kojo['com-26-11']();
        } else if (EraChara.get(target).talent.get(77) === 1) {
          await k1_com_kojo['com-26-12']();
          await era.printAndWait(
            `「脑袋里…一片空白了啊…啊嗯…求${assi_name}大人给我！更多的侵犯${heart(1)}」`,
          );
          await era.printAndWait(`${target_name}抱住${assi_name}哀求起来………`);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-26-13']();
          await era.printAndWait(
            `${target_name}被${assi_name}侵犯着肛门、喉咙里传来阵阵娇吟。`,
          );
          await k1_com_kojo['com-26-14']();
        } else {
          await k1_com_kojo['com-26-15']();
          await era.printAndWait(
            `${target_name}被${assi_name}侵犯着肛门同时发出悲鸣………`,
          );
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 8 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-26-16'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-26-17']();
        } else {
          await k1_com_kojo['com-26-18'](dict);
        }
        EraChara.get(target).cflag.set(327, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-26-19'](dict);
        } else {
          await k1_com_kojo['com-26-20']();
        }
        EraChara.get(target).cflag.set(327, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-26-21'](dict);
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-26-22'](dict);
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-26-23']();
        } else {
          await k1_com_kojo['com-26-24']();
        }
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-26-25']();
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-26-26']();
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-26-27']();
        EraChara.get(target).cflag.set(327, 2);
      }
      return 0;
    }
  }

  /** COM 27：背后位肛交 */
  async com_27(rand) {
    const { rand_n, target, target_name, assi_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(328) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-27-1']();
          await era.printAndWait(
            `${target_name}被${assi_name}从后面贯穿了肛门、经常能听到${target_name}发出的娇吟。`,
          );
          await k1_com_kojo['com-27-2'](dict);
          await era.printAndWait(
            `${assi_name}一边对${target_name}混乱凌乱的样子苦笑一边继续侵犯她的肛门………`,
          );
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-27-3']();
          await era.printAndWait(
            `${assi_name}抱着正在哭泣的${target_name}的腰兴奋不已的继续侵犯肛门不断的抽插。`,
          );
          await k1_com_kojo['com-27-4'](dict);
        } else {
          await era.printAndWait(
            `${target_name}被${assi_name}从背后摁住就这样侵犯着肛门………`,
          );
          await k1_com_kojo['com-27-5']();
        }
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-27-6']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-27-7'](dict);
      } else {
        await k1_com_kojo['com-27-8']();
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1
        ) {
          await k1_com_kojo['com-27-9']();
          await era.printAndWait(
            `${assi_name}有点愕然的表情看着${target_name}一副融化在肛门被艹的快乐中的表情继续从后面侵犯着。`,
          );
          await k1_com_kojo['com-27-10']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-27-11']();
          await era.printAndWait(
            `${target_name}被${assi_name}从后面贯穿了肛门、经常能听到${target_name}发出的娇吟。`,
          );
          await k1_com_kojo['com-27-12'](dict);
          await era.printAndWait(
            `${assi_name}一边对${target_name}混乱凌乱的样子苦笑一边继续侵犯她的肛门………`,
          );
        } else if (EraChara.get(target).talent.get(77) === 1) {
          await k1_com_kojo['com-27-13'](dict);
          await era.printAndWait(
            `${assi_name}饶有兴致的抓住${target_name}的腰不停的侵犯着肛门………`,
          );
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-27-14']();
          await era.printAndWait(
            `${assi_name}抱着正在哭泣的${target_name}的腰兴奋不已的继续侵犯肛门不断的抽插。`,
          );
          await k1_com_kojo['com-27-15'](dict);
        } else {
          await era.printAndWait(
            `${target_name}被${assi_name}从背后摁住就这样侵犯着肛门……`,
          );
          await k1_com_kojo['com-27-16']();
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 8 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-27-17'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-27-18'](dict);
        } else {
          await k1_com_kojo['com-27-19'](dict);
        }
        EraChara.get(target).cflag.set(328, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-27-20']();
        } else {
          await k1_com_kojo['com-27-21']();
        }
        EraChara.get(target).cflag.set(328, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-27-22']();
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-27-23'](dict);
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-27-24'](dict);
        } else {
          await k1_com_kojo['com-27-25']();
        }
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-27-26']();
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-27-27']();
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-27-28']();
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  /** COM 28：对面座位肛交 */
  async com_28(rand) {
    const { rand_n, target, target_name, assi_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(329) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-28-1']();
          await era.printAndWait(
            `${target_name}一边和${assi_name}舌头缠绕淫乱的深吻一边扭着腰贪图肛门的快感。`,
          );
          await k1_com_kojo['com-28-2']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait(
            `${target_name}一边被${assi_name}侵犯着肛门一边接吻。`,
          );
          await k1_com_kojo['com-28-3'](dict);
        } else {
          await k1_com_kojo['com-28-4']();
          await era.printAndWait(
            `${target_name}默不作声的让${assi_name}顶起了腰。`,
          );
          await k1_com_kojo['com-28-5'](dict);
        }
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-28-6']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-28-7'](dict);
      } else {
        await k1_com_kojo['com-28-8']();
      }
      EraChara.get(target).cflag.set(329, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1
        ) {
          await k1_com_kojo['com-28-9']();
          await era.printAndWait(
            `${target_name}抱住${assi_name}、贪图快乐一样激烈的扭着腰。`,
          );
          await k1_com_kojo['com-28-10']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-28-11']();
          await era.printAndWait(
            `${target_name}一边和${assi_name}舌头缠绕淫乱的深吻一边扭着腰贪图肛门的快感。`,
          );
          await k1_com_kojo['com-28-12']();
        } else if (EraChara.get(target).talent.get(77) === 1) {
          await k1_com_kojo['com-28-13']();
          await era.printAndWait(
            `${target_name}抱住${assi_name}、贪图快乐一样激烈的扭着腰………`,
          );
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait(
            `${target_name}一边被${assi_name}侵犯着肛门一边接吻。`,
          );
          await k1_com_kojo['com-28-14'](dict);
        } else {
          await k1_com_kojo['com-28-15']();
          await era.printAndWait(
            `${target_name}默不作声的让${assi_name}顶起了腰。`,
          );
          await k1_com_kojo['com-28-16'](dict);
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 8 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-28-17'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-28-18'](dict);
        } else {
          await k1_com_kojo['com-28-19'](dict);
        }
        EraChara.get(target).cflag.set(329, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-28-20'](dict);
        } else {
          await k1_com_kojo['com-28-21']();
        }
        EraChara.get(target).cflag.set(329, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-28-22']();
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-28-23'](dict);
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-28-24']();
        } else {
          await k1_com_kojo['com-28-25'](dict);
        }
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-28-26']();
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-28-27']();
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-28-28']();
        EraChara.get(target).cflag.set(329, 2);
      }
      return 0;
    }
  }

  /** COM 29：背面座位肛交 */
  async com_29(rand) {
    const { rand_n, target, target_name, assi_name, master_name } =
      bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(330) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait(
            `${target_name}像要炫耀给${master_name}看一样大张着双腿、被${assi_name}侵犯着肛门。`,
          );
          await k1_com_kojo['com-29-1']();
          await era.printAndWait(
            `${target_name}每次被${assi_name}顶到肛门的时候都会发出娇声、窥伺一样地凝视着${master_name}的反应………`,
          );
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-29-2'](dict);
        } else {
          await era.printAndWait(
            `${target_name}被${assi_name}从后面顶到肛门发出了痛苦的声音。`,
          );
          await k1_com_kojo['com-29-3']();
        }
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-29-4']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-29-5']();
      } else {
        await k1_com_kojo['com-29-6']();
      }
      EraChara.get(target).cflag.set(330, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1
        ) {
          await k1_com_kojo['com-29-7']();
          await era.printAndWait(
            `${target_name}被${assi_name}就这样继续侵犯同时发出下流的悲鸣。`,
          );
          await k1_com_kojo['com-29-8']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait(
            `${target_name}像要炫耀给${master_name}看一样大张着双腿、被${assi_name}侵犯着肛门。`,
          );
          await k1_com_kojo['com-29-9']();
          await era.printAndWait(
            `${target_name}每次被${assi_name}顶到肛门的时候都会发出娇声、窥伺一样地凝视着${master_name}的反应………`,
          );
        } else if (EraChara.get(target).talent.get(77) === 1) {
          await k1_com_kojo['com-29-10'](dict);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-29-11']();
          await era.printAndWait(
            `${target_name}一边害羞、一边张开双腿间的秘处把被${assi_name}侵犯着肛门炫耀给${master_name}看。`,
          );
          await k1_com_kojo['com-29-12']();
        } else {
          await era.printAndWait(
            `${target_name}被${assi_name}从后面顶到肛门发出了痛苦的声音。`,
          );
          await k1_com_kojo['com-29-13']();
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 8 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-29-14'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-29-15'](dict);
        } else {
          await k1_com_kojo['com-29-16'](dict);
        }
        EraChara.get(target).cflag.set(330, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-29-17'](dict);
        } else {
          await k1_com_kojo['com-29-18'](dict);
        }
        EraChara.get(target).cflag.set(330, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-29-19']();
        EraChara.get(target).cflag.set(330, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-29-20'](dict);
        EraChara.get(target).cflag.set(330, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-29-21'](dict);
        } else {
          await k1_com_kojo['com-29-22'](dict);
        }
        EraChara.get(target).cflag.set(330, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-29-23']();
        EraChara.get(target).cflag.set(330, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-29-24']();
        EraChara.get(target).cflag.set(330, 3);
      } else if (
        EraChara.get(target).cflag.get(330) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-29-25']();
        EraChara.get(target).cflag.set(330, 2);
      }
      return 0;
    }
  }

  /** COM 30：手淫 */
  async com_30(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(331) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-30-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-30-2'](dict);
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k1_com_kojo['com-30-3'](dict);
      } else {
        await k1_com_kojo['com-30-4']();
      }
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait(
            `${target_name}微笑着开始套弄${player_name}的龟头。`,
          );
          await k1_com_kojo['com-30-5']();
        } else {
          await k1_com_kojo['com-30-6'](dict);
        }
        EraChara.get(target).cflag.set(331, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-30-7']();
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-30-8'](dict);
        } else {
          await k1_com_kojo['com-30-9']();
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-30-10'](dict);
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-30-11']();
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-30-12']();
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { rand_n, target, target_name, assi_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait(
          `${assi_name}的小鸡鸡在${target_name}一副愉快的笑容中被含了进去………`,
        );
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-31-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-31-2'](dict);
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k1_com_kojo['com-31-3'](dict);
      } else {
        await k1_com_kojo['com-31-4']();
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait(
          `${assi_name}的小鸡鸡在${target_name}一副愉快的笑容中被含了进去。`,
        );
        await k1_com_kojo['com-31-5'](dict);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-31-6'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-31-7'](dict);
        } else {
          await k1_com_kojo['com-31-8'](dict);
        }
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-31-9'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-31-10'](dict);
        } else {
          await k1_com_kojo['com-31-11'](dict);
        }
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        k1_com_kojo['com-31-12']();
        await k1_com_kojo['com-31-13']();
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-31-14']();
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  /** COM 32：乳交 */
  async com_32(rand) {
    const { rand_n, target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(333) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-32-1']();
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k1_com_kojo['com-32-2']();
        }
        await k1_com_kojo['com-32-3']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-32-4']();
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k1_com_kojo['com-32-5'](dict);
        }
        await k1_com_kojo['com-32-6']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k1_com_kojo['com-32-7'](dict);
      } else {
        await k1_com_kojo['com-32-8']();
      }
      EraChara.get(target).cflag.set(333, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-32-9'](dict);
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k1_com_kojo['com-32-10'](dict);
          }
          await k1_com_kojo['com-32-11'](dict);
        } else {
          await k1_com_kojo['com-32-12'](dict);
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k1_com_kojo['com-32-13'](dict);
          }
          await k1_com_kojo['com-32-14']();
        }
        EraChara.get(target).cflag.set(333, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-32-15']();
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k1_com_kojo['com-32-16']();
        }
        await k1_com_kojo['com-32-17']();
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-32-18'](dict);
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k1_com_kojo['com-32-19']();
          }
          await k1_com_kojo['com-32-20']();
        } else {
          await k1_com_kojo['com-32-21'](dict);
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k1_com_kojo['com-32-22']();
          }
          await k1_com_kojo['com-32-23'](dict);
        }
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-32-24'](dict);
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-32-25']();
        EraChara.get(target).cflag.set(333, 2);
      }
      return 0;
    }
  }

  /** COM 33：股间性交 */
  async com_33(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(334) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-33-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-33-2']();
      } else {
        await k1_com_kojo['com-33-3']();
      }
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-33-4'](dict);
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-33-5']();
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-33-6']();
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-33-7']();
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-33-8']();
        EraChara.get(target).cflag.set(334, 2);
      }
      return 0;
    }
  }

  /** COM 34：骑乘位 */
  async com_34(rand) {
    const {
      rand_n,
      target,
      target_name,
      player_name,
      assi_name,
      master_name,
      sc,
    } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(335) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await era.printAndWait(
              `${master_name}命令${target_name}就这样跨坐在${assi_name}上面。`,
            );
            await era.printAndWait(
              `「唔呼呼、请多多指教${assi_name}小姐${heart(1)} 请细细品尝${sc()}的处女吧♪」${target_name}这样说道同时轻轻的眨了眨眼睛。`,
            );
            await era.printAndWait(
              `${assi_name}对这样的态度苦笑着、${target_name}的腰慢慢的向着小鸡鸡坐了下来。`,
            );
            await k1_com_kojo['com-34-1']();
          } else if (EraChara.get(target).talent.get(314) === 9) {
            await k1_com_kojo['com-34-2'](dict);
          } else {
            await k1_com_kojo['com-34-3'](dict);
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await era.printAndWait(
              `${master_name}命令${target_name}就这样跨坐在${assi_name}的腰上。`,
            );
            await k1_com_kojo['com-34-4']();
            await era.printAndWait(
              `${master_name}抓住${target_name}的腰立起来让${assi_name}的小鸡鸡强行插入。`,
            );
            await k1_com_kojo['com-34-5'](dict);
          } else if (EraChara.get(target).talent.get(314) === 9) {
            await k1_com_kojo['com-34-6'](dict);
          } else {
            await k1_com_kojo['com-34-7'](dict);
          }
        } else {
          if (era_flag.assi > 0 && era_flag.assiplay) {
            await era.printAndWait(
              `如${master_name}命令的那样${target_name}跨坐在了${assi_name}的腰上。`,
            );
            await k1_com_kojo['com-34-8']();
            await era.printAndWait(
              `${assi_name}嘲笑着抓住了${target_name}的腰、强行把小鸡鸡插进了小穴的最里面。`,
            );
            await k1_com_kojo['com-34-9']();
          } else {
            await k1_com_kojo['com-34-10']();
            await era.printAndWait(
              `${player_name}抓住${target_name}的腰强行把小鸡鸡插进了最里面。`,
            );
            await k1_com_kojo['com-34-11']();

            if (EraChara.get(target).talent.get(317) === 4) {
              await k1_com_kojo['com-34-12'](dict);
            }
          }
        }
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k1_com_kojo['com-34-13'](dict);
            await era.printAndWait(
              `${target_name}高兴的在${assi_name}的腰上扭动………`,
            );
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k1_com_kojo['com-34-14']();
            await era.printAndWait(
              `${target_name}横跨在${assi_name}上面一边犹豫不决的用小穴最里面接受了小鸡鸡。`,
            );
            await k1_com_kojo['com-34-15'](dict);
          } else {
            await era.printAndWait(
              `${master_name}命令${target_name}跨坐在${assi_name}的腰上。`,
            );
            await k1_com_kojo['com-34-16']();
            await era.printAndWait(
              `${target_name}羞耻的红着脸让${assi_name}的小鸡鸡插进了小穴的最里面………`,
            );
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-34-17']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-34-18']();
        } else {
          await k1_com_kojo['com-34-19']();
        }
      }
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-34-20'](dict);
          await era.printAndWait(
            `${target_name}高兴的在${assi_name}的腰上扭动………`,
          );
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-34-21']();
          await era.printAndWait(
            `${target_name}横跨在${assi_name}上面一边犹豫不决的用小穴最里面接受了小鸡鸡。`,
          );
          await k1_com_kojo['com-34-22'](dict);
        } else {
          await k1_com_kojo['com-34-23']();
          await era.printAndWait(
            `${target_name}羞耻的红着脸在${assi_name}的腰上上下的扭动………`,
          );
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await era.printAndWait(
            `${target_name}深深的叹息、淫荡的脸向着${player_name}。`,
          );
          await k1_com_kojo['com-34-24'](dict);
        } else if (rand_n(3) === 0) {
          await k1_com_kojo['com-34-25'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-34-26']();
          await era.printAndWait(
            `${target_name}配合着${player_name}小鸡鸡的撞击发出淫靡的呻吟………`,
          );
        } else {
          await k1_com_kojo['com-34-27'](dict);
        }
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k1_com_kojo['com-34-28'](dict);
        } else if (rand_n(3) === 0) {
          await k1_com_kojo['com-34-29'](dict);
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-34-30'](dict);
        } else {
          await k1_com_kojo['com-34-31']();
        }
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k1_com_kojo['com-34-32']();
        } else if (rand_n(3) === 0) {
          await k1_com_kojo['com-34-33']();
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-34-34']();
          await era.printAndWait(
            `${player_name}指出了是${target_name}自己动的………`,
          );
          await k1_com_kojo['com-34-35'](dict);
        } else {
          await k1_com_kojo['com-34-36']();
        }
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-34-37']();
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-34-38']();
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  /** COM 35：全身擦洗 */
  async com_35(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(336) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k1_com_kojo['com-35-1']();
      } else {
        await k1_com_kojo['com-35-2'](dict);
      }
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-35-3']();
        EraChara.get(target).cflag.set(336, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-35-4']();
        EraChara.get(target).cflag.set(336, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-35-5']();
        EraChara.get(target).cflag.set(336, 3);
      } else if (
        EraChara.get(target).cflag.get(336) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-35-6']();
        EraChara.get(target).cflag.set(336, 2);
      }
      return 0;
    }
  }

  /** COM 36：骑乘位肛交 */
  async com_36(rand) {
    const { rand_n, target, target_name, assi_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(337) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-36-1']();
          await era.printAndWait(
            `${target_name}跨坐在${assi_name}上面、笨拙的扭着腰。`,
          );
          await k1_com_kojo['com-36-2'](dict);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-36-3']();
          await era.printAndWait(
            `${target_name}被${assi_name}侵犯着肛门、撞到的时候发出甜美的声音。`,
          );
          await k1_com_kojo['com-36-4'](dict);
        } else {
          await k1_com_kojo['com-36-5']();
          await era.printAndWait(
            `${target_name}被${assi_name}顶到肛门的时候发出了悲鸣………`,
          );
        }
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-36-6']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-36-7'](dict);
      } else {
        await k1_com_kojo['com-36-8']();
      }
      EraChara.get(target).cflag.set(337, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1
        ) {
          await k1_com_kojo['com-36-9'](dict);
          await era.printAndWait(
            `${target_name}发出了格外高的声音、在${assi_name}的腰上淫乱的舞蹈。`,
          );
          await k1_com_kojo['com-36-10']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-36-11']();
          await era.printAndWait(
            `${target_name}跨坐在${assi_name}上、把小鸡鸡整根吞下了。`,
          );
          await k1_com_kojo['com-36-12'](dict);
        } else if (EraChara.get(target).talent.get(77) === 1) {
          await k1_com_kojo['com-36-13']();
          await era.printAndWait(
            `${target_name}感动至极的样子全身颤抖、开始在${assi_name}上面扭腰。`,
          );
          await k1_com_kojo['com-36-14']();
          await era.printAndWait(
            `${target_name}发出那样的娇声被${assi_name}用腰顶的提高了声音………`,
          );
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-36-15']();
          await era.printAndWait(
            `${target_name}被${assi_name}侵犯着肛门、每次被顶都会发出甜美的呻吟。`,
          );
          await k1_com_kojo['com-36-16'](dict);
        } else {
          await k1_com_kojo['com-36-17']();
          await era.printAndWait(
            `${target_name}被${assi_name}顶到肛门的时候发出了悲鸣………`,
          );
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k1_com_kojo['com-36-18']();
        } else if (rand_n(2) === 0) {
          await k1_com_kojo['com-36-19'](dict);
        } else {
          await k1_com_kojo['com-36-20'](dict);
        }
        EraChara.get(target).cflag.set(337, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-36-21'](dict);
        } else {
          await k1_com_kojo['com-36-22']();
        }
        EraChara.get(target).cflag.set(337, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-36-23']();
        EraChara.get(target).cflag.set(337, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-36-24'](dict);
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k1_com_kojo['com-36-25'](dict);
        } else {
          await k1_com_kojo['com-36-26'](dict);
        }
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-36-27']();
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-36-28']();
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-36-29']();
        EraChara.get(target).cflag.set(337, 2);
      }
      return 0;
    }
  }

  /** COM 37：肛门侍奉 */
  async com_37(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(338) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_com_kojo['com-37-1']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k1_com_kojo['com-37-2'](dict);
      } else {
        await k1_com_kojo['com-37-3'](dict);
      }
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_com_kojo['com-37-4']();
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-37-5']();
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        k1_com_kojo['com-37-6'](dict);
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-37-7']();
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-37-8']();
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(341) === 0) {
      await k1_com_kojo['com-40-1']();
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-40-2'](dict);
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-40-3']();
        await era.printAndWait(
          `${target_name}左右扭动着红肿的屁股诱惑着${player_name}………`,
        );
        EraChara.get(target).cflag.set(341, 4);
        return 0;
      } else if (
        EraChara.get(target).mark.get(0) === 3 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-40-4']();
        EraChara.get(target).cflag.set(341, 3);
        return 0;
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 &&
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-40-5']();
        EraChara.get(target).cflag.set(341, 2);
      }
      return 0;
    }
  }

  /** COM 41：鞭 */
  async com_41(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(342) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_com_kojo['com-41-1']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-41-2']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-41-3']();
      } else {
        await k1_com_kojo['com-41-4'](dict);
      }
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_com_kojo['com-41-5'](dict);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-41-6'](dict);
        EraChara.get(target).cflag.set(342, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-41-7'](dict);
        EraChara.get(target).cflag.set(342, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-41-8']();
        EraChara.get(target).cflag.set(342, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-41-9']();
        EraChara.get(target).cflag.set(342, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-41-10']();
        EraChara.get(target).cflag.set(342, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-41-11']();
        EraChara.get(target).cflag.set(342, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-41-12']();
        EraChara.get(target).cflag.set(342, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-41-13']();
        EraChara.get(target).cflag.set(342, 2);
      }
      return 0;
    }
  }

  /** COM 42：针 */
  async com_42(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(343) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-42-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-42-2']();
      } else {
        await k1_com_kojo['com-42-3']();
      }
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-42-4'](dict);
        EraChara.get(target).cflag.set(343, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-42-5'](dict);
        EraChara.get(target).cflag.set(343, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-42-6']();
        EraChara.get(target).cflag.set(343, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-42-7']();
        EraChara.get(target).cflag.set(343, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-42-8']();
        EraChara.get(target).cflag.set(343, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-42-9']();
        EraChara.get(target).cflag.set(343, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-42-10']();
        EraChara.get(target).cflag.set(343, 3);
      } else if (
        EraChara.get(target).cflag.get(343) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-42-11']();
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
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-43-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-43-2']();
        } else {
          await k1_com_kojo['com-43-3']();
        }
        EraChara.get(target).cflag.set(344, 1);
        return 0;
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-43-4']();
          EraChara.get(target).cflag.set(344, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-43-5']();
          EraChara.get(target).cflag.set(344, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-43-6']();
          EraChara.get(target).cflag.set(344, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-43-7']();
          EraChara.get(target).cflag.set(344, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-43-8']();
          EraChara.get(target).cflag.set(344, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-43-9']();
          EraChara.get(target).cflag.set(344, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-43-10']();
          EraChara.get(target).cflag.set(344, 3);
        } else if (
          EraChara.get(target).cflag.get(344) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k1_com_kojo['com-43-11']();
          EraChara.get(target).cflag.set(344, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(43) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(380) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-43-12']();
        EraChara.get(target).cflag.set(380, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(380) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-43-13']();
        EraChara.get(target).cflag.set(380, 2);
      } else if (
        EraChara.get(target).cflag.get(380) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-43-14']();
        EraChara.get(target).cflag.set(380, 1);
      }
      return 0;
    }
  }

  /** COM 44：绳子 */
  async com_44(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(44)) {
      if (EraChara.get(target).cflag.get(345) === 0) {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-44-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-44-2']();
        } else {
          await k1_com_kojo['com-44-3'](dict);
        }
        EraChara.get(target).cflag.set(345, 1);
        return 0;
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-44-4'](dict);
          EraChara.get(target).cflag.set(345, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-44-5'](dict);
          EraChara.get(target).cflag.set(345, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-44-6']();
          EraChara.get(target).cflag.set(345, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-44-7']();
          EraChara.get(target).cflag.set(345, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-44-8']();
          EraChara.get(target).cflag.set(345, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-44-9'](dict);
          EraChara.get(target).cflag.set(345, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-44-10']();
          EraChara.get(target).cflag.set(345, 3);
        } else if (
          EraChara.get(target).cflag.get(345) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k1_com_kojo['com-44-11']();
          EraChara.get(target).cflag.set(345, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(44) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(385) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-44-12']();
        EraChara.get(target).cflag.set(385, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-44-13']();
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-44-14']();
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
          await k1_com_kojo['com-45-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-45-2']();
        } else {
          await k1_com_kojo['com-45-3']();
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
          await k1_com_kojo['com-45-4']();
          EraChara.get(target).cflag.set(346, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-45-5']();
          EraChara.get(target).cflag.set(346, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-45-6']();
          EraChara.get(target).cflag.set(346, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-45-7']();
          EraChara.get(target).cflag.set(346, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-45-8']();
          EraChara.get(target).cflag.set(346, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-45-9']();
          EraChara.get(target).cflag.set(346, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-45-10']();
          EraChara.get(target).cflag.set(346, 3);
        } else if (
          EraChara.get(target).cflag.get(346) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k1_com_kojo['com-45-11']();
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
        await k1_com_kojo['com-45-12']();
        EraChara.get(target).cflag.set(386, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-45-13']();
        EraChara.get(target).cflag.set(386, 2);
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-45-14']();
        EraChara.get(target).cflag.set(386, 1);
      }
      return 0;
    }
  }

  /** COM 46：灌肠+肛塞 */
  async com_46(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(46)) {
      if (EraChara.get(target).cflag.get(347) === 0) {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k1_com_kojo['com-46-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k1_com_kojo['com-46-2']();
        } else {
          await k1_com_kojo['com-46-3']();
        }
        EraChara.get(target).cflag.set(347, 1);
        return 0;
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.print('');
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-46-4']();
          await era.printAndWait(
            `${target_name}翘起屁股想要被${player_name}注入更多的灌肠液………`,
          );
          EraChara.get(target).cflag.set(347, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-46-5'](dict);
          EraChara.get(target).cflag.set(347, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-46-6']();
          EraChara.get(target).cflag.set(347, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-46-7']();
          EraChara.get(target).cflag.set(347, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k1_com_kojo['com-46-8']();
          EraChara.get(target).cflag.set(347, 3);
        } else if (
          EraChara.get(target).cflag.get(347) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k1_com_kojo['com-46-9']();
          EraChara.get(target).cflag.set(347, 2);
        }
        return 0;
      }
    }
  }

  /** COM 55：放置ＰＬＡＹ */
  async com_55(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(356) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_com_kojo['com-55-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-55-2'](dict);
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-55-3'](dict);
      } else {
        await k1_com_kojo['com-55-4'](dict);
      }
      await era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k1_com_kojo['com-55-5'](dict);
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k1_com_kojo['com-55-6'](dict);
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k1_com_kojo['com-55-7'](dict);
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k1_com_kojo['com-55-8'](dict);
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k1_com_kojo['com-55-9'](dict);
      }

      if (EraChara.get(target).tequip.get(16)) {
        k1_com_kojo['com-55-10'](dict);
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k1_com_kojo['com-55-11'](dict);
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k1_com_kojo['com-55-12'](dict);
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k1_com_kojo['com-55-13'](dict);
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k1_com_kojo['com-55-14'](dict);
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k1_com_kojo['com-55-15'](dict);
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k1_com_kojo['com-55-16'](dict);
      }
      EraChara.get(target).cflag.set(356, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_com_kojo['com-55-17'](dict);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-55-18'](dict);
        EraChara.get(target).cflag.set(356, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-55-19'](dict);
        EraChara.get(target).cflag.set(356, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-55-20'](dict);
        EraChara.get(target).cflag.set(356, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-55-21'](dict);
        EraChara.get(target).cflag.set(356, 3);
      } else if (
        EraChara.get(target).cflag.get(356) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-55-22'](dict);
        EraChara.get(target).cflag.set(356, 2);
      }
      await era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k1_com_kojo['com-55-23'](dict);
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k1_com_kojo['com-55-24'](dict);
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k1_com_kojo['com-55-25'](dict);
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k1_com_kojo['com-55-26'](dict);
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k1_com_kojo['com-55-27'](dict);
      }

      if (EraChara.get(target).tequip.get(16)) {
        k1_com_kojo['com-55-28'](dict);
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k1_com_kojo['com-55-29'](dict);
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k1_com_kojo['com-55-30'](dict);
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k1_com_kojo['com-55-31'](dict);
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k1_com_kojo['com-55-32'](dict);
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k1_com_kojo['com-55-33'](dict);
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k1_com_kojo['com-55-34'](dict);
      }
      return 0;
    }
  }

  /** COM 56：交谈 */
  async com_56(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(357) === 0) {
      if (EraChara.get(target).tequip.get(53) === 1) {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.printAndWait('');
        } else {
          k1_com_kojo['com-56-1'](dict);
          if (
            rand_n(3) === 0 &&
            (EraChara.get(target).talent.get(89) ||
              EraChara.get(target).abl.get(17) >= 5)
          ) {
            // 同一行输出：无后缀 PRINTFORM + SIF 的 PRINTFORM
            // + 收行的 PRINTFORML（#622）。SIF 条件提到语句外当条件、文本留在语句里
            const masturbation = EraChara.get(target).abl.get(31) >= 3;
            await era.print(
              `于是${target_name}将自己的本名、至今为止的性体验` +
                (masturbation ? `以及自慰时意淫的内容` : '') +
                `津津有味的说了起来……`,
            );
            k1_com_kojo['com-56-2'](dict);
            era_tflag.set(32, era_tflag.get(32) | 2);
          } else if (EraChara.get(target).talent.get(76) === 1) {
            k1_com_kojo['com-56-3'](dict);
            await k1_com_kojo['com-56-4'](dict);
            era_tflag.set(32, era_tflag.get(32) | 2);
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k1_com_kojo['com-56-5'](dict);
            era_tflag.set(32, era_tflag.get(32) | 2);
          } else if (
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(76) ||
              EraChara.get(target).abl.get(11) >= 5)
          ) {
            k1_com_kojo['com-56-6'](dict);
            era_tflag.set(32, era_tflag.get(32) | 2);
          } else if (
            EraChara.get(target).abl.get(10) >= 3 ||
            EraChara.get(target).abl.get(11) >= 4 ||
            EraChara.get(target).abl.get(17) >= 2
          ) {
            k1_com_kojo['com-56-7'](dict);
            era_tflag.set(32, era_tflag.get(32) | 2);
          } else {
            await k1_com_kojo['com-56-8'](dict);
          }
        }
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.printAndWait('');
        } else {
          // 无后缀 PRINTFORM 前缀（%SAVESTR:PLAYER%），与 IF 链首支的收行
          // 同属一行（#622）。各支自带收行，前缀在分支外取值；首支那句把整行写在
          // 一起（拼接基准的槽位序要含 %SAVESTR:PLAYER%）
          const chat_prefix = `一边与${player_name}`;
          // 快感装备（11/13/14/15/16/17 任一）→「快乐的」、痛苦装备（44/49）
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
            await era.print(
              `一边与${player_name}说着情话、${target_name}一边扭动着腰。`,
            );
          } else if (
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(76) ||
              EraChara.get(target).abl.get(11) >= 5) &&
            era_tflag.get(60)
          ) {
            await era.print(
              chat_prefix + `喊着下流的话、${target_name}一边扭动着腰。`,
            );
          } else if (
            (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
              EraChara.get(target).abl.get(10) >= 5 ||
              EraChara.get(target).talent.get(85) ||
              EraChara.get(target).talent.get(76)) &&
            EraChara.get(target).param.get(5) >= PALAMLV[4]
          ) {
            // 同一行输出：无后缀 PRINTFORM + IF/ELSEIF 的
            // PRINT（互斥两支）+ 收行的 PRINTFORML（#622）
            await era.print(
              chat_prefix +
                `聊天、${target_name}一边发出着` +
                (equip_pleasure ? `快乐的` : equip_pain ? `痛苦的` : '') +
                `声音、一边拼命地回应着${player_name}。`,
            );
          } else if (EraChara.get(target).talent.get(76) === 1) {
            await era.print(
              chat_prefix +
                `在与${player_name}对话着的同时、${target_name}献媚般的依偎了过来。`,
            );
            await k1_com_kojo['com-56-9']();
          } else if (
            EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5
          ) {
            await era.print(
              chat_prefix +
                `${target_name}在很融洽的气氛中与${player_name}说着话。`,
            );
            await k1_com_kojo['com-56-10']();
          } else if (
            EraChara.get(target).param.get(4) >= PALAMLV[2] ||
            EraChara.get(target).abl.get(10) >= 3
          ) {
            await era.print(
              chat_prefix + `${target_name}唯唯诺诺的回应着${player_name}。`,
            );
            await k1_com_kojo['com-56-11']();
          } else {
            await era.print(
              chat_prefix + `${target_name}只是认真的听着${player_name}说话…`,
            );
          }
        }
      }
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53) === 1) {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.printAndWait('');
        } else {
          k1_com_kojo['com-56-12'](dict);
          if (
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(85) ||
              EraChara.get(target).abl.get(10) >= 5) &&
            era_tflag.get(60)
          ) {
            k1_com_kojo['com-56-13'](dict);
            era_tflag.set(32, era_tflag.get(32) | 2);
          } else if (
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(76) ||
              EraChara.get(target).abl.get(11) >= 5) &&
            era_tflag.get(60)
          ) {
            k1_com_kojo['com-56-14'](dict);
            era_tflag.set(32, era_tflag.get(32) | 2);
          } else if (
            rand_n(3) === 0 &&
            (EraChara.get(target).talent.get(89) ||
              EraChara.get(target).abl.get(17) >= 5)
          ) {
            // 与上一段同型（#622）
            const masturbation = EraChara.get(target).abl.get(31) >= 3;
            await era.print(
              `于是${target_name}将自己的本名、至今为止的性体验` +
                (masturbation ? `以及自慰时意淫的内容` : '') +
                `津津有味的说了起来……`,
            );
            k1_com_kojo['com-56-15'](dict);
            era_tflag.set(32, era_tflag.get(32) | 2);
          } else if (EraChara.get(target).talent.get(76) === 1) {
            k1_com_kojo['com-56-16'](dict);
            await k1_com_kojo['com-56-17'](dict);
            era_tflag.set(32, era_tflag.get(32) | 2);
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k1_com_kojo['com-56-18'](dict);
            era_tflag.set(32, era_tflag.get(32) | 2);
          } else if (
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(76) ||
              EraChara.get(target).abl.get(11) >= 5)
          ) {
            k1_com_kojo['com-56-19'](dict);
            era_tflag.set(32, era_tflag.get(32) | 2);
          } else if (
            EraChara.get(target).abl.get(10) >= 3 ||
            EraChara.get(target).abl.get(11) >= 4 ||
            EraChara.get(target).abl.get(17) >= 2
          ) {
            k1_com_kojo['com-56-20'](dict);
            era_tflag.set(32, era_tflag.get(32) | 2);
          } else {
            await k1_com_kojo['com-56-21'](dict);
          }
        }
      } else {
        if (era_flag.assi > 0 && era_flag.assiplay) {
          await era.printAndWait('');
        } else {
          // 与上一段同型（#622）：无后缀 PRINTFORM 前缀与 IF 链首支
          // 的收行同属一行，各支自带收行、前缀在分支外取值
          const chat_prefix = `${player_name}让`;
          // 快感装备（11/13/14/15/16/17 任一）→「快乐的」、痛苦装备（44/49）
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
            await era.print(
              `${player_name}让${target_name}一边扭动着腰一边与${player_name}说着情话。`,
            );
          } else if (
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(76) ||
              EraChara.get(target).abl.get(11) >= 5) &&
            era_tflag.get(60)
          ) {
            await era.print(
              chat_prefix +
                `${target_name}一边扭动着腰一边与${player_name}喊着下流的话。`,
            );
          } else if (
            (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
              EraChara.get(target).abl.get(10) >= 5 ||
              EraChara.get(target).talent.get(85) ||
              EraChara.get(target).talent.get(76)) &&
            EraChara.get(target).param.get(5) >= PALAMLV[4]
          ) {
            // 同一行输出（#622）
            await era.print(
              chat_prefix +
                `${target_name}一边发出着` +
                (equip_pleasure ? `快乐的` : equip_pain ? `痛苦的` : '') +
                `声音、一边拼命地回应着${player_name}。`,
            );
          } else if (EraChara.get(target).talent.get(76) === 1) {
            await era.print(
              chat_prefix +
                `在与${player_name}对话着的同时、${target_name}献媚般的依偎了过来。`,
            );
            await k1_com_kojo['com-56-22']();
          } else if (
            EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5
          ) {
            await era.print(
              chat_prefix +
                `${target_name}在很融洽的气氛中与${player_name}说着话。`,
            );
            await k1_com_kojo['com-56-23']();
          } else if (
            EraChara.get(target).param.get(4) >= PALAMLV[2] ||
            EraChara.get(target).abl.get(10) >= 3
          ) {
            await era.print(
              chat_prefix + `${target_name}唯唯诺诺的回应着${player_name}。`,
            );
            await k1_com_kojo['com-56-24']();
          } else {
            await era.print(
              chat_prefix + `${target_name}只是认真的听着${player_name}说话…`,
            );
          }
        }
      }
      return 0;
    }
  }

  /** COM 69：六九式 */
  async com_69(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(364) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-69-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k1_com_kojo['com-69-2'](dict);
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait(
          `${target_name}和${player_name}用嘴贪婪的吻着彼此的股间。${target_name}在秘裂的快感下发出娇吟。`,
        );
        await k1_com_kojo['com-69-3']();
      } else {
        await era.printAndWait(
          `${target_name}和${player_name}用嘴贪婪的吻着彼此的股间。${target_name}一边忍受着秘裂传来的快感一边扭着屁股。`,
        );
        await k1_com_kojo['com-69-4']();
      }
      EraChara.get(target).cflag.set(364, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-69-5'](dict);
        EraChara.get(target).cflag.set(364, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-69-6'](dict);
        EraChara.get(target).cflag.set(364, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(364) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}和${player_name}用嘴贪婪的吻着彼此的股间。${target_name}在秘裂的快感下发出娇吟。`,
        );
        await k1_com_kojo['com-69-7']();
        EraChara.get(target).cflag.set(364, 3);
      } else if (
        EraChara.get(target).cflag.get(364) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait(
          `${target_name}和${player_name}用嘴贪婪的吻着彼此的股间。${target_name}一边忍受着秘裂传来的快感一边扭着屁股。`,
        );
        await k1_com_kojo['com-69-8']();
        EraChara.get(target).cflag.set(364, 2);
      }
      return 0;
    }
  }

  /** COM 80：强制口交 */
  async com_80(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(381) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k1_com_kojo['com-80-1']();
        await era.printAndWait(
          `${target_name}用喉咙的最里面接受了${player_name}的小鸡鸡………`,
        );
      } else {
        await k1_com_kojo['com-80-2']();
        await era.printAndWait(
          `${target_name}忍耐着每次被${player_name}插进喉咙的最里面都像快要窒息了一样的感觉………`,
        );
      }
      EraChara.get(target).cflag.set(381, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(381) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-80-3']();
        await era.printAndWait(
          `${target_name}被激烈的侵犯${player_name}喉咙的最里面的同时也感到了快感。`,
        );
        await k1_com_kojo['com-80-4'](dict);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(381) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-80-5']();
        await era.printAndWait(
          `${target_name}被${player_name}的小鸡鸡侵犯着喉咙的最里面的时候发出了喜悦的声音………`,
        );
        EraChara.get(target).cflag.set(381, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(381) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-80-6']();
        await era.printAndWait(
          `${target_name}一边被${player_name}侵犯着喉咙的最里面一边熟练的牙齿离开小鸡鸡用舌头那样缠绕着舔了起来………`,
        );
        EraChara.get(target).cflag.set(381, 3);
      } else if (
        EraChara.get(target).cflag.get(381) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k1_com_kojo['com-80-7']();
        await era.printAndWait(
          `${target_name}用喉咙的最里面接受了${player_name}的小鸡鸡………`,
        );
        EraChara.get(target).cflag.set(381, 2);
      }
      return 0;
    }
  }

  /** COM 87：穿环 */
  async com_87(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    const P = piercing_state.p;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(348) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).cflag.get(7) & P) {
          await k1_com_kojo['com-87-1'](dict);

          if (P === 1) {
            await k1_com_kojo['com-87-2'](dict);
          } else if (P === 2) {
            await k1_com_kojo['com-87-3'](dict);
          } else if (P === 4) {
            await k1_com_kojo['com-87-4'](dict);
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k1_com_kojo['com-87-5'](dict);
            } else {
              await k1_com_kojo['com-87-6'](dict);
            }
          } else await k1_com_kojo['com-87-7']({ ...dict, p: P });
        } else {
          await k1_com_kojo['com-87-8'](dict);
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).cflag.get(7) & P) {
          await k1_com_kojo['com-87-9'](dict);

          if (P === 1) {
            await k1_com_kojo['com-87-10'](dict);
          } else if (P === 2) {
            await k1_com_kojo['com-87-11'](dict);
          } else if (P === 4) {
            await k1_com_kojo['com-87-12'](dict);
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k1_com_kojo['com-87-13'](dict);
            } else {
              await k1_com_kojo['com-87-14'](dict);
            }
          } else if (P === 16) {
            await k1_com_kojo['com-87-15']();
            await era.printAndWait(
              `${target_name}伸出穿了环的舌头诱惑着${player_name}………`,
            );
          } else await k1_com_kojo['com-87-16']({ ...dict, p: P });
        } else {
          await k1_com_kojo['com-87-17'](dict);
        }
      } else {
        if (EraChara.get(target).cflag.get(7) & P) {
          await k1_com_kojo['com-87-18'](dict);

          if (P === 1) {
            await k1_com_kojo['com-87-19'](dict);
          } else if (P === 2) {
            await k1_com_kojo['com-87-20'](dict);
          } else if (P === 4) {
            await k1_com_kojo['com-87-21'](dict);
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k1_com_kojo['com-87-22'](dict);
            } else {
              await k1_com_kojo['com-87-23'](dict);
            }
          } else await k1_com_kojo['com-87-24']({ ...dict, p: P });
        } else {
          await k1_com_kojo['com-87-25'](dict);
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
            await k1_com_kojo['com-87-26'](dict);
          } else if (P === 2) {
            await k1_com_kojo['com-87-27'](dict);
          } else if (P === 4) {
            await k1_com_kojo['com-87-28'](dict);
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k1_com_kojo['com-87-29'](dict);
            } else {
              await k1_com_kojo['com-87-30'](dict);
            }
          } else await k1_com_kojo['com-87-31']({ ...dict, p: P });
        } else {
          await k1_com_kojo['com-87-32'](dict);
        }
        EraChara.get(target).cflag.set(348, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await k1_com_kojo['com-87-33'](dict);
          } else if (P === 2) {
            await k1_com_kojo['com-87-34'](dict);
          } else if (P === 4) {
            await k1_com_kojo['com-87-35'](dict);
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k1_com_kojo['com-87-36'](dict);
            } else {
              await k1_com_kojo['com-87-37'](dict);
            }
          } else if (P === 16) {
            await k1_com_kojo['com-87-38']();
            await era.printAndWait(
              `${target_name}伸出穿了环的舌头诱惑着${player_name}………`,
            );
          } else await k1_com_kojo['com-87-39']({ ...dict, p: P });
        } else {
          await k1_com_kojo['com-87-40'](dict);
        }
        EraChara.get(target).cflag.set(348, 3);
      } else if (
        EraChara.get(target).cflag.get(348) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await k1_com_kojo['com-87-41'](dict);
          } else if (P === 2) {
            await k1_com_kojo['com-87-42'](dict);
          } else if (P === 4) {
            await k1_com_kojo['com-87-43'](dict);
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k1_com_kojo['com-87-44'](dict);
            } else {
              await k1_com_kojo['com-87-45'](dict);
            }
          } else await k1_com_kojo['com-87-46']({ ...dict, p: P });
        } else {
          await k1_com_kojo['com-87-47'](dict);
        }
        EraChara.get(target).cflag.set(348, 2);
      }
    }
    return 0;
  }

  /** COM 123：乳夹口交 */
  async com_123(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(360) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_com_kojo['com-123-1']();
        await era.printAndWait(
          `${target_name}用两个乳房夹住${player_name}的小鸡鸡不断的刺激………`,
        );
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait(
          `${target_name}用两个乳房夹住${player_name}的小鸡鸡、精心的吸吮着从乳沟里露出来的龟头。`,
        );
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k1_com_kojo['com-123-2']();
        }
        await k1_com_kojo['com-123-3']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(
          `${target_name}用两个乳房夹住${player_name}的小鸡鸡、温柔的吻着从乳沟里露出来的龟头。`,
        );
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k1_com_kojo['com-123-4']();
        }
        await k1_com_kojo['com-123-5']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait(
          `${target_name}用两个乳房夹住${player_name}的小鸡鸡、伸出舌头舔着从乳沟里露出来的龟头。`,
        );
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k1_com_kojo['com-123-6'](dict);
        }
        await k1_com_kojo['com-123-7']();
      } else {
        await era.printAndWait(
          `${target_name}用两个乳房夹住${player_name}的小鸡鸡、吻了从乳沟里露出来的龟头。`,
        );
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k1_com_kojo['com-123-8'](dict);
        }
        await k1_com_kojo['com-123-9']();
      }
      EraChara.get(target).cflag.set(360, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k1_com_kojo['com-123-10']();
        await era.printAndWait(
          `${target_name}用两个乳房夹住${player_name}的小鸡鸡不断的刺激………`,
        );
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}用两个乳房夹住${player_name}的小鸡鸡、精心的吸吮着从乳沟里露出来的龟头。`,
        );
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k1_com_kojo['com-123-11']();
        }
        await k1_com_kojo['com-123-12']();
        EraChara.get(target).cflag.set(360, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}用两个乳房夹住${player_name}的小鸡鸡、温柔的吻着从乳沟里露出来的龟头。`,
        );
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k1_com_kojo['com-123-13']();
        }
        await k1_com_kojo['com-123-14']();
        EraChara.get(target).cflag.set(360, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(360) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}用两个乳房夹住${player_name}的小鸡鸡、伸出舌头舔着从乳沟里露出来的龟头。`,
        );
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k1_com_kojo['com-123-15'](dict);
        }
        await k1_com_kojo['com-123-16']();
        EraChara.get(target).cflag.set(360, 3);
      } else if (
        EraChara.get(target).cflag.get(360) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait(
          `${target_name}用两个乳房夹住${player_name}的小鸡鸡、吻了从乳沟里露出来的龟头。`,
        );
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k1_com_kojo['com-123-17'](dict);
        }
        await k1_com_kojo['com-123-18']();
        EraChara.get(target).cflag.set(360, 2);
      }
      return 0;
    }
  }

  /** COM 124：深喉 */
  async com_124(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(365) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait(
          `${target_name}把${player_name}的小鸡鸡吸进了喉咙的最里面、用双唇夹紧了根部。`,
        );
        await k1_com_kojo['com-124-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(
          `${target_name}把${player_name}的小鸡鸡吸进了喉咙的最里面、舌头开始紧贴着动了起来。`,
        );
        await k1_com_kojo['com-124-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait(
          `${target_name}把${player_name}的小鸡鸡勉强吸进了喉咙的最里面、一边快要窒息了一边开始了口腔侍奉。`,
        );
        await k1_com_kojo['com-124-3']();
      } else {
        await era.printAndWait(
          `${target_name}把${player_name}的小鸡鸡勉强吸进了喉咙的最里面、一边快要窒息了一边开始了口腔侍奉。`,
        );
        await k1_com_kojo['com-124-4']();
      }
      EraChara.get(target).cflag.set(365, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}把${player_name}的小鸡鸡吸进了喉咙的最里面、用双唇夹紧了根部。`,
        );
        await k1_com_kojo['com-124-5'](dict);
        EraChara.get(target).cflag.set(365, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}把${player_name}的小鸡鸡吸进了喉咙的最里面、舌头开始紧贴着动了起来。`,
        );
        await k1_com_kojo['com-124-6']();
        EraChara.get(target).cflag.set(365, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}把${player_name}的小鸡鸡勉强吸进了喉咙的最里面、一边快要窒息了一边开始了口腔侍奉。`,
        );
        await k1_com_kojo['com-124-7']();
        EraChara.get(target).cflag.set(365, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait(
          `${target_name}把${player_name}的小鸡鸡勉强吸进了喉咙的最里面、一边快要窒息了一边开始了口腔侍奉。`,
        );
        await k1_com_kojo['com-124-8']();
        EraChara.get(target).cflag.set(365, 2);
      }
      return 0;
    }
  }

  /** COM 125：口交时自慰 */
  async com_125(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(361) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait(
          `${target_name}一边紧紧的揪住${player_name}的小鸡鸡一边开始了自慰。`,
        );
        await k1_com_kojo['com-125-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(
          `${target_name}被${player_name}命令乖乖的伸出手指到秘裂处、一边自慰一边开始侍奉小鸡鸡。`,
        );
        await k1_com_kojo['com-125-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait(
          `${target_name}被${player_name}命令就这样一边口交一边开始自慰。`,
        );
        await k1_com_kojo['com-125-3']();
      } else {
        await era.printAndWait(
          `${target_name}被${player_name}多次命令、有些犹豫的嘴里含着小鸡鸡开始了自慰。`,
        );
        await k1_com_kojo['com-125-4']();
      }
      EraChara.get(target).cflag.set(361, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}一边紧紧的揪住${player_name}的小鸡鸡一边开始了自慰。`,
        );
        await k1_com_kojo['com-125-5'](dict);
        EraChara.get(target).cflag.set(361, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}在${player_name}的命令下碳刷的向秘裂伸出手指、开始一边自慰一边奉仕小鸡鸡。`,
        );
        await k1_com_kojo['com-125-6'](dict);
        EraChara.get(target).cflag.set(361, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(361) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}被${player_name}命令就这样一边口交一边开始自慰。`,
        );
        await k1_com_kojo['com-125-7']();
        EraChara.get(target).cflag.set(361, 3);
      } else if (
        EraChara.get(target).cflag.get(361) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait(
          `${target_name}被${player_name}多次命令、有些犹豫的嘴里含着小鸡鸡开始了自慰。`,
        );
        await k1_com_kojo['com-125-8']();
        EraChara.get(target).cflag.set(361, 2);
      }
      return 0;
    }
  }

  /** COM 126：手搓口交 */
  async com_126(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    if (EraChara.get(target).cflag.get(362) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k1_com_kojo['com-126-1']();
        await era.printAndWait(
          `${target_name}淫乱的笑着用指头抓住了${player_name}的小鸡鸡、激烈的套弄起来同时用嘴含住了龟头………`,
        );
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(
          `${target_name}用融化了的瞳孔仰望着${player_name}的小鸡鸡用双手套弄起来同时用嘴含住了龟头。`,
        );
        await k1_com_kojo['com-126-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait(
          `${target_name}用嘴吸吮着${player_name}的龟头、双手开始套弄起小鸡鸡。`,
        );
        await k1_com_kojo['com-126-3']();
      } else {
        await era.printAndWait(
          `${target_name}用嘴吸吮着${player_name}的龟头、双手开始套弄起小鸡鸡。`,
        );
        await k1_com_kojo['com-126-4']();
      }
      EraChara.get(target).cflag.set(362, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k1_com_kojo['com-126-5']();
        await era.printAndWait(
          `${target_name}淫乱的笑着用指头抓住了${player_name}的小鸡鸡、激烈的套弄起来同时用嘴含住了龟头。`,
        );
        await k1_com_kojo['com-126-6']();
        EraChara.get(target).cflag.set(362, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}用融化了的瞳孔仰望着${player_name}的小鸡鸡用双手套弄起来同时用嘴含住了龟头。`,
        );
        await k1_com_kojo['com-126-7']();
        EraChara.get(target).cflag.set(362, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(362) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}用嘴吸吮着${player_name}的龟头、双手开始套弄起小鸡鸡。`,
        );
        await k1_com_kojo['com-126-8']();
        EraChara.get(target).cflag.set(362, 3);
      } else if (
        EraChara.get(target).cflag.get(362) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait(
          `${target_name}用嘴吸吮着${player_name}的龟头、双手开始套弄起小鸡鸡。`,
        );
        await k1_com_kojo['com-126-9']();
        EraChara.get(target).cflag.set(362, 2);
      }
      return 0;
    }
  }

  /** COM 127：真空口交 */
  async com_127(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(363) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait(
          `${target_name}高兴的吸住了${player_name}的小鸡鸡、一边发出下流的声音一边开始用力的吸了起来。`,
        );
        await k1_com_kojo['com-127-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(
          `${target_name}眯着眼睛吸住了${player_name}的小鸡鸡、一边发出声音一边开始用力的吸了起来。`,
        );
        await k1_com_kojo['com-127-2']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait(
          `${target_name}用嘴唇夹住了${player_name}的小鸡鸡一边发出声音一边开始用力的吸了起来。`,
        );
        await k1_com_kojo['com-127-3']();
      } else {
        await era.printAndWait(
          `${target_name}流着眼泪吸住了${player_name}的小鸡鸡、一边发出声音一边开始用力的吸了起来。`,
        );
        await k1_com_kojo['com-127-4']();
      }
      EraChara.get(target).cflag.set(363, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}高兴的吸住了${player_name}的小鸡鸡、一边发出下流的声音一边开始用力的吸了起来。`,
        );
        await k1_com_kojo['com-127-5'](dict);
        EraChara.get(target).cflag.set(363, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}眯着眼睛吸住了${player_name}的小鸡鸡、一边发出声音一边开始用力的吸了起来。`,
        );
        await k1_com_kojo['com-127-6'](dict);
        EraChara.get(target).cflag.set(363, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}用嘴唇夹住了${player_name}的小鸡鸡一边发出声音一边开始用力的吸了起来。`,
        );
        await k1_com_kojo['com-127-7']();
        EraChara.get(target).cflag.set(363, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait(
          `${target_name}流着眼泪吸住了${player_name}的小鸡鸡、一边发出声音一边开始用力的吸了起来。`,
        );
        await k1_com_kojo['com-127-8']();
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
const kojo_message_com_1 = async (rand) => new KojoK1(1).kojo_message_com(rand);

// 模块装载即登记口上类（#859 起这是本模块唯一的启动副作用：分发按键查工厂，
// 事件接线在 kojo-system.js 一处完成）。
register_kojo(1, KojoK1);

module.exports = { KojoK1, kojo_message_com_1 };
