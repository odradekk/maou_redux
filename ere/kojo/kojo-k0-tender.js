/**
 * @file 慈爱性格口上 K0：指令口上的爱抚 / 舔阴 / 肛门爱抚 / 自慰 / 胸爱抚 / 接吻 / 自己扒开 / 插入手指 / 舔肛 / 振动宝石 / 壶虫 / 振动杖 / 肛门虫 / 阴蒂夹 / 乳头夹 / 榨乳器 / 肛珠 / 正常位 / 背后位 / 对面座位 / 背面座位 / 正常位肛交 / 背后位肛交 / 对面座位肛交 / 背面座位肛交 / 手淫 / 口交 / 乳交 / 股间性交 / 骑乘位 / 全身擦洗 / 骑乘位肛交 / 肛门侍奉 / 打屁股 / 鞭 / 针 / 眼罩 / 绳子 / 口塞 / 灌肠+肛塞 / 放置PLAY / 交谈 / 乳夹口交 / 口交时自慰 / 手搓口交 / 真空口交 / 六九式 / 深喉 / 强制口交 / 穿环分支（issue #231）。
 *
 * == 状态机（CFLAG:301，个位数推进） ==
 *
 * 与 K5 同构：初回 → 1；二回目以降按「淫乱(76) → 爱慕(85) → 屈服刻印Lv3
 * → Lv2 → それ以外(MARK:2 <= 1)」取首个命中，各支门槛 CFLAG:301 <=
 * 5/4/3/2/1，写入 6/5/4/3/2——FLAG:7 == 2（默认）时上限被旁路、同支每次
 * 出声；FLAG:7 == 1 时逐阶段各出一次声。无随机分支。
 *
 * 自慰（CFLAG:304）二回目以降按「淫乱+处女 → 淫乱+自慰中毒Lv3 → 淫乱+中毒不足
 * → 爱慕+处女 → 爱慕+中毒Lv3 → 爱慕+中毒不足 → 屈服Lv3+中毒Lv1 → それ以外」
 * 取首个命中；中毒 Lv3 支含拍摄拼接与 RAND:3/RAND:2。
 *
 * 头部检查顺序：死斗场 → 助手调教 → 口塞 → 失神 →
 * 崩坏 → 兽奸（专用口上）→ 触手。与 K3（兽奸在崩坏前）不同，各文件保持自己的顺序。
 *
 * 非调教入口已全部实现：PALAMCNG/MARKCNG（参数/刻印变动）、SELF_KOJO_K0
 * （调教后事件）、DUNGEON_RYOUZYOKU/AFTER/VICTORY/ATTACK（迷宫）、
 * BENKI（肉便器）、GOHOUBI_REQUEST/AFTER、OSIOKI、NTR、处刑系五入口、
 * COLOSSEUM（死斗场）、DOG（兽奸）、GOBI（语尾）。
 *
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

const { heart, self_call, self_call_first } = require('#/kojo/kojo-text');
const { gobi_text } = require('#/data/gobi-koujo-const');

const kojo_event = require('#/utils/self-kojo-event');
const era_flag = require('#/era-utils/era-flag');
const { KojoBase } = require('#/kojo/kojo-base');
const { register_kojo, run_select_com } = require('#/kojo/kojo-factory');
const { search_family } = require('#/system/chara/chara-family');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { PALAMLV } = require('#/data/palam-level-const');
const k0_banishment_kojo = require('#/kojo/kojo-k0-tender/banishment.kojo');
const k0_benki_kojo = require('#/kojo/kojo-k0-tender/benki.kojo');
const k0_colosseum_kojo = require('#/kojo/kojo-k0-tender/colosseum.kojo');
const k0_com_kojo = require('#/kojo/kojo-k0-tender/com.kojo');
const k0_dog_kojo = require('#/kojo/kojo-k0-tender/dog.kojo');
const k0_dungeon_attack_kojo = require('#/kojo/kojo-k0-tender/dungeon-attack.kojo');
const k0_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k0-tender/dungeon-ryouzyoku-after.kojo');
const k0_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k0-tender/dungeon-ryouzyoku.kojo');
const k0_dungeon_victory_kojo = require('#/kojo/kojo-k0-tender/dungeon-victory.kojo');
const k0_enterenemy_kojo = require('#/kojo/kojo-k0-tender/enterenemy.kojo');
const k0_event_end_kojo = require('#/kojo/kojo-k0-tender/event-end.kojo');
const k0_event_train_kojo = require('#/kojo/kojo-k0-tender/event-train.kojo');
const k0_exucution_kojo = require('#/kojo/kojo-k0-tender/exucution.kojo');
const k0_gohoubi_after_kojo = require('#/kojo/kojo-k0-tender/gohoubi-after.kojo');
const k0_gohoubi_request_kojo = require('#/kojo/kojo-k0-tender/gohoubi-request.kojo');
const k0_markcng_kojo = require('#/kojo/kojo-k0-tender/markcng.kojo');
const k0_museum_kojo = require('#/kojo/kojo-k0-tender/museum.kojo');
const k0_ntr_kojo = require('#/kojo/kojo-k0-tender/ntr.kojo');
const k0_osioski_kojo = require('#/kojo/kojo-k0-tender/osioski.kojo');
const k0_palamcng_kojo = require('#/kojo/kojo-k0-tender/palamcng.kojo');
const k0_public_exucution_kojo = require('#/kojo/kojo-k0-tender/public-exucution.kojo');
const k0_self_kojo_kojo = require('#/kojo/kojo-k0-tender/self-kojo.kojo');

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
 * k0_kojo2：无助手 / 非村娘助手时的二次调教开始口上。
 *
 * 崩坏 → 反抗刻印 Lv3 → 屈服 Lv0–3（均可叠故乡恋人 TALENT:317 == 4）→
 * 淫乱 RAND:3/RAND:2 → 爱慕 RAND:3/RAND:2。各支都要 FLAG:7 == 2。
 *
 * @param {function(number): number} [rand]
 * @returns {Promise<number>}
 */
async function k0_kojo2(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const target_name = chara_name(target);
  const player_name = chara_name(era_flag.player);

  const dict = {
    ...kojo_dict(target),
  };

  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    era.drawLine();
    await k0_event_train_kojo['repeat-1'](dict);
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();
    await k0_event_train_kojo['repeat-2']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 0 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) !== 1
  ) {
    era.drawLine();
    await k0_event_train_kojo['repeat-3'](dict);

    if (EraChara.get(target).talent.get(317) === 4) {
      await k0_event_train_kojo['repeat-4'](dict);
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 1 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) !== 1
  ) {
    era.drawLine();
    await k0_event_train_kojo['repeat-5']();

    if (EraChara.get(target).talent.get(317) === 4) {
      await k0_event_train_kojo['repeat-6'](dict);
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) !== 1
  ) {
    era.drawLine();
    await k0_event_train_kojo['repeat-7']();

    if (EraChara.get(target).talent.get(317) === 4) {
      await k0_event_train_kojo['repeat-8'](dict);
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) !== 1
  ) {
    era.drawLine();

    if (EraChara.get(target).talent.get(317) === 4) {
      await k0_event_train_kojo['repeat-9'](dict);
      await era.printAndWait(
        `${target_name}一边想着故乡的恋人一边抱住了${player_name}………`,
      );
    } else {
      await k0_event_train_kojo['repeat-10']();
      if (EraChara.get(target).talent.get(75) === 1) {
        await k0_event_train_kojo['repeat-11'](dict);
      }
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();

    if (rand_n(3) === 0) {
      await k0_event_train_kojo['repeat-12']();
      if ((EraChara.get(target).abl.get(32) || 0) >= 3) {
        await k0_event_train_kojo['repeat-13']();
      }
    } else if (rand_n(2) === 0) {
      await k0_event_train_kojo['repeat-14'](dict);
      if (EraChara.get(target).talent.get(75) === 1) {
        await k0_event_train_kojo['repeat-15']();
      }
    } else {
      await k0_event_train_kojo['repeat-16']();
      if ((EraChara.get(target).abl.get(32) || 0) >= 3) {
        await k0_event_train_kojo['repeat-17']();
      }
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();

    if (rand_n(3) === 0) {
      await k0_event_train_kojo['repeat-18']();
      if ((EraChara.get(target).abl.get(32) || 0) >= 3) {
        await k0_event_train_kojo['repeat-19']();
      }
    } else if (rand_n(2) === 0) {
      await k0_event_train_kojo['repeat-20']();
      if (EraChara.get(target).talent.get(75) === 1) {
        await k0_event_train_kojo['repeat-21'](dict);
      }
    } else {
      await k0_event_train_kojo['repeat-22']();
      if (EraChara.get(target).talent.get(75) === 1) {
        await k0_event_train_kojo['repeat-23']();
      }
    }
    return 1;
  }
  return 0;
}

// EVENTTRAIN NORMAL 档：初调教 / 魔族化 / NTR 再捕获 / 屈服刻印 /
// 淫乱 / 爱慕 / 崩坏 / 村娘助手 / 二次口上。抽成命名函数导出，测试可直调
// 单测检查（M1957：EVENTTRAIN 的 #PRI 会把 0 补成 2，事件链里 0 到不了
// NORMAL，只有直调才能隔离「总开关 == 0」这道检查）。
async function eventtrain_normal_k0(rand) {
  const target = era_flag.target;

  const assi = era_flag.assi;

  const dict = {
    ...kojo_dict(target),
    ASSI: chara_name(era_flag.assi),
    SELF_ASSI: self_call(assi),
  };

  if (era_flag.kojo_switch <= 0) {
    return 0;
  }
  if (EraChara.get(target).cflag.get(201) === 0) {
    era.drawLine();
    if (EraChara.get(target).talent.get(314) === 1) {
      await k0_event_train_kojo['event-train-1'](dict);
      EraChara.get(target).cflag.set(201, 1);
      return 1;
    } else if (EraChara.get(target).talent.get(314) === 2) {
      await k0_event_train_kojo['event-train-2'](dict);
      EraChara.get(target).cflag.set(201, 1);
      return 1;
    } else if (EraChara.get(target).talent.get(314) === 3) {
      await k0_event_train_kojo['event-train-3'](dict);
      EraChara.get(target).cflag.set(201, 1);
      return 1;
    } else if (EraChara.get(target).talent.get(314) === 4) {
      await k0_event_train_kojo['event-train-4'](dict);
      EraChara.get(target).cflag.set(201, 1);
      return 1;
    } else if (EraChara.get(target).talent.get(314) === 5) {
      await k0_event_train_kojo['event-train-5'](dict);
      EraChara.get(target).cflag.set(201, 1);
      return 1;
    } else if (EraChara.get(target).talent.get(314) === 6) {
      await k0_event_train_kojo['event-train-6'](dict);
      EraChara.get(target).cflag.set(201, 1);
      return 1;
    } else if (EraChara.get(target).talent.get(314) === 9) {
      await k0_event_train_kojo['event-train-7'](dict);
      EraChara.get(target).cflag.set(201, 1);
      EraChara.get(target).cflag.set(370, 1);
      return 1;
    } else if (EraChara.get(target).talent.get(314) === 10) {
      await k0_event_train_kojo['event-train-8'](dict);
      EraChara.get(target).cflag.set(201, 1);
      return 1;
    } else if (EraChara.get(target).talent.get(314) === 11) {
      await k0_event_train_kojo['event-train-9'](dict);
      EraChara.get(target).cflag.set(201, 1);
      return 1;
    } else {
      await k0_event_train_kojo['event-train-10'](dict);
      EraChara.get(target).cflag.set(201, 1);
      return 1;
    }
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).cflag.get(370) === 0 &&
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) !== 1
  ) {
    await k0_event_train_kojo['event-train-11'](dict);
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
      await k0_event_train_kojo['event-train-12'](dict);
      EraChara.get(target).cflag.set(650, 0);
    } else {
      era.drawLine();
      await k0_event_train_kojo['event-train-13'](dict);
      EraChara.get(target).cflag.set(650, 0);
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) === 1 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) !== 1
  ) {
    era.drawLine();
    await k0_event_train_kojo['event-train-14']();
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) !== 1
  ) {
    era.drawLine();
    await k0_event_train_kojo['event-train-15'](dict);
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) !== 1
  ) {
    era.drawLine();
    await k0_event_train_kojo['event-train-16']();
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).talent.get(314) !== 9
  ) {
    era.drawLine();
    await k0_event_train_kojo['event-train-17'](dict);
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) === 1
  ) {
    era.drawLine();
    if (EraChara.get(target).cflag.get(370) === 1) {
      await k0_event_train_kojo['event-train-18'](dict);
      if (EraChara.get(target).talent.get(0) === 1) {
        await k0_event_train_kojo['event-train-19'](dict);
      }
      if (EraChara.get(target).talent.get(0) === 1) {
        await k0_event_train_kojo['event-train-20'](dict);
      }
      await k0_event_train_kojo['event-train-21'](dict);
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      await k0_event_train_kojo['event-train-22'](dict);
      if (EraChara.get(target).talent.get(0) === 1) {
        await k0_event_train_kojo['event-train-23'](dict);
      }
      if (EraChara.get(target).talent.get(0) === 1) {
        await k0_event_train_kojo['event-train-24'](dict);
      }
      await k0_event_train_kojo['event-train-25'](dict);
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else {
      await k0_event_train_kojo['event-train-26'](dict);
      if (EraChara.get(target).talent.get(0) !== 1) {
        await k0_event_train_kojo['event-train-27'](dict);
      }
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    }
  } else if (
    EraChara.get(target).cflag.get(201) < 7 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(314) !== 9
  ) {
    era.drawLine();
    await k0_event_train_kojo['event-train-28'](dict);
    EraChara.get(target).cflag.set(201, 7);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).cflag.get(201) < 8 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(76) !== 1
  ) {
    era.drawLine();
    if (EraChara.get(target).cflag.get(370) === 1) {
      await k0_event_train_kojo['event-train-29'](dict);
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      await k0_event_train_kojo['event-train-30'](dict);
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else {
      await k0_event_train_kojo['event-train-31'](dict);
      if (EraChara.get(target).talent.get(0) === 1) {
        await k0_event_train_kojo['event-train-32'](dict);
      }
      if (EraChara.get(target).talent.get(0) === 1) {
        await k0_event_train_kojo['event-train-33']();
      }
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    }
  } else if (
    EraChara.get(target).talent.get(9) === 1 &&
    EraChara.get(target).cflag.get(201) < 9
  ) {
    era.drawLine();
    await k0_event_train_kojo['event-train-34'](dict);
    EraChara.get(target).cflag.set(201, 9);
    return 1;
  } else if (assi < 0) {
    await k0_kojo2(rand);
  } else if (assi === 17) {
    era.drawLine();
    if (EraChara.get(assi).talent.get(165)) {
      if (EraChara.get(target).cflag.get(202) === 0) {
        if (EraChara.get(target).talent.get(9) === 1) {
          await k0_event_train_kojo['event-train-35']();
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).cflag.get(201) >= 5
        ) {
          await k0_event_train_kojo['event-train-36'](dict);
          if (EraChara.get(assi).talent.get(76) === 1) {
            era.setColor('#ffccff');
          }
          await k0_event_train_kojo['event-train-37']();
          era.setColor('');
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).cflag.get(201) >= 7
        ) {
          await k0_event_train_kojo['event-train-38'](dict);
          if (EraChara.get(assi).talent.get(85) === 1) {
            era.setColor('#ffccff');
          }
          await k0_event_train_kojo['event-train-39']();
          era.setColor('');
        } else {
          await k0_event_train_kojo['event-train-40'](dict);
          era.setColor('#ffccff');
          await k0_event_train_kojo['event-train-41']();
          era.setColor('');
        }
        EraChara.get(target).cflag.set(202, 1);
        return 1;
      } else if (
        EraChara.get(target).cflag.get(202) === 1 &&
        era_flag.kojo_switch === 2
      ) {
        if (EraChara.get(target).talent.get(9) === 1) {
          await k0_event_train_kojo['event-train-42']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_event_train_kojo['event-train-43'](dict);
          if (EraChara.get(assi).talent.get(85) === 1) {
            era.setColor('#ffccff');
          }
          await k0_event_train_kojo['event-train-44']();
          era.setColor('');
          await k0_event_train_kojo['event-train-45'](dict);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k0_event_train_kojo['event-train-46'](dict);
          if (EraChara.get(assi).talent.get(76) === 1) {
            era.setColor('#ffccff');
          }
          await k0_event_train_kojo['event-train-47']();
          era.setColor('');
          await k0_event_train_kojo['event-train-48'](dict);
        } else {
          await k0_event_train_kojo['event-train-49'](dict);
          era.setColor('#ffccff');
          await k0_event_train_kojo['event-train-50']();
          era.setColor('');
          await k0_event_train_kojo['event-train-51']();
        }
        return 1;
      }
    } else {
      await k0_kojo2(rand);
    }
  } else {
    await k0_kojo2(rand);
  }
}

// EVENTEND NORMAL 档：调教结束口上。死亡（BASE:0 <= 0）跳过。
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

  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    era.drawLine();
    await k0_event_end_kojo['event-end-1'](dict);
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) !== 1
  ) {
    era.drawLine();
    await k0_event_end_kojo['event-end-2'](dict);
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) !== 1
  ) {
    era.drawLine();
    await k0_event_end_kojo['event-end-3']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) !== 1
  ) {
    era.drawLine();
    await k0_event_end_kojo['event-end-4']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) !== 1 &&
    EraChara.get(target).talent.get(76) !== 1
  ) {
    era.drawLine();
    await k0_event_end_kojo['event-end-5'](dict);
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();
    await k0_event_end_kojo['event-end-6']();
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    era.drawLine();
    await k0_event_end_kojo['event-end-7'](dict);
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();
    await k0_event_end_kojo['event-end-8']();
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    era.drawLine();
    await k0_event_end_kojo['event-end-9'](dict);
    return 1;
  }
  return 0;
}

/**
 * self_kojo_k0：调教后事件口上。按 TFLAG:13 分段：
 *   1 自慰（Q 1=助手/2=野狗/0=主人，CFLAG:261）、2 百合（CFLAG:262）、
 *   3 口交（CFLAG:263）、4 性交（CFLAG:264）、5 夜间（CFLAG:265）、
 *   6 卖出、998 寿命消灭（空 PRINTFORMW）。
 * 各段按素质分档、FLAG:7==2 旁路，推进 CFLAG:26x（个位数）。
 *
 * @param {number} [q] 自慰对象（EVENT_AFTERTRAIN 的 Q：1=助手/2=野狗/0=主人）
 * @returns {Promise<number>} 0
 */
async function self_kojo_k0(ctx, _rand) {
  const target = era_flag.target;
  // %SAVESTR:TARGET%

  // %SAVESTR:ASSI%
  // %CALLNAME:MASTER%
  // %SELF_CALL(TARGET)%

  const dict = {
    ...kojo_dict(target),
    ASSI: chara_name(era_flag.assi),
  };
  // %SELF_CALL_FIRST(TARGET)% 在本函数未使用，不定义 scf

  if (kojo_event.first_kiss_event === 1) {
    if (ctx.q === 1) {
      k0_self_kojo_kojo['self-kojo-1'](dict);
      await k0_self_kojo_kojo['self-kojo-2'](dict);
    } else if (ctx.q === 2) {
      k0_self_kojo_kojo['self-kojo-3']();
      await k0_self_kojo_kojo['self-kojo-4'](dict);
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        ((EraChara.get(target).cflag.get(261) || 0) < 4 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_self_kojo_kojo['self-kojo-5']();
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        ((EraChara.get(target).cflag.get(261) || 0) < 3 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_self_kojo_kojo['self-kojo-6']();
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        (EraChara.get(target).abl.get(31) || 0) >= 3 &&
        ((EraChara.get(target).cflag.get(261) || 0) < 2 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_self_kojo_kojo['self-kojo-7']();
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        (EraChara.get(target).cflag.get(261) || 0) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_self_kojo_kojo['self-kojo-8']();
        EraChara.get(target).cflag.set(261, 1);
      }
    }
  }

  if (kojo_event.first_kiss_event === 2) {
    if (
      EraChara.get(target).talent.get(76) &&
      ((EraChara.get(target).cflag.get(262) || 0) < 5 ||
        era_flag.kojo_switch === 2)
    ) {
      await k0_self_kojo_kojo['self-kojo-9']();
      EraChara.get(target).cflag.set(262, 5);
    } else if (
      EraChara.get(target).talent.get(85) &&
      ((EraChara.get(target).cflag.get(262) || 0) < 4 ||
        era_flag.kojo_switch === 2)
    ) {
      await k0_self_kojo_kojo['self-kojo-10']();
      EraChara.get(target).cflag.set(262, 4);
    } else if (
      (EraChara.get(target).abl.get(33) || 0) >= 3 &&
      ((EraChara.get(target).cflag.get(262) || 0) < 3 ||
        era_flag.kojo_switch === 2)
    ) {
      await k0_self_kojo_kojo['self-kojo-11']();
      EraChara.get(target).cflag.set(262, 3);
    } else if (
      (EraChara.get(target).abl.get(22) || 0) >= 3 &&
      ((EraChara.get(target).cflag.get(262) || 0) < 2 ||
        era_flag.kojo_switch === 2)
    ) {
      await k0_self_kojo_kojo['self-kojo-12']();
      EraChara.get(target).cflag.set(262, 2);
    } else if (
      (EraChara.get(target).cflag.get(262) || 0) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k0_self_kojo_kojo['self-kojo-13']();
      EraChara.get(target).cflag.set(262, 1);
    }
  }

  if (kojo_event.first_kiss_event === 3) {
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      ((EraChara.get(target).cflag.get(263) || 0) < 3 ||
        era_flag.kojo_switch === 2)
    ) {
      await k0_self_kojo_kojo['self-kojo-14'](dict);
      if ((EraChara.get(target).abl.get(32) || 0) >= 3) {
        await k0_self_kojo_kojo['self-kojo-15']();
      }
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      ((EraChara.get(target).cflag.get(263) || 0) < 3 ||
        era_flag.kojo_switch === 2)
    ) {
      await k0_self_kojo_kojo['self-kojo-16'](dict);
      if ((EraChara.get(target).abl.get(32) || 0) >= 3) {
        await k0_self_kojo_kojo['self-kojo-17'](dict);
      }
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      (EraChara.get(target).abl.get(16) || 0) >= 5 &&
      ((EraChara.get(target).cflag.get(263) || 0) < 2 ||
        era_flag.kojo_switch === 2)
    ) {
      await k0_self_kojo_kojo['self-kojo-18']();
      if ((EraChara.get(target).abl.get(32) || 0) >= 3) {
        await k0_self_kojo_kojo['self-kojo-19']();
      }
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      (EraChara.get(target).cflag.get(263) || 0) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k0_self_kojo_kojo['self-kojo-20']();
      EraChara.get(target).cflag.set(263, 1);
    }
  }

  if (kojo_event.first_kiss_event === 4) {
    if (
      (EraChara.get(target).abl.get(2) || 0) >= 4 &&
      ((EraChara.get(target).cflag.get(264) || 0) < 2 ||
        era_flag.kojo_switch === 2)
    ) {
      await k0_self_kojo_kojo['self-kojo-21']();
      if (EraChara.get(target).talent.get(75) === 1) {
        await k0_self_kojo_kojo['self-kojo-22'](dict);
      }
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      (EraChara.get(target).cflag.get(264) || 0) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k0_self_kojo_kojo['self-kojo-23']();
      EraChara.get(target).cflag.set(264, 1);
    }
  }

  if (kojo_event.first_kiss_event === 5) {
    if (
      (EraChara.get(target).cflag.get(265) || 0) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k0_self_kojo_kojo['self-kojo-24']();
      if (EraChara.get(target).talent.get(75) === 1) {
        await k0_self_kojo_kojo['self-kojo-25'](dict);
      }
      EraChara.get(target).cflag.set(265, 1);
    }
  }

  if (kojo_event.first_kiss_event === 6) {
    if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).mark.get(3) || 0) < 3
    ) {
      await k0_self_kojo_kojo['self-kojo-26'](dict);
      await era.printAndWait('');
      await k0_self_kojo_kojo['self-kojo-27']();
    } else if ((EraChara.get(target).mark.get(3) || 0) === 3) {
      await k0_self_kojo_kojo['self-kojo-28']();
    } else if (EraChara.get(target).talent.get(76)) {
      await k0_self_kojo_kojo['self-kojo-29'](dict);
    } else {
      await k0_self_kojo_kojo['self-kojo-30']();
    }
    era.print('');
    if (EraChara.get(target).talent.get(122) !== 1) {
      await sell_maturo_k0(target, {
        rand: _rand,
        price: ctx.sale_price || undefined,
      }); // CALL SELL_MATURO_K0
    }
  }

  if (kojo_event.first_kiss_event === 11) {
    if ((EraChara.get(target).cflag.get(271) || 0) == 0) {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k0_self_kojo_kojo['self-kojo-31'](dict);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(102) || 0) === 1
      ) {
        await k0_self_kojo_kojo['self-kojo-32'](dict);
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 2) {
        await k0_self_kojo_kojo['self-kojo-33']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 3) {
        await k0_self_kojo_kojo['self-kojo-34']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 4) {
        await k0_self_kojo_kojo['self-kojo-35']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k0_self_kojo_kojo['self-kojo-36'](dict);
        } else {
          await k0_self_kojo_kojo['self-kojo-37']();
        }
      } else if ((EraChara.get(target).cflag.get(102) || 0) == 7) {
        await k0_self_kojo_kojo['self-kojo-38']();
      } else {
        await k0_self_kojo_kojo['self-kojo-39']();
      }
      EraChara.get(target).cflag.set(271, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k0_self_kojo_kojo['self-kojo-40'](dict);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(102) || 0) === 1
      ) {
        await k0_self_kojo_kojo['self-kojo-41'](dict);
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 2) {
        await k0_self_kojo_kojo['self-kojo-42']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 3) {
        await k0_self_kojo_kojo['self-kojo-43']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 4) {
        await k0_self_kojo_kojo['self-kojo-44']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k0_self_kojo_kojo['self-kojo-45'](dict);
        } else {
          await k0_self_kojo_kojo['self-kojo-46']();
        }
      } else if ((EraChara.get(target).cflag.get(102) || 0) == 7) {
        await k0_self_kojo_kojo['self-kojo-47']();
      } else {
        await k0_self_kojo_kojo['self-kojo-48']();
      }
    }
  }

  if (kojo_event.first_kiss_event === 12) {
    if ((EraChara.get(target).cflag.get(272) || 0) == 0) {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k0_self_kojo_kojo['self-kojo-49'](dict);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(102) || 0) === 1
      ) {
        await k0_self_kojo_kojo['self-kojo-50']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 2) {
        await k0_self_kojo_kojo['self-kojo-51']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 3) {
        await k0_self_kojo_kojo['self-kojo-52']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 4) {
        await k0_self_kojo_kojo['self-kojo-53']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k0_self_kojo_kojo['self-kojo-54'](dict);
        } else {
          await k0_self_kojo_kojo['self-kojo-55'](dict);
        }
      } else if ((EraChara.get(target).cflag.get(102) || 0) == 7) {
        await k0_self_kojo_kojo['self-kojo-56']();
      } else {
        await k0_self_kojo_kojo['self-kojo-57']();
      }
      EraChara.get(target).cflag.set(272, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k0_self_kojo_kojo['self-kojo-58'](dict);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(102) || 0) === 1
      ) {
        await k0_self_kojo_kojo['self-kojo-59']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 2) {
        await k0_self_kojo_kojo['self-kojo-60']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 3) {
        await k0_self_kojo_kojo['self-kojo-61']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 4) {
        await k0_self_kojo_kojo['self-kojo-62']();
      } else if ((EraChara.get(target).cflag.get(102) || 0) === 5) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k0_self_kojo_kojo['self-kojo-63'](dict);
        } else {
          await k0_self_kojo_kojo['self-kojo-64'](dict);
        }
      } else if ((EraChara.get(target).cflag.get(102) || 0) == 7) {
        await k0_self_kojo_kojo['self-kojo-65']();
      } else {
        await k0_self_kojo_kojo['self-kojo-66']();
      }
    }
  }

  if (kojo_event.first_kiss_event === 13) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      if (EraChara.get(target).talent.get(153)) {
        await k0_self_kojo_kojo['self-kojo-67'](dict);
      } else if (EraChara.get(target).talent.get(154)) {
        await k0_self_kojo_kojo['self-kojo-68'](dict);
      }
    }
    EraChara.get(target).cflag.set(273, 1);
  }

  if (kojo_event.first_kiss_event === 14) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      await k0_self_kojo_kojo['self-kojo-69']();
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

