/**
 * @file 懦弱性格口上 K2（issue #233）。
 *
 * 转译初稿 products/kojo/kojo-k2-timid.js（#107）经逐段复核后移入。
 *
 * == 状态机（CFLAG 301～400，指令执行时的台词计数） ==
 *
 * 各 SELECTCOM 分支按「初めて → 淫乱(76) → 爱慕(85) → 刻印/顺从分档 →
 * それ以外」取首个命中；FLAG:7 == 2（默认）时 CFLAG 上限被旁路、同支
 * 每次出声；FLAG:7 == 1 时逐阶段各出一次声。
 *
 * SELL_MATURO_K0 成熟出售真身已随 #338 接通。DOG_KOJO_2 有真身但 COM
 * 头部检查是静默跳过，
 * 与 K5 同款、不调专用口上。
 *
 * == 口上子类（#855） ==
 *
 * 文件末尾的 KojoK2 是口上基类（`ere/kojo/kojo-base.js`）的子类：钩子各自转交
 * 本文件的口上本体，注册进工厂后由 `run_kojo` 取实例执行。台词本体没有搬家
 * （#891/#892 迁 .kojo 时整体替换），本票只把「K2 在哪个时机说话」收成一张清单。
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
const k2_benki_kojo = require('#/kojo/kojo-k2-timid/benki.kojo');
const k2_colosseum_kojo = require('#/kojo/kojo-k2-timid/colosseum.kojo');
const k2_com_kojo = require('#/kojo/kojo-k2-timid/com.kojo');
const k2_dog_kojo = require('#/kojo/kojo-k2-timid/dog.kojo');
const k2_dungeon_attack_kojo = require('#/kojo/kojo-k2-timid/dungeon-attack.kojo');
const k2_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k2-timid/dungeon-ryouzyoku-after.kojo');
const k2_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k2-timid/dungeon-ryouzyoku.kojo');
const k2_dungeon_victory_kojo = require('#/kojo/kojo-k2-timid/dungeon-victory.kojo');
const k2_enterenemy_kojo = require('#/kojo/kojo-k2-timid/enterenemy.kojo');
const k2_event_end_kojo = require('#/kojo/kojo-k2-timid/event-end.kojo');
const k2_event_train_kojo = require('#/kojo/kojo-k2-timid/event-train.kojo');
const k2_exucution_kojo = require('#/kojo/kojo-k2-timid/exucution.kojo');
const k2_gohoubi_after_kojo = require('#/kojo/kojo-k2-timid/gohoubi-after.kojo');
const k2_gohoubi_request_kojo = require('#/kojo/kojo-k2-timid/gohoubi-request.kojo');
const k2_markcng_kojo = require('#/kojo/kojo-k2-timid/markcng.kojo');
const k2_museum_kojo = require('#/kojo/kojo-k2-timid/museum.kojo');
const k2_ntr_kojo = require('#/kojo/kojo-k2-timid/ntr.kojo');
const k2_osioski_kojo = require('#/kojo/kojo-k2-timid/osioski.kojo');
const k2_palamcng_kojo = require('#/kojo/kojo-k2-timid/palamcng.kojo');
const k2_public_exucution_kojo = require('#/kojo/kojo-k2-timid/public-exucution.kojo');
const k2_self_kojo_kojo = require('#/kojo/kojo-k2-timid/self-kojo.kojo');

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

// eventtrain_k2：EVENTTRAIN NORMAL 档
async function eventtrain_k2(rand) {
  const { rand_n, target, assi, target_name, player_name, assi_name } =
    bind_ctx(rand);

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
      await k2_event_train_kojo['event-train-1'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 2) {
      await k2_event_train_kojo['event-train-2'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 3) {
      await k2_event_train_kojo['event-train-3'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 4) {
      await k2_event_train_kojo['event-train-4'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 5) {
      await k2_event_train_kojo['event-train-5'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 6) {
      await k2_event_train_kojo['event-train-6'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 9) {
      await k2_event_train_kojo['event-train-7'](dict);
      EraChara.get(target).cflag.set(201, 1);

      EraChara.get(target).cflag.set(370, 1);
    } else if (EraChara.get(target).talent.get(314) === 10) {
      await k2_event_train_kojo['event-train-8'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else if (EraChara.get(target).talent.get(314) === 11) {
      await k2_event_train_kojo['event-train-9'](dict);
      EraChara.get(target).cflag.set(201, 1);
    } else {
      await k2_event_train_kojo['event-train-10'](dict);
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
    await k2_event_train_kojo['event-train-11'](dict);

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
      await k2_event_train_kojo['event-train-12'](dict);

      EraChara.get(target).cflag.set(650, 0);
    } else {
      era.drawLine();
      await k2_event_train_kojo['event-train-13'](dict);

      EraChara.get(target).cflag.set(650, 0);
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    (EraChara.get(target).mark.get(2) || 0) === 1
  ) {
    era.drawLine();
    await k2_event_train_kojo['event-train-14']();
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    (EraChara.get(target).mark.get(2) || 0) === 2
  ) {
    era.drawLine();
    await k2_event_train_kojo['event-train-15'](dict);
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    (EraChara.get(target).mark.get(2) || 0) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k2_event_train_kojo['event-train-16']();
    await era.printAndWait(`${target_name}弱气地向${player_name}请求着……`);
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).talent.get(314) !== 9
  ) {
    era.drawLine();
    await k2_event_train_kojo['event-train-17'](dict);
    await era.printAndWait(
      `淫乱的笑容浮上脸庞${target_name}一边撒娇般舔着${player_name}的脸庞一边用手搓揉起魔王的阴茎……`,
    );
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
      await era.printAndWait(
        `${target_name}四脚爬爬，扭动着腰，用炽热的视线仰视着${player_name}的胯下。`,
      );
      await k2_event_train_kojo['event-train-18']();
      await era.printAndWait(
        `${target_name}彻底接受了身为魔族的命运，如今的${player_name}已经彻底沦为快感的奴隶。`,
      );
      await k2_event_train_kojo['event-train-19'](dict);
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      await era.printAndWait(
        `${target_name}四脚爬爬，扭动着腰，用炽热的视线仰视着${player_name}的胯下。`,
      );
      await k2_event_train_kojo['event-train-20']();
      await era.printAndWait(
        `${target_name}彻底接受了身为魔族的命运，如今的${player_name}已经彻底沦为快感的奴隶。`,
      );
      await k2_event_train_kojo['event-train-21'](dict);
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else {
      await era.printAndWait(
        `${target_name}身为魔族仿佛脱胎换骨了一般，原本不安的脸只要能看见${player_name}，便焕发出光芒。`,
      );
      await k2_event_train_kojo['event-train-22'](dict);
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    }
  } else if (
    EraChara.get(target).cflag.get(201) < 7 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(76) === 0 &&
    EraChara.get(target).talent.get(314) !== 9
  ) {
    era.drawLine();
    await k2_event_train_kojo['event-train-23'](dict);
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
      await era.printAndWait(
        `${target_name}像恋人一样紧紧依偎着魔王，双手紧紧地抱住${player_name}的背部，不肯松手。`,
      );
      await k2_event_train_kojo['event-train-24'](dict);
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      await era.printAndWait(
        `${target_name}像恋人一样紧紧依偎着魔王，双手紧紧地抱住${player_name}的背部，不肯松手。`,
      );
      await k2_event_train_kojo['event-train-25'](dict);
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else {
      await k2_event_train_kojo['event-train-26'](dict);
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    }
  } else if (
    EraChara.get(target).talent.get(9) === 1 &&
    EraChara.get(target).cflag.get(201) < 9
  ) {
    era.drawLine();
    await k2_event_train_kojo['event-train-27']();
    await era.printAndWait(
      `${target_name}彻底崩溃了，${player_name}看着眼前之人发出一阵无意义的悲鸣。`,
    );
    await k2_event_train_kojo['event-train-28'](dict);
    EraChara.get(target).cflag.set(201, 9);
    return 1;
  } else if (era_flag.assi < 0) {
    await k2_kojo2(rand_n);
  } else if (assi === 17) {
    era.drawLine();
    if (EraChara.get(assi).talent.get(165)) {
      if (EraChara.get(target).cflag.get(202) === 0) {
        if (EraChara.get(target).talent.get(9) === 1) {
          await k2_event_train_kojo['event-train-29']();
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).cflag.get(201) >= 5
        ) {
          await era.printAndWait(
            `${player_name}和${assi_name}一起走进了房间。${target_name}的眼中露出不明的神色。`,
          );
          await k2_event_train_kojo['event-train-30'](dict);
          era.setColor('#ffccff');
          await k2_event_train_kojo['event-train-31']();
          era.setColor('');
          await k2_event_train_kojo['event-train-32'](dict);
          era.setColor('#ffccff');
          await k2_event_train_kojo['event-train-33']();
          era.setColor('');
          if (EraChara.get(assi).talent.get(76) === 1) {
            await k2_event_train_kojo['event-train-34']();
          }
          if (EraChara.get(assi).talent.get(76) === 1) {
            await k2_event_train_kojo['event-train-35'](dict);
          }
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).cflag.get(201) >= 7
        ) {
          await k2_event_train_kojo['event-train-36'](dict);
          era.setColor('#ffccff');
          await k2_event_train_kojo['event-train-37']();
          era.setColor('');

          if (EraChara.get(assi).talent.get(85) === 1) {
            await k2_event_train_kojo['event-train-38'](dict);
            era.setColor('#ffccff');
            await k2_event_train_kojo['event-train-39']();
            era.setColor('');
            await k2_event_train_kojo['event-train-40'](dict);
            era.setColor('#ffccff');
            await k2_event_train_kojo['event-train-41']();
            era.setColor('');
          } else {
            await k2_event_train_kojo['event-train-42'](dict);
            era.setColor('#ffccff');
            await k2_event_train_kojo['event-train-43']();
            era.setColor('');
            await k2_event_train_kojo['event-train-44'](dict);
          }
        } else {
          await k2_event_train_kojo['event-train-45'](dict);
          era.setColor('#ffccff');
          await k2_event_train_kojo['event-train-46']();
          era.setColor('');
          await k2_event_train_kojo['event-train-47'](dict);
          era.setColor('#ffccff');
          await k2_event_train_kojo['event-train-48']();
          era.setColor('');
          await k2_event_train_kojo['event-train-49'](dict);
        }
        EraChara.get(target).cflag.set(202, 1);
        return 1;
      } else if (
        EraChara.get(target).cflag.get(202) === 1 &&
        era_flag.kojo_switch === 2
      ) {
        if (EraChara.get(target).talent.get(9) === 1) {
          await k2_event_train_kojo['event-train-50']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          era.setColor('#ffccff');
          await k2_event_train_kojo['event-train-51']();
          era.setColor('');
          await k2_event_train_kojo['event-train-52'](dict);

          if (EraChara.get(assi).talent.get(85) === 1) {
            await k2_event_train_kojo['event-train-53'](dict);
            era.setColor('#ffccff');
            await k2_event_train_kojo['event-train-54']();
            era.setColor('');
            await k2_event_train_kojo['event-train-55']();
            era.setColor('#ffccff');
            await k2_event_train_kojo['event-train-56']();
            era.setColor('');
            await k2_event_train_kojo['event-train-57'](dict);
          } else {
            await k2_event_train_kojo['event-train-58'](dict);
            era.setColor('#ffccff');
            await k2_event_train_kojo['event-train-59']();
            era.setColor('');
            await k2_event_train_kojo['event-train-60'](dict);
            era.setColor('#ffccff');
            await k2_event_train_kojo['event-train-61']();
            era.setColor('');
            await k2_event_train_kojo['event-train-62'](dict);
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k2_event_train_kojo['event-train-63'](dict);
          era.setColor('#ffccff');
          await k2_event_train_kojo['event-train-64']();
          era.setColor('');

          if (EraChara.get(assi).talent.get(76) === 1) {
            await k2_event_train_kojo['event-train-65'](dict);
            era.setColor('#ffccff');
            await k2_event_train_kojo['event-train-66']();
            era.setColor('');
            await k2_event_train_kojo['event-train-67'](dict);
          } else {
            await k2_event_train_kojo['event-train-68']();
            era.setColor('#ffccff');
            await k2_event_train_kojo['event-train-69']();
            era.setColor('');
            await k2_event_train_kojo['event-train-70'](dict);
            era.setColor('#ffccff');
            await k2_event_train_kojo['event-train-71']();
            era.setColor('');
            await k2_event_train_kojo['event-train-72'](dict);
          }
        } else {
          await k2_event_train_kojo['event-train-73']();
          era.setColor('#ffccff');
          await k2_event_train_kojo['event-train-74']();
          era.setColor('');
          await k2_event_train_kojo['event-train-75'](dict);
          era.setColor('#ffccff');
          await k2_event_train_kojo['event-train-76']();
          era.setColor('');
          await k2_event_train_kojo['event-train-77'](dict);
        }
        return 1;
      }
    } else {
      await k2_kojo2(rand_n);
    }
  } else {
    await k2_kojo2(rand_n);
  }
}

// k2_kojo2
async function k2_kojo2(rand) {
  const { rand_n, target, target_name, player_name } = bind_ctx(rand);

  const dict = {
    ...kojo_dict(target),
  };

  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    era.drawLine();
    await k2_event_train_kojo['repeat-1'](dict);
    return 1;
  } else if (
    (EraChara.get(target).mark.get(3) || 0) === 3 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();

    if (EraChara.get(target).cflag.get(601) === 901) {
      await k2_event_train_kojo['repeat-2'](dict);
    } else {
      await k2_event_train_kojo['repeat-3'](dict);
    }
    return 1;
  } else if (
    (EraChara.get(target).mark.get(2) || 0) === 0 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(76) === 0 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(317) === 4) {
      await k2_event_train_kojo['repeat-4'](dict);
    } else if (EraChara.get(target).cflag.get(601) === 901) {
      await k2_event_train_kojo['repeat-5'](dict);
    } else {
      await k2_event_train_kojo['repeat-6']();
    }
    return 1;
  } else if (
    (EraChara.get(target).mark.get(2) || 0) === 1 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(76) === 0 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(317) === 4) {
      await k2_event_train_kojo['repeat-7'](dict);
    } else if (EraChara.get(target).cflag.get(601) === 901) {
      await k2_event_train_kojo['repeat-8']();
      await era.printAndWait(
        `仿佛没听到一般，${player_name}把自己的新娘${target_name}抱到怀里……`,
      );
    } else {
      await k2_event_train_kojo['repeat-9']();
    }
    return 1;
  } else if (
    (EraChara.get(target).mark.get(2) || 0) === 2 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(76) === 0 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(317) === 4) {
      await k2_event_train_kojo['repeat-10'](dict);
    } else if (EraChara.get(target).cflag.get(601) === 901) {
      await k2_event_train_kojo['repeat-11'](dict);
      await era.printAndWait(
        `${target_name}露出柔弱的表情看着你，依偎在${player_name}的怀中……`,
      );
    } else {
      await k2_event_train_kojo['repeat-12']();
    }
    return 1;
  } else if (
    (EraChara.get(target).mark.get(2) || 0) === 3 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(76) === 0 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(317) === 4) {
      await k2_event_train_kojo['repeat-13'](dict);
    } else if (EraChara.get(target).cflag.get(601) === 901) {
      await k2_event_train_kojo['repeat-14'](dict);
    } else {
      await k2_event_train_kojo['repeat-15']();
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();

    if (EraChara.get(target).cflag.get(601) === 901) {
      if (rand_n(3) === 0) {
        await era.printAndWait(
          `${target_name}撒娇般主动亲吻着${player_name}的脸颊。`,
        );
        await k2_event_train_kojo['repeat-16'](dict);
      } else if (rand_n(2) === 0) {
        await k2_event_train_kojo['repeat-17'](dict);
        await era.printAndWait(
          `淫乱的${target_name}似乎一刻都等不及般地乞求${player_name}的侵犯，下体已经湿成一片，晃动的屁股上弥漫着淫乱的味道……`,
        );
      } else {
        await k2_event_train_kojo['repeat-18'](dict);
        await era.printAndWait(
          `${target_name}仿佛已经再也无法忍耐般地向${player_name}乞求宠爱。`,
        );
        await k2_event_train_kojo['repeat-19']();
      }
    } else if (EraChara.get(target).talent.get(314) === 9) {
      if (rand_n(3) === 0) {
        await k2_event_train_kojo['repeat-20'](dict);
        await era.printAndWait(`${target_name}抱住${player_name}不停地撒娇……`);
      } else if (rand_n(2) === 0) {
        await k2_event_train_kojo['repeat-21'](dict);
      } else {
        await k2_event_train_kojo['repeat-22'](dict);
      }
    } else {
      if (rand_n(3) === 0) {
        await k2_event_train_kojo['repeat-23'](dict);
      } else if (rand_n(2) === 0) {
        await k2_event_train_kojo['repeat-24'](dict);
      } else {
        await k2_event_train_kojo['repeat-25'](dict);
      }
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    if (
      EraChara.get(target).cflag.get(40) & 28 &&
      EraChara.get(target).cflag.get(41) === 209
    ) {
      await k2_event_train_kojo['repeat-26'](dict);
    } else if (
      EraChara.get(target).cflag.get(40) & 28 &&
      EraChara.get(target).cflag.get(41) === 203
    ) {
      await k2_event_train_kojo['repeat-27'](dict);
    } else if (
      EraChara.get(target).cflag.get(42) === 12 &&
      (EraChara.get(target).cflag.get(40) & 28) === 0
    ) {
      await k2_event_train_kojo['repeat-28'](dict);
    }

    if (
      EraChara.get(target).cflag.get(42) === 91 &&
      EraChara.get(target).cflag.get(40) & 64
    ) {
      await k2_event_train_kojo['repeat-29'](dict);
    }

    if (EraChara.get(target).cflag.get(601) === 901) {
      if (rand_n(3) === 0) {
        await k2_event_train_kojo['repeat-30']();
        await era.printAndWait(
          `${target_name}把${player_name}的手放到自己的两腿之间引导着……`,
        );
      } else if (rand_n(2) === 0) {
        await k2_event_train_kojo['repeat-31']();
        if (EraChara.get(target).talent.get(153) !== 1) {
          await k2_event_train_kojo['repeat-32']();
        }
        await k2_event_train_kojo['repeat-33'](dict);
      } else {
        if (EraChara.get(target).talent.get(153) !== 1) {
          await k2_event_train_kojo['repeat-34']();
        }
        await era.printAndWait(
          `${target_name}紧紧地抱着${player_name}撒娇，不肯松手。`,
        );
        await k2_event_train_kojo['repeat-35'](dict);
      }
    } else if (EraChara.get(target).talent.get(314) === 9) {
      if (rand_n(3) === 0) {
        await k2_event_train_kojo['repeat-36'](dict);
      } else if (rand_n(2) === 0) {
        await k2_event_train_kojo['repeat-37']();
        if (EraChara.get(target).talent.get(153) !== 1) {
          await k2_event_train_kojo['repeat-38']();
        }
      } else {
        await k2_event_train_kojo['repeat-39'](dict);
      }
    } else {
      if (rand_n(3) === 0) {
        await k2_event_train_kojo['repeat-40'](dict);
      } else if (rand_n(2) === 0) {
        await k2_event_train_kojo['repeat-41'](dict);
      } else {
        await k2_event_train_kojo['repeat-42'](dict);
      }
    }
    return 1;
  }
  return 0;
}

// eventend_k2：EVENTEND NORMAL 档
async function eventend_k2(rand) {
  const { target, target_name } = bind_ctx(rand);

  const dict = {
    ...kojo_dict(target),
  };

  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  if (EraChara.get(target).base.get(0) <= 0) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    era.drawLine();
    await k2_event_end_kojo['event-end-1'](dict);
    return 1;
  } else if (
    (EraChara.get(target).mark.get(3) || 0) === 3 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k2_event_end_kojo['event-end-2']();
    return 1;
  } else if (
    (EraChara.get(target).mark.get(2) || 0) <= 1 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k2_event_end_kojo['event-end-3']();
    return 1;
  } else if (
    (EraChara.get(target).mark.get(2) || 0) === 2 &&
    EraChara.get(target).talent.get(85) === 0
  ) {
    era.drawLine();
    await k2_event_end_kojo['event-end-4']();
    return 1;
  } else if (
    (EraChara.get(target).mark.get(2) || 0) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k2_event_end_kojo['event-end-5'](dict);
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(314) === 9) {
      await k2_event_end_kojo['event-end-6']();
    } else {
      await k2_event_end_kojo['event-end-7']();
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(314) === 9) {
      await k2_event_end_kojo['event-end-8'](dict);
    } else {
      await k2_event_end_kojo['event-end-9']();
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(314) === 9) {
      await k2_event_end_kojo['event-end-10']();
    } else {
      await k2_event_end_kojo['event-end-11']();
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(314) === 9) {
      await k2_event_end_kojo['event-end-12']();
    } else {
      await k2_event_end_kojo['event-end-13']();
      switch (EraChara.get(target).talent.get(300)) {
        case 1: {
          await era.printAndWait(
            `${target_name}的脸色还带着高潮余韵的潮红，金色的头发凌乱地贴在额头上……`,
          );
          break;
        }
        case 2: {
          await era.printAndWait(
            `${target_name}的脸色还带着高潮余韵的潮红，栗色的头发凌乱地贴在额头上……`,
          );
          break;
        }
        case 3: {
          await era.printAndWait(
            `${target_name}的脸色还带着高潮余韵的潮红，黑色的头发凌乱地贴在额头上……`,
          );
          break;
        }
        case 4: {
          await era.printAndWait(
            `${target_name}的脸色还带着高潮余韵的潮红，红色的头发凌乱地贴在额头上……`,
          );
          break;
        }
        case 5: {
          await era.printAndWait(
            `${target_name}的脸色还带着高潮余韵的潮红，银色的头发凌乱地贴在额头上……`,
          );
          break;
        }
        case 6: {
          await era.printAndWait(
            `${target_name}的脸色还带着高潮余韵的潮红，蓝色的头发凌乱地贴在额头上……`,
          );
          break;
        }
        case 7: {
          await era.printAndWait(
            `${target_name}的脸色还带着高潮余韵的潮红，绿色的头发凌乱地贴在额头上……`,
          );
          break;
        }
        case 11: {
          await era.printAndWait(
            `${target_name}的脸色还带着高潮余韵的潮红，粉色的头发凌乱地贴在额头上……`,
          );
          break;
        }
        default: {
          await era.printAndWait(
            `${target_name}的脸色还带着高潮余韵的潮红，黑色的头发凌乱地贴在额头上……`,
          );
          break;
        }
      }
    }
    return 1;
  }
  return 0;
}

// dog_kojo_2
async function dog_kojo_2(rand) {
  const { rand_n, target } = bind_ctx(rand);

  const dict = {
    ...kojo_dict(target),
  };

  if (era_flag.selectcom === 0) {
    if (EraChara.get(target).cflag.get(301) === 0) {
      if ((EraChara.get(target).mark.get(2) || 0) >= 2) {
        await k2_dog_kojo['dog-1']();
      } else {
        await k2_dog_kojo['dog-2']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // eslint-disable-next-line no-irregular-whitespace
        await k2_dog_kojo['dog-3'](dict);
        EraChara.get(target).cflag.set(301, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_dog_kojo['dog-4']();
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_dog_kojo['dog-5']();
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_dog_kojo['dog-6']();
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_dog_kojo['dog-7']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k2_dog_kojo['dog-8']();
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
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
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
        (EraChara.get(target).abl.get(1) || 0) >= 3 &&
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
        (EraChara.get(target).abl.get(10) || 0) >= 2 &&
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
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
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
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 6 || era_flag.kojo_switch === 2)
      ) {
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
        if (rand_n(3) === 0) {
          await era.printAndWait('');
        } else if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).abl.get(2) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');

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
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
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
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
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
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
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
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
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
      } else if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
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
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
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
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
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
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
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
      } else if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(332, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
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
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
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
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).abl.get(2) || 0) >= 3 &&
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
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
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
      if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(338, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.print('');
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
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
        (EraChara.get(target).abl.get(21) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(344, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(21) || 0) >= 3 &&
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
        (EraChara.get(target).abl.get(21) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        EraChara.get(target).cflag.set(344, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(21) || 0) >= 3 &&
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
        (EraChara.get(target).abl.get(21) || 0) >= 3 &&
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
          await era.printAndWait('');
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
          await era.printAndWait('');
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

// kojo_message_palamcng_2
async function kojo_message_palamcng_2(rand) {
  const { target, target_name, player_name } = bind_ctx(rand);
  let P = 0;
  let A = 0;

  const dict = {
    ...kojo_dict(target),
  };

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

  P =
    (EraChara.get(target).param.get(3) || 0) +
    (EraChara.get(target).delta.get(3) || 0);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(221) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 50) {
        await k2_palamcng_kojo['palamcng-1']();
      } else {
        await k2_palamcng_kojo['palamcng-2']();
      }
    } else {
      if (era_flag.selectcom === 50) {
        await k2_palamcng_kojo['palamcng-3']();
      } else {
        await k2_palamcng_kojo['palamcng-4']();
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
        await k2_palamcng_kojo['palamcng-5']();
      } else {
        await k2_palamcng_kojo['palamcng-6']();
      }
    } else {
      if (era_flag.selectcom === 51) {
        await k2_palamcng_kojo['palamcng-7']();
      } else {
        await k2_palamcng_kojo['palamcng-8']();
      }
    }
    EraChara.get(target).cflag.set(222, 1);
  }

  P =
    (EraChara.get(target).param.get(8) || 0) +
    (EraChara.get(target).delta.get(8) || 0);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(223) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k2_palamcng_kojo['palamcng-9']();
    } else {
      await k2_palamcng_kojo['palamcng-10']();
    }
    EraChara.get(target).cflag.set(223, 1);
  }

  P =
    (EraChara.get(target).param.get(10) || 0) +
    (EraChara.get(target).delta.get(10) || 0);
  if (P > PALAMLV[2] && EraChara.get(target).cflag.get(224) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k2_palamcng_kojo['palamcng-11']();
    } else {
      await k2_palamcng_kojo['palamcng-12']();
    }
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    (EraChara.get(target).nowex.get(0) || 0) > 0 &&
    EraChara.get(target).cflag.get(225) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k2_palamcng_kojo['palamcng-13'](dict);
    } else {
      await k2_palamcng_kojo['palamcng-14'](dict);
    }
    EraChara.get(target).cflag.set(225, 1);
  }

  if (
    (EraChara.get(target).nowex.get(1) || 0) > 0 &&
    EraChara.get(target).cflag.get(226) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k2_palamcng_kojo['palamcng-15'](dict);
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k2_palamcng_kojo['palamcng-16'](dict);
    } else {
      await k2_palamcng_kojo['palamcng-17']();
      await era.printAndWait(
        `${target_name}第一次体验阴道高潮的快感。眼泪和口水飞溅到${player_name}冷酷的脸上……`,
      );
    }
    EraChara.get(target).cflag.set(226, 1);
  }

  if (
    (EraChara.get(target).nowex.get(2) || 0) > 0 &&
    EraChara.get(target).cflag.get(227) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k2_palamcng_kojo['palamcng-18'](dict);
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k2_palamcng_kojo['palamcng-19'](dict);
    } else {
      await k2_palamcng_kojo['palamcng-20']();
      await era.printAndWait(
        `${target_name}一脸陶醉惊讶的表情看着${player_name}迎来了人生第一次的肛门高潮……`,
      );
    }
    EraChara.get(target).cflag.set(227, 1);
  }

  if (
    (EraChara.get(target).nowex.get(3) || 0) > 0 &&
    EraChara.get(target).cflag.get(228) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k2_palamcng_kojo['palamcng-21'](dict);
    } else {
      await k2_palamcng_kojo['palamcng-22'](dict);
    }
    EraChara.get(target).cflag.set(228, 1);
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
        await k2_palamcng_kojo['palamcng-23']();
        await era.printAndWait(
          `${target_name}露出淫乱的表情抱住${player_name}……`,
        );
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (A < 500 || era_tflag.get(150) === 1)
      ) {
        await k2_palamcng_kojo['palamcng-24'](dict);
        await era.printAndWait(
          `${target_name}带着陶醉的表情在${player_name}的怀里撒起娇来……`,
        );
      } else {
        await k2_palamcng_kojo['palamcng-25'](dict);
      }
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_palamcng_kojo['palamcng-26'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_palamcng_kojo['palamcng-27'](dict);
      } else {
        await k2_palamcng_kojo['palamcng-28'](dict);
      }
    }
    EraChara.get(target).cflag.set(229, 1);
  }
}

// kojo_message_markcng_2
async function kojo_message_markcng_2(rand) {
  const { target } = bind_ctx(rand);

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
      await k2_markcng_kojo['markcng-1']();
    } else {
      await k2_markcng_kojo['markcng-2']();
    }
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) === 3 && EraChara.get(target).cflag.get(298) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k2_markcng_kojo['markcng-3']();
    } else {
      await k2_markcng_kojo['markcng-4']();
    }
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) === 3 && EraChara.get(target).cflag.get(299) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k2_markcng_kojo['markcng-5']();
    } else {
      await k2_markcng_kojo['markcng-6']();
    }
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) === 3 && EraChara.get(target).cflag.get(300) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k2_markcng_kojo['markcng-7']();
    } else {
      await k2_markcng_kojo['markcng-8']();
    }
    EraChara.get(target).cflag.set(300, 1);
  }
}

// self_kojo_k2
async function self_kojo_k2(ctx, rand) {
  const { target, target_name, assi_name } = bind_ctx(rand);
  const Q = ctx.q;

  const dict = {
    ...kojo_dict(target),
  };

  if (kojo_event.first_kiss_event === 1) {
    if (Q === 1) {
      await era.print(
        `「是啊…好想和${assi_name}大人再来一次…${assi_name}大人啊……${heart(1)}」`,
      );
      await era.printAndWait(
        `${target_name}用手指抚摸着方才${assi_name}滴落的爱液……`,
      );
    } else if (Q === 2) {
      k2_self_kojo_kojo['self-kojo-1']();
      await k2_self_kojo_kojo['self-kojo-2'](dict);
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_self_kojo_kojo['self-kojo-3']();
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_self_kojo_kojo['self-kojo-4']();
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        (EraChara.get(target).abl.get(31) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_self_kojo_kojo['self-kojo-5']();
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_self_kojo_kojo['self-kojo-6']();
        EraChara.get(target).cflag.set(261, 1);
      }
    }
  }

  if (kojo_event.first_kiss_event === 2) {
    if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(262) < 5 || era_flag.kojo_switch === 2)
    ) {
      await k2_self_kojo_kojo['self-kojo-7']();
      EraChara.get(target).cflag.set(262, 5);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(262) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k2_self_kojo_kojo['self-kojo-8']();
      EraChara.get(target).cflag.set(262, 4);
    } else if (
      (EraChara.get(target).abl.get(33) || 0) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k2_self_kojo_kojo['self-kojo-9']();
      EraChara.get(target).cflag.set(262, 3);
    } else if (
      (EraChara.get(target).abl.get(22) || 0) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k2_self_kojo_kojo['self-kojo-10']();
      EraChara.get(target).cflag.set(262, 2);
    } else if (
      EraChara.get(target).cflag.get(262) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k2_self_kojo_kojo['self-kojo-11']();
      EraChara.get(target).cflag.set(262, 1);
    }
  }

  if (kojo_event.first_kiss_event === 3) {
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(263) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k2_self_kojo_kojo['self-kojo-12'](dict);
      EraChara.get(target).cflag.set(263, 4);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k2_self_kojo_kojo['self-kojo-13'](dict);
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      (EraChara.get(target).abl.get(16) || 0) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k2_self_kojo_kojo['self-kojo-14']();
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k2_self_kojo_kojo['self-kojo-15']();
      EraChara.get(target).cflag.set(263, 1);
    }
  }

  if (kojo_event.first_kiss_event === 4) {
    if (
      (EraChara.get(target).abl.get(2) || 0) >= 4 &&
      (EraChara.get(target).cflag.get(264) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k2_self_kojo_kojo['self-kojo-16']();
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_self_kojo_kojo['self-kojo-17']();
      }
      if (EraChara.get(target).talent.get(85) === 1) {
        await k2_self_kojo_kojo['self-kojo-18']();
      }
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k2_self_kojo_kojo['self-kojo-19']();
      EraChara.get(target).cflag.set(264, 1);
    }
  }

  if (kojo_event.first_kiss_event === 5) {
    if (EraChara.get(target).cflag.get(265) < 1 || era_flag.kojo_switch === 2) {
      await k2_self_kojo_kojo['self-kojo-20']();
      EraChara.get(target).cflag.set(265, 1);
    }
  }

  if (kojo_event.first_kiss_event === 6) {
    if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).mark.get(3) || 0) < 3
    ) {
      await k2_self_kojo_kojo['self-kojo-21'](dict);
    } else if ((EraChara.get(target).mark.get(3) || 0) === 3) {
      await k2_self_kojo_kojo['self-kojo-22'](dict);
    } else if (EraChara.get(target).talent.get(76)) {
      await k2_self_kojo_kojo['self-kojo-23'](dict);
    } else {
      await k2_self_kojo_kojo['self-kojo-24']();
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
        await k2_self_kojo_kojo['self-kojo-25'](dict);
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k2_self_kojo_kojo['self-kojo-26'](dict);
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k2_self_kojo_kojo['self-kojo-27']();
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k2_self_kojo_kojo['self-kojo-28']();
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k2_self_kojo_kojo['self-kojo-29']();
        } else {
          await k2_self_kojo_kojo['self-kojo-30']();
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k2_self_kojo_kojo['self-kojo-31'](dict);
      } else {
        await k2_self_kojo_kojo['self-kojo-32']();
      }
      EraChara.get(target).cflag.set(271, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k2_self_kojo_kojo['self-kojo-33'](dict);
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k2_self_kojo_kojo['self-kojo-34'](dict);
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k2_self_kojo_kojo['self-kojo-35']();
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k2_self_kojo_kojo['self-kojo-36']();
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k2_self_kojo_kojo['self-kojo-37']();
        } else {
          await k2_self_kojo_kojo['self-kojo-38']();
        }
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k2_self_kojo_kojo['self-kojo-39'](dict);
      } else {
        await k2_self_kojo_kojo['self-kojo-40']();
      }
      EraChara.get(target).cflag.set(271, 1);
    }
  }

  if (kojo_event.first_kiss_event === 12) {
    if (EraChara.get(target).cflag.get(272) === 0) {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k2_self_kojo_kojo['self-kojo-41'](dict);
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k2_self_kojo_kojo['self-kojo-42']();
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k2_self_kojo_kojo['self-kojo-43']();
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k2_self_kojo_kojo['self-kojo-44']();
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        await k2_self_kojo_kojo['self-kojo-45'](dict);
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k2_self_kojo_kojo['self-kojo-46']();
      } else {
        await k2_self_kojo_kojo['self-kojo-47'](dict);
      }
      EraChara.get(target).cflag.set(272, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k2_self_kojo_kojo['self-kojo-48'](dict);
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k2_self_kojo_kojo['self-kojo-49']();
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k2_self_kojo_kojo['self-kojo-50']();
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k2_self_kojo_kojo['self-kojo-51']();
      } else if (EraChara.get(target).cflag.get(102) === 5) {
        await k2_self_kojo_kojo['self-kojo-52'](dict);
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k2_self_kojo_kojo['self-kojo-53']();
      } else {
        await k2_self_kojo_kojo['self-kojo-54'](dict);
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
        await k2_self_kojo_kojo['self-kojo-55'](dict);
      } else if (EraChara.get(target).talent.get(154)) {
        await k2_self_kojo_kojo['self-kojo-56'](dict);
      }
    }
    EraChara.get(target).cflag.set(273, 1);
  }

  if (kojo_event.first_kiss_event === 14) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      await k2_self_kojo_kojo['self-kojo-57'](dict);
    }
    EraChara.get(target).cflag.set(274, 1);
  }

  if (kojo_event.first_kiss_event === 999) {
    if (EraChara.get(target).talent.get(85)) {
      await k2_self_kojo_kojo['self-kojo-58'](dict);
      await era.print('');
      await k2_self_kojo_kojo['self-kojo-59'](dict);
    } else {
      await k2_self_kojo_kojo['self-kojo-60'](dict);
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

// dungeon_ryouzyoku_k2
async function dungeon_ryouzyoku_k2(rand) {
  const { target } = bind_ctx(rand);

  const dict = {
    ...kojo_dict(target),
  };

  if (EraChara.get(target).talent.get(0) === 1) {
    // eslint-disable-next-line no-irregular-whitespace
    await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1'](dict);

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']();
      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-3']();

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-4']();
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-5']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-6']();
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-7']();
    } else {
      await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-8']();
    }
  } else {
    await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-9']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-10']();
      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-11']();

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-12'](dict);
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-13']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-14'](dict);
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-15'](dict);
    } else {
      await k2_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-16']();
    }
  }

  return 0;
}

// dungeon_ryouzyoku_after_k2
async function dungeon_ryouzyoku_after_k2(rand) {
  const { target } = bind_ctx(rand);

  if (EraChara.get(target).talent.get(0) === 1) {
    await k2_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k2_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']();
      return 0;
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k2_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k2_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k2_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']();
    }
  } else {
    await k2_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k2_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']();
      return 0;
    }

    if (EraChara.get(target).exp.get(0) > 20) {
      await k2_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']();
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k2_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k2_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-10']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k2_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-11']();
    }
  }
}

// benki_koujo_k2
async function benki_koujo_k2(rand) {
  const { target } = bind_ctx(rand);

  const dict = {
    ...kojo_dict(target),
  };

  if (era_flag.benki_behavior === 0) {
    if (era_flag.benki_common_sense === 1) {
      await k2_benki_kojo['benki-1'](dict);
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k2_benki_kojo['benki-2']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k2_benki_kojo['benki-3']();
    } else if ((EraChara.get(target).abl.get(16) || 0) >= 5) {
      await k2_benki_kojo['benki-4']();
    } else {
      await k2_benki_kojo['benki-5']();
    }
  } else if (era_flag.benki_behavior === 1) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(target).talent.get(85)) {
      await era.printAndWait('');
    } else if ((EraChara.get(target).abl.get(16) || 0) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 2) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(target).talent.get(85)) {
      await era.printAndWait('');
    } else if ((EraChara.get(target).abl.get(16) || 0) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 3) {
    if (era_flag.benki_common_sense === 1) {
      await k2_benki_kojo['benki-6'](dict);
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k2_benki_kojo['benki-7'](dict);
    } else if (EraChara.get(target).talent.get(85)) {
      await k2_benki_kojo['benki-8'](dict);
    } else if ((EraChara.get(target).abl.get(16) || 0) >= 5) {
      await k2_benki_kojo['benki-9']();
    } else {
      await k2_benki_kojo['benki-10']();
    }
  } else if (era_flag.benki_behavior === 4) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(target).talent.get(85)) {
      await era.printAndWait('');
    } else if ((EraChara.get(target).abl.get(16) || 0) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 5) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(target).talent.get(85)) {
      await era.printAndWait('');
    } else if ((EraChara.get(target).abl.get(16) || 0) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  return 0;
}

// dungeon_victory_k2
async function dungeon_victory_k2(ctx, rand) {
  const { rand_n, target } = bind_ctx(rand, ctx.target);

  await k2_dungeon_victory_kojo['dungeon-victory-1']();

  if (
    EraChara.get(target).talent.get(21) === 1 ||
    EraChara.get(target).talent.get(22) === 1
  ) {
    await k2_dungeon_victory_kojo['dungeon-victory-2']();

    return 0;
  } else if (
    EraChara.get(target).talent.get(11) === 1 ||
    EraChara.get(target).talent.get(12) === 1 ||
    EraChara.get(target).talent.get(15) === 1 ||
    EraChara.get(target).talent.get(30) === 1 ||
    EraChara.get(target).talent.get(34) === 1
  ) {
    if (rand_n(3) === 0) {
      await k2_dungeon_victory_kojo['dungeon-victory-3']();
    } else if (rand_n(2) === 0) {
      await k2_dungeon_victory_kojo['dungeon-victory-4']();
    } else {
      await k2_dungeon_victory_kojo['dungeon-victory-5']();
    }
  } else if (
    EraChara.get(target).talent.get(10) === 1 ||
    EraChara.get(target).talent.get(26) === 1
  ) {
    await k2_dungeon_victory_kojo['dungeon-victory-6']();

    return 0;
  } else {
    if (rand_n(3) === 0) {
      await k2_dungeon_victory_kojo['dungeon-victory-7']();
    } else if (rand_n(2) === 0) {
      await k2_dungeon_victory_kojo['dungeon-victory-8']();
    } else {
      await k2_dungeon_victory_kojo['dungeon-victory-9']();
    }
  }

  if (
    (EraChara.get(target).base.get(0) * 100) /
      EraChara.get(target).maxbase.get(0) <
      50 ||
    (EraChara.get(target).base.get(1) * 100) /
      EraChara.get(target).maxbase.get(1) <
      50
  ) {
    await k2_dungeon_victory_kojo['dungeon-victory-10']();
  } else {
    await k2_dungeon_victory_kojo['dungeon-victory-11']();
  }

  return 0;
}

// dungeon_attack_k2
async function dungeon_attack_k2(ctx, rand) {
  const { rand_n, target } = bind_ctx(rand, ctx.target);

  const dict = {
    ...kojo_dict(target),
  };

  if (EraChara.get(target).cflag.get(1) === 2) {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k2_dungeon_attack_kojo['dungeon-attack-1']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (EraChara.get(target).talent.get(276)) {
        await k2_dungeon_attack_kojo['dungeon-attack-2'](dict);
      } else if (rand_n(3) === 0) {
        await k2_dungeon_attack_kojo['dungeon-attack-3']();
      } else if (rand_n(2) === 0) {
        await k2_dungeon_attack_kojo['dungeon-attack-4'](dict);
      } else {
        await k2_dungeon_attack_kojo['dungeon-attack-5'](dict);
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      if (EraChara.get(target).talent.get(250)) {
        await k2_dungeon_attack_kojo['dungeon-attack-6']();
      } else {
        await k2_dungeon_attack_kojo['dungeon-attack-7']();
      }

      return 0;
    } else {
      if (EraChara.get(target).talent.get(314) === 10) {
        await k2_dungeon_attack_kojo['dungeon-attack-8'](dict);
      } else if (rand_n(3) === 0) {
        await k2_dungeon_attack_kojo['dungeon-attack-9'](dict);
      } else if (rand_n(2) === 0) {
        await k2_dungeon_attack_kojo['dungeon-attack-10']();
      } else {
        await k2_dungeon_attack_kojo['dungeon-attack-11']();
      }
    }
  } else {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k2_dungeon_attack_kojo['dungeon-attack-12']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k2_dungeon_attack_kojo['dungeon-attack-13'](dict);
      } else if (rand_n(2) === 0) {
        await k2_dungeon_attack_kojo['dungeon-attack-14']();
      } else {
        await k2_dungeon_attack_kojo['dungeon-attack-15']();
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k2_dungeon_attack_kojo['dungeon-attack-16']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k2_dungeon_attack_kojo['dungeon-attack-17'](dict);
      } else if (rand_n(2) === 0) {
        await k2_dungeon_attack_kojo['dungeon-attack-18']();
      } else {
        await k2_dungeon_attack_kojo['dungeon-attack-19'](dict);
      }
    }
  }

  return 0;
}

// colosseum_kojo_2
async function colosseum_kojo_2(rand) {
  const { target, assi } = bind_ctx(rand);
  // 死斗场 SC31/21/27 三处同型的武器名：TALENT:ASSI:121/122 有则「阴茎」，
  // 否则持假阳具时补「假阳具」，两段都不出时为空串。
  // ITEM:PBAND 是内建非角色变量（4 号 = 假阳具），不再改写（#552）
  const assi_has_penis =
    (EraChara.get(assi).talent.get(121) || 0) === 1 ||
    (EraChara.get(assi).talent.get(122) || 0) === 1;
  const assi_has_toy = (era_item.dildo.count || 0 || 0) === 1;

  const dict = {
    ...kojo_dict(target),
    ASSI: chara_name(era_flag.assi),
    assi_has_penis_assi_has_toy: assi_has_penis
      ? '阴茎'
      : assi_has_toy
        ? '假阳具'
        : '',
  };

  if (era_flag.selectcom === 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await k2_colosseum_kojo['colosseum-1'](dict);
    } else {
      await k2_colosseum_kojo['colosseum-2'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k2_colosseum_kojo['colosseum-3'](dict);
      } else {
        await k2_colosseum_kojo['colosseum-4'](dict);
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k2_colosseum_kojo['colosseum-5'](dict);
      } else {
        await k2_colosseum_kojo['colosseum-6'](dict);
      }
    }
    return 0;
  }

  if (era_flag.selectcom === 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k2_colosseum_kojo['colosseum-7'](dict);
    } else {
      await k2_colosseum_kojo['colosseum-8'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k2_colosseum_kojo['colosseum-9'](dict);
    } else {
      await k2_colosseum_kojo['colosseum-10'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k2_colosseum_kojo['colosseum-11'](dict);
    } else if (era_tflag.get(400) === 206) {
      await k2_colosseum_kojo['colosseum-12'](dict);
    } else {
      await k2_colosseum_kojo['colosseum-13'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k2_colosseum_kojo['colosseum-14'](dict);
    } else if (era_tflag.get(400) === 206) {
      await k2_colosseum_kojo['colosseum-15'](dict);
    } else {
      await k2_colosseum_kojo['colosseum-16'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 51) {
    await k2_colosseum_kojo['colosseum-17']();
    return 0;
  }

  return 0;
}

// ntr_koujo_k2
async function ntr_koujo_k2(rand, p = 0) {
  const { target } = bind_ctx(rand);

  const dict = {
    ...kojo_dict(target),
  };

  if (EraChara.get(target).cflag.get(650) === 0) {
    EraChara.get(target).cflag.set(650, 1);
  }

  if (p === 1) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k2_ntr_kojo['ntr-1']();
    } else {
      await k2_ntr_kojo['ntr-2']();
    }
    EraChara.get(target).cflag.set(651, 1);
  } else if (p === 2) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k2_ntr_kojo['ntr-3']();
    } else {
      await k2_ntr_kojo['ntr-4']();
    }
    EraChara.get(target).cflag.set(652, 1);
  } else if (p === 3) {
    if (EraChara.get(target).talent.get(136)) {
      await k2_ntr_kojo['ntr-5']();
    } else if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k2_ntr_kojo['ntr-6']();
    } else {
      await k2_ntr_kojo['ntr-7']();
    }
    EraChara.get(target).cflag.set(653, 1);
  } else if (p === 4) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k2_ntr_kojo['ntr-8']();
    } else {
      await k2_ntr_kojo['ntr-9']();
    }
    EraChara.get(target).cflag.set(654, 1);
  } else if (p === 5) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k2_ntr_kojo['ntr-10']();
    } else {
      await k2_ntr_kojo['ntr-11']();
    }
    EraChara.get(target).cflag.set(655, 1);
  } else if (p === 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k2_ntr_kojo['ntr-12'](dict);
    } else {
      await k2_ntr_kojo['ntr-13'](dict);
    }
    EraChara.get(target).cflag.set(656, 1);
  } else if (p === 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k2_ntr_kojo['ntr-14'](dict);
    } else {
      await k2_ntr_kojo['ntr-15'](dict);
    }
    EraChara.get(target).cflag.set(657, 1);
  } else if (p === 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      if (EraChara.get(target).cflag.get(102) === 1) {
        await k2_ntr_kojo['ntr-16'](dict);
      } else {
        await k2_ntr_kojo['ntr-17'](dict);
      }
    } else {
      await k2_ntr_kojo['ntr-18']();
    }
  }

  return 0;
}

// exucution_koujo_k2
async function exucution_koujo_k2(event_no) {
  const { sc } = bind_ctx();

  if (event_no === 4) {
    await era.printAndWait(`「肉便器…${sc()}已经成为奴隶的玩物了吗……」`);
  } else if (event_no === 5) {
    await era.printAndWait(`「${sc()}的意志已经…消失…了………」`);
  } else if (event_no === 6) {
    await k2_exucution_kojo['exucution-1']();
  } else if (event_no === 7) {
    await era.printAndWait('');
  }
}

// museum_koujo_k2
async function museum_koujo_k2(event_no) {
  const { sc } = bind_ctx();

  if (event_no === 0) {
    await era.printAndWait(`「${sc()}石化了…？收藏品…？那是…什……」`);
  } else if (event_no === 1) {
    await era.printAndWait(`「标本…${sc()}，明明还活着……」`);
  } else if (event_no === 2) {
    await era.printAndWait('');
  } else if (event_no === 3) {
    await k2_museum_kojo['museum-1']();
  } else if (event_no === 4) {
    await era.printAndWait(
      `「${sc()}的身体……不要……这样的…请变回去、变……回……」`,
    );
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

// banishment_koujo_k2
async function banishment_koujo_k2(event_no) {
  const { sc } = bind_ctx();

  if (event_no === 0) {
    await era.printAndWait(
      `「那种…力量被夺走的话……${sc()}该如何继续生存下去…啊啊…」`,
    );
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

// public_exucution_koujo_k2
async function public_exucution_koujo_k2(event_no) {
  bind_ctx();

  if (event_no === 0) {
    await k2_public_exucution_kojo['public-exucution-1']();
  } else if (event_no === 1) {
    await k2_public_exucution_kojo['public-exucution-2']();
  } else if (event_no === 2) {
    await era.printAndWait('');
  }
}

// grotesque_koujo_k2
async function grotesque_koujo_k2(event_no) {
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

// enterenemy_koujo_k2
async function enterenemy_koujo_k2(ctx, rand) {
  const { target } = bind_ctx(rand, ctx.target);

  const dict = {
    ...kojo_dict(target),
  };

  if (
    EraChara.get(target).talent.get(21) === 1 ||
    EraChara.get(target).talent.get(22) === 1
  ) {
    await k2_enterenemy_kojo['enterenemy-1']();
  } else if (
    EraChara.get(target).talent.get(11) === 1 ||
    EraChara.get(target).talent.get(12) === 1 ||
    EraChara.get(target).talent.get(15) === 1 ||
    EraChara.get(target).talent.get(30) === 1 ||
    EraChara.get(target).talent.get(34) === 1
  ) {
    await k2_enterenemy_kojo['enterenemy-2'](dict);
  } else if (
    EraChara.get(target).talent.get(10) === 1 ||
    EraChara.get(target).talent.get(26) === 1
  ) {
    await k2_enterenemy_kojo['enterenemy-3'](dict);
  } else {
    await k2_enterenemy_kojo['enterenemy-4'](dict);
  }
}

// gohoubi_request_koujo_k2
async function gohoubi_request_koujo_k2(cid) {
  const { target } = bind_ctx(undefined, cid);

  const dict = {
    ...kojo_dict(target),
  };

  if (EraChara.get(target).cflag.get(504) === 0) {
    await k2_gohoubi_request_kojo['gohoubi-request-1']();
  } else if (
    EraChara.get(target).cflag.get(504) === 1 ||
    EraChara.get(target).cflag.get(504) === 2 ||
    EraChara.get(target).cflag.get(504) === 3
  ) {
    // 同一行输出：无后缀 PRINTFORM/PRINT 连续
    // 不换行，末行 PRINTFORMW 才收行。兽名三档的条件提到
    // 语句外当取值、文本留在输出语句里（#625）
    const beast_word =
      EraChara.get(target).cflag.get(504) === 1
        ? '狗'
        : EraChara.get(target).cflag.get(504) === 2
          ? '猪'
          : '马';
    await era.printAndWait(
      `「那个…回来的话…能让` + beast_word + `来和我…做…吗」`,
    );
  } else if (EraChara.get(target).cflag.get(504) === 4) {
    await k2_gohoubi_request_kojo['gohoubi-request-2']();
  } else if (EraChara.get(target).cflag.get(504) === 5) {
    await k2_gohoubi_request_kojo['gohoubi-request-3'](dict);
  } else if (EraChara.get(target).cflag.get(504) === 6) {
    await k2_gohoubi_request_kojo['gohoubi-request-4']();
  } else if (EraChara.get(target).cflag.get(504) === 7) {
    await k2_gohoubi_request_kojo['gohoubi-request-5']();
  } else if (EraChara.get(target).cflag.get(504) === 8) {
    await k2_gohoubi_request_kojo['gohoubi-request-6'](dict);
  } else if (EraChara.get(target).cflag.get(504) === 9) {
    await k2_gohoubi_request_kojo['gohoubi-request-7']();
  }
}

// gohoubi_after_koujo_k2
async function gohoubi_after_koujo_k2(cid, choice) {
  const { sc } = bind_ctx(undefined, cid);

  if (choice === 0) {
    await k2_gohoubi_after_kojo['gohoubi-after-1']();
    return 0;
  } else if (choice === 1) {
    await k2_gohoubi_after_kojo['gohoubi-after-2']();
    return 0;
  } else if (choice === 2) {
    if (EraChara.get(cid).cflag.get(504) === 0) {
      await k2_gohoubi_after_kojo['gohoubi-after-3']();
    } else if (EraChara.get(cid).cflag.get(504) === 1) {
      if (EraChara.get(cid).talent.get(0) === 1) {
        await k2_gohoubi_after_kojo['gohoubi-after-4']();
      } else {
        await k2_gohoubi_after_kojo['gohoubi-after-5']();
      }
    } else if (EraChara.get(cid).cflag.get(504) === 2) {
      if (EraChara.get(cid).talent.get(0) === 1) {
        await k2_gohoubi_after_kojo['gohoubi-after-6']();
      } else {
        await k2_gohoubi_after_kojo['gohoubi-after-7']();
      }
    } else if (EraChara.get(cid).cflag.get(504) === 3) {
      if (EraChara.get(cid).talent.get(0) === 1) {
        await k2_gohoubi_after_kojo['gohoubi-after-8']();
      } else {
        await k2_gohoubi_after_kojo['gohoubi-after-9']();
      }
    } else if (EraChara.get(cid).cflag.get(504) === 4) {
      await k2_gohoubi_after_kojo['gohoubi-after-10']();
    } else if (EraChara.get(cid).cflag.get(504) === 5) {
      if (EraChara.get(cid).abl.get(2) > EraChara.get(cid).abl.get(3)) {
        await era.printAndWait(
          `「魔王大人！快来操${sc()}小穴吧！要操到我尖叫为止哦！」`,
        );
      } else {
        await era.printAndWait(
          `「魔王大人！快来操${sc()}的屁眼吧！要操到我尖叫为止哦！」`,
        );
      }
    } else if (EraChara.get(cid).cflag.get(504) === 6) {
      await k2_gohoubi_after_kojo['gohoubi-after-11']();
    } else if (EraChara.get(cid).cflag.get(504) === 7) {
      if (EraChara.get(cid).talent.get(0) === 1) {
        await k2_gohoubi_after_kojo['gohoubi-after-12']();
      } else {
        await k2_gohoubi_after_kojo['gohoubi-after-13']();
      }
    } else if (EraChara.get(cid).cflag.get(504) === 8) {
      await k2_gohoubi_after_kojo['gohoubi-after-14']();
    } else if (EraChara.get(cid).cflag.get(504) === 9) {
      if (EraChara.get(cid).abl.get(2) > EraChara.get(cid).abl.get(3)) {
        await k2_gohoubi_after_kojo['gohoubi-after-15']();
      } else {
        await era.printAndWait(`「${sc()}的屁股期待了很久了呀？」`);
      }
    } else {
      // 空 ELSE（无台词）
    }
  }
}

// osioski_koujo_k2
async function osioki_koujo_k2(cid, choice) {
  const { sc } = bind_ctx(undefined, cid);

  if (choice === 0) {
    await k2_osioski_kojo['osioski-1']();
  } else if (choice === 1) {
    if (EraChara.get(cid).abl.get(21) >= 3) {
      await k2_osioski_kojo['osioski-2']();
    } else {
      await k2_osioski_kojo['osioski-3']();
    }
  } else if (choice === 2) {
    if (EraChara.get(cid).abl.get(17) >= 4) {
      await k2_osioski_kojo['osioski-4']();
    } else {
      await k2_osioski_kojo['osioski-5']();
    }
  } else if (choice === 3) {
    if (EraChara.get(cid).abl.get(17) >= 6) {
      await k2_osioski_kojo['osioski-6']();
    } else {
      await era.printAndWait(`「呜呜，${sc()}不是变态啊…不一样这不一样啊……」`);
    }
  } else if (choice === 4) {
    if (EraChara.get(cid).abl.get(21) >= 3) {
      await k2_osioski_kojo['osioski-7']();
    } else {
      await k2_osioski_kojo['osioski-8']();
    }
  } else if (choice === 5) {
    if (
      EraChara.get(cid).talent.get(88) === 1 ||
      EraChara.get(cid).talent.get(76) === 1
    ) {
      await k2_osioski_kojo['osioski-9']();
    } else {
      await k2_osioski_kojo['osioski-10']();
    }
  } else await k2_osioski_kojo['osioski-11']({ choice: choice });
}

/**
 * gobi_koujo_k2：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 2 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做（#570）。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg_0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k2(arg_0, rand) {
  return gobi_text(2, arg_0, rand);
}

/**
 * K2 胆怯的口上子类（#855：与 KojoK4 同款，钩子各自转交本文件的口上本体）。
 *
 * 每个钩子都是**一行转交、实参原样透传**：迁移前族注册的第二参就是这些本体
 * （`self_kojo_family.register(2, self_kojo_k2)` 之类），所以调用形状与台词本体
 * 一字未动。本类因此成了「K2 在哪些时机说话」的唯一清单——没覆盖的钩子落到
 * 基类的默认实现（不输出）。
 *
 * == 头部检查去哪了（#861） ==
 *
 * K2 的检查（含死斗场 → colosseum_kojo_2 岔路、助手调教跳过，见文件头）现在住在 `header_checks()`，由基类模板方法先查后分支。模块导出的 `kojo_message_com_2` 是薄壳，走基类的同一条路径，存量用例直调它来驱动检查本身，断言不变。
 */
