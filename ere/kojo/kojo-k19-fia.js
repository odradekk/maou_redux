/* eslint-disable no-irregular-whitespace, no-dupe-else-if, no-unreachable */
/**
 * @file 菲娅口上 K19。
 *
 * museum_koujo_k19 不按博物馆口上编号分派：固定输出求慰台词（爱慕时）与低头正文。
 * 单人结局口上未实现，不凭空补写。
 *
 * == 口上子类与 K904 ==
 *
 * 文件末尾的 KojoK19 是口上基类（`ere/kojo/kojo-base.js`）的子类：钩子各自转交
 * 本文件的口上本体，注册进工厂后由 `run_kojo` 取实例执行。台词本体没有搬家
 * （迁 .kojo 时整体替换），本票只把「K19 在哪个时机说话」收成一张清单。
 *
 * 同一套台词还有第二个入口：K904（`ere/kojo/kojo-k904-fia.js`）继承本类，只覆盖
 * 语尾文字（`gobi_koujo` 取常量表的 904 号行，本类取 19 号行），其余一律继承：
 * 两套口上的正文逐字相同（迁移前是两份复制品），改一处两边一起改。用来区分
 * 两份的另两处已 失效：存在标志整族删除（`mark_present` 随之删除）
 * 素质判断交给 `get_kojo_num`（`is_own_kojo` 因此没有调用点）。
 *
 * == 指令口上 ==
 *
 * 指令口上不再是一个按 SELECTCOM 逐段 if 的巨型函数：每个指令一个
 * `com_<编号>` 方法，由工厂的 `run_select_com` 按训练指令枚举
 * （`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND`）反查；七道头部检查搬进
 * `header_checks`，共用读取面由 `bind_ctx(rand)` 提供。指令口上的入口仍是
 * 类本身：`select_com` 一行转交工厂反查，没有单独的模块级适配器。
 * K904 继承本类，指令方法与头部检查一并继承，两套入口仍走同一份本体。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const era_item = require('#/era-utils/era-item');
const era_flag = require('#/era-utils/era-flag');
const { self_call } = require('#/kojo/kojo-text');
const { KojoBase } = require('#/kojo/kojo-base');
const { register_kojo, run_select_com } = require('#/kojo/kojo-factory');
const { gobi_text } = require('#/data/gobi-koujo-const');
const kojo_event = require('#/utils/self-kojo-event');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { PALAMLV } = require('#/data/palam-level-const');
const k19_event_train_kojo = require('#/kojo/kojo-k19-fia/event-train.kojo');
const k19_fuku_kojo = require('#/kojo/kojo-k19-fia/fuku.kojo');
const k19_event_end_kojo = require('#/kojo/kojo-k19-fia/event-end.kojo');
const k19_palamcng_kojo = require('#/kojo/kojo-k19-fia/palamcng.kojo');
const k19_markcng_kojo = require('#/kojo/kojo-k19-fia/markcng.kojo');
const k19_self_kojo = require('#/kojo/kojo-k19-fia/self.kojo');
const k19_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k19-fia/dungeon-ryouzyoku.kojo');
const k19_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k19-fia/dungeon-ryouzyoku-after.kojo');
const k19_benki_kojo = require('#/kojo/kojo-k19-fia/benki.kojo');
const k19_dungeon_victory_kojo = require('#/kojo/kojo-k19-fia/dungeon-victory.kojo');
const k19_dungeon_attack_kojo = require('#/kojo/kojo-k19-fia/dungeon-attack.kojo');
const k19_colosseum_kojo = require('#/kojo/kojo-k19-fia/colosseum.kojo');
const k19_ntr_kojo = require('#/kojo/kojo-k19-fia/ntr.kojo');
const k19_execution_kojo = require('#/kojo/kojo-k19-fia/execution.kojo');
const k19_museum_kojo = require('#/kojo/kojo-k19-fia/museum.kojo');
const k19_banishment_kojo = require('#/kojo/kojo-k19-fia/banishment.kojo');
const k19_public_execution_kojo = require('#/kojo/kojo-k19-fia/public-execution.kojo');
const k19_enterenemy_kojo = require('#/kojo/kojo-k19-fia/enterenemy.kojo');
const k19_gohoubi_request_kojo = require('#/kojo/kojo-k19-fia/gohoubi-request.kojo');
const k19_gohoubi_after_kojo = require('#/kojo/kojo-k19-fia/gohoubi-after.kojo');
const k19_com_kojo = require('#/kojo/kojo-k19-fia/com.kojo');

// 反复出现的变量语义：TALENT:9/76/85/314 = 崩坏/淫乱/爱慕/魔族种族；
// TALENT:179 = 菲娅的旧口上标记（性格素质 160-179 一格里的一格，编号 179
// 经 get_kojo_num 映成口上 119 → 本模块的分发键 19；K904 那份口上走的是
// 迁移后的 EX_TALENT:104，两份互斥，见各自文件头；
// MARK:2 = 屈服刻印；TEQUIP:45/55/89/90 = 口塞/死斗场/兽奸/触手；
// TFLAG:899 = 失神状态。

// EVENTTRAIN NORMAL 档
async function handle_train() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const master_name = chara_name(0); // %SAVESTR:MASTER%
  const sc = (cid = target) => self_call(cid);
  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  if (EraChara.get(target).cflag.get(201) === 0) {
    era.drawLine();

    if (EraChara.get(target).talent.get(314) === 9) {
      await k19_event_train_kojo['event-train-1']({
        TARGET: target_name,
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(201, 1);

      EraChara.get(target).cflag.set(370, 1);
    } else {
      await k19_event_train_kojo['event-train-2']({
        TARGET: target_name,
        MASTER: master_name,
      });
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
    await k19_event_train_kojo['event-train-3']();

    EraChara.get(target).cflag.set(370, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) >= 1 &&
    EraChara.get(target).cflag.get(650) === 1
  ) {
    if (EraChara.get(target).talent.get(85)) {
      era.drawLine();
      await k19_event_train_kojo['event-train-4']({
        TARGET: target_name,
        MASTER: master_name,
      });

      EraChara.get(target).cflag.set(650, 0);
    } else if (EraChara.get(target).talent.get(76)) {
      era.drawLine();
      await k19_event_train_kojo['event-train-5']({
        TARGET: target_name,
        SELF: sc(),
        MASTER: master_name,
      });

      EraChara.get(target).cflag.set(650, 0);
    } else {
      era.drawLine();
      await k19_event_train_kojo['event-train-6']({
        TARGET: target_name,
        SELF: sc(),
        MASTER: master_name,
      });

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
    await k19_event_train_kojo['event-train-7']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k19_event_train_kojo['event-train-8']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k19_event_train_kojo['event-train-9']();
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).talent.get(314) !== 9
  ) {
    era.drawLine();
    await k19_event_train_kojo['event-train-10']({
      TARGET: target_name,
      MASTER: master_name,
    });
    if (EraChara.get(target).talent.get(0) === 1) {
      await k19_event_train_kojo['event-train-11']();
    }
    await k19_event_train_kojo['event-train-12']({
      TARGET: target_name,
      MASTER: master_name,
    });
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) === 9 &&
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 1
  ) {
    era.drawLine();
    await k19_event_train_kojo['event-train-13']({
      TARGET: target_name,
      MASTER: master_name,
    });
    EraChara.get(target).cflag.set(201, 6);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 7 &&
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).talent.get(314) !== 9 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k19_event_train_kojo['event-train-14']({
      TARGET: target_name,
      MASTER: master_name,
    });

    if (era_flag.love_or_lewd_count > 2) {
      await k19_event_train_kojo['event-train-15']();
      if (EraChara.get(target).talent.get(0) === 1) {
        await k19_event_train_kojo['event-train-16']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
    } else if (era_flag.love_or_lewd_count === 2) {
      await k19_event_train_kojo['event-train-17']();
      if (EraChara.get(target).talent.get(0) === 1) {
        await k19_event_train_kojo['event-train-18']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
    } else {
      await k19_event_train_kojo['event-train-19']({
        TARGET: target_name,
        SELF: sc(),
        MASTER: master_name,
      });
      if (EraChara.get(target).cflag.get(16) === -1) {
        await k19_event_train_kojo['event-train-20']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      EraChara.get(target).cflag.set(16, 1);
      // 赋值 CSTR:4  = ${master_name}
    }
    await era.printAndWait('');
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
      await k19_event_train_kojo['event-train-21']({
        TARGET: target_name,
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else if (EraChara.get(target).cflag.get(370) === 2) {
      await k19_event_train_kojo['event-train-22']({
        TARGET: target_name,
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    }
  } else if (
    EraChara.get(target).talent.get(9) === 1 &&
    EraChara.get(target).cflag.get(201) < 9
  ) {
    era.drawLine();
    await k19_event_train_kojo['event-train-23']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 9);
    return 1;
  } else if (era_flag.assi < 0) {
    await k19_kojo2();
    await k19_fuku();
  } else {
    await k19_kojo2();
    await k19_fuku();
  }
}

// k19_kojo2
async function k19_kojo2() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const master_name = chara_name(0); // %SAVESTR:MASTER%
  const sc = (cid = target) => self_call(cid);
  const rand_n = default_rand;
  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    era.drawLine();
    await k19_event_train_kojo['repeat-1']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();
    await k19_event_train_kojo['repeat-2']({
      TARGET: target_name,
      MASTER: master_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 0 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k19_event_train_kojo['repeat-3']({
      TARGET: target_name,
      MASTER: master_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 1 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k19_event_train_kojo['repeat-4']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k19_event_train_kojo['repeat-5']({
      TARGET: target_name,
      MASTER: master_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    era_flag.kojo_switch === 2 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k19_event_train_kojo['repeat-6']({ SELF: sc(), MASTER: master_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();

    if (era_flag.clothing_system !== 0) {
      if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 131
      ) {
        await k19_event_train_kojo['repeat-7']({
          TARGET: target_name,
          SELF: sc(),
        });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 209
      ) {
        await k19_event_train_kojo['repeat-8']({ TARGET: target_name });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 208
      ) {
        await k19_event_train_kojo['repeat-9']({ TARGET: target_name });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 221
      ) {
        await k19_event_train_kojo['repeat-10']({
          TARGET: target_name,
          MASTER: master_name,
        });
        return 1;
      } else if (EraChara.get(target).cflag.get(42) === 71) {
        await k19_event_train_kojo['repeat-11']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        return 1;
      }
    } else {
      if (rand_n(2) === 0) {
        await k19_event_train_kojo['repeat-12']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (EraChara.get(target).abl.get(32) >= 3) {
          await k19_event_train_kojo['repeat-13']();
        }
      } else {
        await k19_event_train_kojo['repeat-14']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (EraChara.get(target).abl.get(32) >= 3) {
          await k19_event_train_kojo['repeat-15']({ SELF: sc() });
        }
      }
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    era_flag.kojo_switch === 2
  ) {
    era.drawLine();

    if (era_flag.clothing_system !== 0) {
      if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 131
      ) {
        if (rand_n(2)) {
          await k19_event_train_kojo['repeat-16']({
            TARGET: target_name,
            SELF: sc(),
          });
        } else {
          await k19_event_train_kojo['repeat-17']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        }
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 209
      ) {
        await k19_event_train_kojo['repeat-18']({
          TARGET: target_name,
          MASTER: master_name,
        });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 208
      ) {
        await k19_event_train_kojo['repeat-19']({ TARGET: target_name });
        return 1;
      } else if (
        EraChara.get(target).cflag.get(40) & 28 &&
        EraChara.get(target).cflag.get(41) === 221
      ) {
        await k19_event_train_kojo['repeat-20']({
          TARGET: target_name,
          SELF: sc(),
        });
        return 1;
      } else if (EraChara.get(target).cflag.get(42) === 71) {
        await k19_event_train_kojo['repeat-21']({
          TARGET: target_name,
          MASTER: master_name,
        });
        return 1;
      }
    } else {
      if (rand_n(3) === 0) {
        await k19_event_train_kojo['repeat-22']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
      } else if (rand_n(2) === 0) {
        await k19_event_train_kojo['repeat-23']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_event_train_kojo['repeat-24']({
          TARGET: target_name,
          SELF: sc(),
        });
      }
    }

    if (
      EraChara.get(target).cflag.get(42) === 91 &&
      EraChara.get(target).cflag.get(40) & 64 &&
      EraChara.get(target).cflag.get(601) === 901 &&
      era_flag.clothing_system !== 0
    ) {
      await k19_event_train_kojo['repeat-25']({
        TARGET: target_name,
        MASTER: master_name,
      });
    }
    return 1;
  }
}

// k19_fuku
async function k19_fuku() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const master_name = chara_name(0); // %SAVESTR:MASTER%
  const sc = (cid = target) => self_call(cid);
  const rand_n = default_rand;
  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    await k19_fuku_kojo['fuku-1']({ TARGET: target_name });
    return 1;
  } else if (era_flag.clothing_system === 0) {
    return 1;
  } else if (
    EraChara.get(target).cflag.get(42) <= 50 &&
    EraChara.get(target).cflag.get(42) !== 0
  ) {
    return 1;
  } else if (
    (EraChara.get(target).cflag.get(40) & 28) === 0 &&
    EraChara.get(target).cflag.get(41) === 0
  ) {
    if (
      EraChara.get(target).mark.get(3) === 3 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      era.drawLine();
      await k19_fuku_kojo['fuku-2']({
        TARGET: target_name,
        MASTER: master_name,
      });
    } else if (
      EraChara.get(target).mark.get(2) === 0 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      era.drawLine();
      await k19_fuku_kojo['fuku-3']({ TARGET: target_name });
    } else if (
      EraChara.get(target).mark.get(2) === 1 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      era.drawLine();
      await k19_fuku_kojo['fuku-4']();
    } else if (
      EraChara.get(target).mark.get(2) === 2 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      era.drawLine();
      await k19_fuku_kojo['fuku-5']({ TARGET: target_name });
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      era.drawLine();
      await k19_fuku_kojo['fuku-6']({
        TARGET: target_name,
        MASTER: master_name,
      });
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).talent.get(76) === 0
    ) {
      era.drawLine();
      await k19_fuku_kojo['fuku-7']({
        TARGET: target_name,
        SELF: sc(),
        MASTER: master_name,
      });
      if (rand_n(2) === 0 && EraChara.get(target).cflag.get(42) === 92) {
        await k19_fuku_kojo['fuku-8']({ TARGET: target_name });
      }
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).talent.get(85) === 0 &&
      EraChara.get(target).talent.get(76) === 1
    ) {
      era.drawLine();
      await k19_fuku_kojo['fuku-9']({
        TARGET: target_name,
        MASTER: master_name,
      });

      if (rand_n(5) === 0) {
        await k19_fuku_kojo['fuku-10']({ TARGET: target_name });
      } else if (rand_n(4) === 0) {
        await k19_fuku_kojo['fuku-11']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (rand_n(3) === 0) {
        await k19_fuku_kojo['fuku-12']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (rand_n(2) === 0) {
        await k19_fuku_kojo['fuku-13']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_fuku_kojo['fuku-14']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
    }
    return 1;
  }
  return 0;
}

// EVENTEND NORMAL 档
async function handle_end() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const master_name = chara_name(0); // %SAVESTR:MASTER%
  const rand_n = default_rand;
  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  if (EraChara.get(target).base.get(0) <= 0) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) === 1 && era_flag.kojo_switch === 2) {
    era.drawLine();
    await k19_event_end_kojo['event-end-1']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k19_event_end_kojo['event-end-2']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k19_event_end_kojo['event-end-3']({
      TARGET: target_name,
      MASTER: master_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 2 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k19_event_end_kojo['event-end-4']({
      TARGET: target_name,
      MASTER: master_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) === 3 &&
    EraChara.get(target).talent.get(85) === 0 &&
    EraChara.get(target).talent.get(76) === 0
  ) {
    era.drawLine();
    await k19_event_end_kojo['event-end-5']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();
    await k19_event_end_kojo['event-end-6']({
      TARGET: target_name,
      MASTER: master_name,
    });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    era.drawLine();
    await k19_event_end_kojo['event-end-7']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    era.drawLine();
    if (rand_n(2)) {
      await k19_event_end_kojo['event-end-8']({ TARGET: target_name });
    } else {
      await k19_event_end_kojo['event-end-9']({ TARGET: target_name });
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) === 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    await k19_event_end_kojo['event-end-10']({
      TARGET: target_name,
      MASTER: master_name,
    });
    if (rand_n(2) === 0 && EraChara.get(target).cflag.get(42) === 92) {
      await k19_event_end_kojo['event-end-11']({
        TARGET: target_name,
        MASTER: master_name,
      });
    }
    return 1;
  }
  return 0;
}

// kojo_message_palamcng_19
async function kojo_message_palamcng_19() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const master_name = chara_name(0); // %SAVESTR:MASTER%
  const sc = (cid = target) => self_call(cid);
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

  if (EraChara.get(target).tequip.get(55)) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) === 1) {
    return 0;
  }

  const a =
    EraChara.get(target).delta.get(11) + EraChara.get(target).delta.get(12);
  if (era_tflag.get(3) === 1 && EraChara.get(target).cflag.get(229) === 0) {
    if (era_tflag.get(20) === 1) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (a < 500 || era_tflag.get(150) === 1)
      ) {
        await k19_palamcng_kojo['palamcng-1']();
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (a < 500 || era_tflag.get(150) === 1)
      ) {
        await k19_palamcng_kojo['palamcng-2']({ TARGET: target_name });
      } else {
        await k19_palamcng_kojo['palamcng-3']();
      }
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_palamcng_kojo['palamcng-4']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_palamcng_kojo['palamcng-5']({ TARGET: target_name });
      } else {
        await k19_palamcng_kojo['palamcng-6']({ TARGET: target_name });
      }
    }
    EraChara.get(target).cflag.set(229, 1);
  }

  const p_lube =
    EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3);
  if (p_lube > PALAMLV[2] && EraChara.get(target).cflag.get(221) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 50) {
        await k19_palamcng_kojo['palamcng-7']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_palamcng_kojo['palamcng-8']({
          TARGET: target_name,
          SELF: sc(),
        });
      }
    } else {
      if (era_flag.selectcom === 50) {
        await k19_palamcng_kojo['palamcng-9']({ TARGET: target_name });
      } else {
        await k19_palamcng_kojo['palamcng-10']({ TARGET: target_name });
      }
    }
    EraChara.get(target).cflag.set(221, 1);
  }

  const p_lust =
    EraChara.get(target).param.get(5) + EraChara.get(target).delta.get(5);
  if (p_lust > PALAMLV[2] && EraChara.get(target).cflag.get(222) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 51) {
        await k19_palamcng_kojo['palamcng-11']({ TARGET: target_name });
      } else {
        await k19_palamcng_kojo['palamcng-12']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
    } else {
      if (era_flag.selectcom === 51) {
        await k19_palamcng_kojo['palamcng-13']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_palamcng_kojo['palamcng-14']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
    }
    EraChara.get(target).cflag.set(222, 1);
  }

  const p_shame =
    EraChara.get(target).param.get(8) + EraChara.get(target).delta.get(8);
  if (p_shame > PALAMLV[2] && EraChara.get(target).cflag.get(223) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k19_palamcng_kojo['palamcng-15']({ TARGET: target_name });
    } else {
      await k19_palamcng_kojo['palamcng-16']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(223, 1);
  }

  const p_fear =
    EraChara.get(target).param.get(10) + EraChara.get(target).delta.get(10);
  if (p_fear > PALAMLV[2] && EraChara.get(target).cflag.get(224) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k19_palamcng_kojo['palamcng-17']({
        TARGET: target_name,
        MASTER: master_name,
      });
    } else {
      await k19_palamcng_kojo['palamcng-18']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    EraChara.get(target).nowex.get(0) > 0 &&
    EraChara.get(target).cflag.get(225) === 0
  ) {
    await k19_palamcng_kojo['palamcng-19']({ TARGET: target_name });
    EraChara.get(target).cflag.set(225, 1);
  } else if (
    EraChara.get(target).nowex.get(0) > 0 &&
    EraChara.get(target).cflag.get(225) === 1
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k19_palamcng_kojo['palamcng-20']({ MASTER: master_name });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k19_palamcng_kojo['palamcng-21']({ MASTER: master_name });
    } else {
      await k19_palamcng_kojo['palamcng-22']({ TARGET: target_name });
    }
  }

  if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k19_palamcng_kojo['palamcng-23']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k19_palamcng_kojo['palamcng-24']({ TARGET: target_name });
    } else {
      await k19_palamcng_kojo['palamcng-25']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(226, 1);
  } else if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) === 1
  ) {
    if (EraChara.get(target).talent.get(76) === 1 && era_tflag.get(60) === 1) {
      await k19_palamcng_kojo['palamcng-26']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      era_tflag.get(60) === 1
    ) {
      await k19_palamcng_kojo['palamcng-27']({ TARGET: target_name });
    } else {
      await k19_palamcng_kojo['palamcng-28']({ TARGET: target_name });
    }
  }

  if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k19_palamcng_kojo['palamcng-29']();
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k19_palamcng_kojo['palamcng-30']();
    } else {
      await k19_palamcng_kojo['palamcng-31']();
    }
    EraChara.get(target).cflag.set(227, 1);
  } else if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) === 1
  ) {
    if (EraChara.get(target).talent.get(76) === 1 && era_tflag.get(60) === 1) {
      await k19_palamcng_kojo['palamcng-32']({
        TARGET: target_name,
        MASTER: master_name,
      });
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      era_tflag.get(60) === 1
    ) {
      await k19_palamcng_kojo['palamcng-33']({ TARGET: target_name });
    } else {
      await k19_palamcng_kojo['palamcng-34']({ TARGET: target_name });
    }
  }

  if (
    EraChara.get(target).nowex.get(3) > 0 &&
    EraChara.get(target).cflag.get(228) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k19_palamcng_kojo['palamcng-35']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k19_palamcng_kojo['palamcng-36']({ TARGET: target_name });
    } else {
      await k19_palamcng_kojo['palamcng-37']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(228, 1);
  } else if (
    EraChara.get(target).nowex.get(3) > 0 &&
    EraChara.get(target).cflag.get(228) === 1
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k19_palamcng_kojo['palamcng-38']();
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k19_palamcng_kojo['palamcng-39']();
    } else {
      await k19_palamcng_kojo['palamcng-40']({ TARGET: target_name });
    }
  }
}

// kojo_message_markcng_19
async function kojo_message_markcng_19() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const master_name = chara_name(0); // %SAVESTR:MASTER%
  const sc = (cid = target) => self_call(cid);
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
      await k19_markcng_kojo['markcng-1']({ TARGET: target_name, SELF: sc() });
    } else {
      await k19_markcng_kojo['markcng-2']({
        TARGET: target_name,
        MASTER: master_name,
      });
    }
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) === 3 && EraChara.get(target).cflag.get(298) === 0) {
    if (
      EraChara.get(target).talent.get(85) === 1 ||
      EraChara.get(target).talent.get(76) === 1
    ) {
      await k19_markcng_kojo['markcng-3']({ TARGET: target_name });
    } else {
      await k19_markcng_kojo['markcng-4']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) === 3 && EraChara.get(target).cflag.get(299) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k19_markcng_kojo['markcng-5']({
        TARGET: target_name,
        SELF: sc(),
        MASTER: master_name,
      });
    } else {
      await k19_markcng_kojo['markcng-6']({ TARGET: target_name, SELF: sc() });
    }
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) === 3 && EraChara.get(target).cflag.get(300) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k19_markcng_kojo['markcng-7']({
        TARGET: target_name,
        MASTER: master_name,
      });
    } else {
      await k19_markcng_kojo['markcng-8']({
        TARGET: target_name,
        MASTER: master_name,
      });
    }
    EraChara.get(target).cflag.set(300, 1);
  }
}

// self_kojo_k19
async function self_kojo_k19(ctx) {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const assi_name = chara_name(era_flag.assi); // %SAVESTR:ASSI%
  const master_name = chara_name(0); // %SAVESTR:MASTER%
  const sc = (cid = target) => self_call(cid);
  const sale_price = ctx.sale_price; // TFLAG:13 == 6 分支的 S（售价）
  if (kojo_event.first_kiss_event === 1) {
    if (ctx.q === 1) {
      await k19_self_kojo['self-1']({ SELF: sc(), ASSISTANT: assi_name });
      await k19_self_kojo['self-2']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else if (ctx.q === 2) {
      await k19_self_kojo['self-3']();
      await k19_self_kojo['self-4']({ TARGET: target_name });
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(261) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k19_self_kojo['self-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(261, 6);
      } else if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 5 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_self_kojo['self-6']({ TARGET: target_name, SELF: sc() });
        } else {
          await k19_self_kojo['self-7']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(261, 5);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(261) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_self_kojo['self-8']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_self_kojo['self-9']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_self_kojo['self-10']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_self_kojo['self-11']();
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_self_kojo['self-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(261, 1);
      }
    }
  }

  if (kojo_event.first_kiss_event === 2) {
    if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(262) < 5 || era_flag.kojo_switch === 2)
    ) {
      await k19_self_kojo['self-13']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      EraChara.get(target).cflag.set(262, 5);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(262) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k19_self_kojo['self-14']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });

      if (era_tflag.get(23) === 3) {
        await k19_self_kojo['self-15']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
      } else {
        await k19_self_kojo['self-16']({ TARGET: target_name });
        await k19_self_kojo['self-17']({ ASSISTANT: assi_name });
      }
      EraChara.get(target).cflag.set(262, 4);
    } else if (
      EraChara.get(target).abl.get(33) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k19_self_kojo['self-18']({
        TARGET: target_name,
        MASTER: master_name,
        ASSISTANT: assi_name,
      });
      EraChara.get(target).cflag.set(262, 3);
    } else if (
      EraChara.get(target).abl.get(22) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k19_self_kojo['self-19']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      EraChara.get(target).cflag.set(262, 2);
    } else if (
      EraChara.get(target).cflag.get(262) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k19_self_kojo['self-20']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      EraChara.get(target).cflag.set(262, 1);
    }
  }

  if (kojo_event.first_kiss_event === 3) {
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(263) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k19_self_kojo['self-21']({
        TARGET: target_name,
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(263, 4);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k19_self_kojo['self-22']({
        TARGET: target_name,
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k19_self_kojo['self-23']({
        TARGET: target_name,
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k19_self_kojo['self-24']({
        TARGET: target_name,
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(263, 1);
    }
  }

  if (kojo_event.first_kiss_event === 4) {
    if (
      EraChara.get(target).abl.get(2) >= 4 &&
      (EraChara.get(target).cflag.get(264) < 2 || era_flag.kojo_switch === 2)
    ) {
      if (
        !EraChara.get(target).talent.get(85) &&
        !EraChara.get(target).talent.get(76)
      ) {
        await k19_self_kojo['self-25']({ MASTER: master_name });
      } else if (EraChara.get(target).talent.get(76)) {
        await k19_self_kojo['self-26']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).talent.get(85)) {
        await k19_self_kojo['self-27']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      if (ctx.s >= 3) {
        await era.printAndWait(
          `调教结束以后，忍不住又把${target_name}推倒在床上，在小穴里面射了${ctx.s}次才满足……`,
        );
      }
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k19_self_kojo['self-28']();
      await era.printAndWait(
        `调教结束后，忍不住又把${target_name}按在床上狠狠欺负了一番，射了${ctx.s}次才满足的起身……`,
      );
      EraChara.get(target).cflag.set(264, 1);
    }
  }

  if (kojo_event.first_kiss_event === 5) {
    if (EraChara.get(target).cflag.get(265) < 1 || era_flag.kojo_switch === 2) {
      if (EraChara.get(target).talent.get(85)) {
        await k19_self_kojo['self-29']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).talent.get(76)) {
        await k19_self_kojo['self-30']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_self_kojo['self-31']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      EraChara.get(target).cflag.set(265, 1);
    }
  }

  if (kojo_event.first_kiss_event === 6) {
    if (EraChara.get(target).talent.get(85)) {
      if (sale_price >= 1000000) {
        await k19_self_kojo['self-32']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (sale_price >= 500000) {
        await k19_self_kojo['self-33']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (sale_price >= 100000) {
        await k19_self_kojo['self-34']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_self_kojo['self-35']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
    } else if (EraChara.get(target).mark.get(3) === 3) {
      await k19_self_kojo['self-36']({
        TARGET: target_name,
        MASTER: master_name,
      });
    } else if (EraChara.get(target).talent.get(76)) {
      if (sale_price >= 1000000) {
        await k19_self_kojo['self-37']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (sale_price >= 500000) {
        await k19_self_kojo['self-38']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (sale_price >= 100000) {
        await k19_self_kojo['self-39']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_self_kojo['self-40']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
    } else {
      await k19_self_kojo['self-41']({ TARGET: target_name });
    }
  }

  if (kojo_event.first_kiss_event === 11) {
    if (EraChara.get(target).cflag.get(271) === 0) {
      EraChara.get(target).cflag.set(271, 1);
    } else {
      EraChara.get(target).cflag.set(271, 1);
    }
  }

  if (kojo_event.first_kiss_event === 12) {
    if (EraChara.get(target).cflag.get(272) === 0) {
      EraChara.get(target).cflag.set(272, 1);
    } else {
      EraChara.get(target).cflag.set(272, 1);
    }
  }

  if (kojo_event.first_kiss_event === 13) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      if (!EraChara.get(target).talent.get(153)) {
        if (EraChara.get(target).talent.get(154)) {
          await k19_self_kojo['self-42']();
        }
      }
    }
    EraChara.get(target).cflag.set(273, 1);
  }

  if (kojo_event.first_kiss_event === 14) {
    EraChara.get(target).cflag.set(274, 1);
  }

  if (kojo_event.first_kiss_event === 999) {
    if (EraChara.get(target).talent.get(85)) {
      await k19_self_kojo['self-43']();
    } else {
      await k19_self_kojo['self-44']();
    }
  }

  if (kojo_event.first_kiss_event === 998) {
    if (EraChara.get(target).talent.get(85)) {
      await k19_self_kojo['self-45']({ SELF: sc() });
    } else {
      await k19_self_kojo['self-46']();
    }
  }

  kojo_event.first_kiss_event = 0;

  return 0;
}

// dungeon_ryouzyoku_k19
async function dungeon_ryouzyoku_k19() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  await k19_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1']();

  if (EraChara.get(target).talent.get(0) === 1) {
    await k19_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']({
      TARGET: target_name,
    });
  } else {
    await k19_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-3']({
      TARGET: target_name,
    });
  }

  return 0;
}

// dungeon_ryouzyoku_after_k19
async function dungeon_ryouzyoku_after_k19() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  if (EraChara.get(target).talent.get(0) === 1) {
    await k19_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']({
      TARGET: target_name,
    });

    if (EraChara.get(target).exp.get(1) > 20) {
      await k19_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k19_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k19_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']({
        TARGET: target_name,
      });
    }
  } else {
    await k19_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']({
      TARGET: target_name,
    });

    if (EraChara.get(target).exp.get(0) > 20) {
      await k19_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']();
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await k19_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']();
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await k19_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']();
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await k19_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']({
        TARGET: target_name,
      });
    }
  }

  return 0;
}

// benki_koujo_k19
async function benki_koujo_k19() {
  const target = era_flag.target;
  const a = target; // A：当前处理角色
  const sc = (cid = target) => self_call(cid);
  if (era_flag.benki_behavior === 0) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k19_benki_kojo['benki-1']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k19_benki_kojo['benki-2']({ SELF: sc() });
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k19_benki_kojo['benki-3']();
    } else {
      await k19_benki_kojo['benki-4']({ SELF: sc() });
    }
  } else if (era_flag.benki_behavior === 1) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k19_benki_kojo['benki-5']({ SELF: sc() });
    } else if (EraChara.get(a).talent.get(85)) {
      await k19_benki_kojo['benki-6']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k19_benki_kojo['benki-7']();
    } else {
      await k19_benki_kojo['benki-8']();
    }
  } else if (era_flag.benki_behavior === 2) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k19_benki_kojo['benki-9']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k19_benki_kojo['benki-10']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k19_benki_kojo['benki-11']();
    } else {
      await k19_benki_kojo['benki-12']();
    }
  } else if (era_flag.benki_behavior === 3) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k19_benki_kojo['benki-13']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k19_benki_kojo['benki-14']({ SELF: sc() });
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k19_benki_kojo['benki-15']();
    } else {
      await k19_benki_kojo['benki-16']();
    }
  } else if (era_flag.benki_behavior === 4) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k19_benki_kojo['benki-17']({ SELF: sc() });
    } else if (EraChara.get(a).talent.get(85)) {
      await k19_benki_kojo['benki-18']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k19_benki_kojo['benki-19']();
    } else {
      await k19_benki_kojo['benki-20']();
    }
  } else if (era_flag.benki_behavior === 5) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await k19_benki_kojo['benki-21']();
    } else if (EraChara.get(a).talent.get(85)) {
      await k19_benki_kojo['benki-22']();
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await k19_benki_kojo['benki-23']({ SELF: sc() });
    } else {
      await k19_benki_kojo['benki-24']();
    }
  }

  return 0;
}

// dungeon_victory_k19
async function dungeon_victory_k19(ctx, rand) {
  const target = ctx.target;
  const a = target; // A：当前战斗角色
  const sc = (cid = target) => self_call(cid);
  const rand_n = rand ?? default_rand;
  if (EraChara.get(a).talent.get(76) === 1) {
    await k19_dungeon_victory_kojo['dungeon-victory-1']();
    await era.print('');

    if (rand_n(2) === 0) {
      await k19_dungeon_victory_kojo['dungeon-victory-2']();
    } else {
      await k19_dungeon_victory_kojo['dungeon-victory-3']();
    }

    if (
      (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) <
        50 ||
      (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
    ) {
      await k19_dungeon_victory_kojo['dungeon-victory-4']();
    } else {
      await k19_dungeon_victory_kojo['dungeon-victory-5']();
    }
  } else if (EraChara.get(a).talent.get(85) === 1) {
    await k19_dungeon_victory_kojo['dungeon-victory-6']({ SELF: sc() });
    await era.print('');

    if (rand_n(2) === 0) {
      await k19_dungeon_victory_kojo['dungeon-victory-7']({ SELF: sc() });
    } else {
      await k19_dungeon_victory_kojo['dungeon-victory-8']();
    }

    if (
      (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) <
        50 ||
      (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
    ) {
      await k19_dungeon_victory_kojo['dungeon-victory-9']();
    } else {
      await k19_dungeon_victory_kojo['dungeon-victory-10']();
    }
  } else {
    await k19_dungeon_victory_kojo['dungeon-victory-11']();
    await era.print('');

    if (rand_n(2)) {
      await k19_dungeon_victory_kojo['dungeon-victory-12']({ SELF: sc() });
    } else {
      await k19_dungeon_victory_kojo['dungeon-victory-13']();
    }

    if (
      (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) <
        50 ||
      (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
    ) {
      await k19_dungeon_victory_kojo['dungeon-victory-14']();
    } else {
      await k19_dungeon_victory_kojo['dungeon-victory-15']();
    }
  }

  return 0;
}

// dungeon_attack_k19
async function dungeon_attack_k19(ctx, rand) {
  const target = ctx.target;
  const sc = (cid = target) => self_call(cid);
  const rand_n = rand ?? default_rand;
  if (EraChara.get(target).cflag.get(1) === 2) {
    if (rand_n(3) === 0) {
      await k19_dungeon_attack_kojo['dungeon-attack-1']();
    } else if (rand_n(2) === 0) {
      await k19_dungeon_attack_kojo['dungeon-attack-2']();
    } else {
      await k19_dungeon_attack_kojo['dungeon-attack-3']();
    }
  } else {
    if (EraChara.get(target).talent.get(76) && rand_n(2) === 0) {
      await k19_dungeon_attack_kojo['dungeon-attack-4']();
    } else if (EraChara.get(target).talent.get(76)) {
      await k19_dungeon_attack_kojo['dungeon-attack-5']();
    } else if (EraChara.get(target).talent.get(85) && rand_n(2) === 0) {
      await k19_dungeon_attack_kojo['dungeon-attack-6']({ SELF: sc() });
    } else if (EraChara.get(target).talent.get(85)) {
      await k19_dungeon_attack_kojo['dungeon-attack-7']();
    } else if (rand_n(2) === 0) {
      await k19_dungeon_attack_kojo['dungeon-attack-8']();
    } else {
      await k19_dungeon_attack_kojo['dungeon-attack-9']();
    }
  }

  return 0;
}

// colosseum_kojo_19
async function colosseum_kojo_19() {
  const target = era_flag.target;
  const assi = era_flag.assi;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const assi_name = chara_name(era_flag.assi); // %SAVESTR:ASSI%
  const master_name = chara_name(0); // %SAVESTR:MASTER%
  // 死斗场 SC31/21/27 三处同型的武器名：
  // TALENT:ASSI:121/122 有则「阴茎」/「肉棒」，否则持假阴茎
  // （ITEM:PBAND = ITEM:4）时补「假阴茎」，两段都不出时为空串
  const assi_has_penis =
    EraChara.get(assi).talent.get(121) === 1 ||
    EraChara.get(assi).talent.get(122) === 1;
  const assi_has_toy = (era_item.dildo.count || 0) === 1;

  if (era_flag.selectcom === 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await k19_colosseum_kojo['colosseum-1']({ TARGET: target_name });
    } else {
      await k19_colosseum_kojo['colosseum-2']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k19_colosseum_kojo['colosseum-3']({ TARGET: target_name });
      } else {
        await k19_colosseum_kojo['colosseum-4']({ TARGET: target_name });
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await k19_colosseum_kojo['colosseum-5']({
          TARGET: target_name,
          MASTER: master_name,
          ASSISTANT: assi_name,
        });
      } else {
        await k19_colosseum_kojo['colosseum-6']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
    }
    return 0;
  }

  if (era_flag.selectcom === 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k19_colosseum_kojo['colosseum-7']();
      // 同一行输出：无后缀 PRINTFORM/PRINT 连续
      // 不换行，末行 PRINTFORMW 才收行。两条 SIF 互斥——条件提到
      // 语句外当取值（assi_has_penis/assi_has_toy），文本留在输出语句里
      await era.printAndWait(
        `${assi_name}因为` +
          (assi_has_penis ? '阴茎' : assi_has_toy ? '假阴茎' : '') +
          `被${target_name}含住而露出了快乐的的表情……`,
      );
    } else {
      await k19_colosseum_kojo['colosseum-8']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k19_colosseum_kojo['colosseum-9']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
    } else {
      await k19_colosseum_kojo['colosseum-10']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k19_colosseum_kojo['colosseum-11']();
      // 同组的一整行
      await era.printAndWait(
        `${assi_name}一边听着悲鸣，一边用` +
          (assi_has_penis ? '肉棒' : assi_has_toy ? '假阴茎' : '') +
          `毫不留情的继续蹂躏着${target_name}的腔内……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k19_colosseum_kojo['colosseum-12']({ TARGET: target_name });
    } else {
      await k19_colosseum_kojo['colosseum-13']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await k19_colosseum_kojo['colosseum-14']();
      // 同组的一整行
      await era.printAndWait(
        `${assi_name}一边听着悲鸣，一边用` +
          (assi_has_penis ? '肉棒' : assi_has_toy ? '假阴茎' : '') +
          `毫不留情的继续蹂躏着${target_name}的肛门……`,
      );
    } else if (era_tflag.get(400) === 206) {
      await k19_colosseum_kojo['colosseum-15']({ TARGET: target_name });
    } else {
      await k19_colosseum_kojo['colosseum-16']({ TARGET: target_name });
    }
    return 0;
  }

  if (era_flag.selectcom === 51) {
    await k19_colosseum_kojo['colosseum-17']();
    return 0;
  }

  return 0;
}

// ntr_koujo_k19
async function ntr_koujo_k19(p) {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const master_name = chara_name(0); // %SAVESTR:MASTER%
  if (EraChara.get(target).cflag.get(650) === 0) {
    EraChara.get(target).cflag.set(650, 1);
  }

  if (p === 1) {
    if (EraChara.get(target).talent.get(85)) {
      await k19_ntr_kojo['ntr-1']();
    } else {
      await k19_ntr_kojo['ntr-2']();
    }
    EraChara.get(target).cflag.set(651, 1);
  } else if (p === 2) {
    if (EraChara.get(target).talent.get(85)) {
      await k19_ntr_kojo['ntr-3']();
    } else {
      await k19_ntr_kojo['ntr-4']();
    }
    EraChara.get(target).cflag.set(652, 1);
  } else if (p === 3) {
    if (EraChara.get(target).talent.get(85)) {
      await k19_ntr_kojo['ntr-5']();
    } else {
      await k19_ntr_kojo['ntr-6']();
    }
    EraChara.get(target).cflag.set(653, 1);
  } else if (p === 4) {
    if (EraChara.get(target).talent.get(85)) {
      await k19_ntr_kojo['ntr-7']({ TARGET: target_name, MASTER: master_name });
    } else if (EraChara.get(target).talent.get(76)) {
      await k19_ntr_kojo['ntr-8']();
    } else {
      await k19_ntr_kojo['ntr-9']();
    }
    EraChara.get(target).cflag.set(654, 1);
  } else if (p === 5) {
    if (EraChara.get(target).talent.get(85)) {
      await k19_ntr_kojo['ntr-10']();
    } else if (EraChara.get(target).talent.get(76)) {
      await k19_ntr_kojo['ntr-11']();
    } else {
      await k19_ntr_kojo['ntr-12']();
    }
    EraChara.get(target).cflag.set(655, 1);
  } else if (p === 6) {
    if (EraChara.get(target).talent.get(85)) {
      await k19_ntr_kojo['ntr-13']();
    } else if (EraChara.get(target).talent.get(76)) {
      await k19_ntr_kojo['ntr-14']();
    } else {
      await k19_ntr_kojo['ntr-15']();
    }
    EraChara.get(target).cflag.set(656, 1);
  } else if (p === 7) {
    if (EraChara.get(target).talent.get(76)) {
      await k19_ntr_kojo['ntr-16']();
    } else if (EraChara.get(target).talent.get(85)) {
      await k19_ntr_kojo['ntr-17']();
    } else {
      await k19_ntr_kojo['ntr-18']();
    }
    EraChara.get(target).cflag.set(657, 1);
  }
  return 0;
}

// exucution_koujo_k19
async function exucution_koujo_k19(event_no) {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = (cid = target) => self_call(cid);
  if (event_no === 4) {
    if (EraChara.get(target).talent.get(85)) {
      await k19_execution_kojo['execution-1']({ SELF: sc() });
    }
    await k19_execution_kojo['execution-2']({ TARGET: target_name });
  } else if (event_no === 5) {
    if (EraChara.get(target).talent.get(85)) {
      await k19_execution_kojo['execution-3']({ SELF: sc() });
    }
    await k19_execution_kojo['execution-4']({ TARGET: target_name });
  } else if (event_no === 6) {
    await era.printAndWait('');
  } else if (event_no === 7) {
    await era.printAndWait('');
  }
}

// museum_koujo_k19
async function museum_koujo_k19() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  if (EraChara.get(target).talent.get(85)) {
    await k19_museum_kojo['museum-1']();
  }
  await k19_museum_kojo['museum-2']({ TARGET: target_name });

  return 0;
}

// banishment_koujo_k19
async function banishment_koujo_k19(event_no) {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = (cid = target) => self_call(cid);
  if (event_no === 0) {
    if (EraChara.get(target).talent.get(85)) {
      await k19_banishment_kojo['banishment-1']({ SELF: sc() });
    } else {
      await k19_banishment_kojo['banishment-2']({ TARGET: target_name });
    }
  } else if (event_no === 1) {
    await era.printAndWait('');
  } else if (event_no === 2) {
    await era.printAndWait('');
  } else if (event_no === 3) {
    await era.printAndWait('');
  }
}

// public_exucution_koujo_k19
async function public_exucution_koujo_k19(event_no) {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const sc = (cid = target) => self_call(cid);
  if (event_no === 0) {
    if (EraChara.get(target).talent.get(85)) {
      await k19_public_execution_kojo['public-execution-1']({ SELF: sc() });
    }
    await k19_public_execution_kojo['public-execution-2']({
      TARGET: target_name,
    });
  } else if (event_no === 1) {
    if (EraChara.get(target).talent.get(85)) {
      await k19_public_execution_kojo['public-execution-3']();
    }
    await k19_public_execution_kojo['public-execution-4']({
      TARGET: target_name,
    });
  } else if (event_no === 2) {
    await era.printAndWait('');
  }
}

// grotesque_koujo_k19
async function grotesque_koujo_k19(event_no) {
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

// enterenemy_koujo_k19
async function enterenemy_koujo_k19(ctx) {
  const a = ctx.target; // A：进入敌阵的角色
  if (EraChara.get(a).talent.get(76)) {
    await k19_enterenemy_kojo['enterenemy-1']();
  } else if (EraChara.get(a).talent.get(85)) {
    await k19_enterenemy_kojo['enterenemy-2']();
  } else {
    await k19_enterenemy_kojo['enterenemy-3']();
  }
}

// gohoubi_request_koujo_k19
async function gohoubi_request_koujo_k19(cid) {
  const target = cid;
  const a = target; // A：请求奖赏的角色
  const sc = (cid = target) => self_call(cid);
  if (EraChara.get(a).cflag.get(504) === 0) {
    await era.printAndWait('');
  } else if (
    EraChara.get(a).cflag.get(504) === 1 ||
    EraChara.get(a).cflag.get(504) === 2 ||
    EraChara.get(a).cflag.get(504) === 3
  ) {
    // 同一行输出：PRINTFORM 与
    // PRINTFORMW 参数都是空串，中间是 IF/ELSEIF 三档兽名——合并成
    // 一条 printAndWait 只输出兽名
    const beast_word =
      EraChara.get(a).cflag.get(504) === 1
        ? '犬'
        : EraChara.get(a).cflag.get(504) === 2
          ? '豚'
          : '马';
    await era.printAndWait(beast_word);
  } else if (EraChara.get(a).cflag.get(504) === 4) {
    await k19_gohoubi_request_kojo['gohoubi-request-1']();
  } else if (EraChara.get(a).cflag.get(504) === 5) {
    await k19_gohoubi_request_kojo['gohoubi-request-2']();
  } else if (EraChara.get(a).cflag.get(504) === 6) {
    await era.printAndWait('');
  } else if (EraChara.get(a).cflag.get(504) === 7) {
    await k19_gohoubi_request_kojo['gohoubi-request-3']({ SELF: sc() });
  } else if (EraChara.get(a).cflag.get(504) === 8) {
    await era.printAndWait('');
  } else if (EraChara.get(a).cflag.get(504) === 9) {
    await era.printAndWait('');
  }
}

// gohoubi_after_koujo_k19
async function gohoubi_after_koujo_k19(cid, choice) {
  void choice;
  const target = cid;
  const a = target; // A：接受奖赏的角色
  const sc = (cid = target) => self_call(cid);
  if (era_tflag.get(18) === 0) {
    await era.printAndWait('');
  } else if (era_tflag.get(18) === 1) {
    await k19_gohoubi_after_kojo['gohoubi-after-1']({ SELF: sc() });
  } else if (era_tflag.get(18) === 2) {
    if (EraChara.get(a).cflag.get(504) === 0) {
      await k19_gohoubi_after_kojo['gohoubi-after-2']({ SELF: sc() });
    } else if (EraChara.get(a).cflag.get(504) === 1) {
      await k19_gohoubi_after_kojo['gohoubi-after-3']();
    } else if (EraChara.get(a).cflag.get(504) === 2) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else if (EraChara.get(a).cflag.get(504) === 3) {
      if (EraChara.get(a).talent.get(0) === 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else if (EraChara.get(a).cflag.get(504) === 4) {
      await k19_gohoubi_after_kojo['gohoubi-after-4']();
    } else if (EraChara.get(a).cflag.get(504) === 5) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await k19_gohoubi_after_kojo['gohoubi-after-5']();
      } else {
        await k19_gohoubi_after_kojo['gohoubi-after-6']();
      }
    } else if (EraChara.get(a).cflag.get(504) === 6) {
      await era.printAndWait('');
    } else if (EraChara.get(a).cflag.get(504) === 7) {
      await k19_gohoubi_after_kojo['gohoubi-after-7']();
    } else if (EraChara.get(a).cflag.get(504) === 8) {
      await era.printAndWait('');
    } else if (EraChara.get(a).cflag.get(504) === 9) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    }
  }
}

// osioki_koujo_k19
async function osioki_koujo_k19(cid, choice) {
  void choice;
  const a = cid; // A：受处罚的角色
  if (era_tflag.get(18) === 0) {
    await era.printAndWait('');
  } else if (era_tflag.get(18) === 1) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_tflag.get(18) === 2) {
    if (EraChara.get(a).abl.get(17) >= 4) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_tflag.get(18) === 3) {
    if (EraChara.get(a).abl.get(17) >= 6) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_tflag.get(18) === 4) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_tflag.get(18) === 5) {
    if (
      EraChara.get(a).talent.get(88) === 1 ||
      EraChara.get(a).talent.get(76) === 1
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_tflag.get(18) === 6) {
    await era.printAndWait('');
  } else if (era_tflag.get(18) === 7) {
    await era.printAndWait('');
  } else if (era_tflag.get(18) === 8) {
    await era.printAndWait('');
  } else if (era_tflag.get(18) === 9) {
    await era.printAndWait('');
  }
}

/**
 * gobi_koujo_k19：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 19 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg0 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k19(arg0, rand) {
  return gobi_text(19, arg0, rand);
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
  const master_name = chara_name(0); // %SAVESTR:MASTER%
  const sc = (cid = target) => self_call(cid);
  const rand_n = rand ?? default_rand;
  return { target, target_name, player_name, master_name, sc, rand_n };
}

/**
 * 菲娅旧口上 K19 的口上子类（KojoK5 同款：钩子各自转交本文件的口上
 * 本体。
 *
 * 每个钩子都是**一行转交、实参原样透传**：迁移前族注册的第二参就是这些本体
 * （`self_kojo_family.register(19, self_kojo_k19)` 之类），所以调用形状与台词
 * 本体一字未动。本类因此成了「K19 在哪些时机说话」的唯一清单。
 *
 * == 本类同时是 K904 的父类 ==
 *
 * K19 与 K904 是同一套台词的两个入口，只差语尾取哪一行：本类取常量表的
 * 19 号行，K904 覆盖 `gobi_koujo` 取 904 号行。之后素质判断与存在标志
 * 都不在类里（`mark_present` 已删）——性格由 `get_kojo_num` 判定（TALENT:179 → 口上 19，
 * EX_TALENT:104 → 口上 904，工厂只把命中者交给这里。
 *
 * == 指令口上为什么拆成方法 ==
 *
 * 原巨型 `kojo_message_com_19` 的函数体按 SELECTCOM 拆成 `com_<编号>` 方法：
 * 方法里只留原来 `if (era_flag.selectcom == N) { ... }` 的内部语句，分派由
 * `select_com` 一行转交工厂的 `run_select_com`。同一编号的 TEQUIP
 * 有/无两条链按原顺序合进同一个方法；七道头部检查按原顺序搬进
 * `header_checks`。死斗场岔路原本直接 `return colosseum_kojo_19`，
 * 仍直调本文件真身（K19 没有 colosseum 钩子）。指令口上的入口仍是类本身：
 * `select_com` 一行转交工厂反查，没有单独的模块级适配器。
 */