/**
 * dungeon_ryouzyoku_k0：迷宫凌辱前的口上。
 *
 * 处女（TALENT:0）与非处女分支；每支按 淫乱/献身（21/22）→
 * 胆怯/淫荡/易陷落（17/31/36）→ 强气/男胜/好色（11/12/15/30/34）→
 * 恋慕/献身爱（10/26）→ それ以外 分档；处女支含 EXP:1/22 追加。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function dungeon_ryouzyoku_k0() {
  /* eslint-disable no-irregular-whitespace -- 台词含全角空格（DUNGEON_RYOUZYOKU 段，多行模板内无法逐行 disable） */
  const target = era_flag.target;
  // %SELF_CALL(TARGET)%

  const dict = {
    ...kojo_dict(target),
  };
  if (EraChara.get(target).talent.get(0) === 1) {
    await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1'](dict);

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']();
      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-3']();

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-4']();
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-5']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-6']();
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-7']();
    } else {
      await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-8']();
    }
  } else {
    await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-9'](dict);

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-10']();
      return 0;
    } else if (
      EraChara.get(target).talent.get(17) === 1 ||
      EraChara.get(target).talent.get(31) === 1 ||
      EraChara.get(target).talent.get(36) === 1
    ) {
      await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-11'](dict);

      if (
        EraChara.get(target).talent.get(106) === 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-12']();
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-13']();
      }
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-14']();
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-15']();
    } else {
      await k0_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-16']();
    }
  }

  return 0;
}
/* eslint-enable no-irregular-whitespace */

/**
 * dungeon_ryouzyoku_after_k0：迷宫凌辱后的口上。
 *
 * 处女/非处女分支；EXP:0/1/20/22 超 20 的追加台词（肛门崩坏、
 * 吞精、喝尿等）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function dungeon_ryouzyoku_after_k0() {
  const target = era_flag.target;
  // %SAVESTR:TARGET%

  const dict = {
    ...kojo_dict(target),
  };

  if (EraChara.get(target).talent.get(0) === 1) {
    await k0_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k0_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']();
      return 0;
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k0_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3'](dict);
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k0_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k0_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']();
    }
  } else {
    await k0_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']();

    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k0_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']();
      return 0;
    }

    if (EraChara.get(target).exp.get(0) > 20) {
      await k0_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8'](dict);
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k0_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9'](dict);
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k0_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-10']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k0_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-11']();
    }
  }
}

/**
 * gohoubi_request_koujo_k0：奖赏请求口上（CFLAG:504 分档 0-9）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function gohoubi_request_koujo_k0(cid) {
  const target = cid;
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%

  const dict = {
    ...kojo_dict(target),
  };

  if ((EraChara.get(target).cflag.get(504) || 0) === 0) {
    await k0_gohoubi_request_kojo['gohoubi-request-1'](dict);
  } else if (
    (EraChara.get(target).cflag.get(504) || 0) === 1 ||
    (EraChara.get(target).cflag.get(504) || 0) === 2 ||
    (EraChara.get(target).cflag.get(504) || 0) === 3
  ) {
    // 同一行输出：「…打倒勇者的话…」、504 的三选一
    // 与收尾都不换行。条件是纯读，提到语句外当取值（#624）
    const request_kind = EraChara.get(target).cflag.get(504) || 0;
    await era.printAndWait(
      `「要是${sc()}打倒勇者的话…` +
        (request_kind === 1
          ? '可以奖励我与犬'
          : request_kind === 2
            ? '可以奖励我与猪'
            : '可以奖励我与马') +
        '做爱吗…？」',
    );
  } else if ((EraChara.get(target).cflag.get(504) || 0) === 4) {
    await k0_gohoubi_request_kojo['gohoubi-request-2']();
  } else if ((EraChara.get(target).cflag.get(504) || 0) === 5) {
    await k0_gohoubi_request_kojo['gohoubi-request-3']();
  } else if ((EraChara.get(target).cflag.get(504) || 0) === 6) {
    await k0_gohoubi_request_kojo['gohoubi-request-4']();
  } else if ((EraChara.get(target).cflag.get(504) || 0) === 7) {
    await k0_gohoubi_request_kojo['gohoubi-request-5']();
  } else if ((EraChara.get(target).cflag.get(504) || 0) === 8) {
    await k0_gohoubi_request_kojo['gohoubi-request-6']();
  } else if ((EraChara.get(target).cflag.get(504) || 0) === 9) {
    await k0_gohoubi_request_kojo['gohoubi-request-7']();
  }
}

/**
 * gohoubi_after_koujo_k0：奖赏结算后口上（choice 分档 0-9，CFLAG:504 追加）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function gohoubi_after_koujo_k0(cid, choice) {
  const target = cid;
  // %SELF_CALL(TARGET)%

  const dict = {
    ...kojo_dict(target),
    CID_NAME: chara_name(cid),
  };

  if (choice === 0) {
    await k0_gohoubi_after_kojo['gohoubi-after-1']();
  } else if (choice === 1) {
    await k0_gohoubi_after_kojo['gohoubi-after-2']();
  } else if (choice === 2) {
    if ((EraChara.get(target).cflag.get(504) || 0) === 0) {
      await k0_gohoubi_after_kojo['gohoubi-after-3'](dict); // %SAVESTR:A%
    } else if ((EraChara.get(target).cflag.get(504) || 0) === 1) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k0_gohoubi_after_kojo['gohoubi-after-4']();
      } else {
        await k0_gohoubi_after_kojo['gohoubi-after-5']();
      }
    } else if ((EraChara.get(target).cflag.get(504) || 0) === 2) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k0_gohoubi_after_kojo['gohoubi-after-6']();
      } else {
        await k0_gohoubi_after_kojo['gohoubi-after-7']();
      }
    } else if ((EraChara.get(target).cflag.get(504) || 0) === 3) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k0_gohoubi_after_kojo['gohoubi-after-8']();
      } else {
        await k0_gohoubi_after_kojo['gohoubi-after-9']();
      }
    } else if ((EraChara.get(target).cflag.get(504) || 0) === 4) {
      await k0_gohoubi_after_kojo['gohoubi-after-10']();
    } else if ((EraChara.get(target).cflag.get(504) || 0) === 5) {
      if (EraChara.get(target).abl.get(2) > EraChara.get(target).abl.get(3)) {
        await k0_gohoubi_after_kojo['gohoubi-after-11']();
      } else {
        await k0_gohoubi_after_kojo['gohoubi-after-12']();
      }
    } else if ((EraChara.get(target).cflag.get(504) || 0) === 6) {
      await k0_gohoubi_after_kojo['gohoubi-after-13']();
    } else if ((EraChara.get(target).cflag.get(504) || 0) === 7) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k0_gohoubi_after_kojo['gohoubi-after-14']();
      } else {
        await k0_gohoubi_after_kojo['gohoubi-after-15']();
      }
    } else if ((EraChara.get(target).cflag.get(504) || 0) === 8) {
      await k0_gohoubi_after_kojo['gohoubi-after-16']();
    } else if ((EraChara.get(target).cflag.get(504) || 0) === 9) {
      if (EraChara.get(target).abl.get(2) > EraChara.get(target).abl.get(3)) {
        await k0_gohoubi_after_kojo['gohoubi-after-17'](dict);
      } else {
        await k0_gohoubi_after_kojo['gohoubi-after-18']();
      }
    }
  }
}

/**
 * osioski_koujo_k0：惩罚口上（choice 分档 0-9，ABL 门槛分档）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function osioski_koujo_k0(cid, choice) {
  const target = cid;
  // %SELF_CALL(TARGET)%

  const dict = {
    ...kojo_dict(target),
  };

  if (choice === 0) {
    await k0_osioski_kojo['osioski-1']();
  } else if (choice === 1) {
    if (EraChara.get(target).abl.get(21) >= 3) {
      await k0_osioski_kojo['osioski-2']();
    } else {
      await k0_osioski_kojo['osioski-3']();
    }
  } else if (choice === 2) {
    if (EraChara.get(target).abl.get(17) >= 4) {
      await k0_osioski_kojo['osioski-4'](dict);
    } else {
      await k0_osioski_kojo['osioski-5'](dict);
    }
  } else if (choice === 3) {
    if (EraChara.get(target).abl.get(17) >= 6) {
      await k0_osioski_kojo['osioski-6']();
    } else {
      await k0_osioski_kojo['osioski-7']();
    }
  } else if (choice === 4) {
    if (EraChara.get(target).abl.get(21) >= 3) {
      await k0_osioski_kojo['osioski-8']();
    } else {
      await k0_osioski_kojo['osioski-9']();
    }
  } else if (choice === 5) {
    if (
      EraChara.get(target).talent.get(88) === 1 ||
      EraChara.get(target).talent.get(76) === 1
    ) {
      await k0_osioski_kojo['osioski-10'](dict);
    } else {
      await k0_osioski_kojo['osioski-11']();
    }
  } else await k0_osioski_kojo['osioski-12']({ ...dict, choice: choice });
}

/**
 * benki_koujo_k0：肉便器配信口上（FLAG:62 分档 0-10 × FLAG:63/素质）。
 *
 * 常识改写四支（FLAG:62 = 3/4/5/6）的首句由三行拼成一行输出：
 * 前三处前缀是「和…」、第四处是「给予」，
 * 对象名经 BENKI_PLAYER_NAME、
 * 收尾再换行。ere 一次 era.printAndWait 输出整行，名字按
 * ${benki_player_name()} 插进 CALL 的位置（#599；真身 ere/system/train/benki.js，
 * K12 同款延迟 require）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function benki_koujo_k0() {
  /* eslint-disable no-irregular-whitespace -- 台词含全角空格（BENKI 段，多行模板内无法逐行 disable） */
  const target = era_flag.target;
  // %SELF_CALL(TARGET)%
  // benki_player_name()：对象名真身（名字表只有一份）
  const benki_player_name = () => benki_mod.benki_player_name();

  const dict = {
    ...kojo_dict(target),
    BENKI_PLAYER: benki_player_name(),
  };

  if (era_flag.benki_behavior === 0) {
    if (era_flag.benki_common_sense === 1) {
      await k0_benki_kojo['benki-1'](dict);
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k0_benki_kojo['benki-2']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k0_benki_kojo['benki-3']();
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k0_benki_kojo['benki-4']();
    } else {
      await k0_benki_kojo['benki-5']();
    }
  } else if (era_flag.benki_behavior === 1) {
    if (era_flag.benki_common_sense === 1) {
      await k0_benki_kojo['benki-6'](dict);
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k0_benki_kojo['benki-7']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k0_benki_kojo['benki-8'](dict);
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k0_benki_kojo['benki-9']();
    } else {
      await k0_benki_kojo['benki-10']();
    }
  } else if (era_flag.benki_behavior === 2) {
    if (era_flag.benki_common_sense === 1) {
      await k0_benki_kojo['benki-11'](dict);
    } else if (EraChara.get(target).talent.get(136)) {
      await k0_benki_kojo['benki-12']();
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k0_benki_kojo['benki-13']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k0_benki_kojo['benki-14']();
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k0_benki_kojo['benki-15']();
    } else {
      await k0_benki_kojo['benki-16']();
    }
  } else if (era_flag.benki_behavior === 3) {
    if (era_flag.benki_common_sense === 1) {
      // 「和」、对象名与收尾同属一行输出。名字按 #599 接上：
      // ${benki_player_name()} 插在名字调用的位置（拼接基准）
      await k0_benki_kojo['benki-17'](dict);
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k0_benki_kojo['benki-18']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k0_benki_kojo['benki-19']();
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k0_benki_kojo['benki-20']();
    } else {
      await k0_benki_kojo['benki-21']();
    }
  } else if (era_flag.benki_behavior === 4) {
    if (era_flag.benki_common_sense === 1) {
      // 「和」、对象名与收尾三行同属一行输出；名字按 #599 接上
      await k0_benki_kojo['benki-22'](dict);
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k0_benki_kojo['benki-23']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k0_benki_kojo['benki-24']();
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k0_benki_kojo['benki-25']();
    } else {
      await k0_benki_kojo['benki-26']();
    }
  } else if (era_flag.benki_behavior === 5) {
    if (era_flag.benki_common_sense === 1) {
      // 「和」、对象名与收尾三行同属一行输出；名字按 #599 接上
      await k0_benki_kojo['benki-27'](dict);
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k0_benki_kojo['benki-28']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k0_benki_kojo['benki-29']();
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k0_benki_kojo['benki-30']();
    } else {
      await k0_benki_kojo['benki-31']();
    }
  } else if (era_flag.benki_behavior === 6) {
    if (era_flag.benki_common_sense === 1) {
      // 「给予」、对象名与收尾三行同属一行输出；名字按 #599 接上
      await k0_benki_kojo['benki-32'](dict);
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k0_benki_kojo['benki-33']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k0_benki_kojo['benki-34']();
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k0_benki_kojo['benki-35']();
    } else {
      await k0_benki_kojo['benki-36']();
    }
  } else if (era_flag.benki_behavior === 7) {
    if (era_flag.benki_common_sense === 1) {
      await k0_benki_kojo['benki-37'](dict);
    } else if (EraChara.get(target).talent.get(136)) {
      await k0_benki_kojo['benki-38']();
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k0_benki_kojo['benki-39']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k0_benki_kojo['benki-40']();
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k0_benki_kojo['benki-41']();
    } else {
      await k0_benki_kojo['benki-42']();
    }
  } else if (era_flag.benki_behavior === 9) {
    if (era_flag.benki_common_sense === 1) {
      await k0_benki_kojo['benki-43'](dict);
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k0_benki_kojo['benki-44'](dict);
    } else if (EraChara.get(target).talent.get(85)) {
      await k0_benki_kojo['benki-45'](dict);
    } else if (EraChara.get(target).abl.get(16) >= 5) {
      await k0_benki_kojo['benki-46'](dict);
    } else {
      await k0_benki_kojo['benki-47']();
    }
  } else if (era_flag.benki_behavior === 10) {
    if (era_flag.benki_common_sense === 1) {
      await k0_benki_kojo['benki-48'](dict);
    } else if (EraChara.get(target).talent.get(76) === 1) {
      await k0_benki_kojo['benki-49'](dict);
    } else {
      await k0_benki_kojo['benki-50']();
    }
  }

  return 0;
}
/* eslint-enable no-irregular-whitespace */

/**
 * dungeon_victory_k0：战斗胜利口上（素质分档 + 体力比判定）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function dungeon_victory_k0(ctx, rand) {
  /* eslint-disable no-irregular-whitespace -- 台词含全角空格（VICTORY 段，多行模板内无法逐行 disable） */
  const target = ctx.target;
  const rand_n = rand ?? default_rand;

  await k0_dungeon_victory_kojo['dungeon-victory-1']();

  if (
    EraChara.get(target).talent.get(21) === 1 ||
    EraChara.get(target).talent.get(22) === 1
  ) {
    await k0_dungeon_victory_kojo['dungeon-victory-2']();

    return 0;
  } else if (
    EraChara.get(target).talent.get(11) === 1 ||
    EraChara.get(target).talent.get(12) === 1 ||
    EraChara.get(target).talent.get(15) === 1 ||
    EraChara.get(target).talent.get(30) === 1 ||
    EraChara.get(target).talent.get(34) === 1
  ) {
    if (rand_n(3) === 0) {
      await k0_dungeon_victory_kojo['dungeon-victory-3']();
    } else if (rand_n(2) === 0) {
      await k0_dungeon_victory_kojo['dungeon-victory-4']();
    } else {
      await k0_dungeon_victory_kojo['dungeon-victory-5']();
    }
  } else if (
    EraChara.get(target).talent.get(10) === 1 ||
    EraChara.get(target).talent.get(26) === 1
  ) {
    await k0_dungeon_victory_kojo['dungeon-victory-6']();

    return 0;
  } else {
    if (rand_n(3) === 0) {
      await k0_dungeon_victory_kojo['dungeon-victory-7']();
    } else if (rand_n(2) === 0) {
      await k0_dungeon_victory_kojo['dungeon-victory-8']();
    } else {
      await k0_dungeon_victory_kojo['dungeon-victory-9']();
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
    await k0_dungeon_victory_kojo['dungeon-victory-10']();
  } else {
    await k0_dungeon_victory_kojo['dungeon-victory-11']();
  }

  return 0;
}

/**
 * dungeon_attack_k0：战斗攻击口上（CFLAG:1 分档 + 素质/随机）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function dungeon_attack_k0(ctx, rand) {
  /* eslint-disable no-irregular-whitespace -- 台词含全角空格（ATTACK 段，多行模板内无法逐行 disable） */
  const target = ctx.target;
  const rand_n = rand ?? default_rand;

  if (EraChara.get(target).cflag.get(1) === 2) {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k0_dungeon_attack_kojo['dungeon-attack-1']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (EraChara.get(target).talent.get(275)) {
        await k0_dungeon_attack_kojo['dungeon-attack-2']();
      } else if (rand_n(3) === 0) {
        await k0_dungeon_attack_kojo['dungeon-attack-3']();
      } else if (rand_n(2) === 0) {
        await k0_dungeon_attack_kojo['dungeon-attack-4']();
      } else {
        await k0_dungeon_attack_kojo['dungeon-attack-5']();
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      if (EraChara.get(target).talent.get(140)) {
        await k0_dungeon_attack_kojo['dungeon-attack-6']();
      } else if (EraChara.get(target).talent.get(141)) {
        await k0_dungeon_attack_kojo['dungeon-attack-7']();
      } else {
        await k0_dungeon_attack_kojo['dungeon-attack-8']();
      }

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k0_dungeon_attack_kojo['dungeon-attack-9']();
      } else if (rand_n(2) === 0) {
        await k0_dungeon_attack_kojo['dungeon-attack-10']();
      } else {
        await k0_dungeon_attack_kojo['dungeon-attack-11']();
      }
    }
  } else {
    if (
      EraChara.get(target).talent.get(21) === 1 ||
      EraChara.get(target).talent.get(22) === 1
    ) {
      await k0_dungeon_attack_kojo['dungeon-attack-12']();

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) === 1 ||
      EraChara.get(target).talent.get(12) === 1 ||
      EraChara.get(target).talent.get(15) === 1 ||
      EraChara.get(target).talent.get(30) === 1 ||
      EraChara.get(target).talent.get(34) === 1
    ) {
      if (rand_n(3) === 0) {
        await k0_dungeon_attack_kojo['dungeon-attack-13']();
      } else if (rand_n(2) === 0) {
        await k0_dungeon_attack_kojo['dungeon-attack-14']();
      } else {
        await k0_dungeon_attack_kojo['dungeon-attack-15']();
      }
    } else if (
      EraChara.get(target).talent.get(10) === 1 ||
      EraChara.get(target).talent.get(26) === 1
    ) {
      await k0_dungeon_attack_kojo['dungeon-attack-16']();

      return 0;
    } else {
      if (rand_n(3) === 0) {
        await k0_dungeon_attack_kojo['dungeon-attack-17']();
      } else if (rand_n(2) === 0) {
        await k0_dungeon_attack_kojo['dungeon-attack-18']();
      } else {
        await k0_dungeon_attack_kojo['dungeon-attack-19']();
      }
    }
  }

  return 0;
}
/* eslint-enable no-irregular-whitespace */