class KojoK2 extends KojoBase {
  /**
   * 头部检查（迁移前巨型函数的前段，顺序与集合照旧）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<boolean>} true = 继续说，false = 本回合不响
   */
  async header_checks(rand) {
    const { rand_n, target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(55)) {
      await colosseum_kojo_2(rand_n);
      return false;
    }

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
    return kojo_message_palamcng_2(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_2(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k2(...args);
  }

  /** 兽奸专用；K2 的头部检查在此处静默跳过（真身仍在，照旧只作声明） */
  async dog_kojo(...args) {
    return dog_kojo_2(...args);
  }

  /** 死斗场专用（由 kojo_message_com_2 的头部检查岔入） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_2(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k2(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k2(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k2(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k2(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k2(...args);
  }

  async ntr_koujo(...args) {
    return ntr_koujo_k2(...args);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k2(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k2(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k2(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k2(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k2(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k2(...args);
  }

  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k2(...args);
  }

  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k2(...args);
  }

  /** 惩罚结算后：本体沿用史拼 osioki_koujo_k2（钩子名按基类） */
  async osioski_koujo(...args) {
    return osioki_koujo_k2(...args);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k2(...args);
  }

  /**
   * EVENTTRAIN：调教开始时的口上（#859 起由工厂按性格编号分发一次，
   * 不再每个性格各注册一份处理器）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<number>} 0（调用方不读）
   */
  async event_train(rand) {
    return eventtrain_k2(rand);
  }

  /** EVENTEND：调教结束时的口上（分发同 event_train） */
  async event_end(rand) {
    return eventend_k2(rand);
  }

  // ===== 指令口上：一个 COM 一个方法（#861，由工厂按枚举反查）=====

  /** COM 0：爱抚 */
  async com_0(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    if (EraChara.get(target).cflag.get(301) === 0) {
      if ((EraChara.get(target).mark.get(2) || 0) >= 2) {
        await k2_com_kojo['com-0-1']();
      } else {
        await k2_com_kojo['com-0-2']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-0-3']();
        await era.printAndWait(
          `${target_name}淫乱的肉体本能地接受着${player_name}的爱抚……`,
        );
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-0-4']();
        await era.printAndWait(
          `${target_name}一边接受着爱抚的快感一边向${player_name}撒娇……`,
        );
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-0-5']();
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-0-6']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-0-7']();
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k2_com_kojo['com-1-1'](dict);
      } else {
        await k2_com_kojo['com-1-2']();
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-1-3']();
        await era.printAndWait(
          `${target_name}激动地不让${player_name}抬头，腰部也随着缓缓向上移动……`,
        );
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-1-4']();
        await era.printAndWait(
          `${target_name}跟随着${player_name}的动作抬起腰部，贪求更进一步的快乐……`,
        );
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-1-5'](dict);
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-1-6']();
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { target } = bind_ctx(rand);
    let P = piercing_state.p;

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(303) === 0) {
      await k2_com_kojo['com-2-1']();
      EraChara.get(target).cflag.set(303, 1);
      return 0;
    } else {
      P =
        (EraChara.get(target).param.get(3) || 0) +
        (EraChara.get(target).delta.get(3) || 0);

      if (
        EraChara.get(target).talent.get(76) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-2-2'](dict);
        EraChara.get(target).cflag.set(303, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-2-3'](dict);
        EraChara.get(target).cflag.set(303, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-2-4'](dict);
        EraChara.get(target).cflag.set(303, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-2-5']();
        EraChara.get(target).cflag.set(303, 4);
      } else if (
        P >= PALAMLV[2] &&
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-2-6']();
        EraChara.get(target).cflag.set(303, 3);
      } else if (
        EraChara.get(target).cflag.get(223) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-2-7']();
        EraChara.get(target).cflag.set(303, 2);
      }
      return 0;
    }
  }

  /** COM 3：自慰 */
  async com_3(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(304) === 0) {
      await k2_com_kojo['com-3-1']();
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-3-2'](dict);
        await era.printAndWait(
          `${target_name}一边努力地挺动腰肢，炫耀般向${player_name}露出未经蹂躏的小穴……`,
        );
        EraChara.get(target).cflag.set(304, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(31) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k2_com_kojo['com-3-3']();
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-3-4']();
          await era.printAndWait(
            `${player_name}就这样看着变淫靡的${target_name}不停地手淫……`,
          );
        } else {
          await k2_com_kojo['com-3-5'](dict);
        }
        EraChara.get(target).cflag.set(304, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(31) || 0) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-3-6'](dict);
        } else {
          await k2_com_kojo['com-3-7'](dict);
        }
        EraChara.get(target).cflag.set(304, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-3-8'](dict);
        EraChara.get(target).cflag.set(304, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(31) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k2_com_kojo['com-3-9'](dict);
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-3-10'](dict);
        } else {
          await k2_com_kojo['com-3-11'](dict);
        }
        EraChara.get(target).cflag.set(304, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(31) || 0) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-3-12']();
        } else {
          await k2_com_kojo['com-3-13']();
        }
        EraChara.get(target).cflag.set(304, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).abl.get(31) || 0) >= 1 &&
        (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-3-14'](dict);
        } else {
          await k2_com_kojo['com-3-15']();
        }
        EraChara.get(target).cflag.set(304, 3);
      } else if (
        EraChara.get(target).cflag.get(304) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-3-16']();
        } else {
          await k2_com_kojo['com-3-17']();
        }
        EraChara.get(target).cflag.set(304, 2);
      }
      return 0;
    }
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { target } = bind_ctx(rand);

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
        if (
          EraChara.get(target).talent.get(85) === 1 ||
          EraChara.get(target).talent.get(76) === 1
        ) {
          await k2_com_kojo['com-5-1']();
        } else {
          await k2_com_kojo['com-5-2']();
        }
      } else {
        if (
          EraChara.get(target).talent.get(85) === 1 ||
          EraChara.get(target).talent.get(76) === 1
        ) {
          await k2_com_kojo['com-5-3']();
        } else {
          await k2_com_kojo['com-5-4']();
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
          await k2_com_kojo['com-5-5']();
          EraChara.get(target).cflag.set(306, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(306) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-5-6']();
          EraChara.get(target).cflag.set(306, 4);
        } else if (
          (EraChara.get(target).abl.get(1) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(306) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-5-7']();
          EraChara.get(target).cflag.set(306, 3);
        } else if (
          EraChara.get(target).cflag.get(306) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k2_com_kojo['com-5-8']();
          EraChara.get(target).cflag.set(306, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(306) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-5-9']();
          EraChara.get(target).cflag.set(306, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(306) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-5-10'](dict);
          EraChara.get(target).cflag.set(306, 4);
        } else if (
          (EraChara.get(target).abl.get(1) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(306) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-5-11']();
          EraChara.get(target).cflag.set(306, 3);
        } else if (
          EraChara.get(target).cflag.get(306) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k2_com_kojo['com-5-12']();
          EraChara.get(target).cflag.set(306, 2);
        }
      }
      return 0;
    }
  }

  /** COM 6：接吻 */
  async com_6(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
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
        await era.printAndWait(
          `${player_name}温柔地将${target_name}抱住，她高兴地把脸凑过来撒娇。`,
        );
        await k2_com_kojo['com-6-1'](dict);

        if (EraChara.get(target).talent.get(317) === 4) {
          await k2_com_kojo['com-6-2'](dict);
        }
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        era_flag.assiplay === 0 &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        if (EraChara.get(target).talent.get(317) === 4) {
          await k2_com_kojo['com-6-3'](dict);
        } else {
          await k2_com_kojo['com-6-4'](dict);
        }
      } else {
        await k2_com_kojo['com-6-5'](dict);

        if (EraChara.get(target).talent.get(317) === 4) {
          await k2_com_kojo['com-6-6'](dict);
        }
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-6-7'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-6-8']();
      } else {
        await k2_com_kojo['com-6-9']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-6-10'](dict);
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-6-11'](dict);
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        (EraChara.get(target).abl.get(10) || 0) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-6-12']();
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-6-13']();
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  /** COM 7：自己扒开 */
  async com_7(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(308) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-7-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-7-2'](dict);
      } else {
        await k2_com_kojo['com-7-3'](dict);
      }
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-7-4']();
        await era.printAndWait(
          `${target_name}露出了母狗般的表情，用手指勾引着${player_name}……`,
        );
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-7-5'](dict);
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        (EraChara.get(target).abl.get(17) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-7-6'](dict);
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-7-7'](dict);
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
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-8-1'](dict);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k2_com_kojo['com-8-2'](dict);
      } else {
        await k2_com_kojo['com-8-3']();
      }
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-8-4'](dict);
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-8-5'](dict);
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-8-6']();
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-8-7']();
        EraChara.get(target).cflag.set(309, 2);
      }
      return 0;
    }
  }