class KojoK19 extends KojoBase {
  /**
   * 目标角色身上挂着本口上的素质吗。
   * @param {number} target 目标角色号
   * @returns {boolean} true = 这套口上归目标角色
   */
  is_own_kojo(target) {
    return EraChara.get(target).talent.get(179) === 1;
  }

  /**
   * 头部检查（拆分前是巨型指令函数的开头几段，顺序与注释原样保留）：
   * 命中即本回合不响，false 交给基类模板方法。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<boolean>} true = 继续说，false = 本回合不响
   */
  async header_checks(rand) {
    const { target } = bind_ctx(rand);
    if (era_flag.assi > 0 && era_flag.assiplay) {
      return false;
    }

    if (EraChara.get(target).tequip.get(45) && era_flag.selectcom !== 45) {
      return false;
    }

    if (era_tflag.get(899)) {
      return false;
    }

    if (EraChara.get(target).tequip.get(89)) {
      return false;
    }

    if (EraChara.get(target).tequip.get(90)) {
      return false;
    }

    if (EraChara.get(target).tequip.get(55)) {
      await colosseum_kojo_19(); // 死斗场岔路（本文件真身，不进钩子族）
      return false;
    }

    if (EraChara.get(target).talent.get(9) === 1) {
      return false;
    }

    return true;
  }