/**
 * gobi_koujo_k0：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 0 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做（#570）。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg_0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k0(arg_0, rand) {
  return gobi_text(0, arg_0, rand);
}

/**
 * enterenemy_koujo_k0：迷宫来袭口上（素质分档 + 家人检索）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function enterenemy_koujo_k0(ctx) {
  const target = ctx.target;
  // %SELF_CALL(TARGET)%

  const dict = {
    ...kojo_dict(target),
  };

  if (
    EraChara.get(target).talent.get(21) === 1 ||
    EraChara.get(target).talent.get(22) === 1
  ) {
    await k0_enterenemy_kojo['enterenemy-1']();
  } else if (
    EraChara.get(target).talent.get(11) === 1 ||
    EraChara.get(target).talent.get(12) === 1 ||
    EraChara.get(target).talent.get(15) === 1 ||
    EraChara.get(target).talent.get(30) === 1 ||
    EraChara.get(target).talent.get(34) === 1
  ) {
    await k0_enterenemy_kojo['enterenemy-2'](dict);
  } else if (
    EraChara.get(target).talent.get(10) === 1 ||
    EraChara.get(target).talent.get(26) === 1
  ) {
    await k0_enterenemy_kojo['enterenemy-3'](dict);
  } else {
    await k0_enterenemy_kojo['enterenemy-4'](dict);
  }

  // CFLAG:604 = 家族所属编号；CFLAG:605 个位 = 本人相对家人的关系。
  if (
    (EraChara.get(target).cflag.get(604) || 0) > 0 &&
    (EraChara.get(target).cflag.get(605) || 0) > 0
  ) {
    const relation = (EraChara.get(target).cflag.get(605) || 0) % 10;
    const family_id = search_family(target);
    let line;

    switch (relation) {
      case 1:
        line = '「哥哥……等着我！」';
        break;
      case 2:
        line = '「姐姐……我来救你了！」';
        break;
      case 3:
        line =
          family_id < 0
            ? '「可爱的弟弟……等着我！」'
            : `「${chara_name(family_id)}……等着我！」`;
        break;
      case 4:
        line =
          family_id < 0
            ? '「可爱的妹妹……我来救你了！」'
            : `「${chara_name(family_id)}……我来救你了！」`;
        break;
      case 5:
        line = '「爸爸……等着我！」';
        break;
      case 6:
        line = '「妈妈……我来就你了！';
        break;
      case 7:
        line =
          family_id < 0
            ? '「可爱的儿子……等着我！」'
            : `「${chara_name(family_id)}……等着我！」`;
        break;
      case 8:
        line =
          family_id < 0
            ? '「可爱的女儿……我来就你了！」'
            : `「${chara_name(family_id)}……我来就你了！」`;
        break;
      default:
        line = '「重要的家人……我来就你了！」';
    }
    era.print(line); // PRINTL
  }
  return 0;
}

/**
 * ntr_koujo_k0：NTR 事件口上（P 分档 1-7/20，CFLAG:650-657 记录）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function ntr_koujo_k0(p) {
  const target = era_flag.target;
  // %SELF_CALL(TARGET)%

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
      await k0_ntr_kojo['ntr-1']();
    } else {
      await k0_ntr_kojo['ntr-2']();
    }
    EraChara.get(target).cflag.set(651, 1);
  } else if (p === 2) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k0_ntr_kojo['ntr-3']();
    } else {
      await k0_ntr_kojo['ntr-4']();
    }
    EraChara.get(target).cflag.set(652, 1);
  } else if (p === 3) {
    if (EraChara.get(target).talent.get(136)) {
      await k0_ntr_kojo['ntr-5'](dict);
    } else if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k0_ntr_kojo['ntr-6']();
    } else {
      await k0_ntr_kojo['ntr-7']();
    }
    EraChara.get(target).cflag.set(653, 1);
  } else if (p === 4) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k0_ntr_kojo['ntr-8']();
    } else {
      await k0_ntr_kojo['ntr-9'](dict);
    }
    EraChara.get(target).cflag.set(654, 1);
  } else if (p === 5) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k0_ntr_kojo['ntr-10'](dict);
    } else {
      await k0_ntr_kojo['ntr-11'](dict);
    }
    EraChara.get(target).cflag.set(655, 1);
  } else if (p === 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k0_ntr_kojo['ntr-12'](dict);
    } else {
      await k0_ntr_kojo['ntr-13'](dict);
    }
    EraChara.get(target).cflag.set(656, 1);
  } else if (p === 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k0_ntr_kojo['ntr-14']();
    } else {
      await k0_ntr_kojo['ntr-15'](dict);
    }
    EraChara.get(target).cflag.set(657, 1);
  } else if (p === 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      if (EraChara.get(target).cflag.get(102) === 1) {
        await k0_ntr_kojo['ntr-16'](dict);
      } else {
        await k0_ntr_kojo['ntr-17'](dict);
      }
    } else {
      await k0_ntr_kojo['ntr-18'](dict);
    }
  }
  return 0;
}

/**
 * exucution_koujo_k0：处刑口上（事件类型 4-7 分档）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function exucution_koujo_k0(event_type) {
  if (event_type === 4) {
    await k0_exucution_kojo['exucution-1']();
  } else if (event_type === 5) {
    await k0_exucution_kojo['exucution-2']();
  } else if (event_type === 6) {
    await k0_exucution_kojo['exucution-3']();
  } else if (event_type === 7) {
    await era.printAndWait('');
  }
}

/**
 * museum_koujo_k0：雕像馆口上（事件类型 0-9 分档）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function museum_koujo_k0(event_type) {
  const target = era_flag.target;
  // %SELF_CALL(TARGET)%

  const dict = {
    ...kojo_dict(target),
  };

  if (event_type === 0) {
    await k0_museum_kojo['museum-1']();
  } else if (event_type === 1) {
    await k0_museum_kojo['museum-2']();
  } else if (event_type === 2) {
    await era.printAndWait('');
  } else if (event_type === 3) {
    await k0_museum_kojo['museum-3'](dict);
  } else if (event_type === 4) {
    await k0_museum_kojo['museum-4']();
  } else if (event_type === 5) {
    await era.printAndWait('');
  } else if (event_type === 6) {
    await era.printAndWait('');
  } else if (event_type === 7) {
    await era.printAndWait('');
  } else if (event_type === 8) {
    await era.printAndWait('');
  } else if (event_type === 9) {
    await era.printAndWait('');
  }
}

/**
 * banishment_koujo_k0：追放处刑口上（事件类型 0-4 分档）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function banishment_koujo_k0(event_type) {
  const target = era_flag.target;
  // %SELF_CALL(TARGET)%

  const dict = {
    ...kojo_dict(target),
  };

  if (event_type === 0) {
    await k0_banishment_kojo['banishment-1'](dict);
  } else if (event_type === 1) {
    await era.printAndWait('');
  } else if (event_type === 2) {
    await era.printAndWait('');
  } else if (event_type === 3) {
    await era.printAndWait('');
  } else if (event_type === 4) {
    await era.printAndWait('');
  }
}

/**
 * public_exucution_koujo_k0：公开处刑口上（事件类型 0-2 分档）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function public_exucution_koujo_k0(event_type) {
  const target = era_flag.target;
  // %SELF_CALL(TARGET)%

  const dict = {
    ...kojo_dict(target),
  };

  if (event_type === 0) {
    await k0_public_exucution_kojo['public-exucution-1'](dict);
  } else if (event_type === 1) {
    await k0_public_exucution_kojo['public-exucution-2'](dict);
  } else if (event_type === 2) {
    await era.printAndWait('');
  }
}

/**
 * grotesque_koujo_k0：猎奇处刑口上（事件类型 0-6 分档）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function grotesque_koujo_k0(event_type) {
  if (event_type === 0) {
    await era.printAndWait('');
  } else if (event_type === 1) {
    await era.printAndWait('');
  } else if (event_type === 2) {
    await era.printAndWait('');
  } else if (event_type === 3) {
    await era.printAndWait('');
  } else if (event_type === 4) {
    await era.printAndWait('');
  } else if (event_type === 5) {
    await era.printAndWait('');
  } else if (event_type === 6) {
    await era.printAndWait('');
  }
}

/**
 * colosseum_kojo_0：死斗场口上（SELECTCOM 55/56/31/5/21/27/51 分派）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function colosseum_kojo_0() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const assi = era_flag.assi; // NO:ASSI（助手角色 ID）
  const assi_name = assi >= 0 ? chara_name(assi) : ''; // %SAVESTR:ASSI%
  // %NAME:MASTER%

  const dict = {
    ...kojo_dict(target),
    ASSI: chara_name(era_flag.assi),
  };

  if (era_flag.selectcom === 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await k0_colosseum_kojo['colosseum-1'](dict);
    } else {
      await k0_colosseum_kojo['colosseum-2'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k0_colosseum_kojo['colosseum-3'](dict);
      } else {
        await k0_colosseum_kojo['colosseum-4'](dict);
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k0_colosseum_kojo['colosseum-5'](dict);
      } else {
        await k0_colosseum_kojo['colosseum-6'](dict);
      }
    }
    return 0;
  }

  if (era_flag.selectcom === 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k0_colosseum_kojo['colosseum-7']();
      // 同一行输出：助手名 + 两个互斥的 SIF 分档 +
      // PRINTFORMW 收行。条件是纯读，提到语句外当取值（#624）
      const assi_has_cock =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_with_band =
        !assi_has_cock && (era_item.dildo.count || 0) === 1; // ITEM:PBAND（#552：内建非角色变量 = 4 号假阳具）
      await era.printAndWait(
        `${assi_name}让` +
          (assi_has_cock
            ? '吞咽着肉棒的'
            : assi_with_band
              ? '吞咽着假阳具的'
              : '') +
          `${target_name}露出了愉悦的表情……`,
      );
    } else {
      await k0_colosseum_kojo['colosseum-8'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k0_colosseum_kojo['colosseum-9'](dict);
    } else {
      await k0_colosseum_kojo['colosseum-10'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k0_colosseum_kojo['colosseum-11']();
      // 与上一段同型的一整行（#624）
      const assi_has_cock =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_with_band =
        !assi_has_cock && (era_item.dildo.count || 0) === 1; // ITEM:PBAND（#552：内建非角色变量 = 4 号假阳具）
      await era.printAndWait(
        `${assi_name}一边听着悲鸣一边` +
          (assi_has_cock ? '用肉棒' : assi_with_band ? '用假阳具' : '') +
          `毫不留情地持续蹂躙着${target_name}的阴道……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k0_colosseum_kojo['colosseum-12'](dict);
    } else {
      await k0_colosseum_kojo['colosseum-13'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k0_colosseum_kojo['colosseum-14']();
      // 与上一段同型的一整行（#624）
      const assi_has_cock =
        EraChara.get(assi).talent.get(121) === 1 ||
        EraChara.get(assi).talent.get(122) === 1;
      const assi_with_band =
        !assi_has_cock && (era_item.dildo.count || 0) === 1; // ITEM:PBAND（#552：内建非角色变量 = 4 号假阳具）
      await era.printAndWait(
        `${assi_name}一边听着悲鸣一边` +
          (assi_has_cock ? '用肉棒' : assi_with_band ? '用假阳具' : '') +
          `毫不留情地持续蹂躙着${target_name}的肛门……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k0_colosseum_kojo['colosseum-15'](dict);
    } else {
      await k0_colosseum_kojo['colosseum-16'](dict);
    }
    return 0;
  }

  if (era_flag.selectcom === 51) {
    await k0_colosseum_kojo['colosseum-17']();
    return 0;
  }
  return 0;
}

/**
 * dog_kojo_0：兽奸专用口上（SELECTCOM 0/1/5/6/9/
 * 21/27/30/31/34/37/43/56 分派，CFLAG:301-357 兽奸状态机 + RAND 随机分支）。
 *
 * 经 COM 头部检查 TEQUIP:89 岔出；与 COM 状态机同编号但兽奸场景。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function dog_kojo_0(rand) {
  /* eslint-disable no-irregular-whitespace -- 台词含全角空格（DOG 段，多行模板内无法逐行 disable） */
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  // %SELF_CALL(TARGET)%

  const dict = {
    ...kojo_dict(target),
  };

  if (era_flag.selectcom === 0) {
    if ((EraChara.get(target).cflag.get(301) || 0) === 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k0_dog_kojo['dog-1']();
      } else {
        await k0_dog_kojo['dog-2']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        ((EraChara.get(target).cflag.get(301) || 0) <= 6 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_dog_kojo['dog-3'](dict);
        } else if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-4'](dict);
        } else {
          await k0_dog_kojo['dog-5'](dict);
        }
        EraChara.get(target).cflag.set(301, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        ((EraChara.get(target).cflag.get(301) || 0) <= 5 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-6']();
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        ((EraChara.get(target).cflag.get(301) || 0) <= 4 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-7']();
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        ((EraChara.get(target).cflag.get(301) || 0) <= 3 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-8']();
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        ((EraChara.get(target).cflag.get(301) || 0) <= 2 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-9']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        ((EraChara.get(target).cflag.get(301) || 0) <= 1 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-10']();
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 1) {
    if ((EraChara.get(target).cflag.get(302) || 0) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k0_dog_kojo['dog-11']();
      } else {
        await k0_dog_kojo['dog-12']();
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        ((EraChara.get(target).cflag.get(302) || 0) <= 5 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_dog_kojo['dog-13'](dict);
        } else if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-14'](dict);
        } else {
          await k0_dog_kojo['dog-15'](dict);
        }
        EraChara.get(target).cflag.set(302, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        ((EraChara.get(target).cflag.get(302) || 0) <= 4 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-16'](dict);
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        ((EraChara.get(target).cflag.get(302) || 0) <= 3 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-17']();
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        ((EraChara.get(target).cflag.get(302) || 0) <= 2 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-18']();
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        (EraChara.get(target).cflag.get(302) || 0) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_dog_kojo['dog-19']();
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 5) {
    if ((EraChara.get(target).cflag.get(306) || 0) === 0) {
      if (EraChara.get(target).talent.get(85) === 1) {
        await k0_dog_kojo['dog-20']();
      } else {
        await k0_dog_kojo['dog-21']();
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        ((EraChara.get(target).cflag.get(306) || 0) <= 5 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-22'](dict);
        } else {
          await k0_dog_kojo['dog-23'](dict);
        }
        EraChara.get(target).cflag.set(306, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        ((EraChara.get(target).cflag.get(306) || 0) <= 4 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-24']();
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        ((EraChara.get(target).cflag.get(306) || 0) <= 3 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-25']();
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        ((EraChara.get(target).cflag.get(306) || 0) <= 2 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-26']();
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        (EraChara.get(target).cflag.get(306) || 0) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_dog_kojo['dog-27']();
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 6) {
    if ((EraChara.get(target).cflag.get(307) || 0) === 0 && era_tflag.get(13)) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k0_dog_kojo['dog-28'](dict);
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k0_dog_kojo['dog-29']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_dog_kojo['dog-30']();
      } else {
        await k0_dog_kojo['dog-31']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if ((EraChara.get(target).cflag.get(307) || 0) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k0_dog_kojo['dog-32'](dict);
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k0_dog_kojo['dog-33']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_dog_kojo['dog-34']();
      } else {
        await k0_dog_kojo['dog-35']();
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        ((EraChara.get(target).cflag.get(307) || 0) <= 5 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          k0_dog_kojo['dog-36'](dict);
          await k0_dog_kojo['dog-37'](dict);
        } else if (rand_n(2) === 0) {
          k0_dog_kojo['dog-38'](dict);
          await k0_dog_kojo['dog-39'](dict);
        } else {
          k0_dog_kojo['dog-40']();
          await k0_dog_kojo['dog-41'](dict);
          await era.print(
            `得到允许的野狗变得更加贪心起来，粗糙的舌头贪婪得探索着${player_name}口腔的每一个角落`,
          );
          await k0_dog_kojo['dog-42']();
          k0_dog_kojo['dog-43'](dict);
          await k0_dog_kojo['dog-44'](dict);
          k0_dog_kojo['dog-45'](dict);
        }
        EraChara.get(target).cflag.set(307, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        ((EraChara.get(target).cflag.get(307) || 0) <= 4 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-46']();
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        ((EraChara.get(target).cflag.get(307) || 0) <= 3 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-47']();
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        ((EraChara.get(target).cflag.get(307) || 0) <= 2 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-48']();
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        (EraChara.get(target).cflag.get(307) || 0) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_dog_kojo['dog-49']();
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 9) {
    if ((EraChara.get(target).cflag.get(310) || 0) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k0_dog_kojo['dog-50'](dict);
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k0_dog_kojo['dog-51']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_dog_kojo['dog-52']();
      } else {
        await k0_dog_kojo['dog-53']();
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        ((EraChara.get(target).cflag.get(310) || 0) <= 5 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_dog_kojo['dog-54'](dict);
        } else if (rand_n(2) === 0) {
          k0_dog_kojo['dog-55']();
          await k0_dog_kojo['dog-56'](dict);
          k0_dog_kojo['dog-57'](dict);
        } else {
          k0_dog_kojo['dog-58']();
          await k0_dog_kojo['dog-59']();
          k0_dog_kojo['dog-60'](dict);
          await k0_dog_kojo['dog-61']();
        }
        EraChara.get(target).cflag.set(310, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        ((EraChara.get(target).cflag.get(310) || 0) <= 4 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-62']();
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        ((EraChara.get(target).cflag.get(310) || 0) <= 3 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-63']();
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        ((EraChara.get(target).cflag.get(310) || 0) <= 2 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-64']();
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        (EraChara.get(target).cflag.get(310) || 0) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_dog_kojo['dog-65']();
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 21) {
    if ((EraChara.get(target).cflag.get(322) || 0) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k0_dog_kojo['dog-66'](dict);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k0_dog_kojo['dog-67']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_dog_kojo['dog-68']();
        } else {
          await k0_dog_kojo['dog-69']();
        }
      } else {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k0_dog_kojo['dog-70'](dict);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k0_dog_kojo['dog-71']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_dog_kojo['dog-72']();
        } else {
          await k0_dog_kojo['dog-73']();
        }
      }
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        ((EraChara.get(target).cflag.get(322) || 0) <= 6 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_dog_kojo['dog-74'](dict);
        } else if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-75'](dict);
          k0_dog_kojo['dog-76']();
          await k0_dog_kojo['dog-77'](dict);
        } else {
          await k0_dog_kojo['dog-78'](dict);
          k0_dog_kojo['dog-79'](dict);
        }
        EraChara.get(target).cflag.set(322, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        ((EraChara.get(target).cflag.get(322) || 0) <= 5 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-80']();
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        ((EraChara.get(target).cflag.get(322) || 0) <= 4 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-81']();
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        ((EraChara.get(target).cflag.get(322) || 0) <= 3 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-82']();
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        ((EraChara.get(target).cflag.get(322) || 0) <= 2 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-83']();
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        (EraChara.get(target).cflag.get(322) || 0) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_dog_kojo['dog-84']();

        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 27) {
    if ((EraChara.get(target).cflag.get(328) || 0) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k0_dog_kojo['dog-85'](dict);
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k0_dog_kojo['dog-86']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_dog_kojo['dog-87']();
      } else {
        await k0_dog_kojo['dog-88']();
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        ((EraChara.get(target).cflag.get(328) || 0) <= 6 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_dog_kojo['dog-89'](dict);
        } else if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-90'](dict);
        } else {
          k0_dog_kojo['dog-91'](dict);
          await k0_dog_kojo['dog-92'](dict);
        }
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        ((EraChara.get(target).cflag.get(328) || 0) <= 5 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-93']();
        } else {
          await k0_dog_kojo['dog-94']();
        }
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        ((EraChara.get(target).cflag.get(328) || 0) <= 4 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-95']();
        } else {
          await k0_dog_kojo['dog-96']();
        }
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        ((EraChara.get(target).cflag.get(328) || 0) <= 3 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-97']();
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        ((EraChara.get(target).cflag.get(328) || 0) <= 2 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-98']();
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        (EraChara.get(target).cflag.get(328) || 0) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_dog_kojo['dog-99']();
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 30) {
    if ((EraChara.get(target).cflag.get(331) || 0) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_dog_kojo['dog-100']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_dog_kojo['dog-101']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k0_dog_kojo['dog-102']();
      } else {
        await k0_dog_kojo['dog-103']();
      }
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        ((EraChara.get(target).cflag.get(331) || 0) <= 6 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-104'](dict);
        } else {
          await k0_dog_kojo['dog-105'](dict);
        }
        EraChara.get(target).cflag.set(331, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        ((EraChara.get(target).cflag.get(331) || 0) <= 5 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-106']();
        } else {
          await k0_dog_kojo['dog-107']();
        }
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        ((EraChara.get(target).cflag.get(331) || 0) <= 4 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-108']();
        } else {
          await k0_dog_kojo['dog-109']();
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        ((EraChara.get(target).cflag.get(331) || 0) <= 3 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-110']();
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        ((EraChara.get(target).cflag.get(331) || 0) <= 2 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-111']();
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        (EraChara.get(target).cflag.get(331) || 0) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_dog_kojo['dog-112']();
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 31) {
    if ((EraChara.get(target).cflag.get(332) || 0) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k0_dog_kojo['dog-113'](dict);
        k0_dog_kojo['dog-114'](dict);
        await k0_dog_kojo['dog-115']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k0_dog_kojo['dog-116']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_dog_kojo['dog-117']();
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k0_dog_kojo['dog-118']();
      } else {
        await k0_dog_kojo['dog-119']();
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        ((EraChara.get(target).cflag.get(332) || 0) <= 6 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-120'](dict);
        } else {
          k0_dog_kojo['dog-121'](dict);
        }
        EraChara.get(target).cflag.set(332, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        ((EraChara.get(target).cflag.get(332) || 0) <= 5 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-122'](dict);
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        ((EraChara.get(target).cflag.get(332) || 0) <= 4 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-123']();
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        ((EraChara.get(target).cflag.get(332) || 0) <= 3 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-124']();
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        ((EraChara.get(target).cflag.get(332) || 0) <= 2 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-125']();
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        (EraChara.get(target).cflag.get(332) || 0) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_dog_kojo['dog-126']();
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 34) {
    if ((EraChara.get(target).cflag.get(335) || 0) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k0_dog_kojo['dog-127'](dict);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k0_dog_kojo['dog-128']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_dog_kojo['dog-129']();
        } else {
          await k0_dog_kojo['dog-130']();
        }
      } else {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k0_dog_kojo['dog-131'](dict);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k0_dog_kojo['dog-132']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_dog_kojo['dog-133']();
        } else {
          await k0_dog_kojo['dog-134']();
        }
      }
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        ((EraChara.get(target).cflag.get(335) || 0) <= 6 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_dog_kojo['dog-135'](dict);
        } else if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-136'](dict);
        } else {
          await k0_dog_kojo['dog-137'](dict);
        }
        EraChara.get(target).cflag.set(335, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        ((EraChara.get(target).cflag.get(335) || 0) <= 5 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_dog_kojo['dog-138']();
        } else if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-139']();
        } else {
          await k0_dog_kojo['dog-140']();
        }
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        ((EraChara.get(target).cflag.get(335) || 0) <= 4 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_dog_kojo['dog-141']();
        } else if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-142']();
        } else {
          await k0_dog_kojo['dog-143']();
        }
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        ((EraChara.get(target).cflag.get(335) || 0) <= 3 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_dog_kojo['dog-144']();
        } else if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-145']();
        } else {
          await k0_dog_kojo['dog-146']();
        }
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        ((EraChara.get(target).cflag.get(335) || 0) <= 2 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-147']();
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        (EraChara.get(target).cflag.get(335) || 0) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_dog_kojo['dog-148']();
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 37) {
    if ((EraChara.get(target).cflag.get(338) || 0) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k0_dog_kojo['dog-149']();
      } else {
        await k0_dog_kojo['dog-150']();
      }
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        ((EraChara.get(target).cflag.get(338) || 0) <= 5 ||
          era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_dog_kojo['dog-151'](dict);
        } else {
          k0_dog_kojo['dog-152'](dict);
          await k0_dog_kojo['dog-153'](dict);
        }
        EraChara.get(target).cflag.set(338, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        ((EraChara.get(target).cflag.get(338) || 0) <= 4 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-154'](dict);
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        ((EraChara.get(target).cflag.get(338) || 0) <= 3 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-155'](dict);
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        ((EraChara.get(target).cflag.get(338) || 0) <= 2 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-156']();
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        (EraChara.get(target).cflag.get(338) || 0) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_dog_kojo['dog-157']();
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 43 && EraChara.get(target).tequip.get(43)) {
    if ((EraChara.get(target).cflag.get(344) || 0) === 0) {
      if (EraChara.get(target).talent.get(136) === 1) {
        await k0_dog_kojo['dog-158'](dict);
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k0_dog_kojo['dog-159']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_dog_kojo['dog-160']();
      } else {
        await k0_dog_kojo['dog-161']();
      }
      EraChara.get(target).cflag.set(344, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        ((EraChara.get(target).cflag.get(344) || 0) <= 9 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-162']();
        EraChara.get(target).cflag.set(344, 10);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        ((EraChara.get(target).cflag.get(344) || 0) <= 8 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-163'](dict);
        EraChara.get(target).cflag.set(344, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        ((EraChara.get(target).cflag.get(344) || 0) <= 7 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-164']();
        EraChara.get(target).cflag.set(344, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        ((EraChara.get(target).cflag.get(344) || 0) <= 6 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-165']();
        EraChara.get(target).cflag.set(344, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        ((EraChara.get(target).cflag.get(344) || 0) <= 5 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-166']();
        EraChara.get(target).cflag.set(344, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        ((EraChara.get(target).cflag.get(344) || 0) <= 4 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-167']();
        EraChara.get(target).cflag.set(344, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        ((EraChara.get(target).cflag.get(344) || 0) <= 3 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-168']();
        EraChara.get(target).cflag.set(344, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        ((EraChara.get(target).cflag.get(344) || 0) <= 2 ||
          era_flag.kojo_switch === 2)
      ) {
        await k0_dog_kojo['dog-169']();
        EraChara.get(target).cflag.set(344, 3);
      } else if (
        (EraChara.get(target).cflag.get(344) || 0) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_dog_kojo['dog-170']();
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
      ((EraChara.get(target).cflag.get(338) || 0) < 3 ||
        era_flag.kojo_switch === 2)
    ) {
      await k0_dog_kojo['dog-171'](dict);
      EraChara.get(target).cflag.set(444, 4);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      ((EraChara.get(target).cflag.get(338) || 0) < 3 ||
        era_flag.kojo_switch === 2)
    ) {
      await k0_dog_kojo['dog-172']();
      EraChara.get(target).cflag.set(444, 3);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      ((EraChara.get(target).cflag.get(338) || 0) < 2 ||
        era_flag.kojo_switch === 2)
    ) {
      await k0_dog_kojo['dog-173']();
      EraChara.get(target).cflag.set(444, 2);
    } else if (
      (EraChara.get(target).cflag.get(444) || 0) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k0_dog_kojo['dog-174']();
      EraChara.get(target).cflag.set(444, 1);
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if ((EraChara.get(target).cflag.get(357) || 0) === 0) {
      if (EraChara.get(target).tequip.get(53)) {
        if (EraChara.get(target).talent.get(136) === 1) {
          await k0_dog_kojo['dog-175'](dict);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k0_dog_kojo['dog-176'](dict);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_dog_kojo['dog-177'](dict);
        } else {
          await k0_dog_kojo['dog-178'](dict);
        }
      }
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53)) {
        if (
          EraChara.get(target).talent.get(136) === 1 &&
          ((EraChara.get(target).cflag.get(357) || 0) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_dog_kojo['dog-179'](dict);
          EraChara.get(target).cflag.set(357, 5);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          ((EraChara.get(target).cflag.get(357) || 0) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_dog_kojo['dog-180'](dict);
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          ((EraChara.get(target).cflag.get(357) || 0) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_dog_kojo['dog-181'](dict);
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          (EraChara.get(target).cflag.get(357) || 0) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k0_dog_kojo['dog-182'](dict);
          EraChara.get(target).cflag.set(357, 2);
        }
      }
      return 0;
    }
  }

  return 0;
}

/* eslint-enable no-irregular-whitespace */

/**
 * kojo_message_palamcng_0：参数变动后口上。
 *
 * 六道检查：助手调教 → 口塞 → 失神 → 崩坏 → 兽奸 → 触手 → 死斗场
 * （草稿缺死斗场段，已补）。之后按 PALAM 首次超过 LV2
 * （CFLAG:221-228 记录首次）与处女丧失（
 * CFLAG:229）触发首次口上；素质 85（爱慕）/76（淫乱）分档；selectcom
 * 50/51 给药分支。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function kojo_message_palamcng_0() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  // %SELF_CALL(TARGET)%

  const dict = {
    ...kojo_dict(target),
  };

  if (era_flag.assi > 0 && era_flag.assiplay) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(899) || 0) {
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

  let p =
    (EraChara.get(target).param.get(3) || 0) +
    EraChara.get(target).delta.get(3);
  if (p > PALAMLV[2] && (EraChara.get(target).cflag.get(221) || 0) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 50) {
        await k0_palamcng_kojo['palamcng-1']();
      } else {
        await k0_palamcng_kojo['palamcng-2']();
      }
    } else {
      if (era_flag.selectcom === 50) {
        await k0_palamcng_kojo['palamcng-3']();
      } else {
        await k0_palamcng_kojo['palamcng-4']();
      }
    }
    EraChara.get(target).cflag.set(221, 1);
  }

  p =
    (EraChara.get(target).param.get(5) || 0) +
    EraChara.get(target).delta.get(5);
  if (p > PALAMLV[2] && (EraChara.get(target).cflag.get(222) || 0) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 51) {
        await k0_palamcng_kojo['palamcng-5']();
      } else {
        await k0_palamcng_kojo['palamcng-6']();
      }
    } else {
      if (era_flag.selectcom === 51) {
        await k0_palamcng_kojo['palamcng-7']();
      } else {
        await k0_palamcng_kojo['palamcng-8']();
      }
    }
    EraChara.get(target).cflag.set(222, 1);
  }

  p =
    (EraChara.get(target).param.get(8) || 0) +
    EraChara.get(target).delta.get(8);
  if (p > PALAMLV[2] && (EraChara.get(target).cflag.get(223) || 0) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k0_palamcng_kojo['palamcng-9']();
    } else {
      await k0_palamcng_kojo['palamcng-10']();
    }
    EraChara.get(target).cflag.set(223, 1);
  }

  p =
    (EraChara.get(target).param.get(10) || 0) +
    EraChara.get(target).delta.get(10);
  if (p > PALAMLV[2] && (EraChara.get(target).cflag.get(224) || 0) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k0_palamcng_kojo['palamcng-11']();
    } else {
      await k0_palamcng_kojo['palamcng-12']();
    }
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    (EraChara.get(target).nowex.get(0) || 0) > 0 &&
    (EraChara.get(target).cflag.get(225) || 0) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k0_palamcng_kojo['palamcng-13'](dict);
    } else {
      await k0_palamcng_kojo['palamcng-14'](dict);
    }
    EraChara.get(target).cflag.set(225, 1);
  }

  if (
    (EraChara.get(target).nowex.get(1) || 0) > 0 &&
    (EraChara.get(target).cflag.get(226) || 0) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k0_palamcng_kojo['palamcng-15'](dict);
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k0_palamcng_kojo['palamcng-16'](dict);
    } else {
      await k0_palamcng_kojo['palamcng-17']();
      await era.printAndWait(
        `${target_name}初次用阴道绝顶的样子…是注意到视线了吗、把身体靠向了${player_name}………`,
      );
    }
    EraChara.get(target).cflag.set(226, 1);
  }

  if (
    (EraChara.get(target).nowex.get(2) || 0) > 0 &&
    (EraChara.get(target).cflag.get(227) || 0) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k0_palamcng_kojo['palamcng-18'](dict);
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k0_palamcng_kojo['palamcng-19'](dict);
    } else {
      await k0_palamcng_kojo['palamcng-20'](dict);
    }
    EraChara.get(target).cflag.set(227, 1);
  }

  if (
    (EraChara.get(target).nowex.get(3) || 0) > 0 &&
    (EraChara.get(target).cflag.get(228) || 0) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k0_palamcng_kojo['palamcng-21'](dict);
    } else {
      await k0_palamcng_kojo['palamcng-22'](dict);
    }
    EraChara.get(target).cflag.set(228, 1);
  }

  let a =
    EraChara.get(target).delta.get(11) + EraChara.get(target).delta.get(12);
  if (
    era_tflag.get(3) === 1 &&
    (EraChara.get(target).cflag.get(229) || 0) === 0
  ) {
    if (era_tflag.get(20) === 1) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (a < 500 || era_tflag.get(150) === 1)
      ) {
        await k0_palamcng_kojo['palamcng-23'](dict);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (a < 500 || era_tflag.get(150) === 1)
      ) {
        await k0_palamcng_kojo['palamcng-24'](dict);
      } else {
        await k0_palamcng_kojo['palamcng-25'](dict);
      }
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_palamcng_kojo['palamcng-26']();
      } else if (!(EraChara.get(target).talent.get(85) === 1)) {
        await k0_palamcng_kojo['palamcng-27'](dict);
      }
    }
    EraChara.get(target).cflag.set(229, 1);
  }
}

// kojo_message_markcng_0

/**
 * kojo_message_markcng_0：刻印取得后口上。
 *
 * 六道检查：助手调教 → 口塞 → 失神 → 兽奸 → 触手 → 崩坏。
 * 按刻印变动 TFLAG:21-24 == 3（取得）触发首次口上（CFLAG:297-300 记录）。
 *
 * @returns {Promise<number>} 0（RETURN 0）
 */
async function kojo_message_markcng_0() {
  const target = era_flag.target;
  // %SELF_CALL(TARGET)%

  const dict = {
    ...kojo_dict(target),
  };

  if (era_flag.assi > 0 && era_flag.assiplay) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(899) || 0) {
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

  if (
    era_tflag.get(22) === 3 &&
    (EraChara.get(target).cflag.get(297) || 0) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k0_markcng_kojo['markcng-1']();
    } else {
      await k0_markcng_kojo['markcng-2']();
    }
    EraChara.get(target).cflag.set(297, 1);
  }

  if (
    era_tflag.get(23) === 3 &&
    (EraChara.get(target).cflag.get(298) || 0) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k0_markcng_kojo['markcng-3']();
    } else {
      await k0_markcng_kojo['markcng-4']();
    }
    EraChara.get(target).cflag.set(298, 1);
  }

  if (
    era_tflag.get(24) === 3 &&
    (EraChara.get(target).cflag.get(299) || 0) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k0_markcng_kojo['markcng-5'](dict);
    } else {
      await k0_markcng_kojo['markcng-6']();
    }
    EraChara.get(target).cflag.set(299, 1);
  }

  if (
    era_tflag.get(21) === 3 &&
    (EraChara.get(target).cflag.get(300) || 0) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k0_markcng_kojo['markcng-7']();
    } else {
      await k0_markcng_kojo['markcng-8']();
    }
    EraChara.get(target).cflag.set(300, 1);
  }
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
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  const scf = () => self_call_first(target); // %SELF_CALL_FIRST(TARGET)%
  // %阴核(TARGET)%：TALENT:122 则「阴茎」否则「阴核」
  const clitoris_word = (cid) =>
    (EraChara.get(cid).talent.get(122) || 0) !== 0 ? '阴茎' : '阴核';
  const master_name = chara_name(0); // %NAME:MASTER%（MASTER 恒角色 0）
  return {
    rand_n,
    target,
    target_name,
    player_name,
    sc,
    scf,
    clitoris_word,
    master_name,
  };
}

/**
 * K0 温柔的口上子类（#855：与 KojoK4 同款，钩子各自转交本文件的口上本体）。
 *
 * 每个钩子都是**一行转交、实参原样透传**：迁移前族注册的第二参就是这些本体
 * （`benki_koujo_family.register(0, benki_koujo_k0)` 之类），所以调用形状与台词
 * 本体一字未动（`ntr_koujo` 例外，见下）。本类因此成了「K0 在哪些时机说话」的
 * 唯一清单——没覆盖的钩子落到基类的默认实现（不输出）。
 *
 * == 头部检查去哪了（#861） ==
 *
 * K0 的检查（含死斗场 → colosseum_kojo_0、兽奸 → dog_kojo_0 两道岔路）现在住在 `header_checks()`，由基类模板方法先查后分支。模块导出的 `kojo_message_com_0` 是薄壳，走基类的同一条路径，存量用例直调它来驱动检查本身，断言不变。
 */
class KojoK0 extends KojoBase {
  /**
   * 头部检查（迁移前巨型函数的前段，顺序与集合照旧）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<boolean>} true = 继续说，false = 本回合不响
   */
  async header_checks(rand) {
    const { target } = bind_ctx(rand);
    // 死斗场中は専用口上
    if (EraChara.get(target).tequip.get(55)) {
      await colosseum_kojo_0(rand);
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

    // 崩坏した場合（TALENT:9）——K0 把崩坏放在兽奸前
    if (EraChara.get(target).talent.get(9) === 1) {
      return false;
    }

    // 兽奸PLAY中は専用口上
    if (EraChara.get(target).tequip.get(89)) {
      await dog_kojo_0(rand);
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
    return kojo_message_palamcng_0(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_0(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k0(...args);
  }

  /** 兽奸专用（由 kojo_message_com_0 的头部检查岔入） */
  async dog_kojo(...args) {
    return dog_kojo_0(...args);
  }

  /** 死斗场专用（同上） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_0(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k0(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k0(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k0(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k0(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k0(...args);
  }

  /** NTR：本体只收旧引擎的全局 P，实参对 (rand, P) 按既有适配器取 P（照旧） */
  async ntr_koujo(rand, p) {
    return ntr_koujo_k0(p ?? rand);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k0(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k0(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k0(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k0(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k0(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k0(...args);
  }

  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k0(...args);
  }

  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k0(...args);
  }

  async osioski_koujo(...args) {
    return osioski_koujo_k0(...args);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k0(...args);
  }

  /**
   * EVENTTRAIN：调教开始时的口上（#859 起由工厂按性格编号分发一次，
   * 不再每个性格各注册一份处理器）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<number>} 0（调用方不读）
   */
  async event_train(rand) {
    return eventtrain_normal_k0(rand);
  }

  /** EVENTEND：调教结束时的口上（分发同 event_train） */
  async event_end(rand) {
    return handle_end(rand);
  }

  // ===== 指令口上：一个 COM 一个方法（#861，由工厂按枚举反查）=====

  /** COM 0：爱抚 */
  async com_0(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    const mark = (i) => EraChara.get(target).mark.get(i) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    // 初めて（CFLAG:301 == 0）
    if (EraChara.get(target).cflag.get(301) === 0) {
      // 屈服刻印Lv2以上
      await k0_com_kojo['com-0-1']({ ...dict, mark_2: mark(2) });
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    }

    // 二回目以降

    // 淫乱（TALENT:76）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-0-2'](dict);
      EraChara.get(target).cflag.set(301, 6);
    } else if (
      // 爱慕（TALENT:85）
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-0-3']();
      await era.printAndWait(
        `${target_name}像引诱${player_name}的手似的扭着身体………`,
      );
      EraChara.get(target).cflag.set(301, 5);
    } else if (
      // 屈服刻印Lv3
      mark(2) === 3 &&
      (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-0-4'](dict);
      EraChara.get(target).cflag.set(301, 4);
    } else if (
      // 屈服刻印Lv2
      mark(2) === 2 &&
      (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-0-5'](dict);
      EraChara.get(target).cflag.set(301, 3);
    } else if (
      // それ以外（MARK:2 <= 1）
      mark(2) <= 1 &&
      (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-0-6'](dict);
      EraChara.get(target).cflag.set(301, 2);
    }
    return 0;
  }

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(302) === 0) {
      // 处女（TALENT:0）
      if (EraChara.get(target).talent.get(0) === 1) {
        await k0_com_kojo['com-1-1'](dict);
      } else {
        await k0_com_kojo['com-1-2']();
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
      await k0_com_kojo['com-1-3'](dict);
      EraChara.get(target).cflag.set(302, 5);
    } else if (
      // 爱慕（TALENT:85）
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-1-4'](dict);
      EraChara.get(target).cflag.set(302, 4);
    } else if (
      // 屈服刻印Lv3
      (EraChara.get(target).mark.get(2) || 0) === 3 &&
      (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-1-5'](dict);
      EraChara.get(target).cflag.set(302, 3);
    } else if (
      // それ以外（屈服刻印Lv3未満）
      EraChara.get(target).cflag.get(302) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k0_com_kojo['com-1-6']();
      EraChara.get(target).cflag.set(302, 2);
    }
    return 0;
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { target } = bind_ctx(rand);
    const a_insensible = EraChara.get(target).talent.get(105);
    const a_sense = EraChara.get(target).abl.get(3) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    // 初めて（CFLAG:303 == 0）
    if (EraChara.get(target).cflag.get(303) === 0) {
      await k0_com_kojo['com-2-1']();
      EraChara.get(target).cflag.set(303, 1);
      return 0;
    }

    // 二回目以降
    // P = PALAM:3 + UP:3

    const p =
      EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3);

    // 淫乱+润滑Lv2以上
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      p >= PALAMLV[2] &&
      (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-2-2']({
        ...dict,
        a_sense: a_sense,
        a_insensible: a_insensible,
      });
      EraChara.get(target).cflag.set(303, 7);
    } else if (
      // 淫乱+润滑Lv2未満
      EraChara.get(target).talent.get(76) === 1 &&
      p < PALAMLV[2] &&
      (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-2-3']({
        ...dict,
        a_sense: a_sense,
        a_insensible: a_insensible,
      });
      EraChara.get(target).cflag.set(303, 6);
    } else if (
      // 爱慕+润滑Lv2以上
      EraChara.get(target).talent.get(85) === 1 &&
      p >= PALAMLV[2] &&
      (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-2-4']({
        ...dict,
        a_sense: a_sense,
        a_insensible: a_insensible,
      });
      EraChara.get(target).cflag.set(303, 5);
    } else if (
      // 爱慕+润滑Lv2未満
      EraChara.get(target).talent.get(85) === 1 &&
      p < PALAMLV[2] &&
      (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-2-5']({
        ...dict,
        a_sense: a_sense,
        a_insensible: a_insensible,
      });
      EraChara.get(target).cflag.set(303, 4);
    } else if (
      // 润滑Lv2以上＋A感覚Lv3以上
      p >= PALAMLV[2] &&
      a_sense >= 3 &&
      (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-2-6']({
        ...dict,
        a_sense: a_sense,
        a_insensible: a_insensible,
      });
      EraChara.get(target).cflag.set(303, 3);
    } else if (
      // それ以外（爱無し、润滑Lv2未満、A感覚Lv3未満）
      EraChara.get(target).cflag.get(303) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k0_com_kojo['com-2-7']({ ...dict, a_insensible: a_insensible });
      EraChara.get(target).cflag.set(303, 2);
    }
    return 0;
  }

  /** COM 3：自慰 */
  async com_3(rand) {
    const { rand_n, target } = bind_ctx(rand);
    const masturbation_addiction = EraChara.get(target).abl.get(31) || 0;
    const filming = EraChara.get(target).tequip.get(53);
    const has_penis =
      EraChara.get(target).talent.get(122) ||
      EraChara.get(target).talent.get(121);

    const dict = {
      ...kojo_dict(target),
      has_penis: has_penis ? '鸡鸡～' : '假鸡鸡～',
      has_penis_2: has_penis ? '鸡鸡……' : '假鸡鸡',
    };

    // 初めて（CFLAG:304 == 0）
    if (EraChara.get(target).cflag.get(304) === 0) {
      // 爱＆淫乱
      if (
        EraChara.get(target).talent.get(85) === 1 ||
        EraChara.get(target).talent.get(76) === 1
      ) {
        await k0_com_kojo['com-3-1']();
      } else {
        await k0_com_kojo['com-3-2'](dict);
      }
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
      await k0_com_kojo['com-3-3'](dict);
      EraChara.get(target).cflag.set(304, 9);
    } else if (
      // 淫乱＋自慰中毒Lv3以上
      EraChara.get(target).talent.get(76) === 1 &&
      masturbation_addiction >= 3 &&
      (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch === 2)
    ) {
      // 撮影中
      if (filming) {
        // 同一行输出：PRINTFORM、鸡鸡分档
        // 与收尾都不换行（#624）
        await k0_com_kojo['com-3-4'](dict);
      } else if (rand_n(3) === 0) {
        await k0_com_kojo['com-3-5']();
      } else if (rand_n(2) === 0) {
        await k0_com_kojo['com-3-6']();
      } else {
        await k0_com_kojo['com-3-7']();
      }
      EraChara.get(target).cflag.set(304, 8);
    } else if (
      // 淫乱＋自慰中毒Lv3未満
      EraChara.get(target).talent.get(76) === 1 &&
      masturbation_addiction < 3 &&
      (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(2) === 0) {
        await k0_com_kojo['com-3-8']();
      } else {
        await k0_com_kojo['com-3-9']();
      }
      EraChara.get(target).cflag.set(304, 7);
    } else if (
      // 爱＋处女
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).talent.get(0) === 1 &&
      (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-3-10']();
      EraChara.get(target).cflag.set(304, 6);
    } else if (
      // 爱＋自慰中毒Lv3以上
      EraChara.get(target).talent.get(85) === 1 &&
      masturbation_addiction >= 3 &&
      (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 撮影中
      if (filming) {
        // 与上一支同型：PRINTFORM + 鸡鸡分档 + PRINTFORMW 收行（#624）
        await k0_com_kojo['com-3-11'](dict);
      } else if (rand_n(3) === 0) {
        await k0_com_kojo['com-3-12']();
      } else if (rand_n(2) === 0) {
        await k0_com_kojo['com-3-13'](dict);
      } else {
        await k0_com_kojo['com-3-14']();
      }
      EraChara.get(target).cflag.set(304, 5);
    } else if (
      // 爱＋自慰中毒Lv3未満
      EraChara.get(target).talent.get(85) === 1 &&
      masturbation_addiction < 3 &&
      (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(2) === 0) {
        await k0_com_kojo['com-3-15']();
      } else {
        await k0_com_kojo['com-3-16']();
      }
      EraChara.get(target).cflag.set(304, 4);
    } else if (
      // 屈服刻印Lv3+自慰中毒Lv1以上
      (EraChara.get(target).mark.get(2) || 0) === 3 &&
      masturbation_addiction >= 1 &&
      (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(2) === 0) {
        await k0_com_kojo['com-3-17']();
      } else {
        await k0_com_kojo['com-3-18']();
      }
      EraChara.get(target).cflag.set(304, 3);
    } else if (
      EraChara.get(target).cflag.get(304) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、自慰中毒Lv1未満）
      if (rand_n(2) === 0) {
        await k0_com_kojo['com-3-19']();
      } else {
        await k0_com_kojo['com-3-20']();
      }
      EraChara.get(target).cflag.set(304, 2);
    }
    return 0;
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    const milk_body =
      EraChara.get(target).talent.get(130) === 1 &&
      (EraChara.get(target).param.get(5) || 0) > PALAMLV[3] &&
      !EraChara.get(target).tequip.get(16) &&
      !EraChara.get(target).tequip.get(15);
    const b_insensible = EraChara.get(target).talent.get(107);
    const b_sense = EraChara.get(target).abl.get(1) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    // 初めて（CFLAG:306 == 0）
    if (EraChara.get(target).cflag.get(306) === 0) {
      // 母乳体质
      if (milk_body) {
        // 爱＆淫乱
        if (
          EraChara.get(target).talent.get(85) === 1 ||
          EraChara.get(target).talent.get(76) === 1
        ) {
          await k0_com_kojo['com-5-1'](dict);
        } else {
          await k0_com_kojo['com-5-2']({ ...dict, b_insensible: b_insensible });
        }
      } else if (
        // 爱＆淫乱
        EraChara.get(target).talent.get(85) === 1 ||
        EraChara.get(target).talent.get(76) === 1
      ) {
        await k0_com_kojo['com-5-3']();
      } else {
        await k0_com_kojo['com-5-4']({ ...dict, b_insensible: b_insensible });
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    }

    // 二回目以降
    // 母乳体质
    if (milk_body) {
      // 淫乱
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-5-5']();
        await era.printAndWait(
          `${target_name}一颤一颤的痉挛着往${player_name}的嘴里喷出母乳、沉浸在快乐之中………`,
        );
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        // 爱慕
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-5-6'](dict);
        await era.printAndWait(
          `${target_name}像慈母般微笑着看着吮吸着乳头的${player_name}、摸着${player_name}的头………`,
        );
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        // B感覚Lv3以上
        b_sense >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-5-7'](dict);
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k0_com_kojo['com-5-8'](dict);
        EraChara.get(target).cflag.set(306, 2);
      }
    } else if (
      // 淫乱
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-5-9']({
        ...dict,
        b_sense: b_sense,
        b_insensible: b_insensible,
      });
      EraChara.get(target).cflag.set(306, 5);
    } else if (
      // 爱慕
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-5-10']({
        ...dict,
        b_sense: b_sense,
        b_insensible: b_insensible,
      });
      EraChara.get(target).cflag.set(306, 4);
    } else if (
      // B感覚Lv3以上
      b_sense >= 3 &&
      (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-5-11']({
        ...dict,
        b_sense: b_sense,
        b_insensible: b_insensible,
      });
      EraChara.get(target).cflag.set(306, 3);
    } else if (
      EraChara.get(target).cflag.get(306) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k0_com_kojo['com-5-12']({ ...dict, b_insensible: b_insensible });
      EraChara.get(target).cflag.set(306, 2);
    }
    return 0;
  }

  /** COM 6：接吻 */
  async com_6(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    const hometown_lover = EraChara.get(target).talent.get(317) === 4;
    const first_kiss = kojo_event.first_kiss_event;
    const master_play =
      !era_flag.assiplay &&
      !EraChara.get(target).tequip.get(89) &&
      !EraChara.get(target).tequip.get(90);

    const dict = {
      ...kojo_dict(target),
    };

    // 初吻（CFLAG:307 == 0 && TFLAG:13）
    if (EraChara.get(target).cflag.get(307) === 0 && first_kiss) {
      // 淫乱かつ主人
      if (EraChara.get(target).talent.get(76) === 1 && master_play) {
        await k0_com_kojo['com-6-1']({
          ...dict,
          hometown_lover: hometown_lover,
        });
      } else if (EraChara.get(target).talent.get(85) === 1 && master_play) {
        // 爱かつ主人
        await k0_com_kojo['com-6-2']({
          ...dict,
          hometown_lover: hometown_lover,
        });
      } else {
        // それ以外
        await k0_com_kojo['com-6-3'](dict);
        await era.printAndWait(
          `${player_name}饶有兴致的品味着${target_name}的唇………`,
        );
        await k0_com_kojo['com-6-4']({
          ...dict,
          hometown_lover: hometown_lover,
        });
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    }

    // （調教では）初めて（CFLAG:307 == 0）
    if (EraChara.get(target).cflag.get(307) === 0) {
      // 淫乱
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-6-5']({
          ...dict,
          hometown_lover: hometown_lover,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k0_com_kojo['com-6-6']({
          ...dict,
          hometown_lover: hometown_lover,
        });
      } else {
        // それ以外
        await k0_com_kojo['com-6-7']({
          ...dict,
          hometown_lover: hometown_lover,
        });
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    }

    // 二回目以降
    // 淫乱
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-6-8']();
      EraChara.get(target).cflag.set(307, 5);
    } else if (
      // 爱慕
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-6-9']();
      await era.printAndWait(
        `${player_name}如${target_name}所愿、不断地接吻着………`,
      );
      EraChara.get(target).cflag.set(307, 4);
    } else if (
      // 顺从Lv2以上
      (EraChara.get(target).abl.get(10) || 0) >= 2 &&
      (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-6-10']();
      EraChara.get(target).cflag.set(307, 3);
    } else if (
      EraChara.get(target).cflag.get(307) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k0_com_kojo['com-6-11'](dict);
      EraChara.get(target).cflag.set(307, 2);
    }
    return 0;
  }

  /** COM 7：自己扒开 */
  async com_7(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(308) === 0) {
      // 淫乱
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-7-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k0_com_kojo['com-7-2']();
      } else {
        // それ以外（爱無し）
        await k0_com_kojo['com-7-3']();
      }
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    }

    // 二回目以降

    // 淫乱
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-7-4']();
      EraChara.get(target).cflag.set(308, 5);
    } else if (
      // 爱慕
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-7-5'](dict);
      EraChara.get(target).cflag.set(308, 4);
    } else if (
      // 露出癖Lv3以上
      (EraChara.get(target).abl.get(17) || 0) >= 3 &&
      (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-7-6']();
      EraChara.get(target).cflag.set(308, 3);
    } else if (
      EraChara.get(target).cflag.get(308) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱無し、露出癖Lv3未満）
      await k0_com_kojo['com-7-7']();
      EraChara.get(target).cflag.set(308, 2);
    }
    return 0;
  }

  /** COM 8：插入手指 */
  async com_8(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    const v_sense = EraChara.get(target).abl.get(2) || 0;
    const v_insensible = EraChara.get(target).talent.get(103) === 1;

    const dict = {
      ...kojo_dict(target),
    };

    // 初めて（CFLAG:309 == 0）
    if (EraChara.get(target).cflag.get(309) === 0) {
      // 淫乱
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-8-1'](dict);
      } else if (
        // 屈服刻印Lv3+爱
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k0_com_kojo['com-8-2']();
      } else {
        // それ以外
        await k0_com_kojo['com-8-3']({ ...dict, v_insensible: v_insensible });
      }
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    }

    // 二回目以降
    // 淫乱
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-8-4']();
      // V感覚Lv3以上＋V鈍感
      if (v_sense >= 3 && v_insensible) {
        await era.printAndWait(
          `${target_name}钝感的私处已经被完全开发了、贪婪的吞下了${player_name}所有的爱抚………`,
        );
      }
      EraChara.get(target).cflag.set(309, 5);
    } else if (
      // 爱＋屈服刻印Lv3
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).mark.get(2) || 0) === 3 &&
      (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-8-5']();
      // V感覚Lv3以上＋V鈍感
      if (v_sense >= 3 && v_insensible) {
        await era.printAndWait(
          `${target_name}钝感的私处已经被完全开发了、完全接受了${player_name}的爱抚………`,
        );
      }
      EraChara.get(target).cflag.set(309, 4);
    } else if (
      // 屈服刻印Lv3
      (EraChara.get(target).mark.get(2) || 0) === 3 &&
      (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-8-6']({
        ...dict,
        v_sense: v_sense,
        v_insensible: v_insensible,
      });
      EraChara.get(target).cflag.set(309, 3);
    } else if (
      EraChara.get(target).cflag.get(309) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k0_com_kojo['com-8-7']({ ...dict, v_insensible: v_insensible });
      EraChara.get(target).cflag.set(309, 2);
    }
    return 0;
  }

  /** COM 9：舔肛 */
  async com_9(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    const a_sense = EraChara.get(target).abl.get(3) || 0;
    const a_insensible = EraChara.get(target).talent.get(105) === 1;

    const dict = {
      ...kojo_dict(target),
    };

    // 初めて（CFLAG:310 == 0）
    if (EraChara.get(target).cflag.get(310) === 0) {
      // 淫乱
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-9-1']();
        // A感覚Lv3以上＋A鈍感
        if (a_sense >= 3 && a_insensible) {
          await era.printAndWait(
            `${target_name}钝感的肛门被开发了、被${player_name}的舌头弄得发出了非常带感的声音………`,
          );
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k0_com_kojo['com-9-2']();
        // A感覚Lv3以上＋A鈍感
        if (a_sense >= 3 && a_insensible) {
          await era.printAndWait(
            `${target_name}钝感的肛门被开发了、被${player_name}的舌头弄得娇喘起来………`,
          );
        }
      } else {
        // それ以外（爱無し）
        await k0_com_kojo['com-9-3']({ ...dict, a_insensible: a_insensible });
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    }

    // 二回目以降
    // 淫乱
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-9-4']();
      // A感覚Lv3以上＋A鈍感
      if (a_sense >= 3 && a_insensible) {
        await era.printAndWait(
          `${target_name}钝感的肛门被开发了、被${player_name}的舌头弄得发出了非常带感的声音………`,
        );
      }
      EraChara.get(target).cflag.set(310, 5);
    } else if (
      // 爱慕
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-9-5']();
      // A感覚Lv3以上＋A鈍感
      if (a_sense >= 3 && a_insensible) {
        await era.printAndWait(
          `${target_name}钝感的肛门被开发了、被${player_name}的舌头弄得娇喘出声………`,
        );
      }
      EraChara.get(target).cflag.set(310, 4);
    } else if (
      // 屈服刻印Lv3
      (EraChara.get(target).mark.get(2) || 0) === 3 &&
      (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-9-6']();
      // A感覚Lv3以上＋A鈍感
      if (a_sense >= 3 && a_insensible) {
        await era.printAndWait(
          `${target_name}钝感的肛门被开发了、被${player_name}的舌头搅得发出了快乐的声音………`,
        );
      }
      EraChara.get(target).cflag.set(310, 3);
    } else if (
      EraChara.get(target).cflag.get(310) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（屈服刻印Lv3未満）
      await k0_com_kojo['com-9-7']({ ...dict, a_insensible: a_insensible });
      EraChara.get(target).cflag.set(310, 2);
    }
    return 0;
  }

  /** COM 10：振动宝石 */
  async com_10(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).cflag.get(311) === 0) {
      // 淫乱
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-10-1']();
      } else if (
        // 屈服刻印Lv3+爱
        (EraChara.get(target).mark.get(2) || 0) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        await k0_com_kojo['com-10-2']();
      } else {
        // それ以外
        await k0_com_kojo['com-10-3']();
      }
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    }

    // 二回目以降
    // 淫乱
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-10-4'](dict);
      EraChara.get(target).cflag.set(311, 5);
    } else if (
      // 爱＋屈服刻印Lv3
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).mark.get(2) || 0) === 3 &&
      (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-10-5'](dict);
      EraChara.get(target).cflag.set(311, 4);
    } else if (
      // 屈服刻印Lv3
      (EraChara.get(target).mark.get(2) || 0) === 3 &&
      (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-10-6']();
      EraChara.get(target).cflag.set(311, 3);
    } else if (
      EraChara.get(target).cflag.get(311) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k0_com_kojo['com-10-7']();
      EraChara.get(target).cflag.set(311, 2);
    }
    return 0;
  }

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(11)) {
      const v_sense = EraChara.get(target).abl.get(2) || 0;
      const v_insensible = EraChara.get(target).talent.get(103) === 1;

      // 初めて（CFLAG:312 == 0）
      if (EraChara.get(target).cflag.get(312) === 0) {
        // 处女
        if (EraChara.get(target).talent.get(0) === 1) {
          // 淫乱
          if (EraChara.get(target).talent.get(76) === 1) {
            await k0_com_kojo['com-11-1'](dict);
          } else if (EraChara.get(target).talent.get(85) === 1) {
            // 爱慕
            await k0_com_kojo['com-11-2'](dict);
          } else {
            // それ以外
            await k0_com_kojo['com-11-3']();
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // 非处女＋淫乱
          await k0_com_kojo['com-11-4']();
          // V感覚Lv3以上＋V鈍感
          if (v_sense >= 3 && v_insensible) {
            await k0_com_kojo['com-11-5'](dict);
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 非处女＋爱慕
          await k0_com_kojo['com-11-6'](dict);
          // V感覚Lv3以上＋V鈍感
          if (v_sense >= 3 && v_insensible) {
            await k0_com_kojo['com-11-7'](dict);
          }
        } else {
          // 非处女＋それ以外
          await k0_com_kojo['com-11-8'](dict);
          // V鈍感
          if (v_insensible) {
            await k0_com_kojo['com-11-9'](dict);
          }
        }
        EraChara.get(target).cflag.set(312, 1);
        return 0;
      }

      // 二回目以降
      // 淫乱
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(312) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-11-10']();
        // V感覚Lv3以上＋V鈍感
        if (v_sense >= 3 && v_insensible) {
          await k0_com_kojo['com-11-11'](dict);
        }
        EraChara.get(target).cflag.set(312, 5);
      } else if (
        // 爱慕
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(312) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-11-12'](dict);
        // V感覚Lv3以上＋V鈍感
        if (v_sense >= 3 && v_insensible) {
          await k0_com_kojo['com-11-13'](dict);
        }
        EraChara.get(target).cflag.set(312, 4);
      } else if (
        // V感覚Lv3以上
        v_sense >= 3 &&
        (EraChara.get(target).cflag.get(312) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-11-14']();
        // V感覚Lv3以上＋V鈍感
        if (v_insensible) {
          await k0_com_kojo['com-11-15'](dict);
        }
        EraChara.get(target).cflag.set(312, 3);
      } else if (
        EraChara.get(target).cflag.get(312) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k0_com_kojo['com-11-16']();
        // V鈍感
        if (v_insensible) {
          await k0_com_kojo['com-11-17'](dict);
        }
        EraChara.get(target).cflag.set(312, 2);
      }
      return 0;
    }
    if (!EraChara.get(target).tequip.get(11)) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(372) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-11-18']();
        EraChara.get(target).cflag.set(372, 3);
      } else if (
        // 爱慕
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-11-19']();
        EraChara.get(target).cflag.set(372, 2);
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k0_com_kojo['com-11-20']();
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
      // 淫乱
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-12-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k0_com_kojo['com-12-2']();
      } else {
        // それ以外
        await k0_com_kojo['com-12-3'](dict);
      }
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    }

    // 二回目以降
    // 淫乱
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-12-4'](dict);
      EraChara.get(target).cflag.set(313, 5);
    } else if (
      // 爱慕
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-12-5']();
      EraChara.get(target).cflag.set(313, 4);
    } else if (
      // 屈服刻印Lv3
      (EraChara.get(target).mark.get(2) || 0) === 3 &&
      (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k0_com_kojo['com-12-6']();
      EraChara.get(target).cflag.set(313, 3);
    } else if (
      EraChara.get(target).cflag.get(313) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k0_com_kojo['com-12-7']();
      EraChara.get(target).cflag.set(313, 2);
    }
    return 0;
  }

  /** COM 13：肛门虫 */
  async com_13(rand) {
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(13)) {
      const a_sense = EraChara.get(target).abl.get(3) || 0;
      const a_insensible = EraChara.get(target).talent.get(105) === 1;
      const filming = EraChara.get(target).tequip.get(53);

      // 初めて（CFLAG:314 == 0）
      if (EraChara.get(target).cflag.get(314) === 0) {
        // 淫乱
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-13-1'](dict);
          // A感覚Lv3以上＋A鈍感
          if (a_sense >= 3 && a_insensible) {
            await k0_com_kojo['com-13-2'](dict);
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k0_com_kojo['com-13-3']();
          // A感覚Lv3以上＋A鈍感
          if (a_sense >= 3 && a_insensible) {
            await k0_com_kojo['com-13-4'](dict);
          }
        } else {
          // それ以外
          await k0_com_kojo['com-13-5']();
          // A鈍感
          if (a_insensible) {
            await k0_com_kojo['com-13-6'](dict);
          }
        }
        EraChara.get(target).cflag.set(314, 1);
        return 0;
      }

      // 二回目以降
      // 淫乱＋A感覚Lv3以上
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(314) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (filming) {
          // 撮影中
          await k0_com_kojo['com-13-7'](dict);
        } else {
          await k0_com_kojo['com-13-8']();
        }
        // A鈍感
        if (a_insensible) {
          await k0_com_kojo['com-13-9'](dict);
        }
        EraChara.get(target).cflag.set(314, 6);
      } else if (
        // 淫乱
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(314) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-13-10']();
        // A鈍感
        if (a_insensible) {
          await k0_com_kojo['com-13-11'](dict);
        }
        EraChara.get(target).cflag.set(314, 6);
      } else if (
        // 爱＋A感覚Lv3以上
        EraChara.get(target).talent.get(85) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(314) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (filming) {
          // 撮影中
          await k0_com_kojo['com-13-12'](dict);
        } else {
          await k0_com_kojo['com-13-13']();
        }
        // A鈍感
        if (a_insensible) {
          await k0_com_kojo['com-13-14'](dict);
        }
        EraChara.get(target).cflag.set(314, 5);
      } else if (
        // 爱慕
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(314) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-13-15']();
        // A鈍感
        if (a_insensible) {
          await k0_com_kojo['com-13-16'](dict);
        }
        EraChara.get(target).cflag.set(314, 4);
      } else if (
        // A感覚Lv3以上
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(314) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-13-17']();
        // A鈍感
        if (a_insensible) {
          await k0_com_kojo['com-13-18'](dict);
        }
        EraChara.get(target).cflag.set(314, 3);
      } else if (
        EraChara.get(target).cflag.get(314) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k0_com_kojo['com-13-19']();
        // A鈍感
        if (a_insensible) {
          await k0_com_kojo['com-13-20'](dict);
        }
        EraChara.get(target).cflag.set(314, 2);
      }
      return 0;
    }
    if (!EraChara.get(target).tequip.get(13)) {
      const a_sense = EraChara.get(target).abl.get(3) || 0;
      // 淫乱（门槛是 < 不是 <=）
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-13-21']();
        EraChara.get(target).cflag.set(374, 4);
      } else if (
        // 爱慕
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-13-22']();
        EraChara.get(target).cflag.set(374, 3);
      } else if (
        // A感覚Lv3以上
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-13-23']();
        EraChara.get(target).cflag.set(374, 2);
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k0_com_kojo['com-13-24']();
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
        // 淫乱
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-14-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k0_com_kojo['com-14-2']();
        } else {
          // それ以外
          await k0_com_kojo['com-14-3'](dict);
        }
        EraChara.get(target).cflag.set(315, 1);
        return 0;
      }

      // 二回目以降
      // 淫乱
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(315) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-14-4']();
        EraChara.get(target).cflag.set(315, 4);
      } else if (
        // 爱慕
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(315) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-14-5']();
        EraChara.get(target).cflag.set(315, 3);
      } else if (
        EraChara.get(target).cflag.get(315) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k0_com_kojo['com-14-6']();
        EraChara.get(target).cflag.set(315, 2);
      }
      return 0;
    }
    if (!EraChara.get(target).tequip.get(14)) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(375) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-14-7']();
        EraChara.get(target).cflag.set(375, 3);
      } else if (
        // 爱慕
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(375) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-14-8']();
        EraChara.get(target).cflag.set(375, 2);
      } else if (
        EraChara.get(target).cflag.get(375) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k0_com_kojo['com-14-9']();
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
      const b_sense = EraChara.get(target).abl.get(1) || 0;
      const b_insensible = EraChara.get(target).talent.get(107) === 1;

      // 初めて（CFLAG:316 == 0）
      if (EraChara.get(target).cflag.get(316) === 0) {
        // 淫乱
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-15-1'](dict);
          // B感覚Lv3以上＋B鈍感
          if (b_sense >= 3 && b_insensible) {
            await k0_com_kojo['com-15-2'](dict);
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k0_com_kojo['com-15-3'](dict);
          // B感覚Lv3以上＋B鈍感
          if (b_sense >= 3 && b_insensible) {
            await k0_com_kojo['com-15-4'](dict);
          }
        } else {
          // それ以外
          await k0_com_kojo['com-15-5'](dict);
          // B感覚Lv3以上＋B鈍感
          if (b_sense >= 3 && b_insensible) {
            await k0_com_kojo['com-15-6'](dict);
          }
        }
        EraChara.get(target).cflag.set(316, 1);
        return 0;
      }

      // 二回目以降
      // 淫乱
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(316) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-15-7'](dict);
        // B感覚Lv3以上＋B鈍感
        if (b_sense >= 3 && b_insensible) {
          await k0_com_kojo['com-15-8'](dict);
        }
        EraChara.get(target).cflag.set(316, 4);
      } else if (
        // 爱慕
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(316) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-15-9']();
        // B感覚Lv3以上＋B鈍感
        if (b_sense >= 3 && b_insensible) {
          await k0_com_kojo['com-15-10'](dict);
        }
        EraChara.get(target).cflag.set(316, 3);
      } else if (
        EraChara.get(target).cflag.get(316) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k0_com_kojo['com-15-11']();
        // B感覚Lv3以上＋B鈍感
        if (b_sense >= 3 && b_insensible) {
          await k0_com_kojo['com-15-12'](dict);
        }
        EraChara.get(target).cflag.set(316, 2);
      }
      return 0;
    }
    if (!EraChara.get(target).tequip.get(15)) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(376) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-15-13']();
        EraChara.get(target).cflag.set(376, 3);
      } else if (
        // 爱慕
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(376) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-15-14']();
        EraChara.get(target).cflag.set(376, 2);
      } else if (
        EraChara.get(target).cflag.get(376) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k0_com_kojo['com-15-15']();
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
      const b_sense = EraChara.get(target).abl.get(1) || 0;
      const b_insensible = EraChara.get(target).talent.get(107) === 1;

      // 初めて（CFLAG:317 == 0；旧脚本此处的 RETURN 0 被注释，JS 仍须显式返回以免落入后续分支）
      if (EraChara.get(target).cflag.get(317) === 0) {
        // 淫乱
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-16-1'](dict);
          // B感覚Lv3以上＋B鈍感
          if (b_sense >= 3 && b_insensible) {
            await k0_com_kojo['com-16-2'](dict);
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k0_com_kojo['com-16-3'](dict);
          // B感覚Lv3以上＋B鈍感
          if (b_sense >= 3 && b_insensible) {
            await k0_com_kojo['com-16-4'](dict);
          }
        } else {
          // それ以外
          await k0_com_kojo['com-16-5'](dict);
          // B感覚Lv3以上＋B鈍感
          if (b_sense >= 3 && b_insensible) {
            await k0_com_kojo['com-16-6'](dict);
          }
        }
        EraChara.get(target).cflag.set(317, 1);
        return 0;
      }

      // 二回目以降
      // 淫乱
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(317) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-16-7'](dict);
        // B感覚Lv3以上＋B鈍感
        if (b_sense >= 3 && b_insensible) {
          await k0_com_kojo['com-16-8'](dict);
        }
        EraChara.get(target).cflag.set(317, 4);
      } else if (
        // 爱慕
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(317) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-16-9'](dict);
        // B感覚Lv3以上＋B鈍感
        if (b_sense >= 3 && b_insensible) {
          await k0_com_kojo['com-16-10'](dict);
        }
        EraChara.get(target).cflag.set(317, 3);
      } else if (
        EraChara.get(target).cflag.get(317) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k0_com_kojo['com-16-11'](dict);
        // B感覚Lv3以上＋B鈍感
        if (b_sense >= 3 && b_insensible) {
          await k0_com_kojo['com-16-12'](dict);
        }
        EraChara.get(target).cflag.set(317, 2);
      }
      return 0;
    }
    if (!EraChara.get(target).tequip.get(16)) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(377) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-16-13'](dict);
        EraChara.get(target).cflag.set(377, 3);
      } else if (
        // 爱慕
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(377) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-16-14'](dict);
        EraChara.get(target).cflag.set(377, 2);
      } else if (
        EraChara.get(target).cflag.get(377) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k0_com_kojo['com-16-15'](dict);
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
      const a_sense = EraChara.get(target).abl.get(3) || 0;
      const a_insensible = EraChara.get(target).talent.get(105) === 1;

      // 初めて（CFLAG:320 == 0）
      if (EraChara.get(target).cflag.get(320) === 0) {
        // 淫乱
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-19-1']();
          // A感覚Lv3以上＋A鈍感
          if (a_sense >= 3 && a_insensible) {
            await k0_com_kojo['com-19-2'](dict);
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k0_com_kojo['com-19-3']();
          // A感覚Lv3以上＋A鈍感
          if (a_sense >= 3 && a_insensible) {
            await k0_com_kojo['com-19-4'](dict);
          }
        } else {
          // それ以外
          await k0_com_kojo['com-19-5']();
          // A鈍感
          if (a_insensible) {
            await k0_com_kojo['com-19-6'](dict);
          }
        }
        EraChara.get(target).cflag.set(320, 1);
        return 0;
      }

      // 二回目以降
      // 淫乱＋A感覚Lv3以上
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(320) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-19-7'](dict);
        // A鈍感
        if (a_insensible) {
          await k0_com_kojo['com-19-8'](dict);
        }
        EraChara.get(target).cflag.set(320, 7);
      } else if (
        // 淫乱
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(320) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-19-9'](dict);
        // A鈍感
        if (a_insensible) {
          await k0_com_kojo['com-19-10'](dict);
        }
        EraChara.get(target).cflag.set(320, 6);
      } else if (
        // 爱＋A感覚Lv3以上
        EraChara.get(target).talent.get(85) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(320) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-19-11'](dict);
        // A鈍感
        if (a_insensible) {
          await k0_com_kojo['com-19-12'](dict);
        }
        EraChara.get(target).cflag.set(320, 5);
      } else if (
        // 爱慕
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(320) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-19-13']();
        // A鈍感
        if (a_insensible) {
          await k0_com_kojo['com-19-14'](dict);
        }
        EraChara.get(target).cflag.set(320, 4);
      } else if (
        // A感覚Lv3以上
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(320) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-19-15'](dict);
        // A鈍感
        if (a_insensible) {
          await k0_com_kojo['com-19-16'](dict);
        }
        EraChara.get(target).cflag.set(320, 3);
      } else if (
        EraChara.get(target).cflag.get(320) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k0_com_kojo['com-19-17']();
        // A鈍感
        if (a_insensible) {
          await k0_com_kojo['com-19-18'](dict);
        }
        EraChara.get(target).cflag.set(320, 2);
      }
      return 0;
    }
    if (!EraChara.get(target).tequip.get(19)) {
      const a_sense = EraChara.get(target).abl.get(3) || 0;
      // 淫乱（门槛是 < 不是 <=）
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-19-19']();
        EraChara.get(target).cflag.set(379, 4);
      } else if (
        // 爱慕
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-19-20']();
        EraChara.get(target).cflag.set(379, 3);
      } else if (
        // A感覚Lv3以上
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-19-21']();
        EraChara.get(target).cflag.set(379, 2);
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k0_com_kojo['com-19-22']();
        EraChara.get(target).cflag.set(379, 1);
      }
      return 0;
    }
  }

  /** COM 20：正常位 */
  async com_20(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    const hometown_lover = EraChara.get(target).talent.get(317) === 4;
    const v_sense = EraChara.get(target).abl.get(2) || 0;
    const v_insensible = EraChara.get(target).talent.get(103) === 1;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(321) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-20-1'](dict);
          await era.printAndWait(
            `${target_name}自己把两腿张开让${player_name}的大鸡鸡插了进来。`,
          );
          await k0_com_kojo['com-20-2']();

          if (hometown_lover) {
            await era.printAndWait(
              `${target_name}用两腿紧紧的挟住${player_name}的腰发出了快活的呻吟。`,
            );
            await k0_com_kojo['com-20-3'](dict);
          } else {
            await era.printAndWait(
              `${target_name}用两腿紧紧的挟住${player_name}的腰发出了快活的呻吟………`,
            );
          }
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await k0_com_kojo['com-20-4'](dict);
          await era.printAndWait(
            `${target_name}有点害羞的把两腿张开、把${player_name}的大鸡鸡放了进来。`,
          );
          await k0_com_kojo['com-20-5']({
            ...dict,
            hometown_lover: hometown_lover,
          });
        } else {
          await k0_com_kojo['com-20-6']({
            ...dict,
            hometown_lover: hometown_lover,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-20-7']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被调教出了快感、很愉快的吞下了${player_name}的大鸡鸡………`,
            );
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_com_kojo['com-20-8'](dict);

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被开发得觉醒了快感、很愉快的吞下了${player_name}的大鸡鸡………`,
            );
          }
        } else {
          await k0_com_kojo['com-20-9']({
            ...dict,
            v_insensible: v_insensible,
          });
        }
      }
      EraChara.get(target).cflag.set(321, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 8 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-20-10'](dict);
          await era.printAndWait(
            `${target_name}用手脚缠住${player_name}反复的接吻并被持续被侵犯着………`,
          );
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-20-11']();
          await era.printAndWait(
            `${target_name}被抽插着阴道深处痛的唤出声来、抱住了${player_name}。`,
          );
          await k0_com_kojo['com-20-12'](dict);
        } else {
          await k0_com_kojo['com-20-13']();
          await era.printAndWait(
            `${target_name}用两脚勾住${player_name}的腰、像动物似的娇喘起来………`,
          );
        }
        EraChara.get(target).cflag.set(321, 9);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-20-14'](dict);
          await era.printAndWait(
            `${target_name}像中毒患者似的牙齿不停地打着冷战并抱紧了${player_name}。`,
          );
          await k0_com_kojo['com-20-15'](dict);
          await era.printAndWait(
            `如果是过去认识${target_name}的人听到这些下流的话肯定会以为自己耳朵出问题了、${target_name}继续被${player_name}侵犯着………`,
          );
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-20-16'](dict);
        } else {
          await k0_com_kojo['com-20-17']();
          await era.printAndWait(
            `${target_name}用双手搂住${player_name}的脖子含情脉脉地抱住了${player_name}。`,
          );
          await k0_com_kojo['com-20-18']();
        }
        EraChara.get(target).cflag.set(321, 8);
      } else if (
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-20-19']();
          await era.printAndWait(
            `已经完全变成性爱狂的${target_name}用脚缠住${player_name}的腰舍不得松开………`,
          );
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-20-20'](dict);
        } else {
          await k0_com_kojo['com-20-21'](dict);
        }
        EraChara.get(target).cflag.set(321, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-20-22']();

          if (v_sense >= 3 && v_insensible) {
            await k0_com_kojo['com-20-23'](dict);
            await era.printAndWait(
              `${target_name}钝感的私处被开发得感觉到了快乐、很愉快地吞下了${player_name}的大鸡鸡。`,
            );
            await k0_com_kojo['com-20-24'](dict);
          } else
            await k0_com_kojo['com-20-25']({
              ...dict,
              v_insensible: v_insensible,
            });
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-20-26']();

          if (v_sense >= 3 && v_insensible) {
            await k0_com_kojo['com-20-27']();
            await era.printAndWait(
              `${target_name}钝感的私处被开发得感觉到了快乐、很愉快地吞下了${player_name}的大鸡鸡。`,
            );
            await k0_com_kojo['com-20-28'](dict);
          } else
            await k0_com_kojo['com-20-29']({
              ...dict,
              v_insensible: v_insensible,
            });
        } else {
          await k0_com_kojo['com-20-30']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被开发得感觉到了快乐、很愉快地吞下了${player_name}的大鸡鸡。`,
            );
            await k0_com_kojo['com-20-31'](dict);
          } else
            await k0_com_kojo['com-20-32']({
              ...dict,
              v_insensible: v_insensible,
            });
        }
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-20-33']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被开发得感觉到了快乐、很愉快地吞下了${player_name}的大鸡鸡。`,
            );
            await k0_com_kojo['com-20-34'](dict);
          } else if (v_insensible) {
            await k0_com_kojo['com-20-35'](dict);
            await era.printAndWait(
              `但是比起这个${target_name}更为被${player_name}所抱住的这一事实而心动不已………`,
            );
          } else {
            await k0_com_kojo['com-20-36'](dict);
          }
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-20-37']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被开发得感觉到了快乐、很愉快地吞下了${player_name}的大鸡鸡。`,
            );
            await k0_com_kojo['com-20-38']();
            await era.printAndWait(
              `${target_name}脉脉含情地在${player_name}的耳边轻声说着并发出了娇喘声………`,
            );
          } else if (v_insensible) {
            await k0_com_kojo['com-20-39'](dict);
            await era.printAndWait(
              `但是比起这个${target_name}更为被${player_name}所抱住的这一事实而心动不已………`,
            );
          } else {
            await k0_com_kojo['com-20-40'](dict);
          }
        } else {
          await k0_com_kojo['com-20-41']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被开发得感觉到了快乐、很愉快地吞下了${player_name}的大鸡鸡。`,
            );
            await k0_com_kojo['com-20-42'](dict);
          } else if (v_insensible) {
            await k0_com_kojo['com-20-43'](dict);
            await era.printAndWait(
              `但是比起这个${target_name}更为被${player_name}所抱住的这一事实而心动不已………`,
            );
          } else {
            await k0_com_kojo['com-20-44'](dict);
          }
        }
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        v_sense >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-20-45'](dict);

        if (v_insensible) {
          await era.printAndWait(
            `${target_name}钝感的私处被开发得感觉到了快乐、很愉快的吞下了${player_name}的大鸡鸡………`,
          );
        }
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-20-46']({ ...dict, v_insensible: v_insensible });
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-20-47']({ ...dict, v_insensible: v_insensible });
        EraChara.get(target).cflag.set(321, 2);
      }
      return 0;
    }
  }

  /** COM 21：背后位 */
  async com_21(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    const hometown_lover = EraChara.get(target).talent.get(317) === 4;
    const v_sense = EraChara.get(target).abl.get(2) || 0;
    const v_insensible = EraChara.get(target).talent.get(103) === 1;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-21-1'](dict);
          await era.printAndWait(
            `${player_name}抓住她的腰毫不犹豫的把肉棒插进了阴道深处。`,
          );
          await k0_com_kojo['com-21-2']({
            ...dict,
            hometown_lover: hometown_lover,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_com_kojo['com-21-3']();
          await era.printAndWait(
            `${player_name}向${target_name}发出了决定性的一击将阴茎插进了阴道里。`,
          );
          await k0_com_kojo['com-21-4']({
            ...dict,
            hometown_lover: hometown_lover,
          });
        } else {
          await k0_com_kojo['com-21-5']({
            ...dict,
            hometown_lover: hometown_lover,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-21-6']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被调教出了快感、很愉快的吞下了从后面插进来的${player_name}的大鸡鸡………`,
            );
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_com_kojo['com-21-7']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处经过开发觉醒了快感、很愉快的吞下了从后面插进来的${player_name}的大鸡鸡………`,
            );
          }
        } else {
          await k0_com_kojo['com-21-8']({
            ...dict,
            v_insensible: v_insensible,
          });
        }
      }
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 8 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-21-9']();
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-21-10']();
          await era.printAndWait(
            `${player_name}抓住${target_name}的腰好像为了拍打屁股似的一次一次地把腰向前送。`,
          );
          await k0_com_kojo['com-21-11']();
        } else {
          await k0_com_kojo['com-21-12']();
          await era.printAndWait(
            `${target_name}淫荡的扭着屁股、向${player_name}撒娇。`,
          );
          await k0_com_kojo['com-21-13']();
        }
        EraChara.get(target).cflag.set(322, 9);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-21-14'](dict);
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-21-15'](dict);
        } else {
          await k0_com_kojo['com-21-16'](dict);
        }
        EraChara.get(target).cflag.set(322, 8);
      } else if (
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-21-17'](dict);
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-21-18'](dict);
        } else {
          await k0_com_kojo['com-21-19'](dict);
        }
        EraChara.get(target).cflag.set(322, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-21-20']();
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-21-21'](dict);
        } else {
          await k0_com_kojo['com-21-22']();
        }
        if (v_sense >= 3 && v_insensible) {
          await era.printAndWait(
            `${target_name}钝感的私处被调教出了快感、好像很愉快的吞下了从后面插进来的${player_name}的大鸡鸡、滴落出了爱液………`,
          );
        } else
          await k0_com_kojo['com-21-23']({
            ...dict,
            v_insensible: v_insensible,
          });
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-21-24']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被开发得觉醒了快感、很愉快的吞下了从后面插进来的${player_name}的大鸡鸡………`,
            );
          } else if (v_insensible) {
            await k0_com_kojo['com-21-25'](dict);
            await era.printAndWait(
              `但是比起这个${target_name}更为被${player_name}所抱住的这一事实而心动不已………`,
            );
          }
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-21-26'](dict);

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被开发得觉醒了快感、很愉快的吞下了从后面插进来的${player_name}的大鸡鸡………`,
            );
          } else if (v_insensible) {
            await k0_com_kojo['com-21-27'](dict);
            await era.printAndWait(
              `但是比起这个${target_name}更为被${player_name}所抱住的这一事实而心动不已………`,
            );
          }
        } else {
          await k0_com_kojo['com-21-28'](dict);
          await era.printAndWait(
            `${player_name}抓住哀叫着的${target_name}的屁股、更加粗暴地往阴道里面抽插`,
          );
          await k0_com_kojo['com-21-29']({
            ...dict,
            v_sense: v_sense,
            v_insensible: v_insensible,
          });
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        v_sense >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-21-30']();

        if (v_insensible) {
          await era.printAndWait(
            `${target_name}钝感的私处被开发得觉醒了快感、很愉快的吞下了从后面插进来的${player_name}的大鸡鸡………`,
          );
        }
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-21-31']({ ...dict, v_insensible: v_insensible });
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-21-32']({ ...dict, v_insensible: v_insensible });
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  /** COM 22：对面座位 */
  async com_22(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    const v_sense = EraChara.get(target).abl.get(2) || 0;
    const v_insensible = EraChara.get(target).talent.get(103) === 1;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(323) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-22-1']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被调教出了快感、很愉快的吞下了${player_name}插进来的大鸡鸡………`,
            );
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_com_kojo['com-22-2']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被开发得觉醒了快感、很愉快的吞下了${player_name}插进来的大鸡鸡………`,
            );
          }
        } else {
          await k0_com_kojo['com-22-3']({
            ...dict,
            v_insensible: v_insensible,
          });
        }
      }
      EraChara.get(target).cflag.set(323, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 8 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-22-4'](dict);
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-22-5'](dict);
        } else {
          await k0_com_kojo['com-22-6'](dict);
        }
        EraChara.get(target).cflag.set(323, 9);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-22-7'](dict);
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-22-8'](dict);
        } else {
          await k0_com_kojo['com-22-9']();
          await era.printAndWait(
            `按照${target_name}所说的紧紧顶住阴道口、她就在${player_name}的耳边呼着灼热的气息。`,
          );
          await k0_com_kojo['com-22-10'](dict);
        }
        EraChara.get(target).cflag.set(323, 8);
      } else if (
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-22-11'](dict);
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-22-12'](dict);
        } else {
          await k0_com_kojo['com-22-13'](dict);
        }
        EraChara.get(target).cflag.set(323, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-22-14']();
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-22-15']();
        } else {
          await k0_com_kojo['com-22-16']();
        }

        if (v_sense >= 3 && v_insensible) {
          await k0_com_kojo['com-22-17'](dict);
        } else if (v_insensible) {
          await k0_com_kojo['com-22-18'](dict);
        } else {
          await era.printAndWait(
            `${target_name}的私处像想要紧紧缠住${player_name}的鸡鸡似的蠢动着………`,
          );
        }
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-22-19']();
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-22-20'](dict);
        } else {
          await k0_com_kojo['com-22-21']();
        }

        if (v_sense >= 3 && v_insensible) {
          await k0_com_kojo['com-22-22'](dict);
        } else if (v_insensible) {
          await era.printAndWait(
            `${target_name}的私处不太容易有感觉、只有被${player_name}抱了的事实在脑海中回荡………`,
          );
        } else {
          await era.printAndWait(
            `${target_name}的私处像想要紧紧缠住${player_name}的鸡鸡似的蠢动着………`,
          );
        }
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        v_sense >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-22-23']();

        if (v_insensible) {
          await era.printAndWait(
            `${target_name}钝感的私处被开发得觉醒了快感、把插进来的${player_name}的鸡鸡毫不费力地连根吞了下去………`,
          );
        }
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-22-24']({ ...dict, v_insensible: v_insensible });
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-22-25']({ ...dict, v_insensible: v_insensible });
        EraChara.get(target).cflag.set(323, 2);
      }
      return 0;
    }
  }

  /** COM 23：背面座位 */
  async com_23(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    const v_sense = EraChara.get(target).abl.get(2) || 0;
    const v_insensible = EraChara.get(target).talent.get(103) === 1;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(324) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-23-1']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被调教出了快感、很愉快的连根吞下了${player_name}插进来的大鸡鸡………`,
            );
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_com_kojo['com-23-2']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被开发得觉醒了快感、很愉快的连根吞下了${player_name}插进来的大鸡鸡………`,
            );
          }
        } else {
          await k0_com_kojo['com-23-3']({
            ...dict,
            v_insensible: v_insensible,
          });
        }
      }
      EraChara.get(target).cflag.set(324, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 8 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-23-4'](dict);
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-23-5'](dict);
        } else {
          await k0_com_kojo['com-23-6'](dict);
        }
        EraChara.get(target).cflag.set(324, 9);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-23-7'](dict);
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-23-8'](dict);
        } else {
          await k0_com_kojo['com-23-9'](dict);
        }
        EraChara.get(target).cflag.set(324, 8);
      } else if (
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-23-10'](dict);
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-23-11'](dict);
        } else {
          await k0_com_kojo['com-23-12'](dict);
        }
        EraChara.get(target).cflag.set(324, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-23-13']();
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-23-14']();
        } else {
          await k0_com_kojo['com-23-15'](dict);
        }

        if (v_sense >= 3 && v_insensible) {
          await k0_com_kojo['com-23-16'](dict);
        } else if (v_insensible) {
          await k0_com_kojo['com-23-17'](dict);
        } else {
          await era.printAndWait(
            `${target_name}的私处像想要紧紧缠住${player_name}的鸡鸡似的蠢动着………`,
          );
        }
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-23-18']();
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-23-19']();
          await era.printAndWait(
            `${player_name}抓住说出可爱发言的${target_name}的腰像玩弄般的摇动着。`,
          );
          await k0_com_kojo['com-23-20']();
        } else {
          await k0_com_kojo['com-23-21']();
        }

        if (v_sense >= 3 && v_insensible) {
          await k0_com_kojo['com-23-22'](dict);
        } else if (v_insensible) {
          await era.printAndWait(
            `${target_name}的私处不太容易有感觉、只有被${player_name}抱了的事实在脑海中回荡着………`,
          );
        } else {
          await era.printAndWait(
            `${target_name}的私处像想要紧紧缠住${player_name}的鸡鸡似的蠢动着………`,
          );
        }
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        v_sense >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-23-23']();

        if (v_insensible) {
          await era.printAndWait(
            `${target_name}钝感的私处被开发得觉醒了快感、很愉快的连根吞下了${player_name}插进来的大鸡鸡………`,
          );
        }
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-23-24']({ ...dict, v_insensible: v_insensible });
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-23-25']({ ...dict, v_insensible: v_insensible });
        EraChara.get(target).cflag.set(324, 2);
      }
      return 0;
    }
  }

  /** COM 26：正常位肛交 */
  async com_26(rand) {
    const { rand_n, target } = bind_ctx(rand);
    const a_sense = EraChara.get(target).abl.get(3) || 0;
    const a_insensible = EraChara.get(target).talent.get(105) === 1;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(327) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-26-1']({
          ...dict,
          a_sense: a_sense,
          a_insensible: a_insensible,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-26-2']({
          ...dict,
          a_sense: a_sense,
          a_insensible: a_insensible,
        });
      } else {
        await k0_com_kojo['com-26-3']({ ...dict, a_insensible: a_insensible });
      }
      EraChara.get(target).cflag.set(327, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-26-4']();
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-26-5'](dict);
        } else {
          await k0_com_kojo['com-26-6']();
        }

        await k0_com_kojo['com-26-7']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-26-8']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_com_kojo['com-26-9']();
        } else {
          await k0_com_kojo['com-26-10']();
        }

        await k0_com_kojo['com-26-11']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-26-12']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-26-13']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-26-14']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(327, 2);
      }
      return 0;
    }
  }

  /** COM 27：背后位肛交 */
  async com_27(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    const a_sense = EraChara.get(target).abl.get(3) || 0;
    const a_insensible = EraChara.get(target).talent.get(105) === 1;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(328) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-27-1']();
        await era.printAndWait(
          `${target_name}的肛门由于对被侵犯的期待感而下流的敞开了、吞下了${player_name}的大鸡鸡………`,
        );

        await k0_com_kojo['com-27-2']({
          ...dict,
          a_sense: a_sense,
          a_insensible: a_insensible,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-27-3']({
          ...dict,
          a_sense: a_sense,
          a_insensible: a_insensible,
        });
      } else {
        await k0_com_kojo['com-27-4']();
        await era.printAndWait(
          `一边按住想逃走的${target_name}、一边侵犯着${player_name}的肛门………`,
        );

        await k0_com_kojo['com-27-5']({ ...dict, a_insensible: a_insensible });
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-27-6']({
            ...dict,
            a_insensible: a_insensible,
          });
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-27-7']({
            ...dict,
            a_insensible: a_insensible,
          });
        } else {
          await k0_com_kojo['com-27-8']({
            ...dict,
            a_insensible: a_insensible,
          });
        }
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-27-9']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (a_insensible) {
          if (rand_n(2) === 0) {
            await k0_com_kojo['com-27-10'](dict);
          } else {
            await k0_com_kojo['com-27-11'](dict);
          }
        } else {
          if (rand_n(2) === 0) {
            await k0_com_kojo['com-27-12']();
            await era.printAndWait(
              `${target_name}被调教过的肛门很轻松地吞下了${player_name}的大鸡鸡………`,
            );
          } else {
            await k0_com_kojo['com-27-13'](dict);
          }
        }
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-27-14']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-27-15']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-27-16']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  /** COM 28：对面座位肛交 */
  async com_28(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    const a_sense = EraChara.get(target).abl.get(3) || 0;
    const a_insensible = EraChara.get(target).talent.get(105) === 1;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(329) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-28-1']({
          ...dict,
          a_sense: a_sense,
          a_insensible: a_insensible,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-28-2']({
          ...dict,
          a_sense: a_sense,
          a_insensible: a_insensible,
        });
      } else {
        await k0_com_kojo['com-28-3']({ ...dict, a_insensible: a_insensible });
      }
      EraChara.get(target).cflag.set(329, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-28-4']();

          if (a_insensible) {
            await era.printAndWait(
              `${target_name}钝感的肛门被调教出了快感、一将鸡鸡连根吞下、${target_name}就抱住${player_name}发出了淫荡的声音………`,
            );
          } else {
            await era.printAndWait(
              `${target_name}每次被从下方抽插肛门就会用力抱住${player_name}在耳边发出娇喘………`,
            );
          }
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-28-5']();

          if (a_insensible) {
            await era.printAndWait(
              `${target_name}钝感的肛门被调教出了快感、一将鸡鸡连根吞下、${target_name}就抱住${player_name}发出了淫荡的声音………`,
            );
          }
        } else {
          await k0_com_kojo['com-28-6']();

          if (a_insensible) {
            await era.printAndWait(
              `${target_name}钝感的肛门被调教出了快感、一将鸡鸡连根吞下、${target_name}就抱住${player_name}发出了淫荡的声音………`,
            );
          }
        }
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (a_insensible) {
          await k0_com_kojo['com-28-7']();
          await era.printAndWait(
            `${target_name}钝感的肛门一将${player_name}的鸡鸡连根吞下、${target_name}就抱住${player_name}不想放开的样子………`,
          );
        } else {
          await k0_com_kojo['com-28-8'](dict);
        }
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_com_kojo['com-28-9']();
        } else {
          await k0_com_kojo['com-28-10']();
        }

        if (a_insensible) {
          await era.printAndWait(
            `${target_name}钝感的肛门被开发得觉醒了快感、一将鸡鸡连根吞下、${target_name}就抱住${player_name}娇喘出声………`,
          );
        }
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-28-11']();

        if (a_insensible) {
          await era.printAndWait(
            `${target_name}钝感的肛门一将${player_name}的鸡鸡连根吞下、${target_name}就抱住${player_name}不想放开的样子………`,
          );
        }
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-28-12']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-28-13']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(329, 2);
      }
      return 0;
    }
  }

  /** COM 29：背面座位肛交 */
  async com_29(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    const a_sense = EraChara.get(target).abl.get(3) || 0;
    const a_insensible = EraChara.get(target).talent.get(105) === 1;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(330) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-29-1']({
          ...dict,
          a_sense: a_sense,
          a_insensible: a_insensible,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-29-2']({
          ...dict,
          a_sense: a_sense,
          a_insensible: a_insensible,
        });
      } else {
        await k0_com_kojo['com-29-3']({ ...dict, a_insensible: a_insensible });
      }
      EraChara.get(target).cflag.set(330, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_com_kojo['com-29-4']({
            ...dict,
            a_insensible: a_insensible,
          });
        } else {
          await k0_com_kojo['com-29-5']();

          if (a_insensible) {
            await k0_com_kojo['com-29-6'](dict);
          } else {
            await era.printAndWait(
              `${target_name}淫猥地摇着腰身、一边不断地收缩肛门一边品味着${player_name}的鸡鸡………`,
            );
          }
        }
        EraChara.get(target).cflag.set(330, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-29-7']();

        if (a_insensible) {
          await era.printAndWait(
            `${target_name}钝感的肛门将${player_name}的鸡鸡连根吞下、${target_name}愉悦的像磨盘似的扭着腰………`,
          );
        } else {
          await k0_com_kojo['com-29-8'](dict);
        }
        EraChara.get(target).cflag.set(330, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_com_kojo['com-29-9']({
            ...dict,
            a_insensible: a_insensible,
          });
        } else {
          await k0_com_kojo['com-29-10']({
            ...dict,
            a_insensible: a_insensible,
          });
        }
        EraChara.get(target).cflag.set(330, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-29-11']();

        if (a_insensible) {
          await era.printAndWait(
            `${target_name}钝感的肛门一将${player_name}的鸡鸡连根吞下、${target_name}就很愉悦的样子………`,
          );
        }
        EraChara.get(target).cflag.set(330, 4);
      } else if (
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-29-12']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(330, 3);
      } else if (
        EraChara.get(target).cflag.get(330) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-29-13']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(330, 2);
      }
      return 0;
    }
  }

  /** COM 30：手淫 */
  async com_30(rand) {
    const { rand_n, target } = bind_ctx(rand);
    const serve = EraChara.get(target).abl.get(16) || 0;
    const semen_addict = EraChara.get(target).abl.get(32) || 0;
    const penis = EraChara.get(era_flag.player).talent.get(318) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(331) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-30-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-30-2']();
      } else await k0_com_kojo['com-30-3']({ serve: serve });
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        serve >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-30-4']({ penis: penis });
        if (rand_n(2) === 0) {
          await k0_com_kojo['com-30-5']({
            ...dict,
            semen_addict: semen_addict,
          });
        } else {
          await k0_com_kojo['com-30-6']({
            ...dict,
            semen_addict: semen_addict,
          });
        }
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        serve >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-30-7']({ penis: penis });
        if (rand_n(2) === 0) {
          await k0_com_kojo['com-30-8']({
            ...dict,
            semen_addict: semen_addict,
          });
        } else {
          await k0_com_kojo['com-30-9']({
            ...dict,
            semen_addict: semen_addict,
          });
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        serve >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-30-10']({ semen_addict: semen_addict });
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        serve >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-30-11']();
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-30-12']();
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { target } = bind_ctx(rand);
    const serve = EraChara.get(target).abl.get(16) || 0;
    const semen_addict = EraChara.get(target).abl.get(32) || 0;
    const penis = EraChara.get(era_flag.player).talent.get(318) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-31-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-31-2']();
      } else await k0_com_kojo['com-31-3']({ serve: serve });
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        serve >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-31-4']({
          ...dict,
          penis: penis,
          semen_addict: semen_addict,
        });
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-31-5']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        serve >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-31-6']({
          ...dict,
          penis: penis,
          semen_addict: semen_addict,
        });
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        serve >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-31-7']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-31-8']();
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  /** COM 32：乳交 */
  async com_32(rand) {
    const { rand_n, target } = bind_ctx(rand);
    const serve = EraChara.get(target).abl.get(16) || 0;
    const semen_addict = EraChara.get(target).abl.get(32) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(333) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-32-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-32-2'](dict);
      } else await k0_com_kojo['com-32-3']({ serve: serve });
      EraChara.get(target).cflag.set(333, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        serve >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_com_kojo['com-32-4']({
            ...dict,
            semen_addict: semen_addict,
          });
        } else {
          await k0_com_kojo['com-32-5']({
            ...dict,
            semen_addict: semen_addict,
          });
        }
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-32-6']();
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k0_com_kojo['com-32-7'](dict);
        }
        await k0_com_kojo['com-32-8']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(333, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        serve >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_com_kojo['com-32-9']({
            ...dict,
            semen_addict: semen_addict,
          });
        } else {
          await k0_com_kojo['com-32-10']({
            ...dict,
            semen_addict: semen_addict,
          });
        }
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        serve >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-32-11']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-32-12']();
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
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-33-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-33-2']();
      } else {
        await k0_com_kojo['com-33-3']();
      }
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-33-4'](dict);
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-33-5']();
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-33-6'](dict);
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-33-7']();
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-33-8']();
        EraChara.get(target).cflag.set(334, 2);
      }
      return 0;
    }
  }

  /** COM 34：骑乘位 */
  async com_34(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    const v_sense = EraChara.get(target).abl.get(2) || 0;
    const v_insensible = EraChara.get(target).talent.get(103) === 1;
    const mark = (i) => EraChara.get(target).mark.get(i) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(335) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-34-1'](dict);

          if (EraChara.get(target).talent.get(317) === 4) {
            await k0_com_kojo['com-34-2'](dict);
          } else {
            await k0_com_kojo['com-34-3'](dict);
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_com_kojo['com-34-4'](dict);

          if (EraChara.get(target).talent.get(317) === 4) {
            await k0_com_kojo['com-34-5'](dict);
          } else {
            await k0_com_kojo['com-34-6'](dict);
          }
        } else {
          await k0_com_kojo['com-34-7']();

          if (EraChara.get(target).talent.get(317) === 4) {
            await k0_com_kojo['com-34-8'](dict);
          } else {
            await k0_com_kojo['com-34-9'](dict);
          }
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-34-10']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被调教出了快感、自己一边看着一边把${player_name}的阴茎连根吞下并开始淫猥地像磨盘似的扭着腰………………`,
            );
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_com_kojo['com-34-11']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被开发得觉醒了快感、自己将${player_name}的阴茎连根吞下并开始上下动起了腰………`,
            );
          }
        } else {
          await k0_com_kojo['com-34-12']({
            ...dict,
            v_insensible: v_insensible,
          });
        }
      }
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 8 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k0_com_kojo['com-34-13'](dict);
          if (EraChara.get(target).talent.get(153) !== 1) {
            await k0_com_kojo['com-34-14']();
          }
        } else if (rand_n(3) === 0) {
          await k0_com_kojo['com-34-15'](dict);
          await era.printAndWait(
            `${target_name}好不容易集中起残存的理性却只是向${player_name}提出了下流的要求。`,
          );
          await k0_com_kojo['com-34-16']();
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-34-17'](dict);
        } else {
          await k0_com_kojo['com-34-18'](dict);
        }
        EraChara.get(target).cflag.set(335, 9);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k0_com_kojo['com-34-19'](dict);
        } else if (rand_n(3) === 0) {
          await k0_com_kojo['com-34-20'](dict);
          await era.printAndWait(
            `${target_name}已经完全将沉浸在与${player_name}的快乐之中作为活下去的理由的样子。`,
          );
          await k0_com_kojo['com-34-21']();
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-34-22'](dict);
        } else {
          await k0_com_kojo['com-34-23'](dict);
          await era.printAndWait(
            `${target_name}在${player_name}的身上扭动着腰娇喘不已………`,
          );
        }
        EraChara.get(target).cflag.set(335, 8);
      } else if (
        EraChara.get(target).talent.get(75) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k0_com_kojo['com-34-24'](dict);
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-34-25'](dict);
        } else {
          await k0_com_kojo['com-34-26']();
          await era.printAndWait(
            `${target_name}为了贪求${player_name}的鸡鸡不断上下扭动着腰。`,
          );
          await k0_com_kojo['com-34-27'](dict);
        }
        EraChara.get(target).cflag.set(335, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k0_com_kojo['com-34-28']({
            ...dict,
            v_sense: v_sense,
            v_insensible: v_insensible,
          });
        } else if (rand_n(3) === 0) {
          await k0_com_kojo['com-34-29']({
            ...dict,
            v_sense: v_sense,
            v_insensible: v_insensible,
          });
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-34-30']({
            ...dict,
            v_sense: v_sense,
            v_insensible: v_insensible,
          });
        } else {
          await k0_com_kojo['com-34-31']({
            ...dict,
            v_sense: v_sense,
            v_insensible: v_insensible,
          });
        }
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k0_com_kojo['com-34-32']({
            ...dict,
            v_sense: v_sense,
            v_insensible: v_insensible,
          });
        } else if (rand_n(3) === 0) {
          await k0_com_kojo['com-34-33']();

          if (v_sense >= 3 && v_insensible) {
            await era.printAndWait(
              `${target_name}钝感的私处被开发得觉醒了快感、自己将${player_name}的阴茎连根吞下并发出了很带感的呻吟声………`,
            );
          } else await k0_com_kojo['com-34-34']({ ...dict, v_sense: v_sense });
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-34-35']();

          if (v_sense >= 3 && v_insensible) {
            await k0_com_kojo['com-34-36'](dict);
          } else if (v_sense >= 3) {
            await era.printAndWait(
              `${target_name}一边淫笑着、一边继续努力侍奉着${player_name}………`,
            );
          }
        } else {
          await k0_com_kojo['com-34-37']();

          if (v_sense >= 3 && v_insensible) {
            await k0_com_kojo['com-34-38'](dict);
          } else if (v_sense >= 3) {
            await era.printAndWait(
              `${target_name}陶醉地舂动着腰引诱着${player_name}射精………`,
            );
          }
        }
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        mark(2) === 3 &&
        v_sense >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(4) === 0) {
          await k0_com_kojo['com-34-39']({
            ...dict,
            v_insensible: v_insensible,
          });
        } else if (rand_n(3) === 0) {
          await k0_com_kojo['com-34-40']({
            ...dict,
            v_insensible: v_insensible,
          });
        } else if (rand_n(2) === 0) {
          await k0_com_kojo['com-34-41']({
            ...dict,
            v_insensible: v_insensible,
          });
        } else {
          await k0_com_kojo['com-34-42']({
            ...dict,
            v_insensible: v_insensible,
          });
        }
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        mark(2) === 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-34-43']({ ...dict, v_insensible: v_insensible });
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-34-44']({ ...dict, v_insensible: v_insensible });
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  /** COM 35：全身擦洗 */
  async com_35(rand) {
    const { target } = bind_ctx(rand);
    const serve = EraChara.get(target).abl.get(16) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(336) === 0) {
      await k0_com_kojo['com-35-1']({ ...dict, serve: serve });
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        serve >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-35-2'](dict);
        EraChara.get(target).cflag.set(336, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        serve >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-35-3'](dict);
        EraChara.get(target).cflag.set(336, 4);
      } else if (
        serve >= 3 &&
        (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-35-4']();
        EraChara.get(target).cflag.set(336, 3);
      } else if (
        EraChara.get(target).cflag.get(336) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-35-5']();
        EraChara.get(target).cflag.set(336, 2);
      }
      return 0;
    }
  }

  /** COM 36：骑乘位肛交 */
  async com_36(rand) {
    const { rand_n, target, target_name, player_name } = bind_ctx(rand);
    const a_sense = EraChara.get(target).abl.get(3) || 0;
    const a_insensible = EraChara.get(target).talent.get(105) === 1;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(337) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-36-1']({
          ...dict,
          a_sense: a_sense,
          a_insensible: a_insensible,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-36-2']({
          ...dict,
          a_sense: a_sense,
          a_insensible: a_insensible,
        });
      } else {
        await k0_com_kojo['com-36-3']({ ...dict, a_insensible: a_insensible });
      }
      EraChara.get(target).cflag.set(337, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_com_kojo['com-36-4']({
            ...dict,
            a_insensible: a_insensible,
          });
        } else {
          await k0_com_kojo['com-36-5']({
            ...dict,
            a_insensible: a_insensible,
          });
        }
        EraChara.get(target).cflag.set(337, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-36-6']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k0_com_kojo['com-36-7']({
            ...dict,
            a_insensible: a_insensible,
          });
        } else {
          await k0_com_kojo['com-36-8']({
            ...dict,
            a_insensible: a_insensible,
          });
        }
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-36-9']();

        if (a_insensible) {
          await era.printAndWait(
            `虽然${target_name}的肛门还在纠正钝感的开发途中、但因为是被所爱慕的${player_name}侵犯的缘故、开心的腰都停不下来的样子………`,
          );
        } else {
          await era.printAndWait(
            `${target_name}的肛门被${player_name}侵犯了、${target_name}一边开心地娇喘着一边上下动着腰………`,
          );
        }
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        a_sense >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-36-10']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-36-11']({ ...dict, a_insensible: a_insensible });
        EraChara.get(target).cflag.set(337, 2);
      }
      return 0;
    }
  }

  /** COM 37：肛门侍奉 */
  async com_37(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    const serve = EraChara.get(target).abl.get(16) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(338) === 0) {
      if (serve >= 3) {
        await k0_com_kojo['com-37-1']();
        await era.printAndWait(
          `${target_name}下定决心用舌头舔起了${player_name}的肛门………`,
        );
      } else {
        await k0_com_kojo['com-37-2']();
        await era.printAndWait(
          `${target_name}一边落泪一边亲吻着${player_name}的肛门………`,
        );
      }
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        serve >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-37-3']();
        await era.printAndWait(
          `${target_name}神情陶醉的将舌头深入${player_name}的肛门之中持续地奉仕着………`,
        );
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        serve >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-37-4'](dict);
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        serve >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-37-5'](dict);
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-37-6']();
        await era.printAndWait(
          `${target_name}一边落泪一边用舌头舔着${player_name}的肛门………`,
        );
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { target } = bind_ctx(rand);
    const masochism = EraChara.get(target).abl.get(21) || 0;
    const mark = (i) => EraChara.get(target).mark.get(i) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(341) === 0) {
      await k0_com_kojo['com-40-1']();
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        masochism >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-40-2'](dict);
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        masochism >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-40-3'](dict);
        EraChara.get(target).cflag.set(341, 4);
      } else if (
        mark(0) === 3 &&
        mark(2) === 3 &&
        (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-40-4'](dict);
        EraChara.get(target).cflag.set(341, 3);
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 &&
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-40-5'](dict);
        EraChara.get(target).cflag.set(341, 2);
      }
      return 0;
    }
  }

  /** COM 41：鞭 */
  async com_41(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    const masochism = EraChara.get(target).abl.get(21) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(342) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-41-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-41-2'](dict);
      } else {
        await k0_com_kojo['com-41-3']();
      }
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        masochism >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-41-4'](dict);
        EraChara.get(target).cflag.set(342, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        masochism >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-41-5'](dict);
        EraChara.get(target).cflag.set(342, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-41-6'](dict);
        EraChara.get(target).cflag.set(342, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        masochism >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-41-7'](dict);
        EraChara.get(target).cflag.set(342, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        masochism >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-41-8'](dict);
        EraChara.get(target).cflag.set(342, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-41-9'](dict);
        EraChara.get(target).cflag.set(342, 4);
      } else if (
        masochism >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-41-10']();
        await era.printAndWait(
          `${player_name}的鞭子在${target_name}的身上一次又一次的抽打着。`,
        );
        await k0_com_kojo['com-41-11'](dict);
        EraChara.get(target).cflag.set(342, 3);
      } else if (
        EraChara.get(target).cflag.get(342) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-41-12'](dict);
        EraChara.get(target).cflag.set(342, 2);
      }
      return 0;
    }
  }

  /** COM 42：针 */
  async com_42(rand) {
    const { target } = bind_ctx(rand);
    const masochism = EraChara.get(target).abl.get(21) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(343) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-42-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-42-2'](dict);
      } else {
        await k0_com_kojo['com-42-3']();
      }
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        masochism >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-42-4'](dict);
        EraChara.get(target).cflag.set(343, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        masochism >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-42-5'](dict);
        EraChara.get(target).cflag.set(343, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-42-6'](dict);
        EraChara.get(target).cflag.set(343, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        masochism >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-42-7'](dict);
        EraChara.get(target).cflag.set(343, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        masochism >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-42-8'](dict);
        EraChara.get(target).cflag.set(343, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-42-9'](dict);
        EraChara.get(target).cflag.set(343, 4);
      } else if (
        masochism >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-42-10'](dict);
        EraChara.get(target).cflag.set(343, 3);
      } else if (
        EraChara.get(target).cflag.get(343) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-42-11'](dict);
        EraChara.get(target).cflag.set(343, 2);
      }
      return 0;
    }
  }

  /** COM 43：眼罩 */
  async com_43(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(43)) {
      const masochism = EraChara.get(target).abl.get(21) || 0;

      if (EraChara.get(target).cflag.get(344) === 0) {
        if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(344, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(85) === 1 &&
          masochism >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          EraChara.get(target).cflag.set(344, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          masochism >= 3 &&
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
          masochism >= 3 &&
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
    if (!EraChara.get(target).tequip.get(43)) {
      if (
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
    const { target } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(44)) {
      const masochism = EraChara.get(target).abl.get(21) || 0;

      if (EraChara.get(target).cflag.get(345) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-44-1'](dict);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_com_kojo['com-44-2'](dict);
        } else {
          await k0_com_kojo['com-44-3'](dict);
        }
        EraChara.get(target).cflag.set(345, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          masochism >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-44-4'](dict);
          EraChara.get(target).cflag.set(345, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          masochism >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-44-5'](dict);
          EraChara.get(target).cflag.set(345, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-44-6'](dict);
          EraChara.get(target).cflag.set(345, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          masochism >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-44-7'](dict);
          EraChara.get(target).cflag.set(345, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          masochism >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-44-8'](dict);
          EraChara.get(target).cflag.set(345, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-44-9'](dict);
          EraChara.get(target).cflag.set(345, 4);
        } else if (
          masochism >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-44-10'](dict);
          EraChara.get(target).cflag.set(345, 3);
        } else if (
          EraChara.get(target).cflag.get(345) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k0_com_kojo['com-44-11'](dict);
          EraChara.get(target).cflag.set(345, 2);
        }
        return 0;
      }
    }
    if (!EraChara.get(target).tequip.get(44)) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-44-12']();
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-44-13']();
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-44-14']();
        EraChara.get(target).cflag.set(385, 1);
      }
      return 0;
    }
  }

  /** COM 45：口塞 */
  async com_45(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(45)) {
      const masochism = EraChara.get(target).abl.get(21) || 0;

      if (EraChara.get(target).cflag.get(346) === 0) {
        if (EraChara.get(target).talent.get(85) === 1) {
          await k0_com_kojo['com-45-1']();
        } else {
          await k0_com_kojo['com-45-2']();
        }
        EraChara.get(target).cflag.set(346, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(85) === 1 &&
          masochism >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-45-3']();
          EraChara.get(target).cflag.set(346, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          masochism >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-45-4']();
          EraChara.get(target).cflag.set(346, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-45-5']();
          EraChara.get(target).cflag.set(346, 4);
        } else if (
          masochism >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-45-6']();
          EraChara.get(target).cflag.set(346, 3);
        } else if (
          EraChara.get(target).cflag.get(346) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k0_com_kojo['com-45-7']();
          EraChara.get(target).cflag.set(346, 2);
        }
        return 0;
      }
    }
    if (!EraChara.get(target).tequip.get(45)) {
      if (
        (EraChara.get(target).talent.get(85) === 1 ||
          EraChara.get(target).talent.get(76) === 1) &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-45-8']();
        EraChara.get(target).cflag.set(386, 2);
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-45-9']();
        EraChara.get(target).cflag.set(386, 1);
      }
      return 0;
    }
  }

  /** COM 46：灌肠+肛塞 */
  async com_46(rand) {
    const { rand_n, target, target_name, sc } = bind_ctx(rand);

    const dict = {
      ...kojo_dict(target),
    };
    if (EraChara.get(target).tequip.get(46)) {
      const a_sense = EraChara.get(target).abl.get(3) || 0;
      const masochism = EraChara.get(target).abl.get(21) || 0;

      if (EraChara.get(target).cflag.get(347) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k0_com_kojo['com-46-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k0_com_kojo['com-46-2']();
        } else {
          await k0_com_kojo['com-46-3']();
        }
        EraChara.get(target).cflag.set(347, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          a_sense >= 3 &&
          masochism >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-46-4'](dict);
          EraChara.get(target).cflag.set(347, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-46-5'](dict);
          EraChara.get(target).cflag.set(347, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          a_sense >= 3 &&
          masochism >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-46-6'](dict);
          EraChara.get(target).cflag.set(347, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-46-7']();
          EraChara.get(target).cflag.set(347, 4);
        } else if (
          a_sense >= 3 &&
          masochism >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k0_com_kojo['com-46-8']();
          EraChara.get(target).cflag.set(347, 3);
        } else if (
          EraChara.get(target).cflag.get(347) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k0_com_kojo['com-46-9']();
          EraChara.get(target).cflag.set(347, 2);
        }
        return 0;
      }
    }
    if (!EraChara.get(target).tequip.get(46)) {
      const a_sense = EraChara.get(target).abl.get(3) || 0;
      const masochism = EraChara.get(target).abl.get(21) || 0;

      if (EraChara.get(target).talent.get(76) === 1) {
        if (a_sense >= 3 && masochism >= 3) {
          // 同一行输出：三段二选一/追加分档与 PRINTFORMW
          // 收行都不换行；三处 RAND 抽数留在语句内惰性求值（#624）
          await era.printAndWait(
            (rand_n(2) === 0
              ? '「呀…嗯啊、啊、啊啊！　'
              : '「啊啊～！、不行、不、不要看、') +
              (rand_n(2) === 0 ? '出来了、' : '出来、要出来了、') +
              (rand_n(3) === 0 ? '全部' : '') +
              `要排出来了啊${heart(3)}」`,
          );
          if (EraChara.get(target).tequip.get(11)) {
            // 同一行输出：二选一与 PRINTW 收行（#624）
            await era.printAndWait(
              (rand_n(2) === 0
                ? `以Ｍ字的状态大开双腿的${target_name}那秘所之中`
                : `四肢着地的${target_name}那股间之中`) +
                '极粗的蠕虫正在蠢动着、',
            );
          }
          if (rand_n(2) === 0) {
            await k0_com_kojo['com-46-10'](dict);
          } else {
            await k0_com_kojo['com-46-11'](dict);
          }
          if (EraChara.get(target).exp.get(53) >= 5) {
            // 同一行输出：二选一与 PRINTFORMW 收行（#624）
            await era.printAndWait(
              '那扩张开来无法闭合的' +
                (rand_n(2) === 0 ? '肛门' : '肛穴') +
                '之中，可以看清那内壁正在痉挛着……',
            );
          }
        } else {
          await era.printAndWait('');
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (a_sense >= 3 && masochism >= 3) {
          // 同一行输出：前缀与三选一（条件）都不换行，到观赏支/疼爱支的
          // PRINTFORMW 才收行（#624）。前缀与中段提到语句外共用，
          // 两条收尾支各写一条「前缀 + 中段 + 收尾」、基准只写本支的收行；抽数按
          // 原序先抽（三选一 → 收尾二选一），个数与先后都不变
          const front_4475 = `「主人…${sc()}那`;
          const dump_mid =
            rand_n(3) === 0
              ? '排泄的地方也'
              : rand_n(2) === 0
                ? '肮脏的地方也'
                : '出来的地方也'; // 条件 + 三档
          if (rand_n(2) === 0) {
            await era.printAndWait(
              front_4475 + dump_mid + `请您好好地观赏……」`,
            );
          } else {
            await era.printAndWait(
              front_4475 + dump_mid + `请您好好地疼爱……」`,
            );
          }
        } else {
          await era.printAndWait('');
        }
      } else if (a_sense >= 3 && masochism >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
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
        await k0_com_kojo['com-55-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-55-2'](dict);
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-55-3'](dict);
      } else {
        await k0_com_kojo['com-55-4'](dict);
      }
      era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k0_com_kojo['com-55-5'](dict);
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k0_com_kojo['com-55-6'](dict);
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k0_com_kojo['com-55-7'](dict);
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k0_com_kojo['com-55-8'](dict);
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k0_com_kojo['com-55-9'](dict);
      }

      if (EraChara.get(target).tequip.get(16)) {
        k0_com_kojo['com-55-10'](dict);
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k0_com_kojo['com-55-11'](dict);
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k0_com_kojo['com-55-12'](dict);
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k0_com_kojo['com-55-13'](dict);
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k0_com_kojo['com-55-14'](dict);
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k0_com_kojo['com-55-15'](dict);
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k0_com_kojo['com-55-16'](dict);
      }
      EraChara.get(target).cflag.set(356, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k0_com_kojo['com-55-17'](dict);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).param.get(5) || 0) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-55-18']();
        await era.printAndWait(
          `${target_name}露出发情般的表情向${player_name}撒娇…………`,
        );
        EraChara.get(target).cflag.set(356, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-55-19'](dict);
        EraChara.get(target).cflag.set(356, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).param.get(5) || 0) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-55-20'](dict);
        await era.printAndWait(
          `${target_name}露出发情般的表情看着${player_name}………`,
        );
        EraChara.get(target).cflag.set(356, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-55-21'](dict);
        EraChara.get(target).cflag.set(356, 3);
      } else if (
        EraChara.get(target).cflag.get(356) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-55-22'](dict);
        EraChara.get(target).cflag.set(356, 2);
      }
      era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k0_com_kojo['com-55-23'](dict);
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k0_com_kojo['com-55-24'](dict);
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k0_com_kojo['com-55-25'](dict);
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k0_com_kojo['com-55-26'](dict);
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k0_com_kojo['com-55-27'](dict);
      }

      if (EraChara.get(target).tequip.get(16)) {
        k0_com_kojo['com-55-28'](dict);
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k0_com_kojo['com-55-29'](dict);
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k0_com_kojo['com-55-30'](dict);
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k0_com_kojo['com-55-31'](dict);
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k0_com_kojo['com-55-32'](dict);
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k0_com_kojo['com-55-33'](dict);
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k0_com_kojo['com-55-34'](dict);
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
      if (EraChara.get(target).tequip.get(53)) {
        k0_com_kojo['com-56-1'](dict);
        if (
          rand_n(3) === 0 &&
          (EraChara.get(target).talent.get(89) === 1 ||
            (EraChara.get(target).abl.get(17) || 0) >= 5)
        ) {
          // 同一行输出：无后缀 PRINTFORM 连续不换行，
          // 末行 PRINTFORML 才收行（#600）。SIF 的条件提到语句外
          // 当条件、文本留在输出语句里
          const masturbation = (EraChara.get(target).abl.get(31) || 0) >= 3;
          era.print(
            `于是${target_name}就将自己的本名、至今为止的性体验` +
              (masturbation ? '以及自慰时妄想的内容' : '') +
              `开始愉快的说了起来……`,
          );
          k0_com_kojo['com-56-2'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          (EraChara.get(target).param.get(5) || 0) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) === 1 ||
            (EraChara.get(target).abl.get(11) || 0) >= 5)
        ) {
          k0_com_kojo['com-56-3'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).talent.get(85) === 1 ||
          (EraChara.get(target).abl.get(10) || 0) >= 3 ||
          (EraChara.get(target).abl.get(11) || 0) >= 4 ||
          (EraChara.get(target).abl.get(17) || 0) >= 2
        ) {
          k0_com_kojo['com-56-4'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k0_com_kojo['com-56-5'](dict);
        }
      } else {
        if (
          (EraChara.get(target).param.get(5) || 0) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) === 1 ||
            (EraChara.get(target).abl.get(10) || 0) >= 5) &&
          era_tflag.get(60)
        ) {
          era.print(`${target_name}一边扭动着腰一边与${player_name}说着情话。`);
        } else if (
          (EraChara.get(target).param.get(5) || 0) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) === 1 ||
            (EraChara.get(target).abl.get(11) || 0) >= 5) &&
          era_tflag.get(60)
        ) {
          era.print(
            `${target_name}一边扭动着腰一边与${player_name}说着下流的话。`,
          );
        } else if (
          ((EraChara.get(target).param.get(4) || 0) >= PALAMLV[4] ||
            (EraChara.get(target).abl.get(10) || 0) >= 5 ||
            EraChara.get(target).talent.get(85) === 1 ||
            EraChara.get(target).talent.get(76) === 1) &&
          (EraChara.get(target).param.get(5) || 0) >= PALAMLV[4]
        ) {
          // 同一行输出：「…一边竭力按捺住」、装备分档
          // 与收行都不换行。装备条件是纯读，提到
          // 语句外当取值（语句内再写 era.get 会引入嵌套模板的 `${target}`）（#624）
          const holding =
            EraChara.get(target).tequip.get(11) ||
            EraChara.get(target).tequip.get(13) ||
            EraChara.get(target).tequip.get(14) ||
            EraChara.get(target).tequip.get(15) ||
            EraChara.get(target).tequip.get(16) ||
            EraChara.get(target).tequip.get(17);
          const hurting =
            EraChara.get(target).tequip.get(44) ||
            EraChara.get(target).tequip.get(49);
          await era.print(
            `${target_name}一边竭力按捺住` +
              (holding ? '快乐的' : hurting ? '痛苦的' : '自己的') +
              `声音，一边回应着${player_name}。`,
          );
        } else if (EraChara.get(target).talent.get(76) === 1) {
          era.print(
            `${target_name}用比起会话更想做爱的态度与${player_name}说着话。`,
          );
          await k0_com_kojo['com-56-6']();
        } else if (
          (EraChara.get(target).param.get(4) || 0) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) === 1 ||
          (EraChara.get(target).abl.get(10) || 0) >= 5
        ) {
          era.print(`${target_name}在很融洽的气氛中与${player_name}说着话。`);
          await k0_com_kojo['com-56-7']();
        } else if (
          (EraChara.get(target).param.get(4) || 0) >= PALAMLV[2] ||
          (EraChara.get(target).abl.get(10) || 0) >= 3
        ) {
          era.print(`面对${player_name}的搭话，怯生生的${target_name}回问道`);
          await k0_com_kojo['com-56-8']();
        } else {
          k0_com_kojo['com-56-9'](dict);
        }
      }
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53)) {
        k0_com_kojo['com-56-10'](dict);
        if (
          (EraChara.get(target).param.get(5) || 0) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) === 1 ||
            (EraChara.get(target).abl.get(10) || 0) >= 5) &&
          era_tflag.get(60)
        ) {
          k0_com_kojo['com-56-11'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          (EraChara.get(target).param.get(5) || 0) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) === 1 ||
            (EraChara.get(target).abl.get(11) || 0) >= 5) &&
          era_tflag.get(60)
        ) {
          k0_com_kojo['com-56-12'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          rand_n(3) === 0 &&
          (EraChara.get(target).talent.get(89) === 1 ||
            (EraChara.get(target).abl.get(17) || 0) >= 5)
        ) {
          // 与上一段同型（SIF 的基准相同，#600）
          const masturbation = (EraChara.get(target).abl.get(31) || 0) >= 3;
          era.print(
            `于是${target_name}就将自己的本名、至今为止的性体验` +
              (masturbation ? '以及自慰时妄想的内容' : '') +
              `开始愉快的说了起来……`,
          );
          k0_com_kojo['com-56-13'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          (EraChara.get(target).param.get(5) || 0) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) === 1 ||
            (EraChara.get(target).abl.get(11) || 0) >= 5)
        ) {
          k0_com_kojo['com-56-14'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).talent.get(85) === 1 ||
          (EraChara.get(target).abl.get(10) || 0) >= 3 ||
          (EraChara.get(target).abl.get(11) || 0) >= 4 ||
          (EraChara.get(target).abl.get(17) || 0) >= 2
        ) {
          k0_com_kojo['com-56-15'](dict);
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k0_com_kojo['com-56-16'](dict);
        }
      } else {
        if (
          (EraChara.get(target).param.get(5) || 0) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) === 1 ||
            (EraChara.get(target).abl.get(10) || 0) >= 5) &&
          era_tflag.get(60)
        ) {
          era.print(`${target_name}一边扭动着腰一边与${player_name}说着情话。`);
        } else if (
          (EraChara.get(target).param.get(5) || 0) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) === 1 ||
            (EraChara.get(target).abl.get(11) || 0) >= 5) &&
          era_tflag.get(60)
        ) {
          era.print(
            `${target_name}一边扭动着腰一边与${player_name}说着下流的话。`,
          );
        } else if (
          ((EraChara.get(target).param.get(4) || 0) >= PALAMLV[4] ||
            (EraChara.get(target).abl.get(10) || 0) >= 5 ||
            EraChara.get(target).talent.get(85) === 1 ||
            EraChara.get(target).talent.get(76) === 1) &&
          (EraChara.get(target).param.get(5) || 0) >= PALAMLV[4]
        ) {
          // 与上一段同型的一整行（装备条件同样提到语句外）（#624）
          const holding_b =
            EraChara.get(target).tequip.get(11) ||
            EraChara.get(target).tequip.get(13) ||
            EraChara.get(target).tequip.get(14) ||
            EraChara.get(target).tequip.get(15) ||
            EraChara.get(target).tequip.get(16) ||
            EraChara.get(target).tequip.get(17);
          const hurting_b =
            EraChara.get(target).tequip.get(44) ||
            EraChara.get(target).tequip.get(49);
          await era.print(
            `${target_name}一边竭力按捺住` +
              (holding_b ? '快乐的' : hurting_b ? '痛苦的' : '自己的') +
              `声音，一边回应着${player_name}。`,
          );
        } else if (EraChara.get(target).talent.get(76) === 1) {
          era.print(
            `${target_name}用比起会话更想做爱的态度与${player_name}说着话。`,
          );
          await k0_com_kojo['com-56-17']();
        } else if (
          (EraChara.get(target).param.get(4) || 0) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) === 1 ||
          (EraChara.get(target).abl.get(10) || 0) >= 5
        ) {
          era.print(`${target_name}在很融洽的气氛中与${player_name}说着话。`);
          await k0_com_kojo['com-56-18']();
        } else if (
          (EraChara.get(target).param.get(4) || 0) >= PALAMLV[2] ||
          (EraChara.get(target).abl.get(10) || 0) >= 3
        ) {
          era.print(`面对${player_name}的搭话，怯生生的${target_name}回问道`);
          await k0_com_kojo['com-56-19']();
        } else {
          k0_com_kojo['com-56-20'](dict);
        }
      }
      return 0;
    }
  }

  /** COM 69：六九式 */
  async com_69(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    const serve = EraChara.get(target).abl.get(16) || 0;
    const semen_addict = EraChara.get(target).abl.get(32) || 0;

    if (EraChara.get(target).cflag.get(364) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await era.printAndWait(
          `${target_name}和${player_name}互相贪婪的亲吻着两腿之间。${target_name}每当私处被刺激就会更用力地将阴茎含在嘴里。`,
        );
        await k0_com_kojo['com-69-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await era.printAndWait(
          `${target_name}和${player_name}互相贪婪的亲吻着两腿之间。${target_name}一边承受着私处传来的快乐一边舔舐着阴茎。`,
        );
        await k0_com_kojo['com-69-2']();
      } else if (serve >= 3) {
        await era.printAndWait(
          `${target_name}和${player_name}互相贪婪的亲吻着两腿之间。${target_name}因为私处传来的刺激而娇喘着。`,
        );
        await k0_com_kojo['com-69-3']();
      } else {
        await era.printAndWait(
          `${target_name}和${player_name}互相贪婪的亲吻着两腿之间。${target_name}由于私处传来的刺激摇起了屁股忍耐着。`,
        );
        await k0_com_kojo['com-69-4']();
      }
      EraChara.get(target).cflag.set(364, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}和${player_name}互相贪婪的亲吻着两腿之间。${target_name}每当私处被刺激就会更用力地将阴茎含在嘴里。`,
        );
        await k0_com_kojo['com-69-5']({ semen_addict: semen_addict });
        EraChara.get(target).cflag.set(364, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}和${player_name}互相贪婪的亲吻着两腿之间。${target_name}一边承受着私处传来的快乐一边舔舐着阴茎。`,
        );
        await k0_com_kojo['com-69-6']({ semen_addict: semen_addict });
        EraChara.get(target).cflag.set(364, 4);
      } else if (
        serve >= 3 &&
        (EraChara.get(target).cflag.get(364) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait(
          `${target_name}和${player_name}互相贪婪的亲吻着两腿之间。${target_name}因为私处传来的刺激而娇喘着。`,
        );
        await k0_com_kojo['com-69-7']({ semen_addict: semen_addict });
        EraChara.get(target).cflag.set(364, 3);
      } else if (
        EraChara.get(target).cflag.get(364) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait(
          `${target_name}和${player_name}互相贪婪的亲吻着两腿之间。${target_name}由于私处传来的刺激摇起了屁股忍耐着。`,
        );
        await k0_com_kojo['com-69-8']();
        EraChara.get(target).cflag.set(364, 2);
      }
      return 0;
    }
  }

  /** COM 80：强制口交 */
  async com_80(rand) {
    const { target } = bind_ctx(rand);
    const serve = EraChara.get(target).abl.get(16) || 0;
    const semen_addict = EraChara.get(target).abl.get(32) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(381) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-80-1'](dict);
      } else await k0_com_kojo['com-80-2']({ ...dict, serve: serve });
      EraChara.get(target).cflag.set(381, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(381) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-80-3']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(381, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        serve >= 5 &&
        (EraChara.get(target).cflag.get(381) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-80-4']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(381, 4);
      } else if (
        serve >= 3 &&
        (EraChara.get(target).cflag.get(381) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-80-5']({ semen_addict: semen_addict });
        EraChara.get(target).cflag.set(381, 3);
      } else if (
        EraChara.get(target).cflag.get(381) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-80-6']();
        EraChara.get(target).cflag.set(381, 2);
      }
      return 0;
    }
  }

  /** COM 87：穿环 */
  async com_87(rand) {
    const { target, clitoris_word } = bind_ctx(rand);
    const assi = era_flag.assi;
    const assiplay = era_flag.assiplay;
    const p = piercing_state.p;

    const dict = {
      ...kojo_dict(target),
      CLITORIS: clitoris_word(target),
    };

    if (EraChara.get(target).cflag.get(348) === 0) {
      if (assi > 0 && assiplay) {
        era.print('');
      } else if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k0_com_kojo['com-87-1'](dict);
          if (p === 1) {
            await k0_com_kojo['com-87-2'](dict);
          } else if (p === 2) {
            await k0_com_kojo['com-87-3'](dict);
          } else if (p === 4) {
            await k0_com_kojo['com-87-4'](dict);
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k0_com_kojo['com-87-5'](dict);
            } else {
              await k0_com_kojo['com-87-6'](dict);
            }
          } else await k0_com_kojo['com-87-7']({ ...dict, p: p });
        } else {
          await k0_com_kojo['com-87-8'](dict);
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k0_com_kojo['com-87-9'](dict);
          if (p === 1) {
            await k0_com_kojo['com-87-10'](dict);
          } else if (p === 2) {
            await k0_com_kojo['com-87-11'](dict);
          } else if (p === 4) {
            await k0_com_kojo['com-87-12'](dict);
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k0_com_kojo['com-87-13'](dict);
            } else {
              await k0_com_kojo['com-87-14'](dict);
            }
          } else await k0_com_kojo['com-87-15']({ ...dict, p: p });
        } else {
          await k0_com_kojo['com-87-16'](dict);
        }
      } else {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k0_com_kojo['com-87-17'](dict);
          if (p === 1) {
            await k0_com_kojo['com-87-18'](dict);
          } else if (p === 2) {
            await k0_com_kojo['com-87-19'](dict);
          } else if (p === 4) {
            await k0_com_kojo['com-87-20'](dict);
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k0_com_kojo['com-87-21'](dict);
            } else {
              await k0_com_kojo['com-87-22'](dict);
            }
          } else await k0_com_kojo['com-87-23']({ ...dict, p: p });
        } else {
          await k0_com_kojo['com-87-24'](dict);
        }
      }
      EraChara.get(target).cflag.set(348, 1);
      return 0;
    } else {
      if (assi > 0 && assiplay) {
        era.print('');
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p === 1) {
            await k0_com_kojo['com-87-25'](dict);
          } else if (p === 2) {
            await k0_com_kojo['com-87-26'](dict);
          } else if (p === 4) {
            await k0_com_kojo['com-87-27'](dict);
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k0_com_kojo['com-87-28'](dict);
            } else {
              await k0_com_kojo['com-87-29'](dict);
            }
          } else await k0_com_kojo['com-87-30']({ ...dict, p: p });
        } else {
          await k0_com_kojo['com-87-31'](dict);
        }
        EraChara.get(target).cflag.set(348, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p === 1) {
            await k0_com_kojo['com-87-32'](dict);
          } else if (p === 2) {
            await k0_com_kojo['com-87-33'](dict);
          } else if (p === 4) {
            await k0_com_kojo['com-87-34'](dict);
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k0_com_kojo['com-87-35'](dict);
            } else {
              await k0_com_kojo['com-87-36'](dict);
            }
          } else await k0_com_kojo['com-87-37']({ ...dict, p: p });
        } else {
          await k0_com_kojo['com-87-38'](dict);
        }
        EraChara.get(target).cflag.set(348, 3);
      } else if (
        EraChara.get(target).cflag.get(348) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p === 1) {
            await k0_com_kojo['com-87-39'](dict);
          } else if (p === 2) {
            await k0_com_kojo['com-87-40'](dict);
          } else if (p === 4) {
            await k0_com_kojo['com-87-41'](dict);
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await k0_com_kojo['com-87-42'](dict);
            } else {
              await k0_com_kojo['com-87-43'](dict);
            }
          } else await k0_com_kojo['com-87-44']({ ...dict, p: p });
        } else {
          await k0_com_kojo['com-87-45'](dict);
        }
        EraChara.get(target).cflag.set(348, 2);
      }
    }
    return 0;
  }

  /** COM 123：乳夹口交 */
  async com_123(rand) {
    const { target } = bind_ctx(rand);
    const serve = EraChara.get(target).abl.get(16) || 0;
    const semen_addict = EraChara.get(target).abl.get(32) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(360) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-123-1'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k0_com_kojo['com-123-2'](dict);
        }
        await k0_com_kojo['com-123-3']({ semen_addict: semen_addict });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-123-4'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k0_com_kojo['com-123-5']();
        }
        await k0_com_kojo['com-123-6']({ semen_addict: semen_addict });
      } else if (serve >= 3) {
        await k0_com_kojo['com-123-7'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k0_com_kojo['com-123-8']();
        }
        await k0_com_kojo['com-123-9']({ semen_addict: semen_addict });
      } else {
        await k0_com_kojo['com-123-10'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k0_com_kojo['com-123-11']();
        }
        await k0_com_kojo['com-123-12']();
      }
      EraChara.get(target).cflag.set(360, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-123-13'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k0_com_kojo['com-123-14'](dict);
        }
        await k0_com_kojo['com-123-15']({ semen_addict: semen_addict });
        EraChara.get(target).cflag.set(360, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(360) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-123-16'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k0_com_kojo['com-123-17']();
        }
        await k0_com_kojo['com-123-18']({ semen_addict: semen_addict });
        EraChara.get(target).cflag.set(360, 4);
      } else if (
        serve >= 3 &&
        (EraChara.get(target).cflag.get(360) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-123-19'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k0_com_kojo['com-123-20']();
        }
        await k0_com_kojo['com-123-21']({ semen_addict: semen_addict });
        EraChara.get(target).cflag.set(360, 3);
      } else if (
        EraChara.get(target).cflag.get(360) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-123-22'](dict);
        if (
          EraChara.get(target).talent.get(110) === 1 ||
          EraChara.get(target).talent.get(114) === 1 ||
          EraChara.get(target).talent.get(119) === 1
        ) {
          await k0_com_kojo['com-123-23']();
        }
        await k0_com_kojo['com-123-24']();
        EraChara.get(target).cflag.set(360, 2);
      }
      return 0;
    }
  }

  /** COM 124：深喉 */
  async com_124(rand) {
    const { target } = bind_ctx(rand);
    const serve = EraChara.get(target).abl.get(16) || 0;
    const semen_addict = EraChara.get(target).abl.get(32) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(365) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-124-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-124-2'](dict);
      } else await k0_com_kojo['com-124-3']({ ...dict, serve: serve });
      EraChara.get(target).cflag.set(365, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(365) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-124-4']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(365, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-124-5']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(365, 4);
      } else if (
        serve >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-124-6']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(365, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-124-7'](dict);
        EraChara.get(target).cflag.set(365, 2);
      }
      return 0;
    }
  }

  /** COM 125：口交时自慰 */
  async com_125(rand) {
    const { target } = bind_ctx(rand);
    const serve = EraChara.get(target).abl.get(16) || 0;
    const semen_addict = EraChara.get(target).abl.get(32) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(361) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-125-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-125-2'](dict);
      } else await k0_com_kojo['com-125-3']({ ...dict, serve: serve });
      EraChara.get(target).cflag.set(361, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-125-4']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(361, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-125-5']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(361, 4);
      } else if (
        serve >= 3 &&
        (EraChara.get(target).cflag.get(361) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-125-6']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(361, 3);
      } else if (
        EraChara.get(target).cflag.get(361) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-125-7'](dict);
        EraChara.get(target).cflag.set(361, 2);
      }
      return 0;
    }
  }

  /** COM 126：手搓口交 */
  async com_126(rand) {
    const { target } = bind_ctx(rand);
    const serve = EraChara.get(target).abl.get(16) || 0;
    const semen_addict = EraChara.get(target).abl.get(32) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(362) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-126-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-126-2'](dict);
      } else await k0_com_kojo['com-126-3']({ ...dict, serve: serve });
      EraChara.get(target).cflag.set(362, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-126-4']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(362, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-126-5']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(362, 4);
      } else if (
        serve >= 3 &&
        (EraChara.get(target).cflag.get(362) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-126-6']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(362, 3);
      } else if (
        EraChara.get(target).cflag.get(362) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-126-7'](dict);
        EraChara.get(target).cflag.set(362, 2);
      }
      return 0;
    }
  }

  /** COM 127：真空口交 */
  async com_127(rand) {
    const { target } = bind_ctx(rand);
    const serve = EraChara.get(target).abl.get(16) || 0;
    const semen_addict = EraChara.get(target).abl.get(32) || 0;

    const dict = {
      ...kojo_dict(target),
    };

    if (EraChara.get(target).cflag.get(363) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k0_com_kojo['com-127-1'](dict);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k0_com_kojo['com-127-2'](dict);
      } else await k0_com_kojo['com-127-3']({ ...dict, serve: serve });
      EraChara.get(target).cflag.set(363, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-127-4']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(363, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-127-5']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(363, 4);
      } else if (
        serve >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k0_com_kojo['com-127-6']({ ...dict, semen_addict: semen_addict });
        EraChara.get(target).cflag.set(363, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k0_com_kojo['com-127-7'](dict);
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
const kojo_message_com_0 = async (rand) => new KojoK0(0).kojo_message_com(rand);

// 模块装载即登记口上类（#859 起这是本模块唯一的启动副作用：分发按键查工厂，
// 事件接线在 kojo-system.js 一处完成）。
register_kojo(0, KojoK0);

module.exports = {
  KojoK0,
  kojo_message_com_0,
  eventtrain_normal_k0,
};