  /** COM 9：舔肛 */
  async com_9(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    if (EraChara.get(target).cflag.get(310) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-9-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-9-2']();
      } else {
        await k2_com_kojo['com-9-3']();
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-9-4']();
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-9-5']();
        await era.printAndWait(
          `${target_name}兴奋地眯起了眼睛，感受着${player_name}的舌头……`,
        );
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-9-6']();
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-9-7']();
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
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-10-1'](dict);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k2_com_kojo['com-10-2']();
      } else {
        await k2_com_kojo['com-10-3']();
      }
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-10-4'](dict);
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-10-5'](dict);
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-10-6']();
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-10-7']();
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
          if (EraChara.get(target).talent.get(76) === 1) {
            await k2_com_kojo['com-11-1'](dict);
            await era.printAndWait(
              `${player_name}在${target_name}的子宫深处种入了蠕虫……`,
            );
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k2_com_kojo['com-11-2'](dict);
          } else {
            await k2_com_kojo['com-11-3']();
          }
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k2_com_kojo['com-11-4'](dict);
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k2_com_kojo['com-11-5']();
          } else {
            await k2_com_kojo['com-11-6']();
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
          await k2_com_kojo['com-11-7'](dict);
          EraChara.get(target).cflag.set(312, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-11-8'](dict);
          EraChara.get(target).cflag.set(312, 4);
        } else if (
          (EraChara.get(target).abl.get(2) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-11-9']();
          EraChara.get(target).cflag.set(312, 3);
        } else if (
          EraChara.get(target).cflag.get(312) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k2_com_kojo['com-11-10']();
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
        await k2_com_kojo['com-11-11']();
        EraChara.get(target).cflag.set(372, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-11-12']();
        EraChara.get(target).cflag.set(372, 2);
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-11-13']();
        EraChara.get(target).cflag.set(372, 1);
      }
      return 0;
    }
  }

  /** COM 12：振动杖 */
  async com_12(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(313) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-12-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-12-2']();
      } else {
        await k2_com_kojo['com-12-3'](dict);
      }
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-12-4']();
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-12-5']();
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-12-6']();
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-12-7']();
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
        if (EraChara.get(target).talent.get(76) === 1) {
          await k2_com_kojo['com-13-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-13-2']();
        } else {
          await k2_com_kojo['com-13-3']();
        }
        EraChara.get(target).cflag.set(314, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).abl.get(3) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-13-4'](dict);
          EraChara.get(target).cflag.set(314, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-13-5'](dict);
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).abl.get(3) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-13-6'](dict);
          EraChara.get(target).cflag.set(314, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-13-7']();
          EraChara.get(target).cflag.set(314, 4);
        } else if (
          (EraChara.get(target).abl.get(3) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-13-8']();
          EraChara.get(target).cflag.set(314, 3);
        } else if (
          EraChara.get(target).cflag.get(314) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k2_com_kojo['com-13-9']();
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
        await k2_com_kojo['com-13-10'](dict);
        EraChara.get(target).cflag.set(374, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-13-11']();
        EraChara.get(target).cflag.set(374, 3);
      } else if (
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-13-12']();
        EraChara.get(target).cflag.set(374, 2);
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-13-13']();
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
        if (EraChara.get(target).talent.get(76) === 1) {
          await k2_com_kojo['com-14-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-14-2']();
        } else {
          await k2_com_kojo['com-14-3']();
        }
        EraChara.get(target).cflag.set(315, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-14-4']();
          EraChara.get(target).cflag.set(315, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-14-5'](dict);
          EraChara.get(target).cflag.set(315, 3);
        } else if (
          EraChara.get(target).cflag.get(315) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k2_com_kojo['com-14-6']();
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
        await k2_com_kojo['com-14-7']();
        EraChara.get(target).cflag.set(375, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(375) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-14-8']();
        EraChara.get(target).cflag.set(375, 2);
      } else if (
        EraChara.get(target).cflag.get(375) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-14-9']();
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
          await k2_com_kojo['com-15-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-15-2']();
        } else {
          await k2_com_kojo['com-15-3']();
        }
        EraChara.get(target).cflag.set(316, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-15-4']();
          EraChara.get(target).cflag.set(316, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-15-5']();
          EraChara.get(target).cflag.set(316, 3);
        } else if (
          EraChara.get(target).cflag.get(316) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k2_com_kojo['com-15-6']();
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
        await k2_com_kojo['com-15-7']();
        EraChara.get(target).cflag.set(376, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(376) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-15-8']();
        EraChara.get(target).cflag.set(376, 2);
      } else if (
        EraChara.get(target).cflag.get(376) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-15-9']();
        EraChara.get(target).cflag.set(376, 1);
      }
      return 0;
    }
  }

  /** COM 16：榨乳器 */
  async com_16(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(16)) {
      if (EraChara.get(target).cflag.get(317) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k2_com_kojo['com-16-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-16-2']();
        } else {
          await k2_com_kojo['com-16-3'](dict);
        }
        EraChara.get(target).cflag.set(317, 1);
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-16-4']();
          EraChara.get(target).cflag.set(317, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-16-5']();
          EraChara.get(target).cflag.set(317, 3);
        } else if (
          EraChara.get(target).cflag.get(317) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k2_com_kojo['com-16-6']();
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
        await k2_com_kojo['com-16-7']();
        EraChara.get(target).cflag.set(377, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(377) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-16-8']();
        EraChara.get(target).cflag.set(377, 2);
      } else if (
        EraChara.get(target).cflag.get(377) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-16-9']();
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
        if (EraChara.get(target).talent.get(76) === 1) {
          await k2_com_kojo['com-19-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-19-2']();
        } else {
          await k2_com_kojo['com-19-3']();
        }
        EraChara.get(target).cflag.set(320, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).abl.get(3) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-19-4']();
          EraChara.get(target).cflag.set(320, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-19-5']();
          EraChara.get(target).cflag.set(320, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).abl.get(3) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-19-6'](dict);
          EraChara.get(target).cflag.set(320, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-19-7'](dict);
          EraChara.get(target).cflag.set(320, 4);
        } else if (
          (EraChara.get(target).abl.get(3) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-19-8']();
          EraChara.get(target).cflag.set(320, 3);
        } else if (
          EraChara.get(target).cflag.get(320) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k2_com_kojo['com-19-9']();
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
        await k2_com_kojo['com-19-10']();
        EraChara.get(target).cflag.set(379, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-19-11']();
        EraChara.get(target).cflag.set(379, 3);
      } else if (
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-19-12']();
        EraChara.get(target).cflag.set(379, 2);
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-19-13']();
        EraChara.get(target).cflag.set(379, 1);
      }
      return 0;
    }
  }

  /** COM 20：正常位 */
  async com_20(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(321) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k2_com_kojo['com-20-1'](dict);
            await era.printAndWait(
              `${target_name}紧紧地搂住${player_name}，双腿还用力缠住${player_name}的腰向下压……`,
            );
          } else {
            if (EraChara.get(target).talent.get(317) === 4) {
              await k2_com_kojo['com-20-2'](dict);
            } else {
              await k2_com_kojo['com-20-3'](dict);
              await era.printAndWait(
                `${target_name}流下了眼泪，被${player_name}抱在怀中……`,
              );
            }
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k2_com_kojo['com-20-4']();
            await era.printAndWait(
              `${target_name}搂住${player_name}，双腿紧紧地缠住了${player_name}的腰。`,
            );
            await k2_com_kojo['com-20-5'](dict);
          } else {
            if (EraChara.get(target).talent.get(317) === 4) {
              await k2_com_kojo['com-20-6'](dict);
              await era.printAndWait(
                `${target_name}流下了欢喜的泪水，${player_name}也操得更起劲了。`,
              );
              await k2_com_kojo['com-20-7'](dict);
            } else {
              await k2_com_kojo['com-20-8'](dict);
              await era.printAndWait(
                `${target_name}流下了欢喜的泪水，${player_name}也操得更起劲了。`,
              );
              await era.printAndWait(
                `双手被${player_name}压在身后，乳房被魔王大力吮吸还要忍耐着破瓜的痛楚。`,
              );
              await k2_com_kojo['com-20-9']();
            }
          }
        } else {
          if (EraChara.get(target).talent.get(317) === 4) {
            await k2_com_kojo['com-20-10']();
            await era.printAndWait(
              `${player_name}没有理会${target_name}的哀鸣，不停抽插着她的小穴。`,
            );
            await k2_com_kojo['com-20-11'](dict);
          } else {
            await k2_com_kojo['com-20-12'](dict);
          }
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k2_com_kojo['com-20-13']();
          await era.printAndWait(
            `${target_name}伸出双手缠住${player_name}，扭动着腰……`,
          );
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-20-14'](dict);
        } else {
          await k2_com_kojo['com-20-15']();
          await era.printAndWait(
            `${target_name}徒劳地左右摇头想要挣脱，但却被${player_name}无视了……`,
          );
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
          await k2_com_kojo['com-20-16']();
          await era.printAndWait(
            `${target_name}放荡地乞求${player_name}的继续侵犯。`,
          );
          await k2_com_kojo['com-20-17']();
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-20-18'](dict);
          await era.printAndWait(
            `${target_name}紧紧地搂住${player_name}，在魔王耳边发出了淫靡的呻吟，双腿还用力缠住${player_name}的腰向下压……`,
          );
          await k2_com_kojo['com-20-19']();
        } else {
          await k2_com_kojo['com-20-20']();
          await era.printAndWait(
            `${target_name}紧紧地搂住${player_name}，在魔王耳边发出了淫靡的呻吟，双腿还用力缠住${player_name}的腰向下压……`,
          );
        }
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k2_com_kojo['com-20-21']();
          await era.printAndWait(
            `${target_name}在${player_name}身下娇喘着，听着从腰部发出的甜美声响出神。`,
          );
          await k2_com_kojo['com-20-22']();
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-20-23']();
          await era.printAndWait(
            `${target_name}一脸淫荡的表情向${player_name}撒娇着。`,
          );
          await k2_com_kojo['com-20-24']();
        } else {
          await k2_com_kojo['com-20-25']();
          if (EraChara.get(target).talent.get(153) !== 1) {
            await k2_com_kojo['com-20-26']();
          }
          await era.printAndWait(
            `${target_name}双腿缠住了${player_name}的腰……`,
          );
        }
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).abl.get(2) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-20-27']();
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-20-28']();
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-20-29']();
        await era.printAndWait(
          `${target_name}摇头抗拒着，但${player_name}却没有放过她的打算……`,
        );
        EraChara.get(target).cflag.set(321, 2);
      }
      return 0;
    }
  }

  /** COM 21：背后位 */
  async com_21(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k2_com_kojo['com-21-1'](dict);
            await era.printAndWait(
              `${player_name}紧紧抱住${target_name}的屁股用力地插入……`,
            );
            await k2_com_kojo['com-21-2']();
          } else {
            if (EraChara.get(target).talent.get(317) === 4) {
              await k2_com_kojo['com-21-3'](dict);
              await era.printAndWait(
                `${player_name}双手将${target_name}的臀肉掰开，强烈的情欲气息充满了室内……`,
              );
              await k2_com_kojo['com-21-4']();
              await era.printAndWait(
                `${target_name}故乡恋人模糊的脸庞突然又清晰了起来。${player_name}刺穿处女膜的瞬间，那清晰的面容又碎裂了……`,
              );
              await k2_com_kojo['com-21-5']();
            } else {
              await k2_com_kojo['com-21-6'](dict);
              await era.printAndWait(
                `${player_name}双手将${target_name}的臀肉掰开，强烈的情欲气息充满了室内……`,
              );
              await k2_com_kojo['com-21-7']();
            }
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k2_com_kojo['com-21-8'](dict);
            await era.printAndWait(
              `${target_name}虽然说着不太情愿的话，但是却高兴的摇动起了臀部，像是邀请${player_name}的阴茎快点侵犯一样……`,
            );
            await k2_com_kojo['com-21-9']();
            await era.printAndWait(
              `${target_name}的声音已经变得快要忍耐不住要哭出来一般，引诱着${player_name}。感受着${target_name}的爱意，${player_name}扶住扭动的腰臀用力插入……`,
            );
            await k2_com_kojo['com-21-10'](dict);
          } else {
            if (EraChara.get(target).talent.get(317) === 4) {
              await k2_com_kojo['com-21-11'](dict);
            } else {
              await k2_com_kojo['com-21-12'](dict);
            }
          }
        } else {
          if (EraChara.get(target).talent.get(317) === 4) {
            await k2_com_kojo['com-21-13']();
            await era.printAndWait(
              `${target_name}被${player_name}抱住了腰部持续不断地抽插着。`,
            );
            await k2_com_kojo['com-21-14'](dict);
          } else {
            await k2_com_kojo['com-21-15'](dict);
          }
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k2_com_kojo['com-21-16'](dict);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-21-17']();
          await era.printAndWait(
            `${target_name}趴在${player_name}的身下发出甜美的呻吟……`,
          );
        } else {
          await k2_com_kojo['com-21-18']();
          await era.printAndWait(
            `${target_name}的腰部被${player_name}紧紧抱住后，毫不留情地抽插起来……`,
          );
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
          await k2_com_kojo['com-21-19']();
          await era.printAndWait(
            `${player_name}的阴茎激烈地抽插着${target_name}的小穴，带出的爱液飞溅，周围弥漫着淫荡的气息。`,
          );
          await k2_com_kojo['com-21-20']();
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-21-21'](dict);
        } else {
          await k2_com_kojo['com-21-22']();
        }
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k2_com_kojo['com-21-23']();
          await era.printAndWait(
            `${target_name}被${player_name}从背后把头部按住，激烈地抽插着……`,
          );
          await k2_com_kojo['com-21-24'](dict);
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-21-25']();
          await era.printAndWait(
            `${target_name}像牝犬一样晃动着屁股向${player_name}乞求更多。`,
          );
          await k2_com_kojo['com-21-26'](dict);
        } else {
          await k2_com_kojo['com-21-27']();
          await era.printAndWait(
            `${target_name}挺动着腰部配合${player_name}的侵犯。`,
          );
          await k2_com_kojo['com-21-28']();
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).abl.get(2) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-21-29'](dict);
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-21-30'](dict);
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-21-31'](dict);
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  /** COM 22：对面座位 */
  async com_22(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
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
          await k2_com_kojo['com-22-1']();
          await era.printAndWait(
            `${target_name}被${player_name}抱住后露出了淫荡的表情……`,
          );
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-22-2']();
          await era.printAndWait(
            `${target_name}握住了${player_name}的手，享受着媾合的欢愉……`,
          );
        } else {
          await k2_com_kojo['com-22-3']();
          await era.printAndWait(
            `${player_name}用力地抱住${target_name}的腰，下身用力地插了进去……`,
          );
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
          await k2_com_kojo['com-22-4']();
          await era.printAndWait(
            `${target_name}露出淫荡的表情紧紧抱住${player_name}……`,
          );
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-22-5'](dict);
          await era.printAndWait(
            `${player_name}搂住${target_name}的腰缓慢抽动着，但渐渐地…变成了激烈的抽插。`,
          );
          await k2_com_kojo['com-22-6']();
        } else {
          await k2_com_kojo['com-22-7']();
          await era.printAndWait(
            `${target_name}在${player_name}耳边说着下流话……`,
          );
        }
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k2_com_kojo['com-22-8']();
          await era.printAndWait(
            `${target_name}搂住${player_name}的脖子，腰部开始扭动起来……`,
          );
          await k2_com_kojo['com-22-9'](dict);
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-22-10'](dict);
        } else {
          await k2_com_kojo['com-22-11'](dict);
          await era.printAndWait(
            `${target_name}紧紧搂住${player_name}的脖子，腰部开始上下扭动起来……`,
          );
          await k2_com_kojo['com-22-12']();
        }
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).abl.get(2) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-22-13'](dict);
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-22-14']();
        await era.printAndWait(
          `${target_name}的胴体哀求般地扭动着，却被${player_name}无视用力顶入……`,
        );
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-22-15']();
        await era.printAndWait(
          `${target_name}紧紧抱住${player_name}，忍受着由下而上的抽动……`,
        );
        EraChara.get(target).cflag.set(323, 2);
      }
      return 0;
    }
  }

  /** COM 23：背面座位 */
  async com_23(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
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
          await k2_com_kojo['com-23-1']();
          await era.printAndWait(
            `${target_name}的身体自然地追求着快感，渴求着${player_name}的插入……`,
          );
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-23-2']();
          await era.printAndWait(
            `${player_name}用背抵住${target_name}的胸腹，开始慢慢转动腰部向下滑去……`,
          );
        } else {
          await k2_com_kojo['com-23-3']();
          await era.printAndWait(
            `${target_name}被${player_name}从身后抱住，肆意地抽动起来……`,
          );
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
          await k2_com_kojo['com-23-4'](dict);
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-23-5'](dict);
        } else {
          await k2_com_kojo['com-23-6'](dict);
        }
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k2_com_kojo['com-23-7']();
          await era.printAndWait(
            `${player_name}双手用力搓揉着${target_name}的乳房，阴茎更加用力地挺动着。`,
          );
          await k2_com_kojo['com-23-8']();
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-23-9']();
          await era.printAndWait(
            `${target_name}扭动着小腹摩擦着${player_name}的阴茎……`,
          );
        } else {
          await k2_com_kojo['com-23-10'](dict);
          await era.printAndWait(
            `${target_name}颤抖着向上抬动腰部，${player_name}追击似的再一次深深顶入……`,
          );
        }
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).abl.get(2) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-23-11'](dict);
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-23-12']();
        await era.printAndWait(
          `${target_name}哀求着想要逃开，${player_name}追击似的再一次深深顶入……`,
        );
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-23-13']();
        await era.printAndWait(
          `${player_name}紧紧抓住${target_name}的腰部深深顶入……`,
        );
        EraChara.get(target).cflag.set(324, 2);
      }
      return 0;
    }
  }

  /** COM 26：正常位肛交 */
  async com_26(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(327) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-26-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-26-2'](dict);
        await era.printAndWait(
          `${target_name}高兴地掰开臀部接受${player_name}的蹂躏……`,
        );
      } else {
        await k2_com_kojo['com-26-3']();
        await era.printAndWait(
          `悲鸣着的${target_name}被用力按住，${player_name}愉快地从肛门插入了……`,
        );
      }
      EraChara.get(target).cflag.set(327, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k2_com_kojo['com-26-4'](dict);
          await era.printAndWait(
            `${target_name}说着下流话让${player_name}肛交得更加起劲了……`,
          );
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-26-5']();
          await era.printAndWait(
            `${target_name}欢喜地哽咽着，${player_name}的阴茎被缩紧的肛门死死吸住。`,
          );
          await k2_com_kojo['com-26-6']();
        } else {
          await k2_com_kojo['com-26-7'](dict);
        }
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-26-8']();
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-26-9'](dict);
        } else {
          await k2_com_kojo['com-26-10'](dict);
        }
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-26-11'](dict);
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-26-12'](dict);
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-26-13']();
        await era.printAndWait(
          `悲鸣着的${target_name}被用力按住，${player_name}愉快地从肛门插入了……`,
        );
        EraChara.get(target).cflag.set(327, 2);
      }
      return 0;
    }
  }

  /** COM 27：背后位肛交 */
  async com_27(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(328) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-27-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-27-2'](dict);
      } else {
        await k2_com_kojo['com-27-3'](dict);
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k2_com_kojo['com-27-4']();
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-27-5'](dict);
        } else {
          await k2_com_kojo['com-27-6']();
        }
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-27-7']();
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-27-8']();
          await era.printAndWait(
            `${player_name}一下又一下用力地插动阴茎，${target_name}的臀部上泛起了情欲的肉感……`,
          );
        } else {
          await k2_com_kojo['com-27-9']();
          await era.printAndWait(
            `${player_name}的阴茎完全插入${target_name}的后庭，尻穴里的黏膜被带动着翻卷起来……`,
          );
        }
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-27-10']();
        await era.printAndWait(
          `${target_name}的肛门收缩，用力地缠住${player_name}的阴茎……`,
        );
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-27-11']();
        await era.printAndWait(
          `${target_name}抬起臀部，${player_name}毫不犹豫地再次顶入……`,
        );
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-27-12']();
        await era.printAndWait(
          `${player_name}无视着身下的悲鸣，用力地插进${target_name}的肛门……`,
        );
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  /** COM 28：对面座位肛交 */
  async com_28(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(329) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-28-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-28-2']();
      } else {
        await k2_com_kojo['com-28-3']();
      }
      EraChara.get(target).cflag.set(329, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k2_com_kojo['com-28-4']();
          await era.printAndWait(
            `${target_name}奄奄一息仍乞求${player_name}从身下的侵犯……`,
          );
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-28-5'](dict);
          await era.printAndWait(
            `${target_name}抱住${player_name}的腰贪婪地渴求更多……`,
          );
        } else {
          await k2_com_kojo['com-28-6']();
          await era.printAndWait(
            `${target_name}撒娇般地抱住了${player_name}……`,
          );
        }
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-28-7']();
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-28-8']();
          await era.printAndWait(
            `${target_name}颤抖着抱住${player_name}的腰贪婪地渴求更多……`,
          );
        } else {
          await k2_com_kojo['com-28-9']();
          await era.printAndWait(
            `${target_name}被${player_name}的强力抽插操到奄奄一息了……`,
          );
        }
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-28-10']();
        await era.printAndWait(
          `${target_name}被侵犯的同时在${player_name}耳边继续爱的低语…`,
        );
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-28-11']();
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-28-12']();
        EraChara.get(target).cflag.set(329, 2);
      }
      return 0;
    }
  }

  /** COM 29：背面座位肛交 */
  async com_29(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(330) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-29-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-29-2']();
      } else {
        await k2_com_kojo['com-29-3']();
      }
      EraChara.get(target).cflag.set(330, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-29-4']();
          await era.printAndWait(
            `${target_name}的肛门痉挛着收缩起来，用力地缠住${player_name}的阴茎……`,
          );
        } else {
          await k2_com_kojo['com-29-5']();
          await era.printAndWait(
            `${target_name}摇摆着臀部，肛门主动吞吐着${player_name}的阴茎……`,
          );
        }
        EraChara.get(target).cflag.set(330, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-29-6']();
        await era.printAndWait(
          `${target_name}摇摆着臀部，肛门主动吞吐着${player_name}的阴茎……`,
        );
        EraChara.get(target).cflag.set(330, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-29-7']();
          await era.printAndWait(
            `${target_name}摇摆着臀部，肛门主动吞吐着${player_name}的阴茎……`,
          );
        } else {
          await k2_com_kojo['com-29-8']();
          await era.printAndWait(
            `${target_name}的肛门痉挛着收缩起来，用力地缠住${player_name}的阴茎……`,
          );
        }
        EraChara.get(target).cflag.set(330, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-29-9']();
        await era.printAndWait(
          `${target_name}摇摆着臀部，肛门主动吞吐着${player_name}的阴茎……`,
        );
        EraChara.get(target).cflag.set(330, 4);
      } else if (
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-29-10'](dict);
        EraChara.get(target).cflag.set(330, 3);
      } else if (
        EraChara.get(target).cflag.get(330) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-29-11']();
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
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-30-1']();
        await era.printAndWait(
          `${target_name}一边说着一边用手指紧紧地缠住${player_name}的阴茎……`,
        );
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-30-2']();
        await era.printAndWait(
          `${target_name}一边淫笑着一边用手指紧紧地缠住${player_name}的阴茎……`,
        );
      } else if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await k2_com_kojo['com-30-3']();
      } else {
        await k2_com_kojo['com-30-4']();
        await era.printAndWait(
          `${target_name}提心吊胆地摸着${player_name}的阴茎……`,
        );
      }
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-30-5']();
          await era.printAndWait(
            `${target_name}用力地搓揉着${player_name}的阴茎，脸上露出淫荡的笑容……`,
          );
        } else {
          await k2_com_kojo['com-30-6']();
          await era.printAndWait(
            `${target_name}温柔地套弄起${player_name}的阴茎，脸上露出温柔的笑容`,
          );
          await k2_com_kojo['com-30-7'](dict);
        }
        EraChara.get(target).cflag.set(331, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-30-8']();
        await era.printAndWait(
          `${target_name}用力地搓揉着${player_name}的阴茎，脸上露出饥渴的表情……`,
        );
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-30-9']();
          await era.printAndWait(
            `${target_name}脸上带着微笑，用力地搓揉着${player_name}的阴茎……`,
          );
        } else {
          await k2_com_kojo['com-30-10']();
          await era.printAndWait(
            `${target_name}卖力地套弄起${player_name}的阴茎，脸上露出饥渴的表情……`,
          );
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-30-11']();
        await era.printAndWait(
          `${target_name}脸上带着微笑，用力地搓揉着${player_name}的阴茎……`,
        );
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-30-12']();
        await era.printAndWait(
          `${target_name}熟练地搓揉起${player_name}的阴茎……`,
        );
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-30-13']();
        await era.printAndWait(
          `${target_name}一副快要哭出来的表情，提心吊胆地套弄着${player_name}的阴茎……`,
        );
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-31-1']();
        await era.printAndWait(
          `${target_name}仿佛饥渴的野兽一样发出呻吟，生涩地用舌头舔弄着${player_name}的阴茎……`,
        );
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-31-2']();
        await era.printAndWait(
          `${target_name}没有任何犹豫地蹲在${player_name}两腿之间开始吮吸肉棒……`,
        );
      } else if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await k2_com_kojo['com-31-3']();
      } else {
        await k2_com_kojo['com-31-4']();
        await era.printAndWait(
          `${target_name}蹲在${player_name}的胯下，踌躇地舔弄着你的阴茎……`,
        );
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k2_com_kojo['com-31-5']();
          await era.printAndWait(
            `${target_name}仿佛饥渴的野兽一样发出呻吟，熟练地用舌头裹住${player_name}的阴茎……`,
          );
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-31-6'](dict);
        } else {
          await k2_com_kojo['com-31-7'](dict);
        }
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k2_com_kojo['com-31-8']();
          await era.printAndWait(
            `${target_name}用舌头温柔侍奉着${player_name}的阴茎，脸上露出了微笑……`,
          );
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-31-9']();
          await era.printAndWait(
            `${target_name}爱慕地望着${player_name}，舌头也在附和着……`,
          );
        } else {
          await k2_com_kojo['com-31-10'](dict);
        }
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-31-11'](dict);
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-31-12']();
        await era.printAndWait(
          `${target_name}眼眶里泪珠打转，努力地舔弄着${player_name}的阴茎……`,
        );
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  /** COM 32：乳交 */
  async com_32(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(333) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-32-1'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k2_com_kojo['com-32-2'](dict);
        }
        await era.printAndWait(
          `${target_name}淫荡地笑着，用胸部紧紧地夹住${player_name}的阴茎……`,
        );
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-32-3'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k2_com_kojo['com-32-4']();
        }
        await era.printAndWait(
          `${target_name}脸上露出淫猥的笑容，温柔地用胸部夹住${player_name}的阴茎……`,
        );
      } else if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await k2_com_kojo['com-32-5'](dict);
      } else {
        await k2_com_kojo['com-32-6']();
        await era.printAndWait(
          `${target_name}害羞地用胸部夹住${player_name}的阴茎……`,
        );
      }
      EraChara.get(target).cflag.set(333, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-32-7']();
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k2_com_kojo['com-32-8']();
          }
          await era.printAndWait(
            `${target_name}色情地托住胸部，上下摩擦着${player_name}的阴茎……`,
          );
        } else {
          await k2_com_kojo['com-32-9']();
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k2_com_kojo['com-32-10'](dict);
          }
          await era.printAndWait(
            `${target_name}色情地托住胸部，上下摩擦着${player_name}的阴茎……`,
          );
        }
        EraChara.get(target).cflag.set(333, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-32-11'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k2_com_kojo['com-32-12'](dict);
        }
        await era.printAndWait(
          `${target_name}脸上露出淫猥的笑容，温柔地用胸部夹住${player_name}的阴茎……`,
        );
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-32-13']();
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k2_com_kojo['com-32-14']();
          }
          await k2_com_kojo['com-32-15'](dict);
          await era.printAndWait(
            `${target_name}高兴地笑着，用胸部紧紧地夹住${player_name}的阴茎……`,
          );
        } else {
          await k2_com_kojo['com-32-16'](dict);
          if (
            EraChara.get(target).talent.get(110) === 1 ||
            EraChara.get(target).talent.get(114) === 1 ||
            EraChara.get(target).talent.get(119) === 1
          ) {
            await k2_com_kojo['com-32-17']();
          }
          await k2_com_kojo['com-32-18']();
          await era.printAndWait(
            `${target_name}脸上露出淫猥的笑容，温柔地用胸部夹住${player_name}的阴茎……`,
          );
        }
        EraChara.get(target).cflag.set(333, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-32-19'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k2_com_kojo['com-32-20']();
        }
        await era.printAndWait(
          `${target_name}脸上露出淫猥的笑容，温柔地用胸部夹住${player_name}的阴茎……`,
        );
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-32-21'](dict);
        await era.printAndWait(
          `${target_name}害羞地笑着，用胸部夹住${player_name}的阴茎……`,
        );
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-32-22']();
        await era.printAndWait(
          `${target_name}笨拙地用胸部夹住${player_name}的阴茎……`,
        );
        EraChara.get(target).cflag.set(333, 2);
      }
      return 0;
    }
  }

  /** COM 33：股间性交 */
  async com_33(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(334) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-33-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-33-2']();
      } else {
        await k2_com_kojo['com-33-3']();
      }
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-33-4'](dict);
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-33-5']();
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-33-6'](dict);
        await era.printAndWait(
          `无视已经发情的呢喃，${player_name}火热的肉棒在${target_name}大腿之间继续摩擦……`,
        );
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-33-7'](dict);
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-33-8']();
        EraChara.get(target).cflag.set(334, 2);
      }
      return 0;
    }
  }

  /** COM 34：骑乘位 */
  async com_34(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(335) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k2_com_kojo['com-34-1'](dict);
          } else {
            if (EraChara.get(target).talent.get(317) === 4) {
              await k2_com_kojo['com-34-2'](dict);
              await era.printAndWait(
                `${target_name}迟疑了一瞬，${player_name}用力刺进了小穴，鲜血顺着阴茎向下流出。`,
              );
              await k2_com_kojo['com-34-3']();
            } else {
              await k2_com_kojo['com-34-4'](dict);
            }
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (EraChara.get(target).talent.get(314) === 9) {
            await k2_com_kojo['com-34-5'](dict);
          } else {
            if (EraChara.get(target).talent.get(317) === 4) {
              await k2_com_kojo['com-34-6'](dict);
              await era.printAndWait(
                `${target_name}流下了欢喜的眼泪，随着处女膜被刺穿，${player_name}的整根阴茎都插了进去。`,
              );
              await k2_com_kojo['com-34-7'](dict);
            } else {
              await k2_com_kojo['com-34-8'](dict);
            }
          }
        } else {
          if (EraChara.get(target).talent.get(317) === 4) {
            await k2_com_kojo['com-34-9']();
            await era.printAndWait(
              `${target_name}亲自向${player_name}献上了自己的贞操。`,
            );
            await k2_com_kojo['com-34-10'](dict);
          } else {
            await k2_com_kojo['com-34-11']();
            await era.printAndWait(
              `${target_name}亲自向${player_name}献上了自己的贞操……`,
            );
          }
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k2_com_kojo['com-34-12']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-34-13'](dict);
        } else {
          await k2_com_kojo['com-34-14']();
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
          await k2_com_kojo['com-34-15'](dict);
        } else if (rand_n(3) === 0) {
          await k2_com_kojo['com-34-16']();
          await era.printAndWait(
            `${target_name}的身体随着${player_name}的动作上下起伏着，腰部忘情地扭动着要求更多。`,
          );
          await k2_com_kojo['com-34-17']();
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-34-18'](dict);
          await era.printAndWait(
            `${target_name}带着无上幸福的表情，细细地品味着${player_name}的阴茎……`,
          );
        } else {
          await k2_com_kojo['com-34-19'](dict);
        }
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k2_com_kojo['com-34-20']();
          await era.printAndWait(
            `${target_name}的腰部前后摇动着，一次又一次地迎接${player_name}的大肉棒深深顶进小穴……`,
          );
        } else if (rand_n(3) === 0) {
          await k2_com_kojo['com-34-21']();
          await era.printAndWait(
            `${target_name}颤抖着，一次又一次地迎接${player_name}的大肉棒深深顶进小穴……`,
          );
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-34-22']();
          await era.printAndWait(
            `${player_name}充满爱意地享受着${target_name}大肉棒由下而上的抽动……`,
          );
        } else {
          await k2_com_kojo['com-34-23']();
          await era.printAndWait(
            `${target_name}不知疲倦般地扭动腰部，渴求着${player_name}的阴茎……`,
          );
        }
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).abl.get(2) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k2_com_kojo['com-34-24'](dict);
        } else if (rand_n(3) === 0) {
          await k2_com_kojo['com-34-25'](dict);
        } else if (rand_n(2) === 0) {
          await k2_com_kojo['com-34-26']();
          await era.printAndWait(
            `${target_name}在${player_name}的身上自我矛盾着，身体却不由自主地高潮了……`,
          );
        } else {
          await k2_com_kojo['com-34-27'](dict);
        }
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-34-28'](dict);
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-34-29'](dict);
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
      if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await k2_com_kojo['com-35-1']();
      } else {
        await k2_com_kojo['com-35-2']();
      }
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-35-3']();
        EraChara.get(target).cflag.set(336, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-35-4'](dict);
        EraChara.get(target).cflag.set(336, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-35-5'](dict);
        EraChara.get(target).cflag.set(336, 3);
      } else if (
        EraChara.get(target).cflag.get(336) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-35-6']();
        EraChara.get(target).cflag.set(336, 2);
      }
      return 0;
    }
  }

  /** COM 36：骑乘位肛交 */
  async com_36(rand) {
    const { rand_n, target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(337) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-36-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-36-2'](dict);
      } else {
        await k2_com_kojo['com-36-3'](dict);
      }
      EraChara.get(target).cflag.set(337, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-36-4'](dict);
        } else {
          await k2_com_kojo['com-36-5']();
        }
        EraChara.get(target).cflag.set(337, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-36-6']();
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k2_com_kojo['com-36-7'](dict);
        } else {
          await k2_com_kojo['com-36-8'](dict);
        }
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-36-9']();
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        (EraChara.get(target).abl.get(3) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-36-10']();
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-36-11']();
        EraChara.get(target).cflag.set(337, 2);
      }
      return 0;
    }
  }

  /** COM 37：肛门侍奉 */
  async com_37(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    if (EraChara.get(target).cflag.get(338) === 0) {
      if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await k2_com_kojo['com-37-1']();
        await era.printAndWait(
          `${target_name}高兴地笑着，伸出舌头舔弄${player_name}的肛门……`,
        );
      } else {
        await k2_com_kojo['com-37-2']();
        await era.printAndWait(
          `${target_name}含着泪，伸出舌头舔弄${player_name}的肛门……`,
        );
      }
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-37-3']();
        await era.printAndWait(
          `${target_name}黏糊糊的舌头将${player_name}肛门的深处都清洁了……`,
        );
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-37-4']();
        await era.printAndWait(
          `${target_name}欢喜地颤抖着舌头继续服务${player_name}的肛门……`,
        );
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-37-5']();
        await era.printAndWait(
          `${target_name}一丝不苟地服务着${player_name}的肛门……`,
        );
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-37-6']();
        await era.printAndWait(
          `${target_name}含着泪，伸出舌头舔弄${player_name}的肛门……`,
        );
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    if (EraChara.get(target).cflag.get(341) === 0) {
      await k2_com_kojo['com-40-1']();
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(21) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-40-2']();
        await era.printAndWait(
          `${target_name}在${player_name}的拍打下发出了欢喜的淫叫声……`,
        );
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(21) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-40-3']();
        await era.printAndWait(
          `${target_name}在${player_name}的巴掌下发出了欢喜的淫叫声……`,
        );
        EraChara.get(target).cflag.set(341, 4);
        return 0;
      } else if (
        (EraChara.get(target).mark.get(0) || 0) === 3 &&
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-40-4']();
        EraChara.get(target).cflag.set(341, 3);
        return 0;
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-40-5']();
        EraChara.get(target).cflag.set(341, 2);
      }
      return 0;
    }
  }

  /** COM 41：鞭 */
  async com_41(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(342) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-41-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-41-2']();
      } else {
        await k2_com_kojo['com-41-3']();
      }
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(21) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-41-4'](dict);
        EraChara.get(target).cflag.set(342, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(21) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-41-5'](dict);
        await era.printAndWait(
          `${player_name}的皮鞭无情抽打${target_name}的身躯，娇喘声随着鞭子的舞动起伏着……`,
        );
        EraChara.get(target).cflag.set(342, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-41-6'](dict);
        EraChara.get(target).cflag.set(342, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(21) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-41-7']();
        await era.printAndWait(
          `在${player_name}的皮鞭无情抽打下，${target_name}两腿之间爱液泌出了……`,
        );
        EraChara.get(target).cflag.set(342, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(21) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-41-8']();
        await era.printAndWait(
          `在${player_name}的皮鞭无情抽打下，${target_name}的双腿不停摩擦忍耐着……`,
        );
        EraChara.get(target).cflag.set(342, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-41-9'](dict);
        EraChara.get(target).cflag.set(342, 4);
      } else if (
        (EraChara.get(target).abl.get(21) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-41-10']();
        await era.printAndWait(
          `在${player_name}的皮鞭无情抽打下，${target_name}的双腿不停摩擦忍耐着……`,
        );
        EraChara.get(target).cflag.set(342, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-41-11']();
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
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-42-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-42-2']();
      } else {
        await k2_com_kojo['com-42-3']();
      }
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(21) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-42-4'](dict);
        EraChara.get(target).cflag.set(343, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).abl.get(21) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-42-5'](dict);
        EraChara.get(target).cflag.set(343, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-42-6'](dict);
        EraChara.get(target).cflag.set(343, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(21) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-42-7'](dict);
        EraChara.get(target).cflag.set(343, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(21) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-42-8'](dict);
        EraChara.get(target).cflag.set(343, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-42-9'](dict);
        EraChara.get(target).cflag.set(343, 4);
      } else if (
        (EraChara.get(target).abl.get(21) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-42-10'](dict);
        EraChara.get(target).cflag.set(343, 3);
      } else if (
        EraChara.get(target).cflag.get(343) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-42-11'](dict);
        EraChara.get(target).cflag.set(343, 2);
      }
      return 0;
    }
  }

  /** COM 43：眼罩 */
  async com_43(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(43)) {
      if (EraChara.get(target).cflag.get(344) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k2_com_kojo['com-43-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-43-2']();
        } else {
          await k2_com_kojo['com-43-3']();
        }
        EraChara.get(target).cflag.set(344, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).abl.get(21) || 0) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-43-4'](dict);
          EraChara.get(target).cflag.set(344, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).abl.get(21) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-43-5'](dict);
          EraChara.get(target).cflag.set(344, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-43-6'](dict);
          EraChara.get(target).cflag.set(344, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).abl.get(21) || 0) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-43-7'](dict);
          EraChara.get(target).cflag.set(344, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).abl.get(21) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-43-8']();
          EraChara.get(target).cflag.set(344, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-43-9']();
          EraChara.get(target).cflag.set(344, 4);
        } else if (
          (EraChara.get(target).abl.get(21) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-43-10']();
          EraChara.get(target).cflag.set(344, 3);
        } else if (
          EraChara.get(target).cflag.get(344) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k2_com_kojo['com-43-11'](dict);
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
        await k2_com_kojo['com-43-12']();
        EraChara.get(target).cflag.set(380, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(380) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-43-13']();
        EraChara.get(target).cflag.set(380, 2);
      } else if (
        EraChara.get(target).cflag.get(380) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-43-14'](dict);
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
        if (EraChara.get(target).talent.get(76) === 1) {
          await k2_com_kojo['com-44-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-44-2']();
        } else {
          await k2_com_kojo['com-44-3']();
        }
        EraChara.get(target).cflag.set(345, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).abl.get(21) || 0) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-44-4'](dict);
          EraChara.get(target).cflag.set(345, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).abl.get(21) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-44-5'](dict);
          EraChara.get(target).cflag.set(345, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-44-6'](dict);
          EraChara.get(target).cflag.set(345, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).abl.get(21) || 0) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-44-7']();
          EraChara.get(target).cflag.set(345, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).abl.get(21) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-44-8']();
          EraChara.get(target).cflag.set(345, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-44-9']();
          EraChara.get(target).cflag.set(345, 4);
        } else if (
          (EraChara.get(target).abl.get(21) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-44-10'](dict);
          EraChara.get(target).cflag.set(345, 3);
        } else if (
          EraChara.get(target).cflag.get(345) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k2_com_kojo['com-44-11']();
          EraChara.get(target).cflag.set(345, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(44) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(385) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-44-12']();
        EraChara.get(target).cflag.set(385, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-44-13'](dict);
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-44-14'](dict);
        EraChara.get(target).cflag.set(385, 1);
      }
      return 0;
    }
  }

  /** COM 45：口塞 */
  async com_45(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(45)) {
      if (EraChara.get(target).cflag.get(346) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k2_com_kojo['com-45-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-45-2'](dict);
        } else {
          await k2_com_kojo['com-45-3']();
        }
        EraChara.get(target).cflag.set(346, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).abl.get(21) || 0) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-45-4'](dict);
          EraChara.get(target).cflag.set(346, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).abl.get(21) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-45-5'](dict);
          EraChara.get(target).cflag.set(346, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-45-6'](dict);
          EraChara.get(target).cflag.set(346, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).abl.get(21) || 0) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-45-7'](dict);
          EraChara.get(target).cflag.set(346, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).abl.get(21) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-45-8'](dict);
          EraChara.get(target).cflag.set(346, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-45-9'](dict);
          EraChara.get(target).cflag.set(346, 4);
        } else if (
          (EraChara.get(target).abl.get(21) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-45-10'](dict);
          EraChara.get(target).cflag.set(346, 3);
        } else if (
          EraChara.get(target).cflag.get(346) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k2_com_kojo['com-45-11'](dict);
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
        await k2_com_kojo['com-45-12']();
        EraChara.get(target).cflag.set(386, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-45-13']();
        EraChara.get(target).cflag.set(386, 2);
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-45-14'](dict);
        EraChara.get(target).cflag.set(386, 1);
      }
      return 0;
    }
  }

  /** COM 46：灌肠+肛塞 */
  async com_46(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(46)) {
      if (EraChara.get(target).cflag.get(347) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k2_com_kojo['com-46-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k2_com_kojo['com-46-2']();
        } else {
          await k2_com_kojo['com-46-3']();
        }
        EraChara.get(target).cflag.set(347, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).abl.get(3) || 0) >= 3 &&
          (EraChara.get(target).abl.get(21) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-46-4']();
          EraChara.get(target).cflag.set(347, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-46-5']();
          EraChara.get(target).cflag.set(347, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).abl.get(3) || 0) >= 3 &&
          (EraChara.get(target).abl.get(21) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-46-6']();
          EraChara.get(target).cflag.set(347, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-46-7']();
          EraChara.get(target).cflag.set(347, 4);
        } else if (
          (EraChara.get(target).abl.get(3) || 0) >= 3 &&
          (EraChara.get(target).abl.get(21) || 0) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k2_com_kojo['com-46-8']();
          EraChara.get(target).cflag.set(347, 3);
        } else if (
          EraChara.get(target).cflag.get(347) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k2_com_kojo['com-46-9']();
          EraChara.get(target).cflag.set(347, 2);
        }
        return 0;
      }
    }
    if (EraChara.get(target).tequip.get(46) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(386) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-46-10']();
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-46-11']();
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-46-12'](dict);
      }
      return 0;
    }
  }

  /** COM 55：放置ＰＬＡＹ */
  async com_55(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(356) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k2_com_kojo['com-55-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-55-2'](dict);
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-55-3'](dict);
      } else {
        await k2_com_kojo['com-55-4'](dict);
      }
      await era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k2_com_kojo['com-55-5'](dict);
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k2_com_kojo['com-55-6'](dict);
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k2_com_kojo['com-55-7'](dict);
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k2_com_kojo['com-55-8'](dict);
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k2_com_kojo['com-55-9'](dict);
      }

      if (EraChara.get(target).tequip.get(16)) {
        k2_com_kojo['com-55-10'](dict);
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k2_com_kojo['com-55-11'](dict);
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k2_com_kojo['com-55-12'](dict);
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k2_com_kojo['com-55-13'](dict);
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k2_com_kojo['com-55-14'](dict);
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k2_com_kojo['com-55-15'](dict);
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k2_com_kojo['com-55-16'](dict);
      }
      EraChara.get(target).cflag.set(356, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k2_com_kojo['com-55-17'](dict);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-55-18']();
        await era.printAndWait(
          `${player_name}的手被拉住，${target_name}的眼睛因为发情而湿润了……`,
        );
        EraChara.get(target).cflag.set(356, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-55-19']();
        EraChara.get(target).cflag.set(356, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-55-20'](dict);
        EraChara.get(target).cflag.set(356, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-55-21'](dict);
        EraChara.get(target).cflag.set(356, 3);
      } else if (
        EraChara.get(target).cflag.get(356) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-55-22'](dict);
        EraChara.get(target).cflag.set(356, 2);
      }
      await era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k2_com_kojo['com-55-23'](dict);
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k2_com_kojo['com-55-24'](dict);
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k2_com_kojo['com-55-25'](dict);
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k2_com_kojo['com-55-26'](dict);
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k2_com_kojo['com-55-27'](dict);
      }

      if (EraChara.get(target).tequip.get(16)) {
        k2_com_kojo['com-55-28'](dict);
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k2_com_kojo['com-55-29'](dict);
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k2_com_kojo['com-55-30'](dict);
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k2_com_kojo['com-55-31'](dict);
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k2_com_kojo['com-55-32'](dict);
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k2_com_kojo['com-55-33'](dict);
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k2_com_kojo['com-55-34'](dict);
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
        k2_com_kojo['com-56-1'](dict);
        if (
          rand_n(3) === 0 &&
          (EraChara.get(target).talent.get(89) ||
            (EraChara.get(target).abl.get(17) || 0) >= 5)
        ) {
          // 同一行输出：无后缀 PRINTFORM 连续不换行，
          // 末行 PRINTFORML 才收行。SIF ABL:31 >= 3 只护住
          // 那一段——条件提到语句外当取值，文本留在输出语句里（#625）
          const masturbation_note =
            (EraChara.get(target).abl.get(31) || 0) >= 3;
          await era.print(
            `于是${target_name}将自己的本名、之前的性体验` +
              (masturbation_note ? '还有一个人手淫的时候想着谁之类的' : '') +
              `面带微笑的说了出来……`,
          );
          await k2_com_kojo['com-56-2'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          k2_com_kojo['com-56-3'](dict);
          await k2_com_kojo['com-56-4'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          k2_com_kojo['com-56-5'](dict);
          await k2_com_kojo['com-56-6'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            (EraChara.get(target).abl.get(11) || 0) >= 5)
        ) {
          k2_com_kojo['com-56-7'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          (EraChara.get(target).abl.get(10) || 0) >= 3 ||
          (EraChara.get(target).abl.get(11) || 0) >= 4 ||
          (EraChara.get(target).abl.get(17) || 0) >= 2
        ) {
          k2_com_kojo['com-56-8'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k2_com_kojo['com-56-9'](dict);
        }
      } else {
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            (EraChara.get(target).abl.get(10) || 0) >= 5) &&
          era_tflag.get(60)
        ) {
          await era.print(
            `${target_name}一边淫靡地扭动着腰臀，一边与${player_name}说着情话。`,
          );
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            (EraChara.get(target).abl.get(11) || 0) >= 5) &&
          era_tflag.get(60)
        ) {
          await era.print(
            `${target_name}一边淫靡地扭动着腰臀，一边继续对${player_name}说着下流的话语。`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            (EraChara.get(target).abl.get(10) || 0) >= 5 ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).talent.get(76)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 同一行输出：无后缀 PRINTFORM/
          // PRINT 连续不换行，末行 PRINTFORML 才收行。前段工具档与
          // ELSE 三档互斥——条件提到语句外当取值，文本留在输出语句里（#625）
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
            `${target_name}一边竭力按捺住` +
              (overwhelmed_by_tool
                ? '快乐的'
                : overwhelmed_by_pain
                  ? '痛苦的'
                  : '自己的') +
              `声音，一边努力地回应着${player_name}。`,
          );
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.print(
            `${target_name}一边淫靡地扭动着腰臀，一边与${player_name}说着下流的话。`,
          );
          await k2_com_kojo['com-56-10']();
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          (EraChara.get(target).abl.get(10) || 0) >= 5
        ) {
          k2_com_kojo['com-56-11'](dict);
          await k2_com_kojo['com-56-12']();
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          (EraChara.get(target).abl.get(10) || 0) >= 3
        ) {
          await era.print(`${target_name}唯唯诺诺的回应着${player_name}。`);
          await k2_com_kojo['com-56-13']();
        } else {
          k2_com_kojo['com-56-14'](dict);
        }
      }
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53) === 1) {
        k2_com_kojo['com-56-15'](dict);
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            (EraChara.get(target).abl.get(10) || 0) >= 5) &&
          era_tflag.get(60)
        ) {
          k2_com_kojo['com-56-16'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            (EraChara.get(target).abl.get(11) || 0) >= 5) &&
          era_tflag.get(60)
        ) {
          k2_com_kojo['com-56-17'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          rand_n(3) === 0 &&
          (EraChara.get(target).talent.get(89) ||
            (EraChara.get(target).abl.get(17) || 0) >= 5)
        ) {
          // 同组的一整行（#625）
          const masturbation_note =
            (EraChara.get(target).abl.get(31) || 0) >= 3;
          await era.print(
            `于是${target_name}将自己的本名、之前的性体验` +
              (masturbation_note ? '还有一个人手淫的时候想着谁之类的' : '') +
              `面带微笑的说了出来……`,
          );
          k2_com_kojo['com-56-18'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          k2_com_kojo['com-56-19'](dict);
          await k2_com_kojo['com-56-20'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          k2_com_kojo['com-56-21'](dict);
          await k2_com_kojo['com-56-22'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            (EraChara.get(target).abl.get(11) || 0) >= 5)
        ) {
          k2_com_kojo['com-56-23'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          (EraChara.get(target).abl.get(10) || 0) >= 3 ||
          (EraChara.get(target).abl.get(11) || 0) >= 4 ||
          (EraChara.get(target).abl.get(17) || 0) >= 2
        ) {
          k2_com_kojo['com-56-24'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k2_com_kojo['com-56-25'](dict);
        }
      } else {
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            (EraChara.get(target).abl.get(10) || 0) >= 5) &&
          era_tflag.get(60)
        ) {
          await era.print(
            `${target_name}一边淫靡地扭动着腰臀，一边与${player_name}说着情话。`,
          );
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            (EraChara.get(target).abl.get(11) || 0) >= 5) &&
          era_tflag.get(60)
        ) {
          await era.print(
            `${target_name}一边淫靡地扭动着腰臀，一边继续对${player_name}说着下流的话语。`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            (EraChara.get(target).abl.get(10) || 0) >= 5 ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).talent.get(76)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 同组的一整行（#625）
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
            `${target_name}一边竭力按捺住` +
              (overwhelmed_by_tool
                ? '快乐的'
                : overwhelmed_by_pain
                  ? '痛苦的'
                  : '自己的') +
              `声音，一边努力地回应着${player_name}。`,
          );
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await era.print(
            `${target_name}一边淫靡地扭动着腰臀，一边与${player_name}说着下流的话。`,
          );
          await k2_com_kojo['com-56-26']();
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          (EraChara.get(target).abl.get(10) || 0) >= 5
        ) {
          k2_com_kojo['com-56-27'](dict);
          await k2_com_kojo['com-56-28']();
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          (EraChara.get(target).abl.get(10) || 0) >= 3
        ) {
          await era.print(`${target_name}唯唯诺诺的回应着${player_name}。`);
          await k2_com_kojo['com-56-29']();
        } else {
          k2_com_kojo['com-56-30'](dict);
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
        await era.printAndWait(
          `${target_name}和${player_name}在彼此的胯下互相舔弄着。${target_name}在小穴快感的不断刺激下，紧紧含住阴茎吮吸着。`,
        );
        await k2_com_kojo['com-69-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(
          `${target_name}和${player_name}在彼此的胯下互相舔弄着。${target_name}忍受着小穴传来的快感专心舔弄着阴茎。`,
        );
        await k2_com_kojo['com-69-2']();
      } else if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await era.printAndWait(
          `${target_name}和${player_name}在彼此的胯下互相舔弄着。${target_name}被小穴传来的快感击溃，发出淫乱的求饶声。`,
        );
        await k2_com_kojo['com-69-3']();
      } else {
        await era.printAndWait(
          `${target_name}和${player_name}在彼此的胯下互相舔弄着。${target_name}被下身连绵不断的快感刺激到连屁股都颤抖起来。`,
        );
        await k2_com_kojo['com-69-4']();
      }
      EraChara.get(target).cflag.set(364, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}和${player_name}在彼此的胯下互相舔弄着。${target_name}在小穴快感的不断刺激下，紧紧含住阴茎吮吸着。`,
        );
        await k2_com_kojo['com-69-5'](dict);
        EraChara.get(target).cflag.set(364, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}和${player_name}在彼此的胯下互相舔弄着。${target_name}忍受着小穴传来的快感专心舔弄着阴茎。`,
        );
        await k2_com_kojo['com-69-6']();
        EraChara.get(target).cflag.set(364, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(364) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}和${player_name}在彼此的胯下互相舔弄着。${target_name}被小穴传来的快感击溃，发出淫乱的求饶声。`,
        );
        await k2_com_kojo['com-69-7']();
        EraChara.get(target).cflag.set(364, 3);
      } else if (
        EraChara.get(target).cflag.get(364) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait(
          `${target_name}和${player_name}在彼此的胯下互相舔弄着。${target_name}被下身连绵不断的快感刺激到连屁股都颤抖起来。`,
        );
        await k2_com_kojo['com-69-8']();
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
      if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await k2_com_kojo['com-80-1']();
        await era.printAndWait(
          `${target_name}骤然被${player_name}的阴茎插到了喉咙深处，眼皮不停地颤动起来……`,
        );
      } else {
        await k2_com_kojo['com-80-2'](dict);
      }
      EraChara.get(target).cflag.set(381, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(381) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-80-3'](dict);
        EraChara.get(target).cflag.set(381, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).abl.get(16) || 0) >= 5 &&
        (EraChara.get(target).cflag.get(381) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-80-4']();
        await era.printAndWait(
          `${target_name}被强按住头部仍然在微弱地反抗着，被${player_name}的阴茎插进嘴里后却用舌头紧紧地缠了上来……`,
        );
        EraChara.get(target).cflag.set(381, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(381) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-80-5']();
        await era.printAndWait(
          `${target_name}一边翻着白眼一边仍努力地用喉咙深处侍奉着${player_name}的阴茎……`,
        );
        EraChara.get(target).cflag.set(381, 3);
      } else if (
        EraChara.get(target).cflag.get(381) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-80-6']();
        await era.printAndWait(
          `${target_name}翻着白眼拼命地想向外吐${player_name}的阴茎……`,
        );
        EraChara.get(target).cflag.set(381, 2);
      }
      return 0;
    }
  }

  /** COM 87：穿环 */
  async com_87(rand) {
    const { target } = bind_ctx(rand);
    let P = piercing_state.p;

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(348) === 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).cflag.get(7) & P) {
          await k2_com_kojo['com-87-1'](dict);

          if (P === 1) {
            await k2_com_kojo['com-87-2'](dict);
          } else if (P === 2) {
            await k2_com_kojo['com-87-3'](dict);
          } else if (P === 4) {
            await k2_com_kojo['com-87-4'](dict);
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k2_com_kojo['com-87-5'](dict);
            } else {
              await k2_com_kojo['com-87-6'](dict);
            }
          } else await k2_com_kojo['com-87-7']({ ...dict, p: P });
        } else {
          await k2_com_kojo['com-87-8'](dict);
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).cflag.get(7) & P) {
          await k2_com_kojo['com-87-9'](dict);

          if (P === 1) {
            await k2_com_kojo['com-87-10'](dict);
          } else if (P === 2) {
            await k2_com_kojo['com-87-11'](dict);
          } else if (P === 4) {
            await k2_com_kojo['com-87-12'](dict);
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k2_com_kojo['com-87-13'](dict);
            } else {
              await k2_com_kojo['com-87-14'](dict);
            }
          } else await k2_com_kojo['com-87-15']({ ...dict, p: P });
        } else {
          await k2_com_kojo['com-87-16'](dict);
        }
      } else {
        if (EraChara.get(target).cflag.get(7) & P) {
          await k2_com_kojo['com-87-17'](dict);

          if (P === 1) {
            await k2_com_kojo['com-87-18'](dict);
          } else if (P === 2) {
            await k2_com_kojo['com-87-19'](dict);
          } else if (P === 4) {
            await k2_com_kojo['com-87-20'](dict);
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k2_com_kojo['com-87-21'](dict);
            } else {
              await k2_com_kojo['com-87-22'](dict);
            }
          } else await k2_com_kojo['com-87-23']({ ...dict, p: P });
        } else {
          await k2_com_kojo['com-87-24'](dict);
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
            await k2_com_kojo['com-87-25'](dict);
          } else if (P === 2) {
            await k2_com_kojo['com-87-26'](dict);
          } else if (P === 4) {
            await k2_com_kojo['com-87-27'](dict);
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k2_com_kojo['com-87-28'](dict);
            } else {
              await k2_com_kojo['com-87-29'](dict);
            }
          } else await k2_com_kojo['com-87-30']({ ...dict, p: P });
        } else {
          await k2_com_kojo['com-87-31'](dict);
        }
        EraChara.get(target).cflag.set(348, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await k2_com_kojo['com-87-32'](dict);
          } else if (P === 2) {
            await k2_com_kojo['com-87-33'](dict);
          } else if (P === 4) {
            await k2_com_kojo['com-87-34'](dict);
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k2_com_kojo['com-87-35'](dict);
            } else {
              await k2_com_kojo['com-87-36'](dict);
            }
          } else await k2_com_kojo['com-87-37']({ ...dict, p: P });
        } else {
          await k2_com_kojo['com-87-38'](dict);
        }
        EraChara.get(target).cflag.set(348, 3);
      } else if (
        EraChara.get(target).cflag.get(348) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P === 1) {
            await k2_com_kojo['com-87-39'](dict);
          } else if (P === 2) {
            await k2_com_kojo['com-87-40'](dict);
          } else if (P === 4) {
            await k2_com_kojo['com-87-41'](dict);
          } else if (P === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k2_com_kojo['com-87-42'](dict);
            } else {
              await k2_com_kojo['com-87-43'](dict);
            }
          } else await k2_com_kojo['com-87-44']({ ...dict, p: P });
        } else {
          await k2_com_kojo['com-87-45'](dict);
        }
        EraChara.get(target).cflag.set(348, 2);
      }
    }
    return 0;
  }

  /** COM 123：乳夹口交 */
  async com_123(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(360) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-123-1'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k2_com_kojo['com-123-2'](dict);
        }
        await k2_com_kojo['com-123-3']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-123-4'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k2_com_kojo['com-123-5'](dict);
        }
        await k2_com_kojo['com-123-6']();
      } else if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await k2_com_kojo['com-123-7'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k2_com_kojo['com-123-8']();
        }
        await k2_com_kojo['com-123-9']();
      } else {
        await k2_com_kojo['com-123-10'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k2_com_kojo['com-123-11']();
        }
        await k2_com_kojo['com-123-12']();
      }
      EraChara.get(target).cflag.set(360, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-123-13'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k2_com_kojo['com-123-14'](dict);
        }
        await k2_com_kojo['com-123-15']();
        EraChara.get(target).cflag.set(360, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-123-16'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k2_com_kojo['com-123-17'](dict);
        }
        await k2_com_kojo['com-123-18']();
        EraChara.get(target).cflag.set(360, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(360) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-123-19'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k2_com_kojo['com-123-20']();
        }
        await k2_com_kojo['com-123-21']();
        EraChara.get(target).cflag.set(360, 3);
      } else if (
        EraChara.get(target).cflag.get(360) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-123-22'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k2_com_kojo['com-123-23']();
        }
        await k2_com_kojo['com-123-24']();
        EraChara.get(target).cflag.set(360, 2);
      }
      return 0;
    }
  }

  /** COM 124：深喉 */
  async com_124(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(365) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-124-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-124-2'](dict);
      } else if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await k2_com_kojo['com-124-3'](dict);
      } else {
        await k2_com_kojo['com-124-4'](dict);
      }
      EraChara.get(target).cflag.set(365, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-124-5'](dict);
        EraChara.get(target).cflag.set(365, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-124-6'](dict);
        EraChara.get(target).cflag.set(365, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-124-7'](dict);
        EraChara.get(target).cflag.set(365, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-124-8'](dict);
        EraChara.get(target).cflag.set(365, 2);
      }
      return 0;
    }
  }

  /** COM 125：口交时自慰 */
  async com_125(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(361) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-125-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-125-2'](dict);
      } else if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await k2_com_kojo['com-125-3'](dict);
      } else {
        await k2_com_kojo['com-125-4'](dict);
      }
      EraChara.get(target).cflag.set(361, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-125-5'](dict);
        EraChara.get(target).cflag.set(361, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-125-6'](dict);
        EraChara.get(target).cflag.set(361, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(361) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-125-7'](dict);
        EraChara.get(target).cflag.set(361, 3);
      } else if (
        EraChara.get(target).cflag.get(361) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-125-8'](dict);
        EraChara.get(target).cflag.set(361, 2);
      }
      return 0;
    }
  }

  /** COM 126：手搓口交 */
  async com_126(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(362) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-126-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-126-2'](dict);
      } else if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await k2_com_kojo['com-126-3'](dict);
      } else {
        await k2_com_kojo['com-126-4'](dict);
      }
      EraChara.get(target).cflag.set(362, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-126-5'](dict);
        EraChara.get(target).cflag.set(362, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-126-6'](dict);
        EraChara.get(target).cflag.set(362, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(362) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-126-7'](dict);
        EraChara.get(target).cflag.set(362, 3);
      } else if (
        EraChara.get(target).cflag.get(362) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-126-8'](dict);
        EraChara.get(target).cflag.set(362, 2);
      }
      return 0;
    }
  }

  /** COM 127：真空口交 */
  async com_127(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(363) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k2_com_kojo['com-127-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k2_com_kojo['com-127-2'](dict);
      } else if ((EraChara.get(target).abl.get(16) || 0) >= 3) {
        await k2_com_kojo['com-127-3'](dict);
      } else {
        await k2_com_kojo['com-127-4'](dict);
      }
      EraChara.get(target).cflag.set(363, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-127-5'](dict);
        EraChara.get(target).cflag.set(363, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-127-6'](dict);
        EraChara.get(target).cflag.set(363, 4);
      } else if (
        (EraChara.get(target).abl.get(16) || 0) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k2_com_kojo['com-127-7'](dict);
        EraChara.get(target).cflag.set(363, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k2_com_kojo['com-127-8'](dict);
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
const kojo_message_com_2 = async (rand) => new KojoK2(2).kojo_message_com(rand);

// 模块装载即登记口上类（#859 起这是本模块唯一的启动副作用：分发按键查工厂，
// 事件接线在 kojo-system.js 一处完成）。
register_kojo(2, KojoK2);

module.exports = {
  KojoK2,
  kojo_message_com_2,
  dog_kojo_2,
  colosseum_kojo_2,
  k2_kojo2,
  self_kojo_k2,
  kojo_message_palamcng_2,
  kojo_message_markcng_2,
  benki_koujo_k2,
  dungeon_ryouzyoku_k2,
  dungeon_ryouzyoku_after_k2,
  dungeon_victory_k2,
  dungeon_attack_k2,
  ntr_koujo_k2,
  exucution_koujo_k2,
  museum_koujo_k2,
  banishment_koujo_k2,
  public_exucution_koujo_k2,
  grotesque_koujo_k2,
  enterenemy_koujo_k2,
  gohoubi_request_koujo_k2,
  gohoubi_after_koujo_k2,
  osioki_koujo_k2,
  gobi_koujo_k2,
};