  /**
   * 指令分支体：按 SELECTCOM 从工厂反查 com_<编号> 方法。
   * 没有对应方法的指令静默返回 0，与拆分前没有命中分支一致。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<number>} 0（调用方不读）
   */
  async select_com(rand) {
    return run_select_com(this, rand);
  }

  async kojo_message_palamcng(...args) {
    return kojo_message_palamcng_19(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_19(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k19(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k19(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k19(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k19(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k19(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k19(...args);
  }

  /** 本体收旧引擎的全局 P 而不是随机源（族注册原先经 adapt_legacy_ntr_koujo 换算） */
  async ntr_koujo(rand, p) {
    return ntr_koujo_k19(p ?? rand);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k19(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k19(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k19(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k19(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k19(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k19(...args);
  }

  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k19(...args);
  }

  /** 本体沿用迁移时的三参形状（第一个实参是旧引擎的全局随机源，已不用） */
  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k19(...args);
  }

  /** 同上，史拼 osioki 沿旧址 */
  async osioski_koujo(...args) {
    return osioki_koujo_k19(...args);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k19(...args);
  }

  /**
   * EVENTTRAIN：调教开始时的口上（由工厂按性格编号分发一次
   * 不再每个性格各注册一份处理器。
   * @returns {Promise<number>} 0（调用方不读）
   */
  async event_train() {
    return handle_train();
  }

  /** EVENTEND：调教结束时的口上（分发同 event_train） */
  async event_end() {
    return handle_end();
  }

  /** COM 0：爱抚 */
  async com_0(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await k19_com_kojo['com-0-1']();
      } else {
        await k19_com_kojo['com-0-2']();
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-0-3']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-0-4']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-0-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-0-6']();
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-0-7']();
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        await k19_com_kojo['com-1-1']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_com_kojo['com-1-2']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-1-3']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-1-4']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-1-5']();
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-1-6']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { master_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(303) === 0) {
      await k19_com_kojo['com-2-1']();
      EraChara.get(target).cflag.set(303, 1);
      return 0;
    } else {
      const p =
        EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3);

      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        p >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-2-2']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(303, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        p >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-2-3']({ MASTER: master_name });
        EraChara.get(target).cflag.set(303, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        p < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-2-4']();
        EraChara.get(target).cflag.set(303, 7);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        p >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-2-5']();
        EraChara.get(target).cflag.set(303, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        p >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-2-6']({ MASTER: master_name });
        EraChara.get(target).cflag.set(303, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        p < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-2-7']();
        EraChara.get(target).cflag.set(303, 4);
      } else if (
        p >= PALAMLV[2] &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-2-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 3);
      } else if (
        EraChara.get(target).cflag.get(303) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-2-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(303, 2);
      }
      return 0;
    }
  }

  /** COM 3：自慰 */
  async com_3(rand) {
    const { master_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(304) === 0) {
      await k19_com_kojo['com-3-1']();
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-3-2']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(304, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-3-3']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-3-4']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(304, 8);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-3-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(304, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-3-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-3-7']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(304, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(304) <= 1 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-3-8']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-3-9']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(304, 3);
      } else if (
        EraChara.get(target).cflag.get(304) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-3-10']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-3-11']();
        }
        EraChara.get(target).cflag.set(304, 2);
      }
      return 0;
    }
  }

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { master_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(306) === 0) {
      if (
        EraChara.get(target).talent.get(85) === 1 ||
        EraChara.get(target).talent.get(76) === 1
      ) {
        await k19_com_kojo['com-5-1']({ MASTER: master_name });
      } else {
        await k19_com_kojo['com-5-2']();
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-5-3']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (EraChara.get(target).talent.get(130)) {
          await k19_com_kojo['com-5-4']({ SELF: sc() });
        }
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-5-5']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        if (EraChara.get(target).talent.get(130)) {
          await k19_com_kojo['com-5-6']();
        }
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-5-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-5-8']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  /** COM 6：接吻 */
  async com_6(rand) {
    const { master_name, sc, target, target_name } = bind_ctx(rand);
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
        await k19_com_kojo['com-6-1']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        era_flag.assiplay === 0 &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        await k19_com_kojo['com-6-2']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
      } else {
        await k19_com_kojo['com-6-3']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-6-4']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-6-5']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_com_kojo['com-6-6']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-6-7']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-6-8']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-6-9']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-6-10']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  /** COM 7：自己扒开 */
  async com_7(rand) {
    const { master_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(308) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-7-1']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-7-2']({ SELF: sc() });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-7-3']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-7-4']();
        }
      } else {
        await k19_com_kojo['com-7-5']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-7-6']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-7-7']();
        }
        EraChara.get(target).cflag.set(308, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-7-8']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-7-9']();
        }
        EraChara.get(target).cflag.set(308, 4);
      } else if (
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-7-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(308, 3);
      } else if (
        EraChara.get(target).cflag.get(308) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-7-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(308, 2);
      }
      return 0;
    }
  }

  /** COM 8：插入手指 */
  async com_8(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(309) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-8-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-8-2']();
      } else {
        await k19_com_kojo['com-8-3']();
      }
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-8-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-8-5']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-8-6']();
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-8-7']();
        EraChara.get(target).cflag.set(309, 2);
      }
      return 0;
    }
  }

  /** COM 9：舔肛 */
  async com_9(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(310) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-9-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-9-2']();
      } else {
        await k19_com_kojo['com-9-3']();
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-9-4']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(310, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-9-5']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(310, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-9-6']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-9-7']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-9-8']();
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-9-9']();
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  /** COM 10：振动宝石 */
  async com_10(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(311) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-10-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-10-2']();
      } else {
        await k19_com_kojo['com-10-3']();
      }
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-10-4']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-10-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-10-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-10-7']({ MASTER: master_name });
        EraChara.get(target).cflag.set(311, 2);
      }
      return 0;
    }
  }

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { master_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(11)) {
      if (EraChara.get(target).cflag.get(312) === 0) {
        if (EraChara.get(target).talent.get(0) === 1) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k19_com_kojo['com-11-1']();
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k19_com_kojo['com-11-2']({ SELF: sc() });
          } else {
            await k19_com_kojo['com-11-3']();
          }
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k19_com_kojo['com-11-4']();
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k19_com_kojo['com-11-5']({ TARGET: target_name });
          } else {
            await k19_com_kojo['com-11-6']();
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
          await k19_com_kojo['com-11-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(312, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-11-8']();
          EraChara.get(target).cflag.set(312, 4);
        } else if (
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-11-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(312, 3);
        } else if (
          EraChara.get(target).cflag.get(312) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k19_com_kojo['com-11-10']({ TARGET: target_name });
          EraChara.get(target).cflag.set(312, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(11) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(372) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-11-11']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(372, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(372) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-11-12']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(372, 3);
      } else if (
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(372) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-11-13']({ TARGET: target_name });
        EraChara.get(target).cflag.set(372, 2);
      } else if (
        EraChara.get(target).cflag.get(372) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-11-14']({ TARGET: target_name });
        EraChara.get(target).cflag.set(372, 1);
      }
      return 0;
    }
  }

  /** COM 12：振动杖 */
  async com_12(rand) {
    const { target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(313) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-12-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-12-2']();
      } else {
        await k19_com_kojo['com-12-3']();
      }
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-12-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-12-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-12-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-12-7']();
        EraChara.get(target).cflag.set(313, 2);
      }
      return 0;
    }
  }

  /** COM 13：肛门虫 */
  async com_13(rand) {
    const { sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(13)) {
      if (EraChara.get(target).cflag.get(314) === 0) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1
        ) {
          await k19_com_kojo['com-13-1']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-13-2']();
        } else if (EraChara.get(target).talent.get(77) === 1) {
          await k19_com_kojo['com-13-3']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-13-4']({ SELF: sc() });
        } else {
          if (EraChara.get(target).abl.get(3) >= 3) {
            await k19_com_kojo['com-13-5']();
          } else {
            await k19_com_kojo['com-13-6']();
          }
        }
        EraChara.get(target).cflag.set(314, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-13-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-13-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-13-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 7);
        } else if (
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-13-10']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-13-11']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-13-12']({ TARGET: target_name });
          EraChara.get(target).cflag.set(314, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-13-13']();
          EraChara.get(target).cflag.set(314, 3);
        } else if (
          EraChara.get(target).cflag.get(314) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k19_com_kojo['com-13-14']();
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
        await k19_com_kojo['com-13-15']();
        EraChara.get(target).cflag.set(374, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(374) < 5 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-13-16']();
        EraChara.get(target).cflag.set(374, 5);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-13-17']();
        EraChara.get(target).cflag.set(374, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-13-18']();
        EraChara.get(target).cflag.set(374, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-13-19']();
        EraChara.get(target).cflag.set(374, 2);
      } else if (
        EraChara.get(target).cflag.get(374) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-13-20']({ TARGET: target_name });
        EraChara.get(target).cflag.set(374, 1);
      }
      return 0;
    }
  }

  /** COM 14：阴蒂夹 */
  async com_14(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(14)) {
      if (EraChara.get(target).cflag.get(315) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-14-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-14-2']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-14-3']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(315, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-14-4']();
          EraChara.get(target).cflag.set(315, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-14-5']();
          EraChara.get(target).cflag.set(315, 3);
        } else if (
          EraChara.get(target).cflag.get(315) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k19_com_kojo['com-14-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(315, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(14) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(375) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-14-7']();
        EraChara.get(target).cflag.set(375, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(375) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-14-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(375, 2);
      } else if (
        EraChara.get(target).cflag.get(375) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-14-9']();
        EraChara.get(target).cflag.set(375, 1);
      }
      return 0;
    }
  }

  /** COM 15：乳头夹 */
  async com_15(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(15)) {
      if (EraChara.get(target).cflag.get(316) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-15-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-15-2']();
        } else {
          await k19_com_kojo['com-15-3']();
        }
        EraChara.get(target).cflag.set(316, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-15-4']();
          EraChara.get(target).cflag.set(316, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-15-5']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(316, 3);
        } else {
          await k19_com_kojo['com-15-6']({ TARGET: target_name });
          EraChara.get(target).cflag.set(316, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(15) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(376) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-15-7']();
        EraChara.get(target).cflag.set(376, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(376) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-15-8']();
        EraChara.get(target).cflag.set(376, 2);
      } else if (
        EraChara.get(target).cflag.get(376) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-15-9']();
        EraChara.get(target).cflag.set(376, 1);
      }
      return 0;
    }
  }

  /** COM 19：肛珠 */
  async com_19(rand) {
    const { master_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(19)) {
      if (EraChara.get(target).cflag.get(320) === 0) {
        if (EraChara.get(target).talent.get(77) === 1) {
          await k19_com_kojo['com-19-1']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-19-2']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-19-3']();
        } else {
          await k19_com_kojo['com-19-4']();
        }
        EraChara.get(target).cflag.set(320, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-19-5']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-19-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(320, 7);
        } else if (
          EraChara.get(target).talent.get(77) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-19-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-19-8']({ TARGET: target_name, SELF: sc() });
          EraChara.get(target).cflag.set(320, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-19-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-19-10']({ TARGET: target_name });
          EraChara.get(target).cflag.set(320, 3);
        } else if (
          EraChara.get(target).cflag.get(320) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k19_com_kojo['com-19-11']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(320, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(19) === 0) {
      if (
        EraChara.get(target).talent.get(77) === 1 &&
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 6 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-19-12']();
        EraChara.get(target).cflag.set(379, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(379) < 5 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-19-13']();
        EraChara.get(target).cflag.set(379, 5);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).cflag.get(379) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-19-14']({ TARGET: target_name });
        EraChara.get(target).cflag.set(379, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-19-15']({ TARGET: target_name });
        EraChara.get(target).cflag.set(379, 3);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-19-16']();
        EraChara.get(target).cflag.set(379, 2);
      } else if (
        EraChara.get(target).cflag.get(379) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-19-17']();
        EraChara.get(target).cflag.set(379, 1);
      }
      return 0;
    }
  }

  /** COM 20：正常位 */
  async com_20(rand) {
    const { master_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(321) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-20-1']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-20-2']({ TARGET: target_name, SELF: sc() });
        } else {
          await k19_com_kojo['com-20-3']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-20-4']({ SELF: sc() });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-20-5']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-20-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      }
      EraChara.get(target).cflag.set(321, 1);
      return 0;
    } else {
      if (EraChara.get(target).talent.get(76)) {
        if (
          EraChara.get(target).talent.get(75) ||
          EraChara.get(target).talent.get(232)
        ) {
          if (rand_n(3) === 1) {
            await k19_com_kojo['com-20-7']({
              TARGET: target_name,
              MASTER: master_name,
            });
          } else if (rand_n(2) === 1) {
            await k19_com_kojo['com-20-8']({ TARGET: target_name, SELF: sc() });
          } else {
            await k19_com_kojo['com-20-9']({ TARGET: target_name });
          }
        } else if (EraChara.get(target).abl.get(2) >= 3) {
          await k19_com_kojo['com-20-10']({ TARGET: target_name, SELF: sc() });
        } else {
          await k19_com_kojo['com-20-11']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(321, 5);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (
          EraChara.get(target).talent.get(75) ||
          EraChara.get(target).talent.get(232)
        ) {
          if (rand_n(3) === 1) {
            await k19_com_kojo['com-20-12']({ SELF: sc() });
          } else if (rand_n(2) === 1) {
            await k19_com_kojo['com-20-13']({
              TARGET: target_name,
              SELF: sc(),
              MASTER: master_name,
            });
          } else {
            await k19_com_kojo['com-20-14']({
              SELF: sc(),
              MASTER: master_name,
            });
          }
        } else if (EraChara.get(target).abl.get(2) >= 3) {
          await k19_com_kojo['com-20-15']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-20-16']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-20-17']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-20-18']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-20-19']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(321, 2);
      }
      return 0;
    }
  }

  /** COM 21：背后位 */
  async com_21(rand) {
    const { master_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(322) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-21-1']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-21-2']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-21-3']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-21-4']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-21-5']({ MASTER: master_name });
        } else {
          await k19_com_kojo['com-21-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      }
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (EraChara.get(target).talent.get(76)) {
        if (
          EraChara.get(target).talent.get(75) ||
          EraChara.get(target).talent.get(232)
        ) {
          switch (rand_n(6)) {
            case 5: {
              await k19_com_kojo['com-21-7']({
                TARGET: target_name,
                MASTER: master_name,
              });
              break;
            }
            case 4: {
              await k19_com_kojo['com-21-8']();
              break;
            }
            case 3: {
              await k19_com_kojo['com-21-9']({ TARGET: target_name });
              break;
            }
            case 2: {
              await k19_com_kojo['com-21-10']({
                TARGET: target_name,
                MASTER: master_name,
              });
              break;
            }
            case 1: {
              await k19_com_kojo['com-21-11']({
                TARGET: target_name,
                MASTER: master_name,
              });
              break;
            }
            case 0: {
              await k19_com_kojo['com-21-12']({
                TARGET: target_name,
                MASTER: master_name,
              });
              break;
            }
          }
        } else if (EraChara.get(target).abl.get(2) >= 3) {
          await k19_com_kojo['com-21-13']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-21-14']({ TARGET: target_name, SELF: sc() });
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (
          EraChara.get(target).talent.get(75) ||
          EraChara.get(target).talent.get(232)
        ) {
          switch (rand_n(6)) {
            case 5: {
              await k19_com_kojo['com-21-15']({ TARGET: target_name });
              break;
            }
            case 4: {
              await k19_com_kojo['com-21-16']();
              break;
            }
            case 3: {
              await k19_com_kojo['com-21-17']({
                TARGET: target_name,
                SELF: sc(),
                MASTER: master_name,
              });
              break;
            }
            case 2: {
              await k19_com_kojo['com-21-18']({
                TARGET: target_name,
                MASTER: master_name,
              });
              break;
            }
            case 1: {
              await k19_com_kojo['com-21-19']({
                TARGET: target_name,
                MASTER: master_name,
              });
              break;
            }
            case 0: {
              await k19_com_kojo['com-21-20']({
                TARGET: target_name,
                MASTER: master_name,
              });
              break;
            }
          }
        } else if (EraChara.get(target).abl.get(2) >= 3) {
          await k19_com_kojo['com-21-21']();
        } else {
          await k19_com_kojo['com-21-22']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-21-23']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (rand_n(3) === 0) {
          await k19_com_kojo['com-21-24']();
        }
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-21-25']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-21-26']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  /** COM 22：对面座位 */
  async com_22(rand) {
    const { master_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(323) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-22-1']({
            TARGET: target_name,
            MASTER: master_name,
          });

          if (EraChara.get(target).cflag.get(307)) {
            await k19_com_kojo['com-22-2']({
              TARGET: target_name,
              MASTER: master_name,
            });
          }
          await k19_com_kojo['com-22-3']({ MASTER: master_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-22-4']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });

          if (EraChara.get(target).cflag.get(307)) {
            await k19_com_kojo['com-22-5']();
          }
          await k19_com_kojo['com-22-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-22-7']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-22-8']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-22-9']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-22-10']({ MASTER: master_name });
        }
      }
      EraChara.get(target).cflag.set(323, 1);
      return 0;
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (
          EraChara.get(target).talent.get(232) ||
          EraChara.get(target).talent.get(75)
        ) {
          if (rand_n(3) === 0) {
            await k19_com_kojo['com-22-11']({
              TARGET: target_name,
              MASTER: master_name,
            });
          } else if (rand_n(2) === 0) {
            await k19_com_kojo['com-22-12']({
              TARGET: target_name,
              SELF: sc(),
            });
          } else {
            await k19_com_kojo['com-22-13']({
              TARGET: target_name,
              SELF: sc(),
              MASTER: master_name,
            });
          }
        } else if (EraChara.get(target).abl.get(2) >= 3) {
          await k19_com_kojo['com-22-14']({ SELF: sc(), MASTER: master_name });
        } else {
          await k19_com_kojo['com-22-15']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (
          EraChara.get(target).talent.get(232) ||
          EraChara.get(target).talent.get(75)
        ) {
          if (rand_n(3) === 0) {
            await k19_com_kojo['com-22-16']({
              TARGET: target_name,
              SELF: sc(),
              MASTER: master_name,
            });
          } else if (rand_n(2) === 0) {
            await k19_com_kojo['com-22-17']({
              TARGET: target_name,
              MASTER: master_name,
            });

            if (EraChara.get(target).cflag.get(307)) {
              await k19_com_kojo['com-22-18']({
                TARGET: target_name,
                MASTER: master_name,
              });
            }
          } else {
            await k19_com_kojo['com-22-19']({
              TARGET: target_name,
              MASTER: master_name,
            });
          }
        } else if (EraChara.get(target).abl.get(2) >= 3) {
          await k19_com_kojo['com-22-20']({ MASTER: master_name });
        }
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-22-21']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-22-22']({ MASTER: master_name });
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-22-23']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(323, 2);
      }
      return 0;
    }
  }

  /** COM 23：背面座位 */
  async com_23(rand) {
    const { master_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(324) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-23-1']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-23-2']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });

          if (EraChara.get(target).cflag.get(307)) {
            await k19_com_kojo['com-23-3']({
              TARGET: target_name,
              MASTER: master_name,
            });
          }
        } else {
          await k19_com_kojo['com-23-4']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-23-5']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-23-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-23-7']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        }
      }
      EraChara.get(target).cflag.set(324, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (
          EraChara.get(target).talent.get(75) ||
          EraChara.get(target).talent.get(232)
        ) {
          if (rand_n(4) === 0) {
            await k19_com_kojo['com-23-8']();
          } else if (rand_n(3) === 0) {
            await k19_com_kojo['com-23-9']({
              TARGET: target_name,
              SELF: sc(),
              MASTER: master_name,
            });
          } else if (rand_n(2) === 0) {
            await k19_com_kojo['com-23-10']();
          } else {
            await k19_com_kojo['com-23-11']({
              TARGET: target_name,
              MASTER: master_name,
            });
          }
        } else if (EraChara.get(target).abl.get(2) >= 3) {
          await k19_com_kojo['com-23-12']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-23-13']();
        }
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (
          EraChara.get(target).talent.get(75) ||
          EraChara.get(target).talent.get(232)
        ) {
          if (rand_n(4) === 0) {
            await k19_com_kojo['com-23-14']({ MASTER: master_name });
          } else if (rand_n(3) === 0) {
            await k19_com_kojo['com-23-15']({
              TARGET: target_name,
              MASTER: master_name,
            });
          } else if (rand_n(2) === 0) {
            await k19_com_kojo['com-23-16']({
              TARGET: target_name,
              SELF: sc(),
              MASTER: master_name,
            });
          } else {
            await k19_com_kojo['com-23-17']({ TARGET: target_name });
          }
        } else if (EraChara.get(target).abl.get(2) >= 3) {
          await k19_com_kojo['com-23-18']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-23-19']({ TARGET: target_name });
          await era.printAndWait('');
        }
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-23-20']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-23-21']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-23-22']({ MASTER: master_name });
        EraChara.get(target).cflag.set(324, 2);
      }
      return 0;
    }
  }

  /** COM 26：正常位肛交 */
  async com_26(rand) {
    const { master_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(327) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-26-1']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-26-2']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-26-3']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-26-4']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-26-5']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-26-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      }
      EraChara.get(target).cflag.set(327, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).talent.get(77) ||
          EraChara.get(target).talent.get(233))
      ) {
        if (rand_n(3) === 0) {
          await k19_com_kojo['com-26-7']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (rand_n(2) === 0) {
          await k19_com_kojo['com-26-8']();
          if (EraChara.get(target).talent.get(0) === 1) {
            await k19_com_kojo['com-26-9']();
          }
          await k19_com_kojo['com-26-10']({ SELF: sc(), MASTER: master_name });
        } else {
          await k19_com_kojo['com-26-11']({ MASTER: master_name });
        }
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-26-12']({ MASTER: master_name });
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-26-13']({ MASTER: master_name });
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).talent.get(77) ||
          EraChara.get(target).talent.get(233))
      ) {
        if (rand_n(3) === 0) {
          await k19_com_kojo['com-26-14']();
          if (EraChara.get(target).talent.get(0) === 1) {
            await k19_com_kojo['com-26-15']();
          }
          await k19_com_kojo['com-26-16']();
          EraChara.get(target).cflag.set(327, 6);
        } else if (rand_n(2) === 0) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k19_com_kojo['com-26-17']();
          }
          await k19_com_kojo['com-26-18']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-26-19']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-26-20']();
        }
        await k19_com_kojo['com-26-21']({
          TARGET: target_name,
          MASTER: master_name,
        });

        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-26-22']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-26-23']();
        }
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-26-24']({ MASTER: master_name });
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-26-25']({ MASTER: master_name });
        EraChara.get(target).cflag.set(327, 2);
      }
      return 0;
    }
  }

  /** COM 27：背后位肛交 */
  async com_27(rand) {
    const { master_name, rand_n, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(328) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-27-1']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-27-2']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-27-3']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-27-4']({ MASTER: master_name });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-27-5']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-27-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).talent.get(77) ||
          EraChara.get(target).talent.get(233))
      ) {
        if (rand_n(3) === 0) {
          await k19_com_kojo['com-27-7']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (rand_n(2) === 0) {
          await k19_com_kojo['com-27-8']();
          if (EraChara.get(target).talent.get(0) === 1) {
            await k19_com_kojo['com-27-9']();
          }
          await k19_com_kojo['com-27-10']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-27-11']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(76) &&
        EraChara.get(target).abl.get(3) >= 3
      ) {
        await k19_com_kojo['com-27-12']({ MASTER: master_name });
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-27-13']({ MASTER: master_name });
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).talent.get(77) ||
          EraChara.get(target).talent.get(233))
      ) {
        if (rand_n(3) === 0) {
          await k19_com_kojo['com-27-14']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k19_com_kojo['com-27-15']();
          if (EraChara.get(target).talent.get(0) === 1) {
            await k19_com_kojo['com-27-16']();
          }
          await k19_com_kojo['com-27-17']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-27-18']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-27-19']();
        }
        await k19_com_kojo['com-27-20']({ MASTER: master_name });
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-27-21']({ MASTER: master_name });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-27-22']();
        }
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-27-23']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-27-24']({ MASTER: master_name });
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  /** COM 28：对面座位肛交 */
  async com_28(rand) {
    const { master_name, rand_n, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(329) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-28-1']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-28-2']();
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-28-3']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-28-4']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-28-5']();
        } else {
          await k19_com_kojo['com-28-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      }
      EraChara.get(target).cflag.set(329, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).talent.get(77) ||
          EraChara.get(target).talent.get(233))
      ) {
        if (rand_n(2)) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k19_com_kojo['com-28-7']();
          }
          await k19_com_kojo['com-28-8']({ MASTER: master_name });
        } else {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k19_com_kojo['com-28-9']();
          }
          await k19_com_kojo['com-28-10']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(76) &&
        EraChara.get(target).abl.get(3) >= 3
      ) {
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-28-11']();
        }
        await k19_com_kojo['com-28-12']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-28-13']();
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).talent.get(77) ||
          EraChara.get(target).talent.get(233))
      ) {
        if (rand_n(2)) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k19_com_kojo['com-28-14']();
          }
          await k19_com_kojo['com-28-15']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k19_com_kojo['com-28-16']();
          }
          await k19_com_kojo['com-28-17']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).abl.get(3) >= 3
      ) {
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-28-18']();
        }
        await k19_com_kojo['com-28-19']({ MASTER: master_name });
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-28-20']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-28-21']();
        }
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-28-22']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-28-23']({ TARGET: target_name });
        EraChara.get(target).cflag.set(329, 2);
      }
      return 0;
    }
  }

  /** COM 29：背面座位肛交 */
  async com_29(rand) {
    const { master_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(337) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-29-1']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-29-2']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-29-3']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-29-4']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-29-5']();
        } else {
          await k19_com_kojo['com-29-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
      }
      EraChara.get(target).cflag.set(337, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).talent.get(77) ||
          EraChara.get(target).talent.get(233))
      ) {
        if (rand_n(2)) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k19_com_kojo['com-29-7']();
          }
          await k19_com_kojo['com-29-8']({ SELF: sc(), MASTER: master_name });
        } else {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k19_com_kojo['com-29-9']();
          }
          await k19_com_kojo['com-29-10']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(76) &&
        EraChara.get(target).abl.get(3) >= 3
      ) {
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-29-11']();
        }
        await k19_com_kojo['com-29-12']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-29-13']({ MASTER: master_name });
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).talent.get(77) ||
          EraChara.get(target).talent.get(233))
      ) {
        if (rand_n(2)) {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k19_com_kojo['com-29-14']();
          }
          await k19_com_kojo['com-29-15']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        } else {
          if (EraChara.get(target).talent.get(0) === 1) {
            await k19_com_kojo['com-29-16']({ SELF: sc() });
          }
          await k19_com_kojo['com-29-17']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).abl.get(3) >= 3
      ) {
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-29-18']();
        }
        await k19_com_kojo['com-29-19']({ TARGET: target_name });
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-29-20']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-29-21']();
        }
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-29-22']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-29-23']({ TARGET: target_name });
        EraChara.get(target).cflag.set(337, 2);
      }
      return 0;
    }
  }

  /** COM 30：手淫 */
  async com_30(rand) {
    const { master_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(331) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-30-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-30-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k19_com_kojo['com-30-3']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
      } else {
        await k19_com_kojo['com-30-4']();
      }
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 3
      ) {
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-30-5']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
          if (EraChara.get(target).abl.get(32) >= 3) {
            await k19_com_kojo['com-30-6']();
          }
        } else {
          await k19_com_kojo['com-30-7']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(32) >= 3) {
            await k19_com_kojo['com-30-8']();
          }
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-30-9']({ TARGET: target_name });
        if (EraChara.get(target).abl.get(32) >= 3) {
          await k19_com_kojo['com-30-10']();
        }
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(100) >= 50) {
          await k19_com_kojo['com-30-11']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
          if (EraChara.get(target).abl.get(32) >= 3) {
            await k19_com_kojo['com-30-12']();
          }
          await k19_com_kojo['com-30-13']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-30-14']({ TARGET: target_name, SELF: sc() });
          if (EraChara.get(target).abl.get(32) >= 3) {
            await k19_com_kojo['com-30-15']({ TARGET: target_name });
          }
        }
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-30-16']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-30-17']({ TARGET: target_name });
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-30-18']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { master_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-31-1']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-31-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k19_com_kojo['com-31-3']({ TARGET: target_name });
      } else {
        await k19_com_kojo['com-31-4']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k19_com_kojo['com-31-5']({ TARGET: target_name, SELF: sc() });
        } else if (rand_n(2) === 0) {
          await k19_com_kojo['com-31-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-31-7']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k19_com_kojo['com-31-8']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        } else if (rand_n(2) === 0) {
          await k19_com_kojo['com-31-9']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-31-10']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-31-11']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-31-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  /** COM 32：乳交 */
  async com_32(rand) {
    const { master_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(333) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-32-1']({ TARGET: target_name, SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-32-2']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k19_com_kojo['com-32-3']({ TARGET: target_name });
      } else {
        await k19_com_kojo['com-32-4']();
      }
      EraChara.get(target).cflag.set(333, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-32-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(333, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-32-6']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-32-7']({ TARGET: target_name, SELF: sc() });
        } else {
          await k19_com_kojo['com-32-8']({ TARGET: target_name, SELF: sc() });
        }
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-32-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-32-10']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(333, 2);
      }
      return 0;
    }
  }

  /** COM 33：股间性交 */
  async com_33(rand) {
    const { master_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(334) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-33-1']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-33-2']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_com_kojo['com-33-3']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-33-4']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(334, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-33-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-33-6']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-33-7']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-33-8']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-33-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(334, 2);
      }
      return 0;
    }
  }

  /** COM 34：骑乘位 */
  async com_34(rand) {
    const { master_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(335) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-34-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-34-2']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-34-3']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-34-4']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-34-5']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-34-6']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).talent.get(75) ||
          EraChara.get(target).talent.get(232))
      ) {
        if (rand_n(3) === 0) {
          await k19_com_kojo['com-34-7']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (rand_n(2) === 0) {
          await k19_com_kojo['com-34-8']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-34-9']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(335, 7);
      } else if (
        EraChara.get(target).talent.get(76) &&
        EraChara.get(target).abl.get(2) >= 3
      ) {
        await k19_com_kojo['com-34-10']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-34-11']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).talent.get(75) ||
          EraChara.get(target).talent.get(232))
      ) {
        if (rand_n(3) === 0) {
          await k19_com_kojo['com-34-12']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (rand_n(2) === 0) {
          await k19_com_kojo['com-34-13']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-34-14']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(335, 7);
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).abl.get(2) >= 3
      ) {
        await k19_com_kojo['com-34-15']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-34-16']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) >= 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-34-17']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-34-18']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-34-19']({ TARGET: target_name });
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-34-20']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  /** COM 35：全身擦洗 */
  async com_35(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(336) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k19_com_kojo['com-35-1']({ TARGET: target_name });
      } else {
        await k19_com_kojo['com-35-2']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-35-3']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(336, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(336) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-35-4']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(336, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-35-5']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(336, 3);
      } else if (
        EraChara.get(target).cflag.get(336) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-35-6']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(336, 2);
      }
      return 0;
    }
  }

  /** COM 36：骑乘位肛交 */
  async com_36(rand) {
    const { master_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(337) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-36-1']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-36-2']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-36-3']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-36-4']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        }
      } else {
        if (EraChara.get(target).abl.get(3) >= 3) {
          await k19_com_kojo['com-36-5']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-36-6']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(337, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).talent.get(77) ||
          EraChara.get(target).talent.get(233))
      ) {
        if (rand_n(2)) {
          await k19_com_kojo['com-36-7']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-36-8']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(76) &&
        EraChara.get(target).abl.get(3) >= 3
      ) {
        await k19_com_kojo['com-36-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-36-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).talent.get(77) === 1 &&
        (EraChara.get(target).talent.get(77) ||
          EraChara.get(target).talent.get(233))
      ) {
        if (rand_n(2)) {
          await k19_com_kojo['com-36-11']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-36-12']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).abl.get(3) >= 3
      ) {
        await k19_com_kojo['com-36-13']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-36-14']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-36-15']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-36-16']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(337, 2);
      }
      return 0;
    }
  }

  /** COM 37：肛门侍奉 */
  async com_37(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(338) === 0) {
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) === 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
      ) {
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  /** COM 38：足交 */
  async com_38(rand) {
    const { master_name, rand_n, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(339) === 0) {
      await k19_com_kojo['com-38-1']({
        TARGET: target_name,
        MASTER: master_name,
      });
      EraChara.get(target).cflag.set(339, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(20) >= 3 &&
        (EraChara.get(target).cflag.get(339) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-38-2']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-38-3']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        }
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-38-4']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-38-5']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-38-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-38-7']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(339, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(20) >= 3 &&
        (EraChara.get(target).cflag.get(339) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-38-8']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-38-9']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        }
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-38-10']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-38-11']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-38-12']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-38-13']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(339, 4);
        return 0;
      } else if (
        EraChara.get(target).abl.get(20) >= 1 &&
        (EraChara.get(target).cflag.get(339) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-38-14']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-38-15']({ TARGET: target_name });
        }
        if (rand_n(3) === 0) {
          await k19_com_kojo['com-38-16']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (rand_n(2) === 0) {
          await k19_com_kojo['com-38-17']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-38-18']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(339, 3);
        return 0;
      } else if (
        EraChara.get(target).cflag.get(339) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-38-19']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else {
          await k19_com_kojo['com-38-20']({ TARGET: target_name });
        }
        if (rand_n(2) === 0) {
          await k19_com_kojo['com-38-21']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-38-22']({
            TARGET: target_name,
            MASTER: master_name,
          });
        }
        EraChara.get(target).cflag.set(339, 2);
      }
      return 0;
    }
  }

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { master_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(341) === 0) {
      await k19_com_kojo['com-40-1']({ SELF: sc() });
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-40-2']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-40-3']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(341, 4);
        return 0;
      } else if (
        EraChara.get(target).mark.get(0) === 3 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-40-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(341, 3);
        return 0;
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 &&
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-40-5']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(341, 2);
      }
      return 0;
    }
  }

  /** COM 41：鞭 */
  async com_41(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(342) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-41-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-41-2']({ TARGET: target_name });
      } else {
        await k19_com_kojo['com-41-3']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-41-4']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-41-5']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(342, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch === 2)
      ) {
        EraChara.get(target).cflag.set(342, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-41-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-41-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(342, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(342) <= 3 || era_flag.kojo_switch === 2)
      ) {
        EraChara.get(target).cflag.set(342, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-41-8']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(342, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        EraChara.get(target).cflag.set(342, 2);
      }
      return 0;
    }
  }

  /** COM 42：针 */
  async com_42(rand) {
    const { target } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(343) === 0) {
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch === 2)
      ) {
        EraChara.get(target).cflag.set(343, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch === 2)
      ) {
        EraChara.get(target).cflag.set(343, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch === 2)
      ) {
        EraChara.get(target).cflag.set(343, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch === 2)
      ) {
        EraChara.get(target).cflag.set(343, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch === 2)
      ) {
        EraChara.get(target).cflag.set(343, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch === 2)
      ) {
        EraChara.get(target).cflag.set(343, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch === 2)
      ) {
        EraChara.get(target).cflag.set(343, 3);
      } else if (
        EraChara.get(target).cflag.get(343) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        EraChara.get(target).cflag.set(343, 2);
      }
      return 0;
    }
  }

  /** COM 43：眼罩 */
  async com_43(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(43)) {
      if (EraChara.get(target).cflag.get(344) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-43-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-43-2']();
        } else {
          await k19_com_kojo['com-43-3']();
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
          await k19_com_kojo['com-43-4']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(344, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-43-5']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(344, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-43-6']();
          EraChara.get(target).cflag.set(344, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-43-7']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(344, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-43-8']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(344, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-43-9']();
          EraChara.get(target).cflag.set(344, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-43-10']({ TARGET: target_name });
          EraChara.get(target).cflag.set(344, 3);
        } else if (
          EraChara.get(target).cflag.get(344) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k19_com_kojo['com-43-11']();
          EraChara.get(target).cflag.set(344, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(43) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(380) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-43-12']();
        EraChara.get(target).cflag.set(380, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(380) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-43-13']();
        EraChara.get(target).cflag.set(380, 2);
      } else if (
        EraChara.get(target).cflag.get(380) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-43-14']();
        EraChara.get(target).cflag.set(380, 1);
      }
      return 0;
    }
  }

  /** COM 44：绳子 */
  async com_44(rand) {
    const { master_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(44)) {
      if (EraChara.get(target).cflag.get(345) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-44-1']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-44-2']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-44-3']({
            TARGET: target_name,
            MASTER: master_name,
          });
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
          await k19_com_kojo['com-44-4']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(345, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-44-5']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(345, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          EraChara.get(target).cflag.set(345, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(345) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-44-6']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(345, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-44-7']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(345, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(345) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          EraChara.get(target).cflag.set(345, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(345) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-44-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(345, 3);
        } else if (
          EraChara.get(target).cflag.get(345) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          EraChara.get(target).cflag.set(345, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(44) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(385) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-44-9']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (EraChara.get(target).abl.get(21) >= 3) {
          await k19_com_kojo['com-44-10']();
        }
        EraChara.get(target).cflag.set(385, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-44-11']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (EraChara.get(target).abl.get(21) >= 3) {
          await k19_com_kojo['com-44-12']();
        }
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-44-13']({ TARGET: target_name });
        if (EraChara.get(target).abl.get(21) >= 3) {
          await k19_com_kojo['com-44-14']();
        }
        EraChara.get(target).cflag.set(385, 1);
      }
      return 0;
    }
  }

  /** COM 45：口塞 */
  async com_45(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(45)) {
      if (EraChara.get(target).cflag.get(346) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-45-1']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-45-2']({ TARGET: target_name });
        } else {
          await k19_com_kojo['com-45-3']({ TARGET: target_name });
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
          await k19_com_kojo['com-45-4']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(346, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-45-5']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(346, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-45-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(346, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-45-7']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(346, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-45-8']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(346, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-45-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(346, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-45-10']({ TARGET: target_name });
          EraChara.get(target).cflag.set(346, 3);
        } else if (
          EraChara.get(target).cflag.get(346) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k19_com_kojo['com-45-11']({ TARGET: target_name });
          EraChara.get(target).cflag.set(346, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(45) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(386) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-45-12']();
        EraChara.get(target).cflag.set(386, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-45-13']();
        EraChara.get(target).cflag.set(386, 2);
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-45-14']();
        EraChara.get(target).cflag.set(386, 1);
      }
      return 0;
    }
  }

  /** COM 46：灌肠+肛塞 */
  async com_46(rand) {
    const { master_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(46)) {
      if (EraChara.get(target).cflag.get(347) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-46-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-46-2']();
        } else {
          await k19_com_kojo['com-46-3']();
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
          await k19_com_kojo['com-46-4']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(347, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-46-5']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-46-6']({
            TARGET: target_name,
            SELF: sc(),
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(347, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(347) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-46-7']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(347) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k19_com_kojo['com-46-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(347, 3);
        } else if (
          EraChara.get(target).cflag.get(347) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k19_com_kojo['com-46-9']({
            TARGET: target_name,
            MASTER: master_name,
          });
          EraChara.get(target).cflag.set(347, 2);
        }
        return 0;
      }
    }
  }

  /** COM 55：放置ＰＬＡＹ */
  async com_55(rand) {
    const { master_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(356) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-55-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-55-2']();
      } else {
        await k19_com_kojo['com-55-3']();
      }
      await era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k19_com_kojo['com-55-4']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k19_com_kojo['com-55-5']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k19_com_kojo['com-55-6']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k19_com_kojo['com-55-7']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k19_com_kojo['com-55-8']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(16)) {
        await k19_com_kojo['com-55-9']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k19_com_kojo['com-55-10']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k19_com_kojo['com-55-11']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k19_com_kojo['com-55-12']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k19_com_kojo['com-55-13']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k19_com_kojo['com-55-14']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k19_com_kojo['com-55-15']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(356, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-55-16']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(356, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-55-17']();
        EraChara.get(target).cflag.set(356, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-55-18']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(356, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(356) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-55-19']();
        EraChara.get(target).cflag.set(356, 3);
      } else if (
        EraChara.get(target).cflag.get(356) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-55-20']();
        EraChara.get(target).cflag.set(356, 2);
      }
      await era.print('');

      if (EraChara.get(target).tequip.get(11)) {
        await k19_com_kojo['com-55-21']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k19_com_kojo['com-55-22']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k19_com_kojo['com-55-23']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k19_com_kojo['com-55-24']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k19_com_kojo['com-55-25']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(16)) {
        await k19_com_kojo['com-55-26']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k19_com_kojo['com-55-27']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k19_com_kojo['com-55-28']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k19_com_kojo['com-55-29']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k19_com_kojo['com-55-30']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k19_com_kojo['com-55-31']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k19_com_kojo['com-55-32']({ TARGET: target_name });
      }
      return 0;
    }
  }

  /** COM 56：交谈 */
  async com_56(rand) {
    const { master_name, player_name, rand_n, target, target_name } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(357) === 0) {
      if (EraChara.get(target).tequip.get(53) === 1) {
        await k19_com_kojo['com-56-1']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (
          rand_n(3) === 0 &&
          (EraChara.get(target).talent.get(89) ||
            EraChara.get(target).abl.get(17) >= 5)
        ) {
          // 同一行输出：无后缀 PRINTFORM 连续不换行，
          // 末行 PRINTFORMW 才收行。SIF ABL:31 >= 3 只护住
          // 那一段——条件提到语句外当取值，文本留在输出语句里
          const masturbation_note = EraChara.get(target).abl.get(31) >= 3;
          await era.printAndWait(
            `于是${target_name}将自己的名字、喜欢的H的方式` +
              (masturbation_note ? '还有手淫时妄想的内容' : '') +
              `之类的介绍了出来……`,
          );
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-56-2']({ TARGET: target_name });
          await k19_com_kojo['com-56-3']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-56-4']({
            TARGET: target_name,
            MASTER: master_name,
          });
          await k19_com_kojo['com-56-5']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          await k19_com_kojo['com-56-6']({
            TARGET: target_name,
            MASTER: master_name,
          });
          await k19_com_kojo['com-56-7']();
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          await k19_com_kojo['com-56-8']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k19_com_kojo['com-56-9']({ TARGET: target_name });
        }
      } else {
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k19_com_kojo['com-56-10']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5) &&
          era_tflag.get(60)
        ) {
          await k19_com_kojo['com-56-11']({
            TARGET: target_name,
            MASTER: master_name,
          });
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).abl.get(10) >= 5 ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).talent.get(76)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 同一行输出：无后缀 PRINTFORM/PRINT 连续
          // 不换行，末行 PRINTFORML 才收行。工具档互斥且无
          // ELSE——条件提到语句外当取值，文本留在输出语句里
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
            `${target_name}一边压抑着` +
              (overwhelmed_by_tool
                ? '快乐的'
                : overwhelmed_by_pain
                  ? '痛苦的'
                  : '') +
              `呼吸声，一边努力回应着${master_name}……`,
          );
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-56-12']({ TARGET: target_name });
          await k19_com_kojo['com-56-13']();
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await k19_com_kojo['com-56-14']({
            TARGET: target_name,
            MASTER: master_name,
          });
          await k19_com_kojo['com-56-15']();
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          EraChara.get(target).abl.get(10) >= 3
        ) {
          await k19_com_kojo['com-56-16']({ TARGET: target_name });
          await k19_com_kojo['com-56-17']();
        } else {
          await k19_com_kojo['com-56-18']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53) === 1) {
        await k19_com_kojo['com-56-19']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k19_com_kojo['com-56-20']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5) &&
          era_tflag.get(60)
        ) {
          await k19_com_kojo['com-56-21']({
            TARGET: target_name,
            MASTER: master_name,
          });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          rand_n(3) === 0 &&
          (EraChara.get(target).talent.get(89) ||
            EraChara.get(target).abl.get(17) >= 5)
        ) {
          // 同组的一整行
          const masturbation_note = EraChara.get(target).abl.get(31) >= 3;
          await era.printAndWait(
            `于是${target_name}将自己的名字、喜欢的H的方式` +
              (masturbation_note ? '还有手淫时妄想的内容' : '') +
              `之类的介绍了出来……`,
          );
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(76) === 1) {
          await k19_com_kojo['com-56-22']({ TARGET: target_name });
          await k19_com_kojo['com-56-23']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k19_com_kojo['com-56-24']({
            TARGET: target_name,
            MASTER: master_name,
          });
          await k19_com_kojo['com-56-25']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          await k19_com_kojo['com-56-26']({
            TARGET: target_name,
            MASTER: master_name,
          });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          await k19_com_kojo['com-56-27']({ TARGET: target_name });
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k19_com_kojo['com-56-28']({ TARGET: target_name });
        }
      } else {
        // 互斥分支共用同一段 `PRINTFORM %SAVESTR:PLAYER%` 前缀：前缀行归
        // 第一条分支的拼接基准，其余分支改用同一个前缀变量——非前缀行的
        // 语句里不许再出现 PLAYER 记号
        const player_prefix = `${player_name}`;
        if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5) &&
          era_tflag.get(60)
        ) {
          await k19_com_kojo['com-56-29']({
            TARGET: target_name,
            PLAYER: player_name,
            MASTER: master_name,
          });
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5) &&
          era_tflag.get(60)
        ) {
          await era.print(
            player_prefix +
              `${target_name}开心的朝着${master_name}撒着娇，对着${master_name}说着色色的话语。`,
          );
        } else if (
          (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).abl.get(10) >= 5 ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).talent.get(76)) &&
          EraChara.get(target).param.get(5) >= PALAMLV[4]
        ) {
          // 同组的一整行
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
            player_prefix +
              `${target_name}一边压抑着` +
              (overwhelmed_by_tool
                ? '快乐的'
                : overwhelmed_by_pain
                  ? '痛苦的'
                  : '') +
              `呼吸声，一边努力回应着${master_name}……`,
          );
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // （同一行的另一条互斥尾段，前缀用同一个变量）
          await era.print(
            player_prefix +
              `${target_name}一边这么说着，一边对着${master_name}露出了重要的地方。`,
          );
          await k19_com_kojo['com-56-30']();
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[4] ||
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 5
        ) {
          // （同一行的另一条互斥尾段，前缀用同一个变量）
          await era.print(
            player_prefix +
              `${target_name}开心的朝着${master_name}撒着娇，说着色色的话语。`,
          );
          await k19_com_kojo['com-56-31']();
        } else if (
          EraChara.get(target).param.get(4) >= PALAMLV[2] ||
          EraChara.get(target).abl.get(10) >= 3
        ) {
          // （同一行的另一条互斥尾段，前缀用同一个变量）
          await era.print(
            player_prefix +
              `${target_name}大口大口的喘着气，小小的身体因为快感而像触电一样痉挛个不停。`,
          );
          await k19_com_kojo['com-56-32']();
        } else {
          // （同一行的另一条互斥尾段，前缀用同一个变量）
          await era.print(player_prefix + `${target_name}乖巧的低着头听着。`);
        }
        return 0;
      }
    }
  }

  /** COM 69：六九式 */
  async com_69(rand) {
    const { master_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(364) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-69-1']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-69-2']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k19_com_kojo['com-69-3']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_com_kojo['com-69-4']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      EraChara.get(target).cflag.set(364, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-69-5']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(364, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(364) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-69-6']({
          TARGET: target_name,
          SELF: sc(),
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(364, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(364) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-69-7']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(364, 3);
      } else if (
        EraChara.get(target).cflag.get(364) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-69-8']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(364, 2);
      }
      return 0;
    }
  }

  /** COM 80：强制口交 */
  async com_80(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(381) === 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await k19_com_kojo['com-80-1']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_com_kojo['com-80-2']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      EraChara.get(target).cflag.set(381, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(381) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-80-3']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(381) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-80-4']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(381, 4);

        await k19_com_kojo['com-80-5']({ MASTER: master_name });
        EraChara.get(target).cflag.set(381, 3);
      } else if (
        EraChara.get(target).cflag.get(381) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-80-6']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(381, 2);
      }
      return 0;
    }
  }

  /** COM 124：深喉 */
  async com_124(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(365) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-124-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-124-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k19_com_kojo['com-124-3']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_com_kojo['com-124-4']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      EraChara.get(target).cflag.set(365, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-124-5']({ TARGET: target_name });
        EraChara.get(target).cflag.set(365, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-124-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(365, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-124-7']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(365, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-124-8']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(365, 2);
      }
      return 0;
    }
  }

  /** COM 125：口交时自慰 */
  async com_125(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(361) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-125-1']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-125-2']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k19_com_kojo['com-125-3']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k19_com_kojo['com-125-4']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      EraChara.get(target).cflag.set(361, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-125-5']({ TARGET: target_name });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-125-6']();
        }
        EraChara.get(target).cflag.set(361, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(361) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-125-7']({
          TARGET: target_name,
          MASTER: master_name,
        });
        if (EraChara.get(target).talent.get(0) === 1) {
          await k19_com_kojo['com-125-8']();
        }
        EraChara.get(target).cflag.set(361, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(361) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-125-9']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(361, 3);
      } else if (
        EraChara.get(target).cflag.get(361) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-125-10']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(361, 2);
      }
      return 0;
    }
  }

  /** COM 126：手搓口交 */
  async com_126(rand) {
    const { master_name, sc, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(362) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-126-1']({ TARGET: target_name, SELF: sc() });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-126-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k19_com_kojo['com-126-3']();
      } else {
        await k19_com_kojo['com-126-4']();
      }
      EraChara.get(target).cflag.set(362, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-126-5']({ TARGET: target_name, SELF: sc() });
        EraChara.get(target).cflag.set(362, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(362) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-126-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(362, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(362) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-126-7']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(362, 3);
      } else if (
        EraChara.get(target).cflag.get(362) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-126-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(362, 2);
      }
      return 0;
    }
  }

  /** COM 127：真空口交 */
  async com_127(rand) {
    const { master_name, target, target_name } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(363) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-127-1']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k19_com_kojo['com-127-2']({ TARGET: target_name });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k19_com_kojo['com-127-3']();
      } else {
        await k19_com_kojo['com-127-4']();
      }
      EraChara.get(target).cflag.set(363, 1);
      return 0;
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k19_com_kojo['com-127-5']({
          TARGET: target_name,
          MASTER: master_name,
        });
        EraChara.get(target).cflag.set(363, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-127-6']({ TARGET: target_name });
        EraChara.get(target).cflag.set(363, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k19_com_kojo['com-127-7']({ TARGET: target_name });
        EraChara.get(target).cflag.set(363, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k19_com_kojo['com-127-8']();
        EraChara.get(target).cflag.set(363, 2);
      }
      return 0;
    }
  }
}

// 模块装载即登记口上类（这是本模块唯一的启动副作用：分发按键查工厂
// 事件接线在 kojo-system.js 一处完成。
register_kojo(19, KojoK19);

// colosseum_kojo_19 在 header_checks 的死斗场岔路里被调用，位于助手检查
// 之后，带助手时运行时走不到它；导出只为行为测试能直接调用这具真身。

module.exports = { KojoK19, colosseum_kojo_19 };
